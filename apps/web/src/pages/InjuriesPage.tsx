import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, InjuredPlayer } from "../lib/api";
import { CardListSkeleton } from "../components/ui/Skeleton";
import PageHero from "../components/ui/PageHero";
import TeamBadge from "../components/TeamBadge";
import { useDocumentMeta } from "../lib/useDocumentMeta";

// Same colour convention as TeamPage's per-team injury list (INJURY_COLOR)
// — kept in sync manually, there being no shared component between a
// single-team list and this league-wide one.
const STATUS_COLOR: Record<string, string> = {
  QUESTIONABLE: "text-white/50",
  OUT: "text-brand-siren",
  INJURED: "text-brand-siren",
  SUSPENDED: "text-brand-siren",
};

// League-wide version of the per-team injury list already on TeamPage —
// same Player.currentStatus data, just every club at once instead of one at
// a time. Grouped by team (API returns team-name-then-player-name order
// already), each row showing the free-text note as the "injury/expected
// return" detail — there's no separate structured return-date field, same
// as every other status text in this app (see schema.prisma comment on
// Player.currentStatusNote, e.g. "Hamstring, expected back Rd 15").
export default function InjuriesPage() {
  const [players, setPlayers] = useState<InjuredPlayer[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta({
    title: "Injuries",
    description: "Every NRL club's current injury and availability list in one place — player, status, and details.",
    path: "/injuries",
  });

  useEffect(() => {
    api.listInjuries().then(setPlayers).catch((err) => setError(err.message));
  }, []);

  const grouped = (players ?? []).reduce<{ teamId: string; team: InjuredPlayer["team"]; rows: InjuredPlayer[] }[]>(
    (acc, p) => {
      const group = acc.find((g) => g.teamId === p.team.id);
      if (group) group.rows.push(p);
      else acc.push({ teamId: p.team.id, team: p.team, rows: [p] });
      return acc;
    },
    []
  );

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-5">
      <PageHero title="Injuries" subtitle="Who's out at every club, and when they're due back." />

      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!players && !error && <CardListSkeleton count={5} height="h-[190px]" />}
      {players && players.length === 0 && <p className="text-slate-500 text-sm">No injuries reported.</p>}

      {grouped.length > 0 && (
        <div className="space-y-4">
          {grouped.map(({ teamId, team, rows }) => (
            <section key={teamId} className="rounded-[22px] bg-surface border border-white/[.07] px-4 pt-4 pb-1.5">
              <Link to={`/teams/${team.slug}`} className="flex items-center gap-3 pb-3">
                <TeamBadge team={team} size="sm" />
                <h2 className="card-title flex-1">{team.shortName}</h2>
                <span className="text-[13px] font-semibold text-slate-400 tabular-nums">{rows.length}</span>
              </Link>
              {rows.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 border-t border-white/[.06] py-2.5">
                  <div className="min-w-0">
                    {p.playerSlug ? (
                      <Link to={`/players/${p.playerSlug}`} className="text-[14.5px] font-bold text-white hover:text-brand-hover">
                        {p.name}
                      </Link>
                    ) : (
                      <span className="text-[14.5px] font-bold text-white">{p.name}</span>
                    )}
                    {p.currentStatusNote && <div className="mt-0.5 text-[13px] leading-snug text-slate-400">{p.currentStatusNote}</div>}
                  </div>
                  <span className={`shrink-0 text-[13px] font-bold whitespace-nowrap ${STATUS_COLOR[p.currentStatus] ?? "text-white/50"}`}>
                    {p.currentStatus.charAt(0) + p.currentStatus.slice(1).toLowerCase()}
                  </span>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
