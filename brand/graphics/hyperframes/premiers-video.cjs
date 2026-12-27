// "Every premiership since 1908" (9:16): a jersey per title, and the whole
// screen turns the colour of that year's premiers (owner, 27 Dec 2026, after
// fans said the wins race looked "a bit AI": flat colour, no glow or shine, no
// made-up music; the owner adds a song in Instagram). Full Set's own parts never
// change: purple opening and closing, navy strip, slanted numbers, logo.
//
//   npx -y hyperframes@0.10.37 init prem --non-interactive --skip-skills
//   node brand/graphics/hyperframes/premiers-video.cjs prem <fonts-dir>
//   cd prem && npx -y hyperframes@0.10.37 check && npx -y hyperframes@0.10.37 render -o prem.mp4
//
// Data: docs/research/premiers-1908-2026.json. <fonts-dir>: see market-wrap-video.cjs.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const P = JSON.parse(fs.readFileSync(path.join(__dirname, "../../../docs/research/premiers-1908-2026.json"), "utf8")).premiers;
const [proj, fonts] = process.argv.slice(2);
if (!proj || !fonts) throw new Error("usage: premiers-video.cjs <project> <fonts-dir>");
const A = path.join(proj, "assets");
fs.mkdirSync(path.join(A, "fonts"), { recursive: true });
for (const f of ["archivo.woff2", "saira-900i.woff2"]) fs.copyFileSync(path.join(fonts, f), path.join(A, "fonts", f));
fs.copyFileSync(path.join(__dirname, "../../fullset-header-lockup.svg"), path.join(A, "lockup.svg"));

const NAVY = "#0B1533", PURPLE = "#A855F7", W = "#FFFFFF", K = "#111111";
// Jerseys are our own simple drawings of club colours, not real kits.
const hoops = (cols, n) => Array.from({ length: n }, (_, i) => `<rect y="${(i * 40) / n}" width="40" height="${40 / n + 0.3}" fill="${cols[i % cols.length]}"/>`).join("");
const vee = (b, v) => `<rect width="40" height="40" fill="${b}"/><path d="M4 3L20 25L36 3" fill="none" stroke="${v}" stroke-width="7"/>`;
const bands = (b, ...cs) => `<rect width="40" height="40" fill="${b}"/>` + cs.map((c, i) => `<rect y="${14 + i * 4.6}" width="40" height="4.8" fill="${c}"/>`).join("");
// name on screen, screen colour, text colour, year colour, jersey
const C = {
  Rabbitohs: ["Souths", "#0B6B38", W, W, hoops(["#0A8A3F", "#E0202B"], 5)],
  Roosters: ["Roosters", "#00305E", W, W, bands("#00305E", "#E82C2E", W, "#E82C2E")],
  "St George": ["St George", "#D8141F", W, W, vee(W, "#D8141F")],
  Balmain: ["Balmain", "#F47A1F", K, K, hoops([K, "#F47A1F"], 6)],
  Bulldogs: ["Bulldogs", "#1746C7", W, W, vee("#1746C7", W)],
  "Sea Eagles": ["Sea Eagles", "#741B47", W, W, hoops(["#741B47", "#741B47", W], 9)],
  Broncos: ["Broncos", "#6C1D45", W, "#FABF16", bands("#6C1D45", "#FABF16", "#FABF16")],
  Panthers: ["Panthers", K, W, W, bands(K, "#D5202B", "#FFD326", "#15943B")],
  "Western Suburbs": ["Wests", "#2A2A2A", W, W, vee(K, W)],
  Eels: ["Eels", "#FFD326", "#043674", "#043674", hoops(["#043674", "#FFD326"], 6)],
  Storm: ["Storm", "#440085", W, "#F9B019", vee("#440085", "#F9B019")],
  Newtown: ["Newtown", "#1F4FB0", W, W, bands("#1F4FB0", W, W)],
  Raiders: ["Raiders", "#36AF24", NAVY, NAVY, bands("#36AF24", W, "#0A4DA2", "#FFD326")],
  "North Sydney": ["Norths", "#A3101B", W, W, hoops([K, "#D5202B"], 6)],
  Knights: ["Knights", "#0254A6", W, W, `<rect width="40" height="21" fill="#0254A6"/><rect y="20" width="40" height="20" fill="#EE3524"/>`],
  "Wests Tigers": ["Wests Tigers", "#F6730B", K, K, vee("#F6730B", K)],
  Dragons: ["Dragons", "#C8102E", W, W, vee(W, "#C8102E")],
  Cowboys: ["Cowboys", "#082C5F", W, "#FFDD02", bands("#082C5F", "#FFDD02", W)],
  Sharks: ["Sharks", "#6FD0EF", K, K, bands("#6FD0EF", K, W, K)],
};
// The lines. Every one was checked against the list of premiers.
const LINE = {
  1908: "Souths win the first one.",
  1913: "Three straight for the Roosters.",
  1922: "Norths go back to back, and that's it for them.",
  1929: "Souths win five on the trot.",
  1943: "Newtown win their third and last.",
  1952: "Number four for Wests, and their last.",
  1956: "St George win one. Watch this.",
  1966: "That's 11 straight. Good luck beating that.",
  1971: "20 for Souths. The next one's 43 years away.",
  1983: "Three straight for Parra.",
  1986: "Number four for Parra. Still waiting on five.",
  1989: "Canberra take it out of Sydney for the first time.",
  1997: "Two comps that year, so two premiers.",
  2005: "The year of Benji's flick pass.",
  2007: "Storm stripped. 2009 as well.",
  2014: "Souths. 43 years later.",
  2015: "Thurston. Golden point.",
  2016: "Sharks fans, you can turn the porch light off.",
  2024: "Four straight for Penrith.",
  2026: "Number 16 for the Roosters.",
};
// One steady beat for every season: no stops on the big years (owner, 27 Dec
// 2026). Never faster than 0.3 s: fast full-screen flashing can trigger seizures.
const T0 = 1.5, BEAT = 0.36, years = Object.keys(P).map(Number), at = {};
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
const cnt = {}, order = [], steps = [], jerseys = [];
for (const y of years) {
  for (const c of P[y]) {
    cnt[c] = (cnt[c] ?? 0) + 1;
    if (!order.includes(c)) order.push(c);
    jerseys.push([c, cnt[c] - 1, at[y]]);
  }
  for (let pass = 0; pass < order.length; pass++) for (let i = 1; i < order.length; i++) if (cnt[order[i]] > cnt[order[i - 1]]) [order[i - 1], order[i]] = [order[i], order[i - 1]];
  steps.push({ y, t: at[y], w: P[y], order: [...order], cnt: { ...cnt } });
}
if (jerseys.length !== 118) throw new Error("titles don't add up");
const slugs = [...order];
const TOP = 628, BOT = 1388, PITCH = 35, X0 = 222;
const PTS = [[13, 3], [3, 9], [0.5, 19], [8, 21], [9, 38], [31, 38], [32, 21], [39.5, 19], [37, 9], [27, 3]];
const wob = (a) => ((Math.sin(a * 12.9898) * 43758.5453) % 1) * 1.15; // cut by hand: no two quite the same
const cut = (k) => PTS.map(([x, y], i) => `${i ? "L" : "M"}${(x + wob(k * 31 + i)).toFixed(1)} ${(y + wob(k * 57 + i + 9)).toFixed(1)}`).join("") + `Q${(20 + wob(k + 3)).toFixed(1)} ${(9 + wob(k + 5)).toFixed(1)} ${(13 + wob(k * 31)).toFixed(1)} ${(3 + wob(k * 57 + 9)).toFixed(1)}Z`;
const jig = (i) => (((i * 7919) % 9) - 4) * 1.3; // a few degrees each way, as if put there by hand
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
#bgb{width:540px;left:540px}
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
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
<div id="scene" class="clip" data-start="0" data-duration="${DUR}" data-track-index="0" data-track-kind="graphics" data-layout-allow-overlap data-layout-allow-overflow data-layout-allow-safe-zone>
<div class="bg" id="bg0"></div><div class="bg" id="bg1"></div><div class="bg" id="bgb"></div>
<div id="sub">Every premiership since 1908</div><div id="yr">1908</div><div id="wn">.</div>
<div id="wall">${slugs.map((s, i) => `<svg class="wall" style="left:${54 + (i % 5) * 200}px;top:${632 + Math.floor(i / 5) * 188}px;transform:rotate(${jig(i * 5 + 2).toFixed(1)}deg)" viewBox="-1 0 42 41"><clipPath id="w${i}"><path d="${cut(i + 700)}"/></clipPath><g clip-path="url(#w${i})">${C[s][4]}</g><path d="${cut(i + 700)}" fill="none" stroke="#fff" stroke-width="1.2"/></svg>`).join("")}</div>
<div class="big" id="open">WHO'S WON<br>THE MOST?</div><div class="big" id="end">WHO'S YOUR<br>CLUB?</div>
${slugs.map((s, i) => `<div class="row" id="r${i}"><div class="hl"></div><div class="nm">${C[s][0]}</div>${Array.from({ length: cnt[s] }, (_, n) => `<svg class="j" style="left:${X0 + n * PITCH}px" viewBox="-1 0 42 41"><clipPath id="k${i}-${n}"><path d="${cut(i * 23 + n + 1)}"/></clipPath><g clip-path="url(#k${i}-${n})">${C[s][4]}</g><path class="o" d="${cut(i * 23 + n + 1)}" fill="none" stroke-width="1.8"/></svg>`).join("")}<div class="ct">0</div></div>`).join("\n")}
<div id="base"><div id="ln"></div><img id="logo" src="assets/lockup.svg" alt="Full Set"><div id="src">Source: Rugby League Project.<br>Merged clubs are counted separately.</div></div>
<img id="grain" src="assets/grain.png" alt="">
</div>
<audio id="sound" class="clip" src="assets/sound.wav" data-start="0" data-duration="${DUR}" data-track-index="1" data-volume="1"></audio>
</div>
<script>
const S=${JSON.stringify(slugs)},C=${JSON.stringify(Object.fromEntries(slugs.map((s) => [s, C[s].slice(0, 4)])))},ST=${JSON.stringify(steps)},LN=${JSON.stringify(Object.entries(LINE).map(([y, l]) => [+y, lineAt[y], l]))};
const T0=${T0},TE=${TE},P="${PURPLE}",NV="${NAVY}",$=(i)=>document.getElementById(i),cl=(x)=>Math.min(1,Math.max(0,x)),out=(x)=>1-Math.pow(1-cl(x),3);
const R=S.map((s,i)=>{const r=$("r"+i);return{r,h:r.querySelector(".hl"),n:r.querySelector(".nm"),c:r.querySelector(".ct"),j:[...r.querySelectorAll(".j")],o:[...r.querySelectorAll(".o")]}});
const JT=S.map((s)=>ST.filter((x)=>x.w.includes(s)).map((x)=>x.t)),JIG=${JSON.stringify(slugs.map((s, i) => Array.from({ length: cnt[s] }, (_, n) => jig(i * 23 + n))))};
const look=(x)=>x.w.length===0?[NV,"#fff","#fff",null]:[C[x.w[0]][1],C[x.w[0]][2],C[x.w[0]][3],x.w[1]?C[x.w[1]][1]:null];
const hgt=(n)=>Math.min(88,${BOT - TOP}/n);
// The table starts zoomed in and eases out as clubs and titles are added.
const zoom=(k)=>{if(k<0)return 1.55;const o=ST[k];return Math.min(1.55,hgt(o.order.length)/40.5,1036/(${X0}+Math.max(...Object.values(o.cnt))*${PITCH}+62))};
// Where a club's row sits after step k (rows not on the table yet wait below).
const yOf=(s,k)=>{const o=k<0?[]:ST[k].order,h=hgt(Math.max(1,o.length)),p=o.indexOf(s);return ${TOP}+(p<0?o.length:p)*h+(h-40*zoom(k))/2};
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
  $("open").style.opacity=$("wall").style.opacity=cur?0:1;$("sub").style.opacity=1;$("sub").textContent=end&&ew>.5?"Every premiership, 1908 to 2026":"Every premiership since 1908";
  $("yr").style.opacity=cur&&!(end&&ew>.5)?1:0;$("wn").style.opacity=$("yr").style.opacity;
  $("end").style.opacity=end&&ew>.5?1:0;$("end").style.transform="translateX("+(-40*(1-out((t-TE-.15)/.35))).toFixed(1)+"px)";
  if(cur){$("yr").textContent=cur.y;$("yr").style.color=L[2];$("wn").textContent=cur.w.length?cur.w.map((w)=>C[w][0]).join(" and "):"No premiers"}
  const Z=k<0?1:zoom(k-1)+(zoom(k)-zoom(k-1))*m;
  S.forEach((s,i)=>{const e=R[i],on=cur&&cur.order.includes(s);e.r.style.opacity=on?1:0;if(!on)return;
    const y1=yOf(s,k),first=JT[i][0]===cur.t,y0=first?y1:yOf(s,k-1),win=cur.w.includes(s)&&!end,n=cur.cnt[s];
    e.r.style.transform="translate("+(52-34*Z).toFixed(2)+"px,"+(y0+(y1-y0)*m).toFixed(2)+"px) scale("+Z.toFixed(4)+")";e.r.style.zIndex=win?5:1;
    e.h.style.opacity=win?1:0;const ink=win?NV:fg;e.n.style.color=ink;e.c.style.color=ink;e.c.textContent=n;
    e.c.style.transform="translateX("+(${X0}+n*${PITCH}+12-(win?${PITCH}*(1-m):0)).toFixed(1)+"px)";
    e.j.forEach((g,a)=>{const d=t-JT[i][a];g.style.opacity=d<0?0:1;if(d<0)return;const q=cl(d/.16),z=1+1.5*(1-q)*(1-q)+(d>.16&&d<.3?-.1*Math.sin((d-.16)/.14*Math.PI):0);g.style.transform="rotate("+(JIG[i][a]+(1-q)*14).toFixed(2)+"deg) scale("+z.toFixed(3)+")";g.style.zIndex=d<.3?9:1});
    e.o.forEach((g)=>g.setAttribute("stroke",win?NV:fg));
  });
  let l=null;for(const x of LN)if(x[1]<=t)l=x;
  const ln=$("ln");ln.innerHTML=end&&ew>.5?"Titans, Warriors and Dolphins fans: your time will come.":l?"<b>"+l[0]+"</b>&ensp;"+l[2]:"A jersey for every title. Find your club.";
  ln.style.transform="translateY("+(l?10*(1-out((t-l[1])/.18)):0).toFixed(1)+"px)";
}
const tl=gsap.timeline({paused:true}),ck={t:0};
tl.to(ck,{t:${DUR},duration:${DUR},ease:"none",onUpdate:()=>draw(ck.t)},0);
draw(0);
window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;
</script></body></html>`;
fs.writeFileSync(path.join(proj, "index.html"), html);
console.log("ok", DUR, "s", "1922@" + at[1922], "1966@" + at[1966], "1997@" + at[1997], "2007@" + at[2007], "2026@" + at[2026], "end@" + TE);
