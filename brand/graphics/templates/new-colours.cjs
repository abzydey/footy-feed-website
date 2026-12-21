// "New colours": big names in new jerseys over the next two seasons (Instagram 4:5),
// a packed crowd shot (back rows smaller and higher, front row biggest).
// Players are cut-outs in out/moves/c-<name>.png. The jersey edits are RLF's
// (used with their permission, credited on the image and tagged in the post).
// node brand/graphics/templates/new-colours.cjs && node brand/graphics/shot.cjs new-colours
const fs = require("fs"), path = require("path");
// Rows from the back to the front: [top px, height px, [[file, centre x px], ...]]
const rows = [
  [215, 320, [["metcalf", 95], ["healey", 255], ["knights2", 420], ["utoikamanu", 575], ["flegler", 885], ["saifiti", 735], ["cowboys2", 1025]]],
  [335, 400, [["burton", 130], ["drinkwater", 340], ["bostock", 545], ["xerri", 760], ["talagi", 955]]],
  [480, 500, [["martin", 600], ["eels", 250], ["addo-carr", 815], ["barnett", 1005]]],
  [690, 640, [["haas", 165], ["munster", 915], ["grant", 540]]],
];
const imgs = rows.map(([top, h, ps], r) => ps.map(([f, x]) =>
  `<img class="p" style="top:${top}px;height:${h}px;left:${x}px;z-index:${r * 10 + 1}" src="moves/c-${f}.png"${f === "metcalf" ? ' data-f="m"' : ""}>`).join("")).join("");
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse 70% 45% at 50% 36%,rgba(168,85,247,.42),rgba(168,85,247,0) 70%)}
.wm{position:absolute;left:0;right:0;top:250px;text-align:center;font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:230px;line-height:1;letter-spacing:4px;color:rgba(255,255,255,.06);white-space:nowrap}
.p{position:absolute;transform:translateX(-50%);-webkit-mask-image:linear-gradient(to bottom,#000 72%,transparent 100%);mask-image:linear-gradient(to bottom,#000 72%,transparent 100%);filter:drop-shadow(0 14px 24px rgba(0,0,0,.55))}
.p[data-f=m]{-webkit-mask-image:linear-gradient(to right,transparent,#000 22%),linear-gradient(to bottom,#000 72%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent,#000 22%),linear-gradient(to bottom,#000 72%,transparent);mask-composite:intersect}
.kick{position:absolute;left:56px;top:50px;z-index:50;font-weight:800;font-size:22px;letter-spacing:5px;color:#A855F7}
.kick b{display:block;font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:58px;letter-spacing:0;color:#fff;line-height:1;margin-top:6px}
.icon{position:absolute;right:56px;top:50px;height:64px;z-index:50}
.fade{position:absolute;left:0;right:0;bottom:0;height:300px;z-index:40;background:linear-gradient(to bottom,rgba(11,21,51,0),rgba(11,21,51,.92) 62%,#0B1533)}
.foot{position:absolute;left:56px;right:56px;bottom:0;height:118px;z-index:50;display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:600;font-size:17px;line-height:1.35;color:rgba(255,255,255,.62);text-align:right}
</style></head><body><div class="bg"></div><div class="wm">FULLSET</div>
${imgs}
<div class="kick">NRL 2027–28<b>NEW COLOURS</b></div><img class="icon" src="../../fullset-appicon.svg">
<div class="fade"></div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>Edited images: jersey edits by @RLF<br>fullset.au</span></div>
</body></html>`;
fs.writeFileSync(path.join(__dirname, "../out/new-colours.html"), html);
