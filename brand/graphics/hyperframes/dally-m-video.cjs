// "Every Dally M Medal since 1980" (9:16): a jersey per medal, for the winner's club,
// with the player's name under the year.
//   node brand/graphics/hyperframes/dally-m-video.cjs <project> <fonts-dir>
const { make, read } = require("./tally.cjs");
const W = read("dally-m-1980-2026.json").winners, map = (f) => Object.fromEntries(Object.entries(W).map(([y, w]) => [y, f(w)]));
make({
  P: map((w) => w.map((x) => x[1])), total: 47, beat: 0.9, split: 800,
  names: map((w) => (!w.length ? "Not awarded" : w.length === 1 ? w[0][0] : w.map((x) => x[0].split(" ").at(-1)).join(" and "))),
  LINE: {
    1980: "Robert Laurie wins it at Souths.",
    1987: "Back to back for Peter Sterling.",
    1989: "Gavin Miller goes back to back too.",
    1997: "Super League war. Nobody gets one.",
    2002: "Number three for Joey Johns.",
    2003: "No medal. The players were in a pay dispute.",
    2014: "Hayne and Thurston can't be split.",
    2015: "Four for Thurston. Nobody else has four.",
    2018: "The Warriors get their first.",
    2023: "Ponga wins it by a point.",
    2026: "Nathan Cleary finally gets one.",
  },
  sub: "Every Dally M Medal since 1980", endSub: "Dally M Medals by club, 1980 to 2026",
  open: "WHO WINS<br>THE DALLY M?", end: "WHO'S NEXT<br>IN 2027?",
  startLine: "A jersey for every medal.",
  endLine: "Wests Tigers, Titans and Dolphins fans: still waiting on one.",
  src: "Shared in 2014 and 2016.<br>Merged clubs are counted separately.",
});
