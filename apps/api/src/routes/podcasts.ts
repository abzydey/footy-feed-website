import { Router } from "express";

import { prisma } from "../lib/prisma";

const router = Router();

// GET /api/podcasts — list the (1-2, for v1) tracked podcasts.
router.get("/", async (_req, res) => {
  const podcasts = await prisma.podcast.findMany({ orderBy: { name: "asc" } });
  res.json(podcasts);
});

// GET /api/podcasts/episodes — all episodes across every show, newest first.
// Powers the Podcasts browse page (a directory of watchable/listenable
// episodes) — a separate feature from podcast search, which reads
// TranscriptSegments instead of this.
// ?limit= and ?exclude=<podcast slug> let Home ask for just the latest one
// instead of downloading every episode.
router.get("/episodes", async (req, res) => {
  const limit = Math.min(Math.max(parseInt(String(req.query.limit ?? ""), 10) || 0, 0), 200);
  const exclude = typeof req.query.exclude === "string" ? req.query.exclude : undefined;
  const episodes = await prisma.episode.findMany({
    ...(exclude && { where: { podcast: { slug: { not: exclude } } } }),
    ...(limit && { take: limit }),
    orderBy: { publishedAt: { sort: "desc", nulls: "last" } },
    include: { podcast: { select: { name: true, slug: true } } },
  });
  res.json(episodes);
});

// GET /api/podcasts/:slug/episodes — episode list with transcript status,
// mainly for the admin panel to see what's been transcribed.
router.get("/:slug/episodes", async (req, res) => {
  const podcast = await prisma.podcast.findUnique({ where: { slug: req.params.slug } });
  if (!podcast) return res.status(404).json({ error: "Podcast not found" });

  const episodes = await prisma.episode.findMany({
    where: { podcastId: podcast.id },
    orderBy: { publishedAt: "desc" },
  });
  res.json({ podcast, episodes });
});

export default router;
