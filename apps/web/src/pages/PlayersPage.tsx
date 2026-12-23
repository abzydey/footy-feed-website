import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, FreeAgent, Team, Transfer } from "../lib/api";
import { byTier, isDone, isReported } from "../lib/freeAgents";
import PageHero from "../components/ui/PageHero";
import SectionLabel from "../components/ui/SectionLabel";
import Best19Link from "../components/Best19Link";
import PlayerSearch from "../components/PlayerSearch";
import { MorphLink } from "../lib/morph";
import TeamBadge from "../components/TeamBadge";
import { useDocumentMeta } from "../lib/useDocumentMeta";

// The Players page (More menu, owner 7 Dec 2026): find any player, the
// biggest names still off contract, the latest moves, and every club's
// contract grid one tap away.

// Same rule as scripts/research/build_squads.py slugify(), which makes the
// player page slugs.
export const playerSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\x00-\x7f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const MOVE: Record<Transfer["kind"], string> = { SIGNED: "Signed", RE_SIGNED: "Re-signed", UPGRADED: "Upgraded", RELEASED: "Released", RETIRED: "Retired" };

export default function PlayersPage() {
  const [agents, setAgents] = useState<FreeAgent[] | null>(null);
  const [moves, setMoves] = useState<Transfer[] | null>(null);
  const [teams, setTeams] = useState<Team[] | null>(null);

  useDocumentMeta({
    title: "NRL Players and Contracts",
    description: "Find any NRL player's contract, club and reported salary, the biggest names off contract for 2028, and the latest signings.",
    path: "/players",
  });

  useEffect(() => {
    api.listFreeAgents().then((r) => setAgents(r.players)).catch(() => setAgents([]));
    api.listTransfers({ limit: 8 }).then(setMoves).catch(() => setMoves([]));
    api.listTeams().then(setTeams).catch(() => setTeams([]));
  }, []);

  const available = (agents ?? []).filter((p) => p.tier && !isDone(p) && !isReported(p)).sort(byTier).slice(0, 10);

  return (
    <div className="max-w-3xl lg:max-w-5xl mx-auto p-4 lg:px-5 space-y-6">
      <PageHero title="Players" subtitle="Every NRL player's contract, club and reported salary." />
      <PlayerSearch />
      <Best19Link />
      <Link to="/compare" className="flex items-center justify-between rounded-[18px] border border-white/[.07] bg-surface px-4 py-3 text-[14.5px] font-bold text-white">
        Compare two players
        <span className="text-brand-violet" aria-hidden="true">→</span>
      </Link>

      <section>
        <div className="flex items-baseline justify-between mb-2">
          <SectionLabel>Biggest names off contract</SectionLabel>
          <Link to="/free-agents" className="shrink-0 text-[13px] font-bold text-brand-violet hover:text-brand-hover">
            See all →
          </Link>
        </div>
        <div className="rounded-2xl bg-surface border border-white/[.07] divide-y divide-white/[.06] overflow-hidden">
          {!agents && <div className="h-[590px]" />}
          {available.map((p) => (
            <MorphLink key={p.id} page="player" state={{ player: { name: p.player, position: p.position ?? null, team: p.team } }} to={`/players/${playerSlug(p.player)}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-hover">
              {p.team ? <TeamBadge team={p.team} size="sm" /> : <span className="w-6 shrink-0" />}
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-[14.5px] text-white truncate">{p.player}</span>
                <span className="block text-[12px] text-slate-500 truncate">
                  {[p.position, p.team?.shortName].filter(Boolean).join(" · ")}
                </span>
              </span>
              {p.linked.length > 0 && (
                <span className="text-[11.5px] text-slate-500 shrink-0">
                  {p.linked.length} club{p.linked.length === 1 ? "" : "s"} linked
                </span>
              )}
            </MorphLink>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-2">
          <SectionLabel>Latest moves</SectionLabel>
          <Link to="/signings" className="shrink-0 text-[13px] font-bold text-brand-violet hover:text-brand-hover">
            See all →
          </Link>
        </div>
        <div className="rounded-2xl bg-surface border border-white/[.07] divide-y divide-white/[.06] overflow-hidden">
          {!moves && <div className="h-[472px]" />}
          {(moves ?? []).map((m) => {
            const club = m.kind === "RELEASED" || m.kind === "RETIRED" ? m.fromTeam : m.toTeam;
            const where = m.kind === "SIGNED" ? `→ ${m.toTeam?.shortName ?? m.toLabel ?? ""}` : (club?.shortName ?? m.fromLabel ?? "");
            return (
              <Link key={m.id} to={`/players/${playerSlug(m.player)}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-hover">
                {club ? <TeamBadge team={club} size="sm" /> : <span className="w-6 shrink-0" />}
                <span className="flex-1 min-w-0">
                  <span className="block font-bold text-[14.5px] text-white truncate">
                    {m.player}
                    {m.reported && <span className="text-brand-violet">*</span>}
                  </span>
                  <span className="block text-[12px] text-slate-500 truncate">
                    {MOVE[m.kind]} {where}
                    {m.fromSeason ? ` · from ${m.fromSeason}` : ""}
                    {m.contractUntil ? ` · to ${m.contractUntil}` : ""}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
        {(moves ?? []).some((m) => m.reported) && (
          <p className="mt-1.5 text-[11.5px] text-slate-500">* Reported, not yet confirmed by the club.</p>
        )}
      </section>

      <section>
        <SectionLabel>Squads and contracts by club</SectionLabel>
        <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {(teams ?? []).map((t) => (
            <Link
              key={t.id}
              to={`/teams/${t.slug}?tab=squad`}
              className="flex items-center gap-2.5 rounded-xl bg-surface border border-white/[.07] px-3 py-2.5 hover:border-brand-violet/45 transition-colors duration-150"
            >
              <TeamBadge team={t} size="sm" />
              <span className="font-bold text-[13.5px] text-white truncate">{t.shortName}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
