// "Every premiership since 1908" (9:16): a jersey per title, and the whole
// screen turns the colour of that year's premiers (owner, 27 Dec 2026, after
// fans said the wins race looked "a bit AI": flat colour, no glow or shine, no
// made-up music; the owner adds a song in Instagram). Full Set's own parts never
// change: purple opening and closing, navy strip, slanted numbers, logo.
//
//   npx -y hyperframes@0.10.37 init prem --non-interactive --skip-skills
//   node brand/graphics/hyperframes/premiers-video.cjs prem <fonts-dir>
//   cd prem && npx -y hyperframes@0.10.37 check && npx -y hyperframes@0.10.37 render -o prem.mp4
//
// Data: docs/research/premiers-1908-2026.json. <fonts-dir>: see market-wrap-video.cjs.
const { make, read } = require("./tally.cjs");
// The lines. Every one was checked against the list of premiers.
const LINE = {
  1908: "Souths win the first one.",
  1913: "Three straight for the Roosters.",
  1922: "Norths go back to back, and that's it for them.",
  1929: "Souths win five on the trot.",
  1943: "Newtown win their third and last.",
  1952: "Number four for Wests, and their last.",
  1956: "St George win one. Watch this.",
  1966: "That's 11 straight. Good luck beating that.",
  1971: "20 for Souths. The next one's 43 years away.",
  1983: "Three straight for Parra.",
  1986: "Number four for Parra. Still waiting on five.",
  1989: "Canberra take it out of Sydney for the first time.",
  1997: "Two comps that year, so two premiers.",
  2005: "The year of Benji's flick pass.",
  2007: "Storm stripped. 2009 as well.",
  2014: "Souths. 43 years later.",
  2015: "Thurston. Golden point.",
  2016: "Sharks fans, you can turn the porch light off.",
  2024: "Four straight for Penrith.",
  2026: "Number 16 for the Roosters.",
};
make({
  P: read("premiers-1908-2026.json").premiers, LINE, total: 118,
  sub: "Every premiership since 1908", endSub: "Every premiership, 1908 to 2026",
  open: "WHO'S WON<br>THE MOST?", end: "WHO'S YOUR<br>CLUB?",
  startLine: "A jersey for every title. Find your club.",
  endLine: "Titans, Warriors and Dolphins fans: your time will come.",
  src: "Source: Rugby League Project.<br>Merged clubs are counted separately.",
});
