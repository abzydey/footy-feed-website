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
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:96px;line-height:.95;margin-top:16px;letter-spacing:-1px}
.sub{font-weight:700;font-size:30px;line-height:1.3;color:rgba(255,255,255,.7);margin-top:24px}
.list{margin-top:44px;display:flex;flex-direction:column;gap:26px}
.item{display:flex;gap:22px;align-items:flex-start;background:#142048;border:1px solid rgba(255,255,255,.07);border-radius:18px;padding:24px 28px}
.dot{width:12px;height:12px;border-radius:50%;background:#A855F7;margin-top:12px;flex:none;box-shadow:0 0 0 6px rgba(168,85,247,.18)}
.ih{font-weight:800;font-size:30px;line-height:1.15}
.it{font-weight:500;font-size:23px;line-height:1.4;color:rgba(255,255,255,.72);margin-top:6px}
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
card({ file: "news-going-global.html", kicker: "NRL 2028", title: "GOING GLOBAL", sub: "The NRL wants to open 2028 with four games across three overseas countries",
  items: [["Las Vegas stays", "Back again as a double-header to kick off the season."],
          ["Two more cities", "Two of Hong Kong, Tokyo and London, each as a double-header with a Super League match."],
          ["Tokyo the favourite", "Seen as most likely thanks to its range of venues. Wembley the more likely London option."],
          ["A week off after", "Teams playing overseas get the following weekend off. The rest of round one is in Australia."]],
  note: "Plans expected to be announced early next year. Source: AAP." });
card({ file: "news-2028-vision.html", kicker: "PETER V'LANDYS", title: "THE 2028 VISION", sub: "The ARL Commission chairman has big plans for the game",
  items: [["Origin overseas?", "Dubai, Abu Dhabi or Hong Kong could host a game if no deal is reached on Accor Stadium."],
          ["Conference system", "Teams playing each other once is being discussed for when the NRL reaches 20 teams."],
          ["Midweek cup", "He wants a knockout competition like the old Amco Cup to return."],
          ["No Monday nights", "Monday night football didn't return in 2027 because of turnaround times."],
          ["NRL Land", "He visited Hong Kong and mainland China to source equipment for a planned NRL-themed fun park."]],
  note: "Source: CODE Sports." });
