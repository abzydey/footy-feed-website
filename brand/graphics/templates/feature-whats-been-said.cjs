// Feature post: What's Been Said (podcast search). The Home card (element
// screenshot) above one phone screen of the search page, both from the live
// site at 3x, in assets/. `top` is how far down (390px CSS pixels) the screen starts.
const fs = require("fs"), path = require("path");
const { page } = require("../common.cjs");
const css = `
h1{font-size:76px}
.card{width:820px;margin:0 auto;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.45),0 0 50px rgba(168,85,247,.22)}
.card img{width:820px;display:block;border-radius:20px}
.lab{font-weight:800;font-size:22px;letter-spacing:2px;text-transform:uppercase;color:#A855F7;text-align:center;margin:22px 0 12px}
.frame{width:414px;margin:0 auto;padding:12px;border-radius:44px;background:#05091c;border:2px solid rgba(255,255,255,.14);box-shadow:0 30px 70px rgba(0,0,0,.45),0 0 60px rgba(168,85,247,.18)}
.scr{width:390px;height:400px;overflow:hidden;border-radius:32px;background:#0B1533}
.scr img{width:390px;display:block;margin-top:-56px}
`;
const body = `<div class="lab">On your Home page</div><div class="card"><img src="../assets/feature-wbs-card.png"></div>
<div class="lab">Search any player, club or topic</div><div class="frame"><div class="scr"><img src="../assets/feature-wbs-search.png"></div></div>`;
const html = page("WHAT'S BEEN SAID", "ON FULL SET", "<b>Every NRL podcast and show, searchable</b>, jumping straight to the moment they talk about it", "", body, "", css);
fs.writeFileSync(path.join(__dirname, "../out/feature-whats-been-said.html"), html);
console.log("out/feature-whats-been-said.html");
