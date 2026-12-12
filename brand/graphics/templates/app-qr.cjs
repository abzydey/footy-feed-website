// "Download the app" post with a QR code (12 Dec 2026). The owner liked a
// TV-style "App · Download now · QR" ad; this is Full Set's own take: night
// stadium, floodlights, a rugby league field with posts, the app icon, and
// a QR code to fullset.au/app (brand/generated/social/qr-fullset-app.svg).
// node templates/app-qr.cjs && node shot.cjs app-qr
const fs = require("fs"), path = require("path");
const qr = fs.readFileSync(path.join(__dirname, "../../generated/social/qr-fullset-app.svg"), "utf8");
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Saira:ital,wght@1,900&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html{overflow:clip}body{width:1080px;height:1350px;overflow:clip;position:relative;font-family:Archivo,sans-serif;color:#fff;
  background:radial-gradient(ellipse 900px 520px at 50% 34%,rgba(168,85,247,.30),transparent 70%),linear-gradient(#060B1E 0%,#0B1533 46%,#0B1533 100%)}
/* floodlight towers and beams */
.tower{position:absolute;top:66px;width:170px;height:74px;border-radius:10px;padding:8px;
  background:radial-gradient(circle,#fff 9px,rgba(255,255,255,.55) 11px,transparent 13px) 0 0/28.5px 29px,#2A2F4A;
  box-shadow:0 0 40px 12px rgba(255,255,255,.55),0 0 160px 50px rgba(190,150,255,.35)}
.tower.l{left:40px;transform:rotate(-8deg)} .tower.r{right:40px;transform:rotate(8deg)}
.beam{position:absolute;top:100px;width:900px;height:1300px;opacity:.20;
  background:linear-gradient(rgba(255,255,255,.9),transparent 75%);filter:blur(8px)}
.beam.l{left:-120px;clip-path:polygon(18% 0,26% 0,95% 100%,40% 100%)}
.beam.r{right:-120px;clip-path:polygon(74% 0,82% 0,60% 100%,5% 100%)}
/* crowd band */
.crowd{position:absolute;left:0;right:0;top:1010px;height:160px;opacity:.55;
  background:radial-gradient(circle,rgba(255,255,255,.35) 1.4px,transparent 2px) 0 0/14px 12px,
  linear-gradient(transparent,rgba(168,85,247,.25) 60%,transparent)}
/* field */
.stage{position:absolute;left:-200px;right:-200px;bottom:-60px;height:520px;perspective:700px}
.field{position:absolute;inset:0;transform:rotateX(62deg);transform-origin:50% 100%;
  background:repeating-linear-gradient(90deg,#1E7A3C 0 120px,#23893F 120px 240px);
  box-shadow:inset 0 120px 120px -40px rgba(6,11,30,.95)}
.field i{position:absolute;top:0;bottom:0;width:6px;background:rgba(255,255,255,.85)}
.posts{position:absolute;left:50%;top:1000px;transform:translateX(-50%);width:170px;height:170px}
.posts:before,.posts:after{content:"";position:absolute;bottom:0;width:9px;height:170px;background:#fff;border-radius:3px;box-shadow:0 0 18px rgba(255,255,255,.5)}
.posts:before{left:0}.posts:after{right:0}
.posts b{position:absolute;left:0;right:0;bottom:58px;height:9px;background:#fff;border-radius:3px}
/* content */
.wrap{position:absolute;left:0;right:0;top:112px;z-index:2;display:flex;flex-direction:column;align-items:center}
.lock{height:44px;opacity:.95}
.row{display:flex;align-items:center;gap:34px;margin-top:40px}
.icon{width:200px;height:200px;border-radius:46px;box-shadow:0 0 0 3px rgba(255,255,255,.18),0 24px 70px rgba(0,0,0,.6),0 0 80px rgba(168,85,247,.55)}
.app{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:250px;line-height:.8;letter-spacing:-6px;
  text-shadow:0 10px 0 rgba(0,0,0,.25),0 0 60px rgba(168,85,247,.45)}
.dl{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:104px;line-height:1;margin-top:26px;letter-spacing:1px;
  background:linear-gradient(#fff 35%,#C99BFF);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 6px 0 rgba(0,0,0,.35))}
.medal{margin-top:30px;width:400px;height:400px;border-radius:50%;padding:16px;
  background:conic-gradient(from 200deg,#A855F7,#E9D5FF,#7C3AED,#C084FC,#A855F7);
  box-shadow:0 0 90px rgba(168,85,247,.7),0 30px 60px rgba(0,0,0,.5)}
.medal .in{width:100%;height:100%;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center}
.medal svg{width:212px;height:212px}
.medal .url{margin-top:16px;font-weight:800;font-size:25px;color:#0B1533;letter-spacing:.5px}
.free{margin-top:18px;font-weight:700;font-size:28px;color:rgba(255,255,255,.80);text-shadow:0 2px 12px rgba(0,0,0,.8)}
</style></head><body>
<div class="beam l"></div><div class="beam r"></div>
<div class="tower l"></div><div class="tower r"></div>
<div class="crowd"></div>
<div class="stage"><div class="field">${[18, 34, 50, 66, 82].map((x) => `<i style="left:${x}%"></i>`).join("")}</div></div>
<div class="posts"><b></b></div>
<div class="wrap">
  <img class="lock" src="../../fullset-header-lockup.svg">
  <div class="row"><img class="icon" src="../../generated/appicon/appicon-1024.png"><div class="app">App</div></div>
  <div class="dl">DOWNLOAD NOW</div>
  <div class="free">Free on iPhone · No pop-up ads, ever</div>
  <div class="medal"><div class="in">${qr}<div class="url">fullset.au/app</div></div></div>
</div>
</body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/app-qr.html"), html);
console.log("out/app-qr.html");
