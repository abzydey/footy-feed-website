const fs=require("fs");
const clubs=JSON.parse(fs.readFileSync(require("path").join(__dirname,"../post-maker/clubs.json"),"utf8"));
const lum=(hex)=>{const n=parseInt(hex.slice(1,7),16);return [(n>>16)&255,(n>>8)&255,n&255].map(v=>{const c=v/255;return c<=0.03928?c/12.92:((c+0.055)/1.055)**2.4}).reduce((a,c,i)=>a+c*[0.2126,0.7152,0.0722][i],0)};
exports.accent=(s)=>{const c=clubs.find(x=>x.short===s||(s==="Tigers"&&x.slug==="wests-tigers")||(s==="Sea Eagles"&&x.slug==="sea-eagles"));return (c?.colors||[]).find(h=>lum(h)>0.12)||"#A855F7"};
exports.page=(title,kicker,sub,headHtml,body,note,extraCss="")=>`<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Saira:ital,wght@0,700;1,700;1,900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#0B1533;font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(circle at 88% 3%,rgba(168,85,247,.34),rgba(168,85,247,0) 62%)}
.wrap{position:relative;padding:86px 64px 0}
.kicker{font-weight:800;font-size:26px;letter-spacing:5px;color:#A855F7}
h1{font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:96px;line-height:.95;margin-top:16px;letter-spacing:-1px}
.sub{font-weight:700;font-size:27px;color:rgba(255,255,255,.62);margin-top:20px}
.sub b{color:#fff}
.head{display:flex;justify-content:flex-end;margin:22px 0 4px;font-weight:800;font-size:15px;letter-spacing:1.5px;color:rgba(255,255,255,.42);line-height:1.2}
.head span{text-align:center}
.row{display:flex;align-items:center;height:41px}
.rank{width:40px;font-weight:700;font-size:20px;color:rgba(255,255,255,.42);flex:none}
.bar{width:6px;height:28px;border-radius:2px;margin-right:16px;flex:none}
.name{width:170px;font-weight:700;font-size:25px;flex:none}
.num{text-align:center;font-weight:800;font-size:27px;flex:none}
.foot{position:absolute;left:64px;right:64px;bottom:0;height:118px;border-top:2px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between}
.foot img{height:52px}
.foot span{font-weight:700;font-size:26px;color:rgba(255,255,255,.62)}
.note{position:absolute;left:64px;right:64px;bottom:132px;font-weight:600;font-size:18px;line-height:1.45;color:rgba(255,255,255,.62)}
${extraCss}
</style></head><body><div class="glow"></div><div class="wrap">
<div class="kicker">${kicker}</div><h1>${title}</h1><div class="sub">${sub}</div>${headHtml}${body}</div>
<div class="note">${note}</div><div class="foot"><img src="../../fullset-header-lockup.svg"><span>fullset.au</span></div></body></html>`;
