// "App · Download now" prestige post, gold (12 Dec 2026). The owner wanted
// the classy feel of an NBA app ad, without a QR code (it's for social
// media): black and gold, arched gold roof trusses, tall stadium windows, a
// polished floor with gold field lines, and the app icon in a gold medallion.
// node templates/app-gold.cjs && node shot.cjs app-gold
const fs = require("fs"), path = require("path");

// A lattice truss along a curve: outer and inner arcs joined by zigzags.
function truss(flip) {
  // Quarter-ellipse arches from the side walls up over the top corners,
  // staying clear of the logo and the headline.
  const pts = (rx, ry, n) => Array.from({ length: n + 1 }, (_, i) => {
    const t = 0.3 + (i / n) * (Math.PI / 2 - 0.3);
    const x = 470 - rx * Math.cos(t), y = 700 - ry * Math.sin(t);
    return [flip ? 1080 - x : x, y];
  });
  const n = 20, o = pts(560, 800, n), inr = pts(505, 745, n);
  const line = (p) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  let zig = "";
  for (let i = 0; i < n; i++) zig += `M${o[i][0].toFixed(1)} ${o[i][1].toFixed(1)}L${inr[i + 1][0].toFixed(1)} ${inr[i + 1][1].toFixed(1)}M${inr[i][0].toFixed(1)} ${inr[i][1].toFixed(1)}L${o[i + 1][0].toFixed(1)} ${o[i + 1][1].toFixed(1)}`;
  return `<path d="${line(o)}" stroke-width="9"/><path d="${line(inr)}" stroke-width="9"/><path d="${zig}" stroke-width="4"/>`;
}
const windows = [90, 250, 410, 570, 730, 890].map((x, i) => {
  const h = [330, 400, 440, 440, 400, 330][i], top = 560 - h;
  return `<div class="win" style="left:${x}px;top:${top + 150}px;height:${h}px"></div>`;
}).join("");

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Saira:ital,wght@1,900&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html{overflow:clip}
body{width:1080px;height:1350px;overflow:clip;position:relative;font-family:Archivo,sans-serif;color:#fff;
  background:radial-gradient(ellipse 760px 560px at 50% 46%,rgba(212,168,83,.20),transparent 70%),linear-gradient(#050505,#0C0A07 55%,#050505)}
:root{--gold:linear-gradient(170deg,#FFF3C4 0%,#F1CF7A 22%,#C8962F 45%,#FBE3A0 62%,#A8741F 82%,#E9C56B 100%)}
/* tall arena windows, softly lit */
.win{position:absolute;width:100px;border-radius:6px;opacity:.55;
  background:linear-gradient(90deg,rgba(255,255,255,.10) 1px,transparent 1px) 0 0/25px 100%,linear-gradient(rgba(255,255,255,.10) 1px,transparent 1px) 0 0/100% 28px,linear-gradient(#3A3A3E,#1A1A1C)}
.win:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(5,5,5,0),#050505 96%)}
svg.truss{position:absolute;inset:0;width:1080px;height:1350px}
svg.truss g{fill:none;stroke:url(#g);filter:drop-shadow(0 0 10px rgba(240,200,110,.35))}
/* polished floor with gold lines */
.stage{position:absolute;left:-260px;right:-260px;bottom:-40px;height:470px;perspective:760px}
.floor{position:absolute;inset:0;transform:rotateX(64deg);transform-origin:50% 100%;
  background:radial-gradient(ellipse at 50% 40%,rgba(240,200,110,.22),transparent 60%),repeating-linear-gradient(90deg,#17130C 0 140px,#1C170E 140px 280px);
  box-shadow:inset 0 130px 120px -30px #050505}
.floor i{position:absolute;top:0;bottom:0;width:5px;background:linear-gradient(#F1CF7A,#B5822A)}
.floor u{position:absolute;left:0;right:0;height:5px;background:#D9AE55;top:42%}
.posts{position:absolute;left:50%;top:1046px;transform:translateX(-50%);width:150px;height:150px}
.posts:before,.posts:after{content:"";position:absolute;bottom:0;width:8px;height:150px;background:var(--gold);border-radius:3px;box-shadow:0 0 16px rgba(240,200,110,.45)}
.posts:before{left:0}.posts:after{right:0}
.posts b{position:absolute;left:0;right:0;bottom:52px;height:8px;background:var(--gold);border-radius:3px}
/* content */
.wrap{position:absolute;left:0;right:0;top:130px;z-index:2;display:flex;flex-direction:column;align-items:center}
.lock{height:42px}
.app{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:300px;line-height:.82;letter-spacing:-8px;margin-top:46px;padding:0 30px 0 10px;
  background:var(--gold);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 8px 0 rgba(0,0,0,.6)) drop-shadow(0 0 40px rgba(240,200,110,.25))}
.dl{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:92px;line-height:1;margin-top:18px;letter-spacing:3px;color:#fff;
  text-shadow:0 6px 0 rgba(0,0,0,.6)}
.rule{display:flex;align-items:center;gap:22px;margin-top:26px;font-weight:800;font-size:24px;letter-spacing:7px;color:#E9C56B}
.rule:before,.rule:after{content:"";width:120px;height:2px;background:linear-gradient(90deg,transparent,#E9C56B)}
.rule:after{transform:scaleX(-1)}
.medal{margin-top:44px;width:330px;height:330px;border-radius:50%;padding:14px;background:conic-gradient(from 210deg,#FBE3A0,#A8741F,#F1CF7A,#7A5214,#FFF3C4,#C8962F,#FBE3A0);
  box-shadow:0 0 80px rgba(240,200,110,.45),0 30px 60px rgba(0,0,0,.7)}
.medal .in{width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 50% 35%,#1B1B1F,#050505);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 3px rgba(0,0,0,.5)}
.medal img{width:190px;height:190px;border-radius:44px;box-shadow:0 0 0 3px #D9AE55,0 14px 40px rgba(0,0,0,.6)}
.foot{position:absolute;left:0;right:0;bottom:0;padding:70px 0 54px;background:linear-gradient(transparent,rgba(5,5,5,.92) 45%);z-index:3;text-align:center;font-weight:700;font-size:28px;color:rgba(255,255,255,.88);letter-spacing:.5px;text-shadow:0 2px 14px #000}
.foot b{color:#F1CF7A;font-weight:800}
</style></head><body>
${windows}
<svg class="truss" viewBox="0 0 1080 1350"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".4" stop-color="#D9AE55"/><stop offset=".7" stop-color="#A8741F"/><stop offset="1" stop-color="#F1CF7A"/></linearGradient></defs><g>${truss(false)}${truss(true)}</g></svg>
<div class="stage"><div class="floor">${[16, 33, 50, 67, 84].map((x) => `<i style="left:${x}%"></i>`).join("")}</div></div>
<div class="posts"><b></b></div>
<div class="wrap">
  <img class="lock" src="../../fullset-header-lockup.svg">
  <div class="app">App</div>
  <div class="dl">DOWNLOAD NOW</div>
  <div class="rule">ON THE APP STORE</div>
  <div class="medal"><div class="in"><img src="../../generated/appicon/appicon-1024.png"></div></div>
</div>
<div class="foot">Free on iPhone · <b>fullset.au/app</b></div>
</body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/app-gold.html"), html);
console.log("out/app-gold.html");
