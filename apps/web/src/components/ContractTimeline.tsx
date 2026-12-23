import { PlayerProfile } from "../lib/api";
import { teamColors } from "../lib/teamBadge";

// A player's contract as a bar, one block per season in that club's colours,
// with the first empty season after it as an outline. A deal that's only
// reported is faded with a dashed edge, as elsewhere.
export default function ContractTimeline({ seasons }: { seasons: PlayerProfile["seasons"] }) {
  if (seasons.length === 0) return null;
  const end = seasons[seasons.length - 1].season;
  return (
    <div className="mt-3 mb-1 flex gap-1.5" aria-hidden="true">
      {seasons.map((s) => {
        const [c1, c2] = teamColors(s.team);
        return (
          <div key={s.season} className="flex-1 min-w-0">
            <div
              className={`h-9 rounded-lg overflow-hidden border ${s.reported ? "opacity-50 border-dashed border-white/60" : "border-white/[.14]"}`}
              style={{ background: `linear-gradient(115deg, ${c1 ?? "rgb(var(--c-surface-inset))"} 0 72%, ${c2 ?? c1 ?? "transparent"} 72%)`, backgroundOrigin: "border-box" }}
            />
            <div className="mt-1.5 text-[12px] font-bold text-white tabular-nums">{s.season}</div>
            <div className="text-[11px] text-slate-400 truncate">
              {s.team.shortName}
              {s.reported && "*"}
            </div>
          </div>
        );
      })}
      <div className="flex-1 min-w-0">
        <div className="h-9 rounded-lg border border-dashed border-white/20" />
        <div className="mt-1.5 text-[12px] font-bold text-slate-500 tabular-nums">{end + 1}</div>
        <div className="text-[11px] text-slate-500 truncate">Open</div>
      </div>
    </div>
  );
}
