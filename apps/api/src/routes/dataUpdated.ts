import { Router } from "express";

import { prisma } from "../lib/prisma";

// GET /api/updated — when the signings tracker, free agency list and squads
// last changed, for the "Last updated" line on those pages.
const router = Router();

router.get("/", async (_req, res) => {
  const [transfer, freeAgent, squad] = await Promise.all([
    prisma.transfer.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    prisma.freeAgent.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    prisma.squadSeason.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
  ]);
  const latest = (...d: (Date | undefined)[]) => {
    const ms = d.filter(Boolean).map((x) => new Date(x as Date).getTime());
    return ms.length ? new Date(Math.max(...ms)).toISOString() : null;
  };
  res.set("Cache-Control", "public, max-age=60");
  res.json({
    transfers: latest(transfer?.updatedAt),
    // A signing crosses players off the free agency list, so it counts too.
    freeAgents: latest(freeAgent?.updatedAt, transfer?.updatedAt),
    squads: latest(squad?.updatedAt),
  });
});

export default router;
