// "Who makes the top 8 most?" (9:16), NRL era: a jersey for every top 8 finish.
// The screen is the colour of the club that finished first; clubs that missed fade.
//   node brand/graphics/hyperframes/top8-video.cjs <project> <fonts-dir>
const { make, read } = require("./tally.cjs");
make({
  P: read("top8-1998-2026.json").top8, total: 230, beat: 1, dim: true,
  // Checked against the ladders and the list of premiers.
  LINE: {
    1998: "Broncos finish first and win the lot.",
    2001: "Eels finish first, then lose the grand final.",
    2002: "Bulldogs miss out over the salary cap.",
    2005: "First time in for the Wests Tigers. They win it.",
    2006: "Storm finish first. They lose it later over the cap.",
    2009: "Eels sneak in 8th and make the grand final.",
    2010: "Storm miss out. Salary cap.",
    2011: "Wests Tigers get in. They haven't been back.",
    2016: "Sharks finish third and win their first.",
    2018: "Dragons get in. They haven't been back.",
    2021: "Titans squeeze in.",
    2023: "Warriors finish fourth.",
    2026: "Dolphins in for the first time. Storm miss for the first time since 2010.",
  },
  label: (w) => w[0] + " finish first",
  sub: "Top 8 finishes in the NRL era", endSub: "Top 8 finishes, 1998 to 2026",
  open: "WHO MAKES<br>THE TOP 8?", end: "WHERE'S<br>YOUR CLUB?",
  startLine: "A jersey for every top 8 finish.",
  endLine: "Storm 25 out of 29. Wests Tigers, 3 out of 27.",
  src: "Merged clubs count from their merger.<br>Norths and St George also made it in 1998.",
});
