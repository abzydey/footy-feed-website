import { Router } from "express";

// GET /api/app-version — the version on the App Store right now, read from
// Apple, so an older copy of the app can offer the update (the app can't ask
// Apple itself: no CORS). Kept for an hour; null when Apple doesn't answer.
const LOOKUP = "https://itunes.apple.com/lookup?id=6813437087&country=au";
const KEEP_MS = 60 * 60_000;
const router = Router();
let ios: string | null = null;
let checkedAt = 0;

router.get("/", async (_req, res) => {
  if (Date.now() - checkedAt > KEEP_MS) {
    checkedAt = Date.now();
    try {
      const r = await fetch(LOOKUP, { signal: AbortSignal.timeout(5000) });
      const v = ((await r.json()) as { results?: { version?: string }[] }).results?.[0]?.version;
      if (v && /^\d+(\.\d+)*$/.test(v)) ios = v;
    } catch {
      // Keep the last known version.
    }
  }
  res.set("Cache-Control", "public, max-age=600");
  res.json({ ios });
});

export default router;
