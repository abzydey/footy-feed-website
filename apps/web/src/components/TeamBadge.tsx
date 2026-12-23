import { Team } from "../lib/api";
import { teamBadgeBackground } from "../lib/teamBadge";

const SIZE_CLASSES = {
  sm: "w-8 h-8",
  md: "w-[46px] h-[46px]",
  lg: "w-14 h-14",
  xl: "w-16 h-16 lg:w-20 lg:h-20", // Home's next-game hero
} as const;

interface TeamBadgeProps {
  team: Pick<Team, "slug" | "shortName" | "primaryColor">;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

// A generic shield silhouette (not modelled on any real club's crest
// outline) rather than a plain circle — reads as a sports badge instead of
// a coloured dot. Every badge uses the exact same polygon regardless of
// team, so the shape itself carries none of the club-specific identity;
// only the fill pattern does.
const SHIELD_CLIP = "polygon(50% 0%, 93% 13%, 93% 58%, 50% 100%, 7% 58%, 7% 13%)";

// A colourful geometric pattern (see teamBadgeBackground) built from the
// team's real colours, standing in for a real crest we don't have rights
// to reproduce. Falls back to a plain surface-inset fill for a team with no
// primaryColor set yet. No team-code text on top — every call site already
// shows the code/name as its own adjacent label (NextGameCard, LadderPage,
// GamesPage, TeamListCard, JudiciaryPage all do), so text inside the shield
// too was a redundant repeat that also cluttered the shape. Every badge —
// regardless of team or fallback state — gets the same treatment: one
// shield silhouette, one thin border, one drop-shadow for depth, so the set
// reads as a unified system rather than 17 one-off looks. drop-shadow (a
// filter, not box-shadow) is used for the lift because it follows the
// clip-path silhouette; box-shadow would draw against the element's
// underlying rectangle and show through the shield's cut corners. It sits on
// a wrapper (.team-badge in index.css) because a clip-path also clips its own
// element's filter.
export default function TeamBadge({ team, size = "md", className = "" }: TeamBadgeProps) {
  const background = teamBadgeBackground(team);
  return (
    <div className={`team-badge shrink-0 ${SIZE_CLASSES[size]} ${className}`}>
      <div
        className={`w-full h-full border border-white/[.18] ${background ? "" : "bg-surface-inset"}`}
        style={{ background, clipPath: SHIELD_CLIP }}
      />
    </div>
  );
}
