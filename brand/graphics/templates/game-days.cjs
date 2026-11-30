const fs = require("fs");
const clubs = JSON.parse(fs.readFileSync(require("path").join(__dirname, "../../post-maker/clubs.json"), "utf8"));
const lum = (hex) => { const n = parseInt(hex.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0); };
const accent = (short) => { const c = clubs.find((x) => x.short === short || (short === "Tigers" && x.slug === "wests-tigers") || (short === "Sea Eagles" && x.slug === "sea-eagles")); return (c?.colors || []).find((h) => lum(h) > 0.12) || "#A855F7"; };
const data = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "../data/draw-2027-days.txt"), "utf8").split("\n").filter((l) => /Thu:/.test(l)).map((l) => {
  const m = l.match(/^(.+?)\s+24\s+Thu:(\d+) Fri:(\d+) Sat:(\d+) Sun:(\d+) Mon:(\d+)/); return { name: m[1].trim(), thu: +m[2], fri: +m[3], sat: +m[4], sun: +m[5], mon: +m[6] }; });
const DAYS = [["thu", "THU", "#2DD4BF", "#0B1533"], ["fri", "FRI", "#3B82F6", "#FFFFFF"], ["sat", "SAT", "#FBBF24", "#0B1533"], ["sun", "SUN", "#F472B6", "#0B1533"], ["mon", "MON", "#94A3B8", "#0B1533"]];
const seg = (r) => DAYS.map(([k, , c, tc]) => r[k] ? `<span class="seg${k === "sun" ? " sun" : ""}" style="flex:${r[k]};background:${c};color:${tc}">${r[k] >= 2 ? r[k] : ""}</span>` : "").join("");
const row = (r) => `<div class="row"><span class="bar" style="background:${accent(r.name)}"></span><span class="name">${r.name}</span><span class="stack">${seg(r)}</span><span class="num">${r.sun}</span></div>`;
const legend = DAYS.map(([, l, c]) => `<span class="lg"><i style="background:${c}"></i>${l}</span>`).join("");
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
.sub b{color:#F472B6}
.legend{display:flex;gap:22px;margin:28px 0 10px;align-items:center}
.lg{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px;letter-spacing:1.5px;color:rgba(255,255,255,.7)}
.lg i{width:18px;height:18px;border-radius:4px;display:inline-block}
.head{margin-left:auto;font-weight:800;font-size:17px;letter-spacing:2px;color:rgba(255,255,255,.42);width:90px;text-align:center}
.row{display:flex;align-items:center;height:42px}
.bar{width:6px;height:28px;border-radius:2px;margin-right:16px;flex:none}
.name{width:180px;flex:none;font-weight:700;font-size:25px}
.stack{flex:1;display:flex;height:26px;border-radius:6px;overflow:hidden;gap:2px}
.seg{display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px}
.seg.sun{font-size:16px}
.num{width:90px;text-align:center;font-weight:800;font-size:28px;flex:none;color:#F472B6}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:700;font-size:26px;color:rgba(255,255,255,.62)}
.note{position:absolute;left:64px;right:64px;bottom:134px;font-weight:600;font-size:19px;line-height:1.45;color:rgba(255,255,255,.62)}
</style></head><body><div class="glow"></div><div class="wrap">
<div class="kicker">2027 NRL DRAW</div>
<h1>GAME DAYS</h1>
<div class="sub">The Dragons play <b>13 Sunday games</b>, the Bulldogs just <b>two</b></div>
<div class="legend">${legend}<span class="head">SUNDAYS</span></div>
${data.map(row).join("")}
</div>
<div class="note">Each club's 24 games by day, Sydney time. The Broncos' first Sunday game is Round 12;<br>the Dragons, Warriors and Bears have already played seven by then. Source: NRL.com 2027 draw.</div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div>
</body></html>`;
fs.writeFileSync(require("path").join(__dirname, "../out/game-days.html"), html);
