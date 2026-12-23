// The kinds of alert a fan can switch on and off. Same names as the API's
// lib/alertKinds.ts.
export const ALERT_KINDS = [
  { id: "BREAKING", label: "Breaking news", detail: "Only the biggest stories" },
  { id: "SIGNINGS", label: "Signings", detail: "Deals, re-signings and departures" },
  { id: "TEAM_LISTS", label: "Team lists", detail: "Every list, plus late changes" },
  { id: "INJURIES", label: "Injuries", detail: "Who's out and who's back" },
  { id: "NEWS", label: "Other news", detail: "Everything else about your club" },
] as const;

// Live score alerts, off until a fan turns them on (SCORE_ALERT_KINDS there).
export const SCORE_ALERT_KINDS = [
  { id: "KICK_OFF", label: "Kick-off", detail: "When your club's game starts" },
  { id: "TRIES", label: "Tries", detail: "Who scored, and the score" },
  { id: "HALF_TIME", label: "Half-time", detail: "The score at the break" },
  { id: "FULL_TIME", label: "Full time", detail: "The result" },
] as const;
