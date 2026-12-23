import { useFollow } from "../lib/follows";

interface FollowButtonProps {
  targetType: "TEAM" | "PLAYER" | "LEAGUE";
  targetId: string;
  label?: string;
  followingLabel?: string;
  /** Tighter padding/text for use inside a grid tile (e.g. a squad card). */
  compact?: boolean;
  /** On a club-colour background: frosted white instead of purple. */
  glass?: boolean;
}

export default function FollowButton({
  targetType,
  targetId,
  label = "Follow for alerts",
  followingLabel = "✓ Following",
  compact = false,
  glass = false,
}: FollowButtonProps) {
  const { following, busy, error, toggle } = useFollow(targetType, targetId);
  const sizeClasses = compact ? "text-xs px-2 py-1" : "text-sm px-4 py-2";
  const look = glass
    ? "glass text-white"
    : following
      ? "border-2 border-brand-violet bg-brand-violet text-white"
      : "border-2 border-brand-violet text-brand-violet hover:bg-brand-hover hover:border-brand-hover hover:text-white";

  // Tapping it again once following turns the alerts off.
  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={following}
        className={`rounded-full font-bold disabled:opacity-60 transition-all duration-150 active:scale-95 ${look} ${sizeClasses}`}
      >
        {following ? followingLabel : busy ? "Following…" : label}
      </button>
      {error && <p className={`text-xs mt-1 max-w-[240px] ${glass ? "text-white" : "text-red-400"}`}>{error}</p>}
    </div>
  );
}
