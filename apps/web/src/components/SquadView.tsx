import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, Squad, SquadEntry } from "../lib/api";
import { formatSalary } from "../lib/contracts";
import { RowListSkeleton } from "./ui/Skeleton";

// A club's squad for a season, from its Squad tab: top 30 (and how many of
// the 30 spots are open), development list, and anyone whose list isn't
// known. Each player links to his page.
export default function SquadView({ teamSlug, teamName }: { teamSlug: string; teamName: string }) {
  const [season, setSeason] = useState<number | undefined>(undefined);
  const [squad, setSquad] = useState<Squad | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
    api.getSquad(teamSlug, season).then(setSquad).catch(() => setError(true));
  }, [teamSlug, season]);

  if (error) return <p className="text-slate-500 text-sm">Couldn't load the squad.</p>;
  if (!squad) return <RowListSkeleton count={8} />;

  const top30 = squad.players.filter((p) => p.list === "TOP_30" && !p.reported);
  const dev = squad.players.filter((p) => p.list === "DEVELOPMENT" && !p.reported);
  const unknown = squad.players.filter((p) => p.list === null && !p.reported);
  const reported = squad.players.filter((p) => p.reported);
  const open = Math.max(30 - top30.length, 0);
  const seasons = squad.seasons.length ? squad.seasons.filter((s) => s >= 2027).slice(0, 4) : [squad.season];

  return (
    <div>
      <div className="flex gap-1.5 mb-3 overflow-x-auto">
        {seasons.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSeason(s)}
            className={`text-[12.5px] font-bold rounded-full px-3.5 py-1.5 border transition-colors duration-150 ${
              s === squad.season ? "bg-brand-violet border-brand-violet text-white" : "border-white/15 text-white/60 hover:text-white"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-surface border border-white/[.07] px-4 py-3 mb-4 flex items-center justify-between">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{squad.season} top 30</div>
          <div className="text-white font-bold text-[15px] mt-0.5">
            {top30.length} signed · {open ? `${open} open` : "Full"}
          </div>
        </div>
        <div className="font-display italic font-black text-[34px] text-brand-violet leading-none">{open || "✓"}</div>
      </div>

      <Section title={`Top 30 (${top30.length})`} players={top30} teamName={teamName} season={squad.season} />
      {dev.length > 0 && <Section title={`Development (${dev.length})`} players={dev} teamName={teamName} season={squad.season} />}
      {unknown.length > 0 && <Section title="Top 30 or development not known" players={unknown} teamName={teamName} season={squad.season} />}
      {reported.length > 0 && <Section title="Reported, not yet announced" players={reported} teamName={teamName} season={squad.season} />}

      <p className="text-[12px] text-slate-500 leading-relaxed mt-4">
        Contracts as reported. Clubs don't release salaries: figures shown are media reports, and players without one haven't had a salary reported. Clubs don't always say whether a young
        player is top 30 or development, so counts can change. Spot something wrong? Let us know.
      </p>
    </div>
  );
}

function Section({ title, players, season }: { title: string; players: SquadEntry[]; teamName: string; season: number }) {
  return (
    <div className="mb-4">
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{title}</h3>
      <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden divide-y divide-white/[.055]">
        {players.map((p) => (
          <Link
            key={p.slug}
            to={`/players/${p.slug}`}
            className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[.03] transition-colors duration-150"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-white font-bold text-[14.5px] truncate">
                {p.name}
                {p.reported && <span className="text-brand-violet">*</span>}
              </span>
              {(p.position || p.nextClub) && (
                <span className="block text-[12px] text-slate-400 truncate">
                  {[p.position, p.nextClub ? `Joins ${p.nextClub.team.shortName} ${p.nextClub.from}${p.nextClub.reported ? "*" : ""}` : null]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              )}
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-white text-[13px] font-semibold tabular-nums">
                {p.contractUntil === season ? `${season} only` : `to ${p.contractUntil}`}
              </span>
              {p.salary != null && <span className="block text-[11.5px] text-slate-400 tabular-nums">{formatSalary(p.salary)} (reported)</span>}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
