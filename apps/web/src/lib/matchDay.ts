import type { Game } from "./api";
import { kickoffTimeTbc } from "./sydneyTime";

const HOUR = 3_600_000;

// The club's game if today is its match day: on now, still to come today (or
// within 6 hours, for a game just after midnight), or finished in the last 20
// hours, so the result greets you the next morning.
export function matchDayGame(games: Game[], teamSlug: string, now: number): Game | null {
  const mine = games.filter((g) => g.homeTeam.slug === teamSlug || g.awayTeam.slug === teamSlug);
  const at = (g: Game) => new Date(g.kickoffAt).getTime();
  const live = mine.find((g) => g.status === "LIVE");
  if (live) return live;
  const today = new Date(now).toDateString();
  const soon = mine.find(
    (g) => g.status === "SCHEDULED" && !kickoffTimeTbc(g.kickoffAt) && at(g) > now - 3 * HOUR && (new Date(g.kickoffAt).toDateString() === today || at(g) - now < 6 * HOUR)
  );
  if (soon) return soon;
  const done = mine.filter((g) => g.status === "FULL_TIME" && now - at(g) < 20 * HOUR).sort((a, b) => at(b) - at(a));
  return done[0] ?? null;
}

export function resultLine(game: Game): string {
  const h = game.homeScore ?? 0;
  const a = game.awayScore ?? 0;
  if (h === a) return "Draw";
  const winner = h > a ? game.homeTeam : game.awayTeam;
  if (/^grand final$/i.test(game.round)) return `${winner.shortName} premiers`;
  return `${winner.shortName} win`;
}
