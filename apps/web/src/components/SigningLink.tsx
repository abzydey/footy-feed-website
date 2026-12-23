import { Link } from "react-router-dom";

import { EventItem } from "../lib/api";
import ClubCanvas from "./ClubCanvas";
import TeamBadge from "./TeamBadge";

// On the story of a confirmed deal: the way to its poster.
export default function SigningLink({ signing }: { signing: EventItem["signing"] }) {
  if (!signing) return null;
  return (
    <Link to={`/signings/${signing.id}`} className="force-dark poster relative flex items-center gap-3.5 overflow-hidden rounded-[22px] px-5 py-4 text-white">
      <ClubCanvas team={signing.toTeam} />
      <span className="relative flex min-w-0 flex-1 items-center gap-3.5">
        <TeamBadge team={signing.toTeam} size="md" />
        <span className="min-w-0">
          <span className="block font-display text-[21px] font-black italic uppercase leading-tight">{signing.player}</span>
          <span className="block text-[13.5px] font-semibold text-white/80">See the signing poster</span>
        </span>
      </span>
      <span className="relative text-[19px]" aria-hidden="true">→</span>
    </Link>
  );
}
