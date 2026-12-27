// "Most tries in the NRL era" (9:16). See players.cjs.
//   node brand/graphics/hyperframes/tries-video.cjs <project> <fonts-dir>
require("./players.cjs")({
  data: "nrl-tries-1998-2026.json", per: 10, unit: "tries", check: ["Alex Johnston", 240], hero: "Rabbitohs",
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
