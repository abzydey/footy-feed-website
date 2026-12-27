// Counting videos for players instead of clubs: the top 10 after every season, a jersey
// for every `per` in the colours the player wore for it. The screen is the club of that
// season's best (or, in the games one, of whoever leads).
const { make, read } = require("./tally.cjs");
const { clubs, jersey } = require("../jerseys.cjs");
const CODE = { ADL: "Rams", BAL: "Balmain", BRI: "Broncos", CAN: "Raiders", CBY: "Bulldogs", CRO: "Sharks", DOL: "Dolphins", GLD: "Titans", ILL: "Steelers", MAN: "Sea Eagles", MEL: "Storm", NEA: "Northern Eagles", NEW: "Knights", NOR: "North Sydney", NQL: "Cowboys", PAR: "Eels", PEN: "Panthers", SGI: "Dragons", SOU: "Rabbitohs", STG: "St George", SYD: "Roosters", WAR: "Warriors", WES: "Western Suburbs", WST: "Wests Tigers" };
const fmt = (n) => n.toLocaleString("en-AU");
module.exports = ({ data, per, unit, check, hero, ...cfg }) => {
const { seasons, players } = read(data);
const rows = {}, icons = [], worn = {}, steps = {}, P = {}, names = {}, num = players.map(() => 0);
players.forEach((p, i) => {
  const [f, ...l] = p.name.split(" ");
  rows["p" + i] = { name: `${f[0]}. ${l.join(" ")}` };
});
let order = [];
for (const [y, { best, by }] of Object.entries(seasons)) {
  players.forEach((p, i) => {
    const was = num[i];
    num[i] += p.tries[y] ?? 0;
    for (let n = Math.floor(was / per); n < Math.floor(num[i] / per); n++) icons.push(["p" + i, n, y]), (worn[`p${i}-${n}`] = CODE[p.club[y]]);
  });
  // Level players stay in the order they were in.
  const pos = (i) => (order.includes("p" + i) ? order.indexOf("p" + i) : 99);
  order = players.map((_, i) => i).sort((a, b) => num[b] - num[a] || pos(a) - pos(b)).slice(0, 10).map((i) => "p" + i);
  const last = (n) => n.split(" ").slice(1).join(" ");
  names[y] = by.length === 1 ? `${by[0][0]}, ${fmt(best)} ${unit}` : `${by.slice(0, -1).map((b) => last(b[0])).join(", ")} and ${last(by.at(-1)[0])}, ${fmt(best)} each`;
  // White lettering first, so it reads on both halves when two share it.
  P[y] = by.map((b) => CODE[b[1]]).sort((a, b) => (clubs[b][2] === "#FFFFFF") - (clubs[a][2] === "#FFFFFF"));
  steps[y] = { w: P[y], order, cnt: Object.fromEntries(num.map((n, i) => ["p" + i, Math.floor(n / per)])), num: Object.fromEntries(num.map((n, i) => ["p" + i, fmt(n)])), hi: by.map((b) => "p" + players.findIndex((p) => p.name === b[0])) };
}
const top = players.findIndex((p) => p.name === check[0]);
if (num[top] !== check[1]) throw new Error(`totals don't add up: ${num[top]}`);
make({
  P, names, table: { rows, steps, icons }, icon: (s, n) => clubs[worn[`${s}-${n}`]][4], total: icons.length, beat: 1,
  wall: jersey(hero, 620, 4).replace("overflow", "position:absolute;left:230px;top:690px;overflow"), ...cfg,
});
};
