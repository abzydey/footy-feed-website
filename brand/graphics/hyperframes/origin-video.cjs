// State of Origin series wins since 1982 (9:16): the screen flips maroon and blue.
//   node brand/graphics/hyperframes/origin-video.cjs <project> <fonts-dir>
const { make, read } = require("./tally.cjs");
const { jersey } = require("../jerseys.cjs");
make({
  P: read("origin-series-1982-2026.json").series, total: 43, beat: 0.6, duo: ["Queensland", "NSW"],
  LINE: {
    1982: "The first three-game series goes to Queensland.",
    1986: "Blues win all three games.",
    1989: "Two sweeps in a row for the Maroons.",
    1994: "Three straight for the Blues.",
    1995: "Fatty's nobodies win it 3-0.",
    1999: "A draw. Queensland keep the shield.",
    2002: "Another draw. Queensland keep it again.",
    2005: "Joey comes back. Three straight for the Blues.",
    2013: "That's eight straight for Queensland.",
    2014: "The Blues finally stop it.",
    2017: "Three more for Queensland.",
    2020: "The \"worst Queensland team ever\" wins it.",
    2024: "Blues win the decider in Brisbane.",
    2026: "Back to the Blues.",
  },
  label: (w) => w[0] ? w[0] + " win it" : "Series drawn",
  sub: "Every Origin series since 1982", endSub: "Origin series wins, 1982 to 2026",
  open: "MAROON<br>OR BLUE?", end: "MAROON<br>OR BLUE?",
  wall: jersey("Queensland", 440, 3).replace("overflow", "position:absolute;left:52px;top:700px;overflow") + jersey("NSW", 440, 8).replace("overflow", "position:absolute;left:578px;top:700px;overflow"),
  startLine: "A jersey for every series win.",
  endLine: "Queensland 25, New South Wales 18, two draws.",
  src: "Series wins from 1982, when it<br>became three games a year.",
});
