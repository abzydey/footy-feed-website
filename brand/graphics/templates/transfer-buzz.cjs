// A day's transfer news as a two-slide Instagram carousel: one card per story,
// club colour stripe, OFFICIAL (club announced) or REPORTED tag.
// node brand/graphics/templates/transfer-buzz.cjs → out/transfer-buzz-1.html, -2.html
const fs = require("fs");
const path = require("path");
const { accent, page } = require("../common.cjs");

const DATE = "15 DECEMBER";
const NOTE = "Official: announced by the club. Reported: Isaac Issa, Fox League.";
// [club short name for the stripe, tag, headline, detail]
const SLIDES = [
  [
    ["Bulldogs", "OFFICIAL", "Rinakama re-signs to 2029", "The 20-year-old local junior winger scored seven tries with 10 line breaks in 10 games this year, averaging 177 running metres."],
    ["Knights", "REPORTED", "Knights in the box seat for Bostock", "The Dolphins star has met every club he planned to: Souths, Cronulla, the Dragons and Newcastle. His partner's Hunter ties could tip it Newcastle's way."],
    ["Storm", "REPORTED", "Storm close in on Xavier Coates", "Melbourne are closing in on an extension beyond 2027 and want to lure his younger brother Phillip from the Broncos. Both come off contract after 2027."],
  ],
  [
    ["Bulldogs", "REPORTED", "Max King tests the market", "The Bulldogs want to keep the NSW prop beyond 2027, but he's testing the open market. The Raiders are among the clubs that have shown interest."],
    ["Raiders", "REPORTED", "Raiders chase J'maine Hopgood", "After landing Liam Martin, Canberra want a middle forward and an outside back for 2028. They're likely to meet the Eels forward early in the new year."],
    ["Eels", "REPORTED", "Eels move to keep two forwards", "Parramatta have opened talks with Jack Williams over a multi-year extension and want to keep Kitione Kautoga. Both are off contract at the end of 2027."],
  ],
];

const css = `
.cards{display:flex;flex-direction:column;gap:28px;margin-top:40px}
.card{background:#142048;border-radius:18px;border-left:8px solid var(--c);padding:30px 32px 32px}
.top{display:flex;align-items:center;gap:14px}
.tag{font-weight:800;font-size:16px;letter-spacing:2.5px;padding:6px 12px;border-radius:8px}
.tag.OFFICIAL{background:#A855F7;color:#fff}
.tag.REPORTED{background:rgba(255,255,255,.09);color:rgba(255,255,255,.78)}
.club{font-weight:800;font-size:16px;letter-spacing:2.5px;text-transform:uppercase;color:var(--c)}
.h{font-weight:700;font-size:42px;line-height:1.12;margin-top:16px}
.d{font-weight:500;font-size:25px;line-height:1.42;color:rgba(255,255,255,.72);margin-top:10px}
`;

SLIDES.forEach((cards, i) => {
  const body = `<div class="cards">${cards
    .map(([c, tag, h, d]) => `<div class="card" style="--c:${accent(c)}"><div class="top"><span class="tag ${tag}">${tag}</span><span class="club">${c}</span></div><div class="h">${h}</div><div class="d">${d}</div></div>`)
    .join("")}</div>`;
  fs.writeFileSync(
    path.join(__dirname, `../out/transfer-buzz-${i + 1}.html`),
    page(i === 0 ? "TRANSFER BUZZ" : "TRANSFER BUZZ", `${DATE} · ${i + 1} OF ${SLIDES.length}`, i === 0 ? "One re-signing and the latest market moves" : "More from today's market", "", body, NOTE, css)
  );
});
