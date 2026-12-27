// Weekly market wrap: every tracker move announced Mon 21 – Sun 27 Dec 2026, in the
// flat look fans liked (owner, 27 Dec 2026): each deal is a strip in the colour of the
// club he's joining, with a cut-out jersey. Re-signings show the seasons the deal adds.
// Gilbert starts at once (released by the Dolphins); Pole is in the cooling-off period.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { clubs, jersey } = require("../jerseys.cjs");
// [player, from, to, [first, last] (last null = length not reported), kind]  kind: S signed, R re-signed, U development to top 30
const C = [
  ["Harry Grant", "Storm", "Titans", [2028, 2031], "S"],
  ["James Tedesco", "", "Roosters", [2028, 2028], "R"],
  ["Liam Ison", "", "Sharks", [2028, 2029], "R"],
  ["Tom Gilbert", "Dolphins", "Cowboys", [2027, 2029], "S"],
  ["Lincoln Fletcher", "", "Eels", [2027, 2027], "U"],
];
const R = [
  ["Fonua Pole", "Wests Tigers", "Bulldogs", [2028, null], "S"],
  ["Herbie Farnworth", "Dolphins", "Roosters", [2028, null], "S"],
];
const KICKER = "NRL · WEEK OF 21 – 27 DEC", WEEK = "21 to 27 December";
module.exports = { C, R, KICKER };
if (require.main !== module) return;

const out = path.join(__dirname, "../out");
fs.mkdirSync(out, { recursive: true });
cp.execFileSync("python3", ["-c", `
import sys,numpy as np
from PIL import Image
v=np.random.default_rng(5).normal(0,20,(1350,1080)); a=np.zeros((1350,1080,4),'uint8')
a[...,:3]=np.where(v>0,255,0)[...,None]; a[...,3]=np.abs(v).clip(0,60)*.5
Image.fromarray(a).save(sys.argv[1])`, path.join(out, "grain.png")]);
const HEAD = 236, FOOT = 172, DIV = 50, H = (1350 - HEAD - FOOT - (R.length ? DIV : 0)) / (C.length + R.length);
const yrs = ([a, b]) => (b == null ? `From ${a}` : a === b ? `${a}` : `${a}–${String(b).slice(2)}`);
const what = (f, t, k) => (k === "R" ? `Re-signs with the ${t}` : k === "U" ? `${t}, development deal to top 30` : `${f} to ${t}`);
const row = ([p, f, t, u, k], i) => `<div class="r" style="background:${clubs[t][1]};color:${clubs[t][2]}"><div class="j">${jersey(t, Math.min(88, H - 22), i * 7 + 3)}</div><div class="t"><b>${p}</b><span>${what(f, t, k)}</span></div><div class="y">${yrs(u)}</div></div>`;
fs.writeFileSync(path.join(out, "market-wrap.html"), `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Saira:ital,wght@1,900&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.h{height:${HEAD}px;background:#A855F7;padding:30px 52px 0}
h1{font-family:Saira;font-style:italic;font-weight:900;font-size:128px;line-height:.95;letter-spacing:-3px;margin-left:-6px;white-space:nowrap}
.h p{font-weight:700;font-size:32px;letter-spacing:-.4px;margin-top:10px}
.r{height:${H}px;display:flex;align-items:center;padding:0 52px}
.j{width:112px;flex:none;line-height:0}
.t{flex:1;min-width:0}.t b{display:block;font-weight:800;font-size:44px;line-height:1.05;letter-spacing:-1.2px}
.t span{display:block;font-weight:600;font-size:27px;margin-top:5px;letter-spacing:-.3px}
.y{font-family:Saira;font-style:italic;font-weight:900;font-size:54px;letter-spacing:-1.5px;white-space:nowrap}
.d{height:${DIV}px;padding:0 52px;display:flex;align-items:center;background:#0B1533;font-weight:700;font-size:25px}
.g{position:absolute;left:0;top:0;width:1080px;height:${1350 - FOOT}px;object-fit:cover;object-position:top}
.f{position:absolute;left:52px;right:52px;bottom:0;height:${FOOT}px}
.f p{font-weight:600;font-size:21px;color:#c9cede;padding-top:18px}
.f .l{position:absolute;left:0;bottom:36px;height:54px}
.f .s{position:absolute;right:0;bottom:34px;display:flex;align-items:center;gap:16px;font-weight:600;font-size:21px;color:#c9cede}.f .s img{height:44px}
</style></head><body>
<div class="h"><h1>MARKET WRAP</h1><p>${WEEK}. ${C.length} confirmed, ${R.length} reported.</p></div>
${C.map(row).join("")}${R.length ? `<div class="d">Reported, but not announced by the club yet</div>${R.map((r, i) => row(r, i + C.length)).join("")}` : ""}
<img class="g" src="grain.png" alt="">
<div class="f"><p>Years are the seasons each deal covers. For re-signings, the seasons added.</p><img class="l" src="../../fullset-header-lockup.svg" alt="Full Set"><div class="s">Sponsored by<img src="../../../apps/web/public/partners/house-money-wordmark.png" alt="House Money"></div></div>
</body></html>`);
