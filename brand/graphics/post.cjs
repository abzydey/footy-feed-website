// Makes an Instagram post (1080×1350) with the Post Maker, the same tool as
// claude.ai/artifact/Jny48jAg7azC8JxrGq1ncX. Only the Instagram post size is
// saved: that's the only one the owner uses.
//
// node brand/graphics/post.cjs <photo> <breaking|team|signing> "<headline>" "<summary>" <name> "<source>" [fromClub toClub | club]
//   → brand/graphics/out/<name>.png
// For a signing, fromClub/toClub are Team slugs; the same club both sides makes
// a re-signing card ("Re-signed", with the summary instead of a club → club line).
// Keep "$6 million" on one line with a non-breaking space: printf '$6 million'.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const [photo, type, headline, summary, name, source, fromClub, toClub] = process.argv.slice(2);
const out = path.join(__dirname, "out");
const maker = path.join(out, "postmaker.html");
execFileSync("node", [path.join(__dirname, "../post-maker/build.cjs"), maker]);
// The photo fills the 1080×1350 card. A small one (e.g. a 620px-wide web image)
// would be stretched and post blurry (owner, 8 Dec 2026), and the owner often
// needs posts quickly with whatever photo they have: so small photos are first
// upscaled with an AI super-resolution model (upscale.py). NO_UPSCALE=1 skips it.
let photoIn = path.resolve(photo);
let note = "";
try {
  const [w, h] = execFileSync("python3", ["-c", "import sys;from PIL import Image;print(*Image.open(sys.argv[1]).size)", photoIn]).toString().trim().split(" ").map(Number);
  const stretch = Math.max(1080 / w, 1350 / h);
  if (stretch > 1.3) {
    if (process.env.NO_UPSCALE) note = `WARNING: photo is ${w}×${h}, stretched ${stretch.toFixed(1)}× to fill the post, so it will look soft.`;
    else {
      const up = path.join(out, "_upscaled.png");
      console.log(execFileSync("python3", [path.join(__dirname, "upscale.py"), photoIn, up], { stdio: ["ignore", "pipe", "inherit"] }).toString().trim());
      photoIn = up;
      note = `Note: photo was ${w}×${h}; upscaled before use. A bigger original is still better if one turns up.`;
    }
  }
} catch (e) { console.log("Upscale skipped: " + e.message); }
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  // KICKER="Explainer" replaces the label above the headline (e.g. "Team news").
  if (process.env.KICKER) await p.addInitScript((k) => { window.KICKER_OVERRIDE = k; }, process.env.KICKER);
  await p.goto("file://" + maker, { waitUntil: "networkidle" });
  await p.click(`[data-type="${type}"]`);
  await p.setInputFiles("#photo", photoIn);
  if (type === "signing") { await p.selectOption("#fromClub", fromClub); await p.selectOption("#toClub", toClub); }
  // Team/breaking: the optional 7th argument is the club whose colours go on the
  // stripe. Always set it, so the Post Maker's example club (Knights) never leaks in.
  else await p.selectOption("#club", fromClub || "");
  // PHOTO_FY=0..100 moves the photo crop (0 = keep the top, e.g. a head
  // near the top edge; the Post Maker's default is 30).
  // PHOTO_FX=0..100 moves it left/right (100 = keep the right edge; default 50).
  if (process.env.PHOTO_FX) await p.$eval("#fx", (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); }, process.env.PHOTO_FX);
  if (process.env.PHOTO_FY) await p.$eval("#fy", (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); }, process.env.PHOTO_FY);
  await p.fill("#headline", headline);
  await p.fill("#summary", summary || "");
  await p.fill("#source", source || "");
  await p.waitForTimeout(2500);
  const src = await p.getAttribute('[data-format="igPost"] img', "src");
  const buf = src.startsWith("data:")
    ? Buffer.from(src.split(",")[1], "base64")
    : Buffer.from(await p.evaluate(async (u) => Array.from(new Uint8Array(await (await fetch(u)).arrayBuffer())), src));
  fs.writeFileSync(path.join(out, name + ".png"), buf);
  console.log(path.join(out, name + ".png"));
  if (note) console.log(note);
  await b.close();
})();
