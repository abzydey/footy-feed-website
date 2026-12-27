// Adds one of our graphs or videos to fullset.au/graphs (or replaces it: same slug).
//   node scripts/add-graph.mjs <item.json>
// item.json: { "file": "<png or mp4>", "slug", "title", "text" (what it shows, in
//   words), "date": "2026-12-24", "source"?, "link"?: ["/ladder", "See the ladder"],
//   "at"?: seconds of the video's cover frame (default: near the end),
//   "og"?: how far down the link-preview crop starts, 0 to 1 (default 0) }
// Data graphs and videos only: no photos of players without permission.
// Makes the web-size files in apps/web/public/media/ and the entry in
// apps/web/src/lib/graphs.json. Commit both and push.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WEB = path.join(path.dirname(fileURLToPath(import.meta.url)), "../apps/web");
const DATA = path.join(WEB, "src/lib/graphs.json");
const OUT = path.join(WEB, "public/media");
const { file, at, og = 0, ...item } = JSON.parse(readFileSync(process.argv[2], "utf8"));
for (const k of ["slug", "title", "text", "date"]) if (!item[k]) throw new Error(`missing ${k}`);
if (!/^[a-z0-9-]+$/.test(item.slug)) throw new Error("slug: small letters, numbers and dashes only");
mkdirSync(OUT, { recursive: true });
const out = (end) => path.join(OUT, item.slug + end);

const video = /\.mp4$/.test(file);
let still = file;
if (video) {
  const secs = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
  still = execFileSync("ffmpeg", ["-v", "error", "-ss", String(at ?? secs - 1), "-i", file, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 1 << 28 });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-vf", "scale=810:-2", "-c:v", "libx264", "-preset", "medium", "-crf", "29", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out(".mp4")]);
  item.seconds = Math.round(secs);
}
const full = await sharp(still).resize({ width: 1080 }).webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
writeFileSync(out(".webp"), full.data);
item.width = full.info.width;
item.height = full.info.height;
await sharp(still).resize(600, 750, { fit: "cover" }).webp({ quality: 80 }).toFile(out("-small.webp"));
// Link previews are wide: a strip of the graph from `og` down.
const h = Math.round((1080 * 630) / 1200);
await sharp(await sharp(still).resize({ width: 1080 }).toBuffer())
  .extract({ left: 0, top: Math.round(og * (item.height - h)), width: 1080, height: h })
  .resize(1200, 630).jpeg({ quality: 84 }).toFile(out("-share.jpg"));

const list = JSON.parse(readFileSync(DATA, "utf8")).filter((g) => g.slug !== item.slug);
list.push(item);
list.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
writeFileSync(DATA, JSON.stringify(list, null, 2) + "\n");
console.log(`fullset.au/graphs/${item.slug}`);
