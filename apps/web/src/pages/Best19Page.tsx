import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { api, Team } from "../lib/api";
import { askForReviewAfterSharing } from "../lib/appReview";
import { countOf, EMPTY, fitOf, fromParam, isOpenSide, loadPicks, nextEmpty, OPEN_SIDES, PickPlayer, Picks, place, savePicks, Side, SLOTS, slotName, toParam } from "../lib/best19";
import { FIELD_SPOTS, markerColors, surnameOf } from "../lib/field";
import { useMyTeam } from "../lib/myTeam";
import { tapHaptic } from "../lib/platform";
import { drawTeamSheet } from "../lib/playerCard";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import ClubCanvas from "../components/ClubCanvas";
import SharePicture from "../components/SharePicture";
import { Pitch } from "../components/TeamField";
import TeamBadge from "../components/TeamBadge";
import PageHero from "../components/ui/PageHero";
import NotFoundPage from "./NotFoundPage";

// /best-19 chooses a side; /best-19/:side picks it; /best-19/:side?t=… shows
// one a mate sent.
export default function Best19Page() {
  const { side: slug } = useParams();
  const [teams, setTeams] = useState<Team[] | null>(null);
  useEffect(() => {
    api.listTeams().then(setTeams).catch(() => setTeams([]));
  }, []);
  const side: Side | undefined = OPEN_SIDES.find((s) => s.slug === slug) ?? teams?.find((t) => t.slug === slug);

  useDocumentMeta({
    title: side ? `Pick Your ${side.shortName} Best 19` : "Pick Your Best 19",
    description: side && !isOpenSide(side.slug) ? `Pick your best ${side.name.replace(/^The /, "")} 19, put them on the field and share it with your mates.` : "Pick your best 19, put them on the field and share it.",
    path: slug ? `/best-19/${slug}` : "/best-19",
  });

  if (!slug) return <ChooseSide teams={teams} />;
  if (!side) return teams?.length ? <NotFoundPage /> : <div className="min-h-screen" />;
  return <Picker key={slug} side={side} teams={teams ?? []} />;
}

function ChooseSide({ teams }: { teams: Team[] | null }) {
  const mine = useMyTeam();
  const clubs = [...(teams ?? [])].sort((a, b) => Number(b.slug === mine?.slug) - Number(a.slug === mine?.slug));
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 lg:px-5">
      <PageHero title="Pick your best 19" subtitle="Thirteen on the field, six on the bench. Choose a side to start." />
      <div className="grid grid-cols-3 gap-2.5">
        {OPEN_SIDES.map((s) => (
          <Link key={s.slug} to={`/best-19/${s.slug}`} onClick={tapHaptic} className="force-dark poster relative flex h-[104px] flex-col justify-end overflow-hidden rounded-[18px] p-3 text-white lg:h-[130px] lg:p-4">
            <ClubCanvas team={s} />
            <span className={`relative font-display font-black italic uppercase leading-none ${s.shortName.length > 6 ? "text-lg" : "text-2xl"} lg:text-3xl`}>{s.shortName}</span>
            <span className="relative mt-1 text-xs font-semibold text-white/80">{s.slug === "nrl" ? "Every club" : "Any player"}</span>
          </Link>
        ))}
      </div>
      <section>
        <h2 className="section-title mb-2.5">Your club</h2>
        <div className="grid min-h-[620px] grid-cols-2 content-start gap-2.5 lg:min-h-[330px] lg:grid-cols-4">
          {clubs.map((t) => (
            <Link key={t.id} to={`/best-19/${t.slug}`} onClick={tapHaptic} className="flex items-center gap-3 rounded-[18px] border border-white/[.07] bg-surface px-3 py-2.5 hover:bg-surface-hover">
              <TeamBadge team={t} size="sm" />
              <span className="min-w-0 truncate text-base font-bold text-white">{t.shortName}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function useWide() {
  const [wide, setWide] = useState(() => matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const m = matchMedia("(min-width: 1024px)");
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

function Picker({ side, teams }: { side: Side; teams: Team[] }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const wide = useWide();
  const sent = useMemo(() => fromParam(params.get("t")), [params]);
  const [own, setOwn] = useState<Picks>(() => loadPicks(side.slug));
  const [data, setData] = useState<{ season: number; players: PickPlayer[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const load = () => {
    setFailed(false);
    api.listPickPlayers().then(setData).catch(() => setFailed(true));
  };
  useEffect(load, []);

  const openSide = isOpenSide(side.slug);
  // The Chiefs start in 2028, so theirs is picked from who's signed so far.
  const later = side.slug === "png-chiefs";
  const season = (data?.season ?? 2027) + (later ? 1 : 0);
  const clubOf = (p: PickPlayer) => (later ? p.nextClub : p.club);
  const pool = useMemo(() => (data?.players ?? []).filter((p) => (openSide ? p.club : clubOf(p) === side.slug)), [data, side.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const bySlug = useMemo(() => new Map((data?.players ?? []).map((p) => [p.slug, p])), [data]);

  const picks = sent ?? own;
  const count = countOf(picks);
  // Someone picked earlier may have left the club since.
  const player = (i: number) => (picks[i] ? bySlug.get(picks[i]!) : undefined);
  const gone = (p: PickPlayer) => !openSide && clubOf(p) !== side.slug;

  const change = (next: Picks) => {
    setOwn(next);
    savePicks(side.slug, next);
  };
  const kit = markerColors(side);
  const shirt = (p?: PickPlayer) => {
    const club = side.slug === "nrl" && p?.club ? teams.find((t) => t.slug === p.club) : undefined;
    return club ? markerColors(club) : kit;
  };

  // Keep the jersey being picked in view above the sheet.
  useEffect(() => {
    if (open === null || wide) return;
    const el = slotRefs.current[open];
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, top - window.innerHeight * 0.17), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [open, wide]);

  const choose = (slug: string) => {
    if (open === null) return;
    tapHaptic();
    const filled = picks[open] !== null;
    const next = place(picks, open, slug);
    change(next);
    // Filling the side runs on to the next empty jersey; changing one stops.
    const then = filled && !wide ? null : nextEmpty(next, open);
    setOpen(then);
    // All 19 in: back up to see the side.
    if (then === null && !wide) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const slotLabel = (i: number) => `${i + 1}, ${slotName(i)}: ${player(i)?.name ?? "empty"}`;
  const tapSlot = (i: number) => {
    if (sent) return;
    tapHaptic();
    setOpen(i);
  };

  const list = open !== null && !sent && (
    <PlayerList
      key={open}
      slot={open}
      picks={picks}
      pool={pool}
      teams={openSide ? teams : null}
      loaded={data !== null}
      onPick={choose}
      onClear={() => {
        tapHaptic();
        change(picks.map((p, i) => (i === open ? null : p)));
      }}
      onClose={() => setOpen(null)}
      wide={wide}
    />
  );

  const title = `${sent ? "" : "My "}best 19, ${season}`;
  const complete = count === SLOTS;
  const sheet = () => {
    const row = (i: number) => {
      const p = player(i);
      return p ? { number: i + 1, name: p.name, shirt: shirt(p) } : null;
    };
    const rows = picks.map((_, i) => row(i));
    return {
      starters: rows.slice(0, 13).map((r, i) => r ?? { number: i + 1, name: "" }),
      bench: rows.slice(13).filter((r): r is NonNullable<typeof r> => r !== null),
    };
  };

  const share = complete && data && (
    <div className="space-y-2.5">
      <SharePicture key={toParam(picks)} name={`fullset-${side.slug}-best-19`} draw={(c) => drawTeamSheet(c, side, { sheet: sheet(), stage: "", out: new Set() }, title, "Pick yours at fullset.au/best-19")}>
        Share as a picture
      </SharePicture>
      <SendLink side={side} picks={picks} />
    </div>
  );

  return (
    <div className={`mx-auto max-w-xl p-4 lg:max-w-5xl lg:px-5 ${open !== null && !wide ? "pb-[66svh]" : ""}`}>
      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-black italic uppercase leading-none text-white lg:text-5xl">{side.shortName}</h1>
          <p className="mt-1.5 text-base text-slate-400">{sent ? `Best 19, ${season}, picked by a Full Set fan` : later ? "Your best 19 from the players signed for 2028 so far" : openSide ? "Your best 19 from every club" : `Your best 19 for ${season}`}</p>
        </div>
        <Link to="/best-19" className="mt-1 shrink-0 rounded-full border border-white/15 px-3.5 py-1.5 text-meta font-bold text-white">
          Change side
        </Link>
      </div>

      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-5">
        <div>
          {sent && (
            <button
              type="button"
              onClick={() => navigate(`/best-19/${side.slug}`, { replace: true })}
              className="mb-3 w-full rounded-full bg-brand-violet py-3.5 text-lg font-bold text-[rgb(var(--c-on-violet))]"
            >
              {countOf(own) ? "Back to my own 19" : `Think you can do better? Pick your own`}
            </button>
          )}
          <div className="force-dark overflow-hidden rounded-[22px] text-white" style={{ background: kit.turf }}>
            <div className="relative" style={{ aspectRatio: "10 / 12.4" }}>
              <Pitch />
              {FIELD_SPOTS.map(([x, y], i) => {
                const p = player(i);
                const s = shirt(p);
                return (
                  <button
                    key={i}
                    ref={(el) => (slotRefs.current[i] = el)}
                    type="button"
                    disabled={Boolean(sent)}
                    aria-label={slotLabel(i)}
                    onClick={() => tapSlot(i)}
                    className="absolute flex min-w-[52px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
                    style={{ left: `${x}%`, top: `${y}%` }}
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full font-display text-lg font-black italic tabular-nums transition-transform duration-200 ${open === i ? "scale-[1.18]" : ""} ${p ? "pick-in" : "border-2 border-dashed border-white/45 text-white/75"}`}
                      style={p ? { background: s.fill, color: s.text, boxShadow: `0 0 0 2px ${s.ring}, 0 6px 14px rgb(4 9 27 / .55)` } : open === i ? { borderColor: "#fff", borderStyle: "solid", background: "rgb(255 255 255 / .18)" } : undefined}
                    >
                      {i + 1}
                    </span>
                    <span className={`max-w-[104px] truncate font-bold leading-tight [text-shadow:0_1px_3px_rgb(4_9_27/.9)] ${p ? (surnameOf(p.name).length > 12 ? "text-tag" : "text-xs") : "text-tag text-white/70"} ${p && gone(p) ? "line-through opacity-60" : ""}`}>
                      {p ? surnameOf(p.name) : slotName(i)}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="bg-[rgb(11_21_51/.45)] px-3 pb-3 pt-3">
              <div className="px-1 text-meta font-semibold text-white/75">Bench</div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {EMPTY.slice(13).map((_, k) => {
                  const i = 13 + k;
                  const p = player(i);
                  return (
                    <button
                      key={i}
                      ref={(el) => (slotRefs.current[i] = el)}
                      type="button"
                      disabled={Boolean(sent)}
                      aria-label={slotLabel(i)}
                      onClick={() => tapSlot(i)}
                      className={`flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-xl border px-3 text-left text-sm font-semibold ${open === i ? "border-white bg-white/20" : p ? "border-white/10 bg-white/[.07]" : "border-dashed border-white/30 text-white/70"}`}
                    >
                      <span className="w-5 shrink-0 font-display text-base font-black italic tabular-nums text-white/75">{i + 1}</span>
                      <span className={`truncate ${p && gone(p) ? "line-through opacity-60" : ""}`}>{p?.name ?? "Add"}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {failed && (
            <p role="alert" className="mt-3 text-sm text-slate-300">
              Couldn't load the players.{" "}
              <button type="button" onClick={load} className="font-bold text-brand-violet">
                Try again
              </button>
            </p>
          )}

          {data && (
            <div className="mt-4 space-y-2.5">
              {!sent && !complete && (
                <button type="button" onClick={() => tapSlot(nextEmpty(picks, SLOTS - 1) ?? 0)} className="w-full rounded-full bg-brand-violet py-3.5 text-lg font-bold text-[rgb(var(--c-on-violet))] lg:hidden">
                  {count === 0 ? "Start picking" : `Keep picking: ${SLOTS - count} to go`}
                </button>
              )}
              {!wide && share}
              {!sent && !complete && count > 0 && <p className="hidden text-sm text-slate-400 lg:block">{SLOTS - count} to go, then you can share it.</p>}
              {!sent && count > 0 && <StartAgain onClear={() => { change(EMPTY); setOpen(null); }} />}
            </div>
          )}
        </div>

        {wide && sent && share}
        {wide && !sent && (
          <div className="sticky top-[84px] h-[calc(100vh-110px)] max-h-[760px] overflow-hidden rounded-[22px] border border-white/[.07] bg-surface">
            {list || (
              <div className="flex h-full flex-col justify-center gap-5 px-6 text-center text-base text-slate-400">
                {complete ? "That's your 19. Choose a jersey to change it." : "Choose a jersey on the field to pick a player for it."}
                {share}
              </div>
            )}
          </div>
        )}
      </div>
      {!openSide && !sent && pool.length > 0 && <WhoYouCanPick side={side} season={season} pool={pool} />}
      {!wide && list && createPortal(<div className="sheet-up fixed inset-x-0 bottom-0 z-[60] h-[62svh] overflow-hidden rounded-t-[28px] border-t border-white/10 bg-surface-alt shadow-[0_-18px_50px_rgb(4_9_27/.5)]">{list}</div>, document.body)}
    </div>
  );
}

// Everyone at the club by position, each going to their own page. It is also
// what makes one club's page different from the next: without it Google saw
// the same empty field for all of them and dropped six (31 Dec 2026).
const GROUPS: [string, string][] = [["Fullback", "Fullbacks"], ["Winger", "Wingers"], ["Centre", "Centres"], ["Five-eighth", "Five-eighths"], ["Halfback", "Halfbacks"], ["Prop", "Props"], ["Hooker", "Hookers"], ["Second-row", "Second-rowers"], ["Lock", "Locks"]];
function WhoYouCanPick({ side, season, pool }: { side: Side; season: number; pool: PickPlayer[] }) {
  const main = (p: PickPlayer) => (p.position ?? "").split("/")[0];
  const known = new Set(GROUPS.map(([k]) => k));
  const groups = [...GROUPS.map(([k, label]) => ({ label, rows: pool.filter((p) => main(p) === k) })), { label: "Other players", rows: pool.filter((p) => !known.has(main(p))) }].filter((g) => g.rows.length);
  return (
    <section className="mt-9">
      <h2 className="section-title">
        {side.shortName} players for {season}
      </h2>
      <p className="mt-1 text-sm text-slate-400">{pool.length} to choose from. Tap a name for his contract and news.</p>
      <div className="mt-3 rounded-[18px] border border-white/[.07] bg-surface px-4 lg:columns-2 lg:gap-8 lg:py-2">
        {groups.map((g) => (
          <div key={g.label} className="break-inside-avoid border-b border-white/[.06] py-3 last:border-b-0">
            <h3 className="text-meta font-semibold text-slate-400">{g.label}</h3>
            <ul className="mt-0.5 flex flex-wrap gap-x-5">
              {[...g.rows].sort((a, b) => surnameOf(a.name).localeCompare(surnameOf(b.name))).map((p) => (
                <li key={p.slug}>
                  <Link to={`/players/${p.slug}`} className="inline-block py-1.5 text-base font-semibold text-white hover:text-brand-violet">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function PlayerList({ slot, picks, pool, teams, loaded, onPick, onClear, onClose, wide }: { slot: number; picks: Picks; pool: PickPlayer[]; teams: Team[] | null; loaded: boolean; onPick: (slug: string) => void; onClear: () => void; onClose: () => void; wide: boolean }) {
  const [q, setQ] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f'\u2019-]/g, "").toLowerCase();
  const wanted = plain(q.trim());
  const rank = (p: PickPlayer) => {
    const fit = fitOf(slot, p);
    return fit < 0 ? 9 : fit;
  };
  const found = pool.filter((p) => !wanted || plain(p.name).includes(wanted)).sort((a, b) => rank(a) - rank(b) || surnameOf(a.name).localeCompare(surnameOf(b.name)));
  const groups = [
    { label: slot < 13 ? `${slotName(slot)}s` : "Players", rows: found.filter((p) => rank(p) === 0) },
    { label: "Can also play there", rows: found.filter((p) => rank(p) > 0 && rank(p) < 9) },
    { label: "Everyone else", rows: found.filter((p) => rank(p) === 9) },
  ].filter((g) => g.rows.length);
  // A long list (every club) is trimmed until they search.
  const LIMIT = 80;
  let left = LIMIT;

  return (
    <div role="dialog" aria-label={`Pick number ${slot + 1}`} className="flex h-full flex-col">
      <div className="px-4 pb-3 pt-3.5">
        <div className="flex items-center justify-between gap-3">
          <h2 ref={headingRef} tabIndex={-1} className="flex min-w-0 items-baseline gap-2.5 text-white outline-none">
            <span className="font-display text-3xl font-black italic leading-none tabular-nums">{slot + 1}</span>
            <span className="text-lg font-bold">{slotName(slot)}</span>
            <span className="text-meta font-semibold text-slate-400">{countOf(picks)} of {SLOTS}</span>
          </h2>
          <div className="flex shrink-0 items-center gap-1">
            {picks[slot] && (
              <button type="button" onClick={onClear} className="px-2.5 py-1.5 text-sm font-bold text-slate-300">
                Remove
              </button>
            )}
            <button type="button" onClick={onClose} className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-bold text-white">
              Done
            </button>
          </div>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Find a player"
          aria-label="Find a player"
          autoComplete="off"
          className="mt-3 w-full rounded-xl border border-white/10 bg-app px-3.5 py-2.5 text-lg text-white placeholder:text-slate-500"
        />
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 ${wide ? "pb-4" : "pb-[calc(1rem+env(safe-area-inset-bottom))]"}`}>
        {!loaded && <p className="py-6 text-center text-sm text-slate-400">Loading players…</p>}
        {loaded && found.length === 0 && <p className="py-6 text-center text-sm text-slate-400">{pool.length ? "No player by that name." : "No players signed yet."}</p>}
        {groups.map((g) => {
          const rows = g.rows.slice(0, Math.max(0, left));
          left -= rows.length;
          if (!rows.length) return null;
          return (
            <section key={g.label} className="pb-3">
              <h3 className="pb-0.5 pt-1 text-meta font-semibold text-slate-400">{g.label}</h3>
              <ul className="divide-y divide-white/[.06]">
                {rows.map((p) => {
                  const at = picks.indexOf(p.slug);
                  const club = teams?.find((t) => t.slug === p.club);
                  return (
                    <li key={p.slug}>
                      <button type="button" onClick={() => at !== slot && onPick(p.slug)} aria-pressed={at === slot} className={`flex min-h-[50px] w-full items-center gap-3 text-left ${at >= 0 && at !== slot ? "opacity-55" : ""}`}>
                        {club && <TeamBadge team={club} size="sm" />}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-base font-semibold text-white">{p.name}</span>
                          {(club || p.position) && <span className="block truncate text-meta text-slate-400">{[[p.position, ...(p.otherPositions ?? [])].filter(Boolean).join(", "), club?.shortName].filter(Boolean).join(" · ")}</span>}
                        </span>
                        {at >= 0 && <span className="shrink-0 text-meta font-bold text-brand-violet">{at === slot ? "Picked" : `Wearing ${at + 1}`}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {found.length > LIMIT && <p className="pb-4 pt-1 text-center text-sm text-slate-400">Search to see the other {found.length - LIMIT}.</p>}
      </div>
    </div>
  );
}

// The side as a link: a mate sees it on the field, then picks their own.
function SendLink({ side, picks }: { side: Side; picks: Picks }) {
  const [copied, setCopied] = useState(false);
  const url = `https://www.fullset.au/best-19/${side.slug}?t=${toParam(picks)}`;
  const send = async () => {
    tapHaptic();
    const touch = matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.share === "function") {
      await navigator.share({ title: `${side.shortName} best 19`, text: `My ${side.shortName} best 19. Think you can do better?`, url }).then(askForReviewAfterSharing).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link", url);
    }
  };
  return (
    <button type="button" onClick={send} className="flex w-full items-center justify-between rounded-[18px] border border-white/[.07] bg-surface px-4 py-3 text-left text-base font-bold text-white">
      <span aria-live="polite">{copied ? "Link copied" : "Send to a mate"}</span>
      <span className="text-brand-violet" aria-hidden="true">→</span>
    </button>
  );
}

function StartAgain({ onClear }: { onClear: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <button
      type="button"
      onClick={() => (sure ? (setSure(false), onClear()) : setSure(true))}
      onBlur={() => setSure(false)}
      className="w-full py-2.5 text-sm font-bold text-slate-400"
    >
      {sure ? "Clear all 19? Tap again" : "Start again"}
    </button>
  );
}
