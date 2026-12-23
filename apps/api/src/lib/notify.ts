import { kindsOf, wantsAlert } from "./alertKinds";
import { callBridge } from "./dbBridgeClient";
import { prisma } from "./prisma";
import { GENERAL_NEWS_TARGET_ID } from "./constants";
import { getFirebaseMessaging } from "./firebase";

/**
 * Fan-out a newly created Event to every Subscriber following its team,
 * player, or (for GENERAL_NEWS) the league-wide news category, and send a
 * real web push via Firebase Cloud Messaging.
 *
 * Falls back to a console.log stub when FIREBASE_SERVICE_ACCOUNT_JSON isn't
 * set (see README "Alerts" section) — so a fresh clone without a Firebase
 * project still runs without crashing.
 */
export async function notifyFollowersOfEvent(eventId: string): Promise<void> {
  if (process.env.DB_BRIDGE_URL) {
    await callBridge("/notify", { eventId });
    return;
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { team: true, player: { include: { team: true } }, game: true },
  });
  if (!event) return;
  // Club X posts stay in the feed but don't send alerts: "@nrl_storm" with a
  // tweet underneath, several a day, drowned out news and team lists (owner,
  // 8 Dec 2026).
  if (event.type === "SOCIAL_POST") return;

  // Everything but GENERAL_NEWS fans out to whoever follows the relevant
  // team/player (GENERAL_NEWS: see fanOutWhere below).
  let targetIds = [event.teamId, event.playerId, event.player?.teamId].filter(
    (id): id is string => Boolean(id)
  );
  // An event tied only to a game (no specific team/player picked) still
  // reaches fans of either side playing — e.g. a match-wide "team lists are
  // in" note that isn't attached to one team in particular.
  if (targetIds.length === 0 && event.game) {
    targetIds = [event.game.homeTeamId, event.game.awayTeamId];
  }
  // GENERAL_NEWS reaches league-wide news followers, plus the followers of
  // the club it's tagged to (each club copy carries one teamId).
  const fanOutWhere =
    event.type === "GENERAL_NEWS"
      ? {
          OR: [
            { targetType: "LEAGUE" as const, targetId: GENERAL_NEWS_TARGET_ID },
            ...(event.teamId ? [{ targetType: "TEAM" as const, targetId: event.teamId }] : []),
          ],
        }
      : {
          OR: [
            { targetType: "TEAM" as const, targetId: { in: targetIds } },
            { targetType: "PLAYER" as const, targetId: event.playerId ?? "__none__" },
          ],
        };
  if (event.type !== "GENERAL_NEWS" && targetIds.length === 0) return;

  const follows = await prisma.follow.findMany({ where: fanOutWhere, include: { subscriber: true } });
  if (follows.length === 0) return;

  // De-dupe: a fan could follow both the player and their team.
  const uniqueSubscribers = new Map<string, any>(
    follows.map((follow: any) => [follow.subscriberId, follow.subscriber])
  );

  // Alerts lead with a short label and the club, and put the whole headline
  // in the body, so it isn't cut off (owner, 14 Dec 2026):
  //   🚨 BREAKING · Eels / ✍️ SIGNINGS · Roosters / 📋 TEAM LISTS · Storm /
  //   🚨 LATE CHANGE · Storm (a FINAL-stage list) / 🏉 Eels (other news).
  const where = event.team?.shortName ?? event.player?.team?.shortName ?? "NRL";
  const isFinalList = event.type === "LINEUP_CHANGE" && event.teamListStage === "FINAL";
  const label = (event as any).breaking
    ? "🚨 BREAKING · "
    : isFinalList
      ? "🚨 LATE CHANGE · "
      : event.type === "LINEUP_CHANGE"
        ? "📋 TEAM LISTS · "
        : event.type === "TRANSFER"
          ? "✍️ SIGNINGS · "
          : event.type === "INJURY"
            ? "🩹 INJURY · "
            : "🏉 ";
  const notificationTitle = label + where;
  // A club news story also reaches league-wide news followers. Those who
  // don't follow that club see "NRL", not the club: a league story tagged to
  // several clubs read "Rabbitohs" to them because that copy went first
  // (owner, 18 Dec 2026).
  const clubFollowerIds = new Set(
    follows.filter((f: any) => f.targetType === "TEAM").map((f: any) => f.subscriberId)
  );
  const titleFor = (subscriberId: string) =>
    event.type === "GENERAL_NEWS" && event.team && !clubFollowerIds.has(subscriberId)
      ? label + "NRL"
      : notificationTitle;
  // News: the headline is the message. Team lists and injuries: the headline,
  // then the details underneath.
  const notificationBody =
    event.type === "LINEUP_CHANGE" || event.type === "INJURY"
      ? [event.headline, event.body].filter(Boolean).join("\n")
      : event.headline;

  // One story is published as one row per club (and a signing as a TRANSFER
  // + GENERAL_NEWS pair), each notified on its own. Someone who follows
  // league news, or two of the clubs, used to get the same alert once per
  // copy (owner, 8 Dec 2026). Skip anyone already sent another copy of this
  // story: same headline and source link, alerted in the last two days. The
  // window is on when the alert went out, not when the row was created: an
  // updated story (the top 30 hub, renamed and re-alerted as clubs are added)
  // keeps its original createdAt, and a createdAt window sent every fan one
  // alert per club copy (owner, 15 Dec 2026).
  let isSigning = false;
  if (event.type === "GENERAL_NEWS" || event.type === "TRANSFER") {
    const siblings = await prisma.event.findMany({
      where: {
        id: { not: event.id },
        type: { in: ["GENERAL_NEWS", "TRANSFER"] },
        headline: event.headline,
        sourceUrl: event.sourceUrl,
      },
      select: { id: true, type: true },
    });
    isSigning = siblings.some((e) => e.type === "TRANSFER");
    if (siblings.length > 0) {
      const alreadySent = await prisma.notificationLog.findMany({
        where: {
          eventId: { in: siblings.map((e) => e.id) },
          subscriberId: { in: [...uniqueSubscribers.keys()] },
          sentAt: { gte: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
        },
        select: { subscriberId: true },
      });
      for (const { subscriberId } of alreadySent) uniqueSubscribers.delete(subscriberId);
    }
  }

  // Only the kinds of alert each fan has on (the Alerts page).
  const kinds = kindsOf(event as any, isSigning);
  const subscribers = [...uniqueSubscribers.values()].filter((s) => wantsAlert(s.mutedAlerts, kinds));
  if (subscribers.length === 0) return;
  const messaging = getFirebaseMessaging();

  if (!messaging) {
    // Not configured — log what would be sent, same as before, so local dev
    // without a Firebase project still works.
    for (const subscriber of subscribers) {
      console.log(
        `[notify] would push to subscriber ${subscriber.id} (token ${subscriber.fcmToken.slice(0, 8)}…): ` +
          `"${titleFor(subscriber.id)}"`
      );
      await prisma.notificationLog.upsert({
        where: { eventId_subscriberId: { eventId: event.id, subscriberId: subscriber.id } },
        create: { eventId: event.id, subscriberId: subscriber.id, status: "SENT" },
        update: {},
      });
    }
    return;
  }

  // Real send: one message per subscriber token, batched in a single call.
  // sendEachForMulticast returns responses in the same order as the tokens
  // array, so index them back to subscribers to log success/failure per fan.
  // What each platform shows beside the text. Without an icon, a desktop
  // browser shows a blank square that looks like an error (owner, 7 Dec 2026).
  // The story's own photo, when it has one, shows as the large image where
  // the platform supports it (Chrome/Edge, Android); a tap opens the story.
  const SITE = "https://www.fullset.au";
  const media = Array.isArray(event.media) ? (event.media as { url?: string }[]) : [];
  const image = media.find((m) => typeof m?.url === "string" && m.url.startsWith("https://"))?.url;
  const link = event.isOriginalArticle && event.slug ? `${SITE}/news/${event.slug}` : `${SITE}/story/${event.id}`;

  // One multicast per title (club followers, league-only followers).
  const evId = event.id;
  const groups = new Map<string, any[]>();
  for (const s of subscribers) {
    const t = titleFor(s.id);
    groups.set(t, [...(groups.get(t) ?? []), s]);
  }
  for (const [title, group] of groups) {
    await sendGroup(title, group);
  }

  async function sendGroup(title: string, subscribers: any[]) {
    const response = await messaging!.sendEachForMulticast({
      tokens: subscribers.map((s) => s.fcmToken),
      notification: { title, body: notificationBody, ...(image && { imageUrl: image }) },
      // iPhone: play the alert sound (without it iOS alerts can arrive silently).
      apns: { payload: { aps: { sound: "default" } } },
      webpush: {
        notification: { icon: `${SITE}/icon-192.png`, badge: `${SITE}/favicon-48.png`, ...(image && { image }) },
        fcmOptions: { link },
      },
      android: { notification: { icon: "ic_stat_fullset", color: "#A855F7", ...(image && { imageUrl: image }) } },
      data: { link },
    });

    await Promise.all(
      response.responses.map((result, i) => {
        const subscriber = subscribers[i];
        if (result.success) {
          console.log(`[notify] sent to subscriber ${subscriber.id} (token ${subscriber.fcmToken.slice(0, 8)}…)`);
        } else {
          console.error(
            `[notify] failed for subscriber ${subscriber.id} (token ${subscriber.fcmToken.slice(0, 8)}…):`,
            result.error?.message
          );
        }
        return prisma.notificationLog.upsert({
          where: { eventId_subscriberId: { eventId: evId, subscriberId: subscriber.id } },
          create: {
            eventId: evId,
            subscriberId: subscriber.id,
            status: result.success ? "SENT" : "FAILED",
            error: result.success ? undefined : result.error?.message,
          },
          update: {},
        });
      })
    );
  }
}
