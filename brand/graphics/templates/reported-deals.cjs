// 2028 deals reported in the media but not yet announced by the clubs,
// grouped by club. node brand/graphics/templates/reported-deals.cjs → out/reported-deals.html
const fs = require("fs");
const path = require("path");
const { accent, page } = require("../common.cjs");
// [club short, full name, [[player, detail]]]
const D = [
  ["Panthers", "Penrith Panthers", [["Nathan Cleary", "Re-signing"], ["Isaah Yeo", "Re-signing"]]],
  ["Roosters", "Sydney Roosters", [["Victor Radley", "Re-signing"], ["Salesi Foketi", "Re-signing"]]],
  ["Storm", "Melbourne Storm", [["Ativalu Lisati", "Re-signing"], ["Lockyer-Azile Foliola", "Re-signing"]]],
  ["Chiefs", "PNG Chiefs", [["Caleb Navale", "From Manly"], ["Xavier Willison", "From the Broncos · cooling-off period"], ["Sean O'Sullivan", "St Helens in 2027, then PNG"]]],
  ["Rabbitohs", "South Sydney Rabbitohs", [["David Fifita", "Re-signing"]]],
  ["Dolphins", "The Dolphins", [["Connelly Lemuelu", "Re-signing"]]],
];
const total = D.reduce((a, [, , p]) => a + p.length, 0);
const body = `<div class="grid">${D.map(([c, full, ps]) => `<div class="club${c === "Chiefs" ? " chiefs" : ""}" style="--c:${accent(c)}"><div class="cn">${full}</div>${ps.map(([n, d]) => `<div class="p"><span class="pn">${n}</span><span class="pd">${d}</span></div>`).join("")}</div>`).join("")}</div>`;
const css = `
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:30px;grid-auto-flow:row dense}
.club{background:#142048;border-radius:16px;border-left:6px solid var(--c);padding:18px 22px}
.club.chiefs{grid-column:2;grid-row:2 / span 3}
.cn{font-weight:800;font-size:16px;letter-spacing:2px;text-transform:uppercase;color:var(--c);margin-bottom:8px}
.p{display:flex;flex-direction:column;padding:7px 0;border-top:1px solid rgba(255,255,255,.06)}
.p:first-of-type{border-top:none}
.pn{font-weight:700;font-size:27px}
.pd{font-weight:600;font-size:17px;color:rgba(255,255,255,.55);margin-top:2px}
`;
fs.writeFileSync(path.join(__dirname, "../out/reported-deals.html"),
  page("NOT OFFICIAL YET", "2028 DEALS · REPORTED", `<b>${total} deals reported</b> in the media, still waiting on the clubs`, "", body,
    "Reported by journalists but not yet announced by the club. Re-signing = staying at his current club. Willison's deal is in the NRL's 10-day cooling-off period.", css));
