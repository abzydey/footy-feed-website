import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { api, EventItem, Team } from "../lib/api";
import { GENERAL_NEWS_TARGET_ID } from "../lib/constants";
import { dedupeStories, readCachedFeed, writeCachedFeed } from "../lib/feed";
import EventCard from "../components/EventCard";
import FollowButton from "../components/FollowButton";
import PageHero from "../components/ui/PageHero";
import { FeedSkeleton } from "../components/ui/Skeleton";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import { useRefreshTick } from "../lib/refresh";
import { WORLD_CUP_IN_MENU } from "../lib/season";

// Same pill style as Home's chip row (HomePage.tsx CHIPS) — "All" plus one
// per team, filtering by the event's own tagged team (item.team.id), not a
// text/headline match. A GENERAL_NEWS story can carry a real teamId (see
// schema.prisma design notes — a signing tagged to two clubs is two Event
// rows, each with its own teamId), so this is a precise filter, not a guess.
// Not a team — the World Cup chip, which filters on the story's World Cup
// tag instead (and can be opened directly as /news?filter=world-cup).
// Shown only while WORLD_CUP_IN_MENU is on (hidden after the 2026 final).
const WORLD_CUP = "__world-cup";

function TeamChips({
  teams,
  selectedId,
  onSelect,
}: {
  teams: Team[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
      {[{ id: null, shortName: "All" }, ...(WORLD_CUP_IN_MENU ? [{ id: WORLD_CUP, shortName: "World Cup" }] : []), ...teams].map((t) => {
        const active = selectedId === t.id;
        return (
          <button
            key={t.id ?? "all"}
            type="button"
            onClick={() => onSelect(t.id)}
            className={`shrink-0 font-sans text-[12.5px] font-bold tracking-[.02em] px-3.5 py-2 rounded-full whitespace-nowrap transition-colors duration-150 border ${
              active
                ? "bg-brand-violet text-white border-transparent"
                : "bg-white/[.04] text-white/60 border-white/[.14] hover:text-white"
            }`}
          >
            {t.shortName}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The dedicated page for the "NRL News" follow target (LEAGUE) —
 * same pattern as a team or game page: its own header with a Follow button,
 * and its own list of related content. Reuses GET /api/feed (no separate
 * endpoint needed) but filters down to GENERAL_NEWS only — that endpoint
 * also carries TRANSFER events for Home's "Signing News" chip (see
 * routes/feed.ts), which don't belong on a page explicitly described as
 * "not tied to one team."
 */
export default function GeneralNewsPage() {
  const [items, setItems] = useState<EventItem[] | null>(() => readCachedFeed()?.filter((e) => e.type === "GENERAL_NEWS") ?? null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [params] = useSearchParams();
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(WORLD_CUP_IN_MENU && params.get("filter") === "world-cup" ? WORLD_CUP : null);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta({
    title: "NRL News",
    description: "Breaking league-wide NRL stories, not tied to one club.",
    path: "/news",
  });

  const refreshTick = useRefreshTick();
  useEffect(() => {
    api
      .getFeed()
      .then((feed) => {
        setItems(feed.filter((e) => e.type === "GENERAL_NEWS"));
        writeCachedFeed(feed);
      })
      .catch((err) => setError(err.message));
    api.listTeams().then(setTeams).catch(() => setTeams((prev) => prev ?? []));
  }, [refreshTick]);

  // A story tagged to more than one club (see schema.prisma design notes —
  // an Event only carries one team each) is several rows sharing one
  // headline/sourceUrl. Filtering to one team's chip already lands on
  // exactly that team's own row, no dedup needed — but the unfiltered "All"
  // view merges across teams, so it needs dedupeStories() the same way
  // FeedPage/HomePage do, or a multi-team story shows once per team back to
  // back.
  const filtered = useMemo(
    () =>
      selectedTeamId === WORLD_CUP
        ? items && dedupeStories(items.filter((i) => i.worldCup))
        : selectedTeamId
          ? items?.filter((i) => i.team?.id === selectedTeamId)
          : items && dedupeStories(items),
    [items, selectedTeamId]
  );

  // Most-active teams first rather than alphabetical — a fan scanning for
  // their club's pill shouldn't have to hunt past 16 others in A-Z order
  // when a handful of clubs are generating most of the news right now.
  // "Activity" here is just a count over the same GENERAL_NEWS/TRANSFER
  // items already fetched for this page (recency-capped by getFeed's own
  // limit) — cheap, no extra request, and it's literally counting the
  // content these pills are about to filter. Ties (including teams with no
  // recent news at all) fall back to alphabetical.
  const sortedTeams = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items ?? []) {
      if (item.team) counts.set(item.team.id, (counts.get(item.team.id) ?? 0) + 1);
    }
    return [...teams].sort((a, b) => {
      const diff = (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0);
      return diff !== 0 ? diff : a.shortName.localeCompare(b.shortName);
    });
  }, [teams, items]);

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <PageHero title="NRL News" subtitle="Breaking league-wide stories, not tied to one team.">
        <FollowButton targetType="LEAGUE" targetId={GENERAL_NEWS_TARGET_ID} />
      </PageHero>

      {teams.length === 0 && <div className="h-[42px]" aria-hidden="true" />}
      {teams.length > 0 && <TeamChips teams={sortedTeams} selectedId={selectedTeamId} onSelect={setSelectedTeamId} />}

      <section>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {!items && !error && <FeedSkeleton count={4} />}
        {filtered && filtered.length === 0 && (
          <p className="text-slate-500 text-sm">
            {selectedTeamId === WORLD_CUP ? "No World Cup news yet." : selectedTeamId ? "No news for this team yet." : "No news yet."}
          </p>
        )}
        <div>
          {filtered?.map((item) => (
            <EventCard key={item.id} event={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
