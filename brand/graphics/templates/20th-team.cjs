// "Who should be the NRL's 20th team?" (2 Jan 2027): flat question card, no photo.
// Facts from Tyson Jackson, CODE Sports. The bids aren't named officially, so
// "believed" stays, and no one bid is shown as shortlisted.
const fs = require("fs"), path = require("path");
const steps = [
  ["18", "BEARS", "2027", "#E4002B", "#fff"],
  ["19", "CHIEFS", "2028", "#FAAC1A", "#0B1533"],
  ["20", "WHO?", "2029", "#A855F7", "#fff"],
];
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.d{font-family:Saira,sans-serif;font-style:italic;font-weight:900}
.top{padding:62px 64px 0}
.k{font-weight:700;font-size:30px;color:#C99BFF}
h1{font-size:116px;line-height:.88;margin-top:14px;letter-spacing:-3px}
.steps{display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:14px;align-items:end;margin:44px 64px 0}
.s{border-radius:16px;padding:20px 26px 22px;display:flex;flex-direction:column;justify-content:flex-end}
.n{line-height:.8;letter-spacing:-4px}
.w{font-size:44px;line-height:1;margin-top:20px}
.y{font-weight:700;font-size:26px;margin-top:6px}
.bids{margin:40px 64px 0}
.bids h2{font-weight:700;font-size:30px;color:rgba(255,255,255,.75)}
.b{display:grid;grid-template-columns:96px 1fr;align-items:center;padding:20px 0;border-bottom:2px solid rgba(255,255,255,.12)}
.b:last-child{border:0}
.c{font-size:92px;line-height:.9;color:#C99BFF}
.b b{display:block;font-weight:800;font-size:36px;line-height:1.15}
.b span{display:block;font-weight:500;font-size:27px;line-height:1.3;margin-top:4px;color:rgba(255,255,255,.8)}
.cash{margin:12px 64px 0;background:#fff;color:#0B1533;border-radius:14px;padding:24px 30px;font-weight:700;font-size:31px;line-height:1.25}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.12);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}.foot span{font-weight:600;font-size:24px;color:rgba(255,255,255,.7)}
</style></head><body>
<div class="top"><div class="k">Four bids are on the shortlist</div><h1 class="d">WHO SHOULD BE<br>THE NRL’S<br>20TH TEAM?</h1></div>
<div class="steps">${steps.map(([n, w, y, bg, fg], i) => `<div class="s" style="background:${bg};color:${fg};height:${[240, 240, 326][i]}px"><div class="n d" style="font-size:${[116, 116, 190][i]}px">${n}</div><div class="w d">${w}</div><div class="y">Joins in ${y}</div></div>`).join("")}</div>
<div class="bids"><h2>Believed to be in the final four</h2>
<div class="b"><div class="c d">2</div><div><b>From New Zealand</b><span>The NRL hasn’t named the bids yet</span></div></div>
<div class="b"><div class="c d">2</div><div><b>From southeast Queensland</b><span>Toowoomba, Ipswich and Logan have all been bidding</span></div></div></div>
<div class="cash">The price of entry: $100 million up front</div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>Source: Tyson Jackson, CODE Sports</span></div></body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/20th-team.html"), html);
