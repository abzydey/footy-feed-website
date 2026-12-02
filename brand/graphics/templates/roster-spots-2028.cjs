// 2028 roster spots: top-30 players signed per club (from the 2028 roster
// article, updated since), spots still open, and development deals already
// signed for 2028. node brand/graphics/templates/roster-spots-2028.cjs
const fs = require("fs");
const path = require("path");
const { accent, page } = require("../common.cjs");
// [club short, top-30 signed for 2028, development players signed for 2028]
const D = [
  ["Roosters", 12, 0], ["Chiefs", 13, null], ["Rabbitohs", 13, 0], ["Broncos", 14, 0], ["Panthers", 14, 0],
  ["Eels", 15, 0], ["Titans", 16, 0], ["Storm", 16, 0], ["Cowboys", 16, 1], ["Dragons", 17, 0],
  ["Knights", 18, 0], ["Dolphins", 18, 0], ["Raiders", 19, 1], ["Bulldogs", 19, 1], ["Sea Eagles", 19, 0],
  ["Tigers", 19, 0], ["Sharks", 20, 0], ["Warriors", 21, 0], ["Bears", 30, null],
];
const name = (c) => (c === "Tigers" ? "Wests Tigers" : c);
const body = D.map(([c, n, dev]) => {
  const open = 30 - n;
  return `<div class="row${open >= 16 ? " hot" : ""}"><span class="bar" style="background:${accent(c)}"></span><span class="name">${name(c)}</span><span class="track"><span class="fill" style="width:${(n / 30) * 100}%"></span></span><span class="num signed">${n}</span><span class="num open">${open || "Full"}</span><span class="num dev">${dev == null ? "–" : dev}</span></div>`;
}).join("");
const head = `<div class="head"><span style="flex:1"></span><span style="width:96px">SIGNED</span><span style="width:96px">OPEN</span><span style="width:96px">DEV</span></div>`;
const css = `
.head{margin-top:18px}
.row{height:41px}
.name{width:190px;font-size:23px}
.track{flex:1;height:14px;border-radius:7px;background:rgba(255,255,255,.08);overflow:hidden;margin-right:10px}
.fill{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#7C3AED,#A855F7)}
.num{width:96px;font-variant-numeric:tabular-nums}
.signed{color:rgba(255,255,255,.62);font-size:24px}
.open{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:30px}
.dev{color:rgba(255,255,255,.62);font-size:24px}
.row.hot .open{color:#A855F7}
`;
fs.writeFileSync(path.join(__dirname, "../out/roster-spots-2028.html"),
  page("2028 ROSTER SPOTS", "EVERY CLUB · AS OF 2 DEC 2026", "<b>Top-30 spots still to fill</b> for 2028, most open first", head, body,
    "Signed: top-30 players contracted for 2028; open: spots left of 30; dev: development deals already signed for 2028 (– = not known). Reported deals not counted. Sources: Scott Pryde, Zero Tackle; club announcements.", css));
