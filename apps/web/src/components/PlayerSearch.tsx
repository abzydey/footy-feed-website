import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { api, PlayerSearchResult } from "../lib/api";

// "Find a player" box: type a name, get matching players with club and
// contract, tap through to the player's page.
export default function PlayerSearch({
  placeholder = "Find a player, e.g. Harry Grant",
  onPick,
}: {
  placeholder?: string;
  /** Choose a player instead of opening his page (Compare). */
  onPick?: (slug: string) => void;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<PlayerSearchResult[] | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults(null);
      return;
    }
    const id = ++seq.current;
    const t = setTimeout(() => {
      api.searchPlayers(term).then((r) => id === seq.current && setResults(r)).catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="relative">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label="Find a player"
        className="w-full bg-surface border border-white/[.1] rounded-xl px-3.5 py-2.5 text-white text-[14px] placeholder:text-slate-500 focus:outline-none focus:border-brand-violet"
      />
      {results && (
        <div className="absolute z-20 left-0 right-0 mt-1.5 bg-surface border border-white/[.1] rounded-xl overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.45)] max-h-80 overflow-y-auto">
          {results.length === 0 ? (
            <div className="px-3.5 py-3 text-[13px] text-slate-500">No players found.</div>
          ) : (
            results.map((r) => (
              <Link
                key={r.slug}
                to={`/players/${r.slug}`}
                onClick={(e) => {
                  setQ("");
                  if (onPick) {
                    e.preventDefault();
                    onPick(r.slug);
                  }
                }}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-white/[.04] border-b border-white/[.05] last:border-0"
              >
                <span className="min-w-0">
                  <span className="block text-white font-bold text-[14px] truncate">{r.name}</span>
                  <span className="block text-[12px] text-slate-400 truncate">{[r.position, r.team?.shortName].filter(Boolean).join(" · ")}</span>
                </span>
                {r.contractUntil && <span className="shrink-0 text-[12.5px] text-slate-300 tabular-nums">to {r.contractUntil}</span>}
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
