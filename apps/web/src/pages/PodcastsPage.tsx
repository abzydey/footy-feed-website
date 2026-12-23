import { useEffect, useMemo, useState } from "react";

import { api, Episode } from "../lib/api";
import PageHero from "../components/ui/PageHero";
import { EpisodeList } from "../components/EpisodeCard";
import { useDocumentMeta } from "../lib/useDocumentMeta";

// NRL Highlights has its own dedicated page (HighlightsPage) — excluded
// here so match-highlight clips don't show up twice.
const EXCLUDED_PODCAST_SLUG = "nrl-highlights";

export default function PodcastsPage() {
  const [episodes, setEpisodes] = useState<Episode[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [channelFilter, setChannelFilter] = useState<string>("all");

  useDocumentMeta({
    title: "NRL Podcasts",
    description: "The latest NRL podcast episodes — panel shows, interviews, and analysis, all in one place.",
    path: "/podcasts",
  });

  useEffect(() => {
    api
      .listEpisodesBrowse()
      .then((eps) => setEpisodes(eps.filter((ep) => ep.podcast.slug !== EXCLUDED_PODCAST_SLUG)))
      .catch((err) => setError(err.message));
  }, []);

  // Each curated Podcast row is sourced from one YouTube channel, so
  // filtering by podcast.slug is filtering by channel — no separate channel
  // list needed. Options are derived from whatever's actually in the
  // episode list (in first-seen order, which is newest-first since that's
  // the API's own order) rather than a hardcoded list, so a newly-added
  // show just shows up here automatically.
  const channels = useMemo(() => {
    if (!episodes) return [];
    const seen = new Map<string, string>();
    for (const ep of episodes) {
      if (!seen.has(ep.podcast.slug)) seen.set(ep.podcast.slug, ep.podcast.name);
    }
    return Array.from(seen, ([slug, name]) => ({ slug, name }));
  }, [episodes]);

  const filteredEpisodes = useMemo(() => {
    if (!episodes) return null;
    if (channelFilter === "all") return episodes;
    return episodes.filter((ep) => ep.podcast.slug === channelFilter);
  }, [episodes, channelFilter]);

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-5">
      <PageHero title="Podcasts" subtitle="The latest NRL shows, interviews and analysis." />
      {!episodes && <div className="h-[44px] rounded-full bg-surface animate-pulse" aria-hidden="true" />}
      {channels.length > 1 && (
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          aria-label="Choose a show"
          className="block h-[44px] w-full rounded-full border border-white/[.14] bg-surface pl-4 pr-9 text-[14.5px] font-semibold text-white focus:border-brand-violet focus:outline-none"
        >
          <option value="all">All shows</option>
          {channels.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      )}
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {filteredEpisodes && filteredEpisodes.length === 0 && (
        <p className="text-slate-500 text-sm">No episodes {channelFilter === "all" ? "yet" : "from this show yet"}.</p>
      )}

      {!error && <EpisodeList episodes={filteredEpisodes} />}
    </div>
  );
}
