import { getFirebaseMessaging } from "./firebase";
import { prisma } from "./prisma";

// The live score on fans' iPhone Lock Screens. The live score poller calls
// this whenever a game's score or clock changes; each card up for that game
// gets the new state through Firebase, and the final score ends it.

export interface LiveState {
  status: "SCHEDULED" | "LIVE" | "FULL_TIME";
  homeScore: number;
  awayScore: number;
  clock: string;
}

// Must match GameActivityAttributes.ContentState in
// apps/web/ios/App/FullSetNative/GameActivity.swift.
export function activityMessage(row: { fcmToken: string; activityToken: string }, state: LiveState, scoreChanged: boolean, now = Date.now()) {
  const seconds = Math.floor(now / 1000);
  const done = state.status === "FULL_TIME";
  return {
    token: row.fcmToken,
    apns: {
      liveActivityToken: row.activityToken,
      // iPhones ration urgent updates, so only scores are sent as urgent.
      headers: { "apns-priority": scoreChanged || done ? "10" : "5" },
      payload: {
        aps: {
          timestamp: seconds,
          event: done ? "end" : "update",
          "content-state": { ...state },
          // The result stays up for an hour; a card that stops hearing from
          // us is marked as old rather than looking live.
          ...(done ? { "dismissal-date": seconds + 60 * 60 } : { "stale-date": seconds + 20 * 60 }),
        },
      },
    },
  };
}

export async function updateLiveActivities(gameId: string, state: LiveState, scoreChanged: boolean): Promise<void> {
  try {
    const rows = await prisma.liveActivity.findMany({ where: { gameId } });
    if (rows.length === 0) return;
    const messaging = getFirebaseMessaging();
    if (!messaging) return;
    const gone: string[] = [];
    for (let i = 0; i < rows.length; i += 500) {
      const batch = rows.slice(i, i + 500);
      const { responses } = await messaging.sendEach(batch.map((row) => activityMessage(row, state, scoreChanged)));
      responses.forEach((r, k) => {
        if (r.success) return;
        if (r.error?.code === "messaging/registration-token-not-registered") gone.push(batch[k].id);
        else console.warn(`[liveActivities] ${r.error?.code}: ${r.error?.message}`);
      });
    }
    if (state.status === "FULL_TIME") await prisma.liveActivity.deleteMany({ where: { gameId } });
    else if (gone.length > 0) await prisma.liveActivity.deleteMany({ where: { id: { in: gone } } });
    console.log(`[liveActivities] ${state.homeScore}-${state.awayScore} ${state.clock || state.status} sent to ${rows.length} (${gone.length} gone)`);
  } catch (err) {
    // Never let this stop the score itself being saved.
    console.error("[liveActivities] update failed:", err);
  }
}
