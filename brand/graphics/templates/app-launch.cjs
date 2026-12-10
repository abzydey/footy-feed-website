// App Store launch post (11 Dec 2026): two of the App Store screenshots
// (docs/app-store/screenshots) under the headline.
const fs = require("fs"), path = require("path");
const { page } = require("../common.cjs");
const shots = ["1-home", "4-signings"];
const imgs = shots.map((s, i) => `<img class="shot ${i ? "b" : "a"}" src="../../../docs/app-store/screenshots/${s}.png">`).join("");
const css = `
h1{font-size:88px}
.shots{display:flex;justify-content:center;gap:40px;margin-top:24px}
.shot{width:318px;border-radius:34px;border:2px solid rgba(255,255,255,.14);box-shadow:0 30px 70px rgba(0,0,0,.45),0 0 60px rgba(168,85,247,.22)}
.b{margin-top:24px}
.store{display:inline-flex;align-items:center;gap:14px;margin-top:22px;padding:14px 26px;border-radius:16px;background:#fff;color:#0B1533;font-weight:800;font-size:26px}
.store svg{width:30px;height:30px}
`;
const apple = `<svg viewBox="0 0 384 512"><path fill="#0B1533" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>`;
const html = page("FULL SET IS ON<br>THE APP STORE", "OUT NOW", "Every NRL club's news, team lists, signings and scores. Free on iPhone.",
  `<div class="store">${apple}Search "Full Set" on the App Store</div>`, `<div class="shots">${imgs}</div>`, "", css);
fs.writeFileSync(path.join(__dirname, "../out/app-launch.html"), html);
console.log("out/app-launch.html");
