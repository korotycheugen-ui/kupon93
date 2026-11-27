/* КУПОН '93: Свайп — рушій */
(function(){
'use strict';
const SW=window.SW,A=window.G.ART,H=SW.HEROES,CARDS=SW.CARDS;
const K=['m','f','h','c'];
const IC={m:'💵',f:'👨‍👩‍👧',h:'❤️',c:'⚖️'};
const NM={m:'Гроші',f:'Сімʼя',h:'Здоровʼя',c:'Совість'};
const END_MONTH=84;
let RAMP=.3;
const $=s=>document.querySelector(s);
let S=null,busy=false;

/* ---- збереження прогресу між партіями ---- */
const LS='k93swipe';
const load=()=>{try{return JSON.parse(localStorage.getItem(LS))||null}catch(e){return null}};
let P=load()||{runs:0,heroes:['eng'],best:0,ends:[]};
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}};

/* ---- звук і вібрація ---- */
let AC=null;
const beep=(f,d,t='triangle',v=.05)=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

/* ---- текст із родами ---- */
const male=()=>S.hero==='eng';
const tx=t=>t.replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,a,b)=>male()?a:b)
 .replace(/\{([^|}]*)\|([^}]*)\}/g,(_,a,b)=>male()?b:a).replace('DREAM','«'+H[S.hero].dream+'»');
const who=c=>c.w==='SP'?H[S.hero].spw:c.w;
const nm=c=>c.n==='SPN'?H[S.hero].sp:c.n;


/* ---- підказки, збереження, рік ---- */
const WARN={m:'💵 Гроші закінчуються! Шукай, де заробити',f:'👨‍👩‍👧 Сім’я на межі. Побудь з рідними',h:'❤️ Здоров’я на межі. Відпочинь',c:'⚖️ Совість на межі. Зроби щось добре'};
const YEARS={1994:'Рік, коли ціни зросли в сто разів',1995:'Ціни ростуть повільніше. Можна видихнути',1996:'Рік, коли прийшла гривня',1997:'На вулицях перші іномарки',1998:'Рік кризи. Гривня падає',1999:'Останній рік століття'};
let tT=null;
function toast(t,bad){const el=$('#toast');el.textContent=t;el.className='show'+(bad?' bad':'');clearTimeout(tT);tT=setTimeout(()=>el.className='',2600);if(!bad)beep(660,.15,'sine',.04)}
function keep(){try{localStorage.setItem(LS+'_run',JSON.stringify({...S,cur:S.cur.id}))}catch(e){}}
function resume(){try{const r=JSON.parse(localStorage.getItem(LS+'_run'));if(!r||!CARDS[r.cur])return false;S=r;S.cur=CARDS[r.cur];
 $('#menu').hidden=true;$('#end').hidden=true;$('#game').hidden=false;$('#dreamT').textContent=H[S.hero].dream;render();return true}catch(e){return false}}
function year(){const y=1993+S.mo/12,el=$('#year');
 el.querySelector('b').textContent=y;el.querySelector('span').textContent=YEARS[y]||'';el.hidden=false;beep(523,.2,'sine',.05);
 const go=()=>{el.hidden=true;el.onclick=null;clearTimeout(t);render()};const t=setTimeout(go,1700);el.onclick=go}

/* ---- нова партія ---- */
function start(hero){
 S={hero,mo:0,flags:{},warned:{},on:['m','f'],v:{m:50,f:55,h:60,c:60},d:0,used:{},last:{},q:[],tut:P.runs===0,grid:[],ymin:100,cur:null};
 $('#menu').hidden=true;$('#end').hidden=true;$('#game').hidden=false;
 $('#dreamT').textContent=H[hero].dream;
 showIntro();
}
function showIntro(){
 const h=H[S.hero];
 S.cur={id:'intro',w:S.hero,n:h.n+' · '+h.who,t:h.intro,L:{t:'Почати'},R:{t:'Почати'}};
 render();
}

/* ---- вибір наступної картки ---- */
function pick(){
 const due=S.q.findIndex(x=>x[1]<=S.mo);
 if(due>=0){const id=S.q.splice(due,1)[0][0];return CARDS[id]}
 if(S.tut&&!S.used.tut)return CARDS.tut;
 if(S.mo>=5&&!S.on.includes('h'))return CARDS.u_h;
 if(S.mo>=11&&!S.on.includes('c'))return CARDS.u_c;
 if(S.mo>=2&&!S.used.u_d)return CARDS.u_d;
 if(S.v.m>=85&&!S.used.rk&&!S.q.some(x=>x[0]==='rk2'))return CARDS.rk;
 const fixed=SW.LIST.find(c=>c.at===S.mo&&!S.used[c.id]);if(fixed)return fixed;
 const dreamNext=SW.LIST.filter(c=>c.hero===S.hero&&!S.used[c.id]);
 const lastDream=S.lastDream??-99;
 if(S.used.u_d&&dreamNext.length&&S.mo-lastDream>=4&&Math.random()<.45){S.lastDream=S.mo;return dreamNext[0]}
 const chainIds=new Set();SW.LIST.forEach(c=>{[c.L,c.R].forEach(o=>o.nx&&chainIds.add(o.nx[0]))});
 let pool=SW.LIST.filter(c=>c.at===undefined&&!c.hero&&!c.id.startsWith('u_')&&c.id!=='tut'&&c.id!=='rk'&&!chainIds.has(c.id)&&(!c.cond||c.cond(S)));
 pool=pool.filter(c=>c.rep?(S.last[c.id]===undefined||S.mo-S.last[c.id]>=c.rep):!S.used[c.id]);
 pool=pool.filter(c=>c.id!==S.prev);
 if(!pool.length){pool=SW.LIST.filter(c=>c.rep&&c.id!==S.prev)}
 const fresh=pool.filter(c=>!S.used[c.id]);
 const from=fresh.length&&Math.random()<.7?fresh:pool;
 return from[Math.floor(Math.random()*from.length)];
}

/* ---- малювання ---- */
const PIMG=new Set(window.SW.PIMG||[]);
const face=(k,m)=>PIMG.has(k)?`<img src="img/p/${k}.webp" alt="" draggable="false">`:(A.portrait(k,m)||A.portrait('gr',m));

function meters(prev){
 K.forEach(k=>{
  const el=$('#k_'+k),v=S.v[k];
  el.hidden=!S.on.includes(k);
  el.querySelector('.fill').style.height=v+'%';
  el.classList.toggle('low',v<=20);
  if(prev&&prev[k]!==v){el.classList.remove('up','down');void el.offsetWidth;el.classList.add(v>prev[k]?'up':'down')}
 });
 const y=1993+Math.floor(S.mo/12);
 $('#date').textContent=SW.MON[S.mo%12]+' '+y;
 $('#yearbar').style.width=Math.min(100,S.mo/END_MONTH*100)+'%';
 $('#dream').style.visibility=S.used.u_d?'visible':'hidden';
 if(S.fresh){const el=$('#k_'+S.fresh);el.classList.add('new');setTimeout(()=>el.classList.remove('new'),2600);S.fresh=null}
 $('#stars').textContent='★'.repeat(Math.min(5,S.d))+'☆'.repeat(Math.max(0,5-S.d));
}
function render(){
 const c=S.cur;
 const card=$('#card');
 card.style.transition='none';card.style.transform='';card.classList.remove('fly');
 $('#pt').innerHTML=face(who(c),0);
 $('#who').textContent=nm(c);
 $('#txt').textContent=tx(c.t);
 $('#optL').textContent='← '+tx(c.L.t);
 $('#optR').textContent=tx(c.R.t)+' →';
 $('#hint').textContent='';card.classList.remove('l','r');
 dots(null);meters();
 const dk=$('#deck');dk.style.top=card.offsetTop+'px';dk.style.left=card.offsetLeft+'px';dk.style.width=card.offsetWidth+'px';dk.style.height=card.offsetHeight+'px';
 requestAnimationFrame(()=>{card.style.transition='';card.classList.add('in');setTimeout(()=>{card.classList.remove('in');if(P.runs===0&&S.mo<2){card.classList.add('wig');$('#hint').textContent='← тягни картку →';setTimeout(()=>card.classList.remove('wig'),1700)}},260)});
}
function dots(side){
 K.forEach(k=>{
  const d=$('#k_'+k+' .dot');
  const o=side?S.cur[side]:null,v=o&&o[k]&&S.on.includes(k)?Math.abs(o[k]):0;
  d.className='dot'+(v?(v>=15?' dbig':' dsm'):'');
 });
}

/* ---- вибір ---- */
function choose(side){
 if(busy)return;busy=true;
 const c=S.cur,o=c[side];
 const card=$('#card');
 card.classList.add('fly');card.style.transform=`translate(${side==='L'?-140:140}vw,8vh) rotate(${side==='L'?-30:30}deg)`;
 beep(side==='L'?330:440,.12);buzz(12);
 setTimeout(()=>{busy=false;apply(c,o)},230);
}
function apply(c,o){
 if(c.id==='intro'){S.cur=pick();render();return}
 const prev={...S.v};
 const ramp=1+S.mo/END_MONTH*RAMP; // з роками втрати болючіші
 K.forEach(k=>{if(o[k]&&S.on.includes(k)){const d=o[k]<0?Math.round(o[k]*ramp):o[k];S.v[k]=Math.max(0,Math.min(100,S.v[k]+d))}});
 if(o.unlock&&!S.on.includes(o.unlock)){S.on.push(o.unlock);S.fresh=o.unlock}
 if(S.mo<36&&S.v.m>0)S.v.m=Math.max(0,S.v.m-1); // купон тане
 if(S.d>=3)S.v.m=Math.min(100,S.v.m+(S.d>=5?2:1)); // мрія приносить дохід
 if(S.on.includes('h')&&S.mo>=36&&S.mo%4===0)S.v.h=Math.max(0,S.v.h-1); // роки беруть своє
 if(o.set)S.flags[o.set]=1;
 if(o.d){S.d+=o.d;toast(S.d>=5?'★ Мрія здійснилась! Тепер — дожити до 2000-го':S.d===3?'★★★ Мрія почала приносити гроші':`★ Мрія ближче: ${Math.min(5,S.d)} з 5`)}
 if(o.nx)S.q.push([o.nx[0],S.mo+o.nx[1]]);
 S.used[c.id]=1;S.last[c.id]=S.mo;S.prev=c.id;
 if(c.id!=='tut')S.mo++;
 S.ymin=Math.min(S.ymin,...S.on.map(k=>S.v[k]));
 if(S.mo%12===0&&S.mo>0){S.grid.push(S.ymin);S.ymin=100}
 meters(prev);
 S.on.forEach(k=>{if(S.v[k]>35)S.warned[k]=0});
 const low=S.on.find(k=>S.v[k]<=20&&S.v[k]>0&&!S.warned[k]);
 if(low){S.warned[low]=1;toast(WARN[low],1)}
 const dead=S.on.find(k=>S.v[k]<=0);
 if(dead){beep(150,.5,'sawtooth',.06);buzz([60,40,60]);return setTimeout(()=>end(dead),700)}
 if(S.mo>=END_MONTH)return setTimeout(()=>end(null),500);
 S.cur=pick();keep();
 if(S.mo%12===0)return year();
 render();
}

/* ---- кінець ---- */
const ENDS={
 m:['Без грошей','Гроші скінчились раніше за зиму. Ви продали квартиру й поїхали до родичів у село.'],
 f:['Порожній дім','Ви заробляли для сім’ї — і не помітили, як її втратили. Тепер вдома тихо.'],
 h:['Швидка о третій ночі','Серце не витримало гонки. Лікар сказав: «Ви себе загнали».'],
 c:['Чужі очі в дзеркалі','Гроші є, а довіри нема. Ви стали тим, кого колись зневажали.']
};
function end(dead){
 try{localStorage.removeItem(LS+'_run')}catch(e){}
 $('#toast').className='';
 $('#game').hidden=true;$('#end').hidden=false;
 if(S.mo%12)S.grid.push(S.ymin);
 const y=1993+Math.floor(S.mo/12),dream=S.d>=5;
 let title,text,art;
 if(dead){[title,text]=ENDS[dead];art=dead==='c'?'valera':dead==='f'?H[S.hero].spw:'gr'}
 else if(dream&&S.v.c>=50){title='Мрія збулась';text=`${H[S.hero].dream} — тепер це правда. І вам не соромно дивитися людям в очі.`;art=S.hero}
 else if(dream){title='Мрія коштом совісті';text=`${H[S.hero].dream} — є. Але дехто з сусідів більше не вітається.`;art=S.hero}
 else{title='Вижили';text='Ви дожили до 2000 року. Мрія чекає — але ви вистояли, і родина поруч.';art=H[S.hero].spw}
 const score=S.mo*10+S.d*60+(dead?0:300)+Math.round((S.v.c+S.v.f)/2);
 const newRec=score>P.best;
 P.runs++;P.best=Math.max(P.best,score);
 const key=dead?'d_'+dead:dream?(S.v.c>=50?'dream':'dream_dirty'):'survive';
 if(!P.ends.includes(key))P.ends.push(key);
 const unlocked=[];
 if(!P.heroes.includes('gal')){P.heroes.push('gal');unlocked.push('gal')}
 else if(!P.heroes.includes('tch')&&(S.mo>=24||P.runs>=3)){P.heroes.push('tch');unlocked.push('tch')}
 save();
 $('#ePt').innerHTML=face(art,dead?-1:1);
 $('#eT').textContent=title;
 $('#eX').textContent=text;
 $('#eS').innerHTML=`${SW.MON[(S.mo-1+12)%12]||''} ${dead?y:1999} · ${S.mo} міс. · мрія ${'★'.repeat(Math.min(5,S.d))}${'☆'.repeat(Math.max(0,5-S.d))}<br>Рахунок <b>${score}</b>${newRec?' · новий рекорд!':''}`;
 $('#eG').textContent=grid();
 $('#eU').innerHTML=unlocked.length?`Відкрито нового героя: <b>${H[unlocked[0]].n}</b>, ${H[unlocked[0]].who}`:'';
 const EK=[['survive','🏠'],['dream','⭐'],['dream_dirty','💰'],['d_m','🥔'],['d_f','💔'],['d_h','🚑'],['d_c','🎭']];
 $('#eE').innerHTML=`Кінцівки: ${EK.map(([k,i])=>P.ends.includes(k)?i:'<span class="q">?</span>').join(' ')} · ${P.ends.length} з 7`;
}
const sq=v=>v>=40?'🟩':v>=20?'🟨':'🟥';
const grid=()=>S.grid.map(sq).join('')+'⬛'.repeat(Math.max(0,7-S.grid.length));
function share(){
 const t=`КУПОН '93 · ${H[S.hero].n}\n${grid()}\n${$('#eT').textContent} · ${S.mo} міс.\n${location.href.split('#')[0]}`;
 if(navigator.share)navigator.share({text:t}).catch(()=>{});
 else{try{navigator.clipboard.writeText(t);$('#shareB').textContent='Скопійовано ✓'}catch(e){}}
}

/* ---- меню ---- */
function menu(){
 $('#game').hidden=true;$('#end').hidden=true;$('#menu').hidden=false;
 const hs=Object.keys(H);
 $('#heroes').innerHTML=hs.map(k=>{const ok=P.heroes.includes(k);return `<button class="hero${ok?'':' lock'}" data-h="${k}" ${ok?'':'disabled'}><span class="hp">${face(k,ok?1:0)}</span><b>${ok?H[k].n:'???'}</b><small>${ok?H[k].dream:'Відкриється після партії'}</small></button>`}).join('');
 $('#heroes').hidden=P.runs===0;
 $('#playB').textContent=P.runs===0?'Грати':'Грати за '+H[P.heroes[P.heroes.length-1]].acc;
 $('#playB').dataset.h=P.heroes[P.heroes.length-1];
 let run=null;try{run=JSON.parse(localStorage.getItem(LS+'_run'))}catch(e){}
 $('#contB').hidden=!run;if(run&&P.runs>0)$('#playB').textContent='Нова партія';if(run)$('#contB').textContent=`Продовжити · ${H[run.hero].n}, ${1993+Math.floor(run.mo/12)}`;
 $('#best').textContent=P.best?`Рекорд: ${P.best} · партій: ${P.runs}`:'';
}

/* ---- свайп ---- */
function drag(){
 const card=$('#card');let x0=0,y0=0,dx=0,on=false,id=null;
 const set=()=>{card.style.transform=`translate(${dx}px,${Math.abs(dx)*.06}px) rotate(${dx/18}deg)`;
  const side=dx<-30?'L':dx>30?'R':null;
  card.classList.toggle('l',side==='L');card.classList.toggle('r',side==='R');
  $('#hint').textContent=side?tx(S.cur[side].t):'';dots(side)};
 card.addEventListener('pointerdown',e=>{if(busy)return;on=true;id=e.pointerId;x0=e.clientX;y0=e.clientY;dx=0;card.setPointerCapture(id);card.style.transition='none'});
 card.addEventListener('pointermove',e=>{if(!on)return;dx=e.clientX-x0;set()});
 const up=()=>{if(!on)return;on=false;card.style.transition='';
  if(Math.abs(dx)>Math.min(110,innerWidth*.22))choose(dx<0?'L':'R');
  else{dx=0;card.style.transform='';card.classList.remove('l','r');$('#hint').textContent='';dots(null)}};
 card.addEventListener('pointerup',up);card.addEventListener('pointercancel',up);
 // кнопки: перше торкання показує наслідки, друге — підтверджує
 let armed=null;
 const opt=side=>e=>{e.preventDefault();if(busy)return;
  if(armed===side||!matchMedia('(hover:none)').matches){armed=null;choose(side);return}
  armed=side;dots(side);$('#hint').textContent='Ще раз — підтвердити';
  card.classList.toggle('l',side==='L');card.classList.toggle('r',side==='R');
  card.style.transform=`translate(${side==='L'?-24:24}px,0) rotate(${side==='L'?-2:2}deg)`};
 $('#optL').addEventListener('click',opt('L'));$('#optR').addEventListener('click',opt('R'));
 ['optL','optR'].forEach(i=>{const b=$('#'+i),s=i==='optL'?'L':'R';
  b.addEventListener('mouseenter',()=>{if(!busy){dots(s);$('#hint').textContent=''}});
  b.addEventListener('mouseleave',()=>{if(!armed)dots(null)})});
 document.addEventListener('keydown',e=>{if($('#game').hidden)return;
  if(e.key==='ArrowLeft')choose('L');if(e.key==='ArrowRight')choose('R')});
 const reset=()=>{armed=null};
 new MutationObserver(reset).observe($('#txt'),{childList:true});
}

/* ---- старт ---- */
document.addEventListener('click',e=>{
 const h=e.target.closest('[data-h]');if(h&&!h.disabled){start(h.dataset.h);return}
 if(e.target.closest('#againB'))start(S.hero);
 if(e.target.closest('#toMenuB'))menu();
 if(e.target.closest('#contB'))resume();
 if(e.target.closest('#menuB')){keep();menu()}
 if(e.target.closest('#shareB'))share();
});
drag();menu();
window.SWG={ramp:v=>RAMP=v,get:()=>S,choose,start,P:()=>P};
})();
