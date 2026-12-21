// "New colours": big names in new jerseys over the next two seasons (Instagram 4:5).
// Players are cut-outs in out/moves/c-<name>.png. The jersey edits are RLF's
// (used with their permission, credited on the image and tagged in the post).
// node brand/graphics/templates/new-colours.cjs && node brand/graphics/shot.cjs new-colours
const fs = require("fs"), path = require("path");
const { accent } = require("../common.cjs");
// [file, surname, from, to, season, reported]
const rows = [
  [["haas", "Payne Haas", "Broncos", "Rabbitohs", 27], ["grant", "Harry Grant", "Storm", "Titans", 28], ["munster", "Cameron Munster", "Storm", "Rabbitohs", 28], ["addo-carr", "Josh Addo-Carr", "Eels", "Tigers", 27]],
  [["barnett", "Mitch Barnett", "Warriors", "Broncos", 27], ["utoikamanu", "Stefano Utoikamanu", "Storm", "Roosters", 28], ["martin", "Liam Martin", "Panthers", "Raiders", 28], ["talagi", "Blaize Talagi", "Panthers", "Cowboys", 28]],
];
const cell = ([f, name, from, to, yr, rep]) => `
  <div class="cell">
    <div class="ph"><img src="moves/c-${f}.png"></div>
    <div class="tag" style="border-top-color:${accent(to)}">
      <div class="nm">${name.split(" ").slice(0, -1).join(" ")} <b${name.split(" ").slice(-1)[0].length > 9 ? ' class="long"' : ""}>${name.split(" ").slice(-1)[0]}${rep ? "*" : ""}</b></div>
      <div class="mv"><span>${from}</span> <i>→</i> <span style="color:${accent(to)}">${to}</span> <em>'${yr}</em></div>
    </div>
  </div>`;
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 88% 3%,rgba(168,85,247,.34),rgba(168,85,247,0) 62%)}
.top{position:relative;padding:58px 64px 0;display:flex;justify-content:space-between;align-items:flex-start}
.kicker{font-weight:800;font-size:22px;letter-spacing:5px;color:#A855F7}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:92px;line-height:.95;margin-top:10px;letter-spacing:-1px}
.sub{font-weight:700;font-size:23px;color:rgba(255,255,255,.62);margin-top:12px}
.top img{height:58px;margin-top:6px}
.grid{position:absolute;left:34px;right:34px;top:262px}
.row{position:relative;display:flex;justify-content:space-between;height:446px;margin-bottom:14px}
.row::before{content:"FULLSET.AU";position:absolute;left:0;right:0;top:130px;text-align:center;font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:150px;letter-spacing:4px;color:rgba(168,85,247,.16);white-space:nowrap}
.cell{position:relative;width:250px;display:flex;flex-direction:column;align-items:center}
.ph{height:346px;width:290px;display:flex;align-items:flex-end;justify-content:center;overflow:visible}
.ph img{max-height:346px;max-width:290px;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.5))}
.tag{width:244px;background:#142048;border-top:5px solid;border-radius:0 0 12px 12px;padding:10px 12px 11px;text-align:center;position:relative;z-index:2}
.nm{font-weight:600;font-size:19px;color:rgba(255,255,255,.75);white-space:nowrap}
.nm b.long{font-size:21px}
.nm b{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:26px;color:#fff;text-transform:uppercase;letter-spacing:.5px}
.mv{font-weight:700;font-size:17px;color:rgba(255,255,255,.62);margin-top:3px;white-space:nowrap}
.mv i{font-style:normal;color:#A855F7;font-weight:800}
.mv em{font-style:normal;color:#fff;margin-left:4px}
.note{position:absolute;left:64px;right:64px;bottom:132px;font-weight:600;font-size:17px;line-height:1.45;color:rgba(255,255,255,.62)}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:700;font-size:24px;color:rgba(255,255,255,.62)}
</style></head><body><div class="glow"></div>
<div class="top"><div><div class="kicker">NRL OFF-SEASON</div><h1>NEW COLOURS</h1><div class="sub">Big names in new jerseys over the next two seasons</div></div><img src="../../fullset-appicon.svg"></div>
<div class="grid">${rows.map((r) => `<div class="row">${r.map(cell).join("")}</div>`).join("")}</div>
<div class="note">Edited images, not real photos: jersey edits by @RLF. '27 / '28: the season each player joins his new club.</div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div>
</body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/new-colours.html"), html);
