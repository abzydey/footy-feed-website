import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import { api, PlayerProfile, SearchResult, TransferTeam } from "../lib/api";
import { formatSalary, LIST_LABEL } from "../lib/contracts";
import { drawPlayerCard } from "../lib/playerCard";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import ClubCanvas from "../components/ClubCanvas";
import ContractTimeline from "../components/ContractTimeline";
import SharePicture from "../components/SharePicture";
import TeamBadge from "../components/TeamBadge";
import { RowListSkeleton } from "../components/ui/Skeleton";
import NotFoundPage from "./NotFoundPage";

// One player: club, contract year by year (club, top 30 or development,
// reported salary), free agency status and links, tracker moves and our
// stories about him, then what's been said about him on podcasts and shows
// (the same results as searching his name, owner 12 Dec 2026).
const SAID_SHOWN = 5;

function saidDate(iso: string) {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) });
}

function saidTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
}

// First name small, surname big, on his club's colours, over the number he
// last wore for them (from our team lists; none shown after a move).
function PlayerHero({ name, position, team, jersey }: { name: string; position: string | null; team: TransferTeam | null; jersey?: PlayerProfile["jersey"] }) {
  const space = name.indexOf(" ");
  const number = jersey && jersey.team?.slug === team?.slug ? jersey : null;
  return (
    <div className="morph-hero force-dark relative overflow-hidden pt-9 pb-7 text-white">
      <ClubCanvas team={team} badgeRight />
      <div className="relative max-w-3xl mx-auto px-4">
        {number && (
          <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-display text-[190px] lg:text-[230px] font-black italic leading-none tabular-nums text-white/[.17]">
            {number.number}
          </span>
        )}
        <div className="relative min-w-0">
          <h1 className="font-display italic font-black text-white uppercase">
            <span className="block text-[19px] leading-tight tracking-[.02em] text-white/80">{space > 0 ? name.slice(0, space) : ""}</span>
            <span className="block text-[46px] lg:text-[64px] leading-[.98] tracking-tight [overflow-wrap:anywhere]">{name.slice(space + 1)}</span>
          </h1>
          <div className="mt-2.5 flex items-center gap-2.5 text-[14px] font-semibold text-white/85">
            {team && (
              <Link to={`/teams/${team.slug}`} className="flex items-center gap-2.5">
                <TeamBadge team={team} size="sm" />
                {team.name}
              </Link>
            )}
            {position && <span>{team ? `· ${position}` : position}</span>}
          </div>
          {number && (
            <p className="mt-1.5 text-[12.5px] text-white/70">
              Last wore {number.number}: {number.round}, {number.season}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PlayerPage() {
  const { slug = "" } = useParams();
  // Opened from a list: name and club are already known.
  const known = (useLocation().state as { player?: { name: string; position: string | null; team: TransferTeam | null } } | null)?.player;
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [missing, setMissing] = useState(false);
  const [said, setSaid] = useState<SearchResult[] | null>(null);

  useEffect(() => {
    setPlayer(null);
    setMissing(false);
    setSaid(null);
    api.getPlayer(slug).then(setPlayer).catch(() => setMissing(true));
  }, [slug]);

  useEffect(() => {
    if (!player) return;
    let live = true;
    api
      .search(player.name)
      .then((r) => {
        // One row per episode: a show can match on a moment and on its description.
        const seen = new Set<string>();
        if (live) setSaid(r.filter((x) => (seen.has(x.episodeTitle) ? false : (seen.add(x.episodeTitle), true))));
      })
      .catch(() => live && setSaid([]));
    return () => {
      live = false;
    };
  }, [player]);

  const current = player?.seasons.find((s) => s.season >= 2027) ?? player?.seasons[player.seasons.length - 1];
  const last = player?.seasons[player.seasons.length - 1];

  useDocumentMeta({
    title: player ? `${player.name} contract` : "Player",
    description: player
      ? `${player.name}${current ? ` (${current.team.name})` : ""}: contract${last ? ` to the end of ${last.season}` : ""}, club by season, reported salary and the latest news on Full Set.`
      : "NRL player contracts on Full Set.",
    path: `/players/${slug}`,
  });

  if (missing) return <NotFoundPage />;
  if (!player) return (
    <div key="loading" className="min-h-screen">
      {known ? <PlayerHero name={known.name} position={known.position} team={known.team} /> : <div className="h-[186px] bg-surface animate-pulse" />}
      <div className="max-w-3xl mx-auto p-4"><RowListSkeleton count={6} /></div>
    </div>
  );

  const offContract = player.freeAgent && !player.seasons.some((s) => s.season >= player.freeAgent!.season && !s.reported);
  const reportedNext = player.seasons.find((s) => s.reported);

  return (
    <div>
      <PlayerHero name={player.name} position={player.position} team={current?.team ?? null} jersey={player.jersey} />
      <div className="max-w-3xl mx-auto p-4">
        <Link to={`/compare?a=${player.slug}`} className="mb-3 flex items-center justify-between rounded-[18px] border border-white/[.07] bg-surface px-4 py-3 text-[14.5px] font-bold text-white">
          Compare with another player
          <span className="text-brand-violet" aria-hidden="true">→</span>
        </Link>
        <div className="mb-5">
          <SharePicture name={`fullset-${player.slug}`} draw={(c) => drawPlayerCard(c, player)}>
            Share as a picture
          </SharePicture>
        </div>

      <div className="rounded-2xl bg-surface border border-white/[.07] px-4 py-3.5 mb-5">
        <div className="text-[13px] font-semibold text-slate-400">Contract</div>
        <div className="text-white font-bold text-[16px] mt-0.5">
          {last ? `Signed to the end of ${last.season}${last.team.slug !== current?.team.slug ? ` (${last.team.shortName})` : ""}` : "No contract on record"}
        </div>
        <ContractTimeline seasons={player.seasons} />
        {offContract && (
          <div className="text-[13px] text-slate-300 mt-1">
            Off contract at the end of {player.freeAgent!.season - 1}
            {player.freeAgent!.freeAgentNow ? ", and on the market now" : ""}.
          </div>
        )}
        {reportedNext && (
          <div className="text-[13px] text-slate-300 mt-1">
            Reported to have agreed a deal with the {reportedNext.team.shortName} from {reportedNext.season}, not yet announced by the club.*
          </div>
        )}
        <div className="text-[13px] text-slate-400 mt-1.5">
          {player.seasons.some((s) => s.salary != null)
            ? "Salary as reported in the media, not an official figure."
            : "Salary not disclosed. Clubs don't release player salaries, so we only show figures reported in the media."}
        </div>
        {offContract && player.freeAgent!.linked.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            <span className="text-[12px] text-slate-500 mr-1">Linked:</span>
            {player.freeAgent!.linked.map((t) => (
              <Link key={t.slug} to={`/teams/${t.slug}`} className="text-[12px] font-bold rounded-full px-2.5 py-1 bg-white/[.07] text-white hover:bg-white/[.12]">
                {t.shortName}
              </Link>
            ))}
          </div>
        )}
      </div>

      <h2 className="section-title mb-2">Season by season</h2>
      <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden divide-y divide-white/[.055] mb-2">
        {player.seasons.map((s) => (
          <div key={s.season} className="flex items-center gap-3 px-4 py-2.5">
            <span className="w-12 shrink-0 text-white font-bold tabular-nums">{s.season}</span>
            <Link to={`/teams/${s.team.slug}`} className="min-w-0 flex-1 truncate text-white hover:text-brand-violet">
              {s.team.name}
              {s.reported && <span className="text-brand-violet">*</span>}
            </Link>
            <span className="shrink-0 text-right">
              <span className="block text-[12.5px] text-slate-300">{s.list ? LIST_LABEL[s.list] : "List not known"}</span>
              {s.salary != null && <span className="block text-[11.5px] text-slate-400 tabular-nums">{formatSalary(s.salary)} (reported)</span>}
            </span>
          </div>
        ))}
      </div>
      {player.seasons.some((s) => s.note) && (
        <ul className="text-[12px] text-slate-400 mb-2 list-disc pl-5">
          {player.seasons.filter((s) => s.note).map((s) => <li key={s.season}>{s.season}: {s.note}</li>)}
        </ul>
      )}
      <p className="text-[12px] text-slate-500 mb-6">
        * Reported, not yet announced by the club. Salaries are media reports, not official figures.
      </p>

      {player.transfers.length > 0 && (
        <>
          <h2 className="section-title mb-2">Moves</h2>
          <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden divide-y divide-white/[.055] mb-6">
            {player.transfers.map((t) => (
              <div key={t.id} className="px-4 py-2.5">
                <div className="text-white text-[14px] font-semibold">
                  {t.kind === "RE_SIGNED" ? `Re-signed with the ${t.toTeam?.shortName ?? t.toLabel}` : t.kind === "UPGRADED" ? `Upgraded: ${t.fromTeam?.shortName ?? t.fromLabel ? `${t.fromTeam?.shortName ?? t.fromLabel} → ` : ""}${t.toTeam?.shortName ?? t.toLabel}` : t.kind === "SIGNED" ? `${t.fromTeam?.shortName ?? t.fromLabel ?? "Signed"} → ${t.toTeam?.shortName ?? t.toLabel}` : t.kind === "RETIRED" ? "Retired" : `Released by the ${t.fromTeam?.shortName ?? t.fromLabel}`}
                  {t.contractUntil ? `, to ${t.contractUntil}` : ""}
                  {t.reported && <span className="text-brand-violet">*</span>}
                </div>
                <div className="text-[12px] text-slate-400">{new Date(t.announcedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {player.stories.length > 0 && (
        <>
          <h2 className="section-title mb-2">Latest news</h2>
          <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden divide-y divide-white/[.055]">
            {player.stories.map((s) => (
              <Link key={s.id} to={s.isOriginalArticle && s.slug ? `/news/${s.slug}` : `/story/${s.id}`} className="block px-4 py-2.5 hover:bg-white/[.03]">
                <div className="text-white text-[14px] font-semibold leading-snug">{s.headline}</div>
                <div className="text-[12px] text-slate-400">
                  {[s.sourceName, new Date(s.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })].filter(Boolean).join(" · ")}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      {said && said.length > 0 && (
        <>
          <div className="flex items-baseline justify-between mt-6 mb-2">
            <h2 className="section-title">What's been said</h2>
            {said.length > SAID_SHOWN && (
              <Link to={`/search?q=${encodeURIComponent(player.name)}`} className="text-[12.5px] font-bold text-brand-violet hover:text-brand-hover">
                See all {said.length} →
              </Link>
            )}
          </div>
          <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden divide-y divide-white/[.055]">
            {said.slice(0, SAID_SHOWN).map((r, i) => (
              <a key={i} href={r.url} target="_blank" rel="noreferrer" className="block px-4 py-3 hover:bg-white/[.03]">
                <div className="flex justify-between gap-3 text-[11.5px] text-slate-500 mb-0.5">
                  <span className="min-w-0 truncate">
                    <span className="font-bold text-brand-heliotrope uppercase tracking-wider">{r.podcast}</span>
                    {r.publishedAt && <span className="text-slate-400"> · {saidDate(r.publishedAt)}</span>}
                  </span>
                  {r.startSeconds !== null && <span className="shrink-0 font-mono">{saidTime(r.startSeconds)}</span>}
                </div>
                <div className="text-white text-[14px] font-semibold leading-snug">{r.episodeTitle}</div>
                <p className="text-slate-300 text-[13px] leading-relaxed mt-0.5 line-clamp-3">"{r.snippet}"</p>
              </a>
            ))}
          </div>
        </>
      )}
      </div>
    </div>
  );
}
