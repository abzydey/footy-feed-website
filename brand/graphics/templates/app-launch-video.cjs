// "App out now" launch video (12 Dec 2026), 1080×1350, 10 s. The owner liked
// a Cartier window-display ad: a gold display case in the dark, light coming
// on, gold dust, the jewel revealed. Here the jewel is the phone with the app
// on screen. The page exposes setT(seconds); video.cjs steps it frame by
// frame and joins the frames with ffmpeg. No audio: add a sound in Instagram.
// node templates/app-launch-video.cjs <app-screen.png> && node video.cjs app-launch-video 10
const fs = require("fs"), path = require("path");

const screen = process.argv[2];
if (!screen) throw new Error("usage: node templates/app-launch-video.cjs <app-screen.png>");
fs.copyFileSync(screen, path.join(__dirname, "../out/app-launch-screen.png"));

// Gold dust: fixed random positions, so every render is the same.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const dust = Array.from({ length: 110 }, () => ({ x: rnd() * 1080, y: rnd() * 1350, r: 1 + rnd() * 3.2, s: 12 + rnd() * 40, d: rnd() * 6.28, a: 0.25 + rnd() * 0.7 }));

// The arched gold grille on the back wall of the case.
const arches = [0, 1, 2, 3].map((i) => {
  const rx = 230 - i * 42, ry = 250 - i * 46;
  return `<path d="M${540 - rx} 640 V${400 - ry * 0.0} A${rx} ${ry} 0 0 1 ${540 + rx} 400 V640" />`;
}).join("");
const spokes = [-60, -35, -12, 12, 35, 60].map((a) => {
  const r = (a * Math.PI) / 180;
  return `<line x1="540" y1="400" x2="${(540 + Math.sin(r) * 230).toFixed(1)}" y2="${(400 - Math.cos(r) * 250).toFixed(1)}" />`;
}).join("");

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Saira:ital,wght@1,900&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden;background:#030303}
body{position:relative;font-family:Archivo,sans-serif;color:#fff}
:root{--gold:linear-gradient(170deg,#FFF3C4 0%,#F1CF7A 22%,#C8962F 45%,#FBE3A0 62%,#A8741F 82%,#E9C56B 100%)}
#cam{position:absolute;inset:0;transform-origin:540px 560px}
.glow{position:absolute;inset:0;background:radial-gradient(ellipse 620px 520px at 50% 42%,rgba(214,168,80,.28),transparent 70%)}
/* the display case */
#case{position:absolute;left:150px;top:180px;width:780px;height:760px}
.back{position:absolute;inset:26px;background:radial-gradient(ellipse 70% 60% at 50% 35%,#2A2216,#0B0907 75%);overflow:hidden}
.back svg{position:absolute;left:-150px;top:-180px;width:1080px;height:1350px}
.back svg g{fill:none;stroke:url(#gg);stroke-width:7;filter:drop-shadow(0 0 8px rgba(240,200,110,.4))}
.rays{position:absolute;left:50%;top:-40px;width:900px;height:900px;margin-left:-450px;
  background:conic-gradient(from 160deg at 50% 0%,transparent 0deg,rgba(255,230,170,.16) 6deg,transparent 12deg,transparent 20deg,rgba(255,230,170,.12) 26deg,transparent 31deg,transparent 38deg,rgba(255,230,170,.18) 44deg,transparent 50deg);mix-blend-mode:screen}
.lamp{position:absolute;left:60px;right:60px;top:30px;height:10px;border-radius:5px;background:#FFF1C8;box-shadow:0 0 30px 10px rgba(255,225,150,.6),0 0 120px 40px rgba(255,210,120,.25)}
.frame{position:absolute;inset:0;border:26px solid transparent;border-image:linear-gradient(160deg,#FFF3C4,#C8962F 30%,#7A5214 50%,#F1CF7A 70%,#A8741F) 1;box-shadow:0 0 60px rgba(240,200,110,.25)}
.plaque{position:absolute;left:50%;top:-74px;transform:translateX(-50%);height:74px;width:420px;background:linear-gradient(#17120B,#0B0906);border:3px solid #C8962F;border-bottom:none;display:flex;align-items:center;justify-content:center}
.plaque img{height:34px}
.base{position:absolute;left:-30px;right:-30px;bottom:-60px;height:60px;background:linear-gradient(#1A140C,#060504);border-top:4px solid #D9AE55}
.sheen{position:absolute;inset:26px;overflow:hidden;pointer-events:none}
.sheen i{position:absolute;top:-40%;width:180px;height:180%;transform:rotate(22deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent)}
/* pedestal + phone */
.ped{position:absolute;left:50%;bottom:26px;width:340px;height:120px;margin-left:-170px;background:linear-gradient(#1D1810,#0A0806);border-top:5px solid #E9C56B;box-shadow:0 -10px 40px rgba(240,200,110,.15)}
#phoneWrap{position:absolute;left:50%;bottom:142px;width:236px;height:498px;margin-left:-118px;perspective:1200px}
#phone{position:absolute;inset:0;border-radius:40px;padding:9px;background:linear-gradient(135deg,#F7E2A6,#9C7024 30%,#E9C56B 55%,#6E4A12 80%,#D9AE55);box-shadow:0 30px 70px rgba(0,0,0,.8),0 0 60px rgba(240,200,110,.3)}
#phone .scr{position:relative;width:100%;height:100%;border-radius:31px;overflow:hidden;background:#0B1533}
#phone .scr img{width:100%;display:block}
#phone .scr:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.18),transparent 35%)}
#phone .island{position:absolute;left:50%;top:19px;width:70px;height:20px;margin-left:-35px;border-radius:10px;background:#000;z-index:2}
.reflect{position:absolute;left:50%;bottom:32px;width:300px;height:60px;margin-left:-140px;background:radial-gradient(ellipse at 50% 0%,rgba(240,200,110,.35),transparent 70%)}
/* dust */
#dust i{position:absolute;border-radius:50%;background:#FFE7A8;box-shadow:0 0 8px rgba(255,220,140,.9)}
/* words */
#top{position:absolute;left:0;right:0;top:66px;text-align:center}
#top img{height:46px}
#words{position:absolute;left:0;right:0;top:1000px;text-align:center}
.the{font-weight:800;font-size:30px;letter-spacing:14px;color:#E9C56B}
.out{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:168px;line-height:.95;letter-spacing:-2px;margin-top:6px;
  background:linear-gradient(100deg,#E0B860 0%,#F6D98C 35%,#FFFBEA 47%,#F6D98C 59%,#E0B860 100%);background-size:300% 100%;-webkit-background-clip:text;color:transparent;
  filter:drop-shadow(0 8px 0 rgba(0,0,0,.6)) drop-shadow(0 0 40px rgba(240,200,110,.3))}
#foot{position:absolute;left:0;right:0;bottom:56px;text-align:center;font-weight:700;font-size:28px;color:rgba(255,255,255,.88)}
#foot b{color:#F1CF7A;font-weight:800}
#black{position:absolute;inset:0;background:#000;pointer-events:none}
#flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 80%,rgba(255,240,200,.95),rgba(255,210,120,.35) 40%,transparent 75%);opacity:0;pointer-events:none}
#flares b{position:absolute;width:160px;height:160px;margin:-80px 0 0 -80px;opacity:0;
  background:radial-gradient(circle,#fff 0 3px,rgba(255,230,160,.9) 4px,transparent 24px),linear-gradient(90deg,transparent 0,rgba(255,240,200,.95) 50%,transparent 100%) 50% 50%/100% 2px no-repeat,linear-gradient(transparent 0,rgba(255,240,200,.95) 50%,transparent 100%) 50% 50%/2px 100% no-repeat}
</style></head><body>
<div id="cam">
  <div class="glow" id="glow"></div>
  <div id="case">
    <div class="back" id="back">
      <svg viewBox="0 0 1080 1350"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#C8962F"/><stop offset="1" stop-color="#F1CF7A"/></linearGradient></defs><g>${arches}${spokes}</g></svg>
      <div class="rays" id="rays"></div>
      <div class="lamp" id="lamp"></div>
    </div>
    <div class="reflect" id="reflect"></div>
    <div class="ped"></div>
    <div id="phoneWrap"><div id="phone"><div class="island"></div><div class="scr"><img src="app-launch-screen.png"></div></div></div>
    <div class="sheen"><i id="sheen"></i></div>
    <div class="frame" id="frame"></div>
    <div class="plaque"><img src="../../fullset-header-lockup.svg"></div>
    <div class="base"></div>
  </div>
  <div id="flares">${[[150,180],[930,180],[150,940],[930,940]].map(([x,y],i)=>`<b id="f${i}" style="left:${x}px;top:${y}px"></b>`).join("")}</div>
  <div id="dust">${dust.map((p, i) => `<i id="d${i}" style="width:${(p.r * 2).toFixed(1)}px;height:${(p.r * 2).toFixed(1)}px"></i>`).join("")}</div>
</div>
<div id="words"><div class="the" id="the">THE FULL SET APP</div><div class="out" id="out">OUT NOW</div></div>
<div id="foot">Free on the App Store · <b>fullset.au/app</b></div>
<div id="flash"></div>
<div id="black"></div>
<script>
const D = ${JSON.stringify(dust)};
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp(x); return x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2; };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const $ = (id) => document.getElementById(id);
window.setT = (t) => {
  // 0–1.2 s: dark; the case lights flicker on.
  const on = t < 0.6 ? 0 : t < 0.75 ? 0.6 : t < 0.85 ? 0.15 : t < 1.0 ? 0.8 : t < 1.08 ? 0.4 : ease(seg(t, 1.08, 1.8));
  $("black").style.opacity = 1 - ease(seg(t, 0.1, 0.7)) * 0.85 - on * 0.15;
  $("lamp").style.opacity = on;
  $("rays").style.opacity = on * (0.75 + 0.25 * Math.sin(t * 1.7));
  $("glow").style.opacity = on;
  $("back").style.filter = "brightness(" + (0.25 + on * 0.75) + ")";
  $("frame").style.filter = "brightness(" + (0.35 + on * 0.65) + ")";
  // Camera: starts close on the case, pulls back to show the words (0.5–6.5 s).
  const c = ease(seg(t, 0.5, 6.5));
  $("cam").style.transform = "translateY(" + (90 - 90 * c) + "px) scale(" + (1.42 - 0.42 * c) + ")";
  // Phone rises (1.8–3.8 s) and turns to face us (2.6–5.4 s).
  const up = ease(seg(t, 1.8, 3.8)), turn = ease(seg(t, 2.6, 5.4));
  $("phone").style.transform = "translateY(" + (420 - 420 * up) + "px) rotateY(" + (-38 + 38 * turn) + "deg) rotateX(" + (8 - 8 * turn) + "deg)";
  $("phone").style.opacity = clamp(up * 3);
  $("reflect").style.opacity = up * on;
  // Light sweeps across the glass (5.2 s and 8.6 s).
  const sw = t < 7 ? seg(t, 5.0, 6.0) : seg(t, 8.4, 9.3);
  $("sheen").style.left = (-260 + sw * 1100) + "px";
  // Gold dust drifting down.
  for (let i = 0; i < D.length; i++) {
    const p = D[i], el = $("d" + i);
    const y = (p.y + t * p.s) % 1350, x = p.x + Math.sin(t * 0.8 + p.d) * 14;
    el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    el.style.opacity = (p.a * (0.35 + 0.65 * on) * (0.6 + 0.4 * Math.sin(t * 3 + p.d))).toFixed(2);
  }
  // Words: logo early, then THE FULL SET APP, then OUT NOW with a shimmer.
  const w1 = ease(seg(t, 6.0, 6.8)), w2 = ease(seg(t, 6.6, 7.5));
  $("the").style.opacity = w1; $("the").style.letterSpacing = (30 - 16 * w1) + "px";
  $("out").style.opacity = w2; $("out").style.transform = "scale(" + (1.25 - 0.25 * w2) + ")";
  $("out").style.backgroundPosition = (100 - 100 * seg(t, 7.0, 9.6)) + "% 0";
  $("foot").style.opacity = ease(seg(t, 7.8, 8.6));
  // OUT NOW lands with a flash; the case corners glint in turn.
  $("flash").style.opacity = (Math.max(0, 1 - Math.abs(t - 7.15) / 0.35) * 0.75).toFixed(3);
  for (let i = 0; i < 4; i++) {
    const k = Math.max(0, 1 - Math.abs(t - (3.9 + i * 0.35)) / 0.3) + Math.max(0, 1 - Math.abs(t - (8.2 + i * 0.3)) / 0.3);
    $("f" + i).style.opacity = Math.min(1, k).toFixed(3);
    $("f" + i).style.transform = "rotate(" + (t * 40) + "deg) scale(" + (0.6 + 0.6 * Math.min(1, k)) + ")";
  }
};
setT(0);
</script>
</body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/app-launch-video.html"), html);
console.log("out/app-launch-video.html");
