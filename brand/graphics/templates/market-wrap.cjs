// Weekly market wrap: every tracker move announced Mon 21 – Sun 27 Dec 2026, in the
// original navy list look (owner, 28 Dec 2026: this is the wrap's branding, keep it).
// Re-signings show the seasons the deal adds. Gilbert starts at once (released by the
// Dolphins); Pole is in the cooling-off period.
const fs = require("fs");
const { accent, page } = require("../common.cjs");
// [player, from, to (short), [first, last] (last null = length not reported), kind]  kind: S signed, R re-signed, U development deal to top 30
const C = [
  ["Harry Grant", "Storm", "Titans", [2028, 2031], "S"],
  ["James Tedesco", "", "Roosters", [2028, 2028], "R"],
  ["Liam Ison", "", "Sharks", [2028, 2029], "R"],
  ["Tom Gilbert", "Dolphins", "Cowboys", [2027, 2029], "S"],
  ["Lincoln Fletcher", "", "Eels", [2027, 2027], "U"],
];
const KICKER = "NRL · WEEK OF 21 – 27 DEC";
const R = [
  ["Fonua Pole", "Tigers", "Bulldogs", [2028, null], "S"],
  ["Herbie Farnworth", "Dolphins", "Roosters", [2028, null], "S"],
];
const name = (s) => (s === "Tigers" ? "Wests Tigers" : s);
const row = ([p, f, t, u, k], rep) => `<div class="row"><span class="bar" style="background:${accent(t)}"></span><span class="name">${p}${rep ? "<i>*</i>" : ""}</span><span class="move">${k === "R" ? `<em>Re-signed</em> ${name(t)}` : k === "U" ? `Upgraded to <b>${name(t)}</b> top 30` : `${f ? `${name(f)} <span class="ar">→</span> ` : `<span class="ar">→</span> `}<b>${name(t)}</b>`}</span><span class="until">${!u ? "TBC" : u[1] == null ? `From ${u[0]}` : u[0] === u[1] ? `${u[0]} only` : `${u[0]}–${String(u[1]).slice(2)}`}</span></div>`;
const body = `<div class="sec">CONFIRMED BY THE CLUBS <span>SEASONS</span></div>${C.map((r) => row(r, false)).join("")}
${R.length ? `<div class="sec rep">REPORTED <span>SEASONS</span></div>${R.map((r) => row(r, true)).join("")}` : ""}`;
const css = `
.wrap{padding-top:78px}
h1{font-size:92px}
.sec{display:flex;justify-content:space-between;font-weight:800;font-size:17px;letter-spacing:2.5px;color:#A855F7;margin:30px 0 10px;padding-bottom:8px;border-bottom:1.5px solid rgba(255,255,255,.1)}
.sec span{color:rgba(255,255,255,.62)}
.sec.rep{margin-top:34px}
.row{height:${Math.min(98, Math.floor((R.length ? 690 : 780) / (C.length + R.length)))}px}
.name{width:390px;font-size:${C.length + R.length < 9 ? 31 : 26}px}
.name i{font-style:normal;color:#A855F7;margin-left:3px}
.move{flex:1;font-weight:600;font-size:${C.length + R.length < 9 ? 25 : 22}px;color:rgba(255,255,255,.62)}
.move b{color:#fff;font-weight:700}
.move em{font-style:normal;color:rgba(255,255,255,.62)}
.ar{color:#A855F7;font-weight:800}
.until{width:140px;text-align:right;font-weight:700;font-size:${C.length + R.length < 9 ? 24 : 21}px;color:rgba(255,255,255,.75);font-variant-numeric:tabular-nums}
`;
// The animated version (hyperframes/market-wrap-video.cjs) reads the same data.
module.exports = { C, R, KICKER };
// Sponsor (owner, 20 Dec 2026): "Sponsored by House Money" in place of fullset.au.
const SPONSOR = `<div class="spon"><span>SPONSORED BY</span><img src="../../../apps/web/public/partners/house-money-wordmark.png" alt="House Money"></div>`;
if (require.main === module) fs.writeFileSync(require("path").join(__dirname, "../out/market-wrap.html"), page("MARKET WRAP", KICKER, `<b>${C.length + R.length} deals this week,</b> ${C.length} confirmed by the clubs`, "", body, "Seasons each deal covers; for re-signings, the seasons added. * Reported, not yet announced by the club (Pole is in the cooling-off period). Full tracker at fullset.au/signings.", css + ".spon{display:flex;flex-direction:column;align-items:flex-end;gap:9px}.spon span{font-weight:800;font-size:15px;letter-spacing:2.5px;color:rgba(255,255,255,.62)}.foot .spon img{height:46px}").replace("<span>fullset.au</span>", SPONSOR));
