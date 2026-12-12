// Renders an animated out/<name>.html (one that exposes setT(seconds)) to an
// MP4: steps setT frame by frame, screenshots each, joins them with ffmpeg.
// node brand/graphics/video.cjs <name> <seconds> [fps=30]  → out/<name>.mp4
// FRAMES="0,3.5,8" renders just those moments to out/<name>-<t>.png (to check).
const path = require("path"), fs = require("fs"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
(async () => {
  const name = process.argv[2], secs = Number(process.argv[3] || 10), fps = Number(process.argv[4] || 30);
  const out = path.join(__dirname, "out"), dir = path.join(out, name + "-frames");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto("file://" + path.join(out, name + ".html"), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  if (process.env.FRAMES) {
    for (const t of process.env.FRAMES.split(",").map(Number)) {
      await p.evaluate((t) => window.setT(t), t);
      await p.screenshot({ path: path.join(out, `${name}-${t}.png`) });
    }
    await b.close();
    return;
  }
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir);
  const n = Math.round(secs * fps);
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.setT(t), i / fps);
    await p.screenshot({ path: path.join(dir, String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 95 });
  }
  await b.close();
  const mp4 = path.join(out, name + ".mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", path.join(dir, "%04d.jpg"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "slow", "-movflags", "+faststart", mp4]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(mp4);
})();
