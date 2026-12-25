// "Most wins in the NRL era" bar chart race (9:16, 1080x1920, about 34 s): every
// match since 1998, round by round. The scale never changes, so every bar only
// ever grows (owner, 26 Dec 2026).
//
//   npx -y hyperframes@0.10.37 init race --non-interactive --skip-skills
//   node brand/graphics/hyperframes/wins-race-video.cjs race <fonts-dir>
//   cd race && npx -y hyperframes@0.10.37 check && npx -y hyperframes@0.10.37 render --fps 60 -o race.mp4
//
// Data: docs/research/nrl-wins-1998-2026.json. <fonts-dir>: see market-wrap-video.cjs.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const root = path.join(__dirname, "../../..");
const D = JSON.parse(fs.readFileSync(path.join(root, "docs/research/nrl-wins-1998-2026.json"), "utf8"));
const clubs = Object.fromEntries(require("../../post-maker/clubs.json").map((c) => [c.slug, c]));
const [proj, fonts] = process.argv.slice(2);
if (!proj || !fonts) throw new Error("usage: wins-race-video.cjs <project> <fonts-dir>");
const A = path.join(proj, "assets");
fs.mkdirSync(path.join(A, "fonts"), { recursive: true });
for (const f of ["archivo.woff2", "saira-900i.woff2"]) fs.copyFileSync(path.join(fonts, f), path.join(A, "fonts", f));
fs.copyFileSync(path.join(__dirname, "../../fullset-header-lockup.svg"), path.join(A, "lockup.svg"));

// The site's own shields, straight from its code.
fs.writeFileSync(path.join(proj, "_b.ts"), `import { teamBadgeBackground } from ${JSON.stringify(path.join(root, "apps/web/src/lib/teamBadge.ts"))};\nconst c = ${JSON.stringify(Object.values(clubs).map((c) => ({ slug: c.slug, shortName: c.short, primaryColor: c.slug === "roosters" ? "#00305E" : c.colors[0] })))};\nconsole.log(JSON.stringify(Object.fromEntries(c.map((t: any) => [t.slug, teamBadgeBackground(t)]))));`);
const badge = JSON.parse(cp.execFileSync("npx", ["tsx", path.resolve(proj, "_b.ts")], { cwd: path.join(root, "apps/api"), encoding: "utf8" }));
fs.unlinkSync(path.join(proj, "_b.ts"));

// Timeline: a season is two beats at 128 BPM.
const BEAT = 60 / 128, SEASON = 2 * BEAT, T0 = 4 * BEAT, Y0 = 1998, Y1 = 2026, NS = Y1 - Y0 + 1;
const TE = T0 + NS * SEASON, DUR = +(TE + 11 * BEAT).toFixed(3), FPS = 30;
const slugs = Object.keys(D.totals);
const START = { dragons: 1999, "wests-tigers": 2000, titans: 2007, dolphins: 2023 };
const OUT = { rabbitohs: [2000, 2001], "sea-eagles": [2000, 2002] };
const STRIPPED = [2007, 2009]; // the Storm lost both titles for salary cap breaches
const start = (s) => START[s] ?? Y0;
// Wins at any moment: each round has an equal share of its season.
const per = {}; for (const r of D.rounds) (per[r[0]] ??= []).push(r[2]);
const knots = Object.fromEntries(slugs.map((s) => [s, [[T0, 0]]]));
let hit500 = null; const run = Object.fromEntries(slugs.map((s) => [s, 0]));
for (let y = Y0; y <= Y1; y++) per[y].forEach((w, i, all) => {
  const t = T0 + (y - Y0 + (i + 1) / all.length) * SEASON;
  for (const s of w) run[s]++;
  for (const s of slugs) knots[s].push([t, run[s]]);
  if (hit500 === null && Object.values(run).some((v) => v >= 500)) hit500 = [t, slugs.find((s) => run[s] >= 500), y];
});
for (const s of slugs) if (run[s] !== D.totals[s]) throw new Error("totals don't add up: " + s);
const N = Math.ceil(DUR * FPS) + 2;
const raw = Object.fromEntries(slugs.map((s) => { let k = 0; const K = knots[s]; return [s, Array.from({ length: N }, (_, f) => { const t = f / FPS; while (k < K.length - 2 && K[k + 1][0] <= t) k++; const [a, b] = [K[k], K[k + 1]]; return t <= a[0] ? a[1] : t >= b[0] ? b[1] : a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); })]; }));
// Smoothing is an average over time, so a bar still never goes backwards; it's exact by the end.
const smooth = (a, sec) => { const h = Math.round(sec * FPS); return a.map((_, i) => { let n = 0, w = 0; for (let j = -h; j <= h; j++) { const g = Math.exp(-4.5 * (j / h) ** 2); n += g * a[Math.min(N - 1, Math.max(0, i + j))]; w += g; } return n / w; }); };
const val = Object.fromEntries(slugs.map((s) => [s, smooth(raw[s], 0.3)]));
// Places: a club must be clearly ahead to pass, so near-ties don't flicker.
let order = slugs.filter((s) => start(s) === Y0).sort((a, b) => clubs[a].short.localeCompare(clubs[b].short));
const pos = Object.fromEntries(slugs.map((s) => [s, []]));
for (let f = 0; f < N; f++) {
  const t = f / FPS;
  for (const s of slugs) if (!order.includes(s) && t >= T0 + (start(s) - Y0) * SEASON) order.push(s);
  for (let pass = 0; pass < 17; pass++) for (let i = 1; i < order.length; i++) if (val[order[i]][f] > val[order[i - 1]][f] + (t > TE ? 0.001 : 0.8)) [order[i - 1], order[i]] = [order[i], order[i - 1]];
  for (const s of slugs) { const p = order.indexOf(s); pos[s].push(p < 0 ? order.length : p); }
}
for (const s of slugs) { const first = Math.max(0, Math.floor((T0 + (start(s) - Y0) * SEASON) * FPS)); for (let f = 0; f < Math.min(first, N); f++) if (start(s) > Y0) pos[s][f] = pos[s][Math.min(N - 1, first + 1)]; pos[s] = smooth(pos[s], 0.32); }
for (const s of slugs) for (let f = 1; f < N; f++) if (val[s][f] < val[s][f - 1] - 1e-9) throw new Error("a bar went backwards: " + s);
const pack = (o, m) => JSON.stringify(Object.fromEntries(slugs.map((s) => [s, o[s].map((v) => Math.round(v * m))])));

// Instagram trims a tall video to 4:5 in the feed: everything stays between 285 and 1635 px down.
const X0 = 288, PX = 1.3, FULL = 720, TOP = 494, ROW = 50;
const BARS = { roosters: ["#00305E", "#FFFFFF", "#E82C2E"], cowboys: ["#FFDD02", "#082C5F"], sharks: ["#6FD0EF", "#000000"], panthers: ["#15171c", "#FFFFFF"] };
const grad = (s) => { const [a, b, c = b] = BARS[s] ?? clubs[s].colors; return `linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,0) 45%,rgba(0,0,0,.18)),linear-gradient(90deg,${a} calc(100% - 25px),${b} calc(100% - 25px) calc(100% - 9px),${c} calc(100% - 9px))`; };
const name = (s) => (s === "wests-tigers" ? "Wests Tigers" : clubs[s].short);
cp.execFileSync("python3", [path.join(__dirname, "../sfx/wins_race_audio.py"), path.join(A, "sound.wav"), String(DUR), String(hit500[0])], { stdio: "inherit" });

const html = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face{font-family:Archivo;src:url(assets/fonts/archivo.woff2) format("woff2");font-weight:100 900;font-style:normal}
@font-face{font-family:Saira;src:url(assets/fonts/saira-900i.woff2) format("woff2");font-weight:900;font-style:italic}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#0B1533}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0B1533;font-family:Archivo,sans-serif;color:#fff}
.clip{position:absolute;inset:0;overflow:hidden}
#glow{position:absolute;inset:-120px;background:radial-gradient(circle at 86% 4%,rgba(168,85,247,.36),rgba(168,85,247,0) 52%),radial-gradient(circle at 6% 92%,rgba(168,85,247,.2),rgba(168,85,247,0) 46%)}
#logo{position:absolute;left:60px;top:300px;height:54px}
h1{position:absolute;left:60px;top:374px;white-space:nowrap;font-family:Saira;font-style:italic;font-weight:900;font-size:69px;line-height:1;letter-spacing:-1px}
.gl{position:absolute;top:${TOP - 6}px;height:${17 * ROW + 8}px;width:2px;background:rgba(255,255,255,.09)}
.gl span{position:absolute;top:-32px;left:-40px;width:82px;text-align:center;font-weight:700;font-size:22px;color:rgba(255,255,255,.6)}
#g500{background:rgba(249,190,60,.75);width:3px}#g500 span{color:#FFD479;font-size:27px;font-weight:800;top:-38px}
.row{position:absolute;left:0;top:${TOP}px;width:1080px;height:${ROW}px}
.bd{position:absolute;left:58px;top:5px;width:39px;height:41px;clip-path:polygon(50% 0%,93% 13%,93% 58%,50% 100%,7% 58%,7% 13%)}
.nm{position:absolute;left:110px;top:0;line-height:${ROW - 2}px;font-weight:700;font-size:26px;white-space:nowrap}
.tr{position:absolute;left:${X0}px;top:6px;width:${FULL + 10}px;height:39px;overflow:hidden}
.br{position:absolute;left:0;top:0;width:${FULL}px;height:39px;border-radius:4px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3)}
.vl{position:absolute;left:${X0 + 14}px;top:0;line-height:${ROW}px;font-family:Saira;font-style:italic;font-weight:900;font-size:36px;text-shadow:0 0 6px #0B1533,0 0 6px #0B1533;font-variant-numeric:tabular-nums}
.fl{position:absolute;left:40px;top:1px;width:1000px;height:${ROW - 3}px;border-radius:12px;background:linear-gradient(90deg,rgba(255,212,121,.5),rgba(255,212,121,0) 85%);opacity:0}
#pr{position:absolute;left:60px;top:${TOP + 17 * ROW + 16}px;width:960px;height:6px;border-radius:3px;background:rgba(255,255,255,.12)}
#prb{height:6px;border-radius:3px;background:#A855F7;transform-origin:0 50%}
#yr{position:absolute;left:54px;top:${TOP + 17 * ROW + 30}px;font-family:Saira;font-style:italic;font-weight:900;font-size:150px;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-3px}
.side{position:absolute;left:528px;top:${TOP + 17 * ROW + 46}px;width:500px}
.side small{display:block;font-weight:700;font-size:27px;color:#FFD479}
.side b{display:flex;align-items:center;gap:16px;font-weight:800;font-size:46px;margin-top:10px;white-space:nowrap}
.side i{width:46px;height:50px;clip-path:polygon(50% 0%,93% 13%,93% 58%,50% 100%,7% 58%,7% 13%)}
#cta b{font-family:Saira;font-style:italic;font-weight:900;font-size:51px;line-height:1;margin:0}
#cta small{color:#fff;font-size:30px;margin-top:14px}
#note{position:absolute;left:60px;width:960px;top:${TOP + 17 * ROW + 190}px;font-weight:500;font-size:21px;line-height:1.4;color:rgba(255,255,255,.6)}
#tag{position:absolute;z-index:300;white-space:nowrap;left:${X0 + 16}px;top:${TOP - 1}px;width:330px;height:${ROW - 1}px;display:flex;align-items:center;font-family:Saira;font-style:italic;font-weight:900;font-size:36px;color:#FFD479}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
<div id="scene" class="clip" data-start="0" data-duration="${DUR}" data-track-index="0" data-track-kind="graphics" data-layout-allow-overlap data-layout-allow-overflow>
<div id="glow"></div><img id="logo" src="assets/lockup.svg" alt="Full Set">
<h1>MOST WINS IN THE NRL ERA</h1>
${[100, 200, 300, 400, 500].map((n) => `<div class="gl" id="g${n}" style="left:${X0 + n * PX}px"><span>${n}</span></div>`).join("")}
${slugs.map((s) => `<div class="row" id="r-${s}"><div class="fl"></div><div class="bd" style="background:${badge[s]}"></div><div class="nm">${name(s)}</div><div class="tr"><div class="br" style="background:${grad(s)}"></div></div><div class="vl">0</div></div>`).join("\n")}
<div id="tag">FIRST TO 500 WINS</div>
<div id="pr"><div id="prb"></div></div><div id="yr">${Y0}</div>
<div class="side" id="prem"><small id="pl">.</small><b><i id="pb"></i><span id="pn">.</span></b></div>
<div class="side" id="cta"><b>WHO'S YOUR CLUB?</b><small>All the footy at fullset.au</small></div>
<div id="note">Every win, finals included. Merged clubs count from their merger, and Northern Eagles wins aren't counted for the Sea Eagles. Source: Rugby League Project.</div>
</div>
<audio id="sound" class="clip" src="assets/sound.wav" data-start="0" data-duration="${DUR}" data-track-index="1" data-volume="1"></audio>
</div>
<script>
const V=${pack(val, 100)},P=${pack(pos, 1000)},S=${JSON.stringify(slugs)},IN=${JSON.stringify(Object.fromEntries(slugs.map((s) => [s, start(s)])))},OUT=${JSON.stringify(OUT)},
PREM=${JSON.stringify(Object.entries(D.premiers).map(([y, s]) => [+y, s, name(s), badge[s], STRIPPED.includes(+y) ? " title, later stripped" : " premiers"]))};
const T0=${T0},SE=${SEASON},TE=${TE},F=${FPS},HIT=${hit500[0]},$=(i)=>document.getElementById(i);
const el=Object.fromEntries(S.map((s)=>{const r=$("r-"+s);return[s,{r,b:r.querySelector(".br"),v:r.querySelector(".vl"),f:r.querySelector(".fl")}]}));
const at=(a,t)=>{const x=Math.min(a.length-1.001,Math.max(0,t*F)),i=Math.floor(x);return a[i]+(a[i+1]-a[i])*(x-i)},cl=(x)=>Math.min(1,Math.max(0,x));
function draw(t){
  const q=(t-T0)/SE,y=Math.min(${Y1},Math.max(${Y0},${Y0}+Math.floor(q)));
  for(const s of S){const e=el[s],v=at(V[s],t)/100,p=at(P[s],t)/1000,w=v*${PX},st=T0+(IN[s]-${Y0})*SE;
    const vis=IN[s]===${Y0}?1:cl((t-st)/.35),o=OUT[s],a=o?1-.6*cl((t-(T0+(o[0]-${Y0})*SE))/.25)*(1-cl((t-(T0+(o[1]+1-${Y0})*SE))/.25)):1;
    e.r.style.transform="translate3d(0,"+(p*${ROW}).toFixed(2)+"px,0)";e.r.style.opacity=(vis*a).toFixed(3);
    e.r.style.zIndex=Math.round(100+(at(P[s],t-.12)-at(P[s],t+.12))/20);
    e.b.style.transform="translate3d("+(w-${FULL}).toFixed(2)+"px,0,0)";e.v.style.transform="translate3d("+w.toFixed(2)+"px,0,0)";
    e.v.textContent=t>=TE+.35?Math.round(v):Math.floor(v+.02);
    let g=0;for(const m of PREM)if(m[1]===s){const d=t-(T0+(m[0]+1-${Y0})*SE)+.12;if(d>0&&d<1)g=Math.max(g,cl(d/.1)*(1-d))}e.f.style.opacity=g.toFixed(3)}
  $("yr").textContent=y;$("prb").style.transform="scaleX("+cl(q/${NS}).toFixed(4)+")";
  const k=Math.floor(q+.12/SE)-1,m=PREM[Math.min(PREM.length-1,k)];
  const pr=$("prem"),end=cl((t-TE-1.3)/.3);
  if(k>=0){const c=Math.min(PREM.length-1,k),d=t-(T0+(c+1)*SE-.12);$("pl").textContent=m[0]+m[4];$("pn").textContent=m[2];$("pb").style.background=m[3];pr.style.opacity=((1-end)*(c===0?cl(d/.2):1)).toFixed(3);pr.style.transform="translateY("+(8*(1-cl(d/.18))).toFixed(2)+"px)"}else pr.style.opacity=0;
}
const tl=gsap.timeline({paused:true}),ck={t:0};
tl.to(ck,{t:${DUR},duration:${DUR},ease:"none",onUpdate:()=>draw(ck.t)},0);
tl.fromTo("#glow",{x:0,y:0},{x:-70,y:50,duration:${DUR},ease:"sine.inOut"},0);
tl.fromTo("h1",{scale:1.06},{scale:1,duration:.7,ease:"power3.out",transformOrigin:"0% 50%"},0);
tl.fromTo("#g500 span",{scale:1},{scale:1.5,duration:.18,yoyo:true,repeat:3,ease:"power2.out"},HIT);
tl.fromTo("#tag",{opacity:0,x:-24},{opacity:1,x:0,duration:.35,ease:"power3.out"},HIT);
tl.fromTo("#cta",{opacity:0,y:24},{opacity:1,y:0,duration:.45,ease:"power3.out"},TE+1.55);
draw(0);
window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;
</script></body></html>`;
fs.writeFileSync(path.join(proj, "index.html"), html);
console.log("ok", DUR, "s, 500:", hit500, Math.round(html.length / 1024) + " KB");
