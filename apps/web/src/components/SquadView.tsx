import { MorphLink } from "../lib/morph";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, SquadGrid, SquadSeasonCell, TransferTeam } from "../lib/api";
import { formatSalary } from "../lib/contracts";
import { TEAM_BADGE_STYLE, teamAbbreviation, teamColors } from "../lib/teamBadge";
import LastUpdated from "./LastUpdated";
import { RowListSkeleton } from "./ui/Skeleton";

// A club's contracts as one grid: a row per player, a cell per season
// (2027–2031) filled in the club's colour while he's signed there, and in the
// other club's colour (with its abbreviation) once he's signed elsewhere.
// Reported deals have a dashed outline, development seasons a "D". Sorted by
// when each contract ends, soonest first, so the off-contract list is on top.
const YEARS = 5;
// Deals whose length hasn't been reported: the season after shows a "?" so
// they don't read as one-year deals.
const UNKNOWN_LENGTH = "Contract length not reported";

type Option = "PO" | "CO" | "MO";
type Row = SquadGrid["players"][number] & { until: number; cur: SquadSeasonCell | undefined; options: Map<number, Option> };

// Option years, from the season notes build_squads.py writes: "Player option
// for 2028", "Player options for 2028 and 2029", "Club option for 2031",
// "2027 is a mutual option". Option years aren't counted as contracted.
const OPTION_KIND: Record<string, Option> = { player: "PO", club: "CO", mutual: "MO" };
const OPTION_NAME: Record<Option, string> = { PO: "Player option", CO: "Club option", MO: "Mutual option" };
function optionYears(seasons: SquadSeasonCell[], teamId: string): Map<number, Option> {
  const out = new Map<number, Option>();
  for (const s of seasons) {
    if (s.team.id !== teamId || !s.note) continue;
    const ahead = s.note.match(/\b(player|club|mutual) options? for (\d{4})(?: and (\d{4}))?/i);
    if (ahead) for (const y of [ahead[2], ahead[3]]) if (y) out.set(Number(y), OPTION_KIND[ahead[1].toLowerCase()]);
    const self = s.note.match(/\b(\d{4}) is a (player|club|mutual) option/i);
    if (self) out.set(Number(self[1]), OPTION_KIND[self[2].toLowerCase()]);
  }
  return out;
}

export default function SquadView({ teamSlug }: { teamSlug: string; teamName: string }) {
  const [grid, setGrid] = useState<SquadGrid | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setGrid(null);
    setError(false);
    api.getSquadGrid(teamSlug).then(setGrid).catch(() => setError(true));
    // Counts the contract grid separately from the club page (tab, not a route).
    api.trackPageView("squad").catch(() => {});
  }, [teamSlug]);

  if (error) return <p className="text-slate-500 text-sm">Couldn't load the squad.</p>;
  if (!grid) return <RowListSkeleton count={8} />;

  const first = grid.firstSeason;
  const years = Array.from({ length: YEARS }, (_, i) => first + i);
  const teamId = grid.team.id;

  const rows: Row[] = grid.players.map((p) => {
    const atClub = new Set(p.seasons.filter((s) => s.team.id === teamId).map((s) => s.season));
    const start = Math.min(...atClub);
    let until = start;
    while (atClub.has(until + 1)) until++;
    return { ...p, until, cur: p.seasons.find((s) => s.season === first && s.team.id === teamId), options: optionYears(p.seasons, teamId) };
  });
  const bySurname = (a: Row, b: Row) => surname(a.name).localeCompare(surname(b.name)) || a.name.localeCompare(b.name);
  const current = rows.filter((r) => r.cur).sort((a, b) => a.until - b.until || bySurname(a, b));
  const joining = rows
    .filter((r) => !r.cur)
    .sort((a, b) => firstAt(a, teamId) - firstAt(b, teamId) || bySurname(a, b));

  const top30 = current.filter((r) => r.cur!.list === "TOP_30" && !r.cur!.reported).length;
  const open = Math.max(30 - top30, 0);
  const offContract = current.filter((r) => r.until === first && !r.seasons.some((s) => s.season === first + 1)).length;
  const hasClub = current.length > 0;

  return (
    <div>
      {hasClub && (
        <div className="rounded-2xl bg-surface border border-white/[.07] px-4 py-3 mb-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{first} top 30</div>
            <div className="text-white font-bold text-[15px] mt-0.5">
              {top30} signed · {open ? `${open} open` : "Full"}
            </div>
            <div className="text-[12.5px] text-slate-400 mt-0.5">
              {offContract} off contract at the end of {first}
            </div>
          </div>
          <div className="font-display italic font-black text-[34px] text-brand-violet leading-none">{open || "✓"}</div>
        </div>
      )}

      <Legend team={grid.team} />

      {hasClub && <Block title={`${first} squad (${current.length})`} rows={current} years={years} team={grid.team} />}
      {joining.length > 0 && <Block title={`Joining later (${joining.length})`} rows={joining} years={years} team={grid.team} />}

      <p className="text-[12px] text-slate-500 leading-relaxed mt-4">
        Contracts as reported. Clubs don't release salaries: figures shown under a name are media reports, and players without one haven't had a salary reported. Clubs don't always say whether a young
        player is top 30 or development, so counts can change. Spot something wrong? Let us know.{" "}
        <Link to="/contracts-explained" className="font-bold text-slate-400 hover:text-white">
          How NRL contracts work →
        </Link>
      </p>
      <LastUpdated kind="squads" className="mt-1.5" />
    </div>
  );
}

function Legend({ team }: { team: TransferTeam }) {
  const c = cellColor(team);
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11.5px] text-slate-400 mb-3">
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 h-3.5 rounded-[4px]" style={{ background: c }} /> Signed
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 h-3.5 rounded-[4px] grid place-items-center text-[8.5px] font-black" style={{ background: c, color: textOn(c) }}>D</span> Development
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 h-3.5 rounded-[4px] border border-dashed" style={{ borderColor: c, background: `${c}40` }} /> Reported*
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-3.5 px-1 rounded-[4px] border-[1.5px] grid place-items-center text-[8px] font-black" style={{ borderColor: c }}>PO</span> Player, club (CO) or mutual (MO) option
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 h-3.5 rounded-[4px] border border-white/15" /> Not signed
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-3.5 h-3.5 rounded-[4px] border border-dashed border-white/25 grid place-items-center text-[9px] font-black">?</span> Length not reported
      </span>
    </div>
  );
}

function Block({ title, rows, years, team }: { title: string; rows: Row[]; years: number[]; team: TransferTeam }) {
  const cols = { gridTemplateColumns: `minmax(0,1fr) repeat(${years.length}, 34px)` };
  return (
    <div className="mb-4">
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{title}</h3>
      <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden">
        <div className="grid gap-[3px] items-center px-3 py-2 border-b border-white/[.055]" style={cols}>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Player</span>
          {years.map((y) => (
            <span key={y} className="text-center text-[11px] font-bold text-slate-500 tabular-nums">
              {String(y).slice(2)}
            </span>
          ))}
        </div>
        <div className="divide-y divide-white/[.055]">
          {rows.map((r) => {
            const salary = (r.cur ?? r.seasons.find((s) => s.team.id === team.id))?.salary;
            const reported = r.seasons.some((s) => s.team.id === team.id && s.reported);
            const sub = [r.position, salary != null ? formatSalary(salary) : null].filter(Boolean).join(" · ");
            return (
              <MorphLink
                key={r.slug}
                page="player"
                state={{ player: { name: r.name, position: r.position, team: (r.seasons.find((c) => c.season >= 2027) ?? r.seasons[r.seasons.length - 1])?.team ?? null } }}
                to={`/players/${r.slug}`}
                className="grid gap-[3px] items-center px-3 py-2 hover:bg-white/[.03] transition-colors duration-150"
                style={cols}
              >
                <span className="min-w-0 pr-1.5">
                  <span className="block text-white font-bold text-[14px] leading-tight truncate">
                    {r.name}
                    {reported && <span className="text-brand-violet">*</span>}
                  </span>
                  {sub && <span className="block text-[11.5px] text-slate-400 truncate">{sub}</span>}
                </span>
                {years.map((y) => (
                  <Cell
                    key={y}
                    s={r.seasons.find((s) => s.season === y)}
                    team={team}
                    option={r.options.get(y)}
                    unknownLength={r.seasons.some((s) => s.season === y - 1 && s.note === UNKNOWN_LENGTH)}
                  />
                ))}
              </MorphLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Cell({ s, team, option, unknownLength }: { s: SquadSeasonCell | undefined; team: TransferTeam; option?: Option; unknownLength?: boolean }) {
  const base = "h-7 rounded-[6px] grid place-items-center text-[10px] font-black tracking-tight";
  const teamId = team.id;
  // An option year: outlined in the club's colour, with who holds the option.
  if (option && (!s || s.team.id === teamId)) {
    const c = cellColor(team);
    return (
      <span title={`${OPTION_NAME[option]}${s ? ` (${s.season})` : ""}`} className={`${base} border-[1.5px] text-[9px]`} style={{ borderColor: c, background: `${c}26` }}>
        <span className="text-white">{option}</span>
      </span>
    );
  }
  if (!s && unknownLength)
    return (
      <span title="Contract length not reported" className={`${base} border border-dashed border-white/25 text-slate-400 text-[12px]`}>
        ?
      </span>
    );
  if (!s) return <span className={`${base} border border-white/10`} />;
  const c = cellColor(s.team);
  const own = s.team.id === teamId;
  const label = own ? (s.list === "DEVELOPMENT" ? "D" : "") : teamAbbreviation(s.team);
  const title = `${s.season}: ${s.team.shortName}${s.list === "DEVELOPMENT" ? " (development)" : ""}${s.reported ? " — reported" : ""}`;
  if (s.reported)
    return (
      <span title={title} className={`${base} border-[1.5px] border-dashed`} style={{ borderColor: c, background: `${c}40`, color: own ? undefined : c }}>
        <span className={own ? "text-white" : ""}>{label}</span>
      </span>
    );
  return (
    <span title={title} className={base} style={{ background: c, color: textOn(c), opacity: own ? 1 : 0.85 }}>
      {label}
    </span>
  );
}

function surname(name: string) {
  return name.split(" ").slice(-1)[0];
}

function firstAt(r: Row, teamId: string) {
  return Math.min(...r.seasons.filter((s) => s.team.id === teamId).map((s) => s.season));
}

// A club colour that shows up on both the dark and the light card: the first
// mid-tone one (not Panthers' black or Roosters' white), else the first that
// isn't black or white (Manly's maroon), else Full Set Purple.
function cellColor(team: TransferTeam): string {
  const all = [...teamColors({ slug: team.slug, primaryColor: team.primaryColor ?? null }), ...(TEAM_BADGE_STYLE[team.slug]?.band ?? [])];
  return all.find((c) => luminance(c) > 0.08 && luminance(c) < 0.6) ?? all.find((c) => luminance(c) > 0.02 && luminance(c) < 0.6) ?? "#A855F7";
}

function textOn(hex: string) {
  return luminance(hex) > 0.45 ? "#0B1533" : "#FFFFFF";
}

function luminance(hex: string): number {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
