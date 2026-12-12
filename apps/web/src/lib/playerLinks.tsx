import { Fragment, ReactNode, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "./api";

// Links player names the app only has as text (team lists) to their player
// pages. Same name normalising as the API's playerNameKey.
export const playerNameKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’‘`.]/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim();

let loaded: Record<string, string> | null = null;
let loading: Promise<Record<string, string>> | null = null;

function load(): Promise<Record<string, string>> {
  if (loaded) return Promise.resolve(loaded);
  loading ??= api
    .playerSlugs()
    .then((m) => (loaded = m))
    .catch(() => {
      loading = null;
      return {};
    });
  return loading;
}

// Returns slugFor(name): the player page slug, or null.
export function usePlayerSlugs(): (name: string) => string | null {
  const [map, setMap] = useState<Record<string, string> | null>(loaded);
  useEffect(() => {
    if (!map) load().then(setMap);
  }, [map]);
  return (name) => (map ? map[playerNameKey(name)] ?? null : null);
}

// Words of a name: letters with apostrophes/hyphens inside ("Su'A",
// "Addo-Carr", "Tabuai-Fidow").
const WORD = /[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'’-]*/g;

// Splits text into plain strings and links for each player named in it
// (2–4 word names only, so a lone "Best" or "Grant" is never linked; first
// mention of each player only).
export function linkNames(text: string, slugFor: (name: string) => string | null, linkClass: string): ReactNode[] {
  const words = [...text.matchAll(WORD)].map((m) => ({ w: m[0], start: m.index!, end: m.index! + m[0].length }));
  const out: ReactNode[] = [];
  const linked = new Set<string>();
  let cursor = 0;
  let i = 0;
  while (i < words.length) {
    let hit: { slug: string; end: number; next: number } | null = null;
    for (let n = 4; n >= 2 && !hit; n--) {
      const run = words.slice(i, i + n);
      if (run.length < n) continue;
      // Only words separated by plain spaces belong to one name.
      if (run.some((r, k) => k > 0 && !/^ +$/.test(text.slice(run[k - 1].end, r.start)))) continue;
      const last = run[n - 1];
      // "Best's" → "Best" (the link stops before the possessive).
      const bare = last.w.replace(/['’]s$/, "");
      const name = [...run.slice(0, n - 1).map((r) => r.w), bare].join(" ");
      const slug = slugFor(name);
      if (slug) hit = { slug, end: last.start + bare.length, next: i + n };
    }
    if (hit && !linked.has(hit.slug)) {
      linked.add(hit.slug);
      const start = words[i].start;
      if (start > cursor) out.push(text.slice(cursor, start));
      out.push(
        <Link key={start} to={`/players/${hit.slug}`} className={linkClass}>
          {text.slice(start, hit.end)}
        </Link>
      );
      cursor = hit.end;
      i = hit.next;
    } else {
      i = hit ? hit.next : i + 1;
    }
  }
  if (cursor < text.length) out.push(text.slice(cursor));
  return out;
}

// Text with each player's name linked to his page.
export function PlayerLinkedText({ text, linkClass = "underline decoration-white/25 underline-offset-2 hover:text-brand-hover" }: { text: string; linkClass?: string }) {
  const slugFor = usePlayerSlugs();
  return <Fragment>{linkNames(text, slugFor, linkClass)}</Fragment>;
}
