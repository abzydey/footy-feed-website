import { prisma } from "./prisma";

// Auto-populates the Podcasts browse page (Episode/Podcast models — see
// routes/podcasts.ts) for a small, user-curated list of YouTube
// channels/shows. Deliberately separate from podcastDiscovery.ts, which
// polls TrackedShow/ExternalEpisode rows purely to feed search — that
// pipeline never touches the browse page. Everything not listed here stays
// manual via POST /api/admin/episodes, by explicit user choice (2026-09-04).
// Widened from 30min (2026-09-18) alongside the other background pollers —
// several independent ones on similar cadences were keeping Neon's compute
// effectively always-on, never idle long enough to auto-suspend, burning
// through the monthly CU-hour allowance early. A new episode taking up to
// an hour longer to appear on the browse page is a real but low-stakes
// tradeoff here.
const POLL_INTERVAL_MS = 60 * 60 * 1000;
const isYouTubeConfigured = Boolean(process.env.YOUTUBE_API_KEY);

interface AutoEpisodeSource {
  podcastId: string;
  youtubeChannelId: string;
  // Only videos whose title matches are added — for a channel that posts a
  // specific show/segment alongside unrelated content it also publishes.
  // Omit to auto-add every upload from the channel.
  titleFilter?: RegExp;
  // Shortest video to add; default MIN_DURATION_SECONDS.
  minSeconds?: number;
  // A fuller check than a title pattern, run after it.
  accept?: (v: YouTubeVideo) => Promise<boolean>;
}

const nationKey = (s: string) =>
  s.toLowerCase().replace(/&amp;/g, "&").replace(/\bpng\b/g, "papua new guinea").replace(/\bnz\b/g, "new zealand").replace(/[^a-z]+/g, " ").trim();

// 7Sport posts men's and women's World Cup highlights (plus other sport)
// with the same title shape, "Tagline | Home v Away, Rugby League World
// Cup", and the same nations play in both. So a video counts as men's only
// when its two teams match a men's World Cup game (WorldCupMatch is men's
// only) that kicked off in the four days before it was uploaded.
export async function isMensWorldCupHighlight(v: YouTubeVideo): Promise<boolean> {
  const m = v.title.match(/\|\s*(.+?)\s+v\s+(.+?),\s*Rugby League World Cup/i);
  if (!m) return false;
  const [a, b] = [nationKey(m[1]), nationKey(m[2])];
  const published = new Date(v.publishedAt).getTime();
  const games = await prisma.worldCupMatch.findMany({
    where: { kickoffAt: { gte: new Date(published - 4 * 86_400_000), lte: new Date(published) } },
    select: { homeName: true, awayName: true },
  });
  return games.some((g) => {
    const [h, w] = [nationKey(g.homeName), nationKey(g.awayName)];
    return (h === a && w === b) || (h === b && w === a);
  });
}

// For channels that also post soccer, boxing or comedy: footy titles only.
const FOOTY =
  /\b(NRLW?|rugby league|RLWC|state of origin|kangaroos|kiwis|broncos|raiders|bulldogs|sharks|cronulla|dolphins|titans|sea eagles|manly|storm|warriors|wahs|knights|cowboys|eels|parramatta|panthers|penrith|rabbitohs|souths|bunnies|dragons|roosters|wests tigers|perth bears|PNG|chiefs)\b/i;

const AUTO_SOURCES: AutoEpisodeSource[] = [
  { podcastId: "cmtkwuhlr0000lm779zvqvinr", youtubeChannelId: "UC4uG6XoaVfbDgv6eKq4kkfg" }, // Fox League
  { podcastId: "cmtb4zrap00004pcu82ngdx8n", youtubeChannelId: "UCno_m3ZHdl87IddEWaLRE7A" }, // The Run Home with Joel and Fletch
  { podcastId: "cmthanx5v0002fowh6187a7bn", youtubeChannelId: "UCMEqWpLLlagRDssE_e3qkkA" }, // Levels with Willie Mason & Justin Horo
  { podcastId: "cmtl0ibx00000cek803w0p55u", youtubeChannelId: "UCy79v6dDUKQoNiXZKfo1V_w" }, // Bloke In A Bar
  { podcastId: "cmtatmej90000qe0a6ii7l268", youtubeChannelId: "UCmPb1gSoU_7vFo6grHPZsGQ" }, // Triple M Rocks Footy NRL
  { podcastId: "cmtatmejj0002qe0ae0d2kesv", youtubeChannelId: "UC7vZARXZ-zD42W5aaSewgEw" }, // The Bye Round With James Graham
  // Show-only, not the whole channel: FanaticsTV posts other Kenty content
  // besides the Blitz segment, so only titles naming it are auto-added.
  { podcastId: "cmtatmeji0001qe0a4z9oeyg8", youtubeChannelId: "UCvg1g6ATHoo-d72TBUoI5CA", titleFilter: /kenty.{0,3}s?\s*blitz/i }, // Kenty Blitz
  // 100% Footy publishes across two Nine channels — full episodes on NRL on
  // Nine, short clips on Wide World of Sports — both feed the same podcast
  // bucket, filtered so the rest of each channel's uploads stay manual.
  { podcastId: "cmtiksmfz0000vjugpaxhqeh7", youtubeChannelId: "UCBVrn_SGKAOv3yKPi4Oc3-A", titleFilter: /100%\s*footy/i }, // 100% Footy — full episodes
  { podcastId: "cmtiksmfz0000vjugpaxhqeh7", youtubeChannelId: "UCV5HXUHFR-yuSb7qDJ5_80g", titleFilter: /100%\s*footy/i }, // 100% Footy — clips
  { podcastId: "cmtm5ahtt0000m5uhkwn3dsh2", youtubeChannelId: "UCBVrn_SGKAOv3yKPi4Oc3-A", titleFilter: /^NRL Highlights:/i }, // NRL Highlights — match-highlight uploads only, not every NRL on Nine video
  // Men's Rugby League World Cup 2026 highlights from 7Sport, into the same
  // highlights bucket (the Highlights page). Women's games and 7Sport's
  // other sport are left out (isMensWorldCupHighlight).
  { podcastId: "cmtm5ahtt0000m5uhkwn3dsh2", youtubeChannelId: "UCxjyNmdeMBoExeefLOuQaqg", titleFilter: /Rugby League World Cup/i, accept: isMensWorldCupHighlight }, // 7Sport — men's World Cup highlights
  // Added 1 Jan 2027 (owner). Full episodes only: their channels post many 1-2 minute clips.
  { podcastId: "cmyce78hz0000pp0cidntw9uw", youtubeChannelId: "UCBVrn_SGKAOv3yKPi4Oc3-A", minSeconds: 300, titleFilter: /six tackles with gus/i }, // Six Tackles with Gus
  { podcastId: "cmyce78tk0001pp0cepbcgwuj", youtubeChannelId: "UCkIz98yPxXzswwfB1nQsfVQ", minSeconds: 300, titleFilter: FOOTY }, // Unscripted with Josh Mansour
  // Numbered titles ("#102 | Mat Croker") are the full interviews.
  { podcastId: "cmyce795i0002pp0cmp12w5m6", youtubeChannelId: "UCXgvEkXdaHTVzXZZV1TdThg", minSeconds: 300, titleFilter: new RegExp(`^#\\d+ \\||${FOOTY.source}`, "i") }, // Backstage with Cooper and Matty Johns
  { podcastId: "cmyce79fq0003pp0cvzz0qmc1", youtubeChannelId: "UCS6YrNAEG15RuPQHh79xdSQ", minSeconds: 300, titleFilter: FOOTY }, // SEN League
];

interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  durationSeconds: number;
}

// YouTube Shorts are classically ≤60s — excluding them here rather than at
// display time, since a Short slipping into the Podcasts browse page reads
// as a data problem (junk episode with no real audio content), not
// something a frontend filter should be papering over.
const MIN_DURATION_SECONDS = 61;
const FIRST_RUN_PAGES = 12;
const FIRST_RUN_EPISODES = 10;

// A scheduled premiere or live stream has no duration yet: treat it as 0
// (filtered out like a Short) instead of failing the whole channel.
function isoDurationToSeconds(iso: string | undefined): number {
  const m = (iso ?? "").match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  const [, h, min, s] = m;
  return (Number(h) || 0) * 3600 + (Number(min) || 0) * 60 + (Number(s) || 0);
}

// Same playlistItems.list (cheap, 1 quota unit) uploads-playlist trick as
// podcastDiscovery.ts, but also pulls contentDetails for duration — the
// browse page shows it, ExternalEpisode's search-only rows don't need it.
// pages > 1 (50 uploads each) is only for a show's first run.
async function fetchChannelVideos(channelId: string, existingIds: Set<string>, pages: number): Promise<YouTubeVideo[]> {
  const videos: YouTubeVideo[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < pages; page++) {
    const result = await fetchUploadsPage(channelId, existingIds, pages > 1 ? 50 : 10, pageToken);
    videos.push(...result.videos);
    pageToken = result.nextPageToken;
    if (!pageToken) break;
  }
  return videos;
}

async function fetchUploadsPage(
  channelId: string,
  existingIds: Set<string>,
  maxResults: number,
  pageToken?: string
): Promise<{ videos: YouTubeVideo[]; nextPageToken?: string }> {
  const apiKey = process.env.YOUTUBE_API_KEY!;
  const uploadsPlaylistId = `UU${channelId.slice(2)}`;

  const playlistUrl = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
  playlistUrl.searchParams.set("part", "contentDetails");
  playlistUrl.searchParams.set("playlistId", uploadsPlaylistId);
  playlistUrl.searchParams.set("maxResults", String(maxResults));
  if (pageToken) playlistUrl.searchParams.set("pageToken", pageToken);
  playlistUrl.searchParams.set("key", apiKey);

  const playlistRes = await fetch(playlistUrl);
  if (!playlistRes.ok) {
    throw new Error(`YouTube playlistItems failed (${playlistRes.status}): ${await playlistRes.text()}`);
  }
  const playlistData = (await playlistRes.json()) as { items: { contentDetails: { videoId: string } }[]; nextPageToken?: string };
  const { nextPageToken } = playlistData;

  const newVideoIds = playlistData.items.map((item) => item.contentDetails.videoId).filter((id) => !existingIds.has(id));
  if (newVideoIds.length === 0) return { videos: [], nextPageToken };

  const videosUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  videosUrl.searchParams.set("part", "snippet,contentDetails");
  videosUrl.searchParams.set("id", newVideoIds.join(","));
  videosUrl.searchParams.set("key", apiKey);

  const videosRes = await fetch(videosUrl);
  if (!videosRes.ok) {
    throw new Error(`YouTube videos.list failed (${videosRes.status}): ${await videosRes.text()}`);
  }
  const videosData = (await videosRes.json()) as {
    items: { id: string; snippet: { title: string; description: string; publishedAt: string }; contentDetails: { duration: string } }[];
  };

  const videos = videosData.items.map((v) => ({
    id: v.id,
    title: v.snippet.title,
    description: v.snippet.description,
    publishedAt: v.snippet.publishedAt,
    durationSeconds: isoDurationToSeconds(v.contentDetails?.duration),
  }));
  return { videos, nextPageToken };
}

export async function pollAutoEpisodeSources(): Promise<void> {
  if (!isYouTubeConfigured) return;

  for (const source of AUTO_SOURCES) {
    try {
      // A manually-added episode (routes/adminEpisodes.ts) stores a random
      // guid, not the real video ID — so dedup can't rely on guid alone or
      // it'll re-add every video someone already pasted in by hand. Extract
      // the video ID out of audioUrl too, for both manual and auto rows.
      const existing = await prisma.episode.findMany({ where: { podcastId: source.podcastId }, select: { guid: true, audioUrl: true } });
      const existingIds = new Set(existing.map((e) => e.guid));
      for (const e of existing) {
        const match = e.audioUrl.match(/(?:[?&]v=|youtu\.be\/)([\w-]{11})/);
        if (match) existingIds.add(match[1]);
      }

      // A new show starts with its latest episodes rather than an empty page.
      const firstRun = existing.length === 0;
      const videos = await fetchChannelVideos(source.youtubeChannelId, existingIds, firstRun ? FIRST_RUN_PAGES : 1);
      const notAShort = videos.filter((v) => v.durationSeconds >= (source.minSeconds ?? MIN_DURATION_SECONDS));
      const byTitle = source.titleFilter ? notAShort.filter((v) => source.titleFilter!.test(v.title)) : notAShort;
      const matching: YouTubeVideo[] = [];
      for (const v of byTitle) if (!source.accept || (await source.accept(v))) matching.push(v);
      if (firstRun) matching.splice(FIRST_RUN_EPISODES); // newest first
      if (matching.length === 0) continue;

      for (const v of matching) {
        await prisma.episode.create({
          data: {
            podcastId: source.podcastId,
            guid: v.id,
            title: v.title,
            description: v.description ? v.description.slice(0, 2000) : null,
            audioUrl: `https://www.youtube.com/watch?v=${v.id}`,
            publishedAt: new Date(v.publishedAt),
            durationSeconds: v.durationSeconds,
          },
        });
      }
      console.log(`[episodeAutoPoller] ${source.youtubeChannelId}: added ${matching.length} new episode(s) to podcast ${source.podcastId}`);
    } catch (err) {
      console.error(`[episodeAutoPoller] failed to poll channel ${source.youtubeChannelId}:`, err);
    }
  }
}

export function startEpisodeAutoPolling(): void {
  if (!isYouTubeConfigured) {
    console.log("[episodeAutoPoller] YOUTUBE_API_KEY not set — episode auto-polling disabled");
    return;
  }

  pollAutoEpisodeSources().catch((err) => console.error("[episodeAutoPoller] initial poll failed:", err));
  setInterval(() => {
    pollAutoEpisodeSources().catch((err) => console.error("[episodeAutoPoller] poll failed:", err));
  }, POLL_INTERVAL_MS);

  console.log(`[episodeAutoPoller] auto-polling ${AUTO_SOURCES.length} podcast source(s) every ${POLL_INTERVAL_MS / 60000}min`);
}
