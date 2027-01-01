import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, EventItem } from "../lib/api";
import { dedupeStories, readCachedFeed, writeCachedFeed } from "../lib/feed";
import HeadlineList from "../components/HeadlineList";
import LeadStory from "../components/LeadStory";
import Best19Link from "../components/Best19Link";
import UpdateNote from "../components/UpdateNote";
import { useMyTeam } from "../lib/myTeam";
import MyClub from "../components/MyClub";
import FinalsInjuryHomeCard from "../components/FinalsInjuryHomeCard";
import FreeAgencyHomeCard from "../components/FreeAgencyHomeCard";
import LatestEpisodeTeaser from "../components/LatestEpisodeTeaser";
import ScoreStrip from "../components/ScoreStrip";
import SigningsHomeCard from "../components/SigningsHomeCard";
import TeamListsCard from "../components/TeamListsCard";
import WhatsBeenSaidTeaser from "../components/WhatsBeenSaidTeaser";
import { FeedSkeleton } from "../components/ui/Skeleton";
import { useRefreshTick } from "../lib/refresh";
import { useDocumentMeta } from "../lib/useDocumentMeta";

// How many stories Home previews before "All news" — the full list lives
// on the News page.
const LATEST_COUNT = 8;

export default function HomePage() {
  const myTeam = useMyTeam();
  const [feed, setFeed] = useState<EventItem[] | null>(readCachedFeed);
  const [pinned, setPinned] = useState<EventItem | null>(null);
  const [lead, setLead] = useState<EventItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refreshTick = useRefreshTick();

  useDocumentMeta({
    title: "NRL News, Team Lists & Ladder",
    description:
      "Your team. The full set. Real-time NRL news, official team lists, injury updates, fixtures, and ladder standings — one page per club.",
    path: "/",
  });

  useEffect(() => {
    api
      .getFeed()
      .then((fresh) => {
        setFeed(fresh);
        setError(null);
        writeCachedFeed(fresh);
      })
      .catch((err) => setError(err.message));
    api
      .getLeadStory()
      .then((l) => setLead(l && new Date(l.until).getTime() > Date.now() ? l.story : null))
      .catch(() => {});
    api.getPinnedStory().then(setPinned).catch(() => {});
  }, [refreshTick]);

  // A fixed top-stories preview, not chip-driven anymore — the pills above
  // navigate away now, so there's no "selected filter" left to drive this
  // section. Full "Top"/"My Teams"/"Signing News" browsing lives on
  // FeedPage; this is just a taste of it right on Home.
  const stories = feed ? dedupeStories(feed) : null;
  const articles = stories ? stories.filter((s) => s.headline !== lead?.headline).slice(0, LATEST_COUNT) : null;

  // One list of sections, two arrangements. Phones: a single column, in
  // this order — the score strip (which replaced the big match cards), the
  // latest headlines, then the rest. Computers (lg): the score strip and
  // headlines down the wider left column, the rest in a right-hand column — CSS grid placement only, so nothing renders (or fetches) twice.
  return (
    <div className="max-w-3xl lg:max-w-6xl mx-auto p-4 lg:px-5 lg:pt-7 space-y-5 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:items-start">
      <div className="lg:col-span-2 lg:row-start-1 space-y-5">
        {/* My club is Home's one poster. A lead story joins it only for a big
            moment, when the owner asks. */}
        <UpdateNote />
        {lead && <LeadStory story={lead} />}
        <MyClub leadHeadline={lead?.headline} />
        <ScoreStrip />
        <Best19Link side={myTeam ?? undefined} />
        {/* Free agency (until mid-December) leads Home — renders nothing after. */}
        <FreeAgencyHomeCard />
      </div>

      <section className="lg:col-span-2 lg:row-start-2">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="section-title">Latest</h2>
          <Link to="/news" className="text-meta font-bold text-brand-violet hover:text-brand-hover">
            All news →
          </Link>
        </div>

        {error && !feed && <p className="text-red-400 text-sm">{error}</p>}
        {!feed && !error && <FeedSkeleton count={4} />}
        {articles && articles.length === 0 && (
          <p className="text-sm font-semibold text-slate-400 text-center mt-6">No stories yet.</p>
        )}
        {/* Headlines only (the full cards are on the News page), so Home
            shows eight stories in the space two cards used to take. */}
        {articles && articles.length > 0 && <HeadlineList items={articles} pinned={pinned} />}
      </section>

      <div className="space-y-5 lg:space-y-4 lg:col-start-3 lg:row-start-1 lg:row-span-2">
        <TeamListsCard />
        {/* Finals-only — renders nothing outside the finals window. */}
        <FinalsInjuryHomeCard />
        <SigningsHomeCard />
        <WhatsBeenSaidTeaser />
        <LatestEpisodeTeaser />
      </div>
    </div>
  );
}
