// Feature announcement: player search, player pages and the club contract grid
// (two phone screens from the live site). Screens are 390px-wide screenshots at
// 3x in assets/; `top` is how far down (in 390px CSS pixels) each screen starts.
const fs = require("fs"), path = require("path");
const { page } = require("../common.cjs");
const screens = [
  { label: "Every club's contracts", img: "feature-squad-grid.png", top: 300 },
  { label: "Every player's page", img: "feature-player-page.png", top: 60 },
];
const phones = screens.map((s, i) => `<div class="ph ${i ? "b" : "a"}"><div class="lab">${s.label}</div>
<div class="frame"><div class="scr"><img src="../assets/${s.img}" style="margin-top:-${s.top}px"></div></div></div>`).join("");
const css = `
h1{font-size:88px}
.phones{display:flex;justify-content:center;gap:48px;margin-top:30px}
.lab{font-weight:800;font-size:22px;letter-spacing:2px;text-transform:uppercase;color:#A855F7;text-align:center;margin-bottom:14px}
.frame{width:414px;padding:12px;border-radius:44px;background:#05091c;border:2px solid rgba(255,255,255,.14);box-shadow:0 30px 70px rgba(0,0,0,.45),0 0 60px rgba(168,85,247,.18)}
.scr{width:390px;height:700px;overflow:hidden;border-radius:32px;background:#0B1533}
.scr img{width:390px;display:block}
.b{margin-top:30px}
`;
const html = page("PLAYER SEARCH<br>IS LIVE", "NEW ON FULL SET", "<b>Contracts, clubs, reported salaries and news</b> for every NRL player", "", `<div class="phones">${phones}</div>`, "", css);
fs.writeFileSync(path.join(__dirname, "../out/feature-player-search.html"), html);
console.log("out/feature-player-search.html");
