// "Set of six" launch ad for Full Set, 16 s, as a HyperFrames project.
// One set of six tackles = six scenes, each one app feature; tackle six is
// the payoff, THAT'S THE FULL SET.
//
//   node brand/graphics/hyperframes/set-of-six.cjs <project> <1080x1920|1080x1350>
//
// The project needs these in assets/ (see brand/graphics/README.md):
//   fonts/archivo-wide-black.woff2  (Archivo, width 125, weight 900)
//   fonts/archivo-bold.woff2        (Archivo, weight 700)
//   screens/player-dark.png contract.png fa-light.png tl-dark.png
//   screens/news-light.png news-light-tall.png  (iPhone screenshots, 1170 wide)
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

// OPEN: black; a footy spins at the lens and smashes into the Full Set mark.
{
  const cx = W / 2, cy = H / 2, MW = V ? 600 : 540;
  const shards = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const d = (V ? 820 : 700) * (0.7 + ((i * 37) % 10) / 25);
    return { a, dx: Math.round(Math.cos(a) * d), dy: Math.round(Math.sin(a) * d), r: (i % 2 ? 1 : -1) * (180 + i * 40), s: 40 + ((i * 53) % 50) };
  });
  scenes.open = scene(
    "open",
    `<div class="bg" style="background:${BLACK}"></div>
  <div id="op-flash" class="bg" style="background:${PAPER};opacity:0"></div>
  <div id="op-stage" style="position:absolute;inset:0">
    ${shards.map((s, i) => `<div class="shard" id="op-sh${i}" style="left:${cx - s.s / 2}px;top:${cy - s.s / 2}px;width:${s.s}px;height:${s.s}px"></div>`).join("")}
    <img id="op-mark" src="assets/mark.svg" alt="Full Set" style="position:absolute;left:${(W - MW) / 2}px;top:${Math.round(cy - (MW * 655) / 913 / 2)}px;width:${MW}px;opacity:0">
    <svg id="op-ball" viewBox="-230 -140 460 280" style="position:absolute;left:${cx - 230}px;top:${cy - 140}px;width:460px;height:280px">
      <ellipse rx="214" ry="124" fill="${GOLD}" stroke="${BLACK}" stroke-width="12"/>
      <path d="M-214 0 Q0 -96 214 0 M-214 0 Q0 96 214 0" fill="none" stroke="${BLACK}" stroke-width="8"/>
      <path d="M-70 -34 L70 -34" stroke="${BLACK}" stroke-width="7" stroke-dasharray="10 12"/>
    </svg>
  </div>`,
    `.shard{position:absolute;background:${GOLD};clip-path:polygon(50% 0,100% 100%,0 70%);opacity:0}`,
    `tl.fromTo("#op-ball", { rotation: -40, scale: 0.5 }, { rotation: 860, scale: 1.05, duration: 0.9, ease: "power2.in" }, 0);
tl.to("#op-ball", { scale: 1.9, opacity: 0, duration: 0.07, ease: "power1.out" }, 0.9);
tl.fromTo("#op-flash", { opacity: 0 }, { keyframes: [{ opacity: 1, duration: 0.001 }, { opacity: 1, duration: 0.066 }, { opacity: 0, duration: 0.001 }] }, 0.9);
tl.fromTo("#op-mark", { opacity: 0, scale: 1.7, rotation: -8 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.32, ease: "expo.out" }, 0.966);
${shards.map((s, i) => `tl.fromTo("#op-sh${i}", { opacity: 1, x: 0, y: 0, rotation: 0 }, { x: ${s.dx}, y: ${s.dy}, rotation: ${s.r}, duration: 0.5, ease: "power3.out" }, 0.9);`).join("\n")}
${shake("#op-stage", 0.966, 22)}
tl.to("#op-mark", { scale: 0.94, duration: 0.2, ease: "power2.in" }, 1.29);`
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

// TACKLE 3: paper. TEAM LISTS. Numbers 1-17 cascade like a team sheet, then
// THE SECOND THEY DROP. and the real team list drops in. TUESDAY 4PM tag.
{
  const id = "t3", size = 150, ty = TOP, th = titleH(2, size);
  const POS = ["FULLBACK", "WING", "CENTRE", "CENTRE", "WING", "FIVE-EIGHTH", "HALFBACK", "PROP", "HOOKER", "PROP", "2ND ROW", "2ND ROW", "LOCK", "BENCH", "BENCH", "BENCH", "BENCH"];
  const gTop = ty + th + (V ? 50 : 30), gBot = V ? H - 380 : H - 90;
  const rows = 9, rh = Math.floor((gBot - gTop) / rows);
  const colW = (W - 2 * M) / 2;
  const nSize = Math.round(rh * 0.62);
  const cells = POS.map((p, i) => {
    const col = i < 9 ? 0 : 1, row = i < 9 ? i : i - 9;
    return `<div class="row" style="left:${M + col * colW}px;top:${gTop + row * rh}px;width:${colW - 20}px;height:${rh}px"><div class="in" id="t3-r${i}"><b style="font-size:${nSize}px">${i + 1}</b><i>${p}</i></div></div>`;
  });
  const s2 = V ? 104 : 100, th2 = titleH(2, s2);
  const py = ty + th2 + (V ? 60 : 36), px = Math.round((W - PW) / 2);
  scenes[id] = scene(
    id,
    `<div class="bg" id="t3-bg" style="background:${PAPER}"></div>
  <div id="t3-posts" style="position:absolute;inset:0"></div>
  ${title("t3-t", ["TEAM", "LISTS."], size, ty, BLACK)}
  ${title("t3-u", ["THE SECOND", "THEY DROP."], s2, ty, BLACK).replace('class="ttl"', 'class="ttl" data-layout-allow-overlap')}
  <div id="t3-grid" style="position:absolute;inset:0">${cells.join("")}</div>
  ${phone("t3-ph", "tl-dark.png", px, py, BLACK, PURPLE)}
  <div id="t3-tag" style="position:absolute;left:${V ? W - M - 330 : W - M - 310}px;top:${py + (V ? 60 : 40)}px">TUESDAY 4PM</div>`,
    `.row{position:absolute;overflow:hidden;border-top:4px solid ${BLACK}}
.row .in{display:flex;align-items:baseline;gap:22px;height:100%;padding-top:6px}
.row b{font-family:"FS Wide";font-weight:900;color:${BLACK};line-height:1;min-width:${Math.round(nSize * 1.5)}px}
.row i{font-style:normal;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:28px;letter-spacing:.06em;color:${BLACK}}
#t3-tag{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:${V ? 40 : 36}px;letter-spacing:.08em;color:${PAPER};background:${BLACK};padding:14px 24px;border:4px solid ${PURPLE}}`,
    `tl.fromTo("#t3-bg", { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power4.in" }, 0);
${slam("#t3-t-0", 0.2)}
${slam("#t3-t-1", 0.3)}
${Array.from({ length: 17 }, (_, i) => `tl.fromTo("#t3-r${i}", { yPercent: -110 }, { yPercent: 0, duration: 0.22, ease: "expo.out" }, ${L(id, 5.62 + i * 0.04)});`).join("\n")}
// phase 2: the sheet and the title leave, the list drops.
tl.to("#t3-grid", { y: ${H}, duration: 0.24, ease: "power3.in" }, ${L(id, 6.72)});
tl.to(["#t3-t-0", "#t3-t-1"], { yPercent: -150, duration: 0.16, ease: "power3.in" }, ${L(id, 6.72)});
tl.fromTo(["#t3-u-0", "#t3-u-1"], { yPercent: 150 }, { yPercent: 0, duration: 0.3, ease: "expo.out", stagger: 0.08 }, ${L(id, 6.85)});
tl.fromTo("#t3-ph", { y: ${-H - 200}, rotation: 0 }, { y: 0, rotation: -3, duration: 0.24, ease: "power3.in" }, ${L(id, 6.76)});
${shake("#t3-ph", L(id, 7.0), 12)}
tl.fromTo("#t3-tag", { scale: 2, rotation: -16, opacity: 0 }, { scale: 1, rotation: -6, opacity: 1, duration: 0.16, ease: "power4.out" }, ${L(id, 7.5)});`
  );
}

// TACKLE 4: black. EVERY STORY. The news feed (light) flicks past fast; top
// bar and tab bar stay put, as in the app. Goalposts drawn behind.
{
  const id = "t4", size = 150, ty = TOP, th = titleH(2, size);
  const py = ty + th + (V ? 56 : 40), px = Math.round((W - PW) / 2);
  const tallH = Math.round((IW * 7800) / 1170);
  const postW = V ? 700 : 760, postX = (W - postW) / 2;
  scenes[id] = scene(
    id,
    `<div class="bg" id="t4-bg" style="background:${BLACK}">
    <svg style="position:absolute;left:${postX}px;top:${py - 120}px" width="${postW}" height="${H}" viewBox="0 0 ${postW} ${H}"><path d="M12 0 V${H} M${postW - 12} 0 V${H} M12 ${Math.round(PH * 0.42)} H${postW - 12}" stroke="${PURPLE}" stroke-width="18" fill="none"/></svg>
  </div>
  ${title("t4-t", ["EVERY", "STORY."], size, ty, PAPER)}
  ${phone(
    "t4-ph",
    "news-light-tall.png",
    px,
    py,
    "#1A1A22",
    PURPLE,
    `<div class="fix" style="top:0;height:${Math.round(IH * 0.064)}px"></div><div class="fix" style="bottom:0;height:${Math.round(IH * 0.084)}px;background-position:0 100%"></div>`
  )}`,
    `#t4-ph .fix{position:absolute;left:0;right:0;background:url("assets/screens/news-light.png") 0 0/${IW}px ${IH}px no-repeat}
#t4-ph-img{height:${tallH}px}`,
    `tl.fromTo("#t4-bg", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power4.in" }, 0);
${slam("#t4-t-0", 0.2)}
${slam("#t4-t-1", 0.3)}
tl.fromTo("#t4-ph", { y: ${H} }, { y: 0, duration: 0.4, ease: "expo.out" }, ${L(id, 8.6)});
tl.fromTo("#t4-ph-img", { y: 0 }, { y: ${-(tallH - IH)}, duration: 1.25, ease: "power3.inOut" }, ${L(id, 8.95)});`
  );
}

// TACKLE 5: gold. NEVER MISS A MOVE. Word by word; pass arcs whip across.
{
  const id = "t5", size = V ? 200 : 168;
  const words = ["NEVER", "MISS", "A", "MOVE."];
  const lh = Math.round(size * 0.92);
  const ty = Math.round((TOP + (V ? 1520 : H - 100)) / 2 - 2 * lh);
  const arcs = [
    { p: [[-200, H * 0.78], [W * 0.5, H * 0.18], [W + 200, H * 0.62]], at: 10.62, d: 0.38 },
    { p: [[W + 200, H * 0.36], [W * 0.45, H * 0.02], [-200, H * 0.5]], at: 11.62, d: 0.3 },
    { p: [[-200, H * 0.3], [W * 0.55, H * 0.95], [W + 200, H * 0.86]], at: 11.95, d: 0.3 },
  ].map((a) => ({ ...a, p: a.p.map(([x, y]) => [Math.round(x), Math.round(y)]) }));
  scenes[id] = scene(
    id,
    `<div class="bg" id="t5-bg" style="background:${GOLD}"></div>
  <svg id="t5-arcs" style="position:absolute;left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${arcs.map((a, i) => `<path id="t5-a${i}" d="M${a.p[0]} Q${a.p[1]} ${a.p[2]}" fill="none" stroke="${i === 1 ? PURPLE : BLACK}" stroke-width="12" stroke-linecap="round"/>`).join("")}
  </svg>
  ${words.map((w, i) => `<div class="ttl" style="top:${ty + i * lh}px;font-size:${size}px;color:${BLACK}"><span class="ln"><span id="t5-w${i}">${w}</span></span></div>`).join("")}
  ${arcs.map((a, i) => `<svg class="ball" id="t5-b${i}" viewBox="-230 -140 460 280" width="150" height="92" style="position:absolute;left:-75px;top:-46px"><ellipse rx="214" ry="124" fill="${i === 1 ? GOLD : PAPER}" stroke="${BLACK}" stroke-width="22"/><path d="M-214 0 Q0 -96 214 0 M-214 0 Q0 96 214 0" fill="none" stroke="${BLACK}" stroke-width="16"/></svg>`).join("")}`,
    ``,
    `tl.fromTo("#t5-bg", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power4.in" }, 0);
${[10.5, 11.0, 11.25, 11.5].map((g, i) => `tl.fromTo("#t5-w${i}", { yPercent: 0, scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: "expo.out" }, ${L(id, g)});\n${shake(`#t5-w${i}`, L(id, g) + 0.05, 10)}`).join("\n")}
// pass arcs: a line whips through, a ball rides its head.
const ARCS = ${JSON.stringify(arcs.map((a) => a.p))};
const q = (p, u) => [ (1-u)*(1-u)*p[0][0] + 2*(1-u)*u*p[1][0] + u*u*p[2][0], (1-u)*(1-u)*p[0][1] + 2*(1-u)*u*p[1][1] + u*u*p[2][1] ];
ARCS.forEach((p, i) => {
  let len = 0, prev = q(p, 0);
  for (let k = 1; k <= 200; k++) { const c = q(p, k / 200); len += Math.hypot(c[0] - prev[0], c[1] - prev[1]); prev = c; }
  len = Math.ceil(len);
  const at = ${JSON.stringify(arcs.map((a) => L(id, a.at)))}[i], d = ${JSON.stringify(arcs.map((a) => a.d))}[i];
  const path = "#t5-a" + i, ball = "#t5-b" + i;
  tl.fromTo(path, { attr: { "stroke-dasharray": len + " " + len, "stroke-dashoffset": len } }, { attr: { "stroke-dashoffset": 0 }, duration: d, ease: "power2.in" }, at);
  tl.to(path, { attr: { "stroke-dashoffset": -len }, duration: d * 0.8, ease: "power2.in" }, at + d);
  const pr = { u: 0 };
  tl.fromTo(pr, { u: 0 }, { u: 1, duration: d, ease: "power2.in", onUpdate: () => {
    const [x, y] = q(p, pr.u), [x2, y2] = q(p, Math.min(1, pr.u + 0.01));
    gsap.set(ball, { x, y, rotation: Math.atan2(y2 - y, x2 - x) * 57.3 });
  } }, at);
  tl.set(ball, { x: -400, y: -400 }, 0);
});`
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
