import { Link } from "react-router-dom";

import { EventItem } from "../lib/api";
import { timeAgo } from "../lib/format";
import ClubCanvas from "./ClubCanvas";
import { hrefFor, kicker } from "./HeadlineList";
import TeamBadge from "./TeamBadge";

// A story as a poster in its club's colours, no photo needed. Kept for big
// moments: on Home only when the owner asks for it (API scripts/setLead.ts).
export default function LeadStory({ story }: { story: EventItem }) {
  const team = story.worldCup ? null : story.team;
  return (
    <Link to={hrefFor(story)} className="force-dark poster relative block overflow-hidden rounded-[26px] text-white">
      <ClubCanvas team={team ? { slug: team.slug, primaryColor: team.primaryColor ?? null } : null} />
      <div className={`relative flex ${team ? "min-h-[272px] lg:min-h-[330px]" : "min-h-[220px] lg:min-h-[290px]"} flex-col p-5 lg:p-8`}>
        {team && <TeamBadge team={{ slug: team.slug, shortName: team.name, primaryColor: team.primaryColor ?? null }} size="xl" />}
        <div className="mt-auto pt-6">
          <div className="text-[12.5px] font-semibold text-white/75">
            {team?.name ?? kicker(story)} · {timeAgo(story.createdAt)}
          </div>
          <h2 className="mt-1.5 text-[25px] lg:text-[36px] font-bold leading-[1.14] tracking-[-.022em] [text-wrap:balance]">{story.headline}</h2>
          {story.body && <p className="mt-2 max-w-[60ch] text-[14px] lg:text-[15.5px] leading-[1.45] text-white/75 line-clamp-2">{story.body}</p>}
        </div>
      </div>
    </Link>
  );
}
