// Chiefs payroll graphic. Same page template as the Origin Rounds graphic
// (common.cjs: background, fonts, header, footnote, footer); only the rows,
// totals strip and their CSS are specific to this one.
const fs = require("fs");
const { accent, page } = require("../common.cjs");

const D = [
  ["Sam Walker", "Signed", 1250],
  ["Jarome Luai", "Signed", 1200],
  ["Hudson Young", "Signed", 1000],
  ["Xavier Willison", "Signed", 1000],
  ["Jeremiah Nanai", "Signed", 900],
  ["Zac Lomax", "Signed", 750],
  ["AJ Brimson", "Signed", 750],
  ["Joey Manu", "Signed", 700],
  ["Brian To'o", "Signed", 600],
  ["Matty Lees", "Signed", 500],
  ["Deine Mariner", "Offer", 500],
  ["Caleb Navale", "Agreed", 475],
  ["Connor Watson", "Signed", 450],
  ["Alex Johnston", "Signed", 300],
  ["Zac Laybutt", "Signed", 300],
  ["Sean O'Sullivan", "Likely", 300],
];
const TOTALS = [["SIGNED (13)", "$9.7m"], ["EXPECTED (3)", "$1.275m"], ["ALL 16", "$10.975m", true]];

const max = D[0][2];
const fmt = (k) => (k >= 1000 ? `$${k / 1000}m` : `$${k}k`);
const chiefs = accent("Chiefs");

const body = D.map(([n, s, k], i) => {
  const signed = s === "Signed";
  return `<div class="row${i < 2 ? " top" : ""}"><span class="rank">${i + 1}</span><span class="bar" style="background:${chiefs}"></span><span class="name">${n}</span><span class="chip ${signed ? "on" : "off"}">${s}</span><span class="track"><span class="fill ${signed ? "solid" : "hatch"}" style="width:${(k / max) * 100}%"></span></span><span class="num">${fmt(k)}</span></div>`;
}).join("");

const totals = `<div class="totals">${TOTALS.map(([l, v, all]) => `<div class="box${all ? " all" : ""}"><span class="tl">${l}</span><span class="tv">${v}</span></div>`).join("")}</div>`;

const head = `<div class="head"><span style="width:466px"></span><span style="width:88px">STATUS</span><span style="flex:1"></span><span style="width:120px;text-align:right">PER YEAR</span></div>`;

const css = `
.head{margin-top:20px;justify-content:flex-start}
.row{height:41px}
.name{width:250px;font-size:24px}
.chip{width:88px;margin-right:16px;text-align:center;font-weight:800;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;border-radius:999px;padding:5px 0;flex:none}
.chip.on{background:#A855F7;color:#fff}
.chip.off{border:1.5px solid rgba(255,255,255,.3);color:rgba(255,255,255,.62)}
.track{flex:1;height:12px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin-right:8px}
.fill{display:block;height:100%;border-radius:6px}
.fill.solid{background:linear-gradient(90deg,#7C3AED,#A855F7)}
.fill.hatch{background:repeating-linear-gradient(135deg,rgba(168,85,247,.6) 0 6px,rgba(168,85,247,.22) 6px 12px)}
.num{width:120px;text-align:right;font-variant-numeric:tabular-nums}
.row.top{background:rgba(168,85,247,.16);border-radius:10px;margin:0 -12px;padding:0 12px}
.row.top .rank{color:#A855F7}
.totals{display:flex;gap:14px;margin-top:24px}
.box{flex:1;background:#142048;border:1px solid rgba(255,255,255,.07);border-radius:14px;padding:12px 18px;display:flex;flex-direction:column;gap:2px}
.box.all{background:#A855F7;border-color:#A855F7}
.tl{font-weight:800;font-size:14px;letter-spacing:1.5px;color:rgba(255,255,255,.62)}
.box.all .tl{color:rgba(255,255,255,.88)}
.tv{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:36px;line-height:1.1;font-variant-numeric:tabular-nums}
`;

fs.writeFileSync(
  require("path").join(__dirname, "../out/chiefs-payroll.html"),
  page(
    "CHIEFS PAYROLL",
    "PNG CHIEFS · 2028",
    "<b>$9.7m a season on 13 signings</b>, with three more expected",
    head,
    body + totals,
    "Reported annual salaries, tax-free. On the expected $16m cap in 2028, about $5m is left for the other 14 spots ($3.8m if $1.25m goes to match payments). Sources: Christian Nicolussi, SMH; CODE Sports (Walker); Danny Weidler (Willison).",
    css
  )
);
