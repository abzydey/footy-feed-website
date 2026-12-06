// Weekly market wrap: every tracker move announced Mon 30 Nov – Sun 6 Dec 2026
// (Sean O'Sullivan's St Helens stopgap and Chiefs report left out, owner).
const fs = require("fs");
const { accent, page } = require("../common.cjs");
// [player, from, to (short), [first, last] (last null = length not reported), kind]  kind: S signed, R re-signed
const C = [
  ["Xavier Willison", "Broncos", "Chiefs", [2028, 2030], "S"],
  ["Josh Addo-Carr", "Eels", "Tigers", [2027, 2028], "S"],
  ["Jamal Fogarty", "Sea Eagles", "St Helens", [2027, 2029], "S"],
  ["Sua Fa'alogo", "", "Storm", [2028, 2031], "R"],
  ["Moses Leota", "", "Panthers", [2028, 2030], "R"],
  ["Isaah Yeo", "", "Panthers", [2028, 2030], "R"],
  ["Ativalu Lisati", "", "Storm", [2028, 2030], "R"],
  ["Teig Wilton", "", "Sharks", [2028, 2030], "R"],
  ["Salesi Foketi", "", "Roosters", [2028, 2029], "R"],
  ["Sebastian Su'a", "", "Dolphins", [2028, 2028], "R"],
  ["Tony Sukkar", "", "Tigers", [2027, 2028], "R"],
];
const R = [
  ["Deine Mariner", "Broncos", "Chiefs", [2029, null], "S"],
];
const name = (s) => (s === "Tigers" ? "Wests Tigers" : s);
const row = ([p, f, t, u, k], rep) => `<div class="row"><span class="bar" style="background:${accent(t)}"></span><span class="name">${p}${rep ? "<i>*</i>" : ""}</span><span class="move">${k === "R" ? `<em>Re-signed</em> ${name(t)}` : `${f ? `${name(f)} <span class="ar">→</span> ` : `<span class="ar">→</span> `}<b>${name(t)}</b>`}</span><span class="until">${!u ? "TBC" : u[1] == null ? `From ${u[0]}` : u[0] === u[1] ? `${u[0]} only` : `${u[0]}–${String(u[1]).slice(2)}`}</span></div>`;
const body = `<div class="sec">CONFIRMED BY THE CLUBS <span>SEASONS</span></div>${C.map((r) => row(r, false)).join("")}
<div class="sec rep">REPORTED <span>SEASONS</span></div>${R.map((r) => row(r, true)).join("")}`;
const css = `
.wrap{padding-top:78px}
h1{font-size:92px}
.sec{display:flex;justify-content:space-between;font-weight:800;font-size:17px;letter-spacing:2.5px;color:#A855F7;margin:36px 0 10px;padding-bottom:8px;border-bottom:1.5px solid rgba(255,255,255,.1)}
.sec span{color:rgba(255,255,255,.62)}
.sec.rep{margin-top:34px}
.row{height:54px}
.name{width:390px;font-size:26px}
.name i{font-style:normal;color:#A855F7;margin-left:3px}
.move{flex:1;font-weight:600;font-size:22px;color:rgba(255,255,255,.62)}
.move b{color:#fff;font-weight:700}
.move em{font-style:normal;color:rgba(255,255,255,.62)}
.ar{color:#A855F7;font-weight:800}
.until{width:140px;text-align:right;font-weight:700;font-size:21px;color:rgba(255,255,255,.75);font-variant-numeric:tabular-nums}
`;
fs.writeFileSync(require("path").join(__dirname, "../out/market-wrap.html"), page("MARKET WRAP", "NRL · WEEK OF 30 NOV – 6 DEC", "<b>12 deals this week,</b> eight of them re-signings", "", body, "* Reported in the media, not yet announced by the club; contract length not reported. Seasons each deal covers. Full tracker at fullset.au/signings.", css));
