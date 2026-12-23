const Chevron = ({ d }: { d: string }) => (
  <svg width="7" height="11" viewBox="0 0 7 11" fill="none" className="shrink-0">
    <path d={d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Previous / round name / next, on Games and Judiciary. While the rounds load
// it shows the empty bar, so what's below doesn't move.
export default function RoundSwitcher({ rounds, round, onChange }: { rounds: string[] | null; round: string | null; onChange: (round: string) => void }) {
  const at = rounds && round ? rounds.indexOf(round) : -1;
  const prev = at > 0 ? rounds![at - 1] : null;
  const next = rounds && at >= 0 && at < rounds.length - 1 ? rounds[at + 1] : null;
  const button =
    "flex items-center justify-center h-10 w-10 rounded-full text-white/60 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent transition-colors duration-150";
  return (
    <div className="flex items-center justify-between gap-2 rounded-full bg-surface border border-white/[.07] px-2 py-1.5">
      <button type="button" disabled={!prev} onClick={() => prev && onChange(prev)} className={button} aria-label="Previous round">
        <Chevron d="M6 1L1.5 5.5L6 10" />
      </button>
      <span className="text-[15px] font-bold text-white">{rounds ? round : null}</span>
      <button type="button" disabled={!next} onClick={() => next && onChange(next)} className={button} aria-label="Next round">
        <Chevron d="M1 1L5.5 5.5L1 10" />
      </button>
    </div>
  );
}
