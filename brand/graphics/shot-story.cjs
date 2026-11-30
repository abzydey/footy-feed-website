// Renders out/<name>.html at Instagram Story size (1080×1920) at 2x.
const path = require("path");
const { chromium } = require("playwright");
(async () => {
  const name = process.argv[2].replace(/\.html$/, "");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "out", name + ".html"), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  const tilesBottom = await p.evaluate(() => Math.round(document.querySelector(".tiles")?.getBoundingClientRect().bottom || 0));
  await p.screenshot({ path: path.join(__dirname, "out", name + ".png") });
  await b.close();
  console.log(name, "tiles end at", tilesBottom);
})();
