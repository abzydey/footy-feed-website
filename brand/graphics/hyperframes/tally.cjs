// The engine behind the counting videos (premiers, top 8, wooden spoons, Origin):
// one small drawing lands per win, and the screen turns that season's club colour.
// See premiers-video.cjs for the look's rules and how to render.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const NAVY = "#0B1533", PURPLE = "#A855F7", W = "#FFFFFF", K = "#111111";
const { clubs: C, shape, cut, jig } = require("../jerseys.cjs");
// cfg: { P: {season: [clubs]}, LINE: {season: words}, total, sub, endSub, open, end (HTML),
//   startLine, endLine, src, beat?, label?(names, season), wall?, icon?(club), outline?(n), css?,
//   names?: {season: words under the year}, table?: { rows, steps, icons } for players,
//   x0?, room?: space for the names on the left and the numbers on the right,
//   split?: where the second club's colour starts when two share a season,
//   gone?: {club: last season}, dim?: fade the clubs that missed out and lead with the
//   first one listed, duo?: [a, b] for two sides only }
exports.make = (cfg) => {
const [proj, fonts] = process.argv.slice(2);
if (!proj || !fonts) throw new Error("usage: <video>.cjs <project> <fonts-dir>");
const { P, LINE } = cfg;
const A = path.join(proj, "assets");
fs.mkdirSync(path.join(A, "fonts"), { recursive: true });
for (const f of ["archivo.woff2", "saira-900i.woff2"]) fs.copyFileSync(path.join(fonts, f), path.join(A, "fonts", f));
fs.copyFileSync(path.join(__dirname, "../../fullset-header-lockup.svg"), path.join(A, "lockup.svg"));

// One steady beat for every season: no stops on the big years (owner, 27 Dec
// 2026). Never faster than 0.3 s: fast full-screen flashing can trigger seizures.
const T0 = 1.5, BEAT = cfg.beat ?? 0.36, years = Object.keys(P).map(Number), at = {};
years.forEach((y, i) => (at[y] = +(T0 + i * BEAT).toFixed(3)));
let t = T0 + years.length * BEAT;
// The year keeps moving, so a line stays up long enough to read and the next waits its turn.
const lineAt = {};
let free = 0;
for (const y of Object.keys(LINE)) {
  lineAt[y] = +Math.max(at[y], free).toFixed(3);
  if (lineAt[y] - at[y] > 1.1) throw new Error("line too late: " + y);
  free = lineAt[y] + Math.max(0.9, LINE[y].split(" ").length * 0.17);
}
const TE = +(Math.max(t, free) + 0.6).toFixed(3), DUR = +(TE + 3.6).toFixed(3);

// Table after each season: most titles first; level clubs stay in the order they got there.
const cnt = {}, order = [...(cfg.duo ?? [])], steps = [], jerseys = [];
if (cfg.table) {
  // Rows that aren't clubs (players): the caller works out each season's table.
  for (const y of years) steps.push({ y, t: at[y], ...cfg.table.steps[y] });
  for (const [id, n, y] of cfg.table.icons) jerseys.push([id, n, at[y]]), (cnt[id] = Math.max(cnt[id] ?? 0, n + 1));
  order.push(...Object.keys(cnt));
} else for (const y of years) {
  for (const c of P[y]) {
    cnt[c] = (cnt[c] ?? 0) + 1;
    if (!order.includes(c)) order.push(c);
    jerseys.push([c, cnt[c] - 1, at[y]]);
  }
  if (!cfg.duo) for (let pass = 0; pass < order.length; pass++) for (let i = 1; i < order.length; i++) if (cnt[order[i]] > cnt[order[i - 1]]) [order[i - 1], order[i]] = [order[i], order[i - 1]];
  // Clubs that folded can leave the table (cfg.gone: club -> last season).
  for (const [c, last] of Object.entries(cfg.gone ?? {})) if (y > last && order.includes(c)) order.splice(order.indexOf(c), 1);
  steps.push({ y, t: at[y], w: P[y], order: [...order], cnt: { ...cnt } });
}
if (jerseys.length !== cfg.total) throw new Error("they don't add up: " + jerseys.length);
const slugs = Object.keys(cnt).sort((a, b) => order.indexOf(a) - order.indexOf(b));
const nameOf = (s) => cfg.table ? cfg.table.rows[s].name : C[s][0], icon = cfg.icon ?? ((c) => C[c][4]), outline = cfg.outline ?? cut;
const TOP = 628, BOT = 1388, PITCH = 35, X0 = cfg.x0 ?? (cfg.table ? 240 : 222);
cp.execFileSync("python3", [path.join(__dirname, "../sfx/premiers_audio.py"), path.join(A, "sound.wav"), String(DUR), JSON.stringify(jerseys.map((j) => j[2])), JSON.stringify(Object.keys(LINE).map((y) => at[y])), String(TE)], { stdio: "inherit" });

cp.execFileSync("python3", ["-c", `
import sys,numpy as np
from PIL import Image,ImageFilter
r=np.random.default_rng(5); n=r.normal(0,1,(960,540)); f=np.asarray(Image.fromarray((r.normal(0,1,(960,540))*40+128).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)),float)
v=n*20+(f-f.mean())*.7
a=np.zeros((960,540,4),'uint8'); a[...,:3]=np.where(v>0,255,0)[...,None]; a[...,3]=np.abs(v).clip(0,60)*.5
Image.fromarray(a).resize((1080,1920),Image.BICUBIC).save(sys.argv[1])`, path.join(A, "grain.png")]);

const html = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face{font-family:Archivo;src:url(assets/fonts/archivo.woff2) format("woff2");font-weight:100 900;font-style:normal}
@font-face{font-family:Saira;src:url(assets/fonts/saira-900i.woff2) format("woff2");font-weight:900;font-style:italic}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:${PURPLE}}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:${PURPLE};font-family:Archivo,sans-serif;color:#fff}
.clip{position:absolute;inset:0;overflow:hidden}
.bg{position:absolute;left:0;top:0;width:1080px;height:1410px}
#bgb{width:${1080 - (cfg.split ?? 540)}px;left:${cfg.split ?? 540}px}
#sub{position:absolute;left:52px;top:300px;font-weight:700;font-size:34px;letter-spacing:-.4px}
#yr{position:absolute;left:44px;top:316px;font-family:Saira;font-style:italic;font-weight:900;font-size:262px;line-height:1;letter-spacing:-6px;font-variant-numeric:tabular-nums}
#wn{position:absolute;left:52px;top:556px;font-weight:800;font-size:52px;line-height:1;letter-spacing:-1px;white-space:nowrap}
.big{position:absolute;left:46px;top:372px;font-family:Saira;font-style:italic;font-weight:900;font-size:128px;line-height:.94;letter-spacing:-2px;white-space:nowrap}
.row{position:absolute;left:0;top:0;width:1080px;height:40px;transform-origin:0 0}
.wall{position:absolute;width:172px;height:172px}
#wall{position:absolute;inset:0}
.hl{position:absolute;left:-100px;width:1300px;top:0;bottom:0;background:#fff}
.nm{position:absolute;left:34px;top:0;line-height:40px;font-weight:700;font-size:29px;letter-spacing:-.5px;white-space:nowrap}
.ct{position:absolute;left:0;top:0;line-height:40px;font-weight:900;font-size:35px;white-space:nowrap}
.j{position:absolute;top:2px;width:36px;height:36px;overflow:visible}
#base{position:absolute;left:0;top:1410px;width:1080px;height:510px;background:${NAVY};color:#fff}
#ln{position:absolute;left:52px;top:22px;width:976px;font-weight:800;font-size:43px;line-height:1.1;letter-spacing:-.8px;text-wrap:balance}
#ln b{color:#C084FC;font-weight:800}
#grain{position:absolute;left:0;top:0;width:1080px;height:1410px;object-fit:cover;object-position:top;z-index:50}
#logo{position:absolute;left:52px;top:148px;height:54px}
#src{position:absolute;right:52px;top:150px;text-align:right;font-weight:600;font-size:23px;line-height:1.25;color:#c9cede}
${cfg.duo ? ".row{height:372px}.hl{left:0;width:1080px}.nm{left:52px;top:26px;line-height:80px;font-size:76px;font-weight:800;letter-spacing:-2.5px}.ct{left:auto;right:52px;top:14px;line-height:104px;font-family:Saira;font-style:italic;font-size:132px;letter-spacing:-3px}.j{width:72px;height:72px}" : ""}${cfg.css ?? ""}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
<div id="scene" class="clip" data-start="0" data-duration="${DUR}" data-track-index="0" data-track-kind="graphics" data-layout-allow-overlap data-layout-allow-overflow data-layout-allow-safe-zone>
<div class="bg" id="bg0"></div><div class="bg" id="bg1"></div><div class="bg" id="bgb"></div>
<div id="sub">${cfg.sub}</div><div id="yr">${years[0]}</div><div id="wn">.</div>
<div id="wall">${cfg.wall ?? slugs.map((s, i) => `<svg class="wall" style="left:${54 + (i % 5) * 200}px;top:${632 + Math.floor(i / 5) * 188}px;transform:rotate(${jig(i * 5 + 2).toFixed(1)}deg)" viewBox="-1 0 42 41"><clipPath id="w${i}"><path d="${cut(i + 700)}"/></clipPath><g clip-path="url(#w${i})">${C[s][4]}</g><path d="${cut(i + 700)}" fill="none" stroke="#fff" stroke-width="1.2"/></svg>`).join("")}</div>
<div class="big" id="open">${cfg.open}</div><div class="big" id="end">${cfg.end}</div>
${slugs.map((s, i) => `<div class="row" id="r${i}"><div class="hl"></div><div class="nm">${nameOf(s)}</div>${Array.from({ length: cnt[s] }, (_, n) => `<svg class="j" style="${cfg.duo ? `left:${52 + (n % 13) * 76}px;top:${128 + Math.floor(n / 13) * 88}px` : `left:${X0 + n * PITCH}px`}" viewBox="-1 0 42 41"><clipPath id="k${i}-${n}"><path d="${outline(i * 23 + n + 1)}"/></clipPath><g clip-path="url(#k${i}-${n})">${icon(s, n)}</g><path class="o" d="${outline(i * 23 + n + 1)}" fill="none" stroke-width="1.8"/></svg>`).join("")}<div class="ct">0</div></div>`).join("\n")}
<div id="base"><div id="ln"></div><img id="logo" src="assets/lockup.svg" alt="Full Set"><div id="src">${cfg.src}</div></div>
<img id="grain" src="assets/grain.png" alt="">
</div>
<audio id="sound" class="clip" src="assets/sound.wav" data-start="0" data-duration="${DUR}" data-track-index="1" data-volume="1"></audio>
</div>
<script>
const S=${JSON.stringify(slugs)},C=${JSON.stringify(Object.fromEntries((cfg.table ? Object.keys(C) : slugs).map((s) => [s, C[s].slice(0, 4)])))},ST=${JSON.stringify(steps)},LN=${JSON.stringify(Object.entries(LINE).map(([y, l]) => [+y, lineAt[y], l]))};
const T0=${T0},TE=${TE},P="${PURPLE}",NV="${NAVY}",$=(i)=>document.getElementById(i),cl=(x)=>Math.min(1,Math.max(0,x)),out=(x)=>1-Math.pow(1-cl(x),3);
const R=S.map((s,i)=>{const r=$("r"+i);return{r,h:r.querySelector(".hl"),n:r.querySelector(".nm"),c:r.querySelector(".ct"),j:[...r.querySelectorAll(".j")],o:[...r.querySelectorAll(".o")]}});
const JT=${cfg.table ? JSON.stringify(slugs.map((s) => jerseys.filter((j) => j[0] === s).map((j) => j[2]))) : "S.map((s)=>ST.filter((x)=>x.w.includes(s)).map((x)=>x.t))"},JIG=${JSON.stringify(slugs.map((s, i) => Array.from({ length: cnt[s] }, (_, n) => jig(i * 23 + n))))};
const look=(x)=>x.w.length===0?[NV,"#fff","#fff",null]:[C[x.w[0]][1],C[x.w[0]][2],C[x.w[0]][3],x.w[1]&&!${!!cfg.dim}?C[x.w[1]][1]:null];
const hgt=(n)=>Math.min(88,${BOT - TOP}/n);
// The table starts zoomed in and eases out as clubs and titles are added.
const zoom=(k)=>{if(${!!cfg.duo})return 1;if(k<0)return 1.55;const o=ST[k];return Math.min(1.55,hgt(o.order.length)/40.5,1036/(${X0}+Math.max(...(o.hi?o.order.map((x)=>o.cnt[x]):Object.values(o.cnt)))*${PITCH}+${cfg.room ?? (cfg.table ? 104 : 62)}))};
// Where a club's row sits after step k (rows not on the table yet wait below).
const DUO=${!!cfg.duo},DIM=${!!cfg.dim},LEAD=${!!cfg.dim},WN=${cfg.names ? `((m)=>(w,y)=>m[y])(${JSON.stringify(cfg.names)})` : cfg.label ? cfg.label.toString() : "null"};
const yOf=(s,k)=>{if(DUO)return ${TOP+6}+S.indexOf(s)*380;const o=k<0?[]:ST[k].order,h=hgt(Math.max(1,o.length)),p=o.indexOf(s);return ${TOP}+(p<0?o.length:p)*h+(h-40*zoom(k))/2};
function draw(t){
  let k=-1;while(k<ST.length-1&&ST[k+1].t<=t)k++;
  const cur=k<0?null:ST[k],age=cur?t-cur.t:0,end=t>=TE,m=out(age/.24);
  const L=cur?look(cur):[P,"#fff","#fff",null],B=k>0?look(ST[k-1]):[P];
  // The new colour is pulled across the screen; at the end Full Set's purple comes back.
  const ew=out((t-TE)/.35);
  $("bg0").style.background=end?L[0]:B[0];$("bg1").style.background=end?P:L[0];
  $("bg1").style.transform="translateX("+(-1080*(1-(end?ew:cur?out(age/.2):1))).toFixed(1)+"px)";
  $("bgb").style.background=L[3]||L[0];$("bgb").style.opacity=L[3]&&!end?out(age/.2):0;
  const fg=end&&ew>.5?"#fff":!end&&age<.05&&k>0?B[1]:L[1];
  $("scene").style.color=fg;
  $("open").style.opacity=$("wall").style.opacity=cur?0:1;$("sub").style.opacity=1;$("sub").textContent=end&&ew>.5?${JSON.stringify(cfg.endSub)}:${JSON.stringify(cfg.sub)};
  $("yr").style.opacity=cur&&!(end&&ew>.5)?1:0;$("wn").style.opacity=$("yr").style.opacity;
  $("end").style.opacity=end&&ew>.5?1:0;$("end").style.transform="translateX("+(-40*(1-out((t-TE-.15)/.35))).toFixed(1)+"px)";
  if(cur){$("yr").textContent=cur.y;$("yr").style.color=L[2];$("wn").textContent=WN?WN(cur.w.map((w)=>C[w][0]),cur.y):cur.w.length?cur.w.map((w)=>C[w][0]).join(" and "):"No premiers"}
  const Z=k<0?1:zoom(k-1)+(zoom(k)-zoom(k-1))*m;
  S.forEach((s,i)=>{const e=R[i],on=cur&&cur.order.includes(s);e.r.style.opacity=on?1:0;if(!on)return;
    const y1=yOf(s,k),first=cur.hi?k<1||!ST[k-1].order.includes(s):JT[i][0]===cur.t,y0=first?y1:yOf(s,k-1),win=(cur.hi?cur.hi.includes(s):LEAD?cur.w[0]===s:cur.w.includes(s))&&!end,got=(cur.hi?JT[i].includes(cur.t):cur.w.includes(s))&&!end,n=cur.cnt[s]??0;
    if(DIM)e.r.style.opacity=end||got?1:.5;
    e.r.style.transform="translate("+(DUO?0:52-34*Z).toFixed(2)+"px,"+(y0+(y1-y0)*m).toFixed(2)+"px) scale("+Z.toFixed(4)+")";e.r.style.zIndex=win?5:1;
    e.h.style.opacity=win?1:0;const ink=win?NV:fg;e.n.style.color=ink;e.c.style.color=ink;e.c.textContent=cur.num?cur.num[s]:n;
    if(!DUO)e.c.style.transform="translateX("+(${X0}+n*${PITCH}+12-(got?${PITCH}*(1-m):0)).toFixed(1)+"px)";
    e.j.forEach((g,a)=>{const d=t-JT[i][a];g.style.opacity=d<0?0:1;if(d<0)return;const q=cl(d/.16),z=1+1.5*(1-q)*(1-q)+(d>.16&&d<.3?-.1*Math.sin((d-.16)/.14*Math.PI):0);g.style.transform="rotate("+(JIG[i][a]+(1-q)*14).toFixed(2)+"deg) scale("+z.toFixed(3)+")";g.style.zIndex=d<.3?9:1});
    e.o.forEach((g)=>g.setAttribute("stroke",win?NV:fg));
  });
  let l=null;for(const x of LN)if(x[1]<=t)l=x;
  const ln=$("ln");ln.innerHTML=end&&ew>.5?${JSON.stringify(cfg.endLine)}:l?"<b>"+l[0]+"</b>&ensp;"+l[2]:${JSON.stringify(cfg.startLine)};
  ln.style.transform="translateY("+(l?10*(1-out((t-l[1])/.18)):0).toFixed(1)+"px)";
}
const tl=gsap.timeline({paused:true}),ck={t:0};
tl.to(ck,{t:${DUR},duration:${DUR},ease:"none",onUpdate:()=>draw(ck.t)},0);
draw(0);
window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;
</script></body></html>`;
fs.writeFileSync(path.join(proj, "index.html"), html);
console.log("ok", DUR, "s, last season at", at[years.at(-1)], "end at", TE);
};
exports.read = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, "../../../docs/research", f), "utf8"));
