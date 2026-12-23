// The kinds of alert a fan can switch on and off. Same names as the API's
// lib/alertKinds.ts.
export const ALERT_KINDS = [
  { id: "BREAKING", label: "Breaking news", detail: "Only the biggest stories" },
  { id: "SIGNINGS", label: "Signings", detail: "Deals, re-signings and departures" },
  { id: "TEAM_LISTS", label: "Team lists", detail: "Every list, plus late changes" },
  { id: "INJURIES", label: "Injuries", detail: "Who's out and who's back" },
  { id: "NEWS", label: "Other news", detail: "Everything else about your club" },
] as const;
