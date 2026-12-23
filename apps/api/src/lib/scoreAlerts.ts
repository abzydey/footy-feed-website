import { ScoreAlertKind } from "./alertKinds";
import { getFirebaseMessaging } from "./firebase";
import { prisma } from "./prisma";

// Live score alerts for the fans of the two clubs playing: kick-off, tries,
// half-time and full time. Only to fans who asked for that kind, because a
// score can spoil a game they're watching later (owner, 24 Dec 2026).

export interface AlertGame {
  id: string;
  kickoffAt: Date;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: { shortName: string };
  awayTeam: { shortName: string };
}
interface TryChange {
  teamId: string;
  scorer: string;
  minute: number;
}
export interface ScoreMoment {
  phase: "LIVE" | "HALF_TIME" | "FULL_TIME";
  homeScore: number;
  awayScore: number;
  minute: number | null;
  added: TryChange[];
  removed: TryChange[];
}
export interface ScoreAlert {
  kind: ScoreAlertKind;
  title: string;
  body: string;
  key: string;
}

const tryKey = (t: TryChange) => `TRY|${t.teamId}|${t.scorer.toLowerCase()}|${t.minute}`;

// What just happened, as alerts. `game` still holds the score before this.
// `keys` are the tries covered, sent or not, so none is announced later.
export function alertsFor(game: AlertGame, now: ScoreMoment): { alerts: ScoreAlert[]; keys: string[] } {
  const home = game.homeTeam.shortName;
  const away = game.awayTeam.shortName;
  const score = `${home} ${now.homeScore}–${now.awayScore} ${away}`;
  const keys = now.added.map(tryKey);
  const alerts: ScoreAlert[] = [];

  if (now.phase === "FULL_TIME") {
    const title =
      now.homeScore === now.awayScore ? "Full time · It's a draw" : `Full time · ${now.homeScore > now.awayScore ? home : away} win`;
    return { alerts: [{ kind: "FULL_TIME", key: "FULL_TIME", title, body: score }], keys };
  }
  // Only at the start: a game first seen later (the source was down) has
  // already kicked off.
  if (now.minute !== null && now.minute < 8) {
    alerts.push({ kind: "KICK_OFF", key: "KICK_OFF", title: "Kick-off", body: `${home} v ${away} is under way.` });
  }
  const sideOf = (t: TryChange) => (t.teamId === game.homeTeamId ? home : away);
  // A try taken off with another put on for the same side is NRL.com fixing
  // the scorer or minute, not a new try.
  const fixed = new Set(now.removed.filter((r) => now.added.some((a) => a.teamId === r.teamId)).map((r) => r.teamId));
  const fresh = now.added.filter((t) => !fixed.has(t.teamId)).sort((a, b) => a.minute - b.minute);
  if (fresh.length > 0) {
    const last = fresh[fresh.length - 1];
    alerts.push({
      kind: "TRIES",
      key: tryKey(last),
      title: `Try · ${sideOf(last)}`,
      body: `${last.scorer}, ${last.minute}'\n${score}`,
    });
  }
  const before = (id: string) => (id === game.homeTeamId ? game.homeScore : game.awayScore) ?? 0;
  const after = (id: string) => (id === game.homeTeamId ? now.homeScore : now.awayScore);
  for (const t of now.removed) {
    if (fixed.has(t.teamId) || after(t.teamId) >= before(t.teamId)) continue;
    alerts.push({ kind: "TRIES", key: `NO${tryKey(t)}`, title: `No try · ${sideOf(t)}`, body: `${t.scorer}'s try has been taken off.\n${score}` });
  }
  if (now.phase === "HALF_TIME") alerts.push({ kind: "HALF_TIME", key: "HALF_TIME", title: "Half-time", body: score });
  return { alerts, keys };
}

// True for the first caller only.
async function claim(gameId: string, key: string): Promise<boolean> {
  const { count } = await prisma.scoreAlertSent.createMany({ data: [{ gameId, key }], skipDuplicates: true });
  return count === 1;
}

const SITE = "https://www.fullset.au";
export function scoreMessage(gameId: string, alert: ScoreAlert, tokens: string[], now = Date.now()) {
  const link = `${SITE}/games/${gameId}`;
  // A phone that's been off doesn't get an old try; the result keeps longer.
  const keepSeconds = alert.kind === "FULL_TIME" ? 6 * 60 * 60 : 15 * 60;
  return {
    tokens,
    notification: { title: alert.title, body: alert.body },
    apns: {
      headers: { "apns-expiration": String(Math.floor(now / 1000) + keepSeconds) },
      payload: { aps: { sound: "default", threadId: `game-${gameId}` } },
    },
    webpush: {
      headers: { TTL: String(keepSeconds) },
      notification: { icon: `${SITE}/icon-192.png`, badge: `${SITE}/favicon-48.png` },
      fcmOptions: { link },
    },
    android: { ttl: keepSeconds * 1000, notification: { icon: "ic_stat_fullset", color: "#A855F7" } },
    data: { link },
  };
}

export async function sendScoreAlerts(game: AlertGame, now: ScoreMoment): Promise<void> {
  try {
    // A result typed in hours later isn't news.
    if (Date.now() - game.kickoffAt.getTime() > 3.5 * 60 * 60 * 1000) return;
    const { alerts, keys } = alertsFor(game, now);
    const due: ScoreAlert[] = [];
    for (const a of alerts) if (await claim(game.id, a.key)) due.push(a);
    for (const k of keys) if (!alerts.some((a) => a.key === k)) await claim(game.id, k);
    if (due.length === 0) return;

    const fans = await prisma.subscriber.findMany({
      where: {
        scoreAlerts: { hasSome: due.map((a) => a.kind) },
        follows: { some: { targetType: "TEAM", targetId: { in: [game.homeTeamId, game.awayTeamId] } } },
      },
      select: { fcmToken: true, scoreAlerts: true },
    });
    const messaging = getFirebaseMessaging();
    for (const a of due) {
      const tokens = fans.filter((f) => f.scoreAlerts.includes(a.kind)).map((f) => f.fcmToken);
      let failed = 0;
      for (let i = 0; messaging && i < tokens.length; i += 500) {
        failed += (await messaging.sendEachForMulticast(scoreMessage(game.id, a, tokens.slice(i, i + 500)))).failureCount;
      }
      console.log(`[scoreAlerts] ${a.title} (${a.key}) to ${tokens.length}${failed ? `, ${failed} failed` : ""}`);
    }
  } catch (err) {
    // Never let this stop the score itself being saved.
    console.error("[scoreAlerts] failed:", err);
  }
}
