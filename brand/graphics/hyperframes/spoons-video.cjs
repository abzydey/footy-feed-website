// "Every wooden spoon since 1908" (9:16): a wooden spoon for every last place.
//   node brand/graphics/hyperframes/spoons-video.cjs <project> <fonts-dir>
const { make, read } = require("./tally.cjs");
const wob = (a) => ((Math.sin(a * 12.9898) * 43758.5453) % 1) * 0.35; // whittled by hand
// A rounded bowl, then the handle.
const PTS = [...Array.from({ length: 19 }, (_, i) => { const a = ((-245 + i * 17.2) * Math.PI) / 180; return [20 + 10.2 * Math.cos(a), 8.5 + 12 * Math.sin(a)]; }), [23, 41], [17, 41]];
const A = (32 * Math.PI) / 180;
const outline = (k) => PTS.map(([x, y], i) => {
  const a = x - 20 + wob(k * 31 + i), b = y - 20 + wob(k * 57 + i + 9);
  return `${i ? "L" : "M"}${(20 + a * Math.cos(A) - b * Math.sin(A)).toFixed(1)} ${(20 + a * Math.sin(A) + b * Math.cos(A)).toFixed(1)}`;
}).join("") + "Z";
const wood = `<rect x="-6" y="-6" width="54" height="54" fill="#D9A15F"/><g transform="rotate(32 20 20)"><ellipse cx="20" cy="8.5" rx="6.4" ry="8" fill="#B97B3A"/><path d="M18.9 23V40M21.2 27V37" stroke="#B97B3A" stroke-width=".8"/></g>`;
const big = `<svg style="position:absolute;left:190px;top:640px;width:700px;height:700px;overflow:visible" viewBox="-1 0 42 41"><clipPath id="wb"><path d="${outline(3)}"/></clipPath><g clip-path="url(#wb)">${wood}</g><path d="${outline(3)}" fill="none" stroke="#fff" stroke-width=".7"/></svg>`;
make({
  P: read("wooden-spoons-1908-2026.json").spoons, total: 120, outline, icon: () => wood, wall: big,
  // Checked against the list of last places.
  LINE: {
    1908: "Cumberland come last, then fold.",
    1918: "Annandale lose every game.",
    1937: "Ten for University. That was their last season.",
    1946: "Souths don't win a game.",
    1961: "Six straight for Parra.",
    1966: "The Roosters don't win a game either.",
    1967: "Cronulla's first season. Straight to the spoon.",
    1978: "Three straight for Newtown.",
    1982: "Canberra's first season, and their only spoon.",
    1999: "Wests go out with number 17.",
    2002: "Bulldogs lose 37 points over the salary cap.",
    2010: "Storm play the whole year for zero points.",
    2017: "Three straight for Newcastle.",
    2020: "Broncos get their first.",
    2024: "Three straight for the Wests Tigers.",
    2026: "First one for the Dragons since the merger.",
  },
  // Clubs that folded with three or fewer leave the table, so it stays readable.
  gone: { Cumberland: 1908, Annandale: 1920, Crushers: 1997, Seagulls: 1998, Steelers: 1998 },
  sub: "Every wooden spoon since 1908", endSub: "Every wooden spoon, 1908 to 2026",
  open: "WHO'S COME<br>LAST MOST?", end: "SORRY,<br>PARRA.",
  startLine: "One spoon for every last place.",
  endLine: "Parra have the most of today's clubs. Manly have never had one.",
  src: "Source: Rugby League Project, Wikipedia.<br>Merged clubs are counted separately.",
});
