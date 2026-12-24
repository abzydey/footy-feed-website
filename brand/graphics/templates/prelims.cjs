// Two graphics for the NRL era (1998–2026): every club's preliminary finals, and
// its top 8 finishes on the final ladder. Checked year by year against Wikipedia,
// 24 Dec 2026. After each season add 1 to the clubs that made it, their `last`
// year and every season count.
const fs = require("fs"), path = require("path");
const { page } = require("../common.cjs");
const clubs = require("../../post-maker/clubs.json");
// The club's main colour with its second colour on the end, like the site's posters.
// The Cowboys lead with yellow so they don't look like the Eels (owner, 24 Dec 2026).
const BARS = { roosters: ["#00305E", "#FFFFFF", "#E82C2E"], cowboys: ["#FFDD02", "#082C5F"] };
const bar = (name, n) => {
  const { slug, colors } = clubs.find((c) => c.short === name || c.slug.endsWith(name.toLowerCase().replace(" ", "-")));
  const [a, b, c = b] = BARS[slug] ?? colors;
  if (n === 1) return `linear-gradient(90deg,${a} 68%,${b} 68%)`;
  return `linear-gradient(90deg,${a} calc(100% - 26px),${b} calc(100% - 26px) calc(100% - 9px),${c} calc(100% - 9px))`;
};
const SEASONS = 29, YEARS = "1998–2026";
// club, how many, last one, seasons played if not all of them
const prelims = [
  ["Storm", 17, 2025], ["Roosters", 14, 2026], ["Broncos", 11, 2025], ["Panthers", 10, 2026],
  ["Rabbitohs", 8, 2022, 27], ["Sharks", 8, 2025], ["Eels", 8, 2022], ["Cowboys", 7, 2022], ["Bulldogs", 7, 2014],
  ["Sea Eagles", 6, 2021, 26], ["Warriors", 5, 2023], ["Knights", 4, 2026], ["Dragons", 4, 2010, 28],
  ["Raiders", 3, 2020], ["Tigers", 2, 2010, 27], ["Dolphins", 1, 2026, 4], ["Titans", 1, 2010, 20],
];
// 230 of 232: North Sydney (5th) and the old St George club (8th) had the others in 1998.
const top8 = [
  ["Storm", 25, 2025], ["Roosters", 22, 2026], ["Broncos", 22, 2025], ["Sharks", 19, 2026],
  ["Panthers", 15, 2026], ["Knights", 15, 2026], ["Raiders", 15, 2025], ["Sea Eagles", 14, 2024, 26], ["Bulldogs", 14, 2025],
  ["Eels", 14, 2022], ["Cowboys", 13, 2026], ["Dragons", 12, 2018, 28], ["Rabbitohs", 11, 2026, 27], ["Warriors", 11, 2026],
  ["Titans", 4, 2021, 20], ["Tigers", 3, 2011, 27], ["Dolphins", 1, 2026, 4],
];
const sum = (rows) => rows.reduce((n, r) => n + r[1], 0);
if (sum(prelims) !== SEASONS * 4 || sum(top8) !== SEASONS * 8 - 2) throw new Error("The spots don't add up");
const list = (rows) => `<div class="list"><div class="r h"><span class="n"></span><span class="t"></span><span class="l">Last one</span></div>${rows
  .map(([c, n, last, s]) => `<div class="r"><span class="n">${c}${s ? "*" : ""}</span><span class="t"><i style="width:${(n / rows[0][1]) * 88}%;background:${bar(c, n)}"></i><b>${n}</b></span><span class="l">${last}</span></div>`)
  .join("")}</div>`;
const css = `
.wrap{padding-top:64px}h1{font-size:82px}.list{margin-top:16px}
.r{display:flex;align-items:center;height:46px}.r.h{height:28px}
.n{width:176px;font-weight:700;font-size:27px;flex:none}
.t{flex:1;display:flex;align-items:center;gap:14px}.t i{height:28px;transform:skewX(-16deg);border-radius:3px;margin-left:4px;box-shadow:0 0 0 1.5px rgba(255,255,255,.28)}
.t b{font-family:Saira;font-style:italic;font-weight:900;font-size:33px;line-height:1}
.l{width:116px;text-align:right;font-weight:600;font-size:25px;color:rgba(255,255,255,.72);flex:none}.h .l{font-size:20px}`;
const note = "* Hasn't played all 29 seasons: Dragons 28, Rabbitohs 27, Tigers 27, Sea Eagles 26, Titans 20, Dolphins 4.";
const save = (name, title, sub, rows, extra = "") => {
  fs.writeFileSync(path.join(__dirname, "../out", name + ".html"), page(title, "NRL ERA " + YEARS, sub, "", list(rows), note + extra, css));
  console.log("out/" + name + ".html");
};
save("prelims", "WHO MAKES<br>THE PRELIMS MOST?", "<b>Preliminary finals reached</b> by every club", prelims);
save("top8", "WHO MAKES<br>THE TOP 8 MOST?", "<b>Top 8 finishes</b> by every club", top8, "<br>In 1998 the top 10 played finals: the Bulldogs (9th) and Sea Eagles (10th) aren't counted here for that year.");
