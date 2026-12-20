// Weekly market wrap, animated (Instagram 4:5, 1080x1350, 14 s). Same data
// and layout as templates/market-wrap.cjs, built up row by row so the last
// frame is the still graphic.
//
//   npx -y hyperframes@0.10.37 init wrap --non-interactive --skip-skills
//   node brand/graphics/hyperframes/market-wrap-video.cjs wrap <fonts-dir>
//   cd wrap && npx -y hyperframes@0.10.37 check && npx -y hyperframes@0.10.37 render -o ../out/market-wrap.mp4
//
// Sound: python3 brand/graphics/sfx/market_wrap_audio.py <project>/assets/sound.wav <confirmed> <reported>
// (row counts, so the ticks land on the rows); this script runs it for you.
// <fonts-dir> holds archivo.woff2 (the Archivo variable font) and
// saira-900i.woff2 (Saira italic 900), the latin files from Google Fonts.
const fs = require("fs");
const path = require("path");
const { accent } = require("../common.cjs");
const { C, R, KICKER } = require("../templates/market-wrap.cjs");

const [proj, fonts] = process.argv.slice(2);
if (!proj || !fonts) throw new Error("usage: market-wrap-video.cjs <project> <fonts-dir>");
const A = path.join(proj, "assets");
fs.mkdirSync(path.join(A, "fonts"), { recursive: true });
for (const f of ["archivo.woff2", "saira-900i.woff2"]) fs.copyFileSync(path.join(fonts, f), path.join(A, "fonts", f));
fs.copyFileSync(path.join(__dirname, "../../fullset-header-lockup.svg"), path.join(A, "lockup.svg"));
// Sponsor (owner, 20 Dec 2026): the House Money wordmark from the site footer.
fs.copyFileSync(path.join(__dirname, "../../../apps/web/public/partners/house-money-wordmark.png"), path.join(A, "house-money.png"));

const DUR = 14;
require("child_process").execFileSync("python3", [path.join(__dirname, "../sfx/market_wrap_audio.py"), path.join(A, "sound.wav"), String(C.length), String(R.length)], { stdio: "inherit" });
const name = (s) => (s === "Tigers" ? "Wests Tigers" : s);
const seasons = (u) => (!u ? "TBC" : u[1] == null ? `From ${u[0]}` : u[0] === u[1] ? `${u[0]} only` : `${u[0]}–${String(u[1]).slice(2)}`);
const row = ([p, f, t, u, k], i, rep) => `<div class="row" id="r${i}"><span class="bar" style="background:${accent(t)}"></span><span class="name">${p}${rep ? `<i class="ast">*</i>` : ""}</span><span class="move">${k === "R" ? `<em>Re-signed</em> ${name(t)}` : `${f ? `${name(f)} <span class="ar">→</span> ` : `<span class="ar">→</span> `}<b>${name(t)}</b>`}</span><span class="until">${seasons(u)}</span></div>`;
const all = C.length + R.length;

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
#glow{position:absolute;inset:-80px;background:radial-gradient(circle at 88% 3%,rgba(168,85,247,.34),rgba(168,85,247,0) 62%)}
.wrap{position:relative;padding:78px 64px 0}
#kicker{font-weight:800;font-size:26px;letter-spacing:5px;color:#A855F7}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:92px;line-height:.95;margin-top:16px;letter-spacing:-1px;display:flex;gap:26px}
h1 span{display:inline-block}
#sub{font-weight:700;font-size:27px;color:rgba(255,255,255,.62);margin-top:20px}
#sub b{color:#fff}
.sec{position:relative;display:flex;justify-content:space-between;font-weight:800;font-size:17px;letter-spacing:2.5px;color:#A855F7;margin:30px 0 10px;padding-bottom:8px}
.sec.rep{margin-top:34px}
.sec span{color:rgba(255,255,255,.62)}
.sec .line{position:absolute;left:0;right:0;bottom:0;height:1.5px;background:rgba(255,255,255,.1);transform-origin:0 50%}
.row{position:relative;display:flex;align-items:center;height:51px}
.bar{width:6px;height:28px;border-radius:2px;margin-right:16px;flex:none;transform-origin:50% 100%}
.name{width:390px;font-weight:700;font-size:26px;flex:none}
.ast{display:inline-block;font-style:normal;color:#A855F7;margin-left:3px}
.move{flex:1;font-weight:600;font-size:22px;color:rgba(255,255,255,.62)}
.move b{color:#fff;font-weight:700}
.move em{font-style:normal}
.ar{color:#A855F7;font-weight:800}
.until{width:140px;text-align:right;font-weight:700;font-size:21px;color:rgba(255,255,255,.75);font-variant-numeric:tabular-nums}
#sheen{position:absolute;left:0;right:0;top:0;height:150px;background:linear-gradient(transparent,rgba(168,85,247,.14),transparent);opacity:0;pointer-events:none}
#note{position:absolute;left:64px;right:64px;bottom:132px;font-weight:600;font-size:18px;line-height:1.45;color:rgba(255,255,255,.62)}
#foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;display:flex;align-items:center;justify-content:space-between}
#footline{position:absolute;left:0;right:0;top:0;height:2px;background:rgba(255,255,255,.10);transform-origin:0 50%}
#foot img{height:52px}
#spon{display:flex;flex-direction:column;align-items:flex-end;gap:9px}
#spon span{font-weight:800;font-size:15px;letter-spacing:2.5px;color:rgba(255,255,255,.62)}
#spon img{height:46px}
#streak{position:absolute;left:0;top:150px;width:1080px;height:130px;background:linear-gradient(90deg,transparent,rgba(168,85,247,.55) 45%,rgba(255,255,255,.7) 50%,rgba(168,85,247,.55) 55%,transparent);opacity:0;mix-blend-mode:screen}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1350">
  <div id="scene" class="clip" data-start="0" data-duration="${DUR}" data-track-index="0" data-track-kind="graphics">
    <div id="glow"></div>
    <div class="wrap" id="wrap">
      <div id="kicker">${KICKER}</div>
      <h1><span id="w1">MARKET</span><span id="w2">WRAP</span></h1>
      <div id="sub"><b><span id="count">0</span> deals this week,</b> <span id="subrest">${C.length} confirmed by the clubs</span></div>
      <div class="sec" id="secC">CONFIRMED BY THE CLUBS <span>SEASONS</span><i class="line"></i></div>
      ${C.map((r, i) => row(r, i, false)).join("\n      ")}
      ${R.length ? `<div class="sec rep" id="secR">REPORTED <span>SEASONS</span><i class="line"></i></div>
      ${R.map((r, i) => row(r, C.length + i, true)).join("\n      ")}` : ""}
      <div id="sheen"></div>
    </div>
    <div id="streak"></div>
    <div id="note">Seasons each deal covers; for re-signings, the seasons added.${R.length ? " * Reported, not yet announced by the club (Bostock is in the cooling-off period)." : ""} Full tracker at fullset.au/signings.</div>
    <div id="foot"><i id="footline"></i><img id="fslock" src="assets/lockup.svg"><div id="spon"><span id="sponby">SPONSORED BY</span><img id="hm" src="assets/house-money.png" alt="House Money"></div></div>
  </div>
  <audio id="sound" class="clip" src="assets/sound.wav" data-start="0" data-duration="${DUR}" data-track-index="1" data-volume="1"></audio>
</div>
<script>
const tl = gsap.timeline({ paused: true });
const ALL = ${all}, NC = ${C.length};
tl.fromTo("#glow", { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 1.6, ease: "power2.out" }, 0);
tl.fromTo("#glow", { x: 0 }, { x: -40, y: 30, duration: ${DUR - 1.6}, ease: "sine.inOut" }, 1.6);
tl.fromTo("#kicker", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 0.15);
tl.fromTo("#w1", { opacity: 0, scale: 1.7, x: -60 }, { opacity: 1, scale: 1, x: 0, duration: 0.42, ease: "back.out(1.6)", transformOrigin: "0% 60%" }, 0.35);
tl.fromTo("#w2", { opacity: 0, scale: 1.7, x: 60 }, { opacity: 1, scale: 1, x: 0, duration: 0.42, ease: "back.out(1.6)", transformOrigin: "0% 60%" }, 0.55);
tl.fromTo("#streak", { opacity: 0, x: -1100 }, { opacity: 1, x: 1100, duration: 0.55, ease: "power2.inOut" }, 0.6);
tl.set("#streak", { opacity: 0 }, 1.16);
tl.fromTo("#sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 1.0);
const cnt = { v: 0 };
tl.to(cnt, { v: ALL, duration: 0.8, ease: "power1.out", onUpdate: () => { document.getElementById("count").textContent = Math.round(cnt.v); } }, 1.05);
tl.fromTo("#subrest", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.6);
const secIn = (id, t) => {
  tl.fromTo(id, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t);
  tl.fromTo(id + " .line", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, t);
};
const rowIn = (i, t) => {
  const r = "#r" + i;
  tl.fromTo(r + " .bar", { scaleY: 0 }, { scaleY: 1, duration: 0.25, ease: "power2.out" }, t);
  tl.fromTo(r + " .name", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }, t + 0.04);
  tl.fromTo(r + " .move", { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }, t + 0.12);
  tl.fromTo(r + " .until", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }, t + 0.18);
};
secIn("#secC", 1.9);
for (let i = 0; i < NC; i++) rowIn(i, 2.15 + i * 0.36);
const tR = 2.15 + NC * 0.36 + 0.3;
if (ALL > NC) {
  secIn("#secR", tR);
  for (let i = NC; i < ALL; i++) {
    const t = tR + 0.3 + (i - NC) * 0.4;
    rowIn(i, t);
    tl.fromTo("#r" + i + " .ast", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(3)" }, t + 0.3);
  }
}
const tE = tR + 0.3 + (ALL - NC) * 0.4 + 0.3;
tl.fromTo("#note", { opacity: 0 }, { opacity: 1, duration: 0.5 }, tE);
tl.fromTo("#footline", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.out" }, tE);
tl.fromTo("#fslock", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, tE + 0.2);
tl.fromTo("#sponby", { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }, tE + 0.35);
tl.fromTo("#hm", { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)", transformOrigin: "100% 50%" }, tE + 0.45);
// One slow purple pass down the table while it holds.
tl.fromTo("#sheen", { opacity: 0, y: 160 }, { opacity: 1, y: 1150, duration: 2.2, ease: "sine.inOut" }, tE + 1.2);
tl.to("#sheen", { opacity: 0, duration: 0.3 }, tE + 3.4);
tl.to({}, { duration: 0.01 }, ${DUR - 0.05});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(proj, "index.html"), html);
console.log(path.join(proj, "index.html"));
