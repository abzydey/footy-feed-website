import { Router } from "express";

import { prisma } from "../lib/prisma";

const router = Router();

// NRL.com lists a game with no announced time at midnight Sydney (same rule
// as the website's kickoffTimeTbc).
const timeTbc = (d: Date) =>
  new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d) === "00:00";

// GET /api/widget/:slug — what the iPhone Home Screen widget shows for one
// club: its next (or current) game and its newest story. Small on purpose,
// and additive only: widgets on old app versions keep reading it.
router.get("/:slug", async (req, res) => {
  const team = await prisma.team.findUnique({ where: { slug: req.params.slug }, select: { id: true, shortName: true, slug: true } });
  if (!team) return res.status(404).json({ error: "Team not found" });

  const mine = { OR: [{ homeTeamId: team.id }, { awayTeamId: team.id }] };
  const [game, story] = await Promise.all([
    prisma.game.findFirst({
      where: { ...mine, status: { not: "FULL_TIME" }, kickoffAt: { gt: new Date(Date.now() - 3 * 60 * 60 * 1000) } },
      orderBy: { kickoffAt: "asc" },
      include: { homeTeam: { select: { shortName: true, slug: true } }, awayTeam: { select: { shortName: true, slug: true } } },
    }),
    prisma.event.findFirst({
      where: { teamId: team.id, type: { in: ["GENERAL_NEWS", "TRANSFER"] } },
      orderBy: { createdAt: "desc" },
      select: { headline: true },
    }),
  ]);
  const home = game?.homeTeam.slug === team.slug;
  res.set("Cache-Control", "public, max-age=300");
  res.json({
    club: team.shortName,
    next: game && {
      opponent: (home ? game.awayTeam : game.homeTeam).shortName,
      home,
      round: game.round,
      kickoffAt: game.kickoffAt.toISOString().replace(/\.\d+Z$/, "Z"),
      timeTbc: timeTbc(game.kickoffAt),
      venue: game.venue,
    },
    headline: story?.headline ?? null,
  });
});

export default router;
