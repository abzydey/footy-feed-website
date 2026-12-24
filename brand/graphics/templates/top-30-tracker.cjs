// 2027 top 30 tracker: which clubs have released their official top 30, and how many names each.
const fs = require("fs"), path = require("path");
const { page, accent } = require("../common.cjs");
const rows = [["Bears",27],["Broncos",28],["Bulldogs",27],["Cowboys",25],["Dolphins",29],["Dragons",27],["Eels",30],["Knights",28],["Panthers",27],["Rabbitohs",29],["Raiders",28],["Roosters", 26],["Sea Eagles",26],["Sharks",28],["Storm",26],["Titans",28],["Warriors",28],["Tigers",30]];
const done = rows.filter((r) => r[1]).length;
const row = ([name, n]) => n ? `
  <div class="row">
    <span class="tick">✓</span>
    <span class="bar" style="background:${accent(name)}"></span>
    <span class="name">${name}</span>
    <span class="track"><span class="fill" style="width:${(n / 30) * 100}%"></span></span>
    <span class="num">${n}</span>
  </div>` : `
  <div class="row wait">
    <span class="tick">·</span>
    <span class="bar" style="background:${accent(name)}"></span>
    <span class="name">${name}</span>
    <span class="wtrack"><span class="pill">WAITING</span><span class="dash"></span></span>
    <span class="num">–</span>
  </div>`;
const css = `
.head span{width:100px}
.row{height:44px}
.tick{width:40px;font-weight:800;font-size:22px;color:#A855F7;flex:none}
.name{width:190px}
.track{flex:1;height:12px;border-radius:6px;background:rgba(255,255,255,.08);margin-right:12px;position:relative}
.fill{display:block;height:100%;border-radius:6px;background:#A855F7}
.num{width:100px}
.row.wait{opacity:.6}
.row.wait .tick{color:rgba(255,255,255,.42)}
.wtrack{flex:1;display:flex;align-items:center;gap:14px;margin-right:12px}
.pill{font-weight:800;font-size:15px;letter-spacing:2px;color:rgba(255,255,255,.7)}
.dash{flex:1;border-top:2px dashed rgba(255,255,255,.18)}
.prog{display:flex;gap:6px;margin-top:26px}
.prog i{flex:1;height:10px;border-radius:5px;background:rgba(255,255,255,.12)}
.prog i.on{background:#A855F7}`;
const prog = `<div class="prog">${rows.map((r) => `<i class="${r[1] ? "on" : ""}"></i>`).join("")}</div>`;
const html = page(
  `TOP 30 TRACKER`,
  "NRL 2027 SQUADS",
  done === rows.length ? `<b>All ${done} clubs</b> have named their official 2027 top 30` : `<b>${done} of ${rows.length}</b> clubs have named their official 2027 top 30`,
  prog + `<div class="head"><span>PLAYERS</span></div>`,
  rows.map(row).join(""),
  `<b style="color:#fff;font-weight:700">Every club's list in full at fullset.au/news/nrl-2027-top-30-squads</b><br>Players named on each club's official "top 30 heading into 2027" graphic.${done < rows.length ? " Waiting: not released yet." : ""}`,
  css
);
fs.writeFileSync(path.join(__dirname, "../out/top-30-tracker.html"), html);
