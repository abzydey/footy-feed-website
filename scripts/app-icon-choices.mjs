// The app icons fans can pick from: the mark, untouched, on black and on each
// club's colours (the site's club posters). Writes the iOS asset catalog and
// the small previews for the picker.
//
//   npx tsx scripts/app-icon-choices.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { posterColors } from "../apps/web/src/lib/teamBadge.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG = path.join(ROOT, "apps/web/ios/App/FullSetNative/AppIcons.xcassets");
const PREVIEWS = path.join(ROOT, "apps/web/public/app-icons");
const info = { author: "xcode", version: 1 };

const mark = (await readFile(path.join(ROOT, "brand/fullset-appicon.svg"), "utf8")).replace(/<metadata>.*?<\/metadata>/s, "");
const backdrop = '<rect width="1024" height="1024" fill="#04091B"></rect>';
if (!mark.includes(backdrop)) throw new Error("The app icon file has changed: find its background again");
const on = (background) => Buffer.from(mark.replace(backdrop, background));

const club = ([c1, c2 = "#FFFFFF", c3 = c2]) => `
  <defs>
    <linearGradient id="low" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0B1533" stop-opacity=".9"/><stop offset=".85" stop-color="#0B1533" stop-opacity=".12"/></linearGradient>
    <linearGradient id="side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B1533" stop-opacity=".62"/><stop offset="1" stop-color="#0B1533" stop-opacity=".18"/></linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="m"><rect width="1024" height="1024" fill="url(#fade)"/></mask>
  </defs>
  <rect width="1024" height="1024" fill="${c1}"/>
  <g mask="url(#m)"><path d="M815 0H925L631 1024H521Z" fill="${c2}"/><path d="M955 0H982L688 1024H661Z" fill="${c3}"/></g>
  <rect width="1024" height="1024" fill="url(#low)"/><rect width="1024" height="1024" fill="url(#side)"/>`;

const teams = await (await fetch("https://footy-feedapi-production.up.railway.app/api/teams")).json();
const icons = [["IconBlack", "black", on('<rect width="1024" height="1024" fill="#000"/>')]];
for (const t of teams) icons.push([`Icon${t.slug.replace(/-/g, "")}`, t.slug, on(club(posterColors(t)))]);

await mkdir(PREVIEWS, { recursive: true });
await mkdir(CATALOG, { recursive: true });
await writeFile(path.join(CATALOG, "Contents.json"), JSON.stringify({ info }, null, 2) + "\n");
for (const [name, preview, svg] of icons) {
  const png = await sharp(svg).resize(1024, 1024).flatten({ background: "#000" }).removeAlpha().png({ compressionLevel: 9, palette: false }).toBuffer();
  const dir = path.join(CATALOG, `${name}.appiconset`);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "icon.png"), png);
  await writeFile(path.join(dir, "Contents.json"), JSON.stringify({ images: [{ filename: "icon.png", idiom: "universal", platform: "ios", size: "1024x1024" }], info }, null, 2) + "\n");
  await sharp(png).resize(264, 264).webp({ quality: 86 }).toFile(path.join(PREVIEWS, `${preview}.webp`));
}
await sharp(path.join(ROOT, "apps/web/public/icon-512.png")).resize(264, 264).webp({ quality: 86 }).toFile(path.join(PREVIEWS, "standard.webp"));
console.log(`${icons.length} icons`);
