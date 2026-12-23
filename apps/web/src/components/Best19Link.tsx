import { Link } from "react-router-dom";

import type { Side } from "../lib/best19";
import { tapHaptic } from "../lib/platform";

// The way in to picking a team, on Home, a club's page and Players.
export default function Best19Link({ side, className = "" }: { side?: Pick<Side, "slug" | "shortName">; className?: string }) {
  return (
    <Link
      to={side ? `/best-19/${side.slug}` : "/best-19"}
      onClick={tapHaptic}
      className={`flex items-center gap-3.5 rounded-[18px] border border-white/[.07] bg-surface px-4 py-3 text-white hover:bg-surface-hover ${className}`}
    >
      {/* Seven little markers: a forward pack with halves behind. */}
      <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 text-brand-violet" fill="currentColor" aria-hidden="true">
        {[[7, 7], [18, 7], [29, 7], [18, 16], [11, 24], [25, 24], [18, 32]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.2" opacity={i < 3 ? 1 : i < 6 ? 0.7 : 0.45} />
        ))}
      </svg>
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-bold">Pick your {side ? `${side.shortName} ` : ""}best 19</span>
        <span className="block text-[13px] text-slate-400">Put them on the field and share it</span>
      </span>
      <span className="text-brand-violet" aria-hidden="true">→</span>
    </Link>
  );
}
