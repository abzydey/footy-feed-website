// The moving signing poster (Instagram 4:5, 1080x1350, 8 s): the deal's page
// at fullset.au/signings/<id> as a video. His old club, then his new club's
// colours sweep across, his name lands, the move, a block a season.
// Confirmed deals only: the API answers 404 for anything reported.
//
//   npx -y hyperframes@0.10.37 init signing --non-interactive --skip-skills
//   node brand/graphics/hyperframes/signing-video.cjs signing <fonts-dir> <signing id>
//   cd signing && npx -y hyperframes@0.10.37 check && npx -y hyperframes@0.10.37 render -o ../out/signing.mp4
//
// <fonts-dir>: archivo.woff2 and saira-900i.woff2, as for market-wrap-video.cjs.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const clubs = require("../../post-maker/clubs.json");

const [proj, fonts, id] = process.argv.slice(2);
if (!proj || !fonts || !id) throw new Error("usage: signing-video.cjs <project> <fonts-dir> <signing id>");
const DUR = 8;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

(async () => {
  const res = await fetch(`https://footy-feedapi-production.up.railway.app/api/transfers/${id}`);
  if (!res.ok) throw new Error(`No confirmed deal with that id (${res.status})`);
  const s = await res.json();
  const A = path.join(proj, "assets");
  fs.mkdirSync(path.join(A, "fonts"), { recursive: true });
  for (const f of ["archivo.woff2", "saira-900i.woff2"]) fs.copyFileSync(path.join(fonts, f), path.join(A, "fonts", f));
  fs.copyFileSync(path.join(__dirname, "../../fullset-header-lockup.svg"), path.join(A, "lockup.svg"));

  const moving = s.kind === "SIGNED" && s.fromTeam && s.fromTeam.slug !== s.toTeam.slug;
  const from = s.kind === "SIGNED" ? (s.fromTeam?.shortName ?? s.fromLabel) : null;
  const T0 = moving ? 0.9 : 0.2;
  const seasons = s.seasons ?? [];
  execFileSync("python3", [path.join(__dirname, "../sfx/signing_audio.py"), path.join(A, "sound.wav"), String(seasons.length), moving ? "1" : "0"], { stdio: "inherit" });

  const at = s.player.indexOf(" ");
  const first = at > 0 ? s.player.slice(0, at) : "";
  const last = s.player.slice(at + 1).toUpperCase();
  const label = s.kind === "RE_SIGNED" ? "Staying" : s.kind === "UPGRADED" ? "Upgraded to the top 30" : "Signed";
  // Same wording as dealLine in apps/web/src/lib/signings.ts.
  const start = s.kind === "SIGNED" ? seasons[0] ?? s.fromSeason : null;
  const until = s.contractUntil;
  const deal = start && until ? (start === until ? `For the ${start} season` : `From ${start} to the end of ${until}`) : until ? `To the end of ${until}` : start ? `From ${start}` : "Contract length not announced";

  // The biggest size the surname fits on one line at.
  const { chromium } = require("playwright");
  const b = await chromium.launch();
  const p = await b.newPage();
  const font = fs.readFileSync(path.join(fonts, "saira-900i.woff2")).toString("base64");
  const w100 = await p.evaluate(
    async ([font, last]) => {
      const f = new FontFace("S", `url(data:font/woff2;base64,${font})`);
      await f.load();
      document.fonts.add(f);
      const c = document.createElement("canvas").getContext("2d");
      c.font = "100px S";
      return c.measureText(last).width;
    },
    [font, last]
  );
  await b.close();
  const size = Math.floor(Math.min(230, (925 / w100) * 100));

  // Clubs whose poster differs from their badge: same as POSTER in apps/web/src/lib/teamBadge.ts.
  const POSTER = { titans: ["#1FB6F2", "#0A2C66", "#FFD02F"], cowboys: ["#082C5F", "#D5DAE1", "#FFDD02"] };
  const club = (team, cls) => {
    const c = clubs.find((x) => x.slug === team.slug);
    if (!c) throw new Error(`${team.slug} isn't in brand/post-maker/clubs.json`);
    const [c1, c2 = c1, c3 = c2] = POSTER[c.slug] ?? c.colors;
    return `<div class="club" id="${cls}" style="background:${c1}"><i class="band b1" style="background:${c2}"></i><i class="band b2" style="background:${c3}"></i><i class="across"></i><i class="up"></i></div>`;
  };

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1350" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face{font-family:Archivo;src:url(assets/fonts/archivo.woff2) format("woff2");font-weight:100 900;font-style:normal}
@font-face{font-family:Saira;src:url(assets/fonts/saira-900i.woff2) format("woff2");font-weight:900;font-style:italic}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden;background:#0B1533}
#root{position:relative;width:1080px;height:1350px;overflow:hidden;background:#0B1533;font-family:Archivo,sans-serif;color:#fff}
.clip{position:absolute;inset:0;overflow:hidden}
.club{position:absolute;inset:0;overflow:hidden}
.club i{position:absolute;display:block}
.band{top:-10%;height:120%;transform:skewX(-16deg)}
.b1{left:72%;width:12%}
.b2{left:87%;width:3%}
.across{inset:0;background:linear-gradient(90deg,rgba(11,21,51,.68),rgba(11,21,51,.34) 55%,rgba(11,21,51,.05))}
.up{inset:0;background:linear-gradient(0deg,rgba(11,21,51,.98),rgba(11,21,51,.66) 42%,rgba(11,21,51,0) 86%)}
#oldname{position:absolute;left:72px;top:560px;font-weight:700;font-size:64px}
#text{position:absolute;left:72px;right:72px;bottom:236px}
#label{font-weight:700;font-size:44px}
#first{font-family:Saira;font-style:italic;font-weight:900;font-size:78px;line-height:1;color:rgba(255,255,255,.8);margin-top:14px;text-transform:uppercase}
#last{font-family:Saira;font-style:italic;font-weight:900;font-size:${size}px;line-height:.98;white-space:nowrap;margin-left:-4px}
#route{font-weight:700;font-size:54px;margin-top:26px;white-space:nowrap}
#route span{color:rgba(255,255,255,.72)}
#deal{font-weight:600;font-size:36px;color:rgba(255,255,255,.8);margin-top:14px}
#years{display:flex;gap:14px;margin-top:40px}
.yr{flex:1;min-width:0}
.yr i{display:block;height:16px;transform:skewX(-16deg);transform-origin:0 50%}
.yr b{display:block;font-family:Saira;font-style:italic;font-weight:900;font-size:50px;line-height:1;margin-top:16px}
#foot{position:absolute;left:72px;right:72px;bottom:0;height:128px;display:flex;align-items:center;justify-content:space-between}
#footline{position:absolute;left:0;right:0;top:0;height:2px;background:rgba(255,255,255,.18);transform-origin:0 50%}
#foot img{height:54px}
#foot span{font-weight:700;font-size:28px;color:rgba(255,255,255,.75)}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1350">
  <div id="scene" class="clip" data-start="0" data-duration="${DUR}" data-track-index="0" data-track-kind="graphics">
    ${moving ? club(s.fromTeam, "old") + `<div id="oldname">${esc(s.fromTeam.name.replace(/^The /, ""))}</div>` : ""}
    ${club(s.toTeam, "new")}
    <div id="text">
      <div id="label">${label}</div>
      <div id="first">${esc(first)}</div>
      <div id="last">${esc(last)}</div>
      <div id="route">${from ? `<span>${esc(from)} →</span> ` : ""}${esc(s.toTeam.shortName)}</div>
      <div id="deal">${esc([s.position, deal].filter(Boolean).join(" · "))}</div>
      ${seasons.length > 1 ? `<div id="years">${seasons.map((y) => `<div class="yr"><i style="background:${(clubs.find((c) => c.slug === s.toTeam.slug).colors)[1] ?? "#fff"}"></i><b>${y}</b></div>`).join("")}</div>` : ""}
    </div>
    <div id="foot"><i id="footline"></i><img id="fslock" src="assets/lockup.svg"><span id="site">fullset.au</span></div>
  </div>
  <audio id="sound" class="clip" src="assets/sound.wav" data-start="0" data-duration="${DUR}" data-track-index="1" data-volume="1"></audio>
</div>
<script>
const tl = gsap.timeline({ paused: true });
const T = ${T0};
${moving ? `tl.fromTo("#oldname", { y: 14 }, { y: 0, duration: 0.6, ease: "power2.out" }, 0);
tl.to("#oldname", { opacity: 0, x: -140, duration: 0.3, ease: "power2.in" }, T - 0.12);
tl.fromTo("#old .band", { x: 60 }, { x: 0, duration: 1.2, ease: "power2.out" }, 0);` : ""}
tl.fromTo("#new", { clipPath: "polygon(140% 0%, 140% 0%, 140% 100%, 104% 100%)" }, { clipPath: "polygon(-4% 0%, 140% 0%, 140% 100%, -40% 100%)", duration: 0.75, ease: "power3.inOut" }, T);
tl.fromTo("#new .b1", { x: 380 }, { x: 0, duration: 1.1, ease: "power3.out" }, T + 0.15);
tl.fromTo("#new .b2", { x: 560 }, { x: 0, duration: 1.3, ease: "power3.out" }, T + 0.15);
tl.to("#new .band", { x: -36, duration: ${DUR} - T - 1.5, ease: "sine.inOut" }, T + 1.5);
tl.fromTo("#label", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, T + 0.5);
tl.fromTo("#first", { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }, T + 0.5);
tl.fromTo("#last", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power4.out", transformOrigin: "0% 60%" }, T + 0.45);
tl.fromTo("#route", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, T + 1.2);
tl.fromTo("#deal", { opacity: 0 }, { opacity: 1, duration: 0.45 }, T + 1.45);
${seasons.length > 1 ? `gsap.utils.toArray(".yr").forEach((el, i) => {
  tl.fromTo(el.children[0], { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power3.out" }, T + 1.85 + i * 0.16);
  tl.fromTo(el.children[1], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, T + 1.95 + i * 0.16);
});` : ""}
tl.fromTo("#footline", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.out" }, 4.8);
tl.fromTo("#fslock", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, 5.1);
tl.fromTo("#site", { opacity: 0 }, { opacity: 1, duration: 0.45 }, 5.3);
tl.to({}, { duration: 0.01 }, ${DUR - 0.05});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(proj, "index.html"), html);
  console.log(path.join(proj, "index.html"));
})();
