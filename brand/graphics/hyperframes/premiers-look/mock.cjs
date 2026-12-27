const fs=require('fs'),{chromium}=require('/opt/node22/lib/node_modules/playwright');
const f=n=>`url(data:font/woff2;base64,${fs.readFileSync(n).toString('base64')}) format("woff2")`;
const P=JSON.parse(fs.readFileSync('/home/user/footy-feed-website/docs/research/premiers-1908-2026.json')).premiers;
// jersey patterns, drawn by us on a 40x40 jersey
const h=(cols,n)=>Array.from({length:n},(_,i)=>`<rect x="0" y="${i*40/n}" width="40" height="${40/n+.3}" fill="${cols[i%cols.length]}"/>`).join('');
const V=(b,v)=>`<rect width="40" height="40" fill="${b}"/><path d="M4 4L20 25L36 4" fill="none" stroke="${v}" stroke-width="7"/>`;
const J={Rabbitohs:h(['#0E7A3C','#D5202B'],8),Roosters:`<rect width="40" height="40" fill="#0B2A5B"/><rect y="13" width="40" height="4.5" fill="#D5202B"/><rect y="17.500" width="40" height="4.500" fill="#fff"/><rect y="22" width="40" height="4.500" fill="#D5202B"/>`,'St George':V('#fff','#D8141F'),Balmain:h(['#111','#F47A1F'],6),'Western Suburbs':V('#111','#fff'),Newtown:V('#1F4FB0','#fff'),'North Sydney':h(['#111','#D5202B'],6),Bulldogs:V('#1746C7','#fff')};
const shape='M13 3L3 9L0 19L8 21L9 38L31 38L32 21L40 19L37 9L27 3Q20 9 13 3Z';
let id=0;const jer=(c,s,ol)=>`<svg width="${s}" height="${s}" viewBox="-1 0 42 41"><clipPath id="c${++id}"><path d="${shape}"/></clipPath><g clip-path="url(#c${id})">${J[c]}</g><path d="${shape}" fill="none" stroke="${ol}" stroke-width="1.600"/></svg>`;
const Y=1966,cnt={};for(const y in P)if(+y<=Y)for(const c of P[y])cnt[c]=(cnt[c]||0)+1;
const rows=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
const old={Rabbitohs:'Souths',Roosters:'Easts',Bulldogs:'Canterbury','Western Suburbs':'Wests','North Sydney':'Norths'};
const logo=fs.readFileSync('/home/user/footy-feed-website/brand/fullset-header-lockup.svg','utf8');
const base=`@font-face{font-family:LG;src:${f('League.woff2')}}@font-face{font-family:Ar;src:${f('Archiv.woff2')};font-weight:100 900;font-stretch:62% 125%}@font-face{font-family:Hand;src:${f('Gochi.woff2')}}*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden;position:relative;color:#fff}.lg svg{height:46px;width:auto;display:block}`;
const A=`<style>${base}body{background:#17231c;font-family:LG}
.bd{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.32) 0 3px,transparent 3px 135px)}
.gr{position:absolute;inset:0;opacity:.2;mix-blend-mode:overlay}
h1{position:absolute;left:56px;top:44px;font-weight:400;font-size:142px;line-height:.86;letter-spacing:1px;text-transform:uppercase;color:#f3efe0}
.yr{position:absolute;right:56px;top:52px;display:flex;gap:7px}.yr b{font-weight:400;width:88px;height:150px;background:#0b0f0c;border:3px solid #f3efe0;font-size:152px;line-height:146px;text-align:center;color:#ffd83b}
.r{position:absolute;left:56px;right:56px;height:92px;border-top:3px solid rgba(243,239,224,.28);display:flex;align-items:center}
.r span{width:232px;font-size:55px;text-transform:uppercase;color:#f3efe0;letter-spacing:1px}.r div{display:flex;gap:1px;flex:1}.r b{font-weight:400;font-size:74px;color:#ffd83b;width:80px;text-align:right}
.n{position:absolute;left:56px;top:1138px;font-size:58px;line-height:1.02;color:#ffd83b;width:960px}.ft{position:absolute;left:56px;right:56px;bottom:34px;display:flex;justify-content:space-between;align-items:center;font-size:27px;color:#cfd2c2;letter-spacing:.6px}</style>
<div class="bd"></div><h1>Who's won<br>the most?</h1><div class="yr">${[...''+Y].map(d=>`<b>${d}</b>`).join('')}</div>
${rows.map(([c,n],i)=>`<div class="r" style="top:${360+i*94}px"><span>${old[c]||c}</span><div>${Array(n).fill(jer(c,39,'rgba(243,239,224,.75)')).join('')}</div><b>${n}</b></div>`).join('')}
<div class="n">St George make it 11 in a row.<br>The best run since is four.</div>
<div class="ft"><div class="lg">${logo}</div><div>Source: Rugby League Project</div></div>
<svg class="gr" width="1080" height="1350"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1350" filter="url(#n)"/></svg>`;
const B=`<style>${base}body{background:#D8141F;font-family:Ar}
.yr{position:absolute;left:44px;top:18px;font-weight:900;font-stretch:125%;font-size:312px;line-height:1;letter-spacing:-22px}
.q{position:absolute;left:58px;top:330px;font-weight:800;font-size:44px;letter-spacing:-.8px}
.r{position:absolute;left:58px;right:58px;height:80px;display:flex;align-items:center}
.r span{width:226px;font-weight:700;font-size:37px;letter-spacing:-.8px}.r div{display:flex;gap:1px;flex:1}.r b{font-weight:900;font-size:50px;width:76px;text-align:right}
.hl{background:#fff;color:#D8141F;left:0;right:0;padding:0 58px}
.n{position:absolute;left:58px;top:1098px;width:940px;font-weight:800;font-stretch:88%;font-size:60px;line-height:1.04;letter-spacing:-1px}.ft{position:absolute;left:0;right:0;bottom:0;height:92px;padding:0 58px;background:#0B1533;display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:22px}</style>
<div class="yr">${Y}</div><div class="q">Every premiership won since 1908</div>
${rows.map(([c,n],i)=>`<div class="r ${c==='St George'?'hl':''}" style="top:${412+i*82}px"><span>${old[c]||c}</span><div>${Array(n).fill(jer(c,40,c==='St George'?'#D8141F':'#fff')).join('')}</div><b>${n}</b></div>`).join('')}
<div class="n">St George make it 11 in a row. The best run since is four.</div>
<div class="ft"><div class="lg">${logo}</div><div>Source: Rugby League Project</div></div>`;
(async()=>{const b=await chromium.launch();for(const[n,x]of[['A',A],['B',B]]){const p=await b.newPage({viewport:{width:1080,height:1350}});await p.setContent(x,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`look-${n}.png`})}await b.close()})()
