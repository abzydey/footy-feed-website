import { Router } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma";

const router = Router();

const schema = z.object({
  gameId: z.string().min(1).max(64),
  fcmToken: z.string().min(1).max(4096),
  activityToken: z.string().regex(/^[0-9a-f]{32,512}$/i),
});

// POST /api/live-activities: a fan put this game on their iPhone's Lock
// Screen; keep its address so lib/liveActivities.ts can send it each score.
router.post("/", async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { gameId, fcmToken, activityToken } = parsed.data;
  const game = await prisma.game.findUnique({ where: { id: gameId }, select: { status: true } });
  if (!game) return res.status(404).json({ error: "Game not found" });
  if (game.status === "FULL_TIME") return res.status(400).json({ error: "That game has finished" });
  await prisma.liveActivity.upsert({ where: { activityToken }, create: { gameId, fcmToken, activityToken }, update: { gameId, fcmToken } });
  // iPhones take a card down after 12 hours at most, so older rows are dead.
  await prisma.liveActivity.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 12 * 60 * 60 * 1000) } } });
  res.status(204).end();
});

export default router;
