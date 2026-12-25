import * as T from 'three';
const {w,h,cam,mark,vig}=window.CFG;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h);document.body.appendChild(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
const s=new T.Scene();
// studio: black room with softboxes, what the gold reflects
const e=new T.Scene();e.background=new T.Color(window.CFG.room||0x0a0f0c);
const box=(x,y,z,sx,sy,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
box(-6,7,6,7,3,9,0xfff4e0);box(8,3,5,2,8,4,0xffe9c8);box(1,-8,6,12,4,2.6,0xffdca8);box(-9,-1,3,1.2,8,3);box(-2,3,11,9,7,1.1,0xfff0d8);
const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(e,.03).texture;
const bg=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:window.CFG.green||0x04643a,roughness:.82,metalness:0,envMapIntensity:.25}));bg.position.z=-.62;bg.receiveShadow=true;s.add(bg);
const key=new T.SpotLight(0xfff1dc,window.CFG.key||260,0,window.CFG.ang||.62,1);const K=window.CFG.light||[0,0];key.position.set(K[0]-5,6.5+K[1],9);key.target.position.set(K[0]+.3,K[1]-.2,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=3;key.shadow.bias=-.0004;s.add(key,key.target);
const rim=new T.DirectionalLight(0xbfffe0,.5);rim.position.set(6,-3,4);s.add(rim);
const g=new T.Group();g.position.set(mark[0],mark[1],0);g.scale.setScalar(mark[2]);g.rotation.z=34*Math.PI/180;s.add(g);
// the C
const R=2,q=window.CFG.q||1.34,c=.72,b=.07,half=(R-q)/2,mid=(R+q)/2,Z=.3;
// cross-section, inset by d: gently domed face, rounded edges, straight sides
const sec=(d)=>{const o=[],hw=half-d,rr=b;const add=(x,z)=>o.push([mid+x,z]);
 add(-hw,-Z);for(let k=0;k<=10;k++){const t=k/10*Math.PI/2;add(-hw+rr-rr*Math.cos(t),Z-d-rr+rr*Math.sin(t))}
 for(let k=1;k<40;k++){const t=-1+2*k/40;add(t*(hw-rr),Z-d+.075*(1-t*t))}
 for(let k=10;k>=0;k--){const t=k/10*Math.PI/2;add(hw-rr+rr*Math.cos(t),Z-d-rr+rr*Math.sin(t))}add(hw,-Z);return o};
const rings=[],E=8,N=360;const ring=(f,d,cc)=>rings.push(sec(d).map(([p,z])=>{const a0=Math.asin(cc/p),a=a0+(2*Math.PI-2*a0)*f;return[p*Math.cos(a),p*Math.sin(a),z]}));
for(let k=0;k<=E;k++){const t=k/E*Math.PI/2;ring(0,b*.8*(1-Math.sin(t)),c+b*.8*(1-Math.cos(t)))}
for(let k=1;k<N;k++)ring(k/N,0,c+b*.8);
for(let k=E;k>=0;k--){const t=k/E*Math.PI/2;ring(1,b*.8*(1-Math.sin(t)),c+b*.8*(1-Math.cos(t)))}
const P=[],I=[],M=rings[0].length;rings.forEach(a=>a.forEach(p=>P.push(...p)));
for(let i=0;i<rings.length-1;i++)for(let k=0;k<M-1;k++){const a=i*M+k,b2=a+1,c2=a+M,d=c2+1;I.push(a,c2,b2,b2,c2,d)}
for(const[ri,fl]of[[0,0],[rings.length-1,1]]){const base=P.length/3,rg=rings[ri];rg.forEach(p=>P.push(...p));for(let k=1;k<M-1;k++)fl?I.push(base,base+k,base+k+1):I.push(base,base+k+1,base+k)}
const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(P,3));cg.setIndex(I);cg.computeVertexNormals();
const C=new T.Mesh(cg,new T.MeshPhysicalMaterial({color:0xf2cd84,metalness:1,roughness:.23,side:2,envMapIntensity:window.CFG.gold||1.5}));C.castShadow=C.receiveShadow=true;g.add(C);
// the ball: leather grain and pressed seams, no maker's marks
const W=2048,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,W,H);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
for(let i=0;i<52000;i++){const v=H*rnd(),rr=2.6+rnd()*1.6;x.fillStyle=`rgba(255,255,255,${.12+rnd()*.2})`;x.beginPath();x.arc(W*rnd(),v,rr,0,7);x.fill()}
for(let k=0;k<4;k++){const u=W*(k/4+window.CFG.seam);for(const[d,a]of[[16,.25],[9,.5],[4,.9]]){x.fillStyle=`rgba(0,0,0,${a})`;x.fillRect(u-d/2,0,d,H)}}
const c3=document.createElement('canvas');c3.width=W;c3.height=8;const y=c3.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,W,8);for(let k=0;k<4;k++){const u=W*(k/4+window.CFG.seam);y.fillStyle='#c79a4a';y.fillRect(u-5,0,10,8)}const ct=new T.CanvasTexture(c3);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=8;
const bt=new T.CanvasTexture(cv);bt.wrapS=T.RepeatWrapping;bt.anisotropy=8;
const L=1.27,B=.8,pts=[];for(let i=0;i<=160;i++){const t=-1+2*i/160;pts.push(new T.Vector2(Math.max(1e-4,B*Math.pow(1-Math.pow(Math.abs(t),2.05),.64)),L*t))}
const ball=new T.Mesh(new T.LatheGeometry(pts,220),new T.MeshPhysicalMaterial({color:0xf3ecdd,roughness:.5,map:ct,bumpMap:bt,bumpScale:window.CFG.bump||2.2,clearcoat:.25,clearcoatRoughness:.45,envMapIntensity:.55}));
ball.rotation.z=-Math.PI/2;ball.position.set(.06,0,.32);ball.scale.setScalar(window.CFG.ball||1);ball.castShadow=ball.receiveShadow=true;g.add(ball);
const v=new T.PerspectiveCamera(cam[0],w/h,.1,100);v.position.set(0,0,cam[1]);v.lookAt(0,0,0);
// soft shadows: average many renders with the light moved around a softbox
const n=window.CFG.n||48,gl=r.getContext(),sum=new Float32Array(w*h*3),px=new Uint8Array(w*h*4),kp=key.position.clone();
for(let i=0;i<n;i++){const a=i*2.39996,d=1.9*Math.sqrt((i+.5)/n);key.position.set(kp.x+d*Math.cos(a),kp.y+d*Math.sin(a)*.8,kp.z+d*Math.sin(a)*.5);
 v.setViewOffset(w,h,(i*.618%1)-.5,(i*.755%1)-.5,w,h);r.render(s,v);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);for(let p=0,o=0;p<px.length;p+=4){sum[o++]+=px[p];sum[o++]+=px[p+1];sum[o++]+=px[p+2]}}
const out=document.createElement('canvas');out.width=w;out.height=h;const X=out.getContext('2d'),im=X.createImageData(w,h);
const V=window.CFG.vig;for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const dv=Math.hypot((xx/w-V[0])*w/h,yy/h-V[1])/V[2],vg=1-V[3]*Math.min(1,dv*dv)*(2-Math.min(1,dv*dv))/1;const o=((h-1-yy)*w+xx)*3,q2=(yy*w+xx)*4,z=rnd()-.5;for(let k=0;k<3;k++)im.data[q2+k]=Math.round(sum[o+k]/n*vg+z);im.data[q2+3]=255}
X.putImageData(im,0,0);r.domElement.replaceWith(out);window.DONE=1;
