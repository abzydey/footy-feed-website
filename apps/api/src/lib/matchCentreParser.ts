// Scrapes NRL.com's official match-centre page — the primary live-score
// source (see lib/liveScorePoller.ts), with the @LeagueUnlimited tweet
// parser demoted to a fallback for whenever this isn't reachable. Same
// "plain fetch, real browser User-Agent" approach as lib/lateMailParser.ts
// (confirmed: no real login wall on this page either — the "Log In" nav
// link doesn't gate the match data). Proven directly against a real live
// game (2026-09-04): NRL.com's own page showed a score two tries ahead of
// what @LeagueUnlimited had tweeted, which had gone quiet for ~40 minutes.
//
// Unlike the tweet parser, there's no never-regress guard here — this is
// the official record, not a third party's manual typing, so a decrease
// (a genuine bunker overturn corrected at the source) is trusted directly
// rather than treated as suspicious.
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export interface MatchCentreData {
  matchMode: "Pre" | "Live" | "Post" | string;
  matchState: string;
  gameSeconds: number;
  homeScore: number;
  awayScore: number;
  updated: string;
  // Raw "Name NN'" strings from each team's own scoring.tries.summaries —
  // exact scorer + minute for every try, available live as they happen,
  // not just once the match is over. See parseTrySummaries below.
  homeTries: string[];
  awayTries: string[];
}

export interface ParsedTry {
  scorer: string;
  minute: number;
}

// "Jayden Campbell 6'" -> { scorer: "Jayden Campbell", minute: 6 }. Skips
// (rather than throws on) a summary that doesn't match this shape — better
// to miss one try than crash the whole poll cycle over an unexpected format.
export function parseTrySummaries(summaries: string[]): ParsedTry[] {
  const tries: ParsedTry[] = [];
  for (const summary of summaries) {
    const match = summary.match(/^(.+) (\d+)'$/);
    if (match) tries.push({ scorer: match[1].trim(), minute: Number(match[2]) });
  }
  return tries;
}

// /draw/nrl-premiership/{year}/round-{n}/{home-slug}-v-{away-slug}/ —
// confirmed against every real Round 27 fixture's own /draw/ link on the
// Late Mail page: every slug matched this app's Team.slug exactly, no
// translation needed. Finals rounds use a different segment entirely —
// /finals-week-{n}/, confirmed against the real Round 28 draw fetch
// (NRL.com's own roundTitle for it is literally "Finals Week 1") — checked
// for FIRST, since "Finals Week 1".match(/\d+/) would otherwise silently
// match the "1" and build a wrong (not missing) round-1 URL, actively
// fetching the wrong match's data rather than just failing to find one.
// The Grand Final has its own fixed address (below). Anything else with no
// plain number still returns null — the poller falls back to tweets.
export function buildMatchCentreUrl(game: {
  round: string;
  kickoffAt: Date;
  homeTeam: { slug: string };
  awayTeam: { slug: string };
}): string | null {
  const year = game.kickoffAt.getUTCFullYear();
  const slugs = `${game.homeTeam.slug}-v-${game.awayTeam.slug}`;

  const finalsMatch = game.round.match(/finals week (\d+)/i);
  if (finalsMatch) {
    return `https://www.nrl.com/draw/nrl-premiership/${year}/finals-week-${finalsMatch[1]}/${slugs}/`;
  }

  // The Grand Final is the one game NRL.com doesn't address by team names:
  // its match centre lives at /grand-final/game-1/ (confirmed from NRL.com's
  // own draw data, round 31 of 2026, after the 2026 decider's score never
  // synced because this returned null).
  if (/grand final/i.test(game.round)) {
    return `https://www.nrl.com/draw/nrl-premiership/${year}/grand-final/game-1/`;
  }

  const roundMatch = game.round.match(/(\d+)/);
  if (!roundMatch) return null;
  return `https://www.nrl.com/draw/nrl-premiership/${year}/round-${roundMatch[1]}/${slugs}/`;
}

// The entire match state — score, live clock (as gameSeconds), status,
// full play-by-play timeline, try scorers with exact minutes — is one JSON
// blob in a single HTML attribute: <div id="vue-match-centre"
// q-data="{...}">. No DOM traversal needed at all (simpler than Late
// Mail's cheerio work), just decode the HTML entities in that one
// attribute and JSON.parse it.
export async function fetchMatchCentre(url: string): Promise<MatchCentreData> {
  const res = await fetch(url, { headers: { "User-Agent": BROWSER_USER_AGENT }, signal: AbortSignal.timeout(12_000) });
  if (!res.ok) throw new Error(`Fetch failed (${res.status}) for ${url}`);
  const html = await res.text();

  const attrMatch = html.match(/id="vue-match-centre" q-data="([^"]*)"/);
  if (!attrMatch) throw new Error(`vue-match-centre q-data attribute not found at ${url}`);

  const decoded = attrMatch[1]
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
  const data = JSON.parse(decoded);

  return {
    matchMode: data.match.matchMode,
    matchState: data.match.matchState,
    gameSeconds: data.match.gameSeconds,
    homeScore: data.match.homeTeam.score,
    awayScore: data.match.awayTeam.score,
    updated: data.match.updated,
    homeTries: data.match.homeTeam.scoring?.tries?.summaries ?? [],
    awayTries: data.match.awayTeam.scoring?.tries?.summaries ?? [],
  };
}
