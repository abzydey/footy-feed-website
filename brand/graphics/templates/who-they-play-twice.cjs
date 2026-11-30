const fs = require("fs");
const clubs = JSON.parse(fs.readFileSync(require("path").join(__dirname, "../../post-maker/clubs.json"), "utf8"));
const lum = (hex) => { const n = parseInt(hex.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0); };
const accent = (short) => { const c = clubs.find((x) => x.short === short || (short === "Tigers" && x.slug === "wests-tigers") || (short === "Sea Eagles" && x.slug === "sea-eagles")); return (c?.colors || []).find((h) => lum(h) > 0.12) || "#A855F7"; };
const L = `Bears: Bulldogs, Dolphins, Dragons, Raiders, Sea Eagles, Tigers, Titans
Broncos: Cowboys, Dolphins, Panthers, Rabbitohs, Roosters, Titans, Warriors
Bulldogs: Bears, Dragons, Eels, Panthers, Rabbitohs, Roosters, Tigers
Cowboys: Broncos, Dolphins, Dragons, Knights, Raiders, Tigers, Titans
Dolphins: Bears, Broncos, Cowboys, Roosters, Sea Eagles, Storm, Titans
Dragons: Bears, Bulldogs, Cowboys, Rabbitohs, Raiders, Sharks, Warriors
Eels: Bulldogs, Knights, Panthers, Roosters, Sea Eagles, Tigers, Warriors
Knights: Cowboys, Eels, Sea Eagles, Sharks, Tigers, Titans, Warriors
Panthers: Broncos, Bulldogs, Eels, Roosters, Sharks, Tigers, Warriors
Rabbitohs: Broncos, Bulldogs, Dragons, Roosters, Sea Eagles, Sharks, Storm
Raiders: Bears, Cowboys, Dragons, Sharks, Storm, Tigers, Titans
Roosters: Broncos, Bulldogs, Dolphins, Eels, Panthers, Rabbitohs, Storm
Sea Eagles: Bears, Dolphins, Eels, Knights, Rabbitohs, Storm, Titans
Sharks: Dragons, Knights, Panthers, Rabbitohs, Raiders, Storm, Warriors
Storm: Dolphins, Rabbitohs, Raiders, Roosters, Sea Eagles, Sharks, Warriors
Tigers: Bears, Bulldogs, Cowboys, Eels, Knights, Panthers, Raiders
Titans: Bears, Broncos, Cowboys, Dolphins, Knights, Raiders, Sea Eagles
Warriors: Broncos, Dragons, Eels, Knights, Panthers, Sharks, Storm`.split("\n").map((l) => { const [a, b] = l.split(": "); return { name: a, opp: b.split(", ") }; });
const row = (r) => `<div class="row"><span class="bar" style="background:${accent(r.name)}"></span><span class="name">${r.name}</span><span class="opp">${r.opp.join('<i>·</i>')}</span></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 88% 3%,rgba(168,85,247,.34),rgba(168,85,247,0) 62%)}
.wrap{position:relative;padding:92px 64px 0}
.kicker{font-weight:800;font-size:26px;letter-spacing:5px;color:#A855F7}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:96px;line-height:.95;margin-top:18px;letter-spacing:-1px}
.sub{font-weight:700;font-size:29px;color:rgba(255,255,255,.62);margin-top:22px}
.list{margin-top:34px}
.row{display:flex;align-items:center;height:42px;border-top:1px solid rgba(255,255,255,.06)}
.row:first-child{border-top:0}
.bar{width:6px;height:28px;border-radius:2px;margin-right:16px;flex:none}
.name{width:182px;flex:none;font-weight:800;font-size:25px}
.opp{font-weight:600;font-size:20px;color:rgba(255,255,255,.78);white-space:nowrap}
.opp i{font-style:normal;color:#A855F7;margin:0 9px;font-weight:800}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:700;font-size:26px;color:rgba(255,255,255,.62)}
.note{position:absolute;left:64px;bottom:136px;font-weight:600;font-size:21px;color:rgba(255,255,255,.62)}
</style></head><body><div class="glow"></div><div class="wrap">
<div class="kicker">2027 NRL DRAW</div>
<h1>WHO THEY PLAY TWICE</h1>
<div class="sub">Every club's seven double-up opponents next season</div>
<div class="list">${L.map(row).join("")}</div>
</div>
<div class="note">Source: CODE Sports</div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div>
</body></html>`;
fs.writeFileSync(require("path").join(__dirname, "../out/who-they-play-twice.html"), html);
