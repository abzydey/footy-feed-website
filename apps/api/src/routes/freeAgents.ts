import { Router } from "express";

import { playerSlugLookup } from "../lib/playerSlugs";
import { prisma } from "../lib/prisma";

const router = Router();

const TEAM_SELECT = { id: true, name: true, shortName: true, slug: true, primaryColor: true } as const;

// The season the current free agency is for: players off contract at the
// end of 2027 can talk to rivals from 1 November 2026 and play for a new
// club in 2028.
export const FREE_AGENCY_SEASON = 2028;

// Names as the signings tracker might write them: no case, accents,
// apostrophes or hyphens ("Papali'i" = "Papalii", "Addo-Carr" = "Addo Carr").
const nameKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’‘`.]/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim();

// GET /api/free-agents — every player on the free agency list for the
// season, each with where he's ended up. A player is off the market once
// the signings tracker has him re-signed, signed elsewhere or retired since
// the September before the deadline (older moves are earlier deals). A deal
// that ends before the season (Paulo re-signing "until 2027") is why he is
// on the list, not a way off it.
router.get("/", async (req, res) => {
  const season = Number(req.query.season) || FREE_AGENCY_SEASON;
  res.json({ season, players: await loadFreeAgents(season) });
});

// The free agency list with each player's outcome (shared with the club
// summary in routes/players.ts).
export async function loadFreeAgents(season: number = FREE_AGENCY_SEASON) {
  const since = new Date(Date.UTC(season - 2, 8, 1));

  const [agents, moves, teams] = await Promise.all([
    prisma.freeAgent.findMany({ where: { season }, include: { team: { select: TEAM_SELECT } }, orderBy: { player: "asc" } }),
    prisma.transfer.findMany({
      where: {
        announcedAt: { gte: since },
        kind: { in: ["RE_SIGNED", "SIGNED", "RETIRED"] },
        OR: [{ contractUntil: null }, { contractUntil: { gte: season } }],
        // A deal that starts after this season leaves him on this market.
        AND: [{ OR: [{ fromSeason: null }, { fromSeason: { lte: season } }] }],
      },
      orderBy: { announcedAt: "desc" },
      include: {
        toTeam: { select: TEAM_SELECT },
        event: { select: { id: true, headline: true, sourceUrl: true, slug: true, isOriginalArticle: true } },
      },
    }),
    prisma.team.findMany({ select: TEAM_SELECT }),
  ]);

  const latestMove = new Map<string, (typeof moves)[number]>();
  for (const m of moves) {
    const key = nameKey(m.player);
    if (!latestMove.has(key)) latestMove.set(key, m); // newest first
  }
  const teamBySlug = new Map(teams.map((t) => [t.slug, t]));
  const slugOf = await playerSlugLookup();

  return agents.map((a) => {
    const found = [a.player, ...a.aliases].map((n) => latestMove.get(nameKey(n))).find(Boolean) ?? null;
    // A move only reported by the media (not yet announced by the club)
    // leaves him on the market, shown as reported; so does reportedTo,
    // for reports that aren't in the signings tracker.
    const move = found && !found.reported ? found : null;
    const reportedTeam = found?.reported ? found.toTeam : a.reportedTo ? teamBySlug.get(a.reportedTo) ?? null : null;
    const reported =
      !move && reportedTeam
        ? {
            kind: (found?.reported ? found.kind : reportedTeam.id === a.team?.id ? "RE_SIGNED" : "SIGNED") as "RE_SIGNED" | "SIGNED" | "RETIRED",
            team: reportedTeam,
            story: found?.reported ? found.event : null,
            coolingOff: found?.reported ? found.coolingOff : false,
          }
        : null;
    return {
      id: a.id,
      player: a.player,
      playerSlug: slugOf(a.player, ...a.aliases),
      position: a.position,
      tier: a.tier,
      team: a.team,
      linked: a.linked.map((s) => teamBySlug.get(s)).filter(Boolean),
      freeAgentNow: a.freeAgentNow,
      note: a.note,
      status: move ? move.kind : "AVAILABLE",
      newTeam: move?.toTeam ?? null,
      newTeamLabel: move?.toLabel ?? null,
      until: move?.contractUntil ?? null,
      decidedAt: move?.announcedAt ?? null,
      story: move?.event ?? null,
      reported,
    };
  });
}

export default router;
