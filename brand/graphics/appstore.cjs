// App Store screenshots, all 8 at the size Apple requires (1206×2622, iPhone
// medium display): real app screens with live data, in our frame.
//   1. in apps/web: npx vite --port 5199 --strictPort
//   2. node brand/graphics/appstore.cjs → docs/app-store/screenshots-1.1/*.png
// Another size: SIZE=1320x2868 node brand/graphics/appstore.cjs <out dir>
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "../..");
const OUT = path.resolve(process.argv[2] || path.join(ROOT, "docs/app-store/screenshots-1.1"));
const [W, H] = (process.env.SIZE || "1206x2622").split("x").map(Number);
const API = "https://footy-feedapi-production.up.railway.app";
const WEB = "http://localhost:5199";
const k = W / 921; // the frame was drawn 921 wide
const INNER = Math.round(723 * k);
const b64 = (f) => fs.readFileSync(path.join(ROOT, f)).toString("base64");
const FONTS = `@font-face{font-family:Saira;font-style:italic;font-weight:600 900;src:url(data:font/woff2;base64,${b64("apps/web/public/fonts/saira-italic-latin.woff2")})}
@font-face{font-family:Archivo;font-weight:400 900;src:url(data:font/woff2;base64,${b64("apps/web/public/fonts/archivo-latin.woff2")})}`;

const SHOTS = [
  { file: "1-home", title: ["YOUR CLUB,", "FRONT AND CENTRE"], sub: "Pick your club and the app takes on its colours.", url: "/", club: "panthers" },
  { file: "2-best", title: ["PICK YOUR", "BEST 19"], sub: "Put them on the field and send it to your mates.", url: "/best-19/panthers",
    picks: ["Dylan Edwards", "Brian To'o", "Izack Tago", "Casey McLean", "Thomas Jenkins", "Blaize Talagi", "Nathan Cleary", "Moses Leota", "Mitch Kenny", "Lindsay Smith", "Isaiah Papali'i", "Liam Martin", "Isaah Yeo", "Paul Alamoti", "Luke Garner", "Luron Patea", "Tom Ale", "Liam Le Blanc", "Jack Cogger"] },
  { file: "3-tl", title: ["TEAM LISTS THE", "SECOND THEY DROP"], sub: "Initial, 24-hour and final lists, with every change marked.", url: "GF", scrollTo: "Team lists" },
  { file: "4-lock", title: ["NEVER MISS A", "LATE CHANGE"], sub: "Follow your club for alerts on news, signings and team lists.", lock: true },
  { file: "5-sig", title: ["EVERY SIGNING,", "TRACKED"], sub: "Confirmed and reported deals, club by club.", url: "/signings" },
  { file: "6-player", title: ["EVERY PLAYER'S", "CONTRACT"], sub: "Deals and reported salaries, season by season.", url: "/players/harry-grant" },
  { file: "7-club", title: ["WHERE YOUR", "CLUB STANDS"], sub: "Top 30 spots, contracts and off-season moves.", url: "/teams/storm" },
  { file: "8-gf", title: ["SCORES AND", "TRY SCORERS"], sub: "Every game, from kick-off to full time.", url: "GF" },
];

const ICON = `data:image/png;base64,${b64("brand/generated/appicon/" + fs.readdirSync(path.join(ROOT, "brand/generated/appicon")).filter((f) => f.endsWith(".png")).sort((a, b) => parseInt(b.match(/\d+/)?.[0] || 0) - parseInt(a.match(/\d+/)?.[0] || 0))[0])}`;
const ALERTS = [
  ["🚨 LATE CHANGE · Knights", "now", "Knights confirm their final 17 for the Grand Final: Thomas Cant starts, Diesel Hagan joins the bench"],
  ["🚨 LATE CHANGE · Roosters", "now", "Roosters confirm their final 17 for the Grand Final"],
  ["🏉 NRL", "2h ago", "Grand Final day: everything you need to know before kick-off at 7:30pm"],
];
const lockHtml = `<div class="lock"><div class="date">Sunday 4 October</div><div class="time">6:30</div><div class="al">${ALERTS.map(([t, w, m]) => `<div class="n"><img src="${ICON}"><div><div class="nt"><b>${t}</b><span>${w}</span></div><p>${m}</p></div></div>`).join("")}</div></div>`;

const page = (s, inside) => `<!doctype html><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}html{font-size:${k}px}
body{width:${W}px;height:${H}px;overflow:hidden;color:#fff;font-family:Archivo;background:radial-gradient(520rem 470rem at 50% 130rem,#4b2d80,transparent),#0A1530;text-align:center}
h1{position:absolute;left:0;right:0;top:119rem;font:italic 900 80rem/79rem Saira;letter-spacing:-.5rem}
.sub{position:absolute;left:100rem;right:100rem;top:299rem;font-size:32.5rem;line-height:42rem;color:rgba(255,255,255,.72);text-wrap:balance}
.ph{position:absolute;left:91rem;top:551rem;width:739rem;height:1700rem;border:8rem solid #262F5C;border-radius:54rem;overflow:hidden;background:#0B1533;box-shadow:0 20rem 70rem rgba(0,0,0,.45)}
.ph>img{display:block;width:${INNER}px}
.lock{height:100%;padding-top:132rem;background:radial-gradient(520rem 620rem at 30% 190rem,#5B2A9A,transparent),#0A1530;font-family:Inter,Archivo}
.date{font-size:38rem;font-weight:600;color:rgba(255,255,255,.9)}.time{font-size:184rem;line-height:200rem;font-weight:700;letter-spacing:-4rem;font-variant-numeric:tabular-nums}
.al{margin:328rem 18rem 0;display:grid;gap:17rem}
.n{display:flex;gap:21rem;text-align:left;padding:23rem 26rem 24rem;border-radius:38rem;background:rgba(150,150,175,.3)}
.n img{width:70rem;height:70rem;border-radius:17rem;flex:none}.n>div{flex:1}.n p{font-size:28rem;line-height:35rem;color:rgba(255,255,255,.95);margin-top:2rem}
.nt{display:flex;justify-content:space-between;font-size:28rem;line-height:34rem}.nt b{font-weight:600}.nt span{font-size:25rem;color:rgba(255,255,255,.55)}
</style><h1>${s.title.join("<br>")}</h1><div class="sub">${s.sub}</div><div class="ph">${inside}</div>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const get = async (p) => (await fetch(API + p)).json();
  const [teams, games, list] = await Promise.all([get("/api/teams"), get("/api/games"), get("/api/players/list")]);
  const gf = (Array.isArray(games) ? games : games.games).find((g) => g.round === "Grand Final").id;
  const slugOf = (n) => list.players.find((p) => p.name.replace(/[’]/g, "'") === n)?.slug ?? (console.log("not in the squads:", n), null);
  const browser = await chromium.launch();
  const cache = new Map();
  const shoot = async (s) => {
    let inside = lockHtml;
    if (!s.lock) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 782 }, deviceScaleFactor: INNER / 390, isMobile: true, hasTouch: true, colorScheme: "dark", timezoneId: "Australia/Sydney", locale: "en-AU" });
      const club = s.club && teams.find((t) => t.slug === s.club);
      await ctx.addInitScript(([club, picks]) => {
        localStorage.setItem("fs-theme", "dark");
        localStorage.setItem("fs-welcomed", "1");
        if (club) localStorage.setItem("fs-my-team", JSON.stringify(club));
        if (picks) localStorage.setItem("fs-best19-panthers", JSON.stringify(picks));
      }, [club && { id: club.id, slug: club.slug, name: club.name, shortName: club.shortName, primaryColor: club.primaryColor }, s.picks?.map(slugOf)]);
      // Drawn as the app, which has the Back button and no website footer.
      await ctx.route(/lib\/platform\.ts/, async (r) => {
        const z = await r.fetch();
        r.fulfill({ response: z, body: (await z.text()).replace(/isNativeApp = [^;]+;/, "isNativeApp = true;") });
      });
      await ctx.route(/\/api\/(?!.*\.ts)/, async (r) => {
        const headers = { "access-control-allow-origin": "*" };
        if (r.request().method() !== "GET") return r.fulfill({ status: 200, body: "{}", headers });
        const u = new URL(r.request().url()), p = u.pathname + u.search;
        if (!cache.has(p)) cache.set(p, fetch(API + p).then(async (q) => ({ status: q.status, body: await q.text() })));
        r.fulfill({ ...(await cache.get(p)), contentType: "application/json", headers });
      });
      const pg = await ctx.newPage();
      pg.on("pageerror", (e) => console.log("ERR", s.file, e.message));
      await pg.goto(WEB + (s.url === "GF" ? "/games/" + gf : s.url));
      await pg.waitForTimeout(5000);
      if (s.scrollTo) {
        await pg.evaluate((t) => {
          const h = [...document.querySelectorAll("h2")].find((x) => x.textContent.trim().toLowerCase() === t.toLowerCase());
          window.scrollTo({ top: h.getBoundingClientRect().top + scrollY - 68, behavior: "instant" });
        }, s.scrollTo);
        await pg.waitForTimeout(600);
      }
      inside = `<img src="data:image/png;base64,${(await pg.screenshot()).toString("base64")}">`;
      await ctx.close();
    }
    const c = await browser.newPage({ viewport: { width: W, height: H } });
    await c.setContent(page(s, inside));
    await c.evaluate(() => document.fonts.ready);
    await c.screenshot({ path: path.join(OUT, "MEDIUM-" + s.file + ".png") });
    await c.close();
  };
  await Promise.all(SHOTS.map(shoot));
  await browser.close();
  console.log("saved to", OUT);
})();
