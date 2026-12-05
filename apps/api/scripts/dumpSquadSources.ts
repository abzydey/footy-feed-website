import fs from "fs";
// Dumps what scripts/research/build_squads.py needs: the 2028 roster article,
// the free agency list, the signings tracker and Player positions.
//   npx tsx scripts/dumpSquadSources.ts <out.json>
import { prisma } from "../src/lib/prisma";
(async () => {
  const teams = await prisma.team.findMany({ select: { id: true, slug: true, name: true, shortName: true } });
  const slug = Object.fromEntries(teams.map((t: any) => [t.id, t.slug]));
  const art = await prisma.event.findFirst({ where: { headline: { startsWith: "Every NRL club's 2028 roster" }, articleBody: { not: null } }, select: { articleBody: true } });
  const fa = await prisma.freeAgent.findMany({ where: { season: 2028 } });
  const tr = await prisma.transfer.findMany({ orderBy: { announcedAt: "asc" } });
  const pl = await prisma.player.findMany({ select: { name: true, teamId: true, position: true } });
  fs.writeFileSync(process.argv[2], JSON.stringify({
    teams,
    article: art?.articleBody,
    fa: fa.map((f: any) => ({ player: f.player, aliases: f.aliases, team: slug[f.teamId], position: f.position, reportedTo: f.reportedTo })),
    tr: tr.map((t: any) => ({ player: t.player, kind: t.kind, from: slug[t.fromTeamId] ?? t.fromLabel, to: slug[t.toTeamId] ?? t.toLabel, toNrl: !!t.toTeamId, until: t.contractUntil, reported: t.reported, at: t.announcedAt })),
    players: pl.map((p: any) => ({ name: p.name, team: slug[p.teamId], position: p.position })),
  }, null, 1));
  console.log("ok", fa.length, tr.length, pl.length, !!art);
})().catch((e) => { console.error("FAILED", e.message); process.exit(1); });
