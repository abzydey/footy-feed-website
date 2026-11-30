// Puts a tweet screenshot on the Full Set background (navy, purple glow,
// logo footer), 1080x1350 at 2x. Crop is in source pixels, PNG input only:
// node brand/graphics/tweetcard.cjs <src.png> <x> <y> <w> <h> <out.png>
const { chromium } = require("playwright");
const fs = require("fs");
const [src, x, y, w, h, out] = process.argv.slice(2);
const X = +x, Y = +y, W = +w, H = +h;
const SW = require("child_process").execSync(`node -e "process.stdout.write(String(require(\x27fs\x27).readFileSync(process.argv[1]).readUInt32BE(16)))" ${src}`).toString() * 1;
const data = "data:image/png;base64," + fs.readFileSync(src).toString("base64");
const boxW = 952; // card width on the page (1080 minus 64px gutters)
const s = boxW / W; // scale from source to page
const boxH = Math.round(H * s);
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 88% 3%,rgba(168,85,247,.34),rgba(168,85,247,0) 62%)}
.glow2{position:absolute;inset:0;background:radial-gradient(circle at 10% 95%,rgba(168,85,247,.18),rgba(168,85,247,0) 55%)}
.card{position:absolute;left:64px;top:${Math.round((1350 - 118 - boxH) / 2)}px;width:${boxW}px;height:${boxH}px;border-radius:${Math.round(24 * s)}px;overflow:hidden;
 background-image:url(${data});background-size:${Math.round(SW * s)}px auto;background-position:-${Math.round(X * s)}px -${Math.round(Y * s)}px;
 box-shadow:0 30px 80px rgba(0,0,0,.45),0 0 0 1.5px rgba(255,255,255,.12)}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:700;font-size:26px;color:rgba(255,255,255,.62)}
</style></head><body><div class="glow"></div><div class="glow2"></div><div class="card"></div>
<div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div></body></html>`;
const outHtml = require("path").join(__dirname, "out", "tweetcard.html");
fs.writeFileSync(outHtml, html);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await p.goto("file://" + outHtml, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: require("path").resolve(out) });
  await b.close();
})();
