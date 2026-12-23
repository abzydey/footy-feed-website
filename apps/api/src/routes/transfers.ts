import { Router } from "express";

import { playerSlugLookup } from "../lib/playerSlugs";
import { prisma } from "../lib/prisma";
import { POSTER_KINDS } from "../lib/signings";

const router = Router();

const TEAM_SELECT = { id: true, name: true, shortName: true, slug: true, primaryColor: true } as const;

// GET /api/transfers — the signings tracker's moves, newest first.
// ?team=<slug> narrows to moves involving that club (in, out or re-signed);
// ?limit=<n> caps the list (Home's preview card asks for a handful).
router.get("/", async (req, res) => {
  const slug = typeof req.query.team === "string" ? req.query.team : undefined;
  const limit = Math.min(Math.max(Number(req.query.limit) || 200, 1), 500);

  let teamId: string | undefined;
  if (slug) {
    const team = await prisma.team.findUnique({ where: { slug }, select: { id: true } });
    if (!team) return res.status(404).json({ error: "Team not found" });
    teamId = team.id;
  }

  const transfers = await prisma.transfer.findMany({
    where: teamId ? { OR: [{ toTeamId: teamId }, { fromTeamId: teamId }] } : undefined,
    orderBy: { announcedAt: "desc" },
    take: limit,
    include: {
      fromTeam: { select: TEAM_SELECT },
      toTeam: { select: TEAM_SELECT },
      event: { select: { id: true, headline: true, sourceUrl: true, sourceName: true, slug: true, isOriginalArticle: true } },
    },
  });

  const slugOf = await playerSlugLookup();
  res.json(transfers.map((t) => ({ ...t, playerSlug: slugOf(t.player) })));
});

// GET /api/transfers/:id — one confirmed deal, for its poster. `seasons` are
// the seasons he's contracted at that club, from the squads.
router.get("/:id", async (req, res) => {
  const t = await prisma.transfer.findUnique({
    where: { id: req.params.id },
    include: {
      fromTeam: { select: TEAM_SELECT },
      toTeam: { select: TEAM_SELECT },
      event: { select: { id: true, headline: true, sourceUrl: true, sourceName: true, slug: true, isOriginalArticle: true } },
    },
  });
  if (!t || t.reported || !t.toTeam || !(POSTER_KINDS as readonly string[]).includes(t.kind)) return res.status(404).json({ error: "Signing not found" });

  const playerSlug = (await playerSlugLookup())(t.player);
  const player = playerSlug
    ? await prisma.squadPlayer.findUnique({
        where: { slug: playerSlug },
        select: { name: true, position: true, seasons: { where: { teamId: t.toTeam.id, reported: false }, orderBy: { season: "asc" }, select: { season: true } } },
      })
    : null;
  // Only up to the end of this deal: a later one has its own poster.
  const seasons = (player?.seasons ?? []).map((s) => s.season).filter((y) => t.contractUntil != null && y <= t.contractUntil);
  res.json({ ...t, playerSlug, position: player?.position ?? null, seasons: seasons[seasons.length - 1] === t.contractUntil ? seasons : [] });
});

export default router;
