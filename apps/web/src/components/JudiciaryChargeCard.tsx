import { JudiciaryCharge } from "../lib/api";
import TeamBadge from "./TeamBadge";

function formatPenalty(charge: JudiciaryCharge): string {
  const parts: string[] = [];
  if (charge.matchesToServe) parts.push(`${charge.matchesToServe} match${charge.matchesToServe === 1 ? "" : "es"}`);
  if (charge.financialPenalty) parts.push(`$${charge.financialPenalty.toLocaleString()}`);
  return parts.length > 0 ? parts.join(" + ") : "—";
}

// Shared between JudiciaryPage's own round view and Home's "Judiciary" feed
// filter, so the two never drift apart in what a charge card looks like.
export default function JudiciaryChargeCard({ charge: c }: { charge: JudiciaryCharge }) {
  return (
    <div className="rounded-[22px] bg-surface border border-white/[.07] p-4">
      <div className="flex items-start gap-3">
        <TeamBadge team={c.team} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="text-[16px] font-bold leading-tight text-white">{c.player}</div>
          <div className="mt-0.5 text-[12.5px] text-slate-400">{c.team.shortName}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display italic font-black text-[17px] leading-tight text-white">{formatPenalty(c)}</div>
          <div className="mt-0.5 text-[12.5px] text-slate-400">{c.grade}</div>
        </div>
      </div>
      <p className="mt-3 border-t border-white/[.06] pt-3 text-[14px] leading-snug text-slate-300">
        {c.charge}
        {c.result && <span className="text-slate-400"> · {c.result}</span>}
      </p>
    </div>
  );
}
