import { posterColors, teamColors } from "../lib/teamBadge";

type CanvasTeam = { slug: string; primaryColor?: string | null };

// Full Set Purple for anything that isn't about one club.
const LEAGUE = ["#A855F7", "#FFFFFF"];
const SKEW = "skewX(-16deg)";
// The bands fade out before the lower half, where the text sits.
const FADE = "linear-gradient(to bottom, black 20%, transparent 62%)";

const colorsOf = (team?: CanvasTeam | null) => (team?.primaryColor ? teamColors({ slug: team.slug, primaryColor: team.primaryColor }) : LEAGUE);

// The app's signature background: a club's colours as two raked bands under a
// navy shade, so white text always reads on it. With `away`, the two clubs
// meet on the same rake. Fills its parent, which must be `relative
// overflow-hidden force-dark` (it's dark in both themes). `badgeRight` moves
// the bands in, clear of a shield at the right edge.
export default function ClubCanvas({ team, away, badgeRight = false }: { team?: CanvasTeam | null; away?: CanvasTeam; badgeRight?: boolean }) {
  const [c1, c2 = "#FFFFFF", c3 = c2] = !away && team?.primaryColor ? posterColors({ slug: team.slug, primaryColor: team.primaryColor }) : colorsOf(team);
  const band = { transform: SKEW, maskImage: FADE, WebkitMaskImage: FADE };
  if (away) {
    const [a1, a2 = "#FFFFFF"] = colorsOf(away);
    return (
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0" style={{ background: c1 }} />
        <div className="absolute -inset-y-1/4 left-1/2 w-full origin-center" style={{ background: a1, transform: SKEW }} />
        <div className="absolute -inset-y-1/4 left-1/2 w-[7px] -ml-[9px]" style={{ background: c2, ...band }} />
        <div className="absolute -inset-y-1/4 left-1/2 w-[7px] ml-[2px]" style={{ background: a2, ...band }} />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgb(11 21 51 / .94), rgb(11 21 51 / .6) 55%, rgb(11 21 51 / .5))" }}
        />
      </div>
    );
  }
  const strength = team?.primaryColor ? 1 : 0.3;
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: c1 }} />
      <div className="absolute -inset-y-1/4 w-[11%]" style={{ background: c2, right: badgeRight ? "34%" : "13%", opacity: strength, ...band }} />
      <div className="absolute -inset-y-1/4 w-[2.5%]" style={{ background: c3, right: badgeRight ? "29%" : "8%", opacity: strength, ...band }} />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgb(11 21 51 / .88), transparent 75%), linear-gradient(100deg, rgb(11 21 51 / .78), rgb(11 21 51 / .45) 50%, rgb(11 21 51 / .05))",
        }}
      />
    </div>
  );
}
