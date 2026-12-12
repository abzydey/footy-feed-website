// The flashing smart mouthguard explainer (12 Dec 2026), for the Full Set
// original at /news/how-the-flashing-mouthguard-that-stopped-a-rugby-game-works.
// Text-only card in the no-popups.cjs style.
const fs = require("fs");
const card = ({ file, kicker, title, sub, items, note }) => {
  const li = items.map(([h, t]) => `<div class="item"><span class="dot"></span><div><div class="ih">${h}</div><div class="it">${t}</div></div></div>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 88% 3%,rgba(168,85,247,.34),rgba(168,85,247,0) 62%)}
.wrap{position:relative;padding:86px 64px 0}
.kicker{font-weight:800;font-size:26px;letter-spacing:5px;color:#A855F7}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:86px;line-height:.95;margin-top:16px;letter-spacing:-1px}
.sub{font-weight:700;font-size:30px;line-height:1.3;color:rgba(255,255,255,.7);margin-top:24px}
.list{margin-top:40px;display:flex;flex-direction:column;gap:20px}
.item{display:flex;gap:22px;align-items:flex-start;background:#142048;border:1px solid rgba(255,255,255,.07);border-radius:18px;padding:26px 30px}
.dot{width:12px;height:12px;border-radius:50%;background:#A855F7;margin-top:15px;flex:none;box-shadow:0 0 0 6px rgba(168,85,247,.18)}
.ih{font-weight:800;font-size:33px;line-height:1.15}
.it{font-weight:500;font-size:25px;line-height:1.35;color:rgba(255,255,255,.72);margin-top:6px}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:700;font-size:26px;color:rgba(255,255,255,.62)}
.note{position:absolute;left:64px;right:64px;bottom:134px;font-weight:600;font-size:19px;color:rgba(255,255,255,.62)}
</style></head><body><div class="glow"></div><div class="wrap">
<div class="kicker">${kicker}</div><h1>${title}</h1><div class="sub">${sub}</div><div class="list">${li}</div></div>
<div class="note">${note}</div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div></body></html>`;
  fs.writeFileSync(require("path").join(__dirname, "../out/" + file), html);
};
card({ file: "mouthguard.html", kicker: "EXPLAINER", title: "THE MOUTHGUARD<br>THAT FLASHES RED", sub: "Harlequins hooker Sam Riley's lit up last weekend, and the referee stopped play for an HIA.",
  items: [["Sensors on the teeth", "Accelerometers and gyroscopes measure how hard the head moves and twists."],
          ["75 g and 4,500 rad/s²", "World Rugby's alert level for men. Past it, a red light flashes and the doctors get an alert."],
          ["Not a diagnosis", "It flags a big hit. The head injury assessment decides if he plays on."],
          ["In the NRL", "Storm back-rower Eli Katoa will train with one as he returns from a season out."]],
  note: "Sources: Prevent Biometrics, World Rugby, Extra.ie, CODE Sports. Full story at fullset.au" });
