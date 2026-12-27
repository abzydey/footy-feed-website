// Full Set's cut-out club jerseys, shared by the premiership video and the market
// wrap. clubs[name] = [name on screen, screen colour, text colour, year colour, jersey].
const NAVY = "#0B1533", W = "#FFFFFF", K = "#111111";
// Jerseys are our own simple drawings of club colours, not real kits.
const hoops = (cols, n) => Array.from({ length: n }, (_, i) => `<rect y="${(i * 40) / n}" width="40" height="${40 / n + 0.3}" fill="${cols[i % cols.length]}"/>`).join("");
const vee = (b, v) => `<rect width="40" height="40" fill="${b}"/><path d="M4 3L20 25L36 3" fill="none" stroke="${v}" stroke-width="7"/>`;
const bands = (b, ...cs) => `<rect width="40" height="40" fill="${b}"/>` + cs.map((c, i) => `<rect y="${14 + i * 4.6}" width="40" height="4.8" fill="${c}"/>`).join("");
// name on screen, screen colour, text colour, year colour, jersey
const clubs = {
  Rabbitohs: ["Souths", "#0B6B38", W, W, hoops(["#0A8A3F", "#E0202B"], 5)],
  Roosters: ["Roosters", "#00305E", W, W, bands("#00305E", "#E82C2E", W, "#E82C2E")],
  "St George": ["St George", "#D8141F", W, W, vee(W, "#D8141F")],
  Balmain: ["Balmain", "#F47A1F", K, K, hoops([K, "#F47A1F"], 6)],
  Bulldogs: ["Bulldogs", "#1746C7", W, W, vee("#1746C7", W)],
  "Sea Eagles": ["Sea Eagles", "#741B47", W, W, hoops(["#741B47", "#741B47", W], 9)],
  Broncos: ["Broncos", "#6C1D45", W, "#FABF16", bands("#6C1D45", "#FABF16", "#FABF16")],
  Panthers: ["Panthers", K, W, W, bands(K, "#D5202B", "#FFD326", "#15943B")],
  "Western Suburbs": ["Wests", "#2A2A2A", W, W, vee(K, W)],
  Eels: ["Eels", "#FFD326", "#043674", "#043674", hoops(["#043674", "#FFD326"], 6)],
  Storm: ["Storm", "#440085", W, "#F9B019", vee("#440085", "#F9B019")],
  Newtown: ["Newtown", "#1F4FB0", W, W, bands("#1F4FB0", W, W)],
  Raiders: ["Raiders", "#36AF24", NAVY, NAVY, bands("#36AF24", W, "#0A4DA2", "#FFD326")],
  "North Sydney": ["Norths", "#A3101B", W, W, hoops([K, "#D5202B"], 6)],
  Knights: ["Knights", "#0254A6", W, W, `<rect width="40" height="21" fill="#0254A6"/><rect y="20" width="40" height="20" fill="#EE3524"/>`],
  "Wests Tigers": ["Wests Tigers", "#F6730B", K, K, vee("#F6730B", K)],
  Dragons: ["Dragons", "#C8102E", W, W, vee(W, "#C8102E")],
  Cowboys: ["Cowboys", "#082C5F", W, "#FFDD02", bands("#082C5F", "#FFDD02", W)],
  Sharks: ["Sharks", "#6FD0EF", K, K, bands("#6FD0EF", K, W, K)],
  Titans: ["Titans", "#009DDC", NAVY, NAVY, bands("#009DDC", "#FDB515", "#0B2A4A", "#FDB515")],
  Warriors: ["Warriors", "#231F20", W, W, vee("#231F20", "#1E9E5A")],
  Dolphins: ["Dolphins", "#C8102E", W, "#FFD9A0", bands("#D5202B", W, "#C9A24B")],
  Cumberland: ["Cumberland", "#1F3B73", W, "#FFD326", hoops(["#1F3B73", "#FFD326"], 6)],
  Annandale: ["Annandale", "#7A1F2B", W, "#FFD326", hoops(["#7A1F2B", "#FFD326"], 6)],
  University: ["University", "#1D4E9E", W, "#FFD326", hoops(["#1D4E9E", "#FFD326"], 8)],
  Steelers: ["Steelers", "#B3121D", W, W, bands("#D5202B", W, W)],
  Seagulls: ["Seagulls", "#F2C21A", K, K, bands("#F2C21A", K, W, K)],
  Crushers: ["Crushers", "#1C3C8C", W, "#FFD326", bands("#1C3C8C", "#FFD326", "#D5202B")],
  Rams: ["Rams", "#16305C", W, "#FFD326", bands("#16305C", "#D5202B", "#FFD326")],
  "Northern Eagles": ["Northern Eagles", "#741B47", W, W, bands("#741B47", W, "#D5202B", W)],
  Queensland: ["Queensland", "#6B1230", W, W, vee("#7D1535", W)],
  NSW: ["New South Wales", "#74BDEB", NAVY, NAVY, vee("#8FCDF2", NAVY)],
  Bears: ["Bears", "#A3101B", W, W, hoops([K, "#D5202B"], 6)],
  Chiefs: ["Chiefs", "#111111", W, "#FFCD00", bands(K, "#D5202B", "#FFCD00")],
};
const shape = "M13 3L3 9L0 19L8 21L9 38L31 38L32 21L40 19L37 9L27 3Q20 9 13 3Z";
const PTS = [[13, 3], [3, 9], [0.5, 19], [8, 21], [9, 38], [31, 38], [32, 21], [39.5, 19], [37, 9], [27, 3]];
const wob = (a) => ((Math.sin(a * 12.9898) * 43758.5453) % 1) * 1.15; // cut by hand: no two quite the same
const cut = (k) => PTS.map(([x, y], i) => `${i ? "L" : "M"}${(x + wob(k * 31 + i)).toFixed(1)} ${(y + wob(k * 57 + i + 9)).toFixed(1)}`).join("") + `Q${(20 + wob(k + 3)).toFixed(1)} ${(9 + wob(k + 5)).toFixed(1)} ${(13 + wob(k * 31)).toFixed(1)} ${(3 + wob(k * 57 + 9)).toFixed(1)}Z`;
const jig = (i) => (((i * 7919) % 9) - 4) * 1.3; // a few degrees each way, as if put there by hand

// One jersey as an SVG. k picks the cut (every number a little different).
let n = 0;
const jersey = (club, size, k, stroke = "#fff", sw = 1.4) => {
  const id = `jz${n++}`, d = cut(k);
  return `<svg width="${size}" height="${size}" viewBox="-1 0 42 41" style="overflow:visible;transform:rotate(${jig(k).toFixed(1)}deg)"><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${clubs[club][4]}</g><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"/></svg>`;
};
module.exports = { clubs, shape, cut, jig, jersey };
