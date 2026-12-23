import { PlayerProfile } from "../lib/api";
import { teamColors } from "../lib/teamBadge";
import TeamBadge from "./TeamBadge";

type Season = PlayerProfile["seasons"][number];

// A player's contract as one raked bar per club, as long as his seasons
// there, then an open space after it. A deal that's only reported is faded
// with a dashed edge, as elsewhere.
export default function ContractTimeline({ seasons }: { seasons: Season[] }) {
  if (seasons.length === 0) return null;
  const runs: Season[][] = [];
  for (const s of seasons) {
    const run = runs[runs.length - 1];
    const prev = run?.[run.length - 1];
    if (prev && prev.team.slug === s.team.slug && prev.reported === s.reported && s.season === prev.season + 1) run.push(s);
    else runs.push([s]);
  }
  const end = seasons[seasons.length - 1].season;
  return (
    <div className="mt-4 mb-2 flex gap-1" aria-hidden="true">
      {runs.map((run) => {
        const { team, reported } = run[0];
        const [c1 = "#25346A", c2 = c1] = teamColors(team);
        // One season among many is too narrow for a name: show the badge.
        const tight = run.length === 1 && seasons.length > 2;
        return (
          <div key={run[0].season} className="min-w-0" style={{ flex: run.length }}>
            <div
              className={`force-dark flex h-[52px] items-center overflow-hidden rounded-xl text-white ${tight ? "justify-center" : "px-3.5"} ${reported ? "border border-dashed border-white/70" : ""}`}
              style={{
                background: `linear-gradient(90deg, rgb(11 21 51 / ${reported ? 0.75 : 0.55}), rgb(11 21 51 / ${reported ? 0.5 : 0.05}) 75%), linear-gradient(106deg, ${c1} 0 calc(100% - 34px), ${tight ? c1 : c2} calc(100% - 34px))`,
                backgroundOrigin: "border-box",
              }}
            >
              {tight ? (
                <span className="flex items-center font-bold">
                  <TeamBadge team={team} size="sm" />
                  {reported && "*"}
                </span>
              ) : (
                <span className="truncate font-display text-[17px] font-black italic uppercase">
                  {team.shortName}
                  {reported && "*"}
                </span>
              )}
            </div>
            <Years years={run.map((s) => s.season)} />
          </div>
        );
      })}
      <div className="min-w-0 flex-1">
        <div className="flex h-[52px] items-center rounded-xl border border-dashed border-white/20 px-2.5 text-[12.5px] font-semibold text-slate-400">Open</div>
        <div className="mt-1.5 text-center text-[13px] font-bold tabular-nums text-slate-500">{end + 1}</div>
      </div>
    </div>
  );
}

function Years({ years }: { years: number[] }) {
  return (
    <div className="mt-1.5 flex text-[13px] font-bold tabular-nums text-white">
      {years.map((y) => (
        <span key={y} className="flex-1 text-center">
          {years.length > 4 ? `\u2019${String(y).slice(2)}` : y}
        </span>
      ))}
    </div>
  );
}
