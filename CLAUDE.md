# Full Set — working notes for Claude

Full Set (fullset.au) is an NRL news, team-list and scores app for fans:
every club's news, official team lists, injuries, signings, scores and the
men's Rugby League World Cup in one place. The owner sends news and requests
in chat (often from their phone) and expects them published straight away.
These notes carry over everything learned in earlier sessions. Read
`CONTRIBUTING-news.md` too — it is the maintained rulebook for news.

## Where everything lives

| What | Where |
| --- | --- |
| Code | GitHub `abzydey/footy-feed-website`, branch `main` (push here; never force-push) |
| API + every background job | Railway, Singapore. Project `1fa8c9ca-2ad8-484c-b958-c9e1ca91b8d8`, service `ac31e72e-e5b6-4db9-868d-116bf806cb7f`. Deploys on push to `main` |
| Website | Vercel project `footy-feed-website-web`, root `apps/web`, primary domain **www.fullset.au** (fullset.au redirects). Deploys on push |
| Database | Neon project `fullset-sg` (Singapore). The only database — the old us-east one was deleted 2026-10-15 |
| iOS/Android apps | Capacitor shells in `apps/web/ios` and `apps/web/android`, built on Codemagic (`codemagic.yaml`). The app bundles its own copy of the screens (no live server URL): web/UI changes reach the apps only after a Codemagic build; API and data changes are live in the apps at once |
| Push notifications | Firebase project `footy-feed-281c9` |
| Search | Google Search Console (Domain property fullset.au), sitemap `https://www.fullset.au/sitemap.xml` |
| Session log (continuity record) | https://claude.ai/artifact/Jnp56yzuxDPNYWnsYijDLS |
| Design system for Claude Design | https://claude.ai/artifact/RHhNAGfrXuuYK4PKqUSDKj |
| Post Maker (social posts) | https://claude.ai/artifact/Jny48jAg7azC8JxrGq1ncX — source `brand/post-maker/` |

Monorepo: `apps/api` (Express + Prisma on Postgres) and `apps/web` (Vite +
React + Tailwind). Secrets are in `apps/api/.env` / `apps/web/.env*` locally
(gitignored) or the cloud environment's variables — never commit them, never
print their values.

Everything automatic runs on Railway on its own: NRL team lists (Late Mail
poller), live NRL scores (NRL.com match centre), World Cup fixtures/scores/
team lists, the X social feed, podcast/highlights polling. Nothing needs a
laptop to be on.

## Cloud sessions

The owner always works in cloud sessions (Claude app or claude.ai/code, Code tab,
environment "Full Set"), including when home: this is the normal way of working.
They also keep one long-running session on the laptop for when they're at it. In
that session, run `git pull --rebase` before starting work, because cloud sessions
push to `main` too; it uses the laptop's `.env`, not the bridge. This file, the
rulebook and the session log are the handover; earlier chats don't carry over,
so read the session log's latest entries and Open items when starting work.

- `scripts/cloud-setup.sh` installs dependencies and generates Prisma at session
  start. There is no `.env`: the cloud environment sets `DB_BRIDGE_URL` and
  `ADMIN_JWT_SECRET`. Never print them, and never ask the owner to paste a secret
  in chat.
- Cloud sessions can't connect to the database directly (only web requests get
  out). With `DB_BRIDGE_URL` set, `prisma` in `src/lib/prisma.ts` sends each call
  to the live API (`lib/dbBridgeClient.ts`, `routes/adminDbBridge.ts`), so scripts
  run as normal and notifications go out from Railway. `$queryRaw` and
  `AdminUser` aren't available and transactions aren't atomic. `prisma migrate`
  can't run from a session: Railway's deploy applies committed migrations.
- Cloud setup tested from a cloud session on 2 Nov 2026: database through the
  bridge, and pushing to main.
- Live API logs: `node scripts/railway-logs.cjs [filter] [lines]`, for example
  `lateMail` or `worldCup`. It needs `RAILWAY_TOKEN` in the environment. Check them
  first when something automatic looks wrong.
- Push finished work straight to `main`: that is what deploys, and the owner
  can't merge pull requests comfortably from a phone. Never force-push.
- Never run the full API (`apps/api/src/index.ts`) anywhere but Railway. It starts
  every poller against the one live database and could double-publish. To preview
  UI, use a throwaway server that mounts only the route being tested and passes
  other `/api` GETs through to production.
- When retrying a script, check the live feed before each attempt, and don't
  judge success from `cmd | tail -1 && break`: the pipe hides the script's failure.
  The feed returns a JSON array whose rows have `headline`, `type`, `team.slug`.
- **Session log — every session, not optional.** Its source is
  `docs/session-log/index.html` in this repo (the link above is the published
  copy). It went unupdated from 2 Nov to 25 Nov 2026 because sessions skipped it.
  Update it **once a day**, not after every piece of work (owner, 27 Nov 2026).
  The first time you do any work on a new day (code change, script run,
  decision), first log the previous day's work if it isn't logged yet; that
  day's own work is logged the same way the next day. If the owner says they're
  done for the day, log that day straight away. Each update:
  1. Add one short dated entry for the day at the end of the `#log` section
     (plain language, same style as the others) and update the Open items and
     the masthead's "Last entry" date.
  2. Commit it on its own and push.
  3. Republish: Artifact publish with `file_path` = that file and
     `url` = https://claude.ai/artifact/Jnp56yzuxDPNYWnsYijDLS (read the url
     first if this session hasn't). Never publish to a new URL.
- The laptop session pulls `main` automatically at start/resume
  (`scripts/cloud-setup.sh`); still `git pull --rebase` before each piece of work.
- Late Mail by chat means calling production `POST /api/admin/late-mail/parse`,
  which needs `ADMIN_JWT_SECRET` in the environment (not set by default). The
  older notes' localhost instructions no longer apply.
- A FINAL team-list update gets a short @centralNRL tweet draft for the owner:
  changes only, never the full roster, and a change already reported at 24 hours
  isn't presented as new. Never auto-post to X.
- `docs/claude-memory/` has the longer background on each rule, copied from the
  laptop. Read the relevant file when a task touches it. Where it disagrees with
  this file, this file wins.

## Running scripts

From `apps/api`: `npx tsx scripts/<name>.ts <file.json>`. Write the JSON to a
temp file first (avoids shell-quoting problems with apostrophes).

- `addNews.ts` — publish a news story. Fields: `headline`, `summary`,
  `source`, `author`, `link`, `team` (Team slug), `type` (`TRANSFER` for a
  Signings copy; default GENERAL_NEWS), `worldCup: true`, `articleBody`
  (makes it a Full Set original at /news/:slug), `breaking: true` (owner says
  BREAKING: the alert reads "🚨 BREAKING · Club"), `media` (photos: put the
  file in `apps/web/public/news/`, push, then
  `[{ "url": "https://www.fullset.au/news/x.jpg", "width": .., "height": .. }]`).
  One run = one row for one club; run it once per tagged club. It notifies
  that club's followers.
- `addTransfer.ts` — signings tracker entry: `[{ player, kind: SIGNED |
  RE_SIGNED | RELEASED | RETIRED, from, to, until, headline }]`.
- `setLead.ts "<exact headline>" [hours] [club]` — the big poster on Home, only when
  the owner says "make this the lead" (23 Dec 2026). Comes down after 24
  hours; `setLead.ts off` removes it now. For a move, pass the destination club.
- `setFreeAgents.ts` — the free agency list at /free-agents (players off
  contract at the end of 2027): add players, set `tier`, `linked` clubs
  (from our own stories only), `freeAgentNow`. Players are crossed off
  automatically by `addTransfer.ts` entries (matched by name; deals ending
  before 2028 don't count) — never cross anyone off by hand.
- `setWorldCupSquad.ts` — a nation's World Cup squad.
- `importDraw.ts <season> [--dry-run]` — load a season's NRL draw from NRL.com
  (all rounds; re-run when games move, it updates instead of duplicating).
  2027 loaded 20 Nov 2026. Round names repeat yearly, so the Games page
  reads rounds within the current season. NRL.com lists games without an
  announced time at 12am Sydney; the site shows those as "Time TBC". The two
  Las Vegas games (Round 1, Sun 28 Feb AEDT) are TBC: re-import once the NRL
  announces their times.
- `setLateMailUrl.ts <url>` — pin the weekly NRL.com team-list article.
- `bulkImportInjuries.ts` — status-only injury import (never creates news).
- Squads and contracts (player pages at /players/:slug, club Squad tab,
  player search): `SquadPlayer`/`SquadSeason`, built by
  `scripts/research/build_squads.py` from the Zero Tackle 2027 data in
  `docs/research/`, the owner's rulings (encoded in that script), the tracker,
  the free agency list and the 2028 roster article. After any signing,
  re-signing or free agency change, run `bash scripts/refreshSquads.sh` (from
  the repo root) so squads match. A top 30 vs development ruling or a reported
  salary goes into build_squads.py, then refresh. Our stories win over the
  source lists; salaries shown are media reports only.

Team slugs: broncos, bulldogs, cowboys, dolphins, dragons, eels, knights,
panthers, rabbitohs, raiders, roosters, sea-eagles, sharks, storm, titans,
warriors, wests-tigers, perth-bears ("Bears"), png-chiefs ("Chiefs").

**Database connection can drop mid-script** (seen repeatedly). A run can save
the story and then fail on notifications. Before retrying, check the live
feed so nothing is posted twice:
`curl -s "https://footy-feedapi-production.up.railway.app/api/feed?limit=80"`
and look for the headline + team slug. Retry only the missing copies.

Editing a published story: update the existing rows (all club copies,
`prisma.event.updateMany({ where: { headline } })`) — don't republish; that
would duplicate it and notify followers again. Adding a club later: copy the
first row with the new `teamId` and the original `createdAt` plus one second
(keeps its place in the feed, no notification). Not the exact same time: lists
label a multi-club story with its first-published copy's club, and a tie makes
that pick random.

## News workflow (the most common request)

When the owner pastes a summary/article (text or screenshots), publish it
straight away — no confirmation step, no tweet draft.

- **Category: General NRL News** → one GENERAL_NEWS row per tagged club
  (none = league-wide, no `team`).
- **Category: Signings** (a confirmed deal) → for each tagged club a
  TRANSFER row AND a GENERAL_NEWS row, plus one `addTransfer.ts` entry per
  player (`until` only when stated). "Set to", "close to", "in talks",
  "on the verge" stories are General News only — never the tracker. Coaches
  and staff don't go in the tracker.
- **World Cup stories** get `worldCup: true` as well as club tags. A story
  that only mentions the World Cup in passing doesn't.
- **Byline** → `author`; outlet → `source` (CODE Sports, Sydney Morning
  Herald, ESPN, the club, etc.). A podcast/radio source has no link.
- **Headline**: write a clear sentence-case one if none is given. Facts
  only from the source; never invent a reason, figure or contract length.
- **Links**: "[add link]" means none yet — publish without, add it later
  with `updateMany({ sourceUrl })`. CODE Sports columns ("Sport
  Confidential", "Sunday Sesh", "Market Watch") bundle several stories under
  one URL — a slug about a different story is normal for those. If a link
  clearly doesn't match the story, publish without it and ask.
- When the owner sends their own summary for a story already published, swap
  the summary into the existing rows rather than posting again.
- Free agency: when a story links an available free agent with a club
  ("in talks", "tabled an offer"), add that club to his `linked` list with
  setFreeAgents.ts. A club pulling its offer → `freeAgentNow: true`.
- Reported vs confirmed (owner's rule, 18 Nov 2026): a deal is confirmed
  only once the club announces it. A media report that a deal is done
  ("agreed to terms", "has re-signed" per a journalist) is *reported*: in the
  tracker add it with `"reported": true` in addTransfer.ts; if it isn't
  tracker material, set `reportedTo: "<slug>"` (his own club = reported
  re-signing) with setFreeAgents.ts. Reported deals show with an asterisk,
  not crossed off. When the club confirms, run the same addTransfer.ts move
  without `reported` (headline = the club's story) and clear `reportedTo`.
  A deal the player has signed but the club can't announce yet (10-day
  cooling-off period) stays reported with `"coolingOff": true` (run it on the
  existing reported move): shown as "→ Club (signed, cooling-off)". Still
  General News until the club announces it (owner, 8 Dec 2026).
- Flag (don't silently change) anything odd: a tag that isn't in the story,
  a figure that contradicts an earlier story, a deal reported as confirmed
  that earlier reports said was only offered.

## Team lists

- NRL: when the owner sends the weekly NRL.com team-list link (usually
  Tuesday), run `setLateMailUrl.ts <url>` immediately. The poller reads that
  page all week (Initial → 24-hour → Final).
- Omitted players must be written exactly `Omitted from the NN — Name, Name.`
  (em dash) or the strikethrough on the Initial list won't render.
- Final updates: full numbered grid `1. Name, ... 13. Name. Bench: 14. ...`
  then the Omitted sentence. Players keep their own jersey number when
  moving position. Never write "remains in the reserves mix"; write
  "<Name> remains the one reserve as the <Team> trim their squad ahead of
  <Day>'s clash with the <Opponent>."
- Positions by number: 1 fullback, 2/5 wing, 3/4 centre, 6 five-eighth,
  7 halfback, 8/10 prop, 9 hooker, 11/12 second row, 13 lock; 14+ bench.
- Never treat a player as omitted just because they're missing from a
  possibly-cropped screenshot.
- Late Mail by chat: parse and show results; publish only after approval.

## Men's Rugby League World Cup 2026 (until the final, 15 Nov 2026)

Over. The World Cup poller was switched off on 20 Nov 2026 (`apps/api/src/index.ts`);
the pages stay under More as a record. The notes below are for reference.

- Fixtures from rlwc2026.com; scores, live clock and try scorers from each
  game's NRL.com match centre (competition 131). Team lists from each game's
  rlwc2026.com page, same three stages as the NRL, six-man bench (14–19)
  picked by jersey number. No push notifications for World Cup lists.
- NRL.com's weekly World Cup team-list article is a cross-check only — do
  not pin it with setLateMailUrl.
- Squads live in `WorldCupSquad`; for an injury replacement remove the
  player, add the replacement with club, and extend the `note`.
- 7Sport's men's highlights are added to the Highlights page automatically.
- Done 20 Nov 2026: `WORLD_CUP_IN_MENU = false` in
  `apps/web/src/lib/season.ts`.

## Brand

- The logo files in `brand/` are the source of truth — use them as-is, never
  retype the wordmark or invent a mark. Exports in `brand/generated/`
  (social avatars, X banner, app icons, og image).
- Colours: navy #0B1533 (cards #142048), Full Set Purple #A855F7 (hover
  #AE6BFF), Siren #FF6B2C only for live/breaking/OUT. Fonts: Saira (display,
  italic 900) and Archivo (body; headlines bold 700, not extra-bold).
- If site colours or fonts change, update the design system artifact too.
- App icons copy the Instagram avatar (navy with purple glow): rebuild with
  `node scripts/app-icons-from-avatar.mjs`, after `scripts/brand-assets.mjs` if run.
- Post Maker: edit `brand/post-maker/template.html`, build with
  `node brand/post-maker/build.cjs <out.html>`, republish to its URL.
- When making a post for the owner, send only the Instagram post size
  (1080×1350); they don't need the story or X versions (owner, 21 Nov 2026).
- Team news posts carry the colour stripe of the club the story is about —
  for a move, the destination club (owner, 5 Dec 2026): pass its slug as
  post.cjs's last argument.
- Small photos are fine (owner, 8 Dec 2026: they often need posts quickly): post.cjs upscales any photo stretched more than 1.3× with `brand/graphics/upscale.py` (EDSR AI model, about a minute for very small photos; FSRCNN, instant, for medium ones). Models download to `~/.cache/fullset-sr` on first use. `NO_UPSCALE=1` turns it off.
- NRL Central is the owner's X account (@centralNRL), green, separate from Full
  Set's look: gold 3D set in `brand/nrl-central/luxe/`, earlier flat set beside it (26 Dec 2026).
- Social graphics live in `brand/graphics/` (see its README): data graphics
  in `templates/` on the shared `common.cjs` page, `shot.cjs` to render,
  `post.cjs` for Post Maker photo posts, `tweetcard.cjs` for tweets.
- Every graphic, before sending (owner, 1 Dec 2026): nothing may cross or
  touch the logo (the Post Maker's footer divider stops short of it; data
  graphics keep their divider above the footer), and the source line must fit
  beside the logo (the Post Maker drops "· fullset.au", then shrinks). Look at
  the footer of each render before sending it. Credit full bylines.
- Moving signing poster (8 s video with sound) for any confirmed deal:
  `brand/graphics/hyperframes/signing-video.cjs`, with the id from
  `/api/transfers`. Offer one when a big signing is confirmed.
- Bar chart race videos (9:16, sound): `brand/graphics/hyperframes/wins-race-video.cjs`,
  data in `docs/research/nrl-wins-1998-2026.json`. Bars must only ever grow, so the
  scale stays fixed (owner, 26 Dec 2026). Instagram trims tall videos to 4:5 in
  the feed: keep everything between 285 and 1635 px down. The Storm's 2007 and 2009 titles were stripped:
  never call them plain "premiers".
- Data videos must not look AI (fans' comments; owner, 27 Dec 2026): flat colour, no
  glow, shine or made-up music (the owner adds a song in Instagram). The look:
  `premiers-video.cjs`, where the screen turns the club's colour, a small jersey stands for
  each title, and lines read like a fan wrote them. Full Set's parts stay the same every
  time: purple opening and closing, navy strip with the logo, slanted numbers.
  Every season gets the same steady beat, no stops on big years (owner, 27 Dec 2026).
  They share one engine, `hyperframes/tally.cjs`: a new one is a short config file like
  `top8-video.cjs`, `spoons-video.cjs`, `origin-video.cjs`, `dally-m-video.cjs` or
  `tries-video.cjs` (players, through `players.cjs`), with its data in `docs/research/`.
- Graphs and videos page (`/graphs`, owner, 26 Dec 2026): every new data graph or
  video we make goes up there too, with `node scripts/add-graph.mjs <item.json>`,
  then commit and push. No player photos, tweet cards, app ads
  or moving signing posters (owner, 1 Jan 2027). The files
  (`public/media`) stay out of the app builds; the app loads them from the site,
  but a new entry's card reaches the app only with its next build.
- Weekly market wrap every Sunday (owner, 30 Nov 2026): that week's signings
  tracker moves, confirmed vs reported, with the seasons each deal covers
  (`brand/graphics/templates/market-wrap.cjs`). Always the original look: navy and purple,
  a plain list with a small colour bar per club, House Money as sponsor. Not the flat
  club-colour look of the videos (owner, 28 Dec 2026). Graphic only unless they ask for the video.

## Web app conventions

- "Match my phone" is the default theme (owner, 7 Dec 2026); Dark and Light are
  picked with the top-bar sun/moon or the Appearance switch. The top bar
  stays navy in both themes (`force-dark`). Colours come from CSS variables:
  use `text-white`, `text-slate-*`, `bg-surface*`, `bg-app`, `brand-violet`
  — never hardcoded neutral hex. Check new UI in both themes.
- The look (owner, 23 Dec 2026: "very luxurious"): club-colour posters
  (`ClubCanvas`, always inside `force-dark relative overflow-hidden`) for the
  one or two things that matter on a page, quiet `bg-surface` cards for the
  rest. Headings use `section-title` / `card-title`, sentence case; purple is
  for links and actions, not labels. The phone tab bar floats: leave
  `--tab-space` free at the bottom. New loading states hold their space.
- Text sizes (23 Dec 2026): only the named ones in `tailwind.config.js`
  (`text-tag` 11px, the smallest, then `xs meta sm base lg xl 2xl`…), never
  `text-[13.5px]`. Grey text is `text-slate-400`/`-500`; odd opacities like
  `text-white/42` don't exist in Tailwind and do nothing. Page titles and
  menus use title capitals ("Signings Tracker"; owner, 1 Jan 2027), menus as plain
  lists with arrows; headings inside a page stay sentence case; club and player names on posters stay
  capitals. Fans' iPhone Text Size is followed up to 1.25× (`lib/textSize.ts`):
  check new screens with `--text-scale: 1.25` on `html`.
- "My club" on Home is saved on the device only (`lib/myTeam.ts`).
- My teams (`/feed/my-teams`, `MyTeamsBar.tsx`): your club plus any added there
  (saved on the device) or with alerts on. Adding a club never needs alerts: it
  asks about them afterwards (owner, 25 Dec 2026).
- Speed (23 Dec 2026): `middleware.ts` writes the page's own data into the
  HTML (`data`) and preloads its other API calls (`PRELOAD`), and
  `vite-route-preload.ts` starts the page's files early. A new page that
  people land on from search or links belongs in both lists.
- Header logo: the website's copies in `apps/web/public/brand/` are made by
  `node scripts/web-lockup.mjs` from the master in `brand/`.
- Alerts: fans switch kinds off at /alerts (`apps/api/src/lib/alertKinds.ts`,
  same names in `apps/web/src/lib/alerts.ts`). Player and comparison pictures:
  `apps/web/src/lib/playerCard.ts`.
- iPhone extras (Home Screen widget, live score on the Lock Screen, app icon
  choices): Swift in `apps/web/ios/App/FullSetWidget` and `FullSetNative`, added
  to the build by `apps/web/ios/add-native.rb`. Read the README in
  `FullSetWidget` first. The web side is `lib/nativeExtras.ts`, the server side
  `apps/api/src/lib/liveActivities.ts` (called by the live score poller).
- Club colours (owner, 23 Dec 2026): with a club picked, links, buttons and
  glows take its colour (`lib/clubTheme.ts`), so `brand-violet` means "the
  accent", not always purple. The top bar's logo gets the club's colours behind
  its FS square (`ClubLogo`; owner asked, 23 Dec 2026): the logo file itself is
  never changed, and posts, pictures and sharing keep the plain logo. After changing a club's
  accent run `npx tsx scripts/check-club-theme.mjs` (contrast).
- Eels blue is `#043674`, taken from their logo (owner, 24 Dec 2026). A club's
  main colour lives in the database (`Team.primaryColor`), `clubTheme.ts`,
  `brand/post-maker/clubs.json` (then the Post Maker) and `FullSetWidget.swift`;
  after changing it, run `npx tsx scripts/app-icon-choices.mjs`. Posters use
  `posterColors` in `teamBadge.ts` so no two clubs' look the same.
- `/welcome` picks the club; the app opens on it once, and on iPhone its last
  step offers the club's app icon (Apple requires the fan to choose it). `/signings/:id` is a
  confirmed deal's poster: tapping a confirmed deal opens it (reported deals
  and departures still open the player page).
- Match day (`MatchDay.tsx`): Home leads with your club's game that day. Team
  lists always show as lists, never on a field (owner, 23 Dec 2026); the field
  (`TeamField.tsx`, spots in `lib/field.ts`) is only for /best-19.
- Pick your best 19 (`/best-19`, `/best-19/<club|nrl|nsw|qld>`, `lib/best19.ts`):
  picks are saved on the device; `?t=` in the link carries a side to a mate.
  Players come from `/api/players/list` (the squads); the Chiefs' are 2028's.
  Positions: `docs/research/positions-nrl-2026.json` (official NRL.com starting
  positions, NRL and state Cups), applied by build_squads.py.
- Score alerts are off until a fan says yes (owner, 23 Dec 2026: don't spoil a
  game they're watching later). `Subscriber.scoreAlerts`, sent by
  `apps/api/src/lib/scoreAlerts.ts` from the live score poller (every 30
  seconds while a game is on). Never put a score in any other alert, or in
  "since you were last here" on Home. "Hide scores on Home" is in /alerts.
- `MorphLink` (`lib/morph.tsx`): the tapped card grows into the page's
  `.morph-hero`. A `view-transition-name` may be on one element only, or the
  browser skips the animation.
- New page? Add it to `apps/web/middleware.ts` (STATIC_META or a pattern)
  too, or search engines are told it doesn't exist.
- Season switches in `apps/web/src/lib/season.ts` (IN_SEASON,
  FINALS_IN_MENU, WORLD_CUP_IN_MENU).

## Database changes

- Migrations: `npx prisma migrate deploy` (uses `DIRECT_DATABASE_URL`, the
  non-pooler host). Table names are snake_case (`events`,
  `world_cup_matches`…) — check `@@map` before writing SQL.
- If a migration fails with P1002 (stuck advisory lock), find the holder in
  `pg_locks` and `pg_terminate_backend` it, then retry.

## Habits

- Commit and push after each meaningful change; end commit messages with
  the co-author line the session asks for.
- Typecheck before pushing: `npx tsc --noEmit -p apps/web` and `-p apps/api`.
- Write to the owner in plain language: what was published, under which
  clubs, and anything they need to decide. Keep it short.
- Bulk injury imports update player status only — never create news rows.
