// The kinds of alert a fan can switch on and off. The website's list
// (apps/web/src/lib/alerts.ts) must use the same names.
export const ALERT_KINDS = ["BREAKING", "SIGNINGS", "TEAM_LISTS", "INJURIES", "NEWS"] as const;
export type AlertKind = (typeof ALERT_KINDS)[number];

// Live score alerts. Off until a fan turns them on: a score can spoil a game
// they're watching later (owner, 24 Dec 2026).
export const SCORE_ALERT_KINDS = ["KICK_OFF", "TRIES", "HALF_TIME", "FULL_TIME"] as const;
export type ScoreAlertKind = (typeof SCORE_ALERT_KINDS)[number];

// The kinds one event counts as. `isSigning`: a news story that also has a
// Signings copy, so someone with signings off doesn't get it as news. A
// breaking story reaches anyone with breaking news on or its own kind on.
export function kindsOf(event: { type: string; breaking?: boolean }, isSigning: boolean): AlertKind[] {
  const own: AlertKind =
    event.type === "TRANSFER" || isSigning
      ? "SIGNINGS"
      : event.type === "LINEUP_CHANGE"
        ? "TEAM_LISTS"
        : event.type === "INJURY"
          ? "INJURIES"
          : "NEWS";
  return event.breaking ? ["BREAKING", own] : [own];
}

export const wantsAlert = (mutedAlerts: string[] | null | undefined, kinds: AlertKind[]) =>
  kinds.some((k) => !mutedAlerts?.includes(k));
