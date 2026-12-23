// Makes the website's copies of the header lockup from the master
// (brand/fullset-header-lockup.svg, never edited): the same drawing with
// far fewer decimal places and points, under half of the download, plus
// the light-theme copy (white in navy).
// Checks its own work: stops if any version differs visibly from the master.
//   node scripts/web-lockup.mjs
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "apps/web/public/brand");
const NUM = /-?\d*\.?\d+/g;
const fmt = (n, dp) => String(+n.toFixed(dp)).replace(/^(-?)0\./, "$1.");

// Douglas–Peucker: drops points closer than `tol` to the line they sit on.
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0];
  const [bx, by] = pts[pts.length - 1];
  const len = Math.hypot(bx - ax, by - ay);
  let far = 0;
  let max = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const d = len ? Math.abs((by - ay) * x - (bx - ax) * y + bx * ay - by * ax) / len : Math.hypot(x - ax, y - ay);
    if (d > max) [max, far] = [d, i];
  }
  if (max <= tol) return [pts[0], pts[pts.length - 1]];
  return [...simplify(pts.slice(0, far + 1), tol).slice(0, -1), ...simplify(pts.slice(far), tol)];
}

// Drawn at `scale`, so decimals and tolerance are set for the finished size.
// Written as steps from the last point (short numbers), each taken from the
// rounded position, so rounding never builds up.
function slim(d, scale) {
  const dp = scale < 0.2 ? 0 : 1;
  if (/[^MLZHVCQ\d\s.,-]/.test(d)) throw new Error("unexpected path command");
  const round = (v) => +v.toFixed(dp);
  let out = "";
  let at = [0, 0]; // exact
  let pen = [0, 0]; // as written
  let start = [0, 0];
  let run = []; // a stretch of straight lines
  const step = (cmd, n) => {
    const nums = n.map((v, i) => fmt(round(v) - pen[i % 2], dp));
    out += cmd + nums.join(" ").replace(/ -/g, "-");
    pen = n.slice(-2).map(round);
  };
  const flush = () => {
    if (run.length > 1) for (const p of simplify(run, 0.05 / scale).slice(1)) step("l", p);
    run = [];
  };
  for (const c of d.match(/[a-zA-Z][^a-zA-Z]*/g)) {
    let n = (c.slice(1).match(NUM) ?? []).map(Number);
    if (c[0] === "H") n = [n[0], at[1]];
    if (c[0] === "V") n = [at[0], n[0]];
    if ("LHV".includes(c[0])) {
      if (!run.length) run = [at];
      for (let i = 0; i < n.length; i += 2) run.push([n[i], n[i + 1]]);
      at = run[run.length - 1];
      continue;
    }
    flush();
    if (c[0] === "Z") {
      out += "z";
      [at, pen] = [start, start.map(round)];
      continue;
    }
    const size = { M: 2, C: 6, Q: 4 }[c[0]];
    if (n.length % size || (c[0] === "M" && n.length > 2)) throw new Error("unexpected path shape");
    for (let i = 0; i < n.length; i += size) step(c[0].toLowerCase(), n.slice(i, i + size));
    at = n.slice(-2);
    if (c[0] === "M") start = at;
  }
  flush();
  return out;
}

const master = await readFile(path.join(ROOT, "brand/fullset-header-lockup.svg"), "utf8");
let web = master
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/>\s+</g, "><")
  .replace(/<path[^>]*? d="[^"]*"/g, (tag) => {
    const scale = tag.includes("scale(0.125)") ? 0.125 : /transform=/.test(tag) ? 1 : master.indexOf(tag) < master.indexOf("</g>") ? 0.2355 : 1;
    return tag.replace(/ d="([^"]*)"/, (_, d) => ` d="${slim(d, scale)}"`);
  });

const pixels = (svg) => sharp(Buffer.from(svg), { density: 144 }).resize(1290).flatten({ background: "#7f7f7f" }).raw().toBuffer();
async function check(name, svg, reference) {
  const [a, b] = await Promise.all([pixels(svg), pixels(reference)]);
  let off = 0;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 64) off++;
  const share = off / a.length;
  console.log(`${name}: ${Buffer.byteLength(svg)} bytes (was ${Buffer.byteLength(reference)}), ${(share * 100).toFixed(3)}% of pixels differ at 1290px wide`);
  if (share > 0.0005) throw new Error(`${name} doesn't match the master`);
}
await check("dark theme", web, master);
const lightRef = await readFile(path.join(PUBLIC, "fullset-header-lockup-light.svg"), "utf8");
const light = web.replaceAll("#FFFFFF", "#0B1533");
await check("light theme", light, lightRef);
await writeFile(path.join(PUBLIC, "fullset-header-lockup.svg"), web);
await writeFile(path.join(PUBLIC, "fullset-header-lockup-light.svg"), light);
