import { useClubTheme } from "../lib/clubTheme";
import { teamColors } from "../lib/teamBadge";

// The header lockup (FS mark in its square, divider, FULLSET wordmark,
// tagline) as one vector file — brand/fullset-header-lockup.svg, made
// smaller for the web by scripts/web-lockup.mjs. It's the only version of the
// wordmark: the link-preview image and the lockup exports are rendered from
// the same file. The light theme uses fullset-header-lockup-light.svg, the
// same file with the white wordmark recoloured navy; index.css shows the
// one that matches the theme.
export default function BrandLogo({ className }: { className?: string }) {
  return (
    <>
      <img src="/brand/fullset-header-lockup.svg" alt="Full Set — Your team. The full set." className={`logo-on-dark ${className ?? ""}`} />
      <img src="/brand/fullset-header-lockup-light.svg" alt="Full Set — Your team. The full set." loading="lazy" className={`logo-on-light ${className ?? ""}`} />
    </>
  );
}

// The top bar's logo: with a club picked, its colours sit behind the FS
// square, matching the club's app icon (owner, 23 Dec 2026). The square in the
// logo file is see-through, so the logo itself isn't changed. Positions are
// the square's place in the file, as a share of its size.
export function ClubLogo({ className }: { className?: string }) {
  const team = useClubTheme();
  const [c1, c2 = "#FFFFFF", c3 = c2] = team ? teamColors(team) : [];
  return (
    <span className="relative block w-fit">
      {c1 && (
        <span
          aria-hidden="true"
          className="absolute left-[1.75%] top-[6.3%] h-[86.8%] w-[22.7%] overflow-hidden rounded-[14%]"
          style={{ background: c1 }}
        >
          {/* The bands fade out before they reach the letters. */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,black_8%,transparent_44%)]">
            <path d="M80 0H91L77 50H66Z" fill={c2} />
            <path d="M94 0H97.5L83.5 50H80Z" fill={c3} />
          </svg>
          <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(11_21_51/.82),rgb(11_21_51/.16))]" />
        </span>
      )}
      <BrandLogo className={`relative ${className ?? ""}`} />
    </span>
  );
}
