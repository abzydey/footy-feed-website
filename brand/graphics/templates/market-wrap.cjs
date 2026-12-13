// Weekly market wrap: every tracker move announced Mon 7 – Sun 13 Dec 2026, plus Utoikamanu (Mon 14 Dec, owner)
// (all confirmed by the clubs; Latu's and Salesa-Leaumoana's releases folded
// into their new deals). Re-signings show the new seasons the deal adds.
const fs = require("fs");
const { accent, page } = require("../common.cjs");
// [player, from, to (short), [first, last] (last null = length not reported), kind]  kind: S signed, R re-signed
const C = [
  ["Cameron Munster", "Storm", "Rabbitohs", [2028, 2029], "S"],
  ["Bradman Best", "Knights", "Eels", [2028, 2031], "S"],
  ["Stefano Utoikamanu", "Storm", "Roosters", [2028, 2031], "S"],
  ["Liam Martin", "Panthers", "Raiders", [2028, 2030], "S"],
  ["Blaize Talagi", "Panthers", "Cowboys", [2028, 2030], "S"],
  ["Caleb Navale", "Sea Eagles", "Chiefs", [2028, 2030], "S"],
  ["Finau Latu", "Bulldogs", "Knights", [2027, 2029], "S"],
  ["Elijah Salesa-Leaumoana", "Knights", "Titans", [2027, 2029], "S"],
  ["Braydon Trindall", "", "Sharks", [2029, 2031], "R"],
  ["Isaiah Papali'i", "", "Panthers", [2028, 2030], "R"],
  ["Tom Trbojevic", "", "Sea Eagles", [2028, 2029], "R"],
  ["Ben Trbojevic", "", "Sea Eagles", [2028, 2029], "R"],
  ["David Fifita", "", "Rabbitohs", [2028, 2029], "R"],
  ["Gairo Voro", "", "Chiefs", [2028, 2029], "R"],
  ["Josh Patston", "", "Titans", [2028, 2028], "R"],
  ["Bunty Afoa", "", "Tigers", [2027, 2027], "R"],
];
const R = [];
const name = (s) => (s === "Tigers" ? "Wests Tigers" : s);
const row = ([p, f, t, u, k], rep) => `<div class="row"><span class="bar" style="background:${accent(t)}"></span><span class="name">${p}${rep ? "<i>*</i>" : ""}</span><span class="move">${k === "R" ? `<em>Re-signed</em> ${name(t)}` : `${f ? `${name(f)} <span class="ar">→</span> ` : `<span class="ar">→</span> `}<b>${name(t)}</b>`}</span><span class="until">${!u ? "TBC" : u[1] == null ? `From ${u[0]}` : u[0] === u[1] ? `${u[0]} only` : `${u[0]}–${String(u[1]).slice(2)}`}</span></div>`;
const body = `<div class="sec">CONFIRMED BY THE CLUBS <span>SEASONS</span></div>${C.map((r) => row(r, false)).join("")}
${R.length ? `<div class="sec rep">REPORTED <span>SEASONS</span></div>${R.map((r) => row(r, true)).join("")}` : ""}`;
const css = `
.wrap{padding-top:78px}
h1{font-size:92px}
.sec{display:flex;justify-content:space-between;font-weight:800;font-size:17px;letter-spacing:2.5px;color:#A855F7;margin:30px 0 10px;padding-bottom:8px;border-bottom:1.5px solid rgba(255,255,255,.1)}
.sec span{color:rgba(255,255,255,.62)}
.sec.rep{margin-top:34px}
.row{height:51px}
.name{width:390px;font-size:26px}
.name i{font-style:normal;color:#A855F7;margin-left:3px}
.move{flex:1;font-weight:600;font-size:22px;color:rgba(255,255,255,.62)}
.move b{color:#fff;font-weight:700}
.move em{font-style:normal;color:rgba(255,255,255,.62)}
.ar{color:#A855F7;font-weight:800}
.until{width:140px;text-align:right;font-weight:700;font-size:21px;color:rgba(255,255,255,.75);font-variant-numeric:tabular-nums}
`;
fs.writeFileSync(require("path").join(__dirname, "../out/market-wrap.html"), page("MARKET WRAP", "NRL · WEEK OF 7 – 14 DEC", "<b>16 deals this week,</b> all confirmed by the clubs", "", body, "Seasons each deal covers; for re-signings, the seasons added. Full tracker at fullset.au/signings.", css));
