// "Set of six" launch ad for Full Set, 16 s, as a HyperFrames project.
// One set of six tackles = six scenes, each one app feature; tackle six is
// the payoff, THAT'S THE FULL SET.
//
//   node brand/graphics/hyperframes/set-of-six.cjs <project> <1080x1920|1080x1350>
//
// The project needs these in assets/ (see brand/graphics/README.md):
//   fonts/archivo-wide-black.woff2  (Archivo, width 125, weight 900)
//   fonts/archivo-bold.woff2        (Archivo, weight 700)
//   screens/player-dark.png contract.png fa-light.png news-light.png
//   news-light-tall.png pod-dark.png social-light.png wbs-light.png
//   tl-tall.png tl-top.png tl-bot.png  (iPhone screenshots, 1170 wide; the
//   team list is the 2026 Grand Final page, Roosters' lists, dark)
//   ball.svg letters.svg  (fullset-lockup.svg split into the ball and the F S)
//   icon.png  (brand/generated/appicon/appicon-180.png)
//   sound.wav  (python3 brand/graphics/sfx/set_of_six_audio.py)
// The logo files are copied in from brand/ by this script.
const fs = require("fs");
const path = require("path");

const [proj, size = "1080x1920"] = process.argv.slice(2);
if (!proj) throw new Error("usage: set-of-six.cjs <project> <WxH>");
const [W, H] = size.split("x").map(Number);
const V = H > 1600; // 9:16
const BRAND = path.join(__dirname, "../..");
fs.mkdirSync(path.join(proj, "compositions"), { recursive: true });
fs.mkdirSync(path.join(proj, "assets"), { recursive: true });
fs.copyFileSync(path.join(BRAND, "fullset-lockup.svg"), path.join(proj, "assets/mark.svg"));
fs.copyFileSync(path.join(BRAND, "fullset-header-lockup.svg"), path.join(proj, "assets/lockup.svg"));

// ---- palette, type, layout -------------------------------------------------
const GOLD = "#E8C46A", BLACK = "#0B0B0F", PURPLE = "#7B3FF2", PAPER = "#F2EEE4";
const M = 70; // side margin
// 9:16 keeps every word out of the top 250 px and bottom 350 px.
const TOP = V ? 318 : 112; // first line of a title
const HUD_TOP = V ? 262 : 40, HUD_BOT = V ? H - 350 - 34 : H - 40 - 34;
const PW = V ? 560 : 440; // phone width
const SCR = 2532 / 1170; // screenshot aspect
const pad = Math.round(PW * 0.035), IW = PW - 2 * pad, IH = Math.round(IW * SCR), PH = IH + 2 * pad;
const r3 = (n) => Math.round(n * 1000) / 1000;

const FONTS = `@font-face{font-family:"FS Wide";src:url("assets/fonts/archivo-wide-black.woff2") format("woff2");font-weight:900}
@font-face{font-family:"FS Body";src:url("assets/fonts/archivo-bold.woff2") format("woff2");font-weight:700}`;
const BASE = `#root{position:absolute;inset:0;overflow:hidden;font-family:"FS Body",sans-serif}
.bg{position:absolute;inset:0}
.ttl{position:absolute;left:${M}px;right:${M}px;font-family:"FS Wide";font-weight:900;line-height:.86;letter-spacing:-.005em;white-space:nowrap}
.ln{display:block;overflow:hidden;padding:.04em 0 .02em}
.ln>span{display:inline-block;transform-origin:0% 100%}
.phone{position:absolute;width:${PW}px;height:${PH}px;padding:${pad}px;border-radius:${Math.round(PW * 0.14)}px}
.phone .scr{position:relative;width:${IW}px;height:${IH}px;border-radius:${Math.round(PW * 0.11)}px;overflow:hidden;background:#000}
.phone .scr img{position:absolute;left:0;top:0;width:${IW}px;display:block}`;

// A phone: bezel colour and a hard offset shadow (flat, no blur).
const phone = (id, src, x, y, bezel, shadow, extra = "") =>
  `<div class="phone" id="${id}" style="left:${x}px;top:${y}px;background:${bezel};box-shadow:${Math.round(PW * 0.04)}px ${Math.round(PW * 0.04)}px 0 ${shadow}">
    <div class="scr"><img id="${id}-img" src="assets/screens/${src}" alt="">${extra}</div>
  </div>`;

// Title lines, each in its own mask so it can slam up into place.
const title = (id, lines, size, top, color) =>
  `<div class="ttl" id="${id}" style="top:${top}px;font-size:${size}px;color:${color}">${lines
    .map((l, i) => `<span class="ln"><span id="${id}-${i}">${l}</span></span>`)
    .join("")}</div>`;
const titleH = (n, size) => Math.round(n * size * 0.86 + n * size * 0.06);

// Slam: the line shoots up out of its mask, overshooting in scale, then sits dead still.
const slam = (sel, at, ease = "expo.out") =>
  `tl.fromTo("${sel}", { yPercent: 150, scale: 1.18 }, { yPercent: 0, scale: 1, duration: 0.34, ease: "${ease}" }, ${r3(at)});`;
const shake = (sel, at, amp = 14) =>
  `tl.fromTo("${sel}", { x: 0, y: 0 }, { keyframes: [{ x: ${amp}, y: ${-amp * 0.6}, duration: 0.03 }, { x: ${-amp * 0.8}, y: ${amp * 0.5}, duration: 0.03 }, { x: ${amp * 0.5}, y: ${-amp * 0.3}, duration: 0.03 }, { x: ${-amp * 0.25}, y: 0, duration: 0.03 }, { x: 0, y: 0, duration: 0.04 }], immediateRender: false }, ${r3(at)});`;

function scene(id, body, css, script) {
  return `<template>
<style>
${FONTS}
${BASE}
${css}
</style>
<div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}" data-layout-allow-overflow>
${body}
</div>
<script>
(function () {
const tl = gsap.timeline({ paused: true });
${script}
window.__timelines["${id}"] = tl;
})();
</script>
</template>
`;
}

// ---- the scenes -------------------------------------------------------------
// Global cut times (on the 120 BPM beat grid): each scene's host starts 0.2 s
// before its cut so its wipe lands exactly on the cut.
const CUT = { t1: 1.5, t2: 3.5, t3: 5.5, t4: 8.5, t5: 10.5, t6: 12.5 };
const HOSTS = [
  ["open", 0, 1.5],
  ["t1", 1.3, 3.5],
  ["t2", 3.3, 5.5],
  ["t3", 5.3, 8.5],
  ["t4", 8.3, 10.5],
  ["t5", 10.3, 12.5],
  ["t6", 12.3, 16],
];
const S = Object.fromEntries(HOSTS.map(([id, s]) => [id, s]));
const L = (id, g) => r3(g - S[id]); // scene-local time for a global time

const scenes = {};

// OPEN: black; the ball from the Full Set mark tumbles in from the lens and
// lands in its spot in the mark; the F and S slam in around it.
{
  const cx = W / 2, cy = H / 2, MW = V ? 640 : 560, MH = Math.round((MW * 655) / 913);
  const mx = (W - MW) / 2, my = Math.round(cy - MH / 2);
  // Ball centre in the mark's viewBox (52..965 x 185..840): (241, 675).
  const ox = (((241 - 52) / 913) * 100).toFixed(2) + "%", oy = (((675 - 185) / 655) * 100).toFixed(2) + "%";
  scenes.open = scene(
    "open",
    `<div class="bg" style="background:${BLACK}"></div>
  <div id="op-flash" class="bg" style="background:${PURPLE};opacity:0"></div>
  <div id="op-stage" style="position:absolute;inset:0">
    <div id="op-ring" style="position:absolute;left:${Math.round(mx + MW * 0.207 - 160)}px;top:${Math.round(my + MH * 0.748 - 160)}px;width:320px;height:320px;border-radius:50%;border:14px solid ${GOLD};opacity:0"></div>
    <img id="op-letters" src="assets/letters.svg" alt="" style="position:absolute;left:${mx}px;top:${my}px;width:${MW}px;height:${MH}px;opacity:0">
    <img id="op-ball" src="assets/ball.svg" alt="" style="position:absolute;left:${mx}px;top:${my}px;width:${MW}px;height:${MH}px;transform-origin:${ox} ${oy}">
  </div>`,
    ``,
    `tl.fromTo("#op-ball", { x: ${Math.round(W * 0.55)}, y: ${Math.round(-H * 0.42)}, rotation: -900, scale: 3.2 }, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.9, ease: "power2.in" }, 0);
tl.to("#op-ball", { keyframes: [{ scaleX: 1.14, scaleY: 0.86, duration: 0.05 }, { scaleX: 0.96, scaleY: 1.04, duration: 0.08 }, { scaleX: 1, scaleY: 1, duration: 0.1 }] }, 0.9);
tl.fromTo("#op-flash", { opacity: 0 }, { keyframes: [{ opacity: 0.9, duration: 0.001 }, { opacity: 0.9, duration: 0.05 }, { opacity: 0, duration: 0.001 }] }, 0.9);
tl.fromTo("#op-ring", { scale: 0.3, opacity: 1 }, { scale: 2.6, opacity: 0, duration: 0.4, ease: "expo.out", immediateRender: false }, 0.9);
tl.fromTo("#op-letters", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "expo.out" }, 0.93);
${shake("#op-stage", 0.93, 22)}
tl.to("#op-stage", { scale: 0.94, duration: 0.2, ease: "power2.in" }, 1.29);`
  );
}

// TACKLE 1: gold. EVERY PLAYER. A player's page slides in on an angled phone,
// then its contract card punches out at 1.7x (the real pixels, cropped).
{
  const id = "t1", size = 150, ty = TOP, th = titleH(2, size);
  const py = ty + th + (V ? 56 : 40), px = Math.round((W - PW) / 2) + (V ? 40 : 150);
  const cw = V ? W - 2 * M + 20 : 640, ch = Math.round((cw * 294) / 1074);
  const cy = V ? py + 470 : py + 250, cx = V ? M - 10 : M;
  const lines = [0.2, 0.42, 0.64, 0.86].map((f) => Math.round(H * f));
  scenes[id] = scene(
    id,
    `<div class="bg" id="t1-bg" style="background:${GOLD}">
    ${lines.map((y, i) => `<div class="fl" style="top:${y}px"></div>${i && y - 74 > ty + th ? `<div class="fn" style="top:${y - 74}px;${i % 2 ? "right" : "left"}:${M - 6}px">${["10", "20", "30", "40"][i]}</div>` : ""}`).join("")}
  </div>
  <div id="t1-try" style="position:absolute;left:0;right:0;height:16px;background:${PAPER}"></div>
  ${title("t1-t", ["EVERY", "PLAYER."], size, ty, BLACK)}
  ${phone("t1-ph", "player-dark.png", px, py, BLACK, "rgba(11,11,15,.9)")}
  <img id="t1-card" src="assets/screens/contract.png" alt="" style="position:absolute;left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px;border-radius:${Math.round(cw * 0.035)}px;box-shadow:14px 14px 0 ${BLACK};outline:5px solid ${BLACK}">`,
    `.fl{position:absolute;left:0;right:0;height:5px;background:${BLACK};opacity:.16}
.fn{position:absolute;font-family:"FS Wide";font-size:64px;color:${BLACK};opacity:.16}`,
    `tl.fromTo("#t1-bg", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power4.in" }, 0);
tl.fromTo("#t1-try", { y: ${H} }, { y: -16, duration: 0.2, ease: "power4.in" }, 0);
${slam("#t1-t-0", 0.2)}
${slam("#t1-t-1", 0.3)}
tl.fromTo("#t1-ph", { x: ${W}, rotation: 4 }, { x: 0, rotation: -7, duration: 0.42, ease: "expo.out" }, ${L(id, 1.72)});
tl.fromTo("#t1-card", { scale: 0.45, x: ${V ? 200 : 260}, y: -60, opacity: 0, rotation: -7 }, { scale: 1, x: 0, y: 0, opacity: 1, rotation: -2, duration: 0.3, ease: "back.out(1.6)" }, ${L(id, 2.5)});`
  );
}

// TACKLE 2: purple. EVERY SIGNING. The free agent tracker (light), and the
// home card's "22 of 74 top free agents signed" rebuilt at 2x: its bar fills.
{
  const id = "t2", size = 150, ty = TOP, th = titleH(2, size);
  const py = ty + th + (V ? 56 : 40), px = V ? W - PW - 40 : W - PW - 70;
  const cw = V ? W - 2 * M : 600, cx = V ? M : M;
  const cy = V ? py + 520 : py + 300;
  const frac = 22 / 74;
  scenes[id] = scene(
    id,
    `<div class="bg" id="t2-bg" style="background:${PURPLE}">
    ${[0, 1, 2, 3, 4, 5].map((k) => `<div class="tl10" style="left:${Math.round((W / 6) * k + W / 12)}px"></div>`).join("")}
  </div>
  ${title("t2-t", ["EVERY", "SIGNING."], size, ty, PAPER)}
  ${phone("t2-ph", "fa-light.png", px, py, BLACK, "rgba(11,11,15,.85)")}
  <div id="t2-card" style="position:absolute;left:${cx}px;top:${cy}px;width:${cw}px">
    <div class="eyebrow">FREE AGENCY · 2028</div>
    <div class="big"><span id="t2-n">22</span> of 74 top free agents signed</div>
    <div class="sub">The market is open</div>
    <div class="bar"><div id="t2-fill" style="width:${(frac * 100).toFixed(2)}%"></div></div>
  </div>`,
    `.tl10{position:absolute;top:0;bottom:0;width:5px;background:${PAPER};opacity:.14}
#t2-card{background:#fff;border-radius:34px;padding:30px 36px 34px;box-shadow:14px 14px 0 ${BLACK};outline:5px solid ${BLACK}}
#t2-card .eyebrow{font-family:"FS Wide";font-size:28px;letter-spacing:.1em;color:#A855F7}
#t2-card .big{font-size:${V ? 40 : 34}px;color:#0F172A;margin-top:12px;line-height:1.15}
#t2-card .sub{font-size:28px;color:#64748B;margin-top:6px}
#t2-card .bar{margin-top:22px;height:16px;border-radius:99px;background:#E7E5F2;overflow:hidden}
#t2-fill{height:100%;border-radius:99px;background:#A855F7;transform-origin:0 50%}`,
    `tl.fromTo("#t2-bg", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power4.in" }, 0);
${slam("#t2-t-0", 0.2)}
${slam("#t2-t-1", 0.3)}
tl.fromTo("#t2-ph", { x: ${-W}, rotation: -4 }, { x: 0, rotation: 6, duration: 0.42, ease: "expo.out" }, ${L(id, 3.72)});
tl.fromTo("#t2-card", { y: 260, rotation: 3, opacity: 0 }, { y: 0, rotation: -1.5, opacity: 1, duration: 0.3, ease: "expo.out" }, ${L(id, 3.95)});
const fill = { v: 0 };
tl.fromTo("#t2-fill", { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power2.inOut", onUpdate: function () { document.getElementById("t2-n").textContent = String(Math.round(22 * this.progress())); } }, ${L(id, 4.2)});
tl.fromTo("#t2-n", { scale: 1 }, { keyframes: [{ scale: 1.35, duration: 0.06 }, { scale: 1, duration: 0.14 }] }, ${L(id, 4.9)});`
  );
}

// TACKLE 3: paper. EVERY TEAM LIST. -> EVERY UPDATE. The real Grand Final team
// list (dark): INITIAL stamp, then 24-HOUR as the players who dropped out are
// struck through in orange, then FINAL as the page scrolls to the final update.
{
  const id = "t3", size = V ? 124 : 112, ty = TOP, th = titleH(2, size);
  const py = ty + th + (V ? 50 : 34), px = Math.round((W - PW) / 2);
  const k = IW / 1170, tallH = Math.round(3960 * k), topH = Math.round(170 * k), botH = Math.round(260 * k);
  const SCROLL = Math.round(1300 * k);
  // Omitted from the Roosters' initial list (screenshot px): Watson, Talau, Butcher.
  const strikes = [[668, 598, 262], [668, 1036, 226], [668, 1088, 232]];
  const sw = Math.max(3, Math.round((3 * IW) / 390));
  const tagX = V ? W - M - 300 : W - M - 290, tagY = py + (V ? 70 : 50);
  const tags = [["INITIAL", PURPLE], ["24-HOUR", PURPLE], ["FINAL", "#FF6B2C"]];
  scenes[id] = scene(
    id,
    `<div class="bg" id="t3-bg" style="background:${PAPER}"></div>
  ${title("t3-t", ["EVERY", "TEAM LIST."], size, ty, BLACK)}
  ${title("t3-u", ["UPDATE."], size, ty + Math.round(size * 0.92), BLACK).replace('class="ttl"', 'class="ttl" data-layout-allow-overlap')}
  <div class="phone" id="t3-ph" style="left:${px}px;top:${py}px;background:${BLACK};box-shadow:${Math.round(PW * 0.04)}px ${Math.round(PW * 0.04)}px 0 ${PURPLE}">
    <div class="scr">
      <div id="t3-scroll" style="position:absolute;left:0;top:0;width:${IW}px;height:${tallH}px">
        <img src="assets/screens/tl-tall.png" alt="" style="height:${tallH}px">
        ${strikes.map(([x, y, w], i) => `<div class="strk" id="t3-s${i}" style="left:${Math.round(x * k)}px;top:${Math.round(y * k - sw / 2)}px;width:${Math.round(w * k)}px;height:${sw}px"></div>`).join("")}
      </div>
      <img src="assets/screens/tl-top.png" alt="" style="height:${topH}px">
      <img src="assets/screens/tl-bot.png" alt="" style="top:auto;bottom:0;height:${botH}px">
    </div>
  </div>
  ${tags.map(([t, c], i) => `<div class="tag" id="t3-g${i}" style="left:${tagX}px;top:${tagY}px;border-color:${c}">${t}</div>`).join("")}`,
    `.strk{position:absolute;background:#FF6B2C;border-radius:${sw}px;transform-origin:0 50%;transform:scaleX(0)}
.tag{position:absolute;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:${V ? 40 : 36}px;letter-spacing:.08em;color:${PAPER};background:${BLACK};padding:14px 24px;border:5px solid;opacity:0}`,
    `tl.fromTo("#t3-bg", { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power4.in" }, 0);
${slam("#t3-t-0", 0.2)}
${slam("#t3-t-1", 0.3)}
tl.fromTo("#t3-ph", { y: ${H}, rotation: 4 }, { y: 0, rotation: -3, duration: 0.4, ease: "expo.out" }, ${L(id, 5.85)});
const pop = (sel, at) => tl.fromTo(sel, { scale: 2, rotation: -16, opacity: 0 }, { scale: 1, rotation: -6, opacity: 1, duration: 0.16, ease: "power4.out" }, at);
pop("#t3-g0", ${L(id, 6.15)});
tl.to("#t3-t-1", { yPercent: -150, duration: 0.16, ease: "power3.in" }, ${L(id, 6.66)});
${slam("#t3-u-0", L(id, 6.8))}
tl.set("#t3-g0", { opacity: 0 }, ${L(id, 6.8)});
pop("#t3-g1", ${L(id, 6.8)});
${[6.98, 7.13, 7.28].map((g, i) => `tl.fromTo("#t3-s${i}", { scaleX: 0 }, { scaleX: 1, duration: 0.12, ease: "power2.out" }, ${L(id, g)});`).join("\n")}
tl.fromTo("#t3-scroll", { y: 0 }, { y: ${-SCROLL}, duration: 0.5, ease: "power3.inOut" }, ${L(id, 7.55)});
tl.set("#t3-g1", { opacity: 0 }, ${L(id, 7.75)});
pop("#t3-g2", ${L(id, 7.75)});
${shake("#t3-ph", L(id, 7.78), 10)}`
  );
}

// TACKLE 4: black. EVERY STORY. Four real screens land on the beat: news
// (scrolling), podcasts, the social feed and What's been said.
{
  const id = "t4", size = 150, ty = TOP, th = titleH(2, size);
  const w = V ? 370 : 290, pd = Math.round(w * 0.035), iw = w - 2 * pd, ih = Math.round(iw * SCR), ph = ih + 2 * pd;
  const top0 = ty + th + (V ? 70 : 44);
  const xs = V ? [24, 246, 466, 686] : [40, 280, 520, 760];
  const ys = [40, 0, 60, 10].map((d) => top0 + d), rots = [-7, -2, 3, 8];
  const tallH = Math.round((iw * 7800) / 1170);
  const screens = [null, "pod-dark.png", "social-light.png", "wbs-light.png"];
  const labels = ["NEWS", "PODCASTS", "SOCIAL", "WHAT'S BEEN SAID"];
  const postW = V ? 760 : 760, postX = (W - postW) / 2;
  const inner = (i) =>
    i === 0
      ? `<img id="t4-tall" src="assets/screens/news-light-tall.png" alt="" style="width:${iw}px;height:${tallH}px"><div class="fix" style="top:0;height:${Math.round(ih * 0.064)}px"></div><div class="fix" style="bottom:0;height:${Math.round(ih * 0.084)}px;background-position:0 100%"></div>`
      : `<img src="assets/screens/${screens[i]}" alt="" style="width:${iw}px;height:${ih}px">`;
  scenes[id] = scene(
    id,
    `<div class="bg" id="t4-bg" style="background:${BLACK}">
    <svg style="position:absolute;left:${postX}px;top:${top0 - 80}px" width="${postW}" height="${H}" viewBox="0 0 ${postW} ${H}"><path d="M12 0 V${H} M${postW - 12} 0 V${H} M12 ${Math.round(ph * 0.42)} H${postW - 12}" stroke="${PURPLE}" stroke-width="18" fill="none"/></svg>
  </div>
  ${title("t4-t", ["EVERY", "STORY."], size, ty, PAPER)}
  ${xs.map((x, i) => `<div class="card" id="t4-c${i}" style="left:${x}px;top:${ys[i]}px;width:${w}px" data-layout-allow-overlap data-layout-allow-occlusion>
    <div class="ph" style="width:${w}px;height:${ph}px;padding:${pd}px;border-radius:${Math.round(w * 0.14)}px;box-shadow:${Math.round(w * 0.04)}px ${Math.round(w * 0.04)}px 0 ${PURPLE}"><div class="sc" style="width:${iw}px;height:${ih}px;border-radius:${Math.round(w * 0.11)}px">${inner(i)}</div></div>
    <div class="lab">${labels[i]}</div>
  </div>`).join("")}`,
    `.card{position:absolute}
.card .ph{background:#1A1A22}
.card .sc{position:relative;overflow:hidden;background:#000}
.card .sc img{position:absolute;left:0;top:0;display:block}
.card .fix{position:absolute;left:0;right:0;background:url("assets/screens/news-light.png") 0 0/${iw}px ${ih}px no-repeat}
.lab{position:absolute;left:34px;top:${V ? -58 : -46}px;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:${V ? 28 : 22}px;letter-spacing:.04em;color:${BLACK};background:${GOLD};padding:5px 10px;white-space:nowrap}`,
    `tl.fromTo("#t4-bg", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power4.in" }, 0);
${slam("#t4-t-0", 0.2)}
${slam("#t4-t-1", 0.3)}
${rots.map((r, i) => `tl.fromTo("#t4-c${i}", { y: ${H}, rotation: ${r + (i % 2 ? 10 : -10)} }, { y: 0, rotation: ${r}, duration: 0.32, ease: "expo.out" }, ${L(id, 8.6 + i * 0.25)});`).join("\n")}
tl.fromTo("#t4-tall", { y: 0 }, { y: ${-(tallH - ih)}, duration: 1.4, ease: "power2.inOut" }, ${L(id, 8.95)});
${rots.map((r, i) => `tl.fromTo("#t4-c${i}", { scale: 1 }, { keyframes: [{ scale: 1.06, duration: 0.06 }, { scale: 1, duration: 0.16 }] }, ${L(id, 9.75 + i * 0.125)});`).join("\n")}`
  );
}

// TACKLE 5: gold. NEVER MISS A MOVE. Word by word over a lock screen: a Full
// Set alert lands (the Munster signing), then the Grand Final score ticks up.
{
  const id = "t5", size = V ? 112 : 100, ty = TOP, lp = Math.round(size * 0.92);
  const py = ty + 2 * lp + (V ? 56 : 30), px = Math.round((W - PW) / 2);
  const u = IW / 390; // lock screen is laid out in iPhone points
  const P = (n) => Math.round(n * u);
  scenes[id] = scene(
    id,
    `<div class="bg" id="t5-bg" style="background:${GOLD}"></div>
  <div class="ttl" style="top:${ty}px;font-size:${size}px;color:${BLACK}"><span class="w" id="t5-w0">NEVER</span> <span class="w" id="t5-w1">MISS</span></div>
  <div class="ttl" style="top:${ty + lp}px;font-size:${size}px;color:${BLACK}"><span class="w" id="t5-w2">A</span> <span class="w" id="t5-w3">MOVE.</span></div>
  <div class="phone" id="t5-ph" style="left:${px}px;top:${py}px;background:${BLACK};box-shadow:${Math.round(PW * 0.04)}px ${Math.round(PW * 0.04)}px 0 ${PURPLE}">
    <div class="scr" id="t5-lock">
      <div class="lk-date">Monday 14 December</div>
      <div class="lk-time">8:14</div>
      <div class="nt" id="t5-nt">
        <img src="assets/icon.png" alt="">
        <div class="nt-b"><div class="nt-h"><span>FULL SET</span><span>now</span></div>
        <div class="nt-t">Rabbitohs confirm Cameron Munster signing for 2028 and 2029</div>
        <div class="nt-s">Signed to the end of 2029.</div></div>
      </div>
      <div class="lv" id="t5-lv">
        <div class="lv-h"><span class="dot"></span>GRAND FINAL · <span id="t5-st">LIVE</span></div>
        <div class="lv-s"><span>Roosters</span><b id="t5-h">0</b><i>–</i><b id="t5-a">0</b><span>Knights</span></div>
      </div>
    </div>
  </div>`,
    `.w{display:inline-block;opacity:0}
#t5-lock{background:linear-gradient(170deg,#3B1C8C 0%,#160B35 55%,#0B0B0F 100%)}
.lk-date{position:absolute;left:0;right:0;top:${P(64)}px;text-align:center;font-size:${P(18)}px;color:rgba(242,238,228,.85)}
.lk-time{position:absolute;left:0;right:0;top:${P(84)}px;text-align:center;font-family:"FS Wide";font-size:${P(78)}px;line-height:1;color:${PAPER}}
.nt{position:absolute;left:${P(10)}px;right:${P(10)}px;top:${P(250)}px;display:flex;gap:${P(10)}px;background:rgba(245,243,250,.94);border-radius:${P(20)}px;padding:${P(12)}px ${P(13)}px;opacity:0}
#t5-lock .nt img{position:static;width:${P(38)}px;height:${P(38)}px;border-radius:${P(9)}px;flex:none}
.nt-b{flex:1;min-width:0}
.nt-h{display:flex;justify-content:space-between;font-size:${P(12)}px;letter-spacing:.04em;color:#6B6880}
.nt-t{font-size:${P(15)}px;line-height:1.25;color:#0F0F17;margin-top:${P(2)}px}
.nt-s{font-size:${P(14)}px;line-height:1.25;color:#3A3848;margin-top:${P(2)}px}
.lv{position:absolute;left:${P(10)}px;right:${P(10)}px;top:${P(390)}px;background:rgba(11,11,15,.88);border:${P(2)}px solid rgba(168,85,247,.6);border-radius:${P(20)}px;padding:${P(14)}px ${P(16)}px;opacity:0}
.lv-h{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:${P(12)}px;letter-spacing:.08em;color:rgba(242,238,228,.8)}
.lv-h .dot{display:inline-block;width:${P(8)}px;height:${P(8)}px;border-radius:50%;background:#FF6B2C;margin-right:${P(7)}px;vertical-align:1px}
.lv-s{display:flex;align-items:center;justify-content:space-between;margin-top:${P(8)}px;color:${PAPER}}
.lv-s span{font-size:${P(16)}px;width:${P(80)}px}
.lv-s span:last-child{text-align:right}
.lv-s b{font-family:"FS Wide";font-size:${P(40)}px;line-height:1;display:inline-block;min-width:${P(52)}px;text-align:center}
.lv-s i{font-style:normal;font-size:${P(26)}px;opacity:.6}`,
    `tl.fromTo("#t5-bg", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power4.in" }, 0);
${[10.5, 11.0, 11.25, 11.5].map((g, i) => `tl.fromTo("#t5-w${i}", { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: "expo.out" }, ${L(id, g)});\n${shake(`#t5-w${i}`, L(id, g) + 0.05, 10)}`).join("\n")}
tl.fromTo("#t5-ph", { y: ${H} }, { y: 0, duration: 0.34, ease: "expo.out" }, ${L(id, 10.52)});
tl.fromTo("#t5-nt", { y: ${-P(90)}, scale: 0.9, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.5)" }, ${L(id, 10.75)});
tl.fromTo("#t5-lv", { y: ${P(60)}, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: "expo.out" }, ${L(id, 11.6)});
const sc = { v: 0 };
tl.fromTo(sc, { v: 0 }, { v: 1, duration: 0.5, ease: "power1.out", onUpdate: () => {
  document.getElementById("t5-h").textContent = String(Math.round(19 * sc.v));
  document.getElementById("t5-a").textContent = String(Math.round(18 * sc.v));
} }, ${L(id, 11.7)});
tl.set("#t5-st", { textContent: "FULL TIME" }, ${L(id, 12.22)});
tl.fromTo("#t5-h", { scale: 1 }, { keyframes: [{ scale: 1.4, duration: 0.06 }, { scale: 1, duration: 0.14 }] }, ${L(id, 12.22)});`
  );
}

// TACKLE 6: black. The halfway line, 6/6, the whistle, THAT'S THE FULL SET.,
// the logo, OUT NOW.
{
  const id = "t6", s1 = 118, s2 = 140;
  const ty = V ? TOP + 40 : TOP + 30;
  const t2y = ty + Math.round(s1 * 0.96);
  const LW = V ? 820 : 660, LH = Math.round((LW * 340) / 1290);
  const ly = V ? t2y + s2 + 250 : t2y + s2 + 170;
  const oy = ly + LH + (V ? 150 : 100);
  scenes[id] = scene(
    id,
    `<div class="half" id="t6-l" style="left:0"></div><div class="half" id="t6-r" style="right:0"></div>
  <div id="t6-line" style="position:absolute;left:${W / 2 - 5}px;top:0;width:10px;height:${H}px;background:${GOLD}"></div>
  <div id="t6-stage" style="position:absolute;inset:0">
    ${title("t6-a", ["THAT'S THE"], s1, ty, PAPER)}
    ${title("t6-b", [`FULL SET.`], s2, t2y, GOLD)}
    <div id="t6-logo" style="position:absolute;left:${(W - LW) / 2}px;top:${ly}px;width:${LW}px;height:${LH}px"><img src="assets/lockup.svg" alt="Full Set" style="width:100%;height:100%;display:block"></div>
    <div id="t6-out" style="position:absolute;left:0;right:0;top:${oy}px;text-align:center;font-family:'FS Wide';font-size:${V ? 84 : 72}px;color:${GOLD};line-height:1">OUT NOW</div>
    <div id="t6-cta" style="position:absolute;left:0;right:0;top:${oy + (V ? 112 : 96)}px;text-align:center;font-size:${V ? 38 : 34}px;color:${PAPER}">iPhone &amp; web · <b style="color:${GOLD}">fullset.au/app</b></div>
  </div>`,
    `.half{position:absolute;top:0;bottom:0;width:${W / 2 + 1}px;background:${BLACK}}`,
    `tl.fromTo("#t6-l", { xPercent: -100 }, { xPercent: 0, duration: 0.2, ease: "power4.in" }, 0);
tl.fromTo("#t6-r", { xPercent: 100 }, { xPercent: 0, duration: 0.2, ease: "power4.in" }, 0);
tl.fromTo("#t6-line", { scaleY: 0 }, { scaleY: 1, duration: 0.14, ease: "expo.out" }, 0.2);
tl.to("#t6-line", { scaleX: 0, duration: 0.08, ease: "power2.in" }, ${L(id, 12.94)});
${slam("#t6-a-0", L(id, 13.0))}
${slam("#t6-b-0", L(id, 13.06))}
${shake("#t6-stage", L(id, 13.04), 20)}
tl.fromTo("#t6-logo", { clipPath: "inset(0% 100% 0% 0%)", scale: 1.25 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.34, ease: "expo.out" }, ${L(id, 13.5)});
tl.fromTo("#t6-out", { yPercent: 120, scale: 1.3, opacity: 0 }, { yPercent: 0, scale: 1, opacity: 1, duration: 0.3, ease: "expo.out" }, ${L(id, 13.9)});
tl.fromTo("#t6-cta", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.3, ease: "power3.out" }, ${L(id, 14.0)});`
  );
}

// HUD: broadcast corners over everything from 1.2 s. The clock counts up to
// 80:00 (full time) at 15 s; the tackle count flips on every cut.
{
  const id = "hud", start = 1.2;
  const inks = [
    [1.2, PAPER, BLACK], [1.45, BLACK, GOLD], [3.45, PAPER, PURPLE], [5.45, BLACK, PAPER], [8.45, PAPER, BLACK], [10.45, BLACK, GOLD], [12.45, PAPER, BLACK],
  ];
  const cuts = [CUT.t2, CUT.t3, CUT.t4, CUT.t5, CUT.t6];
  scenes[id] = scene(
    id,
    `<div class="hud" id="hud-tl" style="left:${M}px;top:${HUD_TOP}px">SET 1</div>
  <div class="hud" id="hud-tr" style="right:${M}px;top:${HUD_TOP}px">TACKLE <span id="hud-n">1</span>/6</div>
  <div class="hud" id="hud-bl" style="left:${M}px;top:${HUD_BOT}px"><span class="dot"></span><span id="hud-clock">79:46</span></div>
  <div class="hud" id="hud-br" style="right:${M}px;top:${HUD_BOT}px">FULLSET.AU</div>`,
    `.hud{position:absolute;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:28px;letter-spacing:.08em;line-height:34px;white-space:nowrap;color:${PAPER};background:${BLACK};padding:3px 10px}
#hud-n{display:inline-block}
#hud-tr{transform-origin:100% 0}
.dot{display:inline-block;width:14px;height:14px;border-radius:50%;background:#FF6B2C;margin-right:12px;vertical-align:1px}`,
    `const G = (g) => Math.round((g - ${start}) * 1000) / 1000;
tl.fromTo(".hud", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "steps(8)", stagger: 0.04 }, 0);
${inks.map(([g, c, b]) => `tl.set(".hud", { color: "${c}", backgroundColor: "${b}" }, G(${g}));`).join("\n")}
${cuts.map((g) => `tl.fromTo("#hud-n", { yPercent: -60, scale: 1.8 }, { yPercent: 0, scale: 1, duration: 0.2, ease: "expo.out", immediateRender: false }, G(${g}));`).join("\n")}
// 6/6 hits: the counter inverts to gold and punches.
tl.set("#hud-tr", { backgroundColor: "${GOLD}", color: "${BLACK}" }, G(12.5));
tl.fromTo("#hud-tr", { scale: 1 }, { keyframes: [{ scale: 1.6, duration: 0.08 }, { scale: 1, duration: 0.3, ease: "expo.out" }] }, G(12.5));
const CUTS = ${JSON.stringify(cuts)};
const clock = document.getElementById("hud-clock"), n = document.getElementById("hud-n");
tl.eventCallback("onUpdate", () => {
  const g = tl.time() + ${start};
  const s = Math.min(4800, 4785 + Math.floor(g)); // 79:45 at 0 s, 80:00 from 15 s
  clock.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  n.textContent = String(1 + CUTS.filter((c) => g >= c).length);
});
tl.set({}, {}, G(16) - 0.001);`
  );
}

for (const [id, html] of Object.entries(scenes)) fs.writeFileSync(path.join(proj, "compositions", `${id}.html`), html);

const hosts = [...HOSTS, ["hud", 1.2, 16]]
  .map(([id, s, e], i) => `    <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${s}" data-duration="${r3(e - s)}" data-track-index="${id === "hud" ? 2 : 1}" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:${id === "hud" ? 50 : i + 1}"></div>`)
  .join("\n");

fs.writeFileSync(
  path.join(proj, "index.html"),
  `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${W}, height=${H}" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${BLACK}}
#main{position:relative;width:${W}px;height:${H}px;overflow:hidden}
</style>
</head>
<body>
  <div id="main" data-composition-id="main" data-start="0" data-duration="16" data-width="${W}" data-height="${H}">
${hosts}
    <audio id="track" class="clip" src="assets/sound.wav" data-start="0" data-duration="16" data-track-index="3" data-volume="1"></audio>
  </div>
<script>
window.__timelines = window.__timelines || {};
window.__timelines["main"] = gsap.timeline({ paused: true });
</script>
</body>
</html>
`
);
console.log(path.join(proj, "index.html"));
