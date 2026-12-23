// Loads docs/research/squads-seed.json (built by scripts/research/build_squads.py)
// into SquadPlayer/SquadSeason, replacing what's there. Safe to re-run.
//   npx tsx scripts/loadSquads.ts [path/to/squads-seed.json]
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

import { prisma } from "../src/lib/prisma";

type SeedSeason = { season: number; team: string; list?: "TOP_30" | "DEVELOPMENT" | null; salary?: number; reported?: boolean; note?: string };
type SeedPlayer = { name: string; slug: string; aliases: string[]; position: string | null; otherPositions?: string[]; note?: string; seasons: SeedSeason[] };

async function main() {
  const file = process.argv[2] ?? path.join(__dirname, "../../../docs/research/squads-seed.json");
  const seed: SeedPlayer[] = JSON.parse(fs.readFileSync(file, "utf8"));
  const teams = await prisma.team.findMany({ select: { id: true, slug: true } });
  const teamId = Object.fromEntries(teams.map((t) => [t.slug, t.id]));

  const players = seed.map((p) => ({ id: randomUUID(), name: p.name, slug: p.slug, aliases: p.aliases, position: p.position, otherPositions: p.otherPositions ?? [], note: p.note ?? null }));
  const seasons = seed.flatMap((p, i) =>
    p.seasons.map((s) => {
      if (!teamId[s.team]) throw new Error(`Unknown team ${s.team} for ${p.name}`);
      return { id: randomUUID(), playerId: players[i].id, season: s.season, teamId: teamId[s.team], list: s.list ?? null, salary: s.salary ?? null, reported: !!s.reported, note: s.note ?? null };
    })
  );

  await prisma.squadSeason.deleteMany({ where: { season: { gte: 0 } } });
  await prisma.squadPlayer.deleteMany({ where: { slug: { not: "" } } });
  for (let i = 0; i < players.length; i += 200) await prisma.squadPlayer.createMany({ data: players.slice(i, i + 200) });
  for (let i = 0; i < seasons.length; i += 500) await prisma.squadSeason.createMany({ data: seasons.slice(i, i + 500) });
  console.log(`Loaded ${players.length} players, ${seasons.length} seasons`);
}

main()
  .catch((err) => {
    console.error(err.message ?? err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
