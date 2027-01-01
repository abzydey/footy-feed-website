import "./lib/nodePolyfills";
import "dotenv/config";
import compression from "compression";
import cors from "cors";
import express from "express";

// Deployed in Singapore (Railway asia-southeast1) alongside the Neon
// database in AWS ap-southeast-1 (project "fullset-sg") — moved there from
// us-east on 2026-10-01, since nearly every user is in Australia. Keep the
// two in the same region: the API makes several DB queries per request.

import adminAuthRouter from "./routes/adminAuth";
import teamsRouter from "./routes/teams";
import gamesRouter from "./routes/games";
import eventsRouter from "./routes/events";
import followsRouter from "./routes/follows";
import podcastsRouter from "./routes/podcasts";
import searchRouter from "./routes/search";
import widgetRouter from "./routes/widget";
import liveActivitiesRouter from "./routes/liveActivities";
import feedRouter from "./routes/feed";
import socialRouter from "./routes/social";
import adminGamesRouter from "./routes/adminGames";
import adminEpisodesRouter from "./routes/adminEpisodes";
import pageviewsRouter from "./routes/pageviews";
import adminStatsRouter from "./routes/adminStats";
import ladderRouter from "./routes/ladder";
import adminLadderRouter from "./routes/adminLadder";
import judiciaryRouter from "./routes/judiciary";
import adminJudiciaryRouter from "./routes/adminJudiciary";
import adminLateMailRouter from "./routes/adminLateMail";
import adminTrackedShowsRouter from "./routes/adminTrackedShows";
import adminPlayersRouter from "./routes/adminPlayers";
import finalsInjuriesRouter from "./routes/finalsInjuries";
import adminFinalsInjuriesRouter from "./routes/adminFinalsInjuries";
import sitemapRouter from "./routes/sitemap";
import injuriesRouter from "./routes/injuries";
import articlesRouter from "./routes/articles";
import transfersRouter from "./routes/transfers";
import freeAgentsRouter from "./routes/freeAgents";
import appVersionRouter from "./routes/appVersion";
import dataUpdatedRouter from "./routes/dataUpdated";
import playersRouter, { squadsRouter } from "./routes/players";
import worldCupRouter from "./routes/worldCup";
import adminAlertsRouter from "./routes/adminAlerts";
import adminDbBridgeRouter from "./routes/adminDbBridge";
import { publicApiRateLimit } from "./lib/rateLimit";
import { startTwitterPoller } from "./lib/socialPoller";
import { startPodcastDiscoveryPoller } from "./lib/podcastDiscoveryPoller";
import { startLiveScorePolling } from "./lib/liveScorePoller";
import { startEpisodeAutoPolling } from "./lib/episodeAutoPoller";
import { startLateMailPolling } from "./lib/lateMailPoller";
// import { startWorldCupPolling } from "./lib/worldCupPoller"; (off since the 2026 final)

const app = express();

// CORS_ORIGIN, like DATABASE_URL, is read at process start (not baked in at
// build time) — so this only ever reflects whatever is set on the Railway
// service that's actually running. See README's "duplicate Railway project"
// note: a stray second project with a service of the same name exists, and
// is not what fullset.au talks to. Always confirm the project ID before
// changing this value in the Railway dashboard/CLI.
// The native apps are always allowed on top of that: Capacitor serves the
// bundled web build from capacitor://localhost on iOS and
// https://localhost on Android, so every API call from the app comes from
// one of those origins regardless of environment.
const NATIVE_APP_ORIGINS = ["capacitor://localhost", "https://localhost"];
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .concat(NATIVE_APP_ORIGINS);

// maxAge lets browsers reuse a preflight answer instead of asking again
// before every request (Safari caps it at 10 minutes, Chrome at 2 hours) —
// each preflight is a full round trip to the API, which from Australia is
// most of a request's cost. compression gzips JSON (the feed is ~50KB raw).
app.use(cors({ origin: allowedOrigins, maxAge: 86400 }));
// The API is for the Full Set apps and website only: crawlers stay out, except
// search engines. Google runs our pages like a browser and obeys this file, so
// blocking it here left game, club and player pages near-blank and "duplicate"
// in Search Console (31 Dec 2026). The JSON itself is never a search result.
const SEARCH_ENGINES = ["Googlebot", "Google-InspectionTool", "Bingbot", "Applebot", "DuckDuckBot"];
app.get("/robots.txt", (_req, res) => {
  res
    .type("text/plain")
    .send(
      `${SEARCH_ENGINES.map((b) => `User-agent: ${b}\n`).join("")}Allow: /api/\nDisallow: /api/admin\nDisallow: /api/pageviews\n\nUser-agent: *\nDisallow: /\n`
    );
});
app.use("/api", (_req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex");
  next();
});
// Slows down anyone scraping the public API (see lib/rateLimit.ts).
app.use("/api", publicApiRateLimit);
app.use(compression());
// Long articles can pass through the database bridge, so it takes more.
app.use("/api/admin/db-bridge", express.json({ limit: "5mb" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "full-set-api" });
});

// Not under /api — Vercel rewrites https://fullset.au/sitemap.xml here
// directly (see apps/web/vercel.json) so search engines can fetch it from
// the site's own domain.
app.use("/sitemap.xml", sitemapRouter);

// Fan-facing read endpoints — team pages only for Phase 1 (no standalone
// player pages yet; player status/news surfaces inline on the team page).
app.use("/api/teams", teamsRouter);
app.use("/api/games", gamesRouter);
app.use("/api/follows", followsRouter);
app.use("/api/podcasts", podcastsRouter);
app.use("/api/search", searchRouter);
app.use("/api/feed", feedRouter);
app.use("/api/widget", widgetRouter);
app.use("/api/live-activities", liveActivitiesRouter);
app.use("/api/social", socialRouter);
app.use("/api/pageviews", pageviewsRouter);
app.use("/api/ladder", ladderRouter);
app.use("/api/judiciary", judiciaryRouter);
app.use("/api/finals-injuries", finalsInjuriesRouter);
app.use("/api/injuries", injuriesRouter);
app.use("/api/articles", articlesRouter);
app.use("/api/transfers", transfersRouter);
app.use("/api/free-agents", freeAgentsRouter);
app.use("/api/updated", dataUpdatedRouter);
app.use("/api/app-version", appVersionRouter);
app.use("/api/players", playersRouter);
app.use("/api/squads", squadsRouter);
app.use("/api/world-cup", worldCupRouter);

// Admin panel (auth + write endpoints for events feed the brief pages + alerts)
app.use("/api/admin/auth", adminAuthRouter);
app.use("/api/admin/db-bridge", adminDbBridgeRouter);
app.use("/api/admin/events", eventsRouter);
app.use("/api/admin/games", adminGamesRouter);
app.use("/api/admin/episodes", adminEpisodesRouter);
app.use("/api/admin/stats", adminStatsRouter);
app.use("/api/admin/ladder", adminLadderRouter);
app.use("/api/admin/judiciary", adminJudiciaryRouter);
app.use("/api/admin/late-mail", adminLateMailRouter);
app.use("/api/admin/tracked-shows", adminTrackedShowsRouter);
app.use("/api/admin/players", adminPlayersRouter);
app.use("/api/admin/finals-injuries", adminFinalsInjuriesRouter);
app.use("/api/admin/alerts", adminAlertsRouter);

// Railway sets PORT itself and its edge proxy expects the app bound to all
// interfaces, which app.listen(port, cb) already does by default (no host
// arg) — see README "Railway's per-service build/start commands" note for
// the other half of the Railway setup (the @full-set/api workspace name).
const port = Number(process.env.PORT ?? 4000);

// A failed database call inside a route or poller (e.g. Neon unreachable for a
// few minutes) must not take the whole API down: on 14 Dec 2026 one such error
// in GET /api/games crashed the server, Railway stopped restarting it, and the
// site and app were down for 7 hours. Log it and keep serving; requests start
// working again as soon as the database is back.
process.on("unhandledRejection", (reason) => {
  console.error("[process] unhandled rejection (kept running):", reason);
});
process.on("uncaughtException", (err) => {
  console.error("[process] uncaught exception (kept running):", err);
});

app.listen(port, () => {
  console.log(`Full Set API listening on http://localhost:${port}`);
  startTwitterPoller();
  startPodcastDiscoveryPoller();
  startLiveScorePolling();
  startEpisodeAutoPolling();
  startLateMailPolling();
  // World Cup 2026 is over (final 15 Nov): its pages stay as a record, read
  // from the database. Call startWorldCupPolling() again for the next one.
});
