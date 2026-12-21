// "New colours": big names in new jerseys over the next two seasons (Instagram 4:5),
// a packed crowd shot (back rows smaller and higher, front row biggest).
// Players are cut-outs in out/moves/c-<name>.png. The jersey edits are RLF's
// (used with their permission, credited on the image and tagged in the post); the
// Fonua Pole edit is Big Lez's League's; Koloamatangi, Garrick, Pezet, Nikorima, Blore,
// Frizell, Warbrick, Brailey, Averillo, Hiroti and Mann images used with their
// creators' permission (21 Dec 2026).
// node brand/graphics/templates/new-colours.cjs && node brand/graphics/shot.cjs new-colours
const fs = require("fs"), path = require("path");
// Where each cut-out's face sits, as fractions of the image: [face centre x,
// hair top y, chin y]. Group photos list every head's centre x.
const F = {
  "addo-carr": [[.52], .01, .37], averillo: [[.48], .01, .30], barnett: [[.55], 0, .22],
  blore: [[.40], 0, .35], bostock: [[.55], .02, .25], brailey: [[.48], 0, .72],
  burton: [[.38], 0, .25], chan: [[.47], .01, .35], drinkwater: [[.22], .01, .27],
  eels: [[.2, .53, .78], 0, .26], flegler: [[.45], 0, .25], frizell: [[.57], 0, .25],
  gagai: [[.40], 0, .36], garrick: [[.60], .01, .29], gilbert: [[.45], 0, .21],
  grant: [[.23], 0, .29], haas: [[.52], .04, .37], healey: [[.44], 0, .19],
  hiroti: [[.48], 0, .34], isaako: [[.51], 0, .37], koloamatangi: [[.47], .01, .30],
  luai: [[.39], 0, .46], mann: [[.30], 0, .45], martin: [[.50], 0, .35],
  metcalf: [[.52], 0, .41], munster: [[.32], 0, .27], nikorima: [[.40], 0, .34],
  niukore: [[.42], 0, .29], pezet: [[.44], 0, .34], pole: [[.23], 0, .35],
  "ramien-katoa": [[.39, .72], 0, .27], saifiti: [[.73], .075, .45], talagi: [[.48], 0, .35],
  utoikamanu: [[.63], .01, .29], warbrick: [[.38], 0, .27], xerri: [[.50], .01, .40],
};
// Rows from the back to the front: [hair-top y, head height, side margin, players].
// Each row's heads start below the chins of the row behind, so no face is covered.
const rows = [
  [178, 74, 45, ["mann", "brailey", "warbrick", "nikorima", "metcalf", "frizell", "averillo", "hiroti", "blore"]],
  [259, 88, 15, ["burton", "healey", "drinkwater", "ramien-katoa", "chan", "flegler", "saifiti", "niukore", "gagai"]],
  [354, 106, 45, ["pole", "gilbert", "garrick", "talagi", "pezet", "bostock", "xerri", "isaako"]],
  [468, 132, 15, ["martin", "eels", "koloamatangi", "addo-carr", "utoikamanu", "barnett"]],
  [612, 205, 55, ["haas", "luai", "grant", "munster"]],
];
const size = (f) => { const b = fs.readFileSync(path.join(__dirname, `../out/moves/c-${f}.png`)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const imgs = rows.map(([top, hh, m, ps], r) => {
  const units = ps.reduce((t, f) => t + F[f][0].length, 0), step = (1080 - 2 * m) / units;
  let u = 0;
  return ps.map((f) => {
    const [cxs, ht, chin] = F[f], n = cxs.length, [w0, h0] = size(f);
    const h = hh / (chin - ht), w = h * w0 / h0, cx = cxs.reduce((t, c) => t + c, 0) / n;
    const x = m + (u + n / 2) * step - cx * w, y = top - ht * h; u += n;
    const tag = f === "metcalf" ? ' data-f="m"' : ["pole", "luai"].includes(f) ? ' data-f="p"' : ["warbrick", "nikorima", "hiroti", "garrick"].includes(f) ? ' data-f="s"' : "";
    return `<img class="p" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;height:${h.toFixed(1)}px;z-index:${r * 10 + (f === "luai" ? 0 : 1)}" src="moves/c-${f}.png"${tag}>`;
  }).join("");
}).join("");
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse 70% 45% at 50% 36%,rgba(168,85,247,.42),rgba(168,85,247,0) 70%)}
.wm{position:absolute;left:0;right:0;top:250px;text-align:center;font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:230px;line-height:1;letter-spacing:4px;color:rgba(255,255,255,.06);white-space:nowrap}
.p{position:absolute;-webkit-mask-image:linear-gradient(to bottom,#000 72%,transparent 100%);mask-image:linear-gradient(to bottom,#000 72%,transparent 100%);filter:drop-shadow(0 14px 24px rgba(0,0,0,.55))}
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
