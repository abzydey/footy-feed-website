// "App out now" launch ad, HyperFrames version (12 Dec 2026), 1080×1350, 11 s.
// Cut like an ad: (1) close on a floodlight, lamps pop on; (2) wide stadium,
// towers bang on; (3) the phone rises out of halfway; (4) feature burst,
// EVERY SIGNING / PLAYER / CLUB / STORY on the real app screens; (5) whistle;
// (6) OUT NOW. Sound from sfx/launch_stadium_audio.py --cut ad.
//
// Writes <project>/index.html for a HyperFrames project (npx hyperframes init),
// whose assets/ holds home/signings/player/team/news.png (app screenshots at
// 1170×2532), lockup.svg and sound.wav.
// node brand/graphics/hyperframes/launch-stadium.cjs <project-dir>
const fs = require("fs"), path = require("path");
const dir = process.argv[2];
if (!dir) throw new Error("usage: node launch-stadium.cjs <hyperframes-project-dir>");

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r1 = (n) => Math.round(n * 100) / 100;
const dust = Array.from({ length: 90 }, () => ({ x: r1(rnd() * 1080), y: r1(rnd() * 900), r: r1(1 + rnd() * 2.6), s: r1(10 + rnd() * 30), d: r1(rnd() * 6.28), a: r1(0.25 + rnd() * 0.6) }));
const flashes = Array.from({ length: 70 }, () => ({ x: Math.round(20 + rnd() * 1040), y: Math.round(515 + rnd() * 165), t: r1(3.2 + rnd() * 7.6) }));
const towers = [
  { x: 120, y: 120, t: 1.6 },
  { x: 960, y: 120, t: 1.85 },
  { x: 330, y: 70, t: 2.1 },
  { x: 750, y: 70, t: 2.35 },
];
// Close-up lamp grid (shot 1): 5×4 lamps popping on in a sweep.
const lamps = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) lamps.push({ c, r, t: r1(0.25 + (c + r) * 0.11) });
const features = [
  { img: "signings", word: "EVERY SIGNING." },
  { img: "player", word: "EVERY PLAYER." },
  { img: "team", word: "EVERY CLUB." },
  { img: "news", word: "EVERY STORY." },
];
const F0 = 4.9, FD = 0.45; // feature burst start, seconds per feature

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1350" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Saira:ital,wght@1,900&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden;background:#030303}
#root{position:relative;width:1080px;height:1350px;overflow:hidden;font-family:Archivo,sans-serif;color:#fff}
.clip{position:absolute;inset:0;overflow:hidden}
.gold-text{background:linear-gradient(100deg,#E0B860 0%,#F6D98C 35%,#FFFBEA 47%,#F6D98C 59%,#E0B860 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}
.saira{font-family:Saira,sans-serif;font-style:italic;font-weight:900}
.phone{position:absolute;border-radius:42px;padding:10px;background:linear-gradient(135deg,#F7E2A6,#9C7024 30%,#E9C56B 55%,#6E4A12 80%,#D9AE55);box-shadow:0 40px 80px rgba(0,0,0,.85),0 0 70px rgba(240,200,110,.35)}
.phone .scr{position:relative;width:100%;height:100%;border-radius:33px;overflow:hidden;background:#0B1533}
.phone .scr img{width:100%;display:block;position:absolute;left:0;top:0}
.phone .scr:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.16),transparent 35%)}
.phone .island{position:absolute;left:50%;top:20px;width:74px;height:21px;margin-left:-37px;border-radius:11px;background:#000;z-index:2}

/* shot 1: floodlight close-up */
#s1{background:radial-gradient(ellipse at 50% 40%,#16120B,#030303 70%)}
#bank{position:absolute;left:90px;top:300px;width:900px;height:720px;border-radius:26px;background:#141009;border:8px solid #6E5220;
  display:grid;grid-template-columns:repeat(5,1fr);gap:26px;padding:34px;box-shadow:0 0 0 2px #2A2010,0 40px 80px rgba(0,0,0,.8)}
#bank .lamp{position:relative;border-radius:50%;background:radial-gradient(circle at 40% 35%,#3A3222,#1A160E 70%);box-shadow:inset 0 0 0 6px #2A2216}
#bank .lamp b{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,#FFFFFF 0,#FFF4D6 30%,#FFD98A 55%,rgba(255,200,110,0) 72%);opacity:0}
#bank .lamp i{position:absolute;left:50%;top:50%;width:420px;height:420px;margin:-210px;border-radius:50%;background:radial-gradient(circle,rgba(255,240,205,.55),transparent 60%);opacity:0;mix-blend-mode:screen}
#s1flare{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(255,246,220,.9),rgba(255,214,140,.3) 35%,transparent 70%);opacity:0}

/* stadium (shots 2, 3, 6) */
#cam{position:absolute;inset:0;transform-origin:540px 760px}
.sky{position:absolute;inset:0;background:radial-gradient(ellipse 900px 520px at 50% 52%,rgba(214,168,80,.22),transparent 70%),linear-gradient(#020202,#0A0805 60%,#030303)}
.stands{position:absolute;left:-40px;right:-40px;top:500px;height:200px;background:repeating-linear-gradient(#0E0B07 0 18px,#130F09 18px 20px)}
.stands:before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.07) 1.5px,transparent 2.5px) 0 0/14px 12px}
.roof{position:absolute;left:-40px;right:-40px;top:468px;height:34px;background:linear-gradient(#1B160E,#0A0806);border-bottom:3px solid #8E6420}
.fl{position:absolute;width:5px;height:5px;margin:-2px;border-radius:50%;background:#fff;box-shadow:0 0 10px 4px rgba(255,255,255,.8),0 0 30px 10px rgba(255,230,170,.35);opacity:0}
.tower{position:absolute;width:150px;margin-left:-75px}
.tower .bank{width:150px;height:64px;border-radius:6px;background:#15110A;border:3px solid #7A5A22;display:grid;grid-template-columns:repeat(6,1fr);gap:5px;padding:6px}
.tower .bank s{border-radius:50%;background:#2A2418}
.tower .pole{width:10px;height:360px;margin:0 auto;background:linear-gradient(90deg,#3A2C14,#8E6420,#3A2C14)}
.halo{position:absolute;left:50%;top:32px;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:radial-gradient(circle,rgba(255,244,214,.85),rgba(255,214,140,.25) 25%,transparent 60%);mix-blend-mode:screen;opacity:0}
.beam{position:absolute;width:1200px;height:1100px;margin-left:-600px;transform-origin:50% 0;background:conic-gradient(from 168deg at 50% 0%,transparent 0deg,rgba(255,232,180,.13) 8deg,rgba(255,232,180,.13) 16deg,transparent 24deg);mix-blend-mode:screen;opacity:0}
.stage{position:absolute;left:-500px;right:-500px;bottom:-80px;height:1000px;perspective:800px;perspective-origin:50% 0}
.field{position:absolute;inset:0;transform:rotateX(66deg);transform-origin:50% 100%;box-shadow:inset 0 60px 60px -20px #030303;
  background:radial-gradient(ellipse 40% 50% at 50% 30%,rgba(240,200,110,.25),transparent 70%),repeating-linear-gradient(#0C120A 0 110px,#101810 110px 220px)}
.field i{position:absolute;left:0;right:0;height:6px;background:linear-gradient(90deg,transparent,#E9C56B 20%,#E9C56B 80%,transparent);box-shadow:0 0 14px rgba(240,200,110,.6)}
.posts{position:absolute;left:50%;top:440px;width:470px;height:290px;margin-left:-235px}
.posts:before,.posts:after{content:"";position:absolute;bottom:0;width:10px;height:290px;background:linear-gradient(#FFF3C4,#C8962F);border-radius:3px;box-shadow:0 0 18px rgba(240,200,110,.6)}
.posts:before{left:0}.posts:after{right:0}
.posts b{position:absolute;left:0;right:0;bottom:95px;height:10px;background:#E9C56B;border-radius:3px}
#spot{position:absolute;left:50%;top:-60px;width:700px;height:1300px;margin-left:-350px;background:conic-gradient(from 173deg at 50% 0%,transparent 0deg,rgba(255,240,205,.30) 5deg,rgba(255,240,205,.30) 9deg,transparent 14deg);mix-blend-mode:screen;opacity:0}
#pool{position:absolute;left:50%;top:1000px;width:620px;height:150px;margin-left:-310px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,236,190,.55),rgba(240,200,110,.15) 50%,transparent 72%);opacity:0}
#phoneWrap{position:absolute;left:50%;top:520px;width:250px;height:528px;margin-left:-125px;perspective:1200px;clip-path:inset(-300px -300px 0 -300px)}
#phone{inset:0}
#sheen{position:absolute;top:-30%;left:-200px;width:120px;height:160%;transform:rotate(20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);z-index:3}
.dust{position:absolute;left:0;top:0;border-radius:50%;background:#FFE7A8;box-shadow:0 0 8px rgba(255,220,140,.9)}
#fade{position:absolute;left:0;right:0;bottom:0;height:380px;background:linear-gradient(transparent,rgba(3,3,3,.9) 40%,#030303);opacity:0}
#lock{position:absolute;left:0;right:0;top:64px;text-align:center;opacity:0}
#lock img{height:46px}
#words{position:absolute;left:0;right:0;top:1062px;text-align:center}
#the{font-weight:800;font-size:28px;letter-spacing:14px;color:#E9C56B;opacity:0}
#out{font-size:160px;line-height:.95;letter-spacing:-2px;margin-top:4px;opacity:0;filter:drop-shadow(0 8px 0 rgba(0,0,0,.6)) drop-shadow(0 0 40px rgba(240,200,110,.3))}
#foot{position:absolute;left:0;right:0;bottom:40px;text-align:center;font-weight:700;font-size:28px;color:rgba(255,255,255,.88);opacity:0}
#foot b{color:#F1CF7A;font-weight:800}

/* shot 4: feature burst */
#s4{background:radial-gradient(ellipse 70% 55% at 50% 45%,#2A2113,#050403 75%)}
#s4 .rays{position:absolute;left:50%;top:50%;width:2400px;height:2400px;margin:-1200px;background:repeating-conic-gradient(rgba(240,200,110,.08) 0 6deg,transparent 6deg 18deg)}
#bigPhone{left:50%;top:150px;width:470px;height:990px;margin-left:-235px;border-radius:66px;padding:16px}
#bigPhone .scr{border-radius:52px}
#bigPhone .island{top:30px;width:120px;height:34px;margin-left:-60px;border-radius:17px}
#bigPhone .scr img{opacity:0}
.word{position:absolute;left:0;right:0;top:1150px;text-align:center;font-size:118px;line-height:1;opacity:0;filter:drop-shadow(0 6px 0 rgba(0,0,0,.6))}
#whip{position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,240,205,.0) 30%,rgba(255,240,205,.55) 50%,rgba(255,240,205,0) 70%,transparent);opacity:0}

/* shot 5 / transitions */
#flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 85%,rgba(255,240,200,.97),rgba(255,210,120,.4) 40%,transparent 75%);opacity:0;z-index:20}
#white{position:absolute;inset:0;background:#FFF6E0;opacity:0;z-index:21}
#black{position:absolute;inset:0;background:#000;z-index:22}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="11" data-width="1080" data-height="1350">

  <div id="s1" class="clip" data-start="0" data-duration="1.5" data-track-index="0">
    <div id="bank">${lamps.map((l, i) => `<div class="lamp"><i id="li${i}"></i><b id="lb${i}"></b></div>`).join("")}</div>
    <div id="s1flare"></div>
  </div>

  <div id="stadium" class="clip" data-start="1.5" data-duration="9.5" data-track-index="1">
    <div id="cam">
      <div class="sky"></div>
      ${towers.map((tw, i) => `<div class="beam" id="b${i}" style="left:${tw.x}px;top:${tw.y + 30}px;transform:rotate(${r1((540 - tw.x) / 14)}deg)"></div>`).join("")}
      ${towers.map((tw, i) => `<div class="tower" style="left:${tw.x}px;top:${tw.y}px"><div class="bank">${"<s></s>".repeat(12)}</div><div class="pole"></div><div class="halo" id="h${i}"></div></div>`).join("")}
      <div class="roof"></div>
      <div class="stands"></div>
      ${flashes.map((f, i) => `<i class="fl" id="c${i}" style="left:${f.x}px;top:${f.y}px"></i>`).join("")}
      <div class="stage"><div class="field">${[6, 22, 40, 58, 78].map((y) => `<i style="top:${y}%"></i>`).join("")}</div></div>
      <div class="posts"><b></b></div>
      <div id="pool"></div>
      <div id="spot"></div>
      <div id="phoneWrap"><div class="phone" id="phone"><div class="island"></div><div class="scr"><img src="assets/home.png"><i id="sheen"></i></div></div></div>
      ${dust.map((p, i) => `<i class="dust" id="d${i}" style="width:${r1(p.r * 2)}px;height:${r1(p.r * 2)}px"></i>`).join("")}
    </div>
    <div id="fade"></div>
    <div id="lock"><img src="assets/lockup.svg"></div>
    <div id="words"><div id="the">THE FULL SET APP</div><div id="out" class="saira gold-text">OUT NOW</div></div>
    <div id="foot">Free on the App Store · <b>fullset.au/app</b></div>
  </div>

  <div id="s4" class="clip" data-start="${F0}" data-duration="${r1(features.length * FD + 0.05)}" data-track-index="2">
    <div class="rays" id="rays4"></div>
    <div class="phone" id="bigPhone"><div class="island"></div><div class="scr">${features.map((f, i) => `<img id="fi${i}" src="assets/${f.img}.png">`).join("")}</div></div>
    ${features.map((f, i) => `<div class="word saira gold-text" id="fw${i}">${f.word}</div>`).join("")}
    <div id="whip"></div>
  </div>

  <div id="flash"></div>
  <div id="white"></div>
  <div id="black" data-layout-allow-occlusion></div>

  <audio id="sound" src="assets/sound.wav" data-start="0" data-duration="11" data-track-index="5"></audio>
</div>
<script>
window.__timelines = window.__timelines || {};
// immediateRender off: a later fromTo must not paint its start state over earlier shots.
const tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } });
const D = ${JSON.stringify(dust)}, FL = ${JSON.stringify(flashes)};

// --- shot 1: lamps pop on in a sweep, push in, flare out to the wide.
tl.set(".lamp b", { opacity: 0.08 }, 0);
tl.fromTo("#black", { opacity: 0.35 }, { opacity: 0, duration: 0.25, ease: "power1.out" }, 0);
tl.fromTo("#bank", { scale: 1.05 }, { scale: 1.22, duration: 1.5, ease: "none" }, 0);
${lamps.map((l, i) => `tl.fromTo("#lb${i}", { opacity: 0.08 }, { keyframes: [{ opacity: 1, duration: 0.05 }, { opacity: 0.55, duration: 0.04 }, { opacity: 1, duration: 0.06 }] }, ${l.t});
tl.fromTo("#li${i}", { opacity: 0 }, { opacity: 1, duration: 0.12 }, ${l.t});`).join("\n")}
tl.to("#s1flare", { opacity: 1, duration: 0.25, ease: "power2.in" }, 1.25);

// --- shot 2: wide stadium, towers bang on; camera cranes down and in.
tl.fromTo("#cam", { y: -120, scale: 1.25, filter: "brightness(0.35)" }, { y: 60, scale: 1.18, duration: 1.6, ease: "power2.out" }, 1.5);
tl.fromTo("#white", { opacity: 0.85 }, { opacity: 0, duration: 0.35, ease: "power2.out" }, 1.5);
${towers.map((tw, i) => `tl.set(["#h${i}", "#b${i}"], { opacity: 1.0 }, ${tw.t}).set("#h${i}", { opacity: 0.2 }, ${r1(tw.t + 0.06)}).set("#h${i}", { opacity: 0.9 }, ${r1(tw.t + 0.12)}).set("#h${i}", { opacity: 0.4 }, ${r1(tw.t + 0.18)}).set("#h${i}", { opacity: 0.75 }, ${r1(tw.t + 0.24)});
tl.to("#cam", { filter: "brightness(${r1(0.35 + (i + 1) * 0.16)})", duration: 0.08 }, ${tw.t});`).join("\n")}

// --- shot 3: spotlight hits halfway; the phone rises out of the turf.
tl.set("#cam", { y: 30, scale: 1.12 }, 3.1);
tl.to("#cam", { y: 0, scale: 1.04, duration: 1.8, ease: "power1.inOut" }, 3.1);
tl.fromTo(["#spot", "#pool"], { opacity: 0 }, { opacity: 1, duration: 0.12 }, 3.1);
tl.fromTo("#phone", { y: 560, rotationY: -40, rotationX: 10 }, { y: 0, duration: 1.6, ease: "power3.out", immediateRender: true }, 3.15);
tl.to("#phone", { rotationY: 0, rotationX: 0, duration: 1.6, ease: "power2.inOut" }, 3.3);
tl.fromTo("#sheen", { x: 0 }, { x: 520, duration: 0.7, ease: "power1.inOut" }, 4.1);

// --- shot 4: feature burst (whip between screens).
tl.fromTo("#rays4", { rotation: 0 }, { rotation: 40, duration: ${features.length * FD}, ease: "none" }, ${F0});
tl.fromTo("#bigPhone", { scale: 1.12 }, { scale: 1.0, duration: ${features.length * FD}, ease: "power1.out" }, ${F0});
${features.map((f, i) => {
  const s = r1(F0 + i * FD);
  return `tl.set("#fi${i}", { opacity: 1 }, ${s}).set("#fi${i}", { opacity: 0 }, ${r1(s + FD)});
tl.fromTo("#fi${i}", { y: 0 }, { y: -260, duration: ${FD}, ease: "power1.in" }, ${s});
tl.fromTo("#fw${i}", { opacity: 0, scale: 1.35, x: ${i % 2 ? 60 : -60} }, { opacity: 1, scale: 1, x: 0, duration: 0.14, ease: "power3.out" }, ${s}).set("#fw${i}", { opacity: 0 }, ${r1(s + FD)});
tl.fromTo("#whip", { opacity: 0.9, x: -500 }, { opacity: 0, x: 500, duration: 0.16, ease: "power2.out" }, ${s});`;
}).join("\n")}

// --- shot 5 → 6: back to the stadium wide, whistle, OUT NOW lands.
tl.set("#cam", { y: 0, scale: 1.0, filter: "brightness(1)" }, ${r1(F0 + features.length * FD)});
tl.set("#phone", { y: 0, rotationY: 0, rotationX: 0 }, ${r1(F0 + features.length * FD)});
tl.fromTo("#fade", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 6.7);
tl.to("#lock", { opacity: 1, duration: 0.6 }, 6.8);
tl.fromTo("#the", { opacity: 0, scaleX: 1.18 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: "power2.out" }, 6.8);
tl.fromTo("#out", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.22, ease: "power4.out" }, 7.3);
tl.fromTo("#flash", { opacity: 0.8 }, { opacity: 0, duration: 0.5, ease: "power2.out" }, 7.3);
tl.fromTo("#out", { backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0", duration: 3.2, ease: "none" }, 7.5);
tl.fromTo("#cam", { scale: 1.0 }, { scale: 1.04, duration: 3.7, ease: "none" }, 7.3);
tl.to("#foot", { opacity: 1, duration: 0.6 }, 8.1);
tl.fromTo("#sheen", { x: 0 }, { x: 520, duration: 0.8, ease: "power1.inOut" }, 8.9);
tl.to("#black", { opacity: 1, duration: 0.4 }, 10.6);

// --- dust drift and crowd camera flashes, computed from the time (seek-safe).
const dustEls = D.map((_, i) => document.getElementById("d" + i));
const flEls = FL.map((_, i) => document.getElementById("c" + i));
tl.to({}, { duration: 11, ease: "none", onUpdate: () => {
  const t = tl.time();
  const lit = Math.min(1, Math.max(0, (t - 1.6) / 0.9));
  for (let i = 0; i < D.length; i++) {
    const p = D[i], y = (p.y + t * p.s) % 900, x = p.x + Math.sin(t * 0.8 + p.d) * 14;
    dustEls[i].style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    dustEls[i].style.opacity = (p.a * lit * (0.6 + 0.4 * Math.sin(t * 3 + p.d))).toFixed(2);
  }
  for (let i = 0; i < FL.length; i++) {
    const r = (t - FL[i].t) * 5, k = r < 0 ? 0 : Math.max(0, 1 - r);
    const rep = t > 7.3 ? Math.max(0, 1 - Math.abs(((t * 1.7 + i * 0.37) % 2.3) - 0.1) * 7) : 0;
    flEls[i].style.opacity = Math.max(k, rep).toFixed(2);
  }
} }, 0);

window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(dir, "index.html"), html);
console.log(path.join(dir, "index.html"));
