// Betting ad ban explainer (1 Jan 2027): flat text card, no photo, no betting
// brands shown. Facts from the Australian Government's betting advertising page.
const fs = require("fs"), path = require("path");
const rows = [
  ["JERSEYS", "No betting logos on uniforms"],
  ["STADIUMS", "No betting signs at the ground"],
  ["LIVE PLAY", "No betting ads during the game"],
  ["PLAYERS", "No athletes, past or present, in betting ads.<br>No celebrities or influencers either"],
];
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.top{background:#A855F7;padding:64px 64px 50px}
.k{font-weight:700;font-size:30px}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:112px;line-height:.9;margin-top:16px;letter-spacing:-2px}
.list{padding:18px 64px 0}
.r{display:grid;grid-template-columns:292px 1fr;align-items:center;min-height:136px;border-bottom:2px solid rgba(255,255,255,.12)}
.a{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:46px}
.b{font-weight:600;font-size:31px;line-height:1.25}
.but{margin:34px 64px 0;background:#fff;color:#0B1533;padding:28px 32px;border-radius:14px}
.but b{display:block;font-weight:800;font-size:33px;line-height:1.2}
.but span{display:block;font-weight:500;font-size:28px;line-height:1.35;margin-top:8px}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.12);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}.foot span{font-weight:600;font-size:24px;color:rgba(255,255,255,.7)}
</style></head><body>
<div class="top"><div class="k">New laws from today, 1 January 2027</div><h1>BETTING LOGOS<br>BANNED IN THE NRL</h1></div>
<div class="list">${rows.map(([a, b]) => `<div class="r"><div class="a">${a}</div><div class="b">${b}</div></div>`).join("")}</div>
<div class="but"><b>But you could still see some until 2031</b><span>Deals signed before 2 July 2026 can run until they expire, or the end of 2031 at the latest.</span></div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>Source: Australian Government</span></div></body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/betting-ads.html"), html);
