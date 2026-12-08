// Feature post: What's Been Said (podcast search): one large phone screen of
// the search page from the live site at 3x (assets/feature-wbs-search.png,
// stitched so the result to show sits under the search box).
const fs = require("fs"), path = require("path");
const { page } = require("../common.cjs");
const W = 620; // phone screen width (the screenshot is a 390px-wide page at 3x)
const css = `
h1{font-size:76px}
.lab{font-weight:800;font-size:24px;letter-spacing:2px;text-transform:uppercase;color:#A855F7;text-align:center;margin:30px 0 16px}
.frame{width:${W + 24}px;margin:0 auto;padding:12px;border-radius:52px;background:#05091c;border:2px solid rgba(255,255,255,.14);box-shadow:0 30px 70px rgba(0,0,0,.45),0 0 60px rgba(168,85,247,.2)}
.scr{width:${W}px;height:${Math.round(W * 1.24)}px;overflow:hidden;border-radius:40px;background:#0B1533}
.scr img{width:${W}px;display:block;margin-top:-${Math.round(56 * W / 390)}px}
`;
const body = `<div class="lab">Search any player, club or topic</div><div class="frame"><div class="scr"><img src="../assets/feature-wbs-search.png"></div></div>`;
const html = page("WHAT'S BEEN SAID", "ON FULL SET", "<b>Every NRL podcast and show, searchable</b>, jumping straight to the moment they talk about it", "", body, "", css);
fs.writeFileSync(path.join(__dirname, "../out/feature-whats-been-said.html"), html);
console.log("out/feature-whats-been-said.html");
