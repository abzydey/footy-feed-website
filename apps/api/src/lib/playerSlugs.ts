import { prisma } from "./prisma";

// Player name (or alias) → player page slug, so lists of names (signings
// tracker, free agency, injuries) can link each player to /players/:slug.
// The squad table changes only on a refreshSquads run, so a short cache is
// plenty.

export const playerNameKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’‘`.]/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim();

const TTL_MS = 10 * 60 * 1000;
let cache: { at: number; map: Map<string, string> } | null = null;

async function slugMap(): Promise<Map<string, string>> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.map;
  const rows = await prisma.squadPlayer.findMany({ select: { name: true, slug: true, aliases: true } });
  const map = new Map<string, string>();
  for (const r of rows) map.set(playerNameKey(r.name), r.slug);
  // Aliases never override a real name.
  for (const r of rows) for (const a of r.aliases) if (!map.has(playerNameKey(a))) map.set(playerNameKey(a), r.slug);
  cache = { at: Date.now(), map };
  return map;
}

// The whole map, for the web app to link names it parses itself (team lists).
export async function allPlayerSlugs(): Promise<Record<string, string>> {
  return Object.fromEntries(await slugMap());
}

// A lookup function; returns null for names with no player page.
export async function playerSlugLookup(): Promise<(...names: string[]) => string | null> {
  try {
    const map = await slugMap();
    return (...names) => {
      for (const n of names) {
        const s = map.get(playerNameKey(n));
        if (s) return s;
      }
      return null;
    };
  } catch {
    return () => null;
  }
}
