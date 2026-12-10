import { Router } from "express";

import { prisma } from "../lib/prisma";

const router = Router();

interface SearchResult {
  kind: "transcript" | "chapter" | "episode";
  podcast: string;
  episodeTitle: string;
  url: string;
  startSeconds: number | null;
  snippet: string;
  publishedAt: string | null;
}

// GET /api/search?q=... — "What's Been Said". Merges four sources, all free:
//
// 1. TranscriptSegment — real Whisper transcripts, dormant (transcription is
//    currently off by choice, no OPENAI_API_KEY — see lib/transcribe.ts).
//    Left wired in case that trade-off is revisited later; costs nothing to
//    query an empty table.
// 2. ExternalEpisodeChapter — timestamps parsed from tracked shows' YouTube/
//    Spotify episode descriptions (see lib/podcastDiscovery.ts). Timestamped,
//    but only as precise as the creator's own chapter markers.
// 3. ExternalEpisode title/description — tracked-show episodes that mention
//    the query without a matching chapter line.
// 4. Episode title/description — the curated Podcasts-page episodes,
//    matched the same title/description way as tracked shows (see routes/
//    adminEpisodes.ts) rather than mixing in paid transcription for just
//    these five.
//
// v1 implementation: simple ILIKE scans, same reasoning as before (fine at
// this volume; upgrade to tsvector+GIN once there's real traffic).
router.get("/", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) return res.json([]);

  // A player's full name also matches his surname alone ("Munster"), since
  // shows mostly write just that — but only when no other player shares the
  // surname, so "Walker" doesn't pull in every Walker (owner, 8 Dec 2026).
  const terms = [q];
  const words = q.split(/\s+/);
  if (words.length >= 2) {
    const surname = words[words.length - 1];
    const [exact, sameSurname] = await Promise.all([
      prisma.squadPlayer.count({ where: { name: { equals: q, mode: "insensitive" } } }),
      prisma.squadPlayer.count({ where: { name: { endsWith: ` ${surname}`, mode: "insensitive" } } }),
    ]);
    if (exact > 0 && sameSurname === 1 && surname.length >= 4) terms.push(surname);
  }
  const anyText = (field: string) => terms.map((t) => ({ [field]: { contains: t, mode: "insensitive" as const } }));

  const [transcriptSegments, chapters, curatedEpisodes] = await Promise.all([
    prisma.transcriptSegment.findMany({
      where: { OR: anyText("text") },
      orderBy: { startSeconds: "asc" },
      take: 20,
      include: {
        episode: { include: { podcast: { select: { name: true } } } },
      },
    }),
    prisma.externalEpisodeChapter.findMany({
      where: { OR: anyText("label") },
      orderBy: { externalEpisode: { publishedAt: "desc" } },
      take: 30,
      include: {
        externalEpisode: { include: { trackedShow: { select: { name: true } } } },
      },
    }),
    prisma.episode.findMany({
      where: {
        OR: [...anyText("title"), ...anyText("description")],
      },
      orderBy: { publishedAt: { sort: "desc", nulls: "last" } },
      take: 20,
      include: { podcast: { select: { name: true } } },
    }),
  ]);

  const chapterEpisodeIds = new Set(chapters.map((c) => c.externalEpisodeId));

  const externalEpisodeMatches = await prisma.externalEpisode.findMany({
    where: {
      id: { notIn: [...chapterEpisodeIds] },
      OR: [...anyText("title"), ...anyText("description")],
    },
    orderBy: { publishedAt: { sort: "desc", nulls: "last" } },
    take: 20,
    include: { trackedShow: { select: { name: true } } },
  });

  const snippetOf = (text: string) => (text.length > 220 ? `${text.slice(0, 220)}…` : text);

  const results: SearchResult[] = [
    ...transcriptSegments.map(
      (segment): SearchResult => ({
        kind: "transcript",
        podcast: segment.episode.podcast.name,
        episodeTitle: segment.episode.title,
        url: `${segment.episode.audioUrl}#t=${Math.floor(segment.startSeconds)}`,
        startSeconds: segment.startSeconds,
        snippet: segment.text,
        publishedAt: segment.episode.publishedAt?.toISOString() ?? null,
      })
    ),
    ...chapters.map((chapter): SearchResult => {
      const ep = chapter.externalEpisode;
      const timedUrl = ep.source === "YOUTUBE" ? `${ep.url}&t=${chapter.timestampSeconds}s` : ep.url;
      return {
        kind: "chapter",
        podcast: ep.trackedShow.name,
        episodeTitle: ep.title,
        url: timedUrl,
        startSeconds: chapter.timestampSeconds,
        snippet: chapter.label,
        publishedAt: ep.publishedAt?.toISOString() ?? null,
      };
    }),
    ...externalEpisodeMatches.map(
      (ep): SearchResult => ({
        kind: "episode",
        podcast: ep.trackedShow.name,
        episodeTitle: ep.title,
        url: ep.url,
        startSeconds: null,
        snippet: snippetOf(ep.description),
        publishedAt: ep.publishedAt?.toISOString() ?? null,
      })
    ),
    ...curatedEpisodes.map(
      (ep): SearchResult => ({
        kind: "episode",
        podcast: ep.podcast.name,
        episodeTitle: ep.title,
        url: ep.audioUrl,
        startSeconds: null,
        snippet: snippetOf(ep.description ?? ep.title),
        publishedAt: ep.publishedAt?.toISOString() ?? null,
      })
    ),
  ];

  // Newest first, so the latest talk about a player leads (a chapter and its
  // own episode share a date; the chapter, being timestamped, goes first).
  const rank = { transcript: 0, chapter: 1, episode: 2 } as const;
  results.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || rank[a.kind] - rank[b.kind]);

  res.json(results);
});

// GET /api/search/news?q=... — our own stories (Signings and General News)
// whose headline or summary mention the query, newest first, one per story
// (a story tagged to several clubs is one row per club). Search showed only
// podcasts until the owner asked where the news was (10 Dec 2026).
router.get("/news", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (q.length < 2) return res.json([]);
  const rows = await prisma.event.findMany({
    where: {
      type: { in: ["GENERAL_NEWS", "TRANSFER", "NEWS"] },
      OR: [{ headline: { contains: q, mode: "insensitive" } }, { body: { contains: q, mode: "insensitive" } }],
    },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { id: true, headline: true, createdAt: true, sourceName: true, slug: true, isOriginalArticle: true },
  });
  const seen = new Set<string>();
  res.json(rows.filter((r) => (seen.has(r.headline) ? false : (seen.add(r.headline), true))).slice(0, 8));
});

// GET /api/search/trending — the player most mentioned across recent
// podcast content, for Home's "What's Been Said" teaser to search for
// automatically instead of a hardcoded topic. Cross-references real Player
// names (not free-text keyword extraction, which would need its own
// stopword/NLP handling) against Episode + ExternalEpisode titles/
// descriptions from the last 7 days — the same two sources GET / above
// already knows how to query. A full "Firstname Lastname" substring match
// is specific enough to not need a minimum name length the way a bare
// surname would. Requires at least 2 mentions before calling it a trend;
// returns { topic: null } rather than a weak/misleading single mention,
// so the frontend can fall back to its own curated topic list.
router.get("/trending", async (_req, res) => {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [players, episodes, externalEpisodes] = await Promise.all([
    prisma.player.findMany({ select: { name: true } }),
    prisma.episode.findMany({ where: { publishedAt: { gte: since } }, select: { title: true, description: true } }),
    prisma.externalEpisode.findMany({
      where: { publishedAt: { gte: since } },
      select: { title: true, description: true },
    }),
  ]);

  const corpus = [...episodes, ...externalEpisodes].map((e) => `${e.title} ${e.description ?? ""}`.toLowerCase());

  let topName: string | null = null;
  let topMentions = 0;
  for (const { name } of players) {
    const needle = name.toLowerCase();
    const mentions = corpus.reduce((n, text) => n + (text.includes(needle) ? 1 : 0), 0);
    if (mentions > topMentions) {
      topMentions = mentions;
      topName = name;
    }
  }

  res.json({ topic: topMentions >= 2 ? topName : null });
});

export default router;
