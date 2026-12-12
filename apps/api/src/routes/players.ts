import { Router } from "express";

import { allPlayerSlugs } from "../lib/playerSlugs";
import { prisma } from "../lib/prisma";

// Player search, player pages and club squads, from SquadPlayer/SquadSeason
// (see schema.prisma) plus the free agency list, the signings tracker and our
// own stories.
const router = Router();

const TEAM_SELECT = { id: true, name: true, shortName: true, slug: true, primaryColor: true } as const;

// The season squads open on: the next one to be played.
export const DEFAULT_SQUAD_SEASON = 2027;

type SeasonRow = { season: number; teamId: string };

// Last season of the unbroken run at `teamId` that includes `season`.
function contractUntil(seasons: SeasonRow[], teamId: string, season: number): number {
  const at = new Set(seasons.filter((s) => s.teamId === teamId).map((s) => s.season));
  let y = season;
  while (at.has(y + 1)) y++;
  return y;
}

// GET /api/players/search?q=grant — up to 20 players by name or alias.
router.get("/search", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (q.length < 2) return res.json([]);
  const players = await prisma.squadPlayer.findMany({
    where: { OR: [{ name: { contains: q, mode: "insensitive" } }, { aliases: { has: q } }] },
    take: 20,
    orderBy: { name: "asc" },
    include: {
      seasons: { orderBy: { season: "asc" }, include: { team: { select: TEAM_SELECT } } },
    },
  });
  res.json(
    players.map((p) => {
      const now = p.seasons.find((s) => s.season >= DEFAULT_SQUAD_SEASON) ?? p.seasons[p.seasons.length - 1];
      // Where he goes next, if he's signed somewhere else for a later season
      // (Best: Knights to 2027, then "Eels from 2028").
      const next = now ? p.seasons.find((s) => s.season > now.season && s.teamId !== now.teamId) : undefined;
      return {
        name: p.name,
        slug: p.slug,
        position: p.position,
        team: now?.team ?? null,
        contractUntil: now ? contractUntil(p.seasons, now.teamId, now.season) : null,
        next: next ? { team: next.team, from: next.season, reported: next.reported } : null,
      };
    })
  );
});

// GET /api/players/slugs — { nameKey: slug } for every player with a page
// (names and aliases), so the web app can link names in team lists.
router.get("/slugs", async (_req, res) => {
  res.set("Cache-Control", "public, max-age=600");
  res.json(await allPlayerSlugs());
});

// GET /api/players/:slug — everything we know about one player.
router.get("/:slug", async (req, res) => {
  const player = await prisma.squadPlayer.findUnique({
    where: { slug: req.params.slug },
    include: { seasons: { orderBy: { season: "asc" }, include: { team: { select: TEAM_SELECT } } } },
  });
  if (!player) return res.status(404).json({ error: "Player not found" });

  const names = [player.name, ...player.aliases];
  const [freeAgent, transfers, stories] = await Promise.all([
    prisma.freeAgent.findFirst({
      where: { OR: [{ player: { in: names } }, { aliases: { hasSome: names } }] },
      include: { team: { select: TEAM_SELECT } },
    }),
    prisma.transfer.findMany({
      where: { player: { in: names } },
      orderBy: { announcedAt: "desc" },
      include: {
        fromTeam: { select: TEAM_SELECT },
        toTeam: { select: TEAM_SELECT },
        event: { select: { id: true, headline: true, sourceUrl: true, slug: true, isOriginalArticle: true } },
      },
    }),
    prisma.event.findMany({
      where: {
        type: { in: ["GENERAL_NEWS", "TRANSFER", "NEWS"] },
        OR: names.map((n) => ({ headline: { contains: n, mode: "insensitive" as const } })),
      },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, headline: true, createdAt: true, sourceName: true, sourceUrl: true, slug: true, isOriginalArticle: true, type: true },
    }),
  ]);

  const seen = new Set<string>();
  const uniqueStories = stories.filter((s) => (seen.has(s.headline) ? false : (seen.add(s.headline), true))).slice(0, 10);

  let linked: { name: string; shortName: string; slug: string; primaryColor: string | null }[] = [];
  if (freeAgent?.linked.length) {
    linked = await prisma.team.findMany({ where: { slug: { in: freeAgent.linked } }, select: TEAM_SELECT });
    linked.sort((a, b) => freeAgent.linked.indexOf(a.slug) - freeAgent.linked.indexOf(b.slug));
  }

  res.json({
    name: player.name,
    slug: player.slug,
    position: player.position,
    note: player.note,
    seasons: player.seasons.map((s) => ({
      season: s.season,
      team: s.team,
      list: s.list,
      salary: s.salary,
      reported: s.reported,
      note: s.note,
    })),
    freeAgent: freeAgent
      ? { season: freeAgent.season, team: freeAgent.team, tier: freeAgent.tier, linked, freeAgentNow: freeAgent.freeAgentNow, note: freeAgent.note }
      : null,
    transfers,
    stories: uniqueStories,
  });
});

// GET /api/squads/:teamSlug?season=2027 — a club's squad for a season.
export const squadsRouter = Router();
squadsRouter.get("/:teamSlug", async (req, res) => {
  const team = await prisma.team.findUnique({ where: { slug: req.params.teamSlug }, select: TEAM_SELECT });
  if (!team) return res.status(404).json({ error: "Team not found" });
  const seasons = await prisma.squadSeason.groupBy({ by: ["season"], where: { teamId: team.id }, orderBy: { season: "asc" } });
  const available = seasons.map((s) => s.season);
  // A club with no squad yet for the default season (the Chiefs before 2028)
  // opens on its first one.
  const season =
    Number(req.query.season) ||
    (available.includes(DEFAULT_SQUAD_SEASON) ? DEFAULT_SQUAD_SEASON : available.find((s) => s > DEFAULT_SQUAD_SEASON) ?? DEFAULT_SQUAD_SEASON);

  const rows = await prisma.squadSeason.findMany({
    where: { teamId: team.id, season },
    include: {
      player: { include: { seasons: { orderBy: { season: "asc" }, include: { team: { select: TEAM_SELECT } } } } },
    },
  });
  const players = rows
    .map((r) => {
      const until = contractUntil(r.player.seasons, team.id, season);
      const next = r.player.seasons.find((s) => s.season === until + 1);
      return {
        name: r.player.name,
        slug: r.player.slug,
        position: r.player.position,
        list: r.list,
        salary: r.salary,
        reported: r.reported,
        note: r.note,
        contractUntil: until,
        // Already signed elsewhere once this deal ends.
        nextClub: next ? { team: next.team, from: next.season, reported: next.reported } : null,
      };
    })
    .sort((a, b) => a.name.split(" ").slice(-1)[0].localeCompare(b.name.split(" ").slice(-1)[0]) || a.name.localeCompare(b.name));

  res.json({ team, season, seasons: available, players });
});

export default router;

// GET /api/squads/:teamSlug/grid — the club's contract grid: everyone with a
// season at the club from DEFAULT_SQUAD_SEASON on (current squad and players
// joining later), each with all his seasons (including at other clubs).
squadsRouter.get("/:teamSlug/grid", async (req, res) => {
  const team = await prisma.team.findUnique({ where: { slug: req.params.teamSlug }, select: TEAM_SELECT });
  if (!team) return res.status(404).json({ error: "Team not found" });
  const players = await prisma.squadPlayer.findMany({
    where: { seasons: { some: { teamId: team.id, season: { gte: DEFAULT_SQUAD_SEASON } } } },
    include: { seasons: { where: { season: { gte: DEFAULT_SQUAD_SEASON } }, orderBy: { season: "asc" }, include: { team: { select: TEAM_SELECT } } } },
  });
  res.json({
    team,
    firstSeason: DEFAULT_SQUAD_SEASON,
    players: players.map((p) => ({
      name: p.name,
      slug: p.slug,
      position: p.position,
      seasons: p.seasons.map((s) => ({ season: s.season, team: s.team, list: s.list, salary: s.salary, reported: s.reported, note: s.note })),
    })),
  });
});
