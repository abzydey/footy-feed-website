import type { Team } from "./api";

// "Pick your best 19" (/best-19): the sides a fan can pick, which positions
// suit each jersey, and the team itself, saved on this device only.

export interface PickPlayer {
  name: string;
  slug: string;
  position: string | null;
  otherPositions?: string[]; // where else he's started regularly
  club: string | null; // next season
  nextClub: string | null; // the season after
}
export type Side = Pick<Team, "slug" | "name" | "shortName" | "primaryColor">;

// Sides that aren't one club: anyone can be picked, and fans argue about
// eligibility among themselves.
export const OPEN_SIDES: Side[] = [
  { slug: "nrl", name: "NRL team of the year", shortName: "NRL", primaryColor: "#A855F7" },
  { slug: "nsw", name: "New South Wales", shortName: "NSW", primaryColor: "#4FA9DE" },
  { slug: "qld", name: "Queensland", shortName: "QLD", primaryColor: "#7B1E3A" },
];
export const isOpenSide = (slug: string) => OPEN_SIDES.some((s) => s.slug === slug);

export const SLOTS = 19;
const FULLBACK = "Fullback", WINGER = "Winger", CENTRE = "Centre", FIVE = "Five-eighth", HALF = "Halfback", PROP = "Prop", HOOKER = "Hooker", SECOND = "Second-row", LOCK = "Lock";
// Best fit first, then who else commonly covers it.
const FIT: string[][] = [
  [FULLBACK, WINGER, CENTRE],
  [WINGER, FULLBACK, CENTRE],
  [CENTRE, WINGER, FULLBACK],
  [CENTRE, WINGER, FULLBACK],
  [WINGER, FULLBACK, CENTRE],
  [FIVE, HALF],
  [HALF, FIVE],
  [PROP, LOCK],
  [HOOKER, HALF],
  [PROP, LOCK],
  [SECOND, LOCK],
  [SECOND, LOCK],
  [LOCK, PROP, SECOND],
];
export const slotName = (i: number) => FIT[i]?.[0] ?? "Bench";
// 0 is the natural position; -1 is out of position or not known.
export function fitOf(i: number, p: PickPlayer): number {
  if (i >= 13) return 0;
  const own = (p.position ?? "").split("/"); // "Centre/Winger" counts as either
  if (own.includes(FIT[i][0])) return 0;
  if (p.otherPositions?.includes(FIT[i][0])) return 1;
  const near = [...own, ...(p.otherPositions ?? [])].map((q) => FIT[i].indexOf(q)).filter((n) => n >= 0);
  return near.length ? 1 + Math.min(...near) : -1;
}

export type Picks = (string | null)[]; // player slugs, jersey 1 first
export const EMPTY: Picks = Array(SLOTS).fill(null);
export const countOf = (p: Picks) => p.filter(Boolean).length;

const key = (side: string) => `fs-best19-${side}`;
export function loadPicks(side: string): Picks {
  try {
    const saved = JSON.parse(localStorage.getItem(key(side)) ?? "null");
    if (Array.isArray(saved)) return EMPTY.map((_, i) => (typeof saved[i] === "string" ? saved[i] : null));
  } catch {
    // Storage blocked or damaged: start fresh.
  }
  return EMPTY;
}
export function savePicks(side: string, picks: Picks): void {
  try {
    if (countOf(picks)) localStorage.setItem(key(side), JSON.stringify(picks));
    else localStorage.removeItem(key(side));
  } catch {
    // Storage blocked: it lasts for this visit.
  }
}

// Puts a player in a jersey. If he's already in the side the two swap.
export function place(picks: Picks, slot: number, slug: string): Picks {
  const next = [...picks];
  const from = next.indexOf(slug);
  if (from >= 0) next[from] = next[slot];
  next[slot] = slug;
  return next;
}
export function nextEmpty(picks: Picks, after: number): number | null {
  for (let k = 1; k <= SLOTS; k++) {
    const i = (after + k) % SLOTS;
    if (!picks[i]) return i;
  }
  return null;
}

// A picked side as a link: /best-19/eels?t=player.player.… ("-" = empty).
export const toParam = (picks: Picks) => picks.map((p) => p ?? "-").join(".");
export function fromParam(t: string | null): Picks | null {
  if (!t) return null;
  const parts = t.split(".").slice(0, SLOTS);
  const seen = new Set<string>();
  const picks = EMPTY.map((_, i) => {
    const s = parts[i];
    if (!s || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) || seen.has(s)) return null;
    seen.add(s);
    return s;
  });
  return countOf(picks) ? picks : null;
}
