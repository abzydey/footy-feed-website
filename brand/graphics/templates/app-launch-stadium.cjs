// "App out now" launch video, stadium version (12 Dec 2026), 1080×1350, 10 s.
// Same black-and-gold luxury feel as the app-gold post, set in a footy stadium
// at night (the first cut, app-launch-video.cjs, read as a jewellery ad):
// floodlights bang on tower by tower, camera flashes in the crowd, the phone
// rises out of halfway under a spotlight, then OUT NOW.
// node templates/app-launch-stadium.cjs <app-screen.png> && node video.cjs app-launch-stadium 10
const fs = require("fs"), path = require("path");

const screen = process.argv[2];
if (!screen) throw new Error("usage: node templates/app-launch-stadium.cjs <app-screen.png>");
fs.copyFileSync(screen, path.join(__dirname, "../out/app-launch-screen.png"));

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// Gold dust in the floodlight beams.
const dust = Array.from({ length: 90 }, () => ({ x: rnd() * 1080, y: rnd() * 900, r: 1 + rnd() * 2.6, s: 10 + rnd() * 30, d: rnd() * 6.28, a: 0.25 + rnd() * 0.6 }));
// Camera flashes in the stands: position and the moment each goes off.
const flashes = Array.from({ length: 70 }, () => ({ x: 20 + rnd() * 1040, y: 515 + rnd() * 165, t: 2.2 + rnd() * 7.6 }));
// Floodlight towers: x of the lamp bank, the moment it bangs on.
const towers = [
  { x: 120, y: 120, t: 0.7 },
  { x: 960, y: 120, t: 1.05 },
  { x: 330, y: 70, t: 1.4 },
  { x: 750, y: 70, t: 1.7 },
];

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Saira:ital,wght@1,900&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden;background:#030303}
body{position:relative;font-family:Archivo,sans-serif;color:#fff}
#cam{position:absolute;inset:0;transform-origin:540px 760px}
.sky{position:absolute;inset:0;background:radial-gradient(ellipse 900px 520px at 50% 52%,rgba(214,168,80,.22),transparent 70%),linear-gradient(#020202,#0A0805 60%,#030303)}
/* stands: a dark tiered bowl with the crowd */
.stands{position:absolute;left:-40px;right:-40px;top:500px;height:200px;
  background:repeating-linear-gradient(#0E0B07 0 18px,#130F09 18px 20px);clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}
.stands:before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.07) 1.5px,transparent 2.5px) 0 0/14px 12px}
.roof{position:absolute;left:-40px;right:-40px;top:468px;height:34px;background:linear-gradient(#1B160E,#0A0806);border-bottom:3px solid #8E6420}
#fl i{position:absolute;width:5px;height:5px;margin:-2px;border-radius:50%;background:#fff;box-shadow:0 0 10px 4px rgba(255,255,255,.8),0 0 30px 10px rgba(255,230,170,.35)}
/* floodlight towers */
.tower{position:absolute;width:150px;margin-left:-75px}
.tower .bank{width:150px;height:64px;border-radius:6px;background:#15110A;border:3px solid #7A5A22;
  display:grid;grid-template-columns:repeat(6,1fr);gap:5px;padding:6px}
.tower .bank s{border-radius:50%;background:#2A2418}
.tower .pole{width:10px;height:360px;margin:0 auto;background:linear-gradient(90deg,#3A2C14,#8E6420,#3A2C14)}
.tower .halo{position:absolute;left:50%;top:32px;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;
  background:radial-gradient(circle,rgba(255,244,214,.85),rgba(255,214,140,.25) 25%,transparent 60%);mix-blend-mode:screen}
.beam{position:absolute;top:30px;width:1200px;height:1100px;margin-left:-600px;transform-origin:50% 0;
  background:conic-gradient(from 168deg at 50% 0%,transparent 0deg,rgba(255,232,180,.13) 8deg,rgba(255,232,180,.13) 16deg,transparent 24deg);mix-blend-mode:screen}
/* the field */
.stage{position:absolute;left:-500px;right:-500px;bottom:-80px;height:1000px;perspective:800px;perspective-origin:50% 0}
.field{position:absolute;inset:0;transform:rotateX(66deg);transform-origin:50% 100%;box-shadow:inset 0 60px 60px -20px #030303;
  background:radial-gradient(ellipse 40% 50% at 50% 30%,rgba(240,200,110,.25),transparent 70%),repeating-linear-gradient(#0C120A 0 110px,#101810 110px 220px)}
.field i{position:absolute;left:0;right:0;height:6px;background:linear-gradient(90deg,transparent,#E9C56B 20%,#E9C56B 80%,transparent);box-shadow:0 0 14px rgba(240,200,110,.6)}
.field u{position:absolute;top:0;bottom:0;width:6px;background:#D9AE55;box-shadow:0 0 14px rgba(240,200,110,.6)}
.posts{position:absolute;left:50%;top:440px;width:470px;height:290px;margin-left:-235px}
.posts:before,.posts:after{content:"";position:absolute;bottom:0;width:10px;height:290px;background:linear-gradient(#FFF3C4,#C8962F);border-radius:3px;box-shadow:0 0 18px rgba(240,200,110,.6)}
.posts:before{left:0}.posts:after{right:0}
.posts b{position:absolute;left:0;right:0;bottom:95px;height:10px;background:#E9C56B;border-radius:3px}
/* spotlight + phone */
#spot{position:absolute;left:50%;top:-60px;width:700px;height:1300px;margin-left:-350px;
  background:conic-gradient(from 173deg at 50% 0%,transparent 0deg,rgba(255,240,205,.30) 5deg,rgba(255,240,205,.30) 9deg,transparent 14deg);mix-blend-mode:screen}
#pool{position:absolute;left:50%;top:1000px;width:620px;height:150px;margin-left:-310px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,236,190,.55),rgba(240,200,110,.15) 50%,transparent 72%)}
#phoneWrap{position:absolute;left:50%;top:520px;width:250px;height:528px;margin-left:-125px;perspective:1200px;clip-path:inset(-300px -300px 0 -300px)}
#phone{position:absolute;inset:0;border-radius:42px;padding:10px;background:linear-gradient(135deg,#F7E2A6,#9C7024 30%,#E9C56B 55%,#6E4A12 80%,#D9AE55);box-shadow:0 40px 80px rgba(0,0,0,.85),0 0 70px rgba(240,200,110,.35)}
#phone .scr{position:relative;width:100%;height:100%;border-radius:33px;overflow:hidden;background:#0B1533}
#phone .scr img{width:100%;display:block}
#phone .scr:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.18),transparent 35%)}
#phone .island{position:absolute;left:50%;top:20px;width:74px;height:21px;margin-left:-37px;border-radius:11px;background:#000;z-index:2}
#sheen{position:absolute;top:-30%;width:120px;height:160%;transform:rotate(20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);z-index:3}
#dust i{position:absolute;border-radius:50%;background:#FFE7A8;box-shadow:0 0 8px rgba(255,220,140,.9)}
/* words */
#lock{position:absolute;left:0;right:0;top:64px;text-align:center}
#lock img{height:46px}
#fade{position:absolute;left:0;right:0;bottom:0;height:360px;background:linear-gradient(transparent,rgba(3,3,3,.9) 40%,#030303)}
#words{position:absolute;left:0;right:0;top:1062px;text-align:center}
.the{font-weight:800;font-size:28px;letter-spacing:14px;color:#E9C56B}
.out{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:160px;line-height:.95;letter-spacing:-2px;margin-top:4px;
  background:linear-gradient(100deg,#E0B860 0%,#F6D98C 35%,#FFFBEA 47%,#F6D98C 59%,#E0B860 100%);background-size:300% 100%;-webkit-background-clip:text;color:transparent;
  filter:drop-shadow(0 8px 0 rgba(0,0,0,.6)) drop-shadow(0 0 40px rgba(240,200,110,.3))}
#foot{position:absolute;left:0;right:0;bottom:40px;text-align:center;font-weight:700;font-size:27px;color:rgba(255,255,255,.88)}
#foot b{color:#F1CF7A;font-weight:800}
#flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 85%,rgba(255,240,200,.95),rgba(255,210,120,.35) 40%,transparent 75%);opacity:0}
#black{position:absolute;inset:0;background:#000}
</style></head><body>
<div id="cam">
  <div class="sky"></div>
  ${towers.map((tw, i) => `<div class="beam" id="b${i}" style="left:${tw.x}px;top:${tw.y + 30}px;transform:rotate(${(540 - tw.x) / 14}deg)"></div>`).join("")}
  ${towers.map((tw, i) => `<div class="tower" style="left:${tw.x}px;top:${tw.y}px"><div class="bank">${"<s></s>".repeat(12)}</div><div class="pole"></div><div class="halo" id="h${i}"></div></div>`).join("")}
  <div class="roof"></div>
  <div class="stands"></div>
  <div id="fl">${flashes.map((f, i) => `<i id="c${i}" style="left:${f.x.toFixed(0)}px;top:${f.y.toFixed(0)}px"></i>`).join("")}</div>
  <div class="stage"><div class="field">
    ${[6, 22, 40, 58, 78].map((y) => `<i style="top:${y}%"></i>`).join("")}
  </div></div>
  <div class="posts"><b></b></div>
  <div id="pool"></div>
  <div id="spot"></div>
  <div id="phoneWrap"><div id="phone"><div class="island"></div><div class="scr"><img src="app-launch-screen.png"><i id="sheen"></i></div></div></div>
  <div id="dust">${dust.map((p, i) => `<i id="d${i}" style="width:${(p.r * 2).toFixed(1)}px;height:${(p.r * 2).toFixed(1)}px"></i>`).join("")}</div>
</div>
<div id="fade"></div>
<div id="lock"><img src="../../fullset-header-lockup.svg"></div>
<div id="words"><div class="the" id="the">THE FULL SET APP</div><div class="out" id="out">OUT NOW</div></div>
<div id="foot">Free on the App Store · <b>fullset.au/app</b></div>
<div id="flash"></div>
<div id="black"></div>
<script>
const D = ${JSON.stringify(dust)}, F = ${JSON.stringify(flashes)}, T = ${JSON.stringify(towers)};
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp(x); return x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2; };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const $ = (id) => document.getElementById(id);
window.setT = (t) => {
  $("black").style.opacity = 1 - ease(seg(t, 0.1, 0.6)) * 0.9;
  // Each floodlight bangs on: a hard flash, a flicker, then steady.
  let lit = 0;
  T.forEach((tw, i) => {
    const k = t - tw.t;
    const v = k < 0 ? 0 : k < 0.06 ? 1.6 : k < 0.12 ? 0.3 : k < 0.2 ? 1.2 : k < 0.26 ? 0.6 : 1;
    lit += Math.min(1, v) / T.length;
    $("h" + i).style.opacity = Math.min(1.6, v) * 0.75;
    $("b" + i).style.opacity = Math.min(1, v);
  });
  $("cam").style.filter = "brightness(" + (0.35 + lit * 0.65) + ")";
  // Camera: low and close, rising and pulling back (0.3–6.5 s).
  const c = ease(seg(t, 0.3, 6.5));
  $("cam").style.transform = "translateY(" + (60 - 60 * c) + "px) scale(" + (1.35 - 0.35 * c) + ")";
  // Spotlight hits halfway (2.2 s); the phone rises out of the field and turns to us.
  const sp = t < 2.2 ? 0 : t < 2.28 ? 1.3 : ease(seg(t, 2.28, 2.6));
  $("spot").style.opacity = sp; $("pool").style.opacity = sp;
  const up = ease(seg(t, 2.4, 4.4)), turn = ease(seg(t, 3.0, 5.6));
  $("phone").style.transform = "translateY(" + (560 - 560 * up) + "px) rotateY(" + (-40 + 40 * turn) + "deg) rotateX(" + (10 - 10 * turn) + "deg)";
  $("phone").style.opacity = clamp(up * 4);
  const sw = t < 7 ? seg(t, 5.2, 6.0) : seg(t, 8.6, 9.4);
  $("sheen").style.left = (-200 + sw * 520) + "px";
  // Crowd camera flashes, faster once the phone is up.
  F.forEach((f, i) => {
    const r = (t - f.t) * 5, k = r < 0 ? 0 : Math.max(0, 1 - r);
    const rep = t > 7 ? Math.max(0, 1 - Math.abs(((t * 1.7 + i * 0.37) % 2.3) - 0.1) * 7) : 0;
    $("c" + i).style.opacity = Math.max(k, rep).toFixed(2);
  });
  for (let i = 0; i < D.length; i++) {
    const p = D[i], y = (p.y + t * p.s) % 900, x = p.x + Math.sin(t * 0.8 + p.d) * 14;
    const el = $("d" + i);
    el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    el.style.opacity = (p.a * lit * (0.6 + 0.4 * Math.sin(t * 3 + p.d))).toFixed(2);
  }
  // Words.
  $("lock").style.opacity = ease(seg(t, 1.8, 2.8));
  const w1 = ease(seg(t, 6.0, 6.8)), w2 = ease(seg(t, 6.6, 7.4));
  $("the").style.opacity = w1; $("the").style.letterSpacing = (30 - 16 * w1) + "px";
  $("out").style.opacity = w2; $("out").style.transform = "scale(" + (1.3 - 0.3 * w2) + ")";
  $("out").style.backgroundPosition = (100 - 100 * seg(t, 7.0, 9.8)) + "% 0";
  $("foot").style.opacity = ease(seg(t, 7.8, 8.6));
  $("fade").style.opacity = ease(seg(t, 5.6, 6.6));
  $("flash").style.opacity = (Math.max(0, 1 - Math.abs(t - 7.1) / 0.3) * 0.7).toFixed(3);
};
setT(0);
</script>
</body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/app-launch-stadium.html"), html);
console.log("out/app-launch-stadium.html");
