// "Most tries in the NRL era" (9:16): the top 10 after every season, a jersey for every
// 10 tries in the colours the player wore for the 10th. The screen is the club of that
// season's top scorer.
//   node brand/graphics/hyperframes/tries-video.cjs <project> <fonts-dir>
const { make, read } = require("./tally.cjs");
const { clubs } = require("../jerseys.cjs");
const { seasons, players } = read("nrl-tries-1998-2026.json");
const CODE = { ADL: "Rams", BAL: "Balmain", BRI: "Broncos", CAN: "Raiders", CBY: "Bulldogs", CRO: "Sharks", DOL: "Dolphins", GLD: "Titans", ILL: "Steelers", MAN: "Sea Eagles", MEL: "Storm", NEA: "Northern Eagles", NEW: "Knights", NOR: "North Sydney", NQL: "Cowboys", PAR: "Eels", PEN: "Panthers", SGI: "Dragons", SOU: "Rabbitohs", STG: "St George", SYD: "Roosters", WAR: "Warriors", WES: "Western Suburbs", WST: "Wests Tigers" };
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
    for (let n = Math.floor(was / 10); n < Math.floor(num[i] / 10); n++) icons.push(["p" + i, n, y]), (worn[`p${i}-${n}`] = CODE[p.club[y]]);
  });
  // Level players stay in the order they were in.
  const pos = (i) => (order.includes("p" + i) ? order.indexOf("p" + i) : 99);
  order = players.map((_, i) => i).sort((a, b) => num[b] - num[a] || pos(a) - pos(b)).slice(0, 10).map((i) => "p" + i);
  const last = (n) => n.split(" ").slice(1).join(" ");
  names[y] = by.length === 1 ? `${by[0][0]}, ${best} tries` : `${by.slice(0, -1).map((b) => last(b[0])).join(", ")} and ${last(by.at(-1)[0])}, ${best} each`;
  // White lettering first, so it reads on both halves when two share it.
  P[y] = by.map((b) => CODE[b[1]]).sort((a, b) => (clubs[b][2] === "#FFFFFF") - (clubs[a][2] === "#FFFFFF"));
  steps[y] = { w: P[y], order, cnt: Object.fromEntries(num.map((n, i) => ["p" + i, Math.floor(n / 10)])), num: Object.fromEntries(num.map((n, i) => ["p" + i, n])), hi: by.map((b) => "p" + players.findIndex((p) => p.name === b[0])) };
}
if (num[players.findIndex((p) => p.name === "Alex Johnston")] !== 240) throw new Error("tries don't add up");
const { jersey } = require("../jerseys.cjs");
make({
  P, names, table: { rows, steps, icons }, icon: (s, n) => clubs[worn[`${s}-${n}`]][4], total: icons.length, beat: 1,
  wall: jersey("Rabbitohs", 620, 4).replace("overflow", "position:absolute;left:230px;top:690px;overflow"),
  // Checked against the season totals and the list of premiers.
  LINE: {
    1998: "Darren Smith gets 23 for the premiers.",
    2001: "Blacklock tops it three years running.",
    2003: "Wesser gets 25 for the premiers.",
    2005: "Nigel Vagana takes over at the top.",
    2009: "El Masri finishes level with Vagana on 140.",
    2013: "Slater goes past them both.",
    2015: "Semi Radradra gets 24 in 18 games.",
    2018: "Slater finishes up on 190.",
    2022: "30 for Johnston. Two years in a row.",
    2024: "Johnston goes past Slater.",
    2026: "30 again for Johnston. That's 240.",
  },
  sub: "Most tries in the NRL era", endSub: "Most tries, 1998 to 2026",
  open: "WHO'S SCORED<br>THE MOST?", end: "CATCH HIM<br>IF YOU CAN.",
  startLine: "One jersey is 10 tries. Here we go.",
  endLine: "Johnston 240. Nobody else in the NRL era has 200.",
  src: "Tries from 1998 on, finals included.<br>Source: Rugby League Project.",
});
