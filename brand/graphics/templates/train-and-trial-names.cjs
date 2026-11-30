// Train-and-trial 2027 graphic: names from CODE Sports' list (owner's summary only).
const fs = require("fs");
const { accent, page } = require("../common.cjs");
const watch = [
  ["Esom Ioka", "Broncos", "Cook Islands World Cup hat-trick scorer"],
  ["Chris Woodbridge", "Titans", "Hostplus Cup player of the year"],
  ["David Bryenton", "Tigers", "Former schoolboy star"],
];
const sons = ["Noah Fien", "Adaquix Watts-Luke", "Braelan Marsh", "Judah Galuvao", "Brenton Baira", "Fynn Laffranchi"];
const last = ["Haze Dunster", "Franklin Pele", "Jamal Shibasaki", "Zane Musgrove", "Kade Dykes"];
const pill = (n) => `<span class="pill">${n}</span>`;
const body = `
<div class="card"><div class="ct">NAMES TO WATCH</div>${watch.map(([n, c, w]) => `<div class="w"><span class="bar" style="background:${accent(c)}"></span><span class="wn">${n}</span><span class="wc">${c === "Tigers" ? "Wests Tigers" : c}</span><span class="ww">${w}</span></div>`).join("")}</div>
<div class="card"><div class="ct">SONS OF FORMER PLAYERS</div><div class="pills">${sons.map(pill).join("")}</div></div>
<div class="card"><div class="ct">CHASING ONE LAST CHANCE</div><div class="pills">${last.map(pill).join("")}</div></div>
<div class="rules"><div><b>Weekly wage</b> plus a match payment for any first-grade game</div><div><b>No first grade before Round 11</b> without NRL approval</div></div>`;
const css = `
h1{font-size:100px}
.wrap{padding-top:96px}
.card{background:#142048;border:1px solid rgba(255,255,255,.07);border-radius:18px;padding:28px 30px;margin-top:30px}
.ct{font-weight:800;font-size:16px;letter-spacing:2.5px;color:#A855F7;margin-bottom:12px}
.w{display:flex;align-items:center;height:60px}
.wn{font-weight:700;font-size:30px;width:310px}
.wc{font-weight:800;font-size:15px;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.62);width:150px}
.ww{font-weight:600;font-size:21px;color:rgba(255,255,255,.75);flex:1;text-align:right}
.pills{display:flex;flex-wrap:wrap;gap:12px}
.pill{font-weight:700;font-size:26px;padding:10px 20px;border-radius:999px;background:rgba(168,85,247,.16);border:1.5px solid rgba(168,85,247,.45)}
.rules{display:flex;gap:14px;margin-top:34px}
.rules div{flex:1;font-weight:600;font-size:21px;line-height:1.35;color:rgba(255,255,255,.75);border-left:4px solid #A855F7;padding:4px 0 4px 14px}
.rules b{color:#fff}
`;
fs.writeFileSync(require("path").join(__dirname, "../out/train-and-trial-names.html"), page("TRAIN &amp; TRIAL", "NRL · 2027 PRE-SEASON", "<b>Every club's hopefuls,</b> from teenage prospects to journeymen", "", body, "Train-and-trial players named in CODE Sports' list of every club's squad (Carayannis, Read, Meyn).", css));
