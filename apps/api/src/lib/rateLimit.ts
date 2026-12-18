// Per-IP rate limit on the public API (owner, 18 Dec 2026: make Full Set
// harder to copy). Normal use is a handful of requests a minute per phone
// (a page load is 5–15 calls, live scores poll every 20 seconds), so the
// limit only bites a script pulling the whole site over and over. It is
// generous because many fans can share one address (a phone carrier, or
// stadium Wi-Fi on game day).
//
// Not limited: /api/admin (Claude's database bridge and the admin tools)
// and the website's own server, which fetches page titles for link previews
// and marks its requests with x-fullset-edge.
//
// In memory, per API process: there is one Railway instance, and a restart
// simply clears the counts.
import type { Request, Response, NextFunction } from "express";

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 600;

const hits = new Map<string, { count: number; resetAt: number }>();
let lastLogged = 0;

// Railway's edge puts the caller's address in X-Real-IP; a caller can send
// their own X-Forwarded-For, so that isn't trusted.
// Without it every caller would look like the same proxy and share one
// limit, so the limit is skipped rather than risk blocking real fans.
let warnedNoIp = false;
function clientIp(req: Request): string | null {
  const real = req.headers["x-real-ip"];
  if (typeof real === "string" && real) return real;
  if (!warnedNoIp) {
    warnedNoIp = true;
    console.warn("[rateLimit] no X-Real-IP header on requests; rate limit not applied");
  }
  return null;
}

// Drop expired entries now and then so the map doesn't grow forever.
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of hits) if (entry.resetAt <= now) hits.delete(ip);
}, 5 * WINDOW_MS).unref();

export function publicApiRateLimit(req: Request, res: Response, next: NextFunction) {
  if (req.method === "OPTIONS" || req.path.startsWith("/admin") || req.headers["x-fullset-edge"]) return next();

  const ip = clientIp(req);
  if (!ip) return next();
  const now = Date.now();
  let entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
    hits.set(ip, entry);
  }
  entry.count += 1;

  res.setHeader("RateLimit-Limit", String(MAX_PER_WINDOW));
  res.setHeader("RateLimit-Remaining", String(Math.max(0, MAX_PER_WINDOW - entry.count)));
  if (entry.count <= MAX_PER_WINDOW) return next();

  if (now - lastLogged > 10_000) {
    lastLogged = now;
    console.warn(`[rateLimit] ${ip} over ${MAX_PER_WINDOW} requests a minute (${req.method} ${req.originalUrl})`);
  }
  res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
  res.status(429).json({ error: "Too many requests. Please slow down." });
}
