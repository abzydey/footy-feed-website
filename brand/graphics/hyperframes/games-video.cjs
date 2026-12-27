// "Most games in the NRL era" (9:16). See players.cjs.
//   node brand/graphics/hyperframes/games-video.cjs <project> <fonts-dir>
require("./players.cjs")({
  data: "nrl-games-1998-2026.json", per: 25, unit: "games", check: ["Cameron Smith", 430], hero: "Storm", x0: 275,
  LINE: {
    1998: "Everyone starts from zero.",
    2001: "Richard Swain leads the way on 108.",
    2005: "Luke Priddis is the first to 200.",
    2009: "El Masri takes over, then retires.",
    2011: "Hindmarsh and Lockyer both pass 300.",
    2016: "Corey Parker finishes on 347.",
    2017: "Cameron Smith takes over.",
    2019: "Smith is the first to 400.",
    2020: "He finishes on 430.",
    2026: "Cherry-Evans is up to second on 379.",
  },
  sub: "Most games in the NRL era", endSub: "Most games, 1998 to 2026",
  open: "WHO'S PLAYED<br>THE MOST?", end: "WILL ANYONE<br>GET TO 430?",
  startLine: "One jersey is 25 games. Here we go.",
  endLine: "Cameron Smith 430. Nobody else has 400.",
  src: "Games from 1998 on, finals included.<br>Source: Rugby League Project.",
});
