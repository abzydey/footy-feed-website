// "New colours": big names in new jerseys over the next two seasons (Instagram 4:5),
// a packed crowd shot (back rows smaller and higher, front row biggest).
// Players are cut-outs in out/moves/c-<name>.png. The jersey edits are RLF's
// (used with their permission, credited on the image and tagged in the post); the
// Fonua Pole edit is Big Lez's League's; Koloamatangi, Garrick, Pezet, Nikorima, Blore,
// Frizell, Warbrick, Brailey, Averillo, Hiroti and Mann images used with their
// creators' permission (21 Dec 2026).
// node brand/graphics/templates/new-colours.cjs && node brand/graphics/shot.cjs new-colours
const fs = require("fs"), path = require("path");
// Rows from the back to the front: [top px, height px, [[file, centre x px], ...]]
const rows = [
  [128, 0, [["mann", 160, 200], ["brailey", 318, 118], ["warbrick", 478, 320], ["nikorima", 648, 250], ["frizell", 812, 205], ["hiroti", 925, 270], ["blore", 1022, 195]]],
  [205, 290, [["metcalf", 80], ["healey", 235], ["niukore", 390], ["flegler", 735], ["saifiti", 560], ["averillo", 880, 410], ["chan", 1000]]],
  [300, 350, [["burton", 100], ["drinkwater", 290], ["ramien-katoa", 450], ["pole", 690], ["isaako", 850], ["utoikamanu", 1000]]],
  [405, 410, [["gagai", 95], ["gilbert", 280], ["garrick", 440], ["bostock", 600], ["xerri", 790], ["talagi", 980]]],
  [520, 480, [["martin", 640], ["eels", 380], ["luai", 92, 450], ["pezet", 770], ["addo-carr", 915], ["barnett", 1035]]],
  [660, 580, [["koloamatangi", 960]]],
  [720, 620, [["haas", 165], ["munster", 915], ["grant", 540]]],
];
const imgs = rows.map(([top, h, ps], r) => ps.map(([f, x, ph]) =>
  `<img class="p" style="top:${top}px;height:${ph || h}px;left:${x}px;z-index:${r * 10 + 1}" src="moves/c-${f}.png"${f === "metcalf" ? ' data-f="m"' : f === "pole" ? ' data-f="p"' : r === 0 ? ' data-f="b"' : ""}>`).join("")).join("");
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse 70% 45% at 50% 36%,rgba(168,85,247,.42),rgba(168,85,247,0) 70%)}
.wm{position:absolute;left:0;right:0;top:250px;text-align:center;font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:230px;line-height:1;letter-spacing:4px;color:rgba(255,255,255,.06);white-space:nowrap}
.p{position:absolute;transform:translateX(-50%);-webkit-mask-image:linear-gradient(to bottom,#000 72%,transparent 100%);mask-image:linear-gradient(to bottom,#000 72%,transparent 100%);filter:drop-shadow(0 14px 24px rgba(0,0,0,.55))}
.p[data-f=m]{-webkit-mask-image:linear-gradient(to right,transparent,#000 22%),linear-gradient(to bottom,#000 72%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent,#000 22%),linear-gradient(to bottom,#000 72%,transparent);mask-composite:intersect}
.p[data-f=p]{-webkit-mask-image:linear-gradient(to right,transparent,#000 7%),linear-gradient(to bottom,#000 72%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent,#000 7%),linear-gradient(to bottom,#000 72%,transparent);mask-composite:intersect}
.p[data-f=s]{-webkit-mask-image:linear-gradient(to right,transparent,#000 14%,#000 86%,transparent),linear-gradient(to bottom,#000 60%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent,#000 14%,#000 86%,transparent),linear-gradient(to bottom,#000 60%,transparent);mask-composite:intersect}
.p[data-f=b]{filter:brightness(.92) drop-shadow(0 10px 18px rgba(0,0,0,.5));-webkit-mask-image:linear-gradient(to bottom,#000 55%,transparent 92%);mask-image:linear-gradient(to bottom,#000 55%,transparent 92%)}
.kick{position:absolute;left:56px;top:50px;z-index:90;font-weight:800;font-size:22px;letter-spacing:5px;color:#A855F7}
.kick b{display:block;font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:58px;letter-spacing:0;color:#fff;line-height:1;margin-top:6px}
.icon{position:absolute;right:56px;top:50px;height:64px;z-index:90}
.fade{position:absolute;left:0;right:0;bottom:0;height:330px;z-index:80;background:linear-gradient(to bottom,rgba(11,21,51,0),rgba(11,21,51,.97) 58%,#0B1533 70%)}
.foot{position:absolute;left:56px;right:56px;bottom:0;height:118px;z-index:90;display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:600;font-size:17px;line-height:1.35;color:rgba(255,255,255,.62);text-align:right}
</style></head><body><div class="bg"></div><div class="wm">FULLSET</div>
${imgs}
<div class="kick">NRL 2027–28<b>NEW COLOURS</b></div><img class="icon" src="../../fullset-appicon.svg">
<div class="fade"></div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>Edited images: jersey edits by @RLF, Big Lez's League &amp; others<br>fullset.au</span></div>
</body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/new-colours.html"), html);
