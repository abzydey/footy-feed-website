import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, LadderRow } from "../lib/api";
import TeamBadge from "../components/TeamBadge";
import { IN_SEASON, LADDER_SEASON } from "../lib/season";
import { useDocumentMeta } from "../lib/useDocumentMeta";

// Must match exactly between the column header and every row — see the
// design handoff's Ladder section: "# TEAM P W L D F A DIFF PTS".
const GRID_COLS = [27, 0, 21, 21, 21, 18, 31, 31, 38, 30].map((w) => (w ? `calc(${w}px * var(--text-scale, 1))` : "1fr")).join(" ");
const FINALS_CUTOFF_RANK = 8;

export default function LadderPage() {
  const [rows, setRows] = useState<LadderRow[] | null>(null);
  const [asOfRound, setAsOfRound] = useState<number | null>(null);
  const [roundInProgress, setRoundInProgress] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta({
    title: "NRL Ladder",
    description: "Full NRL ladder standings — points, wins, losses, points diff, and finals cutoff, updated every round.",
    path: "/ladder",
  });

  useEffect(() => {
    api
      .getLadder()
      .then((ladder) => {
        // A club still to play its first season isn't on last season's ladder.
        setRows(IN_SEASON ? ladder.rows : ladder.rows.filter((r) => r.played > 0));
        setAsOfRound(ladder.asOfRound);
        setRoundInProgress(ladder.roundInProgress);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <div className="bg-gradient-to-b from-surface-hover to-app px-5 pt-4 pb-3.5">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <h1 className="font-display italic font-black text-3xl leading-tight tracking-tight whitespace-nowrap text-white">
            {IN_SEASON ? "Ladder" : "Final Ladder"}
          </h1>
          <span className="flex items-center gap-1.5 bg-white/[.06] border border-white/[.12] rounded-full px-3 py-1.5 text-xs font-bold text-white/80">
            {LADDER_SEASON} NRL Premiership
          </span>
        </div>
        <div className="max-w-3xl mx-auto flex items-center gap-2.5 mt-2">
          {!rows && !error && <span className="h-4 w-[139px] rounded bg-white/[.06] animate-pulse" aria-hidden="true" />}
          {asOfRound !== null && (
            <>
              <span className="text-xs font-semibold text-slate-400">
                {roundInProgress ? `Round ${asOfRound} · in progress` : `After Round ${asOfRound}`} ·{" "}
                {rows?.length ?? 0} teams
              </span>
              <span className="w-[3px] h-[3px] rounded-full bg-white/22" />
            </>
          )}
          <span className="flex items-center gap-1.5 text-xs font-bold text-brand-violet">
            <span className="w-[9px] h-[3px] rounded-sm bg-brand-violet" />
            Finals spots
          </span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        {error && <p className="text-red-400 text-sm p-4">{error}</p>}

        {!rows && !error && (
          <div className="px-4 pt-px">
            {Array.from({ length: 17 }).map((_, i) => (
              <div key={i} className="h-10 bg-surface rounded-[14px] my-1.5 animate-pulse" />
            ))}
          </div>
        )}

        {rows && (
          <div className="overflow-x-auto scrollbar-hide">
            <div className="min-w-[calc(350px*var(--text-scale,1))]">
              <div
                className="grid items-center gap-0 px-3 py-[9px] bg-surface-alt border-y border-white/[.07] font-bold text-tag tracking-[.04em] text-slate-400"
                style={{ gridTemplateColumns: GRID_COLS }}
              >
                <span>#</span>
                <span>TEAM</span>
                <span className="text-center">P</span>
                <span className="text-center">W</span>
                <span className="text-center">L</span>
                <span className="text-center">D</span>
                <span className="text-right">F</span>
                <span className="text-right">A</span>
                <span className="text-right">DIFF</span>
                <span className="text-right">PTS</span>
              </div>

              {rows.map((row) => {
                const top8 = row.rank <= FINALS_CUTOFF_RANK;
                return (
                  <div key={row.team.id}>
                    <Link
                      to={`/teams/${row.team.slug}`}
                      className={`grid items-center px-3 py-2.5 border-b border-white/5 ${top8 ? "bg-brand-violet/[.07] shadow-[inset_3px_0_0_theme(colors.brand.violet)]" : ""}`}
                      style={{ gridTemplateColumns: GRID_COLS }}
                    >
                      <span className="flex items-center gap-[3px]">
                        <span className={`font-display font-bold text-sm ${top8 ? "text-brand-violet" : "text-slate-400"}`}>
                          {row.rank}
                        </span>
                        {/* Typographic, not coloured — same "no status colour" rule as W/L elsewhere. */}
                        {row.movement === "up" && <span className="text-slate-400 text-[9px] leading-none">▲</span>}
                        {row.movement === "down" && <span className="text-slate-400 text-[9px] leading-none">▼</span>}
                      </span>
                      <span className="flex items-center gap-2 min-w-0">
                        <TeamBadge team={row.team} size="sm" />
                        <span className="text-meta font-bold tracking-[-.01em] text-white truncate">
                          {row.team.shortName}
                        </span>
                      </span>
                      <span className="text-center text-xs font-semibold tabular-nums text-slate-400">{row.played}</span>
                      <span className="text-center text-xs font-semibold tabular-nums text-slate-400">{row.wins}</span>
                      <span className="text-center text-xs font-semibold tabular-nums text-slate-400">{row.losses}</span>
                      <span className="text-center text-xs font-semibold tabular-nums text-slate-400">{row.draws}</span>
                      <span className="text-right text-xs font-semibold tabular-nums text-slate-400">{row.pointsFor}</span>
                      <span className="text-right text-xs font-semibold tabular-nums text-slate-400">{row.pointsAgainst}</span>
                      <span
                        className={`text-right text-xs font-bold tabular-nums ${
                          row.pointsDifferential > 0 ? "text-white/80" : "text-slate-400"
                        }`}
                      >
                        {row.pointsDifferential > 0 ? `+${row.pointsDifferential}` : row.pointsDifferential}
                      </span>
                      <span className="text-right font-display font-bold text-lg tabular-nums text-white">
                        {row.competitionPoints}
                      </span>
                    </Link>
                    {row.rank === FINALS_CUTOFF_RANK && (
                      <div className="flex items-center gap-[9px] px-4 py-[7px] bg-app">
                        <span className="flex-1 h-px bg-gradient-to-r from-brand-violet/55 to-transparent" />
                        <span className="font-display font-bold text-tag tracking-[.16em] text-slate-400 whitespace-nowrap">
                          FINALS CUT-OFF
                        </span>
                        <span className="flex-1 h-px bg-gradient-to-l from-brand-violet/55 to-transparent" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {rows && (
          <p className="text-tag leading-relaxed font-medium text-slate-400 mx-4 my-5">
            Points: 2 per win, 1 per draw. Ties split on points differential.
          </p>
        )}
      </div>
    </div>
  );
}
