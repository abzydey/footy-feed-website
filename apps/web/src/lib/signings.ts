import type { Signing } from "./api";

// "Harry Grant joins the Titans"
export function dealTitle(s: Signing): string {
  const club = s.toTeam.shortName;
  if (s.kind === "RE_SIGNED") return `${s.player} re-signs with the ${club}`;
  if (s.kind === "UPGRADED") return `${s.player} upgraded to the ${club} top 30`;
  return `${s.player} joins the ${club}`;
}

// Only what the deal tells us: a start year for a move that hasn't happened
// yet, and an end year when the club gave one.
export function dealLine(s: Signing): string {
  const from = s.kind === "SIGNED" ? s.seasons[0] ?? s.fromSeason : null;
  const until = s.contractUntil;
  if (from && until && from === until) return `For the ${from} season`;
  if (from && until) return `From ${from} to the end of ${until}`;
  if (until) return `To the end of ${until}`;
  if (from) return `From ${from}`;
  return "Contract length not announced";
}
