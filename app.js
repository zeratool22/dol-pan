/* 앱: 데이터, 추첨, 편집, 진행. 그리기는 scene.js가 맡는다. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],S=window.Scene;
const stage=$('#stage'),KEY='panpan.v3';
const TH={
  blue:{n:'블루룸',bg:'#2340f5',bg2:'#3557ff',on:'#ffffff',rim:'#fff3e2',back:'#0f1f8f',hub:'#ffd02e',ptr:'#ff4b33',sh:'#050b4a',well:'#ded2c4',cov:['#ff4b33','#ffd02e'],seg:['#ff4b33','#fff3e2','#ff9fcb','#ffd02e','#74d3ff','#0f1f8f']},
  tomato:{n:'토마토',bg:'#f5402a',bg2:'#ff5a3f',on:'#ffffff',rim:'#fff1df',back:'#7a0c1e',hub:'#ffb3d1',ptr:'#2340f5',sh:'#5a0410',well:'#e2d3c0',cov:['#ffb3d1','#fff1df'],seg:['#fff1df','#7a0c1e','#ffb3d1','#ffc930','#2340f5','#ff8b66']},
  milk:{n:'딸기우유',bg:'#ff9cc4',bg2:'#ffb3d2',on:'#5c0628',rim:'#ffffff',back:'#a30f45',hub:'#fff0a8',ptr:'#e3213f',sh:'#7a1040',well:'#f0dfe4',cov:['#e3213f','#fff5f0'],seg:['#e3213f','#fff5f0','#ff6da4','#ffe07a','#7a1040','#8fd6ff']},
  lemon:{n:'레몬',bg:'#ffd21f',bg2:'#ffdf55',on:'#1a1712',rim:'#1f1c18',back:'#000000',hub:'#ffffff',ptr:'#ff3f2b',sh:'#6b4a00',well:'#3a3630',cov:['#ffffff','#ff9cc4'],seg:['#ff3f2b','#fffaf0','#1f1c18','#ff9cc4','#2f55ff','#ff8f1f']},
  night:{n:'심야',bg:'#15161c',bg2:'#1f2129',on:'#f4f3ef',rim:'#c9ccd6',back:'#2a2d38',hub:'#f4f3ef',ptr:'#ff4631',sh:'#000000',well:'#8d919e',cov:['#f4f3ef','#ff4631'],seg:['#ff4631','#f4f3ef','#4f63ff','#ffb1cd','#30343f','#a9b0c4']}
};
const PRE=[
  {m:'wheel',t:'오늘의 벌칙',l:['애교 3종 세트','노래 한 소절','사투리로 1분','팔굽혀펴기 10회','성대모사 하나','★통과!','닉네임 5명 부르기','랜덤 댄스 15초']},
  {m:'board',t:'구독 감사 뽑기판',l:['★치킨 기프티콘*1','커피 쿠폰*3','편의점 5천원*2','신청곡 1회*4','꽝*20']},
  {m:'wheel',t:'후원 룰렛',l:['꽝*50','신청곡 1회*20','사투리 5분*15','다음 판 무기 지정*10','커피 쿠폰*4','★치킨 기프티콘*1']},
  {m:'wheel',t:'오늘 뭐 먹지?',l:['김치찌개','돈까스','마라탕','국밥','초밥','햄버거','쌀국수','떡볶이']},
  {m:'wheel',t:'할까, 말까',l:['한다','안 한다']},
  {m:'board',t:'미션 뽑기판',l:['노래 부르기*3','팬아트 소개*3','애교 한 번*3','★자유 이용권*1','꽝*6']}
];
const IC={x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.4l2.900 6.200 6.700.8-5 4.600 1.300 6.700L12 17.300l-5.900 3.400 1.300-6.700-5-4.600 6.700-.8z"/></svg>',grip:'<svg viewBox="0 0 12 20" fill="currentColor"><circle cx="3" cy="4" r="1.700"/><circle cx="9" cy="4" r="1.700"/><circle cx="3" cy="10" r="1.700"/><circle cx="9" cy="10" r="1.700"/><circle cx="3" cy="16" r="1.700"/><circle cx="9" cy="16" r="1.700"/></svg>',wheel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/></svg>',board:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2.500"/><rect x="13" y="3" width="8" height="8" rx="2.500"/><rect x="3" y="13" width="8" height="8" rx="2.500"/><rect x="13" y="13" width="8" height="8" rx="2.500"/></svg>',copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'};

const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),isHex=c=>/^#[0-9a-f]{6}$/i.test(c);
const rnd=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bust=n=>/꽝/.test(n),wait=ms=>new Promise(r=>setTimeout(r,ms));
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const TC=S.tcol;
function parse(s){s=s.trim();if(!s)return null;let st=false;if(/^[★☆]/.test(s)){st=true;s=s.slice(1).trim()}let w=1;const m=s.match(/^(.+?)\s*(?:[*xX×]\s*(\d+(?:\.\d+)?)|\s(\d+(?:\.\d+)?)%)$/);if(m){s=m[1].trim();w=clamp(+(m[2]||m[3]),.01,9999)}return s?{id:uid(),n:s.slice(0,40),w,s:st,c:null}:null}
const mk=p=>({id:uid(),m:p.m,t:p.t,items:p.l.map(parse),tiles:null,rot:0});

let st,busy=false,resOpen=false,undo=[],openRow=null,times=1,who='',calm=false,autoT=0,after=null;
const B=()=>st.boards.find(b=>b.id===st.cur)||st.boards[0];
const th=()=>TH[st.set.th];
const act=b=>b.items.filter(x=>x.n.trim()&&x.w>0);
const cnt=x=>Math.max(1,Math.round(x.w));
const far=(a,b)=>[1,3,5].reduce((s,i)=>s+Math.abs(parseInt(a.substr(i,2),16)-parseInt(b.substr(i,2),16)),0)>110;
const col=x=>{const it=act(B()),i=Math.max(0,it.indexOf(x)),s=B().m==='board'?th().seg.filter(c=>far(c,th().rim)):th().seg;if(x.c)return x.c;let c=s[i%s.length];if(i&&i===it.length-1&&c===s[0])c=s[2];return c};
const show=x=>({n:x.n.trim(),w:x.w,s:x.s,col:col(x),bust:bust(x.n),id:x.id});
const pctF=v=>v>=99.95?'100%':v>=10?v.toFixed(1).replace(/\.0$/,'')+'%':v>=1?v.toFixed(1)+'%':v.toFixed(2)+'%';

function fresh(){const s={v:3,boards:PRE.slice(0,3).map(mk),set:{th:'blue',fx:'auto',dur:8,edge:true,rm:false,auto:0,vol:70,snd:true,bg:'',tt:true},queue:[],log:[]};s.cur=s.boards[0].id;
  try{const o=JSON.parse(localStorage.getItem('panpan-studio.v1'));if(o&&o.v===1){for(const m of['wheel','board']){const its=(o[m]?.items||[]).filter(x=>x.n).map(x=>({id:uid(),n:String(x.n).slice(0,40),w:+x.w||1,s:!!x.s,c:null})),t=o.title?.[m];const d=PRE.find(p=>p.m===m);
    if(its.length&&its.map(x=>x.n).join()!==d.l.map(l=>parse(l).n).join())s.boards.unshift({id:uid(),m,t:t||'내 판',items:its,tiles:null,rot:0})}s.cur=s.boards[0].id}}catch(e){}
  return s}
const ok=d=>d&&d.v===3&&Array.isArray(d.boards)&&d.boards.length&&d.set;
let sv;const save=()=>{clearTimeout(sv);sv=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}},200)};

/* ---------- 소리 ---------- */
let ac,mg,nb;
function au(){if(!st.set.snd)return null;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();mg=ac.createGain();mg.connect(c);c.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state==='suspended')ac.resume();mg.gain.value=st.set.vol/80;return ac}catch(e){return null}}
function tone(f,t,d,v,ty,f2,at){const a=au();if(!a)return;const s=a.currentTime+t,o=a.createOscillator(),g=a.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+(at||.006));g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(mg);o.start(s);o.stop(s+d+.03)}
function hiss(t,d,f,v,q,f2){const a=au();if(!a)return;const s=a.currentTime+t,n=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();n.buffer=nb;b.type='bandpass';b.Q.value=q||1;b.frequency.setValueAtTime(f,s);if(f2)b.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);n.connect(b);b.connect(g);g.connect(mg);n.start(s,Math.random()*.5,d+.02)}
let lt=0;const chord=(a,t,d,v)=>a.forEach((f,i)=>{tone(f,t+i*.012,d,v);tone(f*2,t,d*.5,v*.25,'triangle')});
const fx={
  tick(v){const n=performance.now();if(n-lt<24)return;lt=n;tone(760+v*520,0,.045,.26,'triangle',420);hiss(0,.02,3800,.5,1.5)},
  start(){hiss(0,.5,300,.7,.7,1800);tone(130,0,.42,.35,'sine',360,.05)},
  beat(){tone(78,0,.17,.9,'sine',46);tone(74,.15,.15,.5,'sine',44)},
  hop(p){tone(420*Math.pow(2,p*1.1),0,.09,.24,'triangle',620*Math.pow(2,p*1.1))},
  crackle(k){hiss(0,.035+Math.random()*.03,1700+Math.random()*2400,.35*k+.1,2.5)},
  rip(){hiss(0,.24,1300,1.3,.8,5200);tone(240,.02,.12,.2,'triangle',700)},
  win(){chord([523,659,784],0,.22,.17);chord([698,880,1047],.13,.22,.17);chord([784,988,1175,1568],.27,.95,.17)},
  jack(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,i*.055,.2,.22,'triangle'));chord([523,784,1047,1319],.36,.3,.18);chord([587,880,1175,1480],.58,.3,.18);chord([659,988,1319,1661,1976],.8,1.7,.18);for(let i=0;i<20;i++)tone(2100+Math.random()*2600,.8+i*.06,.2,.05);tone(65,.8,.7,.8,'sine',40)},
  bust(){[[392,370],[370,349],[349,330],[311,233]].forEach(([a,b],i)=>tone(a,i*.23,i===3?.95:.21,.16,'sawtooth',b,.02))},
  pip(i){tone(620+i*70,0,.13,.2,'triangle')},
  ui(){tone(900,0,.05,.12,'triangle',1200)}
};

/* ---------- 화면 맞춤 ---------- */
let snapView=true;
function fitTitle(){const t=$('#ttl'),b=B();if(document.activeElement!==t)t.value=b.t;const c=fitTitle.c||(fitTitle.c=document.createElement('canvas').getContext('2d')),mx=innerWidth<861?34:stage.classList.contains('cast')?60:46;c.font=`${mx}px "Bagel Fat One"`;const w=c.measureText(t.value||'제목').width*1.03,r=t.clientWidth-20;t.style.fontSize=Math.max(18,Math.min(mx,mx*r/w))+'px'}
function layout(){const v=$('#view').getBoundingClientRect(),W=v.width,H=v.height;if(!W||!H)return;fitTitle();
  const h=$('.head').getBoundingClientRect(),castN=stage.classList.contains('cast'),bar=$('.bar').getBoundingClientRect(),noT=castN&&!st.set.tt&&!$('#left').textContent&&$('#turn').hidden;
  const y0=noT?24:h.bottom-v.top+8,y1=castN?H-28:Math.min(H-96,bar.height?bar.top-v.top-14:H-96);
  const right=h.right-v.left,box={x:16,y:y0,w:Math.max(80,right-32),h:Math.max(80,y1-y0)};
  S.size(W,H,box,snapView);if(snapView)snapView=false;else if(!busy&&!resOpen)S.focus('home');
}
function discs(x,y,s,k){const d=k*s;$('#disc').style.transform=`translate(${x-1}px,${y-1}px) scale(${d/2})`}

/* ---------- 판 그리기 ---------- */
function ensureTiles(b,force){const it=act(b);if(b.m!=='board')return false;const want={},have={};let n=0;it.forEach(x=>{const c=Math.min(cnt(x),Math.max(0,200-n));n+=c;if(c)want[x.id]=c});(b.tiles||[]).forEach(t=>have[t.i]=(have[t.i]||0)+1);
  const same=b.tiles&&!force&&Object.keys(want).length===Object.keys(have).length&&Object.keys(want).every(k=>want[k]===have[k]);if(same)return false;
  const had=b.tiles?.some(t=>t.o);b.tiles=shuffle(Object.entries(want).flatMap(([i,c])=>Array.from({length:c},()=>({i,o:0}))));return had}
const tileData=b=>{const m={};b.items.forEach(x=>m[x.id]=x);return b.tiles.map(t=>({...show(m[t.i]),o:t.o}))};
/* 표시 글꼴은 글자 묶음별로 내려온다. 캔버스에 쓰기 전에 필요한 글자를 먼저 부른다. */
const seen=new Set();function glyphs(b){const n=[...new Set(b.t+b.items.map(x=>x.n).join('')+'0123456789…')].filter(c=>!seen.has(c));if(!n.length)return;n.forEach(c=>seen.add(c));document.fonts.load('40px "Bagel Fat One"',n.join('')).then(f=>{if(f.length&&!busy&&!resOpen)paint()}).catch(()=>{})}
let dq=0;function draw(){if(dq)return;dq=requestAnimationFrame(()=>{dq=0;paint()})}
function paint(deal){const b=B(),w=b.m==='wheel';glyphs(b);if(!w){if(ensureTiles(b))toast('칸 구성이 바뀌어 판을 새로 섞었어요')}left();layout();
  const n=w?act(b).length:b.tiles.length;$('#gl').setAttribute('aria-label',w?`돌림판, 항목 ${n}개`:`뽑기판, ${n}칸`);
  const e=$('#err');e.hidden=!!n&&S.ok();e.textContent=n?'이 브라우저에서 3D 화면을 열 수 없어요. 추첨은 그대로 할 수 있어요.':'오른쪽에서 항목을 추가해 주세요';
  S.show(b.m,w?act(b).map(show):tileData(b),b.rot||0);if(!busy&&!resOpen)S.focus('home');if(deal&&!w)S.dealIn();$('#go').disabled=!n}
function left(){const b=B(),el=$('#left');if(b.m!=='board'||!b.tiles){el.innerHTML='';return}const c={};b.tiles.forEach(t=>{if(!t.o)c[t.i]=(c[t.i]||0)+1});
  el.innerHTML=act(b).slice().sort((a,z)=>z.s-a.s).slice(0,8).map(x=>`<span class="${c[x.id]?'':'out'}">${esc(x.n)} <b>${c[x.id]||0}</b></span>`).join('')}

/* ---------- 추첨 ---------- */
function pickWheel(it){const tot=it.reduce((s,x)=>s+x.w,0);let r=rnd()*tot;for(let i=0;i<it.length-1;i++){r-=it[i].w;if(r<0)return i}return it.length-1}
const turnName=()=>st.queue[0]?.n||$('#who').value.trim();
function setBusy(v){busy=v;stage.classList.toggle('busy',v)}
const closed=b=>b.tiles.map((t,i)=>t.o?-1:i).filter(i=>i>=0);
async function oneWheel(o){const b=B(),it=act(b),k=pickWheel(it),x=it[k],tot=it.reduce((s,y)=>s+y.w,0),r={...show(x),p:x.w/tot*100};
  if(S.ok()){const got=await S.spin(k,o);if(got!==k)console.error('pointer mismatch',got,k);b.rot=S.rot();if(o.last)S.pop(k)}else await wait(300);r.k=k;return r}
async function oneTile(i,how,o){const b=B(),c=closed(b);const m={};b.items.forEach(x=>m[x.id]=x);
  if(i==null){i=c[Math.floor(rnd()*c.length)];if(S.ok()&&!o.fast)await S.hop(i,c)}
  const t=b.tiles[i],x=m[t.i],r={...show(x),p:c.filter(j=>b.tiles[j].i===t.i).length/c.length*100,no:i+1,k:i};
  if(S.ok()){if(how==='pull'||how==='done')await S.pull(i);else await S.peel(i,o)}t.o=1;left();return r}
async function play(opt={}){
  if(busy)return;if(resOpen){close();return}const b=B(),w=b.m==='wheel',avail=w?(st.set.rm?act(b).length:99):closed(b).length;
  if(!avail){if(!w&&b.tiles?.length)toast('모든 칸을 뜯었어요',{l:'새 판 섞기',f:reshuffle});return}
  au();document.activeElement?.blur?.();const q=st.queue[0],name=turnName(),one=opt.i!=null||opt.flick,n=one?1:Math.min(times,q?q.k:99,avail),fast=n>1,got=[];
  setBusy(true);$('#tally').innerHTML='';$('#fxnote').hidden=true;
  try{for(let j=0;j<n;j++){
    const r=w?await oneWheel({dur:st.set.dur*(opt.flick?clamp(Math.abs(opt.flick)/1.4,.75,1.25):1),dir:opt.flick<0?-1:1,edge:st.set.edge,fast,last:j===n-1}):await oneTile(opt.i,opt.how,{fast});
    r.col=r.s?'#ffc021':r.bust&&!w?mixGray():r.col;got.push(r);
    st.log.unshift({n:r.n,c:r.col,s:r.s,w:name,t:Date.now(),b:b.t,m:b.m,no:r.no||0});st.log.length=Math.min(st.log.length,300);
    if(q){q.k--;if(q.k<=0)st.queue.shift()}
    if(fast){fx.pip(j);S.mood(r.s?'star':r.bust?'sad':'joy');$('#tally').insertAdjacentHTML('beforeend',`<span style="--c:${r.col};--t:${TC(r.col)}">${esc(r.n)}</span>`);while($('#tally').children.length>10)$('#tally').firstChild.remove();await wait(calm?120:420)}
    if(w&&st.set.rm){if(j<n-1){snap();b.items=b.items.filter(x=>x.id!==r.id);S.show('wheel',act(b).map(show),b.rot)}else after=()=>{snap();b.items=b.items.filter(x=>x.id!==r.id);rows();paint()}}
  }}finally{setBusy(false);stage.classList.remove('tense')}
  save();logs();queue();present(got,name,w);
}
const mixGray=()=>({blue:'#c9c2d8',tomato:'#cbbcb0',milk:'#d9c6ce',lemon:'#4a453d',night:'#5a5e6b'}[st.set.th]);

/* ---------- 결과 ---------- */
function fitName(el,txt){el.innerHTML='';let i=0;txt.split(' ').forEach((w,j,a)=>{const u=document.createElement('u');for(const ch of w){const s=document.createElement('i');s.style.setProperty('--i',i++);s.textContent=ch;u.append(s)}el.append(u);if(j<a.length-1)el.append(' ')});
  const W=innerWidth*.9,H=$('.rt').clientHeight*.64;let lo=24,hi=Math.min(innerWidth*.3,innerHeight*.34);for(let k=0;k<11;k++){const m=(lo+hi)/2;el.style.fontSize=m+'px';const wide=Math.max(...[...el.children].map(u=>u.offsetWidth));if(el.offsetHeight<=H&&wide<=W)lo=m;else hi=m}el.style.fontSize=lo+'px'}
function present(got,name,w){
  const best=got.find(r=>r.s)||got.filter(r=>!r.bust).pop()||got[got.length-1],one=got.length===1,c=best.col,all=got.every(r=>r.bust);
  resOpen=true;stage.style.setProperty('--rc',c);stage.style.setProperty('--rt',TC(c));
  const[px,py]=S.ok()?S.winPx(best.k):[innerWidth/2,innerHeight/2];$('#flood').style.setProperty('--fx',px+'px');$('#flood').style.setProperty('--fy',py+'px');void $('#flood').offsetWidth;
  stage.classList.toggle('bust',all);stage.classList.add('show');$('#tally').innerHTML='';
  $('#rw').textContent=name?name+' 님':best.s?'대박!':'';
  $('#rn').innerHTML=$('#rl').innerHTML=$('#rs').textContent='';
  if(one){fitName($('#rn'),best.n);$('#rs').textContent=[best.no?best.no+'번 칸':'','확률 '+pctF(best.p)].filter(Boolean).join(', ')}
  else{const m=new Map();got.forEach(r=>{const o=m.get(r.n)||{...r,q:0};o.q++;m.set(r.n,o)});$('#rl').innerHTML=[...m.values()].sort((a,b)=>b.s-a.s||a.bust-b.bust||b.q-a.q).map((r,i)=>{const cc=r.col===c?TC(c):r.col;return`<span style="--i:${i};--c:${cc};--t:${TC(cc)}">${esc(r.n)}${r.q>1?' ×'+r.q:''}</span>`}).join('');$('#rs').textContent=got.length+'번 뽑은 결과';const L=$('#rl'),mx=$('.rt').clientHeight*.62;let lo=20,hi=Math.min(110,innerWidth*.12);for(let k=0;k<9;k++){const m=(lo+hi)/2;L.style.fontSize=m+'px';if(L.offsetHeight<=mx&&L.scrollWidth<=L.clientWidth+1)lo=m;else hi=m}L.style.fontSize=lo+'px'}
  const q=st.queue[0],A=[`<button data-r="ok">${q?esc(q.n)+(q.n===name?' 님 이어서':' 님 차례로'):'확인'}</button>`];if(w&&one&&!st.set.rm)A.push('<button data-r="rm">이 항목 빼기</button>');$('#ra').innerHTML=A.join('');present.id=best.id;
  if(innerWidth<861)scrollTo(0,0);
  S.mood(best.s?'star':all?'sad':'joy');if(!w)S.pop(one?best.k:-1);S.focus('res',w?0:one?best.k:-1);
  if(best.s){fx.jack();S.boom(230,['#ffc021','#ffffff',...th().seg])}else if(all)fx.bust();else{fx.win();S.boom(90,th().seg)}
  clearTimeout(autoT);if(+st.set.auto)autoT=setTimeout(close,st.set.auto*1000+900);turn();
}
function close(){if(!resOpen)return;clearTimeout(autoT);resOpen=false;stage.classList.remove('show','bust');S.home();if(after){const f=after;after=null;f()}else layout();
  if(B().m==='board'&&!closed(B()).length)toast('모든 칸을 뜯었어요',{l:'새 판 섞기',f:reshuffle})}
$('#ra').onclick=e=>{const r=e.target.closest('[data-r]')?.dataset.r;if(!r)return;const id=present.id;close();if(r==='rm'){snap();B().items=B().items.filter(x=>x.id!==id);rows();paint();save();toast('항목을 뺐어요',{l:'되돌리기',f:doUndo})}};
$('#res').onclick=e=>{if(!e.target.closest('.acts'))close()};
$('#view').addEventListener('click',e=>{if(resOpen&&e.target.id==='gl'&&performance.now()-(present.at||0)>0)close()});
function reshuffle(){const b=B();if(b.m!=='board')return;const old=JSON.stringify(b.tiles);ensureTiles(b,true);paint(true);fx.start();save();toast('새로 섞었어요',{l:'되돌리기',f:()=>{b.tiles=JSON.parse(old);paint();save()}})}

/* ---------- 차례 ---------- */
function turn(){const q=st.queue[0],el=$('#turn');el.hidden=!q;if(q)el.textContent=`${q.n} 님 차례, ${q.k}번 남음`;$('#who').value=q?q.n:who;$('#who').disabled=!!q;$('#qn').textContent=st.queue.length||''}
function queue(){$('#ql').innerHTML=st.queue.length?st.queue.map((q,i)=>`<div class="qi${i?'':' now'}" data-i="${i}"><span>${esc(q.n)}</span><span class="st"><button data-a="-" aria-label="횟수 줄이기">−</button>${q.k}<button data-a="+" aria-label="횟수 늘리기">+</button></span><button class="del" data-a="x" aria-label="${esc(q.n)} 빼기">${IC.x}</button></div>`).join('')+'<div class="wrap"><button class="btn wide" data-a="all">차례 비우기</button></div>':'<p class="none">기다리는 사람이 없어요</p>';turn()}
$('#qf').onsubmit=e=>{e.preventDefault();const l=$('#qt').value.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{const m=s.match(/^(.+?)[\s*x×]+(\d+)$/);return m?{n:m[1].trim().slice(0,24),k:clamp(+m[2],1,99)}:{n:s.slice(0,24),k:1}});if(!l.length)return;st.queue.push(...l);$('#qt').value='';queue();layout();save()};
$('#qt').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#qf').requestSubmit()}};
$('#ql').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;const i=+e.target.closest('.qi')?.dataset.i,q=st.queue[i];if(a==='+')q.k=Math.min(99,q.k+1);if(a==='-'){q.k--;if(q.k<1)st.queue.splice(i,1)}if(a==='x')st.queue.splice(i,1);if(a==='all'){const o=st.queue;st.queue=[];toast('차례를 비웠어요',{l:'되돌리기',f:()=>{st.queue=o;queue();layout();save()}})}queue();layout();save()};
$('#who').oninput=e=>{who=e.target.value};
$('#whof').onsubmit=e=>{e.preventDefault();play()};

/* ---------- 항목 편집 ---------- */
function snap(){undo.push(JSON.stringify({id:st.cur,items:B().items,t:B().t}));if(undo.length>100)undo.shift()}
function doUndo(){if(busy)return;const u=undo.pop();if(!u){toast('되돌릴 내용이 없어요');return}const o=JSON.parse(u),b=st.boards.find(x=>x.id===o.id);if(!b)return;b.items=o.items;b.t=o.t;if(st.cur!==o.id)select(o.id);else{rows();paint();save()}}
function rows(focus,sel){const b=B(),w=b.m==='wheel',it=b.items;$('#wl').textContent=w?'비율':'칸 수';
  $('#rows').innerHTML=it.map((x,i)=>{const c=x.s?'#ffc021':col(x);return`<div class="row" data-id="${x.id}"><span class="grip" data-g aria-hidden="true">${IC.grip}</span><button class="dot" data-a="open" aria-expanded="${openRow===x.id}" aria-label="색과 대박 설정"><i style="--c:${c};--t:${TC(c)}">${x.s?IC.star:''}</i></button><input data-k="n" id="n-${x.id}" value="${esc(x.n)}" maxlength="40" placeholder="항목 이름" aria-label="항목 이름" autocomplete="off"><input class="w" data-k="w" id="w-${x.id}" value="${x.w}" inputmode="decimal" aria-label="${w?'비율':'칸 수'}" autocomplete="off"><span class="pct"></span><button class="del" data-a="del" aria-label="삭제">${IC.x}</button></div>`+(openRow===x.id?`<div class="edit" data-id="${x.id}"><button class="j" data-a="star" aria-pressed="${!!x.s}">${IC.star}대박</button>${th().seg.map(s=>`<button class="c" data-c="${s}" style="--c:${s}" aria-label="색 ${s}" aria-pressed="${x.c===s}"></button>`).join('')}<input type="color" data-k="c" value="${c}" aria-label="직접 고르기">${x.c?'<button class="j" data-a="auto">자동 색</button>':''}</div>`:'')}).join('')||'<p class="none">아직 항목이 없어요</p>';
  $('#ihint').textContent=w?'이름 칸에서 Enter를 누르면 다음 줄이 생기고, 여러 줄을 붙여넣으면 한꺼번에 들어가요. "치킨*3"처럼 비율도 함께 적을 수 있어요.':'칸 수를 모두 더한 만큼 스티커가 생겨요(최대 200칸). 여러 줄 붙여넣기와 "치킨*3" 표기도 돼요.';
  pcts();if(focus){const e=$('#n-'+focus);if(e){e.focus();if(sel)e.select();else e.setSelectionRange(e.value.length,e.value.length)}}}
function pcts(){const b=B(),w=b.m==='wheel',a=act(b),v=x=>w?x.w:cnt(x),tot=a.reduce((s,x)=>s+v(x),0);$$('#rows .row').forEach(r=>{const x=b.items.find(y=>y.id===r.dataset.id);if(!x)return;r.children[4].textContent=a.includes(x)?pctF(v(x)/tot*100):'';if(!x.s)r.children[1].firstChild.style.setProperty('--c',col(x))})}
const R=$('#rows'),of=e=>{const id=e.target.closest('[data-id]')?.dataset.id;return B().items.find(x=>x.id===id)};
let snapped=false;R.addEventListener('focusin',e=>{if(e.target.dataset.k)snapped=false});
const once=()=>{if(!snapped){snap();snapped=true}};
R.addEventListener('beforeinput',e=>{if(e.target.dataset.k)once()});
R.addEventListener('input',e=>{const x=of(e),k=e.target.dataset.k;if(!x)return;if(k==='n')x.n=e.target.value;if(k==='c'){once();x.c=e.target.value;x.s=false}if(k==='w'){const v=parseFloat(e.target.value.replace(',','.'));if(!(v>0))return;x.w=B().m==='board'?clamp(Math.round(v),1,200):clamp(v,.01,9999)}pcts();draw();save()});
R.addEventListener('focusout',e=>{if(e.target.dataset.k==='w'){const x=of(e);if(x)e.target.value=x.w}});
R.addEventListener('keydown',e=>{const x=of(e),k=e.target.dataset.k,it=B().items;if(!x||!k||e.isComposing)return;const i=it.indexOf(x);
  if(e.key==='Enter'){e.preventDefault();addRow(i+1)}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){const d=e.key==='ArrowDown'?1:-1;if(e.altKey){const j=i+d;if(j<0||j>=it.length)return;e.preventDefault();snap();[it[i],it[j]]=[it[j],it[i]];rows(x.id);draw();save();return}
    if(k==='w'){e.preventDefault();once();x.w=clamp(Math.round((x.w-d)*100)/100,B().m==='board'?1:.01,9999);e.target.value=x.w;pcts();draw();save()}else{const t=it[i+d];if(t){e.preventDefault();$('#n-'+t.id).focus()}}}
  else if(e.key==='Backspace'&&k==='n'&&!e.target.value&&it.length>1){e.preventDefault();snap();it.splice(i,1);rows((it[i-1]||it[0]).id);draw();save()}});
R.addEventListener('paste',e=>{const t=e.clipboardData.getData('text');if(e.target.dataset.k!=='n'||!/\n/.test(t.trim()))return;e.preventDefault();const x=of(e),l=t.split(/\r?\n/).map(parse).filter(Boolean).slice(0,150);if(!l.length)return;snap();const it=B().items,i=it.indexOf(x);it.splice(x.n.trim()?i+1:i,x.n.trim()?0:1,...l);it.length=Math.min(it.length,150);rows(l[l.length-1].id);draw();save();toast(l.length+'개를 붙여넣었어요',{l:'되돌리기',f:doUndo})});
R.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-c]');if(!b)return;const x=of(e);if(!x)return;const a=b.dataset.a;
  if(a==='open'){openRow=openRow===x.id?null:x.id;rows();$(`.row[data-id="${x.id}"] .dot`).focus();return}snap();
  if(a==='del'){B().items=B().items.filter(y=>y!==x);toast(`${x.n||'빈 항목'} 삭제`,{l:'되돌리기',f:doUndo})}if(a==='star')x.s=!x.s;if(a==='auto')x.c=null;if(b.dataset.c){x.c=b.dataset.c;x.s=false}rows();draw();save()});
function addRow(i){const it=B().items;if(it.length>=150){toast('항목은 150개까지 넣을 수 있어요');return}snap();const n={id:uid(),n:'',w:1,s:false,c:null};it.splice(i,0,n);rows(n.id);$('#n-'+n.id).scrollIntoView({block:'nearest'});save()}
$('#add').onclick=()=>addRow(B().items.length);
$('#shuf').onclick=()=>{if(B().m==='board'){reshuffle();return}snap();shuffle(B().items);rows();draw();save()};
$('#clr').onclick=()=>{snap();B().items=[];rows();draw();save();toast('항목을 비웠어요',{l:'되돌리기',f:doUndo})};
$('#undo').onclick=doUndo;
/* 끌어서 순서 바꾸기 */
R.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-g]');if(!g)return;e.preventDefault();openRow=null;const id=g.closest('.row').dataset.id;rows();const it=B().items;let el=$(`.row[data-id="${id}"]`),i=it.findIndex(x=>x.id===id),y=e.clientY,moved=false;el.classList.add('drag');
  const mv=v=>{let d=v.clientY-y;const h=el.offsetHeight,s=Math.round(d/h);if(s){const j=clamp(i+s,0,it.length-1);if(j!==i){if(!moved){snap();moved=true}const x=it.splice(i,1)[0];it.splice(j,0,x);const rs=$$('#rows .row');j>i?rs[j].after(el):rs[j].before(el);y+=(j-i)*h;d-=(j-i)*h;i=j;pcts()}}el.style.transform=`translateY(${d}px)`};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);rows();if(moved){draw();save()}};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});

/* ---------- 판 보관함 ---------- */
let tab='items';
function panes(){for(const p of['items','queue','look','log'])$('#p-'+p).hidden=tab!==p;$('#p-lib').hidden=tab!=='lib';$$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.p===tab));$('#lib').setAttribute('aria-expanded',tab==='lib');if(tab==='lib')library()}
$('#tabs').onclick=e=>{const p=e.target.closest('[data-p]')?.dataset.p;if(p){tab=p;panes()}};
$('#lib').onclick=()=>{tab=tab==='lib'?'items':'lib';panes()};
function library(){$('#p-lib').innerHTML='<h2>내 판</h2>'+st.boards.map(b=>`<div class="bd" data-b="${b.id}" aria-current="${b.id===st.cur}">${IC[b.m]}<button class="n" data-a="sel">${esc(b.t||'제목 없음')}<small>${b.items.length}개</small></button><button data-a="dup" aria-label="복제" title="복제">${IC.copy}</button><button data-a="rm" aria-label="삭제" title="삭제">${IC.x}</button></div>`).join('')
  +'<h2>새로 만들기</h2><div class="wrap" style="margin:0"><button class="btn p" data-a="nw" style="flex:1">빈 돌림판</button><button class="btn p" data-a="nb" style="flex:1">빈 뽑기판</button></div>'
  +PRE.map((p,i)=>`<div class="bd" data-i="${i}">${IC[p.m]}<button class="n" data-a="pre">${esc(p.t)}</button></div>`).join('')
  +'<h2>옮기기</h2><p class="hint" style="margin-top:0">판은 이 브라우저에만 저장돼요. 다른 컴퓨터로 옮기려면 코드를 복사해 붙여넣으세요.</p><textarea class="fld" id="code" rows="3" aria-label="판 코드" placeholder="판 코드 붙여넣기"></textarea><div class="wrap"><button class="btn" data-a="exp" style="flex:1">이 판 코드 복사</button><button class="btn" data-a="imp" style="flex:1">코드 불러오기</button></div>'}
function addBoard(b){st.boards.push(b);select(b.id);tab='items';panes()}
$('#p-lib').onclick=e=>{if(busy)return;const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;const b=st.boards.find(x=>x.id===e.target.closest('[data-b]')?.dataset.b);
  if(a==='sel'){select(b.id);tab='items';panes()}
  if(a==='dup')addBoard({...JSON.parse(JSON.stringify(b)),id:uid(),t:(b.t+' 사본').slice(0,40)});
  if(a==='rm'){if(st.boards.length<2){toast('판은 하나 이상 있어야 해요');return}const i=st.boards.indexOf(b),c=st.cur;st.boards.splice(i,1);if(c===b.id)select(st.boards[Math.max(0,i-1)].id);library();save();toast(`${b.t} 삭제`,{l:'되돌리기',f:()=>{st.boards.splice(i,0,b);select(c);panes()}})}
  if(a==='nw'||a==='nb'){addBoard({id:uid(),m:a==='nw'?'wheel':'board',t:a==='nw'?'새 돌림판':'새 뽑기판',items:[],tiles:null,rot:0});addRow(0)}
  if(a==='pre')addBoard(mk(PRE[+e.target.closest('[data-i]').dataset.i]));
  if(a==='exp'){const c=B(),t=JSON.stringify({panpan:1,m:c.m,t:c.t,items:c.items.map(x=>({n:x.n,w:x.w,s:x.s,c:x.c}))});$('#code').value=t;$('#code').select();copy(t,'판 코드를 복사했어요')}
  if(a==='imp'){try{const o=JSON.parse($('#code').value);if(!o.panpan||!Array.isArray(o.items))throw 0;addBoard({id:uid(),m:o.m==='board'?'board':'wheel',t:String(o.t||'불러온 판').slice(0,40),rot:0,tiles:null,items:o.items.slice(0,150).map(x=>({id:uid(),n:String(x.n||'').slice(0,40),w:clamp(+x.w||1,.01,9999),s:!!x.s,c:isHex(x.c)?x.c:null}))});toast('판을 불러왔어요')}catch(err){toast('판 코드가 아니에요. 복사한 내용 전체를 붙여넣어 주세요')}}};
const copy=(t,m)=>{const no=()=>toast('복사가 막혀 있어요. 직접 선택해 복사해 주세요');navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast(m),no):no()};
function select(id){if(busy)return;if(resOpen)close();st.cur=id;openRow=null;const b=B(),w=b.m==='wheel';snapView=true;
  $('#m-wheel').setAttribute('aria-pressed',w);$('#m-board').setAttribute('aria-pressed',!w);$('#libn').textContent=b.t||'제목 없음';$('#go').textContent=w?'돌리기':'뽑기';$('#numf').hidden=w;$('#shuf').textContent=w?'섞기':'새 판 섞기';
  try{history.replaceState(null,'','#'+b.m)}catch(e){}rows();paint(true);save()}
function toMode(m){if(busy||B().m===m)return;const b=st.boards.find(x=>x.id===st['last_'+m]&&x.m===m)||st.boards.find(x=>x.m===m);st['last_'+B().m]=st.cur;if(b)select(b.id);else addBoard(mk(PRE.find(p=>p.m===m)));if(tab==='lib')library()}
$('#m-wheel').onclick=()=>toMode('wheel');$('#m-board').onclick=()=>toMode('board');
$('#ttl').onfocus=()=>{snap()};$('#ttl').oninput=e=>{B().t=e.target.value;$('#libn').textContent=e.target.value||'제목 없음';fitTitle();save()};
$('#ttl').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)e.target.blur()};

/* ---------- 꾸미기 ---------- */
function theme(){const t=th(),s=stage.style,k=st.set.bg;for(const[a,b]of[['--bg',k||t.bg],['--bg2',t.bg2],['--on',k?(k==='#00b140'?'#ffffff':'#ffffff'):t.on]])s.setProperty(a,b);document.documentElement.style.setProperty('--ac',t.ptr);document.documentElement.style.setProperty('--aci',TC(t.ptr));document.body.style.background=k||t.bg;stage.classList.toggle('key',!!k);S.theme(t);S.key(!!k)}
function motion(){const sys=matchMedia('(prefers-reduced-motion: reduce)').matches,f=st.set.fx;calm=f==='calm'||(f==='auto'&&sys);S.calm(calm);stage.classList.toggle('calm',calm);$('#fxnote').hidden=!(f==='auto'&&sys)}
function looks(){const s=st.set;$('#ths').innerHTML=Object.entries(TH).map(([k,t])=>{const n=t.seg.length;return`<button data-t="${k}" aria-pressed="${k===s.th}"><i style="--b:${t.bg};--r:${t.rim};--g:conic-gradient(${t.seg.map((c,i)=>`${c} ${i/n*100}% ${(i+1)/n*100}%`).join()})"></i>${t.n}</button>`}).join('');
  $('#s-fx').value=s.fx;$('#s-dur').value=s.dur;$('#durv').textContent=s.dur+'초';$('#s-edge').checked=s.edge;$('#s-rm').checked=s.rm;$('#s-auto').value=s.auto;$('#s-vol').value=s.vol;$('#s-bg').value=s.bg;$('#s-tt').checked=s.tt;stage.classList.toggle('notitle',!s.tt);$('#snd').setAttribute('aria-pressed',s.snd)}
$('#ths').onclick=e=>{const k=e.target.closest('[data-t]')?.dataset.t;if(!k||busy)return;st.set.th=k;theme();looks();rows();paint();save()};
const setF=v=>{st.set.fx=v;motion();looks();paint();save()};
$('#s-fx').onchange=e=>setF(e.target.value);$('#fxon').onclick=()=>{setF('full');fx.ui();toast('전체 연출을 켰어요. 꾸미기에서 바꿀 수 있어요')};$('#fxno').onclick=()=>setF('calm');
$('#s-dur').oninput=e=>{st.set.dur=+e.target.value;$('#durv').textContent=st.set.dur+'초';save()};
for(const[i,k]of[['edge','edge'],['rm','rm'],['tt','tt']])$('#s-'+i).onchange=e=>{st.set[k]=e.target.checked;looks();layout();save()};
$('#s-auto').onchange=e=>{st.set.auto=+e.target.value;save()};$('#s-vol').oninput=e=>{st.set.vol=+e.target.value;save()};$('#s-vol').onchange=()=>fx.win();
$('#s-bg').onchange=e=>{st.set.bg=e.target.value;theme();paint();save()};
const mute=()=>{st.set.snd=!st.set.snd;looks();save();fx.ui();toast(st.set.snd?'효과음을 켰어요':'효과음을 껐어요')};$('#snd').onclick=mute;

/* ---------- 기록 ---------- */
function logs(){$('#hn').textContent=st.log.length||'';$('#hl').innerHTML=st.log.length?st.log.map(h=>`<div class="hi"><i style="--c:${isHex(h.c)?h.c:'#888888'}"></i><div><b>${esc(h.n)}</b>${h.w?`<br><small>${esc(h.w)} 님</small>`:''}</div><small>${h.no?h.no+'번, ':''}${hm(h.t)}</small></div>`).join(''):'<p class="none">뽑은 결과가 여기에 쌓여요</p>'}
$('#cp').onclick=()=>st.log.length?copy(st.log.slice().reverse().map(h=>[hm(h.t),h.w,h.n,h.b].join('\t')).join('\n'),'기록을 복사했어요. 엑셀에 바로 붙여넣을 수 있어요'):toast('복사할 기록이 없어요');
$('#hc').onclick=()=>{if(!st.log.length)return;const o=st.log;st.log=[];logs();save();toast('기록을 비웠어요',{l:'되돌리기',f:()=>{st.log=o;logs();save()}})};
addEventListener('claude:export',e=>e.detail.setRows('#hl',st.log.map(h=>({시간:hm(h.t),닉네임:h.w,결과:h.n,판:h.b}))));

/* ---------- 진행 ---------- */
let tT;function toast(m,a){$('#tm').textContent=m;const b=$('#ta');b.hidden=!a;if(a){b.textContent=a.l;b.onclick=()=>{$('#toast').classList.remove('on');a.f()}}$('#toast').classList.add('on');clearTimeout(tT);tT=setTimeout(()=>$('#toast').classList.remove('on'),a?5200:2800)}
$('#times').innerHTML=[1,3,5,10].map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===1}" aria-label="${n}번 연속">×${n}</button>`).join('');
$('#times').onclick=e=>{const n=+e.target.closest('[data-n]')?.dataset.n;if(!n)return;times=n;$$('#times button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n))};
$('#go').onclick=()=>play();
$('#numf').onsubmit=e=>{e.preventDefault();const i=parseInt($('#num').value,10)-1,t=B().tiles?.[i];$('#num').value='';if(!t)toast('없는 번호예요');else if(t.o)toast('이미 뜯은 칸이에요');else play({i})};
let wT;const wakeUp=()=>{stage.classList.add('wake');clearTimeout(wT);wT=setTimeout(()=>stage.classList.remove('wake'),2000)};
const cast=v=>{stage.classList.toggle('cast',v);document.activeElement?.blur?.();$('#unfold').textContent=v?'방송 화면 끄기':'편집 열기';if(v){wakeUp();toast('방송 화면이에요. H를 누르면 돌아와요')}layout()};
const fold=v=>{stage.classList.toggle('fold',v);layout()};
$('#cast').onclick=()=>cast(true);$('#foldb').onclick=()=>fold(true);$('#unfold').onclick=()=>stage.classList.contains('cast')?cast(false):fold(false);
addEventListener('pointermove',()=>{if(stage.classList.contains('cast'))wakeUp()});
const full=()=>{const no=()=>toast('여기서는 전체화면이 막혀 있어요');if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?document.documentElement.requestFullscreen().catch(no):no()};$('#fs').onclick=full;
addEventListener('keydown',e=>{if(e.isComposing)return;const t=e.target,ty=t.closest?.('input:not([type=checkbox]):not([type=range]),textarea,select');
  if(e.key==='Escape'){if(resOpen)close();else if(ty)t.blur();else if(stage.classList.contains('cast'))cast(false);return}
  if(resOpen&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)close();return}
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'&&!ty){e.preventDefault();doUndo();return}if(ty||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Space'){if(t.closest?.('button,label,summary')&&t.id!=='go')return;e.preventDefault();if(!e.repeat)play();return}
  if(/^[0-9]$/.test(e.key)&&B().m==='board'&&!busy){e.preventDefault();$('#num').focus();$('#num').value=e.key;return}
  const f={KeyH:()=>cast(!stage.classList.contains('cast')),KeyE:()=>fold(!stage.classList.contains('fold')),KeyF:full,KeyM:mute}[e.code];if(f)f()});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='wheel'||h==='board')toMode(h)});

S.init($('#gl'),{tick:fx.tick,start:fx.start,beat:fx.beat,hop:fx.hop,crackle:fx.crackle,rip:fx.rip,can:()=>!busy&&!resOpen,hub:()=>play(),flick:v=>play({flick:v}),rest:r=>{B().rot=r;save()},pick:(i,how)=>play({i,how}),tense:v=>stage.classList.toggle('tense',v),view:discs});
function boot(d){let l=null;try{l=JSON.parse(localStorage.getItem(KEY))}catch(e){}st=ok(d)?d:ok(l)?l:fresh();if(!TH[st.set.th])st.set.th='blue';
  window.claude?.hot?.snapshot?.(()=>st);theme();motion();looks();panes();logs();queue();
  const h=location.hash.slice(1),b=B();if((h==='wheel'||h==='board')&&b.m!==h){const o=st.boards.find(x=>x.m===h);if(o)st.cur=o.id}
  select(st.cur);matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{motion();paint()});
  const ro=new ResizeObserver(()=>layout());ro.observe($('#view'));ro.observe($('.bar'));
  document.fonts.load('40px "Bagel Fat One"',B().t+B().items.map(x=>x.n).join('')+'0123456789').then(()=>{snapView=true;paint()}).catch(()=>{});document.fonts.addEventListener?.('loadingdone',()=>{clearTimeout(boot.t);boot.t=setTimeout(()=>{if(!busy&&!resOpen)paint()},120)})}
const H=window.claude?.hot;if(H?.ready)H.ready(boot);else boot(H?.data);
}
