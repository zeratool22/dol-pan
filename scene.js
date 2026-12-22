/* 3D 무대. window.Scene 하나만 내보내고, 추첨 결과는 정하지 않는다(app.js가 정해서 넘긴다). */
window.Scene=(()=>{
const T=window.THREE,PI=Math.PI,TAU=PI*2,D2R=PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const DF='"Bagel Fat One","Pretendard Variable","Malgun Gothic",sans-serif';
const lum=h=>{const n=parseInt(h.slice(1),16);return(.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))/255};
const tcol=h=>lum(h)>.56?'#15161a':'#ffffff';
class Sp{constructor(v,k=90,d=17){this.v=this.t=v;this.k=k;this.d=d;this.u=0}
  step(dt){for(let n=Math.ceil(dt/.006),h=dt/n;n--;){this.u+=((this.t-this.v)*this.k-this.u*this.d)*h;this.v+=this.u*h}return Math.abs(this.u)+Math.abs(this.t-this.v)}
  set(v){this.v=this.t=v;this.u=0}}

let cv,rn,scene,cam,root,key,env,shadow,theme,on={},W=1,H=1,calm=false,raf=0,last=0,mode='wheel',hot=0;
const V={x:new Sp(0),y:new Sp(0),s:new Sp(100),rx:new Sp(0,60,12),ry:new Sp(0,60,12)};
let home={x:0,y:0,w:1,h:1},jobs=new Set();

function init(canvas,cb){
  cv=canvas;on=cb;if(!T)return false;
  try{rn=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return false}
  rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;rn.autoClear=false;
  scene=new T.Scene();cam=new T.PerspectiveCamera(28,1,.1,200);root=new T.Group();scene.add(root);
  /* 소프트박스 세 개짜리 스튜디오 반사 */
  const es=new T.Scene(),box=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
  es.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:'#a9a9b0',side:T.BackSide})));
  box('#ffffff',7,-5,8,6,7,3);box('#ffffff',3,9,2,5,2,9);box('#ffffff',2.2,-9,-3,4,2,6);box('#ffffff',1.6,0,-9,4,9,2);
  const pm=new T.PMREMGenerator(rn);env=pm.fromScene(es,.025).texture;scene.environment=env;
  key=new T.DirectionalLight('#fff',1.75);key.position.set(-5,8.6,13);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=7;key.shadow.bias=-.0006;key.shadow.normalBias=.02;
  Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});scene.add(key,key.target);
  shadow=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.3}));shadow.position.z=-.55;shadow.receiveShadow=true;scene.add(shadow);
  conf.init();bind();
  document.addEventListener('visibilitychange',()=>{last=0;wake()});
  return true;
}
/* ---------- 재질과 글자 ---------- */
const mats=new Map();
function mat(c,o={}){const k=c+JSON.stringify(o);let m=mats.get(k);if(!m){m=new T.MeshPhysicalMaterial({color:c,roughness:.42,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:lum(c)<.3?.42:.98,...o});mats.set(k,m)}return m}
const gold=()=>mat('#ffc021',{metalness:.3,roughness:.16,iridescence:.35,iridescenceIOR:1.4,envMapIntensity:1.7});
function fit(g,text,h,max,wf){
  const words=text.trim().split(/\s+/);
  for(let fs=max;fs>6;fs*=.94){g.font=fs+'px '+DF;const lh=fs*1.12;
    for(let n=1;n<=4;n++){if(n*lh>h)break;const y0=(h-n*lh)*.42,L=[];let w=0;
      for(let j=0;j<n&&w<words.length;j++){const mx=Math.min(wf(y0+j*lh),wf(y0+(j+1)*lh));let s='';while(w<words.length){const t=s?s+' '+words[w]:words[w];if(g.measureText(t).width>mx)break;s=t;w++}if(!s)break;L.push(s)}
      if(w===words.length)return{fs,lh,L,y0:(h-L.length*lh)*.42}}
  }
  const fs=Math.max(7,h*.3);g.font=fs+'px '+DF;let t=text;while(t.length>1&&g.measureText(t+'…').width>wf(h*.5))t=t.slice(0,-1);return{fs,lh:fs*1.12,L:[t+(t===text?'':'…')],y0:(h-fs*1.12)/2};
}
function label(text,w,h,max,col,wf){
  const q=calm?260:340,c=document.createElement('canvas');c.width=Math.max(8,Math.ceil(w*q));c.height=Math.max(8,Math.ceil(h*q));
  const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;
  const r=fit(g,text,c.height,max*q,y=>wf?wf(y/q)*q:c.width*.96);r.L.forEach((s,i)=>g.fillText(s,c.width/2,r.y0+(i+.54)*r.lh));
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.userData.own=true;return m;
}
function wipe(o){while(o.children.length){const c=o.children[0];o.remove(c);c.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.userData.own&&x.material){x.material.map?.dispose();x.material.dispose()}})}}
const tidy=p=>{const o=[];for(const v of p)if(!o.length||o[o.length-1].distanceTo(v)>1e-4)o.push(v);while(o.length>3&&o[0].distanceTo(o[o.length-1])<1e-4)o.pop();return o};
const ext=(s0,d,b,m,o={})=>{const s=new T.Shape(tidy(s0.getPoints(o.cs||32)));s.holes=s0.holes.map(h=>new T.Path(tidy(h.getPoints(o.cs||32))));const g=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:o.bs||6,curveSegments:o.cs||32}),m);g.castShadow=g.receiveShadow=true;return g};
const rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s};

/* 회전체: 이음새 없이 매끈한 테두리와 가운데 단추 */
function lathe(p,m){const g=new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),160);g.rotateX(PI/2);const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}
function ringProf(a,b,h,q){const p=[],arc=(cx,cy,t0)=>{for(let i=0;i<=8;i++){const t=t0+i/8*PI/2;p.push([cx+Math.cos(t)*q,cy+Math.sin(t)*q])}};arc(b-q,q,-PI/2);arc(b-q,h-q,0);arc(a+q,h-q,PI/2);arc(a+q,q,PI);p.push(p[0]);return p}
function domeProf(r,h){const p=[[0,0],[r*.94,0]];for(let i=0;i<=28;i++){const t=i/28*PI/2;p.push([Math.max(0,r*Math.pow(Math.cos(t),.5)),h*.12+h*.88*Math.pow(Math.sin(t),.8)])}p[p.length-1][0]=0;return p}

/* ---------- 얼굴 ---------- */
const face={mood:'idle',lx:0,ly:0,tx:0,ty:0,blink:0,a:0,key:'',
  make(){const c=document.createElement('canvas');c.width=c.height=512;this.g=c.getContext('2d');this.t=new T.CanvasTexture(c);this.t.colorSpace=T.SRGBColorSpace;this.t.anisotropy=8;this.m=new T.MeshBasicMaterial({map:this.t,transparent:true,depthWrite:false});this.key=''},
  step(dt){const k=1-Math.exp(-dt*12);this.lx+=(this.tx-this.lx)*k;this.ly+=(this.ty-this.ly)*k;if(this.mood==='dizzy')this.a+=dt*9;this.draw();return Math.abs(this.tx-this.lx)+Math.abs(this.ty-this.ly)>.01},
  draw(){const key=[this.mood,this.lx.toFixed(2),this.ly.toFixed(2),this.blink,this.a.toFixed(1),this.ink].join();if(key===this.key)return;this.key=key;
    const g=this.g,m=this.mood,X=this.lx*34,Y=-this.ly*30;g.clearRect(0,0,512,512);g.save();g.translate(256,256);g.strokeStyle=g.fillStyle=this.ink;g.lineCap=g.lineJoin='round';g.lineWidth=20;
    for(const s of[-1,1]){g.save();g.translate(s*92+X,-42+Y);
      if(m==='dizzy'){g.lineWidth=13;g.beginPath();for(let i=0;i<46;i++){const r=4+i*1.12,a=s*(i*.34)+this.a*s;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}
      else if(m==='joy'){g.lineWidth=22;g.beginPath();g.arc(0,20,40,PI*1.12,PI*1.88);g.stroke()}
      else if(m==='star'){g.beginPath();for(let i=0;i<10;i++){const r=i%2?25:60,a=-PI/2+i*PI/5;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.lineWidth=12;g.fill();g.stroke()}
      else if(m==='sad'){g.lineWidth=20;g.beginPath();g.moveTo(-30*s,-26);g.lineTo(26*s,0);g.lineTo(-30*s,26);g.stroke()}
      else if(this.blink){g.beginPath();g.moveTo(-32,8);g.quadraticCurveTo(0,20,32,8);g.stroke()}
      else{const t=m==='tense';g.beginPath();g.ellipse(0,0,t?40:33,t?56:48,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(9+X*.22,-17+Y*.3,t?10:14,0,TAU);g.fill()}
      g.restore()}
    g.translate(X*.7,74+Y*.7);g.beginPath();
    if(m==='joy'||m==='star'){g.moveTo(-62,-14);g.quadraticCurveTo(0,-26,62,-14);g.quadraticCurveTo(56,72,0,74);g.quadraticCurveTo(-56,72,-62,-14);g.fill();g.fillStyle='#ff5b6e';g.beginPath();g.ellipse(0,52,31,19,0,0,TAU);g.fill()}
    else if(m==='tense'){g.ellipse(0,12,17,22,0,0,TAU);g.fill()}
    else if(m==='dizzy'){g.moveTo(-54,8);g.quadraticCurveTo(-34,-20,-16,8);g.quadraticCurveTo(2,36,20,8);g.quadraticCurveTo(38,-18,54,8);g.stroke()}
    else if(m==='sad'){g.moveTo(-40,30);g.quadraticCurveTo(0,-18,40,30);g.stroke()}
    else{g.moveTo(-36,0);g.quadraticCurveTo(0,38,36,0);g.stroke()}
    g.restore();this.t.needsUpdate=true}};
function puck(r){const g=new T.Group();g.add(lathe(domeProf(r,r*.56),mat(theme.hub)));const p=new T.Mesh(new T.PlaneGeometry(r*1.7,r*1.7),face.m);p.position.z=r*.575;p.renderOrder=3;g.add(p);return g}
function mood(m){face.mood=m;if(m==='tense'){face.tx=0;face.ty=1}else if(m!=='idle')face.tx=face.ty=0;wake()}
let blT;function blink(){clearTimeout(blT);blT=setTimeout(()=>{if(face.mood==='idle'&&!document.hidden&&!calm){face.blink=1;wake();setTimeout(()=>{face.blink=0;wake()},130)}blink()},2600+Math.random()*3600)}

/* ---------- 돌림판 ---------- */
const wheel=new WheelGroup();
function WheelGroup(){this.items=[];this.cum=[0];this.rot=0;this.pop=new Sp(0,130,13);this.hub=new Sp(1,260,13);this.flap=0;this.fu=0;this.fz=new Sp(0,80,16);this.face=new Sp(0,60,13)}
function buildWheel(items,rot){
  const g=wheel.g;wipe(g);wipe(wheel.spin=new T.Group());g.add(wheel.spin);const S=wheel.spin;
  wheel.items=items;wheel.rot=rot;wheel.face.set(0);wheel.cum=[0];wheel.w=[];
  const tot=items.reduce((s,x)=>s+x.w,0)||1,n=items.length;
  const disc=new T.Shape();disc.absarc(0,0,2.16,0,TAU);const bk=ext(disc,.06,.03,mat(theme.back,{roughness:.7,clearcoat:.2}),{cs:96});bk.position.z=-.24;S.add(bk);
  const rim=lathe(ringProf(2.03,2.36,.38,.1),mat(theme.rim));rim.position.z=-.3;S.add(rim);
  let a=0;const gap=n>1?.017:0;
  items.forEach((x,i)=>{const sp=x.w/tot*TAU;wheel.cum.push(wheel.cum[i]+x.w/tot*360);
    const m=new T.Group(),t1=PI/2-a,t0=t1-sp,mid=(t0+t1)/2;m.userData={mid};S.add(m);wheel.w.push(m);a+=sp;
    const R=2.02,ri=n>1?Math.max(.6,Math.min(1.7,gap*1.5/Math.sin(Math.min(sp,PI)/2))):.6,s=new T.Shape();
    if(n===1){s.absarc(0,0,R,0,TAU);const h=new T.Path();h.absarc(0,0,.6,0,TAU,true);s.holes.push(h)}
    else{const go=Math.asin(gap/R),gi=Math.asin(gap/ri);s.absarc(0,0,R,t0+go,t1-go,false);s.absarc(0,0,ri,t1-gi,t0+gi,true);s.closePath()}
    const thin=sp*ri<.12,b=ext(s,.1,thin?.012:.045,x.s?gold():mat(x.col),{bs:thin?2:6,cs:Math.max(6,Math.ceil(sp*26))});b.position.z=-.08;m.add(b);
    const tc=x.s?'#3a2000':tcol(x.col);let L;
    if(sp>.56||n===1){const o=1.86,h=1.1,hs=Math.min(sp,2.4)/2,wf=y=>Math.min(2.1,2*(o-y)*Math.tan(Math.min(hs,1.25))*.86-.04),w=wf(0);
      L=label(x.n,w,h,clamp(.2+sp*.24,.36,.66),tc,wf);const r=o-h/2;L.position.set(Math.cos(mid)*r,Math.sin(mid)*r,.075);L.rotation.z=mid-PI/2}
    else if(sp>.035){const h=Math.min(.36,2*Math.max(ri+.35,1.25)*Math.tan(sp/2)*.8),r0=Math.max(ri+.06,.8),w=1.93-r0,r=(1.93+r0)/2;L=label(x.n,w,h,.27,tc);L.position.set(Math.cos(mid)*r,Math.sin(mid)*r,.075);L.rotation.z=mid+PI}
    if(L){L.renderOrder=2;m.add(L)}
  });
  if(n>1){const pr=Math.min(.062,2.19*PI/n*.34),pg=new T.SphereGeometry(pr,20,14),pm=new T.InstancedMesh(pg,mat('#ffffff',{metalness:.95,roughness:.16,envMapIntensity:1.2}),n),M=new T.Matrix4();
    for(let i=0;i<n;i++){const t=PI/2-wheel.cum[i]*D2R;M.setPosition(Math.cos(t)*2.195,Math.sin(t)*2.195,.09);pm.setMatrixAt(i,M)}pm.castShadow=true;S.add(pm)}
  const hub=wheel.hubg=puck(.56);hub.position.z=-.04;g.add(hub);
  const F=wheel.F=new T.Group();F.position.set(0,2.86,.17);const s=new T.Shape();s.moveTo(-.045,-.74);s.quadraticCurveTo(0,-.8,.045,-.74);s.bezierCurveTo(.1,-.4,.24,-.24,.24,0);s.absarc(0,0,.24,0,PI,false);s.bezierCurveTo(-.24,-.24,-.1,-.4,-.045,-.74);
  F.add(ext(s,.05,.045,mat(theme.ptr),{bs:8,cs:24}));const bo=new T.Mesh(new T.SphereGeometry(.09,24,16),mat('#ffffff',{metalness:.95,roughness:.16}));bo.position.z=.09;bo.scale.z=.6;F.add(bo);g.add(F);
  const min=Math.min(...items.map(x=>x.w))/tot*360;wheel.cw=n>1?Math.min(5,min*.36):0;
  poseWheel();
}
function poseWheel(){if(!wheel.spin)return;wheel.spin.rotation.z=-(wheel.rot+wheel.face.v)*D2R;wheel.F.rotation.z=wheel.flap;wheel.F.position.y=2.86+wheel.fz.v;
  wheel.hubg.scale.setScalar(wheel.hub.v);
  wheel.w.forEach((m,i)=>{const p=i===wheel.win?wheel.pop.v:0,a=m.userData.mid;m.position.set(Math.cos(a)*p*.2,Math.sin(a)*p*.2,p*.5)})}
const idxAt=r=>{const L=((-r%360)+360)%360;for(let i=1;i<wheel.cum.length;i++)if(L<wheel.cum[i])return i-1;return wheel.cum.length-2};
/* 핀이 바늘을 밀고, 넘어가면 바늘이 튕겨 돌아온다 */
function pegs(r0,r1,dt){
  const n=wheel.items.length;if(n<2)return;const dir=r1>=r0?1:-1,cw=wheel.cw,v=Math.abs(r1-r0)/Math.max(dt,.001);let push=0,pass=0;
  for(let i=0;i<n;i++){const p=q=>dir*(wheel.cum[i]+q),a=p(r0),b=p(r1),k=Math.floor((b-cw)/360)-Math.floor((a-cw)/360);pass+=k;let f=((b%360)+540)%360-180;if(f>-.01&&f<cw)push=Math.max(push,f)}
  if(pass>0){on.tick?.(clamp(v/900,0,1));wheel.fu-=dir*5}
  if(push>0){const t=dir*Math.asin(clamp(2.195*push*D2R/.7,0,.9));if(v<500||Math.abs(t)>Math.abs(wheel.flap)){wheel.flap=t;wheel.fu=0}else wheel.flap=mix(wheel.flap,t,.5)}
  else flapFree(dt);
}
function flapFree(dt){for(let n=6,h=dt/6;n--;){wheel.fu+=(-wheel.flap*1500-wheel.fu*15)*h;wheel.flap=clamp(wheel.flap+wheel.fu*h,-.9,.9)}return Math.abs(wheel.flap)+Math.abs(wheel.fu)*.02}

/* k번 칸에 멈춘다. k는 호출하는 쪽에서 이미 뽑았다. */
function spin(k,{dur=8,dir=1,edge=false,fast=false}={}){return new Promise(done=>{
  const c0=wheel.cum[k],c1=wheel.cum[k+1],sp=c1-c0,cw=wheel.cw,n=wheel.items.length,lo=Math.min(sp*.12,1.6),hi=cw+Math.min(sp*.08,1.5);
  const tease=edge&&!fast&&!calm&&n>1;let f=n>1?lo+Math.random()*Math.max(.01,sp-lo-hi):Math.random()*sp;
  if(edge&&!tease&&Math.random()<.4)f=lo;
  const near=dir>0?c0:c1,Lf=tease?near+dir*lo:(dir>0?c0+f:c1-f),Lp=tease?near-dir*cw*.72:Lf;
  const R0=wheel.rot,D=calm?Math.min(dur,3):fast?2.1:dur,turns=Math.max(2,Math.round(D*(fast?1.6:1.15))),to=L=>{const d=(((-L-R0)*dir)%360+360)%360;return R0+dir*(d+turns*360)};
  const R1=to(Lp);let Rf=R1+(Lp-Lf);const wind=fast||calm?0:.32,P=fast?2.6:3.3;let t=0,ph=0,rb=new Sp(R1,70,9),lastT=0;
  wheel.win=-1;wheel.face.t=0;wheel.fz.t=0;mood('dizzy');on.start?.();
  add(dt=>{t+=dt;const r0=wheel.rot;
    if(ph===0){
      if(t<wind){const e=t/wind;wheel.rot=R0-dir*14*Math.sin(e*PI/2);wheel.flap*=.9;return true}
      const x=clamp((t-wind)/D,0,1),S=R0-(wind?dir*14:0);wheel.rot=S+(R1-S)*(1-Math.pow(1-x,P));
      const v=Math.abs(wheel.rot-r0)/dt;pegs(r0,wheel.rot,dt);
      if(!fast&&!calm&&x>.35&&v<150&&!wheel.tense){wheel.tense=true;mood('tense');focus('wheel');on.tense?.(true)}
      if(wheel.tense&&t-lastT>mix(.34,.8,x)){lastT=t;on.beat?.()}
      if(x>=1){ph=1;t=0;if(!tease){finish();return false}rb.set(R1);rb.t=Rf}
      return true}
    if(t<.42){wheel.rot=R1+Math.sin(t*46)*.12;const p=wheel.cw*.72*D2R*2.195;wheel.flap=dir*Math.asin(clamp(p/.7+Math.sin(t*46)*.004,0,.9));return true}
    rb.step(dt);wheel.rot=rb.v;flapFree(dt);
    if(t>1.5){wheel.rot=Rf;finish();return false}return true;
  });
  function finish(){wheel.rot=((wheel.rot%360)+360)%360;wheel.tense=false;add(dt=>flapFree(dt)>.004||(wheel.flap=0,false));on.tense?.(false);setTimeout(()=>done(idxAt(wheel.rot)),fast?160:calm?60:420)}
})}
function popWheel(i){const mid=(wheel.cum[i]+wheel.cum[i+1])/2;wheel.face.t=((-mid-wheel.rot)%360+540)%360-180;wheel.win=i;wheel.pop.set(0);wheel.pop.t=1;wheel.fz.t=9;wake()}

/* ---------- 뽑기판: 스티커를 실제로 말아 뜯는다 ---------- */
const board={tiles:[],m:[],P:1.1,h:.47,act:new Map(),hov:-1,drop:new Sp(0,42,12),lift:new Sp(0,120,11)};
const DIR=[-Math.SQRT1_2,Math.SQRT1_2],LEN=()=>2*board.h*(Math.abs(DIR[0])+Math.abs(DIR[1]));
const C0=.17,R_=.075;
function xy(i){const b=board,n=b.tiles.length,r=Math.floor(i/b.c),inRow=r===b.r-1?n-(b.r-1)*b.c:b.c;return[(i%b.c-(inRow-1)/2)*b.P,((b.r-1)/2-r)*b.P]}
function sheet(seg){const h=board.h,rad=.17,N=seg+1,p=new Float32Array(N*N*3),uv=new Float32Array(N*N*2),ix=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const e=t=>{t=t*2-1;return Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.35))};const y=e(j/seg)*h,q=Math.abs(y)-(h-rad),w=q>0?h-rad+Math.sqrt(Math.max(0,rad*rad-q*q)):h,x=(i/seg*2-1)*w,k=j*N+i;p[k*3]=x;p[k*3+1]=y;uv[k*2]=x/h/2+.5;uv[k*2+1]=y/h/2+.5}
  for(let j=0;j<seg;j++)for(let i=0;i<seg;i++){const a=j*N+i;ix.push(a,a+1,a+N,a+1,a+N+1,a+N)}
  return{p,uv,ix}}
function curl(m,dx,dy,c,r){const b=m.userData.b,p=m.geometry.attributes.position.array,s0=-(Math.abs(dx)+Math.abs(dy))*board.h;
  for(let i=0;i<b.length;i+=3){const x=b[i],y=b[i+1],s=x*dx+y*dy-s0,q=c-s;let k=0,z=0;if(q>0){const a=q/r;if(a<PI){k=c-r*Math.sin(a)-s;z=r*(1-Math.cos(a))}else{k=c+q-PI*r-s;z=2*r}}p[i]=x+dx*k;p[i+1]=y+dy*k;p[i+2]=z}
  m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals()}
function buildBoard(tiles,box){
  const b=board;wipe(b.g);const g=b.body=new T.Group();b.g.add(g);b.drop.set(0);b.lift.set(0);b.card=null;b.act.clear();b.tiles=tiles;b.m=[];b.hov=-1;b.win=-1;b.atlas?.dispose();b.cm?.forEach(m=>m.dispose());
  const n=tiles.length;if(!n)return;
  let best=0;b.c=1;for(let c=1;c<=n;c++){const r=Math.ceil(n/c),s=Math.min(box.w/(c*b.P+.5),box.h/(r*b.P+1.05));if(s>best+.01){best=s;b.c=c}}b.r=Math.ceil(n/b.c);
  b.bw=b.c*b.P+.34;b.bh=b.r*b.P+.34;
  const slab=ext(rr(b.bw+.12,b.bh+.12,.42),.24,.1,mat(theme.rim),{bs:10,cs:16});slab.position.z=-.36;g.add(slab);
  const pr=clamp(b.bh*.1,.42,.95),pk=b.pk=puck(pr);pk.position.set(0,b.bh/2+pr*.62,-.42-pr*.1);b.pr=pr;b.pt=b.p0=pk.position.clone();b.g.add(pk);
  const cols=Math.ceil(Math.sqrt(n)),px=Math.min(300,Math.floor(4096/cols)),rows=Math.ceil(n/cols),c=document.createElement('canvas');c.width=cols*px;c.height=rows*px;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
  tiles.forEach((t,i)=>{const cx=i%cols*px,cy=Math.floor(i/cols)*px,[u]=xy(i),co=theme.cov[(Math.floor(i/b.c)+i%b.c)%2];x.fillStyle=co;x.fillRect(cx,cy,px,px);x.fillStyle=tcol(co);x.font=px*(i>98?.36:.44)+'px '+DF;x.fillText(i+1,cx+px*.47,cy+px*.49)});
  b.atlas=new T.CanvasTexture(c);b.atlas.colorSpace=T.SRGBColorSpace;b.atlas.anisotropy=8;b.atlas.flipY=false;
  b.cm=[new T.MeshPhysicalMaterial({map:b.atlas,roughness:.4,clearcoat:.8,clearcoatRoughness:.2,envMapIntensity:.95}),new T.MeshPhysicalMaterial({color:'#fffaf0',roughness:.8,side:T.BackSide,envMapIntensity:1})];
  const S=sheet(n>120?16:22),well=new T.ShapeGeometry(rr(b.h*2,b.h*2,.17),8);
  tiles.forEach((t,i)=>{const[X,Y]=xy(i),o=new T.Group();o.position.set(X,Y,-.015);g.add(o);const m={o,z:new Sp(0,320,17)};b.m.push(m);
    const w=new T.Mesh(well.clone(),mat(theme.well,{roughness:.8,clearcoat:.1}));w.receiveShadow=true;o.add(w);m.well=w;
    if(t.o){prize(i);return}
    const ge=new T.BufferGeometry(),uv=new Float32Array(S.uv.length),a=i%cols,r=Math.floor(i/cols);for(let k=0;k<uv.length;k+=2){uv[k]=(a+mix(.02,.98,S.uv[k]))/cols;uv[k+1]=(r+1-mix(.02,.98,S.uv[k+1]))/rows}
    ge.setAttribute('position',new T.BufferAttribute(S.p.slice(),3));ge.setAttribute('uv',new T.BufferAttribute(uv,2));ge.setIndex(S.ix);ge.addGroup(0,S.ix.length,0);ge.addGroup(0,S.ix.length,1);
    const s=new T.Mesh(ge,b.cm);s.castShadow=true;s.receiveShadow=true;s.frustumCulled=false;s.userData.b=S.p;s.position.z=.03;o.add(s);m.s=s;curl(s,DIR[0],DIR[1],C0,R_)});
}
function prize(i){const b=board,t=b.tiles[i],m=b.m[i];if(m.p)return;const bust=t.bust,c=bust?theme.well:t.col;m.well.material=t.s?gold():mat(c,bust?{roughness:.8,clearcoat:.1}:{});
  m.p=label(t.n,b.h*1.72,b.h*1.72,.34,t.s?'#3a2000':bust?mixc(theme.well,tcol(theme.well),.66):tcol(c));m.p.position.z=.012;m.p.renderOrder=1;m.o.add(m.p)}
const mixc=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
/* 결과: 판은 아래로 빠지고 뽑은 칸만 카드로 남는다 */
function popBoard(i){const b=board;b.win=i;b.drop.t=-(b.bh+H/110+2);b.ps=1;if(i<0){b.pt=b.p0;return wake()}
  const m=b.m[i],[x,y]=xy(i);b.g.attach(m.o);m.o.scale.setScalar(1);const c=b.card=ext(rr(b.h*2+.26,b.h*2+.26,.27),.1,.06,mat(theme.rim),{bs:8,cs:12});c.position.z=-.17;m.o.add(c);b.lift.set(-.6);b.lift.t=1;b.lift.u=9;b.pt=new T.Vector3(x,y+b.h+.13+.1,.1);b.ps=.42/b.pr;wake()}
function unpop(){const b=board;b.drop.t=0;b.lift.t=0;b.pt=b.p0;b.ps=1}
function poseBoard(dt){const b=board;if(!b.body)return false;let l=false;for(const q of[b.drop,b.lift])if(q.step(dt)>.003)l=true;if(b.drop.t===0&&b.drop.v>0)b.drop.v*=.4;b.body.position.y=b.drop.v;
  if(b.card){const o=b.card.parent,i=b.win;if(b.drop.t===0&&b.drop.v>-.06&&Math.abs(b.lift.v)<.03){o.remove(b.card);b.card.geometry.dispose();b.card=null;const[x,y]=xy(i);b.body.add(o);o.position.set(x,y,-.015);o.rotation.set(0,0,0);b.win=-1}else{o.position.z=-.015+b.lift.v*.9;o.rotation.z=b.lift.v*-.05;o.rotation.y=b.lift.u*.05;l=true}}
  const t=1-Math.exp(-dt*9),p=b.pk.position,y=b.pt.y+(face.mood==='star'||face.mood==='joy'?.12:0);p.x+=(b.pt.x-p.x)*t;p.y+=(y-p.y)*t;p.z+=(b.pt.z-p.z)*t;const sc=b.pk.scale.x;b.pk.scale.setScalar(sc+((b.ps||1)-sc)*t);if(Math.abs(y-p.y)+Math.abs(b.pt.x-p.x)>.004)l=true;return l&&!(b.card&&b.drop.t<0&&b.drop.step(0)<.003&&Math.abs(b.lift.u)<.01&&Math.abs(y-p.y)<.004)}
function peelStep(i,dt){const p=board.act.get(i),m=board.m[i];if(!p||!m?.s)return false;p.t+=dt;const len=LEN(),full=len+PI*.17;
  if(p.k==='auto'){const D=p.fast?.5:calm?.35:1.75,x=clamp(p.t/D,0,1);let e;
    if(p.fast||calm)e=x*x;else if(x<.42)e=.38*(1-Math.pow(1-x/.42,2.4));else if(x<.72){e=.38+Math.sin((x-.42)*60)*.012;}else{const q=(x-.72)/.28;e=.38+.62*q*q}
    p.c=mix(C0,full,e);if(!p.fast&&!calm&&p.t-(p.b||0)>.11&&x>.05){p.b=p.t;on.crackle?.(x<.72?.3:1)}
    if(x>=1)fly(i)}
  else if(p.k==='drag'){p.c+=(p.g-p.c)*(1-Math.exp(-dt*26));if(p.c>full*.97)fly(i)}
  else if(p.k==='rest'){p.sp.t=board.hov===i?.34:C0;const r=p.sp.step(dt);p.c=p.sp.v;if(r<.002&&board.hov!==i){curl(m.s,p.d[0],p.d[1],C0,R_);board.act.delete(i);return false}if(r<.002){curl(m.s,p.d[0],p.d[1],p.c,R_);return false}}
  else if(p.k==='fly'){p.v[1]-=16*dt;p.v[2]-=3*dt;m.s.position.x+=p.v[0]*dt;m.s.position.y+=p.v[1]*dt;m.s.position.z+=p.v[2]*dt;m.s.rotation.x+=p.w[0]*dt;m.s.rotation.y+=p.w[1]*dt;m.s.rotation.z+=p.w[2]*dt;
    if(p.t>1.5){m.o.remove(m.s);m.s.geometry.dispose();m.s=null;board.act.delete(i);return false}return true}
  curl(m.s,p.d[0],p.d[1],p.c,mix(R_,.17,clamp((p.c-C0)/len,0,1)));return true}
function fly(i){const p=board.act.get(i),m=board.m[i];if(p.k==='fly')return;p.k='fly';p.t=0;const s=calm?.4:1;p.v=[p.d[0]*2.4*s,3.6+Math.random()*1.4,3.2*s];p.w=[(Math.random()-.5)*7*s,(Math.random()-.5)*7*s,(Math.random()-.5)*5*s];m.s.castShadow=false;on.rip?.();p.done?.(i)}
function runPeels(){add(dt=>{let live=false;for(const i of[...board.act.keys()])if(peelStep(i,dt))live=true;return live},'peel')}
function peel(i,{fast=false}={}){return new Promise(done=>{prize(i);const o=board.act.get(i);board.act.set(i,{k:'auto',t:0,c:C0,d:o?.d||DIR,fast,done:j=>setTimeout(()=>done(j),fast?120:calm?80:360)});if(!fast&&!calm)focus('board',i);mood('tense');lookAt(i);on.tense?.(!fast);runPeels()})}
function lookAt(i){const[x,y]=xy(i),b=board;face.tx=clamp(x/(b.bw/2),-1,1);face.ty=-clamp((b.bh/2-y)/2.4,.35,1);wake()}
/* 칸 사이를 뛰어다니다 i에 선다 */
function hop(i,closed){return new Promise(done=>{let d=.055,t=0,prev=-1,el=0;const hit=j=>{if(prev>=0)board.m[prev].z.t=0;board.m[j].z.t=.42;prev=j;lookAt(j);on.hop?.(clamp(el/2.6,0,1))};mood('idle');
  add(dt=>{let live=false;board.m.forEach(m=>{if(m.z.step(dt)>.003)live=true;m.o.position.z=-.015+m.z.v;m.o.scale.setScalar(1+m.z.v*.22)});t-=dt;el+=dt;
    if(t<=0&&prev!==i){if(el>2.5||closed.length===1){hit(i);t=.5}else{let j;do j=closed[Math.random()*closed.length|0];while(closed.length>1&&(j===prev||(closed.length>2&&j===i&&el>2)));hit(j);t=d;d*=1.13}}
    else if(t<=0&&done){board.m[i].z.t=0;const f=done;done=null;f(i)}
    return live||!!done},'hop')})}
function dealIn(){if(calm)return;let t=0;add(dt=>{t+=dt;board.m.forEach((m,i)=>{const[x,y]=xy(i),k=clamp((t-(x+board.bw/2)*.045-(board.bh/2-y)*.045)/.4,0,1);m.o.scale.setScalar(Math.max(.001,k<1?1-Math.pow(1-k,3)*Math.cos(k*7):1))});return t<1.6},'deal')}

/* ---------- 카메라 ---------- */
function frameHome(){const h=home;if(mode==='wheel'){const s=Math.min(h.w/4.95,h.h/5.62);return{x:h.x+h.w/2,y:h.y+h.h/2+.36*s,s}}
  const b=board,pr=b.pk?b.bh*.05+.35:0,s=Math.min(h.w/((b.bw||4)+.2),h.h/((b.bh||4)+.35+pr*1.6),170);return{x:h.x+h.w/2,y:h.y+h.h/2+pr*.7*s,s}}
function go(v,k=60){for(const n of['x','y','s']){V[n].t=v[n];V[n].k=k;V[n].d=2*Math.sqrt(k)*.92}wake()}
function focus(w,i){const f=frameHome(),h=home;if(calm&&w!=='home')w=w==='res'?'res':'home';
  if(w==='home')go(f,70);
  else if(w==='wheel'){const s=f.s*1.75;go({x:f.x,y:h.y+h.h*.42+1.95*s,s},9)}
  else if(w==='board'){const[x,y]=xy(i),s=Math.max(f.s*1.35,Math.min(f.s*2.6,h.h*.4));go({x:mix(f.x,h.x+h.w/2-x*s,.85),y:mix(f.y,h.y+h.h/2+y*s,.85),s},14)}
  else if(w==='res'){if(mode==='wheel'){const s=clamp(Math.min(W/4.4,H/3.5),90,420);go({x:W/2,y:H*.955+1.25*s,s},58)}
    else if(i>=0){const[x,y]=xy(i),s=clamp(H*.27,110,360);go({x:W/2-x*s,y:H*.65+1.03*s+y*s,s},58)}else{const s=clamp(H*.23/board.pr,90,700);go({x:W/2,y:H*.89+board.p0.y*s,s},58)}}}
function view(){cam.aspect=W/H;const d=H/(2*Math.tan(14*D2R)*V.s.v);cam.position.set(0,0,d);cam.near=Math.max(.1,d-12);cam.far=d+30;cam.setViewOffset(W,H,W/2-V.x.v,H/2-V.y.v,W,H);cam.updateProjectionMatrix();root.rotation.set(V.rx.v,V.ry.v,0);on.view?.(V.x.v,V.y.v,V.s.v,mode==='wheel'?6.6:(board.bw||6)*1.24)}
function at(px,py){const r=cv.getBoundingClientRect();return[(px-r.left-V.x.v)/V.s.v,-(py-r.top-V.y.v)/V.s.v]}

/* ---------- 꽃가루 ---------- */
const conf={p:[],init(){this.sc=new T.Scene();this.sc.environment=env;const l=new T.DirectionalLight('#fff',1.6);l.position.set(-1,2,3);this.sc.add(l);this.cam=new T.OrthographicCamera(0,1,1,0,-2000,2000);
    this.m=new T.InstancedMesh(new T.PlaneGeometry(1,1.7),new T.MeshPhysicalMaterial({side:T.DoubleSide,roughness:.35,metalness:.15,clearcoat:1}),260);this.m.frustumCulled=false;this.m.count=0;this.sc.add(this.m)},
  boom(n,cols){if(calm)return;const u=Math.max(.6,H/900);for(let i=0;i<n&&this.p.length<260;i++){const s=i%2?1:-1,a=.2+Math.random()*.62,v=(1150+Math.random()*1000)*u;this.p.push({x:s<0?-10:W+10,y:H*.18,z:Math.random()*300,vx:-s*Math.sin(a)*v,vy:Math.cos(a)*v,r:[Math.random()*6,Math.random()*6,Math.random()*6],w:[(Math.random()-.5)*15,(Math.random()-.5)*15,(Math.random()-.5)*6],s:(9+Math.random()*9)*u,ph:Math.random()*6,c:new T.Color(cols[Math.random()*cols.length|0]),t:0})}
    const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),S=new T.Vector3();
    add(dt=>{this.p=this.p.filter(p=>p.y>-40);this.p.forEach((p,i)=>{p.t+=dt;const dr=Math.exp(-dt*1.9);p.vx*=dr;p.vy=p.vy*dr-900*u*dt;p.x+=(p.vx+Math.sin(p.t*3+p.ph)*70)*dt;p.y+=p.vy*dt;for(let k=0;k<3;k++)p.r[k]+=p.w[k]*dt;M.compose(P.set(p.x,p.y,p.z),Q.setFromEuler(E.set(...p.r)),S.set(p.s,p.s,p.s));this.m.setMatrixAt(i,M);this.m.setColorAt(i,p.c)});this.m.count=this.p.length;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true;return this.p.length>0},'conf')}};

/* ---------- 루프: 움직일 때만 그린다 ---------- */
function add(f,id){if(id)for(const j of jobs)if(j.id===id)jobs.delete(j);jobs.add({f,id});wake()}
function wake(){hot=3;if(!raf&&rn)raf=requestAnimationFrame(tick)}
function tick(now){raf=0;const dt=last?clamp((now-last)/1000,.001,.4):.016;last=now;let live=false;
  for(const j of[...jobs]){if(j.f(dt))live=true;else jobs.delete(j)}
  if(calm)for(const n of['x','y','s'])V[n].set(V[n].t);
  for(const n of['x','y','s','rx','ry'])if(V[n].step(dt)>(n==='rx'||n==='ry'?.0008:.12))live=true;
  if(face.g&&face.step(dt))live=true;
  if(mode==='wheel'){for(const s of[wheel.pop,wheel.hub,wheel.fz,wheel.face])if(s.step(dt)>.002)live=true;poseWheel()}
  else if(poseBoard(dt))live=true;
  view();rn.clear();rn.render(scene,cam);if(conf.m.count){conf.cam.right=W;conf.cam.top=H;conf.cam.updateProjectionMatrix();rn.clearDepth();rn.render(conf.sc,conf.cam)}
  if(live)hot=3;if(hot-->0)raf=requestAnimationFrame(tick);else last=0}

/* ---------- 손: 판 튕기기, 스티커 뜯기 ---------- */
function bind(){let dr=null;
  const ang=(x,y)=>Math.atan2(y,x)/D2R,cell=(x,y)=>board.m.findIndex((m,i)=>{const[a,b]=xy(i);return m.s&&!board.tiles[i].o&&Math.abs(x-a)<board.h&&Math.abs(y-b)<board.h});
  cv.addEventListener('pointerdown',e=>{if(e.button||!on.can?.())return;const[x,y]=at(e.clientX,e.clientY);
    if(mode==='wheel'){const r=Math.hypot(x,y);if(r<.6){wheel.hub.t=.86;dr={k:'hub'};wake()}else if(r<2.4&&wheel.items.length)dr={k:'wheel',a:ang(x,y),s:[[performance.now(),wheel.rot]]}}
    else{const i=cell(x,y);if(i>=0){prize(i);const o=board.act.get(i);board.act.set(i,{k:'drag',t:0,c:o?.c||C0,g:o?.c||C0,d:DIR,x,y});dr={k:'tile',i,x,y,mv:0};lookAt(i);runPeels()}}
    if(dr){cv.setPointerCapture(e.pointerId);e.preventDefault()}});
  cv.addEventListener('pointermove',e=>{const[x,y]=at(e.clientX,e.clientY);
    if(!dr){if(e.pointerType==='touch'||!on.can?.())return;
      if(!calm){V.ry.t=clamp(((e.clientX-home.x)/home.w-.5)*.22,-.16,.16);V.rx.t=clamp(((e.clientY-home.y)/home.h-.5)*.16,-.12,.12)}
      if(face.mood==='idle'){face.tx=clamp(x/2.2,-1,1);face.ty=clamp((y-(mode==='board'?board.bh/2:0))/2.2,-1,1)}
      if(mode==='board'){const i=cell(x,y);if(i!==board.hov){const o=board.hov;board.hov=i;for(const j of[o,i])if(j>=0&&board.m[j]?.s){const p=board.act.get(j);if(!p||p.k==='rest')board.act.set(j,{k:'rest',t:0,d:DIR,c:C0,sp:p?.sp||new Sp(C0,220,13)})}runPeels()}cv.style.cursor=i>=0?'grab':''}
      else{const r=Math.hypot(x,y);cv.style.cursor=r<.6?'pointer':r<2.4?'grab':''}
      wake();return}
    if(dr.k==='wheel'){const a=ang(x,y);let d=dr.a-a;d=((d+540)%360)-180;dr.a=a;const r0=wheel.rot;wheel.rot+=d;pegs(r0,wheel.rot,.016);const n=performance.now();dr.s.push([n,wheel.rot]);while(dr.s.length>2&&n-dr.s[0][0]>90)dr.s.shift();wake()}
    else if(dr.k==='tile'){const p=board.act.get(dr.i);if(!p||p.k!=='drag')return;const vx=x-dr.x,vy=y-dr.y,l=Math.hypot(vx,vy);dr.mv=Math.max(dr.mv,l);
      if(l>.12){const k=clamp((l-.12)*2,0,.75);let a=mix(DIR[0],vx/l,k),b=mix(DIR[1],vy/l,k);a=Math.min(a,-.12);b=Math.max(b,.12);const q=Math.hypot(a,b);p.d=[a/q,b/q]}
      p.g=clamp(C0+Math.max(0,vx*p.d[0]+vy*p.d[1])*.62,C0,9);if(Math.abs(p.g-(dr.c||0))>.09){dr.c=p.g;on.crackle?.(.5)}runPeels()}});
  const up=()=>{if(!dr)return;const d=dr;dr=null;
    if(d.k==='hub'){wheel.hub.t=1;wake();on.hub?.()}
    else if(d.k==='wheel'){const a=d.s[0],b=d.s[d.s.length-1],v=(b[1]-a[1])/Math.max(16,b[0]-a[0]);if(Math.abs(v)>.22&&performance.now()-b[0]<120)on.flick?.(v);else{add(dt=>flapFree(dt)>.004||(wheel.flap=0,false));on.rest?.(wheel.rot)}}
    else{const p=board.act.get(d.i);if(!p||p.k==='fly'){on.pick?.(d.i,'done');return}
      if(d.mv<.08){on.pick?.(d.i,'tap');return}
      if(p.c>LEN()*.3){on.pick?.(d.i,'pull')}else{board.act.set(d.i,{k:'rest',t:0,d:p.d,c:p.c,sp:Object.assign(new Sp(p.c,150,11))});runPeels()}}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('pointerleave',()=>{if(dr)return;V.rx.t=V.ry.t=0;if(face.mood==='idle')face.tx=face.ty=0;if(board.hov>=0){board.hov=-1;runPeels()}wake()});
}
/* 손으로 절반 넘게 당긴 스티커를 마저 뜯는다 */
function pull(i){return new Promise(done=>{const p=board.act.get(i);if(!p||p.k==='fly'){setTimeout(()=>done(i),260);return}const c=p.c,full=LEN()+PI*.17;let t=0;p.k='x';add(dt=>{t+=dt;p.c=mix(c,full,clamp(t/.2,0,1)**2);curl(board.m[i].s,p.d[0],p.d[1],p.c,.17);if(t>=.2){p.done=()=>setTimeout(()=>done(i),300);fly(i);runPeels();return false}return true})})}

return{init,tcol,lum,
  ok:()=>!!rn,
  theme(t){theme=t;if(!rn)return;for(const m of mats.values())m.dispose();mats.clear();if(!face.g){face.make();blink()}face.ink=tcol(t.hub);face.key='';shadow.material.color.set(t.sh)},
  calm(v){calm=v;if(v){V.rx.t=V.ry.t=0}wake()},
  key(v){if(rn)shadow.visible=!v},
  size(w,h,box,snap){W=w;H=h;home=box;if(!rn)return;rn.setPixelRatio(Math.min(devicePixelRatio||1,2));rn.setSize(w,h,false);if(snap){const f=frameHome();for(const n of['x','y','s'])V[n].set(f[n])}wake()},
  show(m,data,rot){mode=m;if(!rn)return;for(const o of[wheel,board]){if(!o.g){o.g=new T.Group();root.add(o.g)}o.g.visible=false}
    const g=m==='wheel'?wheel:board;g.g.visible=true;if(m==='wheel'){wheel.win=-1;buildWheel(data,rot)}else buildBoard(data,home);const e=m==='wheel'?4.2:Math.max(board.bw||6,board.bh||6)*.6+1.5,k=key.shadow.camera;k.left=k.bottom=-e;k.right=k.top=e;k.updateProjectionMatrix();key.shadow.normalBias=e*.004;wake()},
  focus,frameHome,spin,peel,pull,hop,dealIn,mood,wake,
  pop(i){if(!rn)return;if(mode==='wheel')popWheel(i);else popBoard(i)},
  home(){wheel.fz.t=0;wheel.face.t=0;wheel.pop.t=0;if(board.body)unpop();mood('idle');focus('home');wake()},
  boom:(n,c)=>rn&&conf.boom(n,c),
  rot:()=>wheel.rot,setRot(r){wheel.rot=r;wake()},idxAt,
  winPx(i){const f=V;if(mode==='wheel')return[f.x.v,f.y.v-1.5*f.s.v];const[x,y]=i>=0&&board.tiles.length?xy(i):[0,0];return[f.x.v+x*f.s.v,f.y.v-y*f.s.v]},
  _t:{wheel,board,jobs,V,face}};
})();
