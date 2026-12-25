import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { api, EventItem, Team } from "../lib/api";
import { dedupeStories } from "../lib/feed";
import { useFollows } from "../lib/follows";
import { useMyTeam } from "../lib/myTeam";
import EventCard from "../components/EventCard";
import { ClubPicker } from "../components/MyClub";
import TeamBadge from "../components/TeamBadge";
import PageHero from "../components/ui/PageHero";
import { FeedSkeleton } from "../components/ui/Skeleton";
import { useDocumentMeta } from "../lib/useDocumentMeta";

type View = "top" | "my-teams" | "signings";

const VIEW_META: Record<View, { title: string; subtitle: string; empty: string }> = {
  top: {
    title: "Top Stories",
    subtitle: "Everything across the league — news and signings, newest first.",
    empty: "No stories yet.",
  },
  "my-teams": {
    title: "My teams",
    subtitle: "News from your club and any others you follow.",
    empty: "No news for your clubs yet.",
  },
  signings: {
    title: "Signing News",
    subtitle: "Every confirmed signing, release, and retirement across the league.",
    empty: "No signing news yet.",
  },
};

// One page for what used to be three of Home's in-place feed-filter chips
// (Top/My Teams/Signing News) — those chips were confusing as filters
// because the highlighted pill and the filtered content it changed could
// both be off-screen at once, so tapping one gave no visible confirmation
// anything happened. A real navigation (this page) removes that ambiguity:
// tap a pill, you're taken somewhere. Judiciary already had its own page;
// this just brings the other three in line with that same model instead of
// trying to force Judiciary into an in-place filter it never fit.
export default function FeedPage() {
  const { view } = useParams<{ view: string }>();
  const meta = VIEW_META[(view as View) in VIEW_META ? (view as View) : "top"];

  const [feed, setFeed] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [teams, setTeams] = useState<Team[] | null>(null);
  const myTeam = useMyTeam();
  const follows = useFollows();

  useDocumentMeta({
    title: meta.title,
    description: meta.subtitle,
    path: `/feed/${view}`,
    // Personal (followed teams only) — nothing for a search engine.
    noindex: view === "my-teams",
  });

  useEffect(() => {
    // A real browsing page, not Home's small teaser — asks for a much
    // bigger window so an older story (e.g. a signing from a week ago)
    // doesn't quietly vanish once enough newer stories have accumulated
    // past Home's default 40-item cap. See routes/feed.ts.
    api.getFeed(300).then(setFeed).catch((err) => setError(err.message));
    api.listTeams().then(setTeams).catch(() => setTeams([]));
  }, []);

  // Your club (picked on Home), then every club you get alerts for.
  const myTeams = useMemo(() => {
    const followed = (teams ?? []).filter((t) => `TEAM:${t.id}` in follows && t.slug !== myTeam?.slug);
    return myTeam ? [myTeam, ...followed] : followed;
  }, [teams, follows, myTeam]);
  const hasTeams = myTeam !== null || Object.keys(follows).some((k) => k.startsWith("TEAM:"));

  const items = useMemo(() => {
    if (!feed) return null;
    if (view === "my-teams") {
      if (!teams && !myTeam) return null;
      // By the clubs each story is tagged with. Cards still name the story's
      // main club, so the whole feed is collapsed before it's filtered.
      const slugs = new Set(myTeams.map((t) => t.slug));
      const mine = new Set(feed.filter((a) => a.team && slugs.has(a.team.slug)).map((a) => a.headline));
      return dedupeStories(feed).filter((a) => mine.has(a.headline));
    }
    if (view === "signings") return dedupeStories(feed.filter((a) => a.type === "TRANSFER"));
    return dedupeStories(feed);
  }, [feed, view, teams, myTeam, myTeams]);

  const picking = view === "my-teams" && !hasTeams;

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <PageHero title={meta.title} subtitle={meta.subtitle} />

      {picking && <ClubPicker />}
      {view === "my-teams" && hasTeams && (
        <div className="flex min-h-[78px] gap-1 overflow-x-auto scrollbar-hide -mx-1">
          {myTeams.map((t) => (
            <Link key={t.slug} to={`/teams/${t.slug}`} className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-1.5">
              <TeamBadge team={t} size="md" />
              <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">{t.shortName}</span>
            </Link>
          ))}
          <Link to="/alerts" className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-1.5">
            <span aria-hidden="true" className="grid h-[46px] w-[46px] place-items-center rounded-full border border-white/[.18] text-2xl font-semibold text-brand-violet">
              +
            </span>
            <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">Add a club</span>
          </Link>
        </div>
      )}

      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!picking && !items && !error && <FeedSkeleton count={5} />}
      {!picking && items && items.length === 0 && (
        <p className="text-sm font-semibold text-slate-400 text-center mt-6">{meta.empty}</p>
      )}
      <div>{!picking && items?.map((event) => <EventCard key={event.id} event={event} />)}</div>
    </div>
  );
}
