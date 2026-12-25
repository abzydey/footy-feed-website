// NRL Central (@centralNRL on X) profile pictures and header. Run in an empty folder after:
//   npm pack @fontsource/sofia-sans-extra-condensed && mkdir f && tar xzf *.tgz -C f
const {chromium}=require('playwright');const fs=require('fs');
const font=fs.readFileSync(fs.readdirSync('f/package/files').filter(f=>/condensed-latin-900-italic\.woff2$/.test(f)).map(f=>'f/package/files/'+f)[0]).toString('base64');
const font8=fs.readFileSync(fs.readdirSync('f/package/files').filter(f=>/condensed-latin-800-italic\.woff2$/.test(f)).map(f=>'f/package/files/'+f)[0]).toString('base64');
// C open to the right, slanted ends; ball in its centre
const R=345,r=212,pt=(rad,d)=>[rad*Math.cos(d*Math.PI/180),rad*Math.sin(d*Math.PI/180)].map(n=>n.toFixed(1)).join(' ');
const C=(a1o,a1i,a2o,a2i)=>`M${pt(R,a1o)} A${R} ${R} 0 1 0 ${pt(R,a2o)} L${pt(r,a2i)} A${r} ${r} 0 1 1 ${pt(r,a1i)} Z`;
// C whose opening is a straight channel along the ball's line; ball without laces: three panels
const ch=(h)=>{const o=Math.sqrt(R*R-h*h),n=Math.sqrt(r*r-h*h);return `M${o} ${-h} A${R} ${R} 0 1 0 ${o} ${h} L${n} ${h} A${r} ${r} 0 1 1 ${n} ${-h} Z`};
const c=ch(128);
const T=-34;
// shape and seam from a real league ball: one seam tip to tip, the panel under it in shade. No maker's stripes: they're registered.
const ball=(fill,seam)=>{const top='M-190 0C-184 -44 -100 -122 0 -122S184 -44 190 0',shade=fill==='#fff'?'#C4DBCD':'#124D2E';return `<g transform="translate(8 0) scale(1.04)"><path d="${top}C184 44 100 122 0 122S-184 44 -190 0Z" fill="${fill}"/><path d="M-190 0C-120 58 120 58 190 0C184 44 100 122 0 122S-184 44 -190 0Z" fill="${shade}"/><clipPath id="b${fill.slice(1)}"><path d="${top}C184 44 100 122 0 122S-184 44 -190 0Z"/></clipPath><path d="M-200 -5C-120 61 120 61 200 -5" fill="none" stroke="${seam}" stroke-width="13" clip-path="url(#b${fill.slice(1)})"/></g>`};
const mark=(cc,b,s)=>`<g transform="translate(-14 0) rotate(${T})"><path d="${c}" fill="${cc}"/>${ball(b,s)}</g>`;
const G='#16C65B',D='#05130C';
const av=(bg,cc,b,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="800" height="800"><defs><radialGradient id="g" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient></defs><rect x="-500" y="-500" width="1000" height="1000" fill="url(#g)"/>${mark(cc,b,s)}</svg>`;
const A=av(['#0C3320',D],G,'#fff',D),B=av(['#1FD869','#0FA84A'],D,'#fff',D);
// header: a field from above, lines every 10 m
let lines='';const nums=[10,20,30,40,50,40,30,20,10];
for(let i=0;i<9;i++){const x=150+i*150;lines+=`<path d="M${x} -40V540" stroke="#fff" stroke-opacity="${i==4?.2:.09}" stroke-width="${i==4?5:3}"/>`;
 if(i<7)for(const y of [92,408])lines+=`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="N" font-weight="900" font-size="66" fill="#fff" fill-opacity=".09" stroke="#0A2B1A" stroke-width="16" paint-order="stroke">${nums[i]}</text>`}
let bands='';for(let i=-1;i<11;i+=2)bands+=`<rect x="${i*150}" y="-40" width="150" height="580" fill="#fff" fill-opacity=".022"/>`;
const H=`<!doctype html><style>@font-face{font-family:N;font-weight:900;font-style:italic;src:url(data:font/woff2;base64,${font})}@font-face{font-family:N;font-weight:800;font-style:italic;src:url(data:font/woff2;base64,${font8})}*{margin:0}body{width:1500px;height:500px;overflow:hidden;background:${D}}svg{display:block;font-style:italic}</style>
<svg viewBox="0 0 1500 500" width="1500" height="500"><defs><radialGradient id="f" cx=".5" cy=".5" r=".72"><stop offset="0" stop-color="#0E3D25"/><stop offset="1" stop-color="${D}"/></radialGradient><radialGradient id="q" cx=".5" cy=".5" r=".5"><stop offset=".45" stop-color="#082617" stop-opacity=".96"/><stop offset="1" stop-color="#082617" stop-opacity="0"/></radialGradient></defs>
<rect width="1500" height="500" fill="url(#f)"/><g transform="translate(60 0) skewX(-12)">${bands}${lines}</g><ellipse cx="684" cy="275" rx="470" ry="235" fill="url(#q)"/>
<g transform="translate(1400 262) scale(.86)">${mark('#0F4527','#17603A','#0A2A1A')}</g>
<text x="684" y="312" text-anchor="middle" font-family="N" font-weight="900" font-size="164" letter-spacing="-1"><tspan fill="#fff">NRL </tspan><tspan fill="${G}">CENTRAL</tspan></text>
<text x="684" y="374" text-anchor="middle" font-family="N" font-weight="800" font-size="43" letter-spacing="1.5" fill="#D5E6DB">News, team lists and signings</text></svg>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:1,viewport:{width:800,height:800}});
for(const[n,s]of[['a',A],['b',B]]){await p.setContent('<style>*{margin:0}svg{display:block}</style>'+s);await p.screenshot({path:`av-${n}.png`})}
const q=await b.newPage({deviceScaleFactor:2,viewport:{width:1500,height:500}});await q.setContent(H);await q.evaluate(()=>document.fonts.ready);await q.waitForTimeout(300);await q.screenshot({path:'header.png'});
const u=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
const s=await b.newPage({deviceScaleFactor:2,viewport:{width:460,height:900}});
const ic='position:absolute;top:65px;height:45px;border-radius:30px;background:#0008;';
await s.setContent(`<body style="margin:0;background:#000;color:#e7e9ea;font:16px/1.4 -apple-system,Inter,'Liberation Sans',Arial,sans-serif"><div style="height:184px;background:url(${u('header.png')}) center/auto 100%"></div><div style="${ic}left:17px;width:45px"></div><div style="${ic}right:17px;width:98px"></div>
<img src="${u('av-b.png')}" style="position:absolute;left:10px;top:167px;width:74px;border-radius:50%;border:4px solid #000"><div style="position:absolute;right:14px;top:196px;border:1px solid #536471;border-radius:20px;padding:6px 16px;font-weight:700;font-size:15px">Edit profile</div>
<div style="padding:84px 12px 0"><div style="font-size:23px;font-weight:800">NRL Central</div><div style="color:#71767b">@centralNRL</div><div style="margin-top:12px">NRL news, team lists and signings as they happen. Always credited to the reporter, with my own thoughts too. Not affiliated with the NRL.</div><div style="margin-top:12px;color:#1d9bf0">fullset.au/app <span style="color:#71767b">&nbsp; Joined January 2023</span></div></div>
<div style="border-top:1px solid #2f3336;margin-top:24px;padding:14px 12px;display:flex;gap:10px"><img src="${u('av-b.png')}" style="width:40px;height:40px;border-radius:50%"><div><b>NRL Central</b> <span style="color:#71767b">@centralNRL · 2h</span><br>Herbie Farnworth has agreed to join the Roosters from 2028, per Michael Carayannis (CODE Sports).</div></div>`);await s.screenshot({path:'preview.png',clip:{x:0,y:0,width:460,height:610}});await b.close()})()
