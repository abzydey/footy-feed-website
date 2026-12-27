// "Most points in the NRL era" (9:16). See players.cjs.
//   node brand/graphics/hyperframes/points-video.cjs <project> <fonts-dir>
require("./players.cjs")({
  data: "nrl-points-1998-2026.json", per: 200, unit: "points", check: ["Cameron Smith", 2786], hero: "Storm", room: 150,
  LINE: {
    1998: "Ivan Cleary tops it. Yep, Nathan's dad.",
    2001: "Joey Johns takes over at the top.",
    2004: "342 for El Masri. Still the season record.",
    2009: "El Masri finishes up on 2,342.",
    2013: "Four years retired and still well clear.",
    2017: "Nathan Cleary tops it at 19.",
    2018: "Cameron Smith goes past El Masri.",
    2020: "Smith finishes up on 2,786.",
    2023: "Jarrod Croker goes past El Masri too.",
  },
  sub: "Most points in the NRL era", endSub: "Most points, 1998 to 2026",
  open: "WHO HAS THE<br>MOST POINTS?", end: "WHO CATCHES<br>CAM SMITH?",
  startLine: "One jersey is 200 points. Here we go.",
  endLine: "Cameron Smith 2,786. Adam Reynolds is 188 behind.",
  src: "Points from 1998 on, finals included.<br>Source: Rugby League Project.",
});
