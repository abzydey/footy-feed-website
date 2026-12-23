import { Capacitor, registerPlugin } from "@capacitor/core";

import { api, Game } from "./api";
import { getStoredFcmToken } from "./push";
import { teamColors } from "./teamBadge";

// iPhone-only extras written for this app (ios/App/FullSetNative), in builds
// that include them; everywhere else these are simply not offered.
interface LiveScorePlugin {
  // active: a card for this game is already on the Lock Screen.
  status(o: { gameId: string }): Promise<{ supported: boolean; active: boolean }>;
  start(o: Record<string, unknown>): Promise<{ token: string }>;
  stop(o: { gameId: string }): Promise<void>;
}
interface AppIconPlugin {
  get(): Promise<{ supported: boolean; name: string | null }>;
  set(o: { name: string | null }): Promise<void>;
}
const LiveScore = registerPlugin<LiveScorePlugin>("FullSetLiveScore");
const AppIcon = registerPlugin<AppIconPlugin>("FullSetAppIcon");

const has = (name: string) => Capacitor.getPlatform() === "ios" && Capacitor.isPluginAvailable(name);

export async function lockScreenStatus(gameId: string): Promise<{ supported: boolean; active: boolean }> {
  if (!has("FullSetLiveScore")) return { supported: false, active: false };
  return LiveScore.status({ gameId }).catch(() => ({ supported: false, active: false }));
}

// Puts the game on the Lock Screen. The phone gives back an address for that
// one card; the server sends each score to it (api/src/lib/liveActivities.ts).
export async function followOnLockScreen(game: Game): Promise<void> {
  const fcmToken = getStoredFcmToken();
  if (!fcmToken) throw new Error("no alerts address");
  const [h1, h2 = "#FFFFFF"] = teamColors(game.homeTeam);
  const [a1, a2 = "#FFFFFF"] = teamColors(game.awayTeam);
  const { token } = await LiveScore.start({
    gameId: game.id,
    round: game.round,
    home: game.homeTeam.shortName,
    away: game.awayTeam.shortName,
    homeColors: [h1 ?? "#25346A", h2],
    awayColors: [a1 ?? "#25346A", a2],
    kickoff: new Date(game.kickoffAt).getTime() / 1000,
    status: game.status,
    homeScore: game.homeScore ?? 0,
    awayScore: game.awayScore ?? 0,
    clock: game.liveClock ?? "",
  });
  try {
    await api.followLive(game.id, fcmToken, token);
  } catch (err) {
    // A card nothing will update is worse than none.
    await LiveScore.stop({ gameId: game.id }).catch(() => {});
    throw err;
  }
}

export const stopOnLockScreen = (gameId: string) => LiveScore.stop({ gameId });

export async function currentAppIcon(): Promise<{ supported: boolean; name: string | null }> {
  if (!has("FullSetAppIcon")) return { supported: false, name: null };
  return AppIcon.get().catch(() => ({ supported: false, name: null }));
}
// A club's icon, as scripts/app-icon-choices.mjs names it.
export const clubIconName = (slug: string) => `Icon${slug.replace(/-/g, "")}`;
export const setAppIcon = (name: string | null) => AppIcon.set({ name });
