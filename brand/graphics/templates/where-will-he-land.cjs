// "Where will he land?" Instagram Story slides (1080×1920) for a poll
// sticker: the player, his club, and the clubs our stories link him with.
// The lower third is left clear for the sticker.
// node brand/graphics/templates/where-will-he-land.cjs → out/land-<slug>.html
const fs = require("fs");
const path = require("path");
const { accent } = require("../common.cjs");
const P = [
  { slug: "munster", name: "Cameron Munster", club: "Storm", pos: "Five-eighth", options: ["Storm", "Rabbitohs", "Chiefs"] },
  { slug: "grant", name: "Harry Grant", club: "Storm", pos: "Hooker", options: ["Storm", "Broncos", "Titans", "Knights"] },
  { slug: "best", name: "Bradman Best", club: "Knights", pos: "Centre", options: ["Knights", "Eels", "Dolphins"] },
];
const full = { Storm: "Melbourne Storm", Rabbitohs: "South Sydney Rabbitohs", Chiefs: "PNG Chiefs", Broncos: "Brisbane Broncos", Titans: "Gold Coast Titans", Knights: "Newcastle Knights", Eels: "Parramatta Eels", Dolphins: "The Dolphins" };
for (const p of P) {
  const [first, ...rest] = p.name.split(" ");
  const tiles = p.options.map((c, i) => `<div class="tile"><span class="bar" style="background:${accent(c)}"></span><span class="cn">${i === 0 ? `Stays at the ${c}` : full[c]}</span></div>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 85% 8%,rgba(168,85,247,.38),rgba(168,85,247,0) 55%),radial-gradient(circle at 10% 92%,rgba(168,85,247,.18),rgba(168,85,247,0) 50%)}
.wrap{position:absolute;left:72px;right:72px;top:250px}
.kicker{font-weight:800;font-size:30px;letter-spacing:6px;color:#A855F7}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:150px;line-height:.88;margin-top:26px;letter-spacing:-2px;text-transform:uppercase}
.meta{margin-top:30px;font-weight:700;font-size:30px;color:rgba(255,255,255,.65)}
.meta b{color:#fff}
.q{margin-top:70px;font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:62px;line-height:1}
.tiles{margin-top:34px;display:flex;flex-direction:column;gap:16px}
.tile{display:flex;align-items:center;gap:22px;height:92px;padding:0 30px;background:#142048;border:1.5px solid rgba(255,255,255,.08);border-radius:20px}
.bar{width:9px;height:46px;border-radius:3px;flex:none}
.cn{font-weight:700;font-size:36px}
.vote{position:absolute;left:0;right:0;top:1500px;text-align:center;font-weight:800;font-size:26px;letter-spacing:5px;color:rgba(255,255,255,.4)}
.foot{position:absolute;left:72px;right:72px;bottom:110px;display:flex;align-items:center;justify-content:space-between}
.foot img{height:58px}.foot span{font-weight:700;font-size:28px;color:rgba(255,255,255,.62)}
</style></head><body><div class="glow"></div><div class="wrap">
<div class="kicker">2028 FREE AGENCY</div>
<h1>${first}<br>${rest.join(" ")}</h1>
<div class="meta"><b>${p.pos}</b> · ${full[p.club]} · off contract at the end of 2027</div>
<div class="q">Where will he land?</div>
<div class="tiles">${tiles}</div></div>
<div class="vote">VOTE BELOW</div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div></body></html>`;
  fs.writeFileSync(path.join(__dirname, "../out/land-" + p.slug + ".html"), html);
}
