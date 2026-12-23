import { ReactNode, useState } from "react";
import { Link } from "react-router-dom";

import { EventItem, Team, TeamListStages } from "../lib/api";
import { STAGE_BADGE_CLASS, STAGE_LABEL, TeamListStage } from "../lib/teamListStage";
import { usePlayerSlugs } from "../lib/playerLinks";
import { sameTimeDayBefore } from "../lib/sydneyTime";
import { computeChangedNames, currentSheet, NumberedPlayer, parseOmittedNames, parseTeamList } from "../lib/teamSheet";
import { drawTeamSheet } from "../lib/playerCard";
import SharePicture from "./SharePicture";
import TeamBadge from "./TeamBadge";
import TeamField from "./TeamField";

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(mins, 0)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function formatExpected(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

// 24hr and Final are the two checkpoints with a real, computable
// kickoff-relative expectation (~24h and ~1.5h before kickoff respectively —
// see schema.prisma design notes on TeamListStage). INITIAL ("Tuesday
// release") doesn't have a simple kickoff-relative timing, so its
// placeholder below skips the "Expected around <time>" line rather than
// guessing a date — but it still reserves the row (see StageRow) so the
// card always shows all three checkpoints instead of silently skipping
// straight to "24hr Update" for a fixture nothing's been logged for yet.
// 24hr: kickoff's Sydney clock time the day before (not always exactly
// 24h earlier — daylight saving, see sydneyTime.ts). Final: 90 minutes out.
const EXPECTED_AT: Partial<Record<TeamListStage, (kickoff: number) => number>> = {
  TWENTY_FOUR_HOUR: sameTimeDayBefore,
  FINAL: (kickoff) => kickoff - 90 * 60 * 1000,
};

function StageRow({
  stage,
  event,
  kickoffAt,
  omittedNames,
  changedNames,
}: {
  stage: TeamListStage;
  event: EventItem | null;
  kickoffAt: string | null; // null = no expected times (World Cup — release times unknown)
  omittedNames: Set<string>;
  changedNames: Set<string>;
}) {
  if (!event) {
    const expectedFn = EXPECTED_AT[stage];
    const expectedAt = expectedFn && kickoffAt ? new Date(expectedFn(new Date(kickoffAt).getTime())).toISOString() : null;
    return (
      <div className="rounded-lg border border-dashed border-white/15 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {stage === "FINAL" && "🚨 "}
            {STAGE_LABEL[stage]}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 bg-white/5 border border-white/10 rounded px-1.5 py-0.5">
            Pending
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {expectedAt ? <>Expected around {formatExpected(expectedAt)}</> : "Not yet released"}
        </p>
      </div>
    );
  }

  const isFinal = stage === "FINAL";
  return (
    <div
      className={`rounded-lg border px-3 py-2.5 ${
        isFinal ? "border-2 border-brand-siren/60" : "border-white/10"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[11px] font-bold uppercase tracking-wider border rounded px-1.5 py-0.5 ${STAGE_BADGE_CLASS[stage]}`}>
          {isFinal && "🚨 "}
          {STAGE_LABEL[stage]}
        </span>
        <span className="text-[10px] text-slate-500">{timeAgo(event.createdAt)}</span>
      </div>
      <TeamListBody body={event.body} omittedNames={omittedNames} changedNames={changedNames} />
    </div>
  );
}

function PlayerColumn({
  label,
  players,
  omittedNames,
  changedNames,
}: {
  label: string;
  players: NumberedPlayer[];
  omittedNames: Set<string>;
  changedNames: Set<string>;
}) {
  const slugFor = usePlayerSlugs();
  if (players.length === 0) return null;
  return (
    <div className="space-y-0.5">
      <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-600 mb-0.5">{label}</div>
      {players.map((p) => {
        const omitted = omittedNames.has(p.name.toLowerCase());
        const changed = changedNames.has(p.name.toLowerCase());
        return (
          <div key={p.number} className="flex gap-1.5 text-[12.5px] leading-tight">
            <span className="shrink-0 w-4 text-slate-500 tabular-nums">{p.number}</span>
            {(() => {
              const cls = omitted
                ? "text-slate-500 line-through truncate"
                : changed
                  ? "text-brand-heliotrope font-bold truncate"
                  : "text-slate-200 truncate";
              // Each name opens the player's page, when he has one.
              const slug = slugFor(p.name.replace(/\s*\(.*?\)\s*/g, " "));
              return slug ? (
                <Link to={`/players/${slug}`} className={`${cls} hover:text-brand-hover`}>
                  {p.name}
                </Link>
              ) : (
                <span className={cls}>{p.name}</span>
              );
            })()}
          </div>
        );
      })}
    </div>
  );
}

// A full team sheet ("1. Name, 2. Name, ... Bench: 14. Name, ...") renders
// as two columns — starters (1-13) left, bench (14-19) + reserves (20+)
// stacked in the right column, matching official NRL terminology (a 6-man
// interchange bench, with anyone beyond that a train-on reserve) — so it
// scans like a real team sheet instead of one dense paragraph. A short
// change blurb ("Jed Reardon replaces Jack Underhill on the bench") doesn't
// parse into numbered entries (see parseTeamList) and just renders as-is.
function TeamListBody({
  body,
  omittedNames,
  changedNames,
}: {
  body: string;
  omittedNames: Set<string>;
  changedNames: Set<string>;
}) {
  const parsed = parseTeamList(body);
  if (!parsed) {
    return <p className="text-slate-300 text-sm leading-relaxed mt-1.5">{body}</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 mt-1.5">
      <PlayerColumn label="Starters" players={parsed.starters} omittedNames={omittedNames} changedNames={changedNames} />
      <div className="space-y-2">
        <PlayerColumn label="Bench" players={parsed.bench} omittedNames={omittedNames} changedNames={changedNames} />
        <PlayerColumn label="Reserves" players={parsed.reserves} omittedNames={omittedNames} changedNames={changedNames} />
      </div>
    </div>
  );
}

/**
 * One team's full team-list checkpoint history for a game — INITIAL (only
 * if logged), then 24hr and Final always shown, each either the real logged
 * update or an auto-computed "pending, expected around <time>" placeholder
 * (see PLACEHOLDER_OFFSET_MS) until the admin logs it. Applies to every game
 * automatically — nothing to configure per fixture.
 */
// `header` replaces the club badge/link — the World Cup game page passes a
// nation's flag and name (nations aren't clubs, so there's no team page).
export default function TeamListCard({
  team,
  stages,
  kickoffAt,
  header,
  title,
}: {
  // The game, for the shared picture: "Round 1 v Titans".
  title?: string;
  team?: Team;
  stages: TeamListStages;
  kickoffAt: string | null; // null = no expected times (World Cup — release times unknown)
  header?: ReactNode;
}) {
  const omittedNames = new Set(
    [...parseOmittedNames(stages.TWENTY_FOUR_HOUR?.body), ...parseOmittedNames(stages.FINAL?.body)].map((n) =>
      n.toLowerCase()
    )
  );
  // Each stage's highlights are computed independently against INITIAL, not
  // chained stage-to-stage — so if FINAL reverts a 24hr-stage change back to
  // the original name, that player correctly stops being flagged, rather
  // than staying highlighted just because 24hr once differed.
  const changedAt24hr = computeChangedNames(stages.INITIAL?.body, stages.TWENTY_FOUR_HOUR?.body);
  const changedAtFinal = computeChangedNames(stages.INITIAL?.body, stages.FINAL?.body);

  const current = team ? currentSheet(stages) : null;
  const [asList, setAsList] = useState(false);
  const field = team && current && !asList;

  return (
    <div className="rounded-[22px] bg-surface border border-white/[.07] p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
      {header ??
        (team && (
          <Link
            to={`/teams/${team.slug}`}
            className="flex items-center gap-2.5 text-[17px] font-bold text-white hover:text-brand-hover transition-colors duration-150"
          >
            <TeamBadge team={team} size="sm" />
            {team.shortName}
          </Link>
        ))}
        {current && (
          <div role="radiogroup" aria-label="Show team as" className="flex shrink-0 rounded-full bg-white/[.06] p-0.5">
            {[false, true].map((list) => (
              <button
                key={String(list)}
                type="button"
                role="radio"
                aria-checked={asList === list}
                onClick={() => setAsList(list)}
                className={`rounded-full px-3 py-1 text-[12.5px] font-bold ${asList === list ? "bg-white/[.14] text-white" : "text-slate-400"}`}
              >
                {list ? "List" : "Field"}
              </button>
            ))}
          </div>
        )}
      </div>
      {field && (
        <>
          <TeamField team={team} {...current} />
          <SharePicture name={`fullset-${team.slug}-team`} draw={(c) => drawTeamSheet(c, team, current, title ?? "")}>
            Share this team
          </SharePicture>
        </>
      )}
      <div className={`space-y-2 ${field ? "hidden" : ""}`}>
        {/* omittedNames only ever applies to the INITIAL grid — it's the
            "who got cut from this original list" annotation. A 24hr/Final
            grid renders its own actual current squad, so a name appearing
            there is present, full stop — even if an earlier stage's
            sentence once dropped them and a later one brought them back
            (e.g. a player omitted at 24hr, then recalled for Final). Passing
            the same combined set to every stage struck that recalled name
            through on its own Final listing, which is exactly backwards. */}
        <StageRow stage="INITIAL" event={stages.INITIAL} kickoffAt={kickoffAt} omittedNames={omittedNames} changedNames={new Set()} />
        <StageRow
          stage="TWENTY_FOUR_HOUR"
          event={stages.TWENTY_FOUR_HOUR}
          kickoffAt={kickoffAt}
          omittedNames={new Set()}
          changedNames={changedAt24hr}
        />
        <StageRow stage="FINAL" event={stages.FINAL} kickoffAt={kickoffAt} omittedNames={new Set()} changedNames={changedAtFinal} />
      </div>
    </div>
  );
}
