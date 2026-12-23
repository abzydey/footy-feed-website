import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { api, PlayerProfile } from "../lib/api";
import { formatSalary } from "../lib/contracts";
import { drawCompareCard } from "../lib/playerCard";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import ClubCanvas from "../components/ClubCanvas";
import PlayerSearch from "../components/PlayerSearch";
import SharePicture from "../components/SharePicture";
import TeamBadge from "../components/TeamBadge";
import PageHero from "../components/ui/PageHero";

// Two players side by side: club, contract, reported salary and where
// they're headed. The pair lives in the address (?a=&b=), so it can be shared.
const IDEAS: [string, string, string][] = [
  ["nathan-cleary", "sam-walker", "Cleary v Walker"],
  ["harry-grant", "reece-walsh", "Grant v Walsh"],
  ["cameron-munster", "nathan-cleary", "Munster v Cleary"],
];

const currentOf = (p: PlayerProfile) => p.seasons.find((s) => s.season >= 2027) ?? p.seasons[p.seasons.length - 1];
const lastOf = (p: PlayerProfile) => p.seasons[p.seasons.length - 1];

function usePlayer(slug: string | null) {
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  useEffect(() => {
    setPlayer(null);
    if (!slug) return;
    let live = true;
    api.getPlayer(slug).then((p) => live && setPlayer(p)).catch(() => {});
    return () => {
      live = false;
    };
  }, [slug]);
  return player;
}

function Side({ slug, player, onPick, onClear }: { slug: string | null; player: PlayerProfile | null; onPick: (slug: string) => void; onClear: () => void }) {
  if (!slug)
    return (
      <div className="flex min-h-[190px] flex-col justify-center rounded-[22px] border border-dashed border-white/20 p-3.5">
        <span className="mb-2 text-[13.5px] font-semibold text-slate-300">Choose a player</span>
        <PlayerSearch placeholder="Name" onPick={onPick} />
      </div>
    );
  if (!player) return <div className="min-h-[190px] rounded-[22px] bg-surface animate-pulse" aria-hidden="true" />;
  const now = currentOf(player);
  const space = player.name.indexOf(" ");
  return (
    <div className="force-dark poster relative flex min-h-[190px] flex-col overflow-hidden rounded-[22px] p-4 text-white">
      <ClubCanvas team={now?.team} />
      <div className="relative flex items-start justify-between">
        {now ? <TeamBadge team={now.team} size="md" /> : <span />}
        <button type="button" onClick={onClear} className="glass rounded-full px-3 py-1 text-[12px] font-bold">
          Change
        </button>
      </div>
      <Link to={`/players/${player.slug}`} className="relative mt-auto font-display italic font-black uppercase">
        <span className="block text-[13px] leading-tight text-white/75">{space > 0 ? player.name.slice(0, space) : ""}</span>
        <span className="block text-[23px] lg:text-[32px] leading-[1.02] [overflow-wrap:anywhere]">{player.name.slice(space + 1)}</span>
      </Link>
    </div>
  );
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const a = params.get("a");
  const b = params.get("b");
  const pa = usePlayer(a);
  const pb = usePlayer(b);

  useDocumentMeta({
    title: "Compare NRL Players",
    description: "Put any two NRL players side by side: club, contract length, reported salary and where they're headed next.",
    path: "/compare",
  });

  const set = (side: "a" | "b", slug: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (slug) next.set(side, slug);
        else next.delete(side);
        return next;
      },
      { replace: true }
    );

  const rows: { label: string; get: (p: PlayerProfile) => string }[] = [
    { label: "Position", get: (p) => p.position ?? "–" },
    { label: "Club", get: (p) => currentOf(p)?.team.shortName ?? "–" },
    {
      label: "Contracted to",
      get: (p) => {
        const l = lastOf(p);
        return l ? `${l.season}${l.reported ? "*" : ""}` : "–";
      },
    },
    {
      label: "Next club",
      get: (p) => {
        const now = currentOf(p);
        const next = p.seasons.find((s) => now && s.season > now.season && s.team.slug !== now.team.slug);
        return next ? `${next.team.shortName}${next.reported ? "*" : ""}, ${next.season}` : "None signed";
      },
    },
  ];
  const seasons = pa && pb ? [...new Set([...pa.seasons, ...pb.seasons].map((s) => s.season))].sort() : [];

  const cell = "py-3 text-[15px] font-bold text-white [overflow-wrap:anywhere]";
  const year = (p: PlayerProfile, season: number, right: boolean) => {
    const s = p.seasons.find((x) => x.season === season);
    if (!s) return <span className={`py-3 text-[14px] text-slate-500 ${right ? "text-right" : ""}`}>Open</span>;
    return (
      <span className={`flex min-w-0 items-center gap-2.5 py-3 ${right ? "flex-row-reverse text-right" : ""}`}>
        <TeamBadge team={s.team} size="sm" />
        <span className="min-w-0">
          <span className="block text-[14px] font-bold text-white">
            {s.team.shortName}
            {s.reported && "*"}
          </span>
          {s.salary != null && <span className="block text-[12px] text-slate-400 tabular-nums">{formatSalary(s.salary)}</span>}
        </span>
      </span>
    );
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-5">
      <PageHero title="Compare players" subtitle="Club, contract and reported salary, side by side." />
      <div className="grid grid-cols-2 gap-3">
        <Side slug={a} player={pa} onPick={(s) => set("a", s)} onClear={() => set("a", null)} />
        <Side slug={b} player={pb} onPick={(s) => set("b", s)} onClear={() => set("b", null)} />
      </div>

      {!a && !b && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px] text-slate-400">Or try</span>
          {IDEAS.map(([x, y, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => setParams({ a: x, b: y }, { replace: true })}
              className="rounded-full border border-white/[.12] bg-surface px-3.5 py-2 text-[13px] font-bold text-white"
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {pa && pb && (
        <>
          <SharePicture key={`${pa.slug}-${pb.slug}`} name={`fullset-${pa.slug}-v-${pb.slug}`} draw={(c) => drawCompareCard(c, pa, pb)}>
            Share this comparison
          </SharePicture>
          <div className="rounded-[22px] bg-surface border border-white/[.07] px-5 divide-y divide-white/[.06]">
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <span className={cell}>{r.get(pa)}</span>
                <span className="text-[12.5px] text-slate-400">{r.label}</span>
                <span className={`${cell} text-right`}>{r.get(pb)}</span>
              </div>
            ))}
          </div>
          <section>
            <h2 className="section-title mb-2.5">Season by season</h2>
            <div className="rounded-[22px] bg-surface border border-white/[.07] px-5 divide-y divide-white/[.06]">
              {seasons.map((s) => (
                <div key={s} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  {year(pa, s, false)}
                  <span className="font-display italic font-black text-[16px] text-slate-400 tabular-nums">{s}</span>
                  {year(pb, s, true)}
                </div>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-slate-500">
              * Reported, not yet announced by the club. Salaries are figures reported in the media, shown only where one exists.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
