const fs = require("fs");
const clubs = JSON.parse(fs.readFileSync(require("path").join(__dirname, "../../post-maker/clubs.json"), "utf8"));
const lum = (hex) => { const n = parseInt(hex.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0); };
const accent = (short) => { const c = clubs.find((x) => x.short === short || (short === "Tigers" && x.slug === "wests-tigers") || (short === "Sea Eagles" && x.slug === "sea-eagles")); return (c?.colors || []).find((h) => lum(h) > 0.12) || "#A855F7"; };
const rows = [["Chiefs",8,"","new"],["Roosters",11],["Panthers",13],["Rabbitohs",13],["Broncos",14],["Eels",15],["Cowboys",16],["Storm",16],["Sharks",17],["Dolphins",17],["Titans",17],["Dragons",17],["Raiders",18,"*"],["Bulldogs",19],["Sea Eagles",19],["Knights",19],["Tigers",19],["Warriors",21],["Bears",28]];
let rank = 0, prev = null, off = 0;
const row = ([name, n, mark, isNew], i) => { if (isNew) { off = 1; return `
  <div class="row new">
    <span class="rank">–</span>
    <span class="bar" style="background:${accent(name)}"></span>
    <span class="name">${name}</span>
    <span class="track"><span class="fill" style="width:${(n / 30) * 100}%"></span><span class="tag">NEW CLUB · FIRST SEASON 2028</span></span>
    <span class="num">${n}</span>
  </div>`; } const j = i - off; if (n !== prev) { rank = j + 1; prev = n; } return `
  <div class="row${j < 3 ? " top" : ""}">
    <span class="rank">${rank}</span>
    <span class="bar" style="background:${accent(name)}"></span>
    <span class="name">${name}</span>
    <span class="track"><span class="fill" style="width:${(n / 30) * 100}%"></span></span>
    <span class="num">${n}${mark ? "<sup>*</sup>" : ""}</span>
  </div>`; };
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 88% 3%,rgba(168,85,247,.34),rgba(168,85,247,0) 62%)}
.wrap{position:relative;padding:86px 64px 0}
.kicker{font-weight:800;font-size:26px;letter-spacing:5px;color:#A855F7}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:100px;line-height:.95;margin-top:16px;letter-spacing:-1px}
.sub{font-weight:700;font-size:28px;color:rgba(255,255,255,.62);margin-top:20px}
.sub b{color:#fff}
.head{display:flex;justify-content:flex-end;margin:20px 0 4px;font-weight:800;font-size:17px;letter-spacing:2px;color:rgba(255,255,255,.42)}
.head span{width:110px;text-align:center}
.row{display:flex;align-items:center;height:38px}
.row.new{border:1px dashed rgba(168,85,247,.55);border-radius:10px;margin:0 -12px 6px;padding:0 12px}
.row.new .fill{background:rgba(255,255,255,.28)}
.tag{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-weight:800;font-size:13px;letter-spacing:1.5px;color:#C084FC;white-space:nowrap}
.row.new .track{position:relative;overflow:visible;background:rgba(255,255,255,.06)}

.rank{width:40px;font-weight:700;font-size:20px;color:rgba(255,255,255,.42)}
.bar{width:6px;height:28px;border-radius:2px;margin-right:16px}
.name{width:200px;font-weight:700;font-size:26px}
.track{flex:1;height:12px;border-radius:6px;background:rgba(255,255,255,.08);margin-right:12px;overflow:hidden}
.fill{display:block;height:100%;border-radius:6px;background:rgba(168,85,247,.55)}
.num{width:110px;text-align:center;font-weight:800;font-size:28px}
.num sup{font-size:16px;color:#A855F7;margin-left:2px}
.row.top{background:rgba(168,85,247,.16);border-radius:10px;margin:0 -12px;padding:0 12px}
.row.top .fill{background:#A855F7}
.row.top .rank{color:#A855F7}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:700;font-size:26px;color:rgba(255,255,255,.62)}
.note{position:absolute;left:64px;right:64px;bottom:132px;font-weight:600;font-size:19px;line-height:1.45;color:rgba(255,255,255,.62)}
</style></head><body><div class="glow"></div><div class="wrap">
<div class="kicker">NRL CONTRACTS</div>
<h1>SIGNED FOR 2028</h1>
<div class="sub">The Roosters have just <b>11 players</b> locked in, fewest of the existing clubs</div>
<div class="head"><span>SIGNED</span></div>
${rows.map(row).join("")}
</div>
<div class="note"><b style="color:#fff;font-weight:700">Only deals confirmed by the clubs are counted, not reported ones.</b><br>Top 30 players under contract for 2028. *Plus player options for Tapine and Timoko.<br>PNG Chiefs are building their first squad for 2028. Source: Zero Tackle, 20 Nov 2026.<br>Based on publicly available contract info, so some numbers may be out by one or two.</div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div>
</body></html>`;
fs.writeFileSync(require("path").join(__dirname, "../out/signed-for-2028.html"), html);
