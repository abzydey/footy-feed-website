import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, ClubSummary } from "../lib/api";
import { useRefreshTick } from "../lib/refresh";
import { updatedLabel } from "./LastUpdated";

// "Where they stand": a club's contract position at a glance, at the top of
// its Overview. Top 30 spots for the coming season, who's signed for the one
// after, who's off contract, off-season moves and the club's players still
// on the free agency market. Squad counts are confirmed deals only.
export default function ClubSnapshot({ teamSlug, onOpenSquad }: { teamSlug: string; onOpenSquad: () => void }) {
  const [s, setS] = useState<ClubSummary | null>(null);
  const [failed, setFailed] = useState(false);
  const refreshTick = useRefreshTick();

  useEffect(() => {
    setFailed(false);
    api
      .getClubSummary(teamSlug)
      .then(setS)
      .catch(() => setFailed(true));
  }, [teamSlug, refreshTick]);

  // Holds the card's space while it loads, so the page below doesn't jump.
  if (!s) return failed ? null : <div className="mb-[26px] h-[362px] rounded-[18px] bg-surface border border-white/[.07] animate-pulse" aria-hidden="true" />;

  const { squad, nextSeason, moves, freeAgents } = s;
  // A new club with no squad yet for the coming season (the Chiefs before 2028).
  const hasSquad = squad.top30 + squad.development + squad.unknownList > 0;

  const tiles: { label: string; value: string; sub: string; accent?: boolean }[] = [];
  if (hasSquad)
    tiles.push({
      label: `${s.season} top 30`,
      value: `${squad.top30}/30`,
      sub: squad.open ? `${squad.open} spot${squad.open === 1 ? "" : "s"} open` : "Full",
      accent: true,
    });
  tiles.push({
    label: `Signed for ${nextSeason.season}`,
    value: `${nextSeason.signed}/30`,
    sub: [
      nextSeason.signed < 30 ? `${30 - nextSeason.signed} spot${30 - nextSeason.signed === 1 ? "" : "s"} to fill` : "Full",
      nextSeason.reported ? `+${nextSeason.reported} reported` : null,
      hasSquad ? null : "first NRL season",
    ]
      .filter(Boolean)
      .join(" · "),
  });
  if (hasSquad)
    tiles.push({
      label: `Off contract after ${s.season}`,
      value: String(squad.offContract),
      sub: freeAgents.available ? `${freeAgents.available} still on the market` : "None left on the market",
    });
  tiles.push({
    label: s.seasonMoves ? `${s.seasonMoves.season} ins and outs` : "Off-season moves",
    value: s.seasonMoves ? `+${s.seasonMoves.ins} / −${s.seasonMoves.outs}` : `+${moves.gains} / −${moves.losses}`,
    sub: [moves.reSigned ? `${moves.reSigned} re-signed` : null, moves.reported ? `${moves.reported} reported` : null].filter(Boolean).join(" · ") || "Gains / losses",
  });

  return (
    <section className="mb-[26px]">
      <div className="flex items-baseline justify-between mb-2.5">
        <h2 className="section-title">Where they stand</h2>
        <button type="button" onClick={onOpenSquad} className="text-meta font-bold text-brand-violet hover:text-brand-hover">
          Contract grid →
        </button>
      </div>
      <div className="rounded-[18px] bg-surface border border-white/[.07] overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-white/[.055]">
          {tiles.map((t) => (
            <div key={t.label} className="bg-surface px-4 py-3">
              <div className="text-meta font-semibold text-slate-400">{t.label}</div>
              <div className={`font-display italic font-black text-3xl leading-none mt-1.5 ${t.accent ? "text-brand-violet" : "text-white"}`}>{t.value}</div>
              <div className="text-xs text-slate-400 mt-1">{t.sub}</div>
            </div>
          ))}
        </div>
        {freeAgents.top.length > 0 && (
          <Link to={`/free-agents?team=${teamSlug}`} className="block px-4 py-3 border-t border-white/[.055] hover:bg-white/[.03] transition-colors duration-150">
            <div className="text-meta font-semibold text-slate-400">Biggest names on the market</div>
            <div className="text-sm text-white font-bold mt-1">
              {freeAgents.top.map((f) => f.player + (f.reported ? "*" : "")).join(", ")}
              <span className="text-brand-violet">{"\u00a0"}→</span>
            </div>
          </Link>
        )}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-white/[.055] text-xs text-slate-500">
          <span>{s.updatedAt ? updatedLabel(s.updatedAt) : "Confirmed deals only"}</span>
          <Link to="/contracts-explained" className="font-bold text-slate-400 hover:text-white">
            How NRL contracts work
          </Link>
        </div>
      </div>
    </section>
  );
}
