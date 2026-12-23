// Checks every club accent in apps/web/src/lib/clubTheme.ts is readable:
// at least 4.5:1 as small text on the page and card colours of each theme,
// and with its own text colour as a solid button.   npx tsx scripts/check-club-theme.mjs
import { CLUB_ACCENTS } from "../apps/web/src/lib/clubTheme.ts";

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
let bad = 0;
for (const [club, { dark, light }] of Object.entries(CLUB_ACCENTS)) {
  const on = (hex) => (lum(hex) > 0.3 ? "#0B1533" : "#FFFFFF");
  const checks = { "dark/page": ratio(dark, "#0B1533"), "dark/card": ratio(dark, "#142048"), "dark/tab": ratio(dark, "#1C2A58"), "dark/button": ratio(dark, on(dark)), "light/page": ratio(light, "#F1F3F9"), "light/card": ratio(light, "#FFFFFF"), "light/button": ratio(light, on(light)) };
  const low = Object.entries(checks).filter(([, r]) => r < 4.5);
  if (low.length) bad++;
  console.log(low.length ? "LOW" : "ok ", club, low.map(([k, r]) => `${k} ${r.toFixed(2)}`).join(", "));
}
process.exit(bad ? 1 : 0);
