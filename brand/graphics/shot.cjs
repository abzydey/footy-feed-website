// Renders one of out/*.html to a PNG at 2x (2160×2700 for an Instagram post).
// node brand/graphics/shot.cjs <name>      → brand/graphics/out/<name>.png
const path = require("path");
const { chromium } = require("playwright");
(async () => {
  const name = process.argv[2].replace(/\.html$/, "");
  const html = path.join(__dirname, "out", name + ".html");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await p.goto("file://" + html, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  const overflow = await p.evaluate(() => document.documentElement.scrollHeight > 1350 || document.documentElement.scrollWidth > 1080);
  await p.screenshot({ path: path.join(__dirname, "out", name + ".png") });
  await b.close();
  console.log(path.join(__dirname, "out", name + ".png"), overflow ? "(content overflows the page)" : "");
})();
