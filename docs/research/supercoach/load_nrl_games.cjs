const fs=require("fs");const UA={headers:{"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dec=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
async function get(u){for(let i=0;i<3;i++){try{const r=await fetch(u,UA);if(r.ok)return await r.text();}catch{}await sleep(2000);}return null;}
(async()=>{let ok=0,bad=[];for(let rd=1;rd<=27;rd++){
 const h=await get(`https://www.nrl.com/draw/?competition=111&season=2026&round=${rd}`);await sleep(600);
 if(!h){bad.push("round "+rd);continue;}
 const links=[...new Set(h.match(new RegExp(`/draw/nrl-premiership/2026/round-${rd}/[a-z0-9-]+-v-[a-z0-9-]+/`,"g"))||[])];
 for(const l of links){const f=`g26/${String(rd).padStart(2,"0")}_${l.split("/")[5]}.json`;if(fs.existsSync(f)){ok++;continue;}
  const p=await get("https://www.nrl.com"+l);await sleep(600);const m=p&&p.match(/id="vue-match-centre" q-data="([^"]*)"/);
  if(!m){bad.push(l);continue;}const d=JSON.parse(dec(m[1]));if(!d.match.stats?.players){bad.push(l+" nostats");continue;}
  fs.writeFileSync(f,JSON.stringify(d.match));ok++;}
 console.log("round",rd,links.length);}
console.log("games",ok,"problems",bad);})();
