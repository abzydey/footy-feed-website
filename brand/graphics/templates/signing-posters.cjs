// Cover and last slide for a swipe post of signing posters. The posters between
// them are the site's own (fullset.au/signings/:id → Share this signing).
// node brand/graphics/templates/signing-posters.cjs <folder with the poster PNGs and phone.png>
const fs = require("fs"), path = require("path");
const { page } = require("../common.cjs");
const dir = path.resolve(process.argv[2]);
const src = (n) => "file://" + path.join(dir, n + ".png");
const out = (name, html) => (fs.writeFileSync(path.join(__dirname, "../out", name + ".html"), html), console.log("out/" + name + ".html"));

const fan = [["munster", -9, 40, 70], ["best", 9, 516, 70], ["grant", 0, 246, 0]]; // name, tilt, left, top
out("signing-posters-cover", page("THE BIGGEST SIGNINGS<br>SINCE NOVEMBER", "SIGNED", "<b>10 confirmed moves.</b> Swipe to see them all →", "",
  `<div class="fan">${fan.map(([n, r, x, y]) => `<img src="${src(n)}" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)">`).join("")}</div>`, "",
  `h1{font-size:84px}.fan{position:absolute;left:0;top:470px;width:1080px;height:640px}
.fan img{position:absolute;width:500px;border-radius:30px;box-shadow:0 30px 80px rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.12)}
.fan img:nth-child(1){width:440px}.fan img:nth-child(2){width:440px;left:600px!important}.fan img:nth-child(3){width:488px;left:296px!important}`));

const steps = ["Go to <b>fullset.au</b> and tap Signings", "Tap any confirmed signing", "Tap <b>Share this signing</b>"];
out("signing-posters-end", page("SHARE YOUR CLUB'S<br>NEW SIGNING", "NEW ON FULL SET", "<b>Every confirmed signing gets a poster</b> in the new club's colours", "",
  `<div class="cols"><div class="frame"><img src="${src("phone")}"></div><ol>${steps.map((s, i) => `<li><i>${i + 1}</i><span>${s}</span></li>`).join("")}<li class="free">Free, for every club</li></ol></div>`, "",
  `h1{font-size:84px}.cols{display:flex;gap:56px;margin-top:40px;align-items:center}
.frame{width:424px;padding:12px;border-radius:46px;background:#05091c;border:2px solid rgba(255,255,255,.14);box-shadow:0 30px 70px rgba(0,0,0,.45);flex:none}
.frame img{width:396px;display:block;border-radius:34px}
ol{list-style:none;display:grid;gap:44px}li{display:flex;gap:22px;align-items:center;font-size:33px;font-weight:600;line-height:1.25;color:rgba(255,255,255,.8)}li b{color:#fff}
li i{font-family:Saira;font-weight:900;font-size:64px;line-height:1;color:#A855F7;width:52px;flex:none}.free{color:#fff;font-weight:800}`));
