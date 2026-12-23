import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, ClubSummary, EventItem, Game, Team } from "../lib/api";
import { dedupeStories } from "../lib/feed";
import { timeAgo } from "../lib/format";
import { useFollow } from "../lib/follows";
import { needsIosHomeScreenInstall } from "../lib/push";
import { APP_STORE_URL } from "./AppStoreBadge";
import { MyTeam, setMyTeam, useMyTeam } from "../lib/myTeam";
import { tapHaptic } from "../lib/platform";
import { useRefreshTick } from "../lib/refresh";
import { kickoffTimeTbc } from "../lib/sydneyTime";
import ClubCanvas from "./ClubCanvas";
import { hrefFor } from "./HeadlineList";
import TeamBadge from "./TeamBadge";

// Home's personal opening: your club's next game, squad numbers and latest
// news in its colours. Until a club is picked, a row of shields to choose from.
export default function MyClub({ leadHeadline }: { leadHeadline?: string }) {
  const team = useMyTeam();
  const [choosing, setChoosing] = useState(false);
  if (!team || choosing) return <ClubPicker current={team} onDone={() => setChoosing(false)} />;
  return <ClubCard key={team.slug} team={team} leadHeadline={leadHeadline} onChange={() => setChoosing(true)} />;
}

function ClubPicker({ current, onDone }: { current: MyTeam | null; onDone: () => void }) {
  const [teams, setTeams] = useState<Team[] | null>(null);
  useEffect(() => {
    api.listTeams().then(setTeams).catch(() => setTeams([]));
  }, []);
  if (teams?.length === 0) return null;

  const pick = (t: Team | null) => {
    tapHaptic();
    setMyTeam(t);
    onDone();
  };

  return (
    <section className="rounded-[26px] bg-surface border border-white/[.07] pt-4 pb-3.5 overflow-hidden">
      <div className="flex items-baseline justify-between gap-3 px-5">
        <h2 className="text-[17px] font-bold tracking-[-.01em] text-white">{current ? "Change your club" : "Who do you support?"}</h2>
        {current && (
          <span className="flex gap-4 text-[13px] font-bold text-brand-violet">
            <button type="button" onClick={() => pick(null)}>Remove</button>
            <button type="button" onClick={onDone}>Cancel</button>
          </span>
        )}
      </div>
      {!current && <p className="px-5 mt-0.5 text-[13px] text-slate-400">Pick your club and Home opens with it.</p>}
      <div className="mt-3 flex min-h-[70px] gap-1 overflow-x-auto scrollbar-hide px-3">
        {teams?.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => pick(t)}
            aria-pressed={current?.slug === t.slug}
            className={`flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-1.5 ${current?.slug === t.slug ? "bg-white/[.07]" : ""}`}
          >
            <TeamBadge team={t} size="md" />
            <span className="text-[11.5px] font-semibold text-slate-300 whitespace-nowrap">{t.shortName}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function nextGameLine(game: Game, team: MyTeam): { title: string; when: string } {
  const home = game.homeTeam.slug === team.slug;
  const d = new Date(game.kickoffAt);
  const day = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const time = kickoffTimeTbc(game.kickoffAt) ? "time TBC" : d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return {
    title: `${game.round} ${home ? "v" : "at"} ${(home ? game.awayTeam : game.homeTeam).shortName}`,
    when: game.status === "LIVE" ? "Live now" : `${day}, ${time}`,
  };
}

// Offered until the club's alerts are on; then it links to the Alerts page.
// iPhone browsers can't get alerts, so there it points to the app.
function AlertsRow({ team, busy, error, onTap }: { team: MyTeam; busy: boolean; error: string | null; onTap: () => void }) {
  const button = "shrink-0 rounded-full bg-[#fff] px-4 py-2 text-[13px] font-bold text-[#0B1533] disabled:opacity-60";
  const needsApp = needsIosHomeScreenInstall();
  return (
    <div className="border-t border-white/15 pt-3 pb-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13.5px] leading-snug text-white/80">
          {needsApp ? `Get ${team.shortName} alerts in the app` : `${team.shortName} news, as it happens`}
        </span>
        {needsApp ? (
          <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className={button}>
            Get the app
          </a>
        ) : (
          <button type="button" onClick={onTap} disabled={busy} className={button}>
            {busy ? "Turning on…" : "Get alerts"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-[12.5px] text-white">{error}</p>}
    </div>
  );
}

function ClubCard({ team, leadHeadline, onChange }: { team: MyTeam; leadHeadline?: string; onChange: () => void }) {
  const [summary, setSummary] = useState<ClubSummary | null>(null);
  const [next, setNext] = useState<Game | null | undefined>(undefined);
  const [stories, setStories] = useState<EventItem[] | null>(null);
  const refreshTick = useRefreshTick();

  useEffect(() => {
    api.getClubSummary(team.slug).then(setSummary).catch(() => {});
    api
      .getTeamBrief(team.slug)
      .then((b) => {
        setNext(b.nextFixture);
        setStories(dedupeStories(b.recentEvents.filter((e) => e.type === "GENERAL_NEWS" || e.type === "TRANSFER")));
      })
      .catch(() => {
        setNext((n) => n ?? null);
        setStories((s) => s ?? []);
      });
  }, [team.slug, refreshTick]);

  const alerts = useFollow("TEAM", team.id);

  const line = next ? nextGameLine(next, team) : null;
  const hasSquad = summary && summary.squad.top30 > 0;
  const stats = summary
    ? [
        hasSquad ? { value: `${summary.squad.top30}/30`, label: `${summary.season} squad` } : null,
        { value: `${summary.nextSeason.signed}/30`, label: `Signed for ${summary.nextSeason.season}` },
        { value: `+${summary.moves.gains} −${summary.moves.losses}`, label: "Ins and outs" },
      ].filter((s): s is { value: string; label: string } => s !== null)
    : null;
  const shown = stories?.filter((s) => s.headline !== leadHeadline).slice(0, 2);

  return (
    <section aria-label={team.name} className="force-dark poster relative overflow-hidden rounded-[26px] text-white">
      <ClubCanvas team={team} />
      <div className="relative p-5 pb-2 lg:px-7 lg:pt-6">
        <div className="flex items-start justify-between gap-4">
          <Link to={`/teams/${team.slug}`} className="flex min-w-0 items-center gap-3.5">
            <TeamBadge team={team} size="lg" />
            <span className="min-w-0">
              <span className="block text-[12.5px] font-semibold text-white/75">My club</span>
              <span className={`block font-display italic font-black ${team.shortName.length > 7 ? "text-[25px]" : "text-[32px]"} lg:text-[40px] leading-[1.1] uppercase whitespace-nowrap`}>
                {team.shortName}
              </span>
            </span>
          </Link>
          <button type="button" onClick={onChange} className="glass shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold">
            Change
          </button>
        </div>

        <div className="mt-5 min-h-[42px]">
          {line && next && (
            <Link to={`/games/${next.id}`} className="block">
              <span className="block text-[17px] font-bold leading-tight">{line.title}</span>
              <span className="block mt-0.5 text-[13px] text-white/75">
                {line.when}
                {next.venue && ` · ${next.venue}`}
              </span>
            </Link>
          )}
          {next === null && <span className="text-[13.5px] text-white/75">No game scheduled yet.</span>}
        </div>

        <div className="mt-4 flex min-h-[45px] divide-x divide-white/15">
          {stats?.map((s, i) => (
            <Link key={s.label} to={`/teams/${team.slug}?tab=squad`} className={`flex-1 min-w-0 ${i > 0 ? "pl-4" : ""}`}>
              <span className="block font-display italic font-black text-[22px] leading-none tabular-nums whitespace-nowrap">{s.value}</span>
              <span className="block mt-1.5 text-[11.5px] text-white/70 truncate">{s.label}</span>
            </Link>
          ))}
        </div>

        <div className="mt-4 min-h-[104px] border-t border-white/15">
          {shown?.map((s, i) => (
            <Link key={s.id} to={hrefFor(s)} className={`flex items-baseline gap-3 py-3 ${i > 0 ? "border-t border-white/10" : ""}`}>
              <span className="min-w-0 flex-1 text-[14.5px] font-semibold leading-[1.35] line-clamp-2">{s.headline}</span>
              <span className="shrink-0 text-[12px] text-white/60">{timeAgo(s.createdAt)}</span>
            </Link>
          ))}
          {shown?.length === 0 && <p className="py-3 text-[13.5px] text-white/70">No other news from the {team.shortName} right now.</p>}
        </div>
        {alerts.following ? (
          <Link to="/alerts" className="flex items-center justify-between border-t border-white/15 py-3.5 text-[13.5px] text-white/80">
            Alerts are on
            <span className="font-bold text-white">Choose what you get</span>
          </Link>
        ) : (
          <AlertsRow team={team} busy={alerts.busy} error={alerts.error} onTap={alerts.toggle} />
        )}
      </div>
    </section>
  );
}
