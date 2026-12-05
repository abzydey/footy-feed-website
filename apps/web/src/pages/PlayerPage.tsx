import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { api, PlayerProfile } from "../lib/api";
import { formatSalary, LIST_LABEL } from "../lib/contracts";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import TeamBadge from "../components/TeamBadge";
import { RowListSkeleton } from "../components/ui/Skeleton";
import NotFoundPage from "./NotFoundPage";

// One player: club, contract year by year (club, top 30 or development,
// reported salary), free agency status and links, tracker moves and our
// stories about him.
export default function PlayerPage() {
  const { slug = "" } = useParams();
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setPlayer(null);
    setMissing(false);
    api.getPlayer(slug).then(setPlayer).catch(() => setMissing(true));
  }, [slug]);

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
  if (!player) return <div className="max-w-3xl mx-auto p-4"><RowListSkeleton count={6} /></div>;

  const offContract = player.freeAgent && !player.seasons.some((s) => s.season >= player.freeAgent!.season && !s.reported);
  const reportedNext = player.seasons.find((s) => s.reported);

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-center gap-3.5 mb-4">
        {current && <TeamBadge team={current.team} size="lg" />}
        <div className="min-w-0">
          <h1 className="font-display italic font-black text-[28px] leading-tight tracking-tight text-white">{player.name}</h1>
          <p className="text-slate-400 text-[13.5px]">
            {[player.position, current?.team.name].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-surface border border-white/[.07] px-4 py-3.5 mb-5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Contract</div>
        <div className="text-white font-bold text-[16px] mt-0.5">
          {last ? `Signed to the end of ${last.season}${last.team.slug !== current?.team.slug ? ` (${last.team.shortName})` : ""}` : "No contract on record"}
        </div>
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

      <h2 className="font-display font-bold text-[17px] tracking-[.06em] text-white uppercase mb-2">Season by season</h2>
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
          <h2 className="font-display font-bold text-[17px] tracking-[.06em] text-white uppercase mb-2">Moves</h2>
          <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden divide-y divide-white/[.055] mb-6">
            {player.transfers.map((t) => (
              <div key={t.id} className="px-4 py-2.5">
                <div className="text-white text-[14px] font-semibold">
                  {t.kind === "RE_SIGNED" ? `Re-signed with the ${t.toTeam?.shortName ?? t.toLabel}` : t.kind === "SIGNED" ? `${t.fromTeam?.shortName ?? t.fromLabel ?? "Signed"} → ${t.toTeam?.shortName ?? t.toLabel}` : t.kind === "RETIRED" ? "Retired" : `Released by the ${t.fromTeam?.shortName ?? t.fromLabel}`}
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
          <h2 className="font-display font-bold text-[17px] tracking-[.06em] text-white uppercase mb-2">Latest news</h2>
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
    </div>
  );
}
