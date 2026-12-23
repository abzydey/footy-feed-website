import { useEffect, useState } from "react";

import { api, Game, LadderRow } from "../lib/api";
import { LADDER_SEASON } from "../lib/season";
import { ordinal } from "../lib/format";
import { teamColors } from "../lib/teamBadge";

// The two clubs' ladder records side by side, on a game's page before
// kickoff. A club that hasn't played a season yet shows as new.
export default function MatchupCard({ game }: { game: Game }) {
  const [rows, setRows] = useState<LadderRow[] | null>(null);
  useEffect(() => {
    api.getLadder().then((l) => setRows(l.rows)).catch(() => setRows([]));
  }, []);
  const find = (slug: string) => rows?.find((r) => r.team.slug === slug && r.played > 0) ?? null;
  const home = find(game.homeTeam.slug);
  const away = find(game.awayTeam.slug);
  if (!rows)
    return (
      <div aria-hidden="true">
        <div className="h-[25px] mb-2.5" />
        <div className="h-[274px] rounded-[22px] bg-surface border border-white/[.07] animate-pulse" />
        <div className="h-[26px]" />
      </div>
    );
  if (!home && !away) return null;

  const avg = (n: number, r: LadderRow) => n / r.played;
  const stats: { label: string; get: (r: LadderRow) => number; show: (r: LadderRow) => string; lowWins?: boolean; bar?: boolean }[] = [
    { label: "Ladder", get: (r) => r.rank, show: (r) => ordinal(r.rank), lowWins: true },
    { label: "Wins", get: (r) => r.wins, show: (r) => String(r.wins), bar: true },
    { label: "Points scored a game", get: (r) => avg(r.pointsFor, r), show: (r) => avg(r.pointsFor, r).toFixed(1), bar: true },
    { label: "Points conceded a game", get: (r) => avg(r.pointsAgainst, r), show: (r) => avg(r.pointsAgainst, r).toFixed(1), lowWins: true, bar: true },
  ];

  return (
    <section>
      <h2 className="section-title mb-2.5">How they compare</h2>
      <div className="rounded-[22px] bg-surface border border-white/[.07] px-5 py-1.5">
        {stats.map((s, i) => {
          const h = home && s.get(home);
          const a = away && s.get(away);
          const better = h == null || a == null || h === a ? null : h < a === Boolean(s.lowWins) ? "h" : "a";
          const value = (r: LadderRow | null, on: boolean) => (
            <span className={`w-14 font-display italic font-black text-[21px] leading-none tabular-nums ${on ? "text-white" : "text-slate-500"}`}>{r ? s.show(r) : "New"}</span>
          );
          return (
            <div key={s.label} className={`py-3.5 ${i > 0 ? "border-t border-white/[.06]" : ""}`}>
              <div className="flex items-center justify-between text-center">
                <span className="text-left">{value(home, better !== "a")}</span>
                <span className="text-[13px] text-slate-400">{s.label}</span>
                <span className="text-right">{value(away, better !== "h")}</span>
              </div>
              {s.bar && h != null && a != null && h + a > 0 && (
                <div className="mt-2.5 flex h-[5px] gap-1" aria-hidden="true">
                  <span className="rounded-full border border-white/[.16]" style={{ width: `${(h / (h + a)) * 100}%`, background: teamColors(game.homeTeam)[0] }} />
                  <span className="flex-1 rounded-full border border-white/[.16]" style={{ background: teamColors(game.awayTeam)[0] }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[12px] text-slate-500">{LADDER_SEASON} regular season.</p>
    </section>
  );
}
