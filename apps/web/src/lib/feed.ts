import { EventItem } from "./api";

// A story that needs to appear more than once in Event terms — either
// because it's tagged to more than one team (e.g. a signing tagged to both
// the club a player is leaving and the one they're joining) or because it
// also has a separate GENERAL_NEWS copy for the dedicated News page — ends
// up as multiple Event rows sharing one headline/sourceUrl. Each row is
// exactly right for a single team's page, but any list that merges across
// teams/types (Top/My Teams/Signing News) would show the same story back
// to back as an apparent duplicate. Collapses that down to one card per
// real story, keeping the first (newest, since the feed is already sorted)
// occurrence. Shared between HomePage's own preview carousel and FeedPage's
// full "Top"/"My Teams"/"Signing News" pages so the two can't drift apart.
//
// Keyed on sourceUrl+headline together, not sourceUrl alone: a single
// wrap-up article (e.g. Code Sports' "Sport Confidential" column) can carry
// several genuinely separate stories under one shared URL, and keying on
// sourceUrl alone would wrongly collapse those into one.
//
// The card keeps the newest copy's place in the list but takes its club
// from the oldest copy: copies are published in the order the clubs are
// tagged, and the first tag is the story's main club. Keeping the newest
// copy's club labelled multi-club stories with whichever club happened to
// be tagged last (a 14-club roundup showing as "North Queensland Cowboys").
//
// A roundup tagged to four or more clubs isn't about any one of them, so
// it reads as NRL News here (owner, 1 Dec 2026). It still shows on each
// tagged club's own page, which reads the per-club copies directly.
const ROUNDUP_CLUBS = 4;

export function dedupeStories(items: EventItem[]): EventItem[] {
  const index = new Map<string, number>();
  const clubs = new Map<string, Set<string>>();
  const out: EventItem[] = [];
  for (const item of items) {
    const key = `${item.sourceUrl ?? ""}::${item.headline}`;
    if (item.team) {
      if (!clubs.has(key)) clubs.set(key, new Set());
      clubs.get(key)!.add(item.team.slug);
    }
    const at = index.get(key);
    if (at === undefined) {
      index.set(key, out.length);
      out.push(item);
    } else if (item.team) {
      // Items are newest first, so each later copy is older: the last one
      // seen is the first published.
      out[at] = { ...out[at], team: item.team };
    }
  }
  for (const [key, at] of index) {
    if ((clubs.get(key)?.size ?? 0) >= ROUNDUP_CLUBS) out[at] = { ...out[at], team: null };
  }
  return out;
}

// The last full feed (GET /feed) this device loaded, so Home and News can
// show stories straight away on the next open — and be their full height
// immediately when you come back to them (see scrollRestoration.ts) —
// while the fresh copy loads. Storage can be unavailable (private mode,
// cleared site data), so both helpers quietly do nothing then.
const FEED_CACHE_KEY = "fullset.homeFeed";

export function readCachedFeed(): EventItem[] | null {
  try {
    const raw = localStorage.getItem(FEED_CACHE_KEY);
    return raw ? (JSON.parse(raw) as EventItem[]) : null;
  } catch {
    return null;
  }
}

export function writeCachedFeed(feed: EventItem[]): void {
  try {
    localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(feed));
  } catch {
    // storage full or blocked — the cache is only a convenience
  }
}
