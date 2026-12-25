const {chromium}=require('playwright');const fs=require('fs');
require('./node_modules/esbuild').buildSync({entryPoints:['scene.js'],bundle:true,outfile:'b.js',format:'iife'});
const js=fs.readFileSync('b.js','utf8');
module.exports=async(jobs)=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all(jobs.map(async([n,c])=>{const p=await b.newPage({viewport:{width:c.w,height:c.h}});p.on('pageerror',e=>console.log(n,e.message));await p.setContent('<style>*{margin:0}canvas{display:block}</style><body>');await p.evaluate(c=>{window.CFG=c},c);await p.addScriptTag({content:js});await p.waitForFunction('window.DONE',{timeout:280000});fs.writeFileSync(n+'.png',Buffer.from((await p.evaluate(()=>document.querySelector('canvas').toDataURL())).split(',')[1],'base64'))}));await b.close()};
const f=process.argv[3]?2:1;
module.exports([['pfp',{w:800*f,h:800*f,cam:[14,24.5],mark:[-.07,.02,1.13],seam:.12,key:330,vig:[.42,.4,.95,.3]}],['hd',{w:1500*f,h:600*f,cam:[14,24.5],mark:[4.86,-.08,1.08],light:[1.1,0],ang:1.05,key:330,seam:.12,vig:[.62,.45,1.9,.62]}]].filter(([n])=>!process.argv[4]||n===process.argv[4]).map(([n,c])=>[n,{...c,n:+process.argv[2]||16}])).catch(e=>{console.log(e.message);process.exit(1)});
