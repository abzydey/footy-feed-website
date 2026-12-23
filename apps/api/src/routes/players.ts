import { Router } from "express";

import { allPlayerSlugs } from "../lib/playerSlugs";
import { loadFreeAgents } from "./freeAgents";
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

// GET /api/players/list — everyone with a contract, just enough to pick a
// team from (/best-19): his club next season and the one after.
router.get("/list", async (_req, res) => {
  const rows = await prisma.squadSeason.findMany({
    where: { season: { in: [DEFAULT_SQUAD_SEASON, DEFAULT_SQUAD_SEASON + 1] } },
    select: { season: true, player: { select: { name: true, slug: true, position: true, otherPositions: true } }, team: { select: { slug: true } } },
  });
  const players = new Map<string, { name: string; slug: string; position: string | null; otherPositions: string[]; club: string | null; nextClub: string | null }>();
  for (const r of rows) {
    const p = players.get(r.player.slug) ?? { ...r.player, club: null, nextClub: null };
    if (r.season === DEFAULT_SQUAD_SEASON) p.club = r.team.slug;
    else p.nextClub = r.team.slug;
    players.set(p.slug, p);
  }
  res.set("Cache-Control", "public, max-age=600");
  res.json({ season: DEFAULT_SQUAD_SEASON, players: [...players.values()].sort((a, b) => a.name.localeCompare(b.name)) });
});

// GET /api/players/:slug — everything we know about one player.
router.get("/:slug", async (req, res) => {
  const player = await prisma.squadPlayer.findUnique({
    where: { slug: req.params.slug },
    include: { seasons: { orderBy: { season: "asc" }, include: { team: { select: TEAM_SELECT } } } },
  });
  if (!player) return res.status(404).json({ error: "Player not found" });

  const names = [player.name, ...player.aliases];
  const [freeAgent, transfers, stories, lists] = await Promise.all([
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
    prisma.event.findMany({
      where: { type: "LINEUP_CHANGE", gameId: { not: null }, OR: names.map((n) => ({ body: { contains: `. ${n}` } })) },
      orderBy: { game: { kickoffAt: "desc" } },
      take: 6,
      select: { body: true, game: { select: { round: true, kickoffAt: true } }, team: { select: TEAM_SELECT } },
    }),
  ]);

  // The number he was last named in, from our own team lists: a fact about
  // one game, so it's shown with that game.
  let jersey: { number: number; round: string; season: number; team: (typeof lists)[number]["team"] } | null = null;
  for (const l of lists) {
    const hit = names.map((n) => l.body.match(new RegExp(`(?:^|\\D)(\\d{1,2})\\. ${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=,|\\.|$)`))).find(Boolean);
    if (hit && l.game) {
      jersey = { number: Number(hit[1]), round: l.game.round, season: l.game.kickoffAt.getFullYear(), team: l.team };
      break;
    }
  }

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
    jersey,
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

const TIER_ORDER = ["MARQUEE", "STAR", "ESTABLISHED", "VALUE", "RISING"];

// GET /api/squads/:teamSlug/summary — "where they stand": the club's top 30
// for the coming season, who's signed for the one after, its moves, and its
// players on the free agency market. Squad counts are confirmed deals only;
// reported ones are counted apart.
squadsRouter.get("/:teamSlug/summary", async (req, res) => {
  const team = await prisma.team.findUnique({ where: { slug: req.params.teamSlug }, select: TEAM_SELECT });
  if (!team) return res.status(404).json({ error: "Team not found" });
  const season = DEFAULT_SQUAD_SEASON;
  const next = season + 1;

  const [rows, nextRows, moves, agents, lastSquad] = await Promise.all([
    prisma.squadSeason.findMany({
      where: { teamId: team.id, season },
      select: { list: true, reported: true, player: { select: { seasons: { select: { season: true } } } } },
    }),
    prisma.squadSeason.findMany({ where: { teamId: team.id, season: next }, select: { list: true, reported: true } }),
    prisma.transfer.findMany({
      where: { OR: [{ toTeamId: team.id }, { fromTeamId: team.id }] },
      select: { player: true, kind: true, toTeamId: true, fromTeamId: true, reported: true, updatedAt: true },
    }),
    loadFreeAgents(),
    prisma.squadSeason.findFirst({ where: { teamId: team.id }, orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
  ]);

  const confirmed = rows.filter((r) => !r.reported);
  const top30 = confirmed.filter((r) => r.list === "TOP_30").length;
  const own = agents
    .filter((a) => a.team?.id === team.id)
    .sort((a, b) => (a.tier ? TIER_ORDER.indexOf(a.tier) : 9) - (b.tier ? TIER_ORDER.indexOf(b.tier) : 9) || a.player.localeCompare(b.player));
  const available = own.filter((a) => a.status === "AVAILABLE");
  // Still on next season's market but already signed elsewhere for later
  // (Mariner: Chiefs from 2029) isn't a name for the "on the market" line.
  const signedLater = new Set(
    (
      await prisma.squadSeason.findMany({
        where: { season: { gt: next }, teamId: { not: team.id }, player: { slug: { in: available.map((a) => a.playerSlug).filter(Boolean) as string[] } } },
        select: { player: { select: { slug: true } } },
      })
    ).map((r) => r.player.slug)
  );
  // Confirmed ins and outs for one season (the Chiefs' first is `next`). The
  // squads say when a move takes effect: a deal from 2028 isn't in or out in 2027.
  const movesSeason = rows.length ? season : next;
  const done = moves.filter((m) => !m.reported);
  const there = new Set(
    (
      await prisma.squadPlayer.findMany({
        where: { seasons: { some: { season: movesSeason, teamId: team.id, reported: false } } },
        select: { name: true, aliases: true },
      })
    ).flatMap((p) => [p.name, ...p.aliases].map((n) => n.toLowerCase()))
  );
  const count = (list: typeof done, here: boolean) =>
    new Set(list.map((m) => m.player.toLowerCase()).filter((n) => there.has(n) === here)).size;
  const seasonMoves = {
    season: movesSeason,
    ins: count(done.filter((m) => m.kind === "SIGNED" && m.toTeamId === team.id), true),
    outs: count(done.filter((m) => ["SIGNED", "RELEASED", "RETIRED"].includes(m.kind) && m.fromTeamId === team.id), false),
  };
  const times = [lastSquad?.updatedAt, ...moves.map((m) => m.updatedAt), ...own.map((a) => a.decidedAt)].filter(Boolean) as Date[];

  res.json({
    team,
    season,
    squad: {
      top30,
      open: Math.max(30 - top30, 0),
      development: confirmed.filter((r) => r.list === "DEVELOPMENT").length,
      unknownList: confirmed.filter((r) => r.list == null).length,
      offContract: rows.filter((r) => !r.player.seasons.some((s) => s.season === next)).length,
    },
    nextSeason: {
      season: next,
      signed: nextRows.filter((r) => !r.reported && r.list !== "DEVELOPMENT").length,
      reported: nextRows.filter((r) => r.reported).length,
    },
    seasonMoves,
    // Same groups as the Off-season moves card below it on the club page
    // (components/TeamMovesCard.tsx), reported deals included and counted.
    moves: {
      gains: moves.filter((m) => (m.kind === "SIGNED" || m.kind === "UPGRADED") && m.toTeamId === team.id).length,
      losses: moves.filter((m) => m.kind !== "RE_SIGNED" && m.kind !== "UPGRADED" && m.fromTeamId === team.id).length,
      reSigned: moves.filter((m) => m.kind === "RE_SIGNED" && m.toTeamId === team.id).length,
      reported: moves.filter((m) => m.reported).length,
    },
    freeAgents: {
      total: own.length,
      available: available.length,
      top: available.filter((a) => !a.playerSlug || !signedLater.has(a.playerSlug)).slice(0, 3).map((a) => ({ player: a.player, playerSlug: a.playerSlug, reported: !!a.reported })),
    },
    updatedAt: times.length ? new Date(Math.max(...times.map((d) => new Date(d).getTime()))).toISOString() : null,
  });
});
