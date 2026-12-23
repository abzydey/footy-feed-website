import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { api, Team, Transfer } from "../lib/api";
import { useRefreshTick } from "../lib/refresh";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import TeamBadge from "../components/TeamBadge";
import TransferRow from "../components/TransferRow";
import LastUpdated from "../components/LastUpdated";
import PageHero from "../components/ui/PageHero";
import PlayerSearch from "../components/PlayerSearch";
import { TransferListSkeleton } from "../components/ui/Skeleton";

// The season the off-season moves are for: from September on, next year.
function upcomingSeason(): number {
  const now = new Date();
  return now.getFullYear() + (now.getMonth() >= 8 ? 1 : 0);
}

function Section({ title, moves, empty }: { title: string; moves: Transfer[]; empty: string }) {
  return (
    <section className="rounded-[22px] bg-surface border border-white/[.07] px-4 pt-3.5 pb-1.5">
      <div className="flex items-center justify-between mb-1">
        <h2 className="card-title">{title}</h2>
        <span className="text-[12px] font-bold text-slate-500">{moves.length}</span>
      </div>
      {moves.length === 0 ? (
        <p className="text-[13px] text-slate-500 py-3">{empty}</p>
      ) : (
        moves.map((t, i) => <TransferRow key={t.id} transfer={t} divider={i > 0} />)
      )}
    </section>
  );
}

const PAGE_SIZE = 30;

const monthOf = (iso: string) => new Date(iso).toLocaleDateString("en-AU", { month: "long", year: "numeric" });

// The newest moves under a heading for each month, thirty at a time.
function LatestMoves({ moves, complete }: { moves: Transfer[]; complete: boolean }) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const months: { month: string; rows: Transfer[] }[] = [];
  for (const t of moves.slice(0, shown)) {
    const month = monthOf(t.announcedAt);
    const last = months[months.length - 1];
    if (last?.month === month) last.rows.push(t);
    else months.push({ month, rows: [t] });
  }
  if (moves.length === 0) return <p className="text-[13px] text-slate-500 py-3">No confirmed moves yet.</p>;
  return (
    <div className="space-y-6">
      {months.map((m) => (
        <section key={m.month}>
          <h2 className="section-title mb-2.5">{m.month}</h2>
          <div className="rounded-[22px] bg-surface border border-white/[.07] px-4 py-1">
            {m.rows.map((t, i) => (
              <TransferRow key={t.id} transfer={t} divider={i > 0} />
            ))}
          </div>
        </section>
      ))}
      {(moves.length > shown || !complete) && (
        <button
          type="button"
          onClick={() => setShown((n) => n + PAGE_SIZE)}
          className="w-full rounded-full border border-white/[.14] py-3 text-[14px] font-bold text-white hover:border-brand-violet/50"
        >
          Show more moves
        </button>
      )}
    </div>
  );
}

// Signings tracker: every confirmed move, newest first, or one club's
// gains, losses and re-signings. The club picker is in the URL (?team=)
// so a club's view can be shared or bookmarked.
export default function SigningsPage() {
  const [params, setParams] = useSearchParams();
  const teamSlug = params.get("team") ?? undefined;
  const [moves, setMoves] = useState<Transfer[] | null>(null);
  // The newest thirty come first so the page opens quickly; the rest follow.
  const [complete, setComplete] = useState(false);
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [clubMoves, setClubMoves] = useState<{ slug: string; moves: Transfer[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refreshTick = useRefreshTick();

  useDocumentMeta({
    title: "NRL Signings Tracker",
    description: "Every confirmed NRL signing, re-signing and departure, club by club.",
    path: "/signings",
  });

  useEffect(() => {
    let gotAll = false;
    api.listTransfers({ limit: PAGE_SIZE }).then((m) => !gotAll && setMoves((prev) => prev ?? m)).catch(() => {});
    api
      .listTransfers({ limit: 500 })
      .then((all) => {
        gotAll = true;
        setMoves(all);
        setComplete(true);
      })
      .catch((err) => setError(err.message));
    api.listTeams().then(setTeams).catch(() => setTeams((prev) => prev ?? []));
  }, [refreshTick]);

  useEffect(() => {
    if (!teamSlug) return;
    let live = true;
    api
      .listTransfers({ team: teamSlug })
      .then((m) => live && setClubMoves({ slug: teamSlug, moves: m }))
      .catch((err) => live && setError(err.message));
    return () => {
      live = false;
    };
  }, [teamSlug, refreshTick]);

  const team = teams?.find((t) => t.slug === teamSlug) ?? null;

  const split = useMemo(() => {
    if (!team || clubMoves?.slug !== team.slug) return null;
    const rows = clubMoves.moves;
    return {
      gains: rows.filter((m) => (m.kind === "SIGNED" || m.kind === "UPGRADED") && m.toTeam?.id === team.id),
      losses: rows.filter((m) => m.kind !== "RE_SIGNED" && m.kind !== "UPGRADED" && m.fromTeam?.id === team.id),
      stayed: rows.filter((m) => m.kind === "RE_SIGNED" && m.toTeam?.id === team.id),
    };
  }, [clubMoves, team]);

  const pick = (slug?: string) => {
    const next = new URLSearchParams(params);
    if (slug) next.set("team", slug);
    else next.delete("team");
    setParams(next, { replace: true });
  };

  const chip = (active: boolean) =>
    `shrink-0 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-bold whitespace-nowrap transition-colors duration-150 ${
      active ? "bg-brand-violet text-white border-transparent" : "bg-white/[.04] text-white/60 border-white/[.14] hover:text-white"
    }`;

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-5">
      <PageHero
        eyebrow={`${upcomingSeason()} season`}
        title="Signings Tracker"
        subtitle="Every confirmed signing, re-signing and departure, club by club."
      />
      <LastUpdated kind="transfers" className="!mt-1.5" />

      <div className="mt-3 mb-1">
        <PlayerSearch />
      </div>

      <Link
        to="/free-agents"
        className="flex items-center justify-between gap-3 rounded-[18px] border border-brand-violet/30 bg-brand-violet/[.08] px-4 py-3 hover:border-brand-violet/60"
      >
        <span className="text-[14px] font-bold text-white">Free agency 2028: who's still available?</span>
        <span className="text-brand-violet" aria-hidden="true">→</span>
      </Link>

      {!teams && <div className="h-[34px]" aria-hidden="true" />}
      {teams && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          <button type="button" onClick={() => pick()} className={chip(!teamSlug)}>
            All clubs
          </button>
          {teams.map((t) => (
            <button key={t.id} type="button" onClick={() => pick(t.slug)} className={chip(t.slug === teamSlug)}>
              <TeamBadge team={t} size="sm" className="!w-5 !h-5" />
              {t.shortName}
            </button>
          ))}
        </div>
      )}

      {error && <p className="text-red-400 text-sm">{error}</p>}
      {(teamSlug ? !split : !moves) && !error && <TransferListSkeleton />}

      {moves && !teamSlug && <LatestMoves moves={moves} complete={complete} />}

      {split && team && (
        <div className="space-y-4">
          <Section title={`Gains · ${team.shortName}`} moves={split.gains} empty="No new signings confirmed yet." />
          <Section title="Losses" moves={split.losses} empty="No confirmed departures yet." />
          <Section title="Re-signed" moves={split.stayed} empty="No re-signings confirmed yet." />
        </div>
      )}
    </div>
  );
}
