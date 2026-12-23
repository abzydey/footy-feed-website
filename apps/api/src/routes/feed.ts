import { Router } from "express";

import { canonicalPathFor } from "../lib/canonical";
import { getHomeLead } from "../lib/homeLead";
import { prisma } from "../lib/prisma";
import { signingForStory } from "../lib/signings";

const router = Router();

// GET /api/feed — data source for both Home's small preview and FeedPage's
// full Top/My Teams/Signing News browsing (see HomePage.tsx/FeedPage.tsx):
// GENERAL_NEWS + TRANSFER events, newest first. TRANSFER is included
// alongside GENERAL_NEWS (not INJURY/LINEUP_CHANGE/NEWS, which stay
// team-page-only) specifically so signings are "Top" feed material and have
// real content for the Signing News page to show — a signing is
// league-interest news even though it's tagged to one club. SOCIAL_POST
// events have their own dedicated destination (see routes/social.ts) rather
// than being interleaved here. A reader of the single Event table alongside
// team pages, game pages, the Social section, and the alert pipeline (see
// schema.prisma design notes).
//
// ?limit= (default 40, matching the old hardcoded value — right-sized for
// Home's small preview) lets FeedPage ask for a much bigger window instead.
// Without this, a real signing quietly vanishes from the dedicated Signing
// News page once ~40 newer GENERAL_NEWS/TRANSFER stories accumulate after
// it — the story never stops existing, it just ages out of a limit that was
// only ever meant to cap a homepage teaser, not bound what "browse all
// signings" can see.
//
// Deliberately NOT deduped here (a signing's TRANSFER row and its matching
// GENERAL_NEWS copy, or a story tagged to multiple clubs, both come through
// as separate rows) — lib/feed.ts's dedupeStories() does that client-side
// instead, and it has to: FeedPage's "Signing News" view filters this raw
// list down to type === "TRANSFER" *before* deduping, so an
// already-deduped-by-the-API list would be missing exactly the rows that
// view needs whenever a signing's GENERAL_NEWS copy happened to survive the
// dedup instead of its TRANSFER row (this was tried and broke Signing News
// entirely — see commit history).
router.get("/", async (req, res) => {
  const requestedLimit = Number(req.query.limit);
  const limit = Number.isFinite(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, 300) : 40;

  const events = await prisma.event.findMany({
    where: { type: { in: ["GENERAL_NEWS", "TRANSFER"] } },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      team: { select: { id: true, name: true, shortName: true, slug: true, primaryColor: true } },
      player: { select: { id: true, name: true, slug: true } },
      game: {
        select: {
          id: true,
          round: true,
          homeTeam: { select: { shortName: true, slug: true } },
          awayTeam: { select: { shortName: true, slug: true } },
        },
      },
    },
  });

  res.json(events);
});

// GET /api/feed/pinned — the story pinned to the top of Home, or null.
router.get("/pinned", async (_req, res) => {
  const event = await prisma.event.findFirst({
    where: { pinned: true, type: { in: ["GENERAL_NEWS", "TRANSFER"] } },
    orderBy: { createdAt: "asc" },
    include: { team: { select: { id: true, name: true, shortName: true, slug: true } } },
  });
  res.json(event);
});

// GET /api/feed/lead — the story on Home's big poster and when it comes down,
// or null (the usual case). Set with scripts/setLead.ts.
router.get("/lead", async (_req, res) => {
  const lead = await getHomeLead();
  if (!lead) return res.json(null);
  const story = await prisma.event.findUnique({
    where: { id: lead.id },
    include: { team: { select: { id: true, name: true, shortName: true, slug: true, primaryColor: true } } },
  });
  res.json(story && { story, until: lead.until });
});

// GET /api/feed/:id — one news or signings story, for the in-app story page
// a headline opens (Full Set originals have their own /api/articles/:slug).
router.get("/:id", async (req, res) => {
  const event = await prisma.event.findFirst({
    where: { id: req.params.id, type: { in: ["GENERAL_NEWS", "TRANSFER"] } },
    include: {
      team: { select: { id: true, name: true, shortName: true, slug: true, primaryColor: true } },
      player: { select: { id: true, name: true, slug: true } },
      game: {
        select: {
          id: true,
          round: true,
          homeTeam: { select: { shortName: true, slug: true } },
          awayTeam: { select: { shortName: true, slug: true } },
        },
      },
    },
  });
  if (!event) return res.status(404).json({ error: "Story not found" });
  const [canonicalPath, signing] = await Promise.all([canonicalPathFor(event), signingForStory(event)]);
  res.json({ ...event, canonicalPath, signing });
});

export default router;
