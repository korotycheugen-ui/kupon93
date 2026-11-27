/* КУПОН '93 — міні-ігри: «Картата сумка» і «Пам'ятка «Турбо»» */
(function(root){
'use strict';
const G=root.G;
const MG=G.MG={};
const reduce=()=>root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function shell(title,sub){
 let o=document.getElementById('mg');if(!o){o=document.createElement('div');o.id='mg';document.body.appendChild(o)}
 o.className='mg';o.hidden=false;o.innerHTML=`<div class="mgc"><div class="mgh"><div><b>${title}</b><small>${sub}</small></div><button class="btn" data-mgclose>Вийти</button></div><div class="mgb" id="mgb"></div></div>`;
 return o}
function finish(o,html,cb,score){const b=o.querySelector('#mgb');b.innerHTML=`<div class="mgend">${html}<button class="ch go" data-mgdone>Готово</button></div>`;
 b.querySelector('[data-mgdone]').onclick=()=>{o.hidden=true;o.innerHTML='';cb&&cb(score)}}

/* ---------- «Картата сумка»: ловіть товар, тікайте від митника ---------- */
MG.catchGame=(cb)=>{
 const o=shell(`Картата сумка`,`Ловіть товар у сумку. Митник і рекетир забирають життя.`);
 const b=o.querySelector('#mgb');
 b.innerHTML=`<div class="mghud"><span id="mgS">Рахунок: 0</span><span id="mgL">♥♥♥</span><span id="mgT">45 с</span></div><canvas id="mgcv" width="360" height="460"></canvas><p class="mghelp">Ведіть пальцем по полю або натискайте ← →.</p>`;
 const cv=b.querySelector('#mgcv'),x=cv.getContext('2d');
 let px=180,score=0,lives=3,t0=performance.now(),last=t0,items=[],spawn=0,run=true,keys={},hit=0;
 const W=360,H=460,DUR=45;
 const TYPES=[{k:'jeans',p:10,w:5,c:'#3b6fb6'},{k:'gum',p:15,w:4,c:'#ff7ab6'},{k:'usd',p:40,w:1.6,c:'#e8c547'},{k:'tape',p:20,w:3,c:'#2b2b2b'},{k:'customs',p:-1,w:2.6,c:'#2f6b3c'},{k:'racket',p:-1,w:1.8,c:'#111'}];
 const pickT=()=>{let tot=0;TYPES.forEach(t=>tot+=t.w);let r=Math.random()*tot;for(const t of TYPES){r-=t.w;if(r<=0)return t}return TYPES[0]};
 const move=e=>{const r=cv.getBoundingClientRect();const cx=(e.touches?e.touches[0].clientX:e.clientX)-r.left;px=Math.max(28,Math.min(W-28,cx/r.width*W))};
 cv.addEventListener('pointermove',move);cv.addEventListener('pointerdown',move);cv.addEventListener('touchmove',e=>{move(e);e.preventDefault()},{passive:false});
 const kd=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=e.type==='keydown';e.preventDefault()}};
 window.addEventListener('keydown',kd);window.addEventListener('keyup',kd);
 o.querySelector('[data-mgclose]').onclick=()=>{run=false;cleanup();o.hidden=true;o.innerHTML=''};
 function cleanup(){window.removeEventListener('keydown',kd);window.removeEventListener('keyup',kd)}
 function drawItem(it){const {k}=it.t;x.save();x.translate(it.x,it.y);
  if(k==='jeans'){x.fillStyle='#3b6fb6';x.fillRect(-10,-14,20,10);x.fillRect(-10,-4,8,18);x.fillRect(2,-4,8,18);x.fillStyle='#9cc0ec';x.fillRect(-10,-14,20,2)}
  else if(k==='gum'){x.fillStyle='#ff7ab6';x.fillRect(-12,-8,24,16);x.fillStyle='#fff';x.font='bold 9px PT Sans';x.textAlign='center';x.fillText('TURBO',0,3)}
  else if(k==='usd'){x.fillStyle='#e8c547';x.beginPath();x.arc(0,0,12,0,7);x.fill();x.fillStyle='#6b5100';x.font='bold 14px PT Sans';x.textAlign='center';x.fillText('$',0,5)}
  else if(k==='tape'){x.fillStyle='#2b2b2b';x.fillRect(-14,-9,28,18);x.fillStyle='#ddd';x.fillRect(-10,-5,20,6);x.fillStyle='#2b2b2b';x.beginPath();x.arc(-5,-2,2,0,7);x.arc(5,-2,2,0,7);x.fill()}
  else if(k==='customs'){x.fillStyle='#e9c9a8';x.beginPath();x.arc(0,4,10,0,7);x.fill();x.fillStyle='#2f6b3c';x.fillRect(-13,-10,26,8);x.fillStyle='#1d4426';x.fillRect(-8,-2,18,3);x.fillStyle='#e8c547';x.beginPath();x.arc(0,-6,2.5,0,7);x.fill()}
  else if(k==='racket'){x.fillStyle='#e9c9a8';x.beginPath();x.arc(0,-6,8,0,7);x.fill();x.fillStyle='#111';x.fillRect(-12,2,24,14);x.fillStyle='#fff';x.fillRect(-12,6,24,2);x.fillStyle='#111';x.fillRect(-8,-9,16,3)}
  x.restore()}
 function frame(now){if(!run)return;const dt=Math.min(.05,(now-last)/1000);last=now;const el=(now-t0)/1000,left=Math.max(0,DUR-el);
  if(keys.ArrowLeft)px=Math.max(28,px-300*dt);if(keys.ArrowRight)px=Math.min(W-28,px+300*dt);
  const sp=1+el/22;spawn-=dt;if(spawn<=0){spawn=Math.max(.32,.85-el/70);const t=pickT();items.push({t,x:20+Math.random()*(W-40),y:-20,v:(110+Math.random()*80)*sp})}
  for(const it of items){it.y+=it.v*dt}
  const caught=items.filter(it=>it.y>H-70&&it.y<H-30&&Math.abs(it.x-px)<34);
  for(const it of caught){it.dead=1;if(it.t.p<0){lives--;hit=.4}else score+=it.t.p}
  items=items.filter(it=>!it.dead&&it.y<H+30);
  x.fillStyle='#1b1d2a';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a2140');g.addColorStop(1,'#141519');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<6;i++)x.fillRect(i*64+10,H-40,40,40);
  x.fillStyle='#3a3c44';x.fillRect(0,H-26,W,26);
  items.forEach(drawItem);
  x.save();x.translate(px,H-46);
  const cs=8;for(let i=-4;i<4;i++)for(let j=-2;j<2;j++){x.fillStyle=(i+j)%2?'#c8231a':'#f3f1ec';x.fillRect(i*cs,j*cs,cs,cs)}
  x.strokeStyle='#5a1a14';x.lineWidth=3;x.beginPath();x.moveTo(-14,-16);x.quadraticCurveTo(0,-30,14,-16);x.stroke();x.restore();
  if(hit>0){x.fillStyle=`rgba(200,35,26,${hit})`;x.fillRect(0,0,W,H);hit-=dt}
  document.getElementById('mgS').textContent=`Рахунок: ${score}`;document.getElementById('mgL').textContent='♥'.repeat(Math.max(0,lives))+'♡'.repeat(3-Math.max(0,lives));document.getElementById('mgT').textContent=`${Math.ceil(left)} с`;
  if(lives<=0||left<=0){run=false;cleanup();const best=Math.max(score,+(localStorage.getItem('k93_mg_catch')||0));try{localStorage.setItem('k93_mg_catch',best)}catch(e){}
   return finish(o,`<h2>${lives<=0?'Митник вас спіймав!':'Базар закрився!'}</h2><p class="txt">Рахунок: <b>${score}</b> · ваш рекорд: ${best}</p>`,cb,score)}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
};

/* ---------- «Пам'ятка «Турбо»»: знайдіть пари вкладишів ---------- */
MG.memoryGame=(cb)=>{
 const o=shell(`Пам'ятка «Турбо»`,`Знайдіть усі пари вкладишів якомога швидше.`);
 const b=o.querySelector('#mgb');
 const pool=G.STK.map((x,i)=>i).sort(()=>Math.random()-.5).slice(0,8);
 const deck=pool.concat(pool).sort(()=>Math.random()-.5);
 let open=[],done=new Set(),moves=0,lock=false,t0=Date.now();
 const col=i=>`hsl(${(i*47)%360} 55% 42%)`;
 b.innerHTML=`<div class="mghud"><span id="mgM">Ходів: 0</span><span>Пар: <b id="mgP">0</b>/8</span></div><div class="memg">${deck.map((v,i)=>`<button class="memc" data-mi="${i}" aria-label="Картка ${i+1}"><span class="fr">?</span><span class="bk" style="background:${col(v)}">${G.STK[v][0]}</span></button>`).join('')}</div>`;
 o.querySelector('[data-mgclose]').onclick=()=>{o.hidden=true;o.innerHTML=''};
 b.querySelectorAll('.memc').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.mi;if(lock||done.has(i)||open.includes(i))return;el.classList.add('up');open.push(i);
  if(open.length===2){moves++;document.getElementById('mgM').textContent=`Ходів: ${moves}`;const [a,c]=open;
   if(deck[a]===deck[c]){done.add(a);done.add(c);open=[];document.getElementById('mgP').textContent=done.size/2;
    if(done.size===16){const sec=Math.round((Date.now()-t0)/1000);const score=Math.max(10,200-moves*8-sec);const best=Math.max(score,+(localStorage.getItem('k93_mg_mem')||0));try{localStorage.setItem('k93_mg_mem',best)}catch(e){}
     setTimeout(()=>finish(o,`<h2>Усі пари знайдено!</h2><p class="txt">${moves} ходів за ${sec} с. Рахунок: <b>${score}</b> · рекорд: ${best}</p>`,cb,score),500)}}
   else{lock=true;setTimeout(()=>{b.querySelectorAll('.memc').forEach(x=>{const j=+x.dataset.mi;if(open.includes(j))x.classList.remove('up')});open=[];lock=false},reduce()?300:750)}}
 });
};
})(typeof window!=='undefined'?window:globalThis);
