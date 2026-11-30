const fs = require("fs");
const clubs = JSON.parse(fs.readFileSync(require("path").join(__dirname, "../../post-maker/clubs.json"), "utf8"));
const lum = (hex) => { const n = parseInt(hex.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0); };
const accent = (short) => { const c = clubs.find((x) => x.short === short || (short === "Tigers" && x.slug === "wests-tigers") || (short === "Sea Eagles" && x.slug === "sea-eagles")); return (c?.colors || []).find((h) => lum(h) > 0.12) || "#A855F7"; };
const rows = `Broncos 8 14 9|Storm 7 13 10|Eels 7 12 11|Dragons 5 12 10|Bulldogs 6 11 11|Sharks 6 11 12|Sea Eagles 5 11 11|Tigers 5 11 11|Titans 5 11 11|Knights 5 10 13|Panthers 5 10 13|Roosters 5 10 13|Raiders 4 10 12|Warriors 4 10 13|Cowboys 5 9 14|Rabbitohs 5 9 14|Dolphins 4 9 13|Bears 5 9 15`
  .split("|").map((r) => { const p = r.split(" "); const [t4, t8, b9] = p.slice(-3).map(Number); return { name: p.slice(0, -3).join(" "), t4, t8, b9 }; });
const row = (r, i) => `
  <div class="row${i === 0 ? " top" : ""}">
    <span class="rank">${i + 1}</span>
    <span class="bar" style="background:${accent(r.name)}"></span>
    <span class="name">${r.name}</span>
    <span class="track"><span class="fill" style="width:${(r.t8 / 14) * 100}%"></span></span>
    <span class="num">${r.t8}</span>
    <span class="num four">${r.t4}</span>
  </div>`;
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 88% 3%,rgba(168,85,247,.34),rgba(168,85,247,0) 62%)}
.wrap{position:relative;padding:92px 64px 0}
.kicker{font-weight:800;font-size:26px;letter-spacing:5px;color:#A855F7}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:104px;line-height:.95;margin-top:18px;letter-spacing:-1px}
.sub{font-weight:700;font-size:29px;color:rgba(255,255,255,.62);margin-top:22px}
.sub b{color:#fff}
.head{display:flex;justify-content:flex-end;gap:0;margin:34px 0 8px;font-weight:800;font-size:17px;letter-spacing:2px;color:rgba(255,255,255,.42)}
.head span{width:96px;text-align:center}
.row{display:flex;align-items:center;height:44px}
.rank{width:40px;font-weight:700;font-size:20px;color:rgba(255,255,255,.42)}
.bar{width:6px;height:30px;border-radius:2px;margin-right:16px}
.name{width:210px;font-weight:700;font-size:27px}
.track{flex:1;height:12px;border-radius:6px;background:rgba(255,255,255,.08);margin-right:12px;overflow:hidden}
.fill{display:block;height:100%;border-radius:6px;background:rgba(168,85,247,.55)}
.num{width:96px;text-align:center;font-weight:800;font-size:28px}
.num.four{color:rgba(255,255,255,.62)}
.row.top{background:rgba(168,85,247,.16);border-radius:10px;margin:0 -12px;padding:0 12px}
.row.top .fill{background:#A855F7}
.row.top .rank{color:#A855F7}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:700;font-size:26px;color:rgba(255,255,255,.62)}
.note{position:absolute;left:64px;bottom:136px;font-weight:600;font-size:21px;color:rgba(255,255,255,.62)}
</style></head><body><div class="glow"></div><div class="wrap">
<div class="kicker">2027 NRL DRAW</div>
<h1>TOUGHEST ROADS</h1>
<div class="sub">Brisbane face last season's top eight <b>14 times</b>, the most of any club</div>
<div class="head"><span>TOP 8</span><span>TOP 4</span></div>
${rows.map(row).join("")}
</div>
<div class="note">Games against the 2026 top eight and top four. Source: CODE Sports</div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div>
</body></html>`;
fs.writeFileSync(require("path").join(__dirname, "../out/toughest-roads.html"), html);
