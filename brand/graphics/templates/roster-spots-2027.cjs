// 2027 roster spots: top-30 players signed per club for next season and
// spots still open, from Zero Tackle's 2027 contract lists with the owner's
// rulings (docs/research/2027-rosters.md), plus the Bears' own squad page.
// node brand/graphics/templates/roster-spots-2027.cjs
const fs = require("fs");
const path = require("path");
const { accent, page } = require("../common.cjs");
// [club short, top-30 signed for 2027, note mark]
const D = [
  ["Roosters", 25], ["Cowboys", 25], ["Tigers", 27], ["Broncos", 27], ["Raiders", 27], ["Sharks", 27],
  ["Sea Eagles", 27], ["Storm", 27], ["Panthers", 27], ["Dragons", 27], ["Bears", 27],
  ["Bulldogs", 28], ["Dolphins", 28], ["Knights", 28], ["Titans", 29], ["Rabbitohs", 29], ["Warriors", 29],
  ["Eels", 30, "*"],
];
const name = (c) => (c === "Tigers" ? "Wests Tigers" : c);
const body = D.map(([c, n, m]) => {
  const open = 30 - n;
  return `<div class="row${open >= 4 ? " hot" : ""}"><span class="bar" style="background:${accent(c)}"></span><span class="name">${name(c)}${m ? `<i>${m}</i>` : ""}</span><span class="track"><span class="fill" style="width:${(n / 30) * 100}%"></span></span><span class="num signed">${n}</span><span class="num open">${open || "Full"}</span></div>`;
}).join("");
const head = `<div class="head"><span style="flex:1"></span><span style="width:110px">SIGNED</span><span style="width:110px">OPEN</span></div>`;
const css = `
.head{margin-top:18px}
.row{height:43px}
.name{width:210px;font-size:23px}
.name i{font-style:normal;color:#A855F7;margin-left:3px}
.track{flex:1;height:14px;border-radius:7px;background:rgba(255,255,255,.08);overflow:hidden;margin-right:10px}
.fill{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#7C3AED,#A855F7)}
.num{width:110px;font-variant-numeric:tabular-nums}
.signed{color:rgba(255,255,255,.62);font-size:24px}
.open{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:30px}
.row.hot .open{color:#A855F7}
`;
fs.writeFileSync(path.join(__dirname, "../out/roster-spots-2027.html"),
  page("2027 ROSTER SPOTS", "EVERY CLUB · AS OF 3 DEC 2026", "<b>Top-30 spots still open</b> for next season, most open first", head, body,
    "Signed: top-30 players contracted for 2027. Open: spots left of 30. Development and train-and-trial players not counted. Some clubs haven't said whether younger players are top 30 or development, so counts may shift. * Eels: Christopher Petrus and Ryda Talagi counted as top 30, not confirmed. Source: Full Set research and club announcements, with contract lists from Zero Tackle.", css));
