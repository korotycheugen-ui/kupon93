/* КУПОН '93: Свайп — рушій */
(function(){
'use strict';
const SW=window.SW,A=window.G.ART,H=SW.HEROES,CARDS=SW.CARDS;
const K=['m','f','h','c'];
let RNG=null;const rnd=()=>RNG?RNG():Math.random();
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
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
P.wis=P.wis||[];P.met=P.met||[];P.gold=P.gold||[];P.streak=P.streak||0;P.day=P.day||'';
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


/* ---- мудрість Соломона ---- */
const today=()=>new Date().toISOString().slice(0,10);
let wisQ=[];
function wisdom(id){
 if(!SW.WISBY[id]||P.wis.includes(id)||(S.newWis||[]).length>=4)return;
 P.wis.push(id);save();S.newWis=(S.newWis||[]).concat(id);
 if(S.mo-(S.lastWis??-99)>=3){S.lastWis=S.mo;wisQ.push(id)}
 else toast('📜 Нова мудрість у Книзі');
}
function wisShow(id,then){
 const w=SW.WISBY[id],el=$('#wis');
 el.querySelector('.wr').textContent=w.ref+' · переказ';
 el.querySelector('.wt').textContent=w.t;
 el.querySelector('.wl').textContent=w.l;
 el.querySelector('.wn').textContent=`Книга мудрості: ${P.wis.length} з ${SW.WIS.length}`;
 el.hidden=false;beep(784,.25,'sine',.04);
 el.querySelector('button').onclick=()=>{el.hidden=true;then&&then()};
}
/* ---- аркуш у меню: книга, люди, кінцівки ---- */
const EK=[['survive','🏠','Вижили','Доживіть до 2000 року'],['name','🕊️','Добре ім’я','Доживіть із чистою совістю й дружною сім’єю'],['dream','⭐','Мрія збулась','Здійсніть мрію чесно'],['dream_dirty','💰','Мрія коштом совісті','Здійсніть мрію будь-якою ціною'],['alone','🏚️','Багатий, але сам','Розбагатійте, забувши про сім’ю'],['d_m','🥔','Без грошей','Залишіться без грошей'],['d_f','💔','Порожній дім','Втратьте сім’ю'],['d_h','🚑','Швидка о третій ночі','Загоніть себе до лікарні'],['d_c','🎭','Чужі очі в дзеркалі','Продайте совість']];
const PEOPLE=['eng','gal','tch','spF','spM','spM2','ol','sa','gr','zhora','zhora2','vera','pastor','valera','tolik','cop','nat','john','doc','official','frM','frF','boss','dir','mil','box'];
const PNAME={eng:'Микола',gal:'Галина',tch:'Ірина',spF:'Люда',spM:'Сергій',spM2:'Віктор',ol:'Оля',sa:'Сашко',gr:'Бабуся Ганна',zhora:'Жора',zhora2:'Жора тверезий',vera:'Віра Петрівна',pastor:'Пастор',valera:'Валера «Бульдог»',tolik:'Толік',cop:'Олег з ринку',nat:'Банкірка Наталя',john:'Джон',doc:'Лікарка',official:'Інспектор',frM:'Кум Степан',frF:'Подруга Лариса',boss:'Начальник',dir:'Директорка школи',mil:'Дільничний',box:'Вітька'};
function sheet(kind){
 const el=$('#sheet'),b=el.querySelector('.sb');let h='';
 if(kind==='wis'){h=`<h2>📜 Книга мудрості</h2><p class="sm">Приповісті Соломона відкриваються вашими вчинками. ${P.wis.length} з ${SW.WIS.length}</p>`+
  [...SW.WIS].sort((a,b)=>P.wis.includes(b.id)-P.wis.includes(a.id)).map(w=>P.wis.includes(w.id)?`<div class="wi"><b>${w.ref}</b><p>${w.t}</p><p class="les">💡 ${w.l}</p></div>`:`<div class="wi lk"><b>???</b><p>Підказка: ${w.hint}</p></div>`).join('')}
 if(kind==='ppl'){h=`<h2>👥 Знайомства</h2><p class="sm">Люди, яких ви зустріли. ${PEOPLE.filter(k=>P.met.includes(k)).length} з ${PEOPLE.length}</p><div class="pg">`+
  PEOPLE.map(k=>P.met.includes(k)?`<div class="pp">${face(k,1)}<small>${PNAME[k]}</small></div>`:`<div class="pp lk"><span>?</span><small>???</small></div>`).join('')+`</div>`}
 if(kind==='end'){h=`<h2>🏆 Кінцівки</h2><p class="sm">${P.ends.filter(k=>EK.some(e=>e[0]===k)).length} з ${EK.length} · рідкісних подій ✨ ${P.gold.length} з ${SW.LIST.filter(c=>c.gold).length}</p>`+
  EK.map(([k,i,n,hint])=>`<div class="wi${P.ends.includes(k)?'':' lk'}"><b>${i} ${P.ends.includes(k)?n:'???'}</b><p>${P.ends.includes(k)?'Знайдено':'Підказка: '+hint}</p></div>`).join('')}
 b.innerHTML=h;el.hidden=false;el.scrollTop=0;
}

/* ---- нова партія ---- */
function start(hero,daily){
 RNG=daily?mulberry(+today().replace(/-/g,'')):null;
 {const d=today();if(P.day!==d){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);P.streak=P.day===y?P.streak+1:1;P.day=d;save()}}
 S={hero,mo:0,flags:{},warned:{},on:['m','f'],v:{m:50,f:55,h:60,c:60},d:0,used:{},last:{},q:[],tut:P.runs===0&&!daily,daily:!!daily,grid:[],ymin:100,cur:null};
 $('#menu').hidden=true;$('#end').hidden=true;$('#game').hidden=false;
 $('#dreamT').textContent=H[hero].dream;
 document.querySelectorAll('.k').forEach(el=>el.classList.remove('up','down','low','new'));
 showIntro();
}
function showIntro(){
 const h=H[S.hero];
 S.cur={id:'intro',w:S.hero,n:h.n+' · '+h.who,t:h.intro,L:h.iL,R:h.iR};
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
 if(S.used.u_d&&dreamNext.length&&S.mo-lastDream>=4&&rnd()<.45){S.lastDream=S.mo;return dreamNext[0]}
 const chainIds=new Set();SW.LIST.forEach(c=>{[c.L,c.R].forEach(o=>o.nx&&chainIds.add(o.nx[0]))});
 if(S.mo>=8&&!S.goldDone&&rnd()<.035){const win=[11,0,1].includes(S.mo%12);let g=SW.LIST.filter(c=>c.gold&&(!c.winter||win));const fresh=g.filter(c=>!P.gold.includes(c.id));if(fresh.length)g=fresh;if(g.length){S.goldDone=1;return g[Math.floor(rnd()*g.length)]}}
 let pool=SW.LIST.filter(c=>c.at===undefined&&!c.hero&&!c.gold&&!c.id.startsWith('u_')&&c.id!=='tut'&&c.id!=='rk'&&!chainIds.has(c.id)&&(!c.cond||c.cond(S)));
 pool=pool.filter(c=>c.rep?(S.last[c.id]===undefined||S.mo-S.last[c.id]>=c.rep):!S.used[c.id]);
 pool=pool.filter(c=>c.id!==S.prev);
 const vis=c=>[c.L,c.R].some(o=>S.on.some(k=>o[k]));
 pool=pool.filter(vis);
 if(!pool.length){pool=SW.LIST.filter(c=>c.rep&&c.id!==S.prev)}
 const fresh=pool.filter(c=>!S.used[c.id]);
 const from=fresh.length&&rnd()<.7?fresh:pool;
 return from[Math.floor(rnd()*from.length)];
}

/* ---- малювання ---- */
const face=(k,m)=>A.portrait(k,m)||A.portrait('gr',m);

function meters(prev){
 K.forEach(k=>{
  const el=$('#k_'+k),v=S.v[k];
  el.hidden=!S.on.includes(k);
  el.querySelector('.fill').style.height=v+'%';
  el.classList.toggle('low',v<=20);
  if(prev){el.classList.remove('up','down');if(prev[k]!==v){void el.offsetWidth;el.classList.add(v>prev[k]?'up':'down')}}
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
 $('#hint').textContent=S.res?tx(S.res):'';$('#hint').classList.toggle('res',!!S.res);S.res='';card.classList.remove('l','r');
 card.classList.toggle('gold',!!c.gold);
 {const k=who(c);if(k&&!P.met.includes(k)){P.met.push(k);save()}}
 dots(null);meters();
 const dk=$('#deck');dk.style.top=card.offsetTop+'px';dk.style.left=card.offsetLeft+'px';dk.style.width=card.offsetWidth+'px';dk.style.height=card.offsetHeight+'px';
 requestAnimationFrame(()=>{card.style.transition='';card.classList.add('in');setTimeout(()=>{card.classList.remove('in');if(P.runs===0&&S.mo<2){card.classList.add('wig');$('#hint').textContent='← тягни картку →';setTimeout(()=>card.classList.remove('wig'),1700)}},260)});
}
function dots(side){
 K.forEach(k=>{
  const d=$('#k_'+k+' .dot');
  const o=side?S.cur[side]:null,v=o&&o[k]&&S.on.includes(k)?Math.abs(o[k]):0;
  d.className='dot'+(v?(v>=15?' dbig':' dsm')+(o[k]>0?' dup':' ddn'):'');
 });
}

/* ---- вибір ---- */
function choose(side){
 if(busy||!S||S.over)return;busy=true;
 const c=S.cur,o=c[side];
 const card=$('#card');
 card.classList.add('fly');card.style.transform=`translate(${side==='L'?-140:140}vw,8vh) rotate(${side==='L'?-30:30}deg)`;
 beep(side==='L'?330:440,.12);buzz(12);
 setTimeout(()=>{busy=false;apply(c,o,side)},230);
}
function apply(c,o,side){
 const free=c.id==='tut'||c.id==='intro';
 if(!free)drift();
 const prev={...S.v};
 const ramp=1+S.mo/END_MONTH*RAMP; // з роками втрати болючіші
 K.forEach(k=>{if(o[k]&&S.on.includes(k)){const d=o[k]<0?Math.round(o[k]*ramp):o[k];S.v[k]=Math.max(0,Math.min(100,S.v[k]+d))}});
 if(o.unlock&&!S.on.includes(o.unlock)){S.on.push(o.unlock);S.fresh=o.unlock}
 if(o.set)S.flags[o.set]=1;
 if(o.d){S.d+=o.d;toast(S.d>=5?'★ Мрія здійснилась! Тепер — дожити до 2000-го':S.d===3?'★★★ Мрія почала приносити гроші':`★ Мрія ближче: ${Math.min(5,S.d)} з 5`)}
 if(o.nx)S.q.push([o.nx[0],S.mo+o.nx[1]]);
 S.used[c.id]=1;S.last[c.id]=S.mo;S.prev=c.id;if(c.gold&&!P.gold.includes(c.id)){P.gold.push(c.id);save()}
 S.res=o.r||'';
 (SW.WISON[c.id+':'+side]||[]).forEach(wisdom);
 if(!free)S.mo++;
 S.ymin=Math.min(S.ymin,...S.on.map(k=>S.v[k]));
 if(S.mo%12===0&&S.mo>0){S.grid.push(S.ymin);S.ymin=100}
 meters(prev);
 S.on.forEach(k=>{if(S.v[k]>35)S.warned[k]=0});
 const low=S.on.find(k=>S.v[k]<=20&&S.v[k]>0&&!S.warned[k]);
 if(low){S.warned[low]=1;toast(WARN[low],1)}
 const dead=S.on.find(k=>S.v[k]<=0);
  if(dead){S.over=1;beep(150,.5,'sawtooth',.06);buzz([60,40,60]);return setTimeout(()=>end(dead),700)}
 if(S.mo>=END_MONTH){S.over=1;return setTimeout(()=>end(null),500)}
 S.cur=pick();keep();
 const go=()=>{if(S.mo%12===0&&!S.yShown){S.yShown=1;return year()}S.yShown=0;render()};
 if(wisQ.length){const id=wisQ.shift();return wisShow(id,go)}
 go();
}

/* фонові зміни місяця — до вибору, щоб шкали реагували лише на рішення */
function drift(){
 if(S.mo<36&&S.v.m>1)S.v.m-=1;                       // купон тане
 if(S.d>=3)S.v.m=Math.min(100,S.v.m+(S.d>=5?2:1));  // мрія приносить дохід
 if(S.on.includes('h')&&S.mo>=36&&S.mo%4===0&&S.v.h>1)S.v.h-=1; // роки беруть своє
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
 else if(!dream&&S.v.m>=80&&S.v.f<35){title='Багатий, але сам';text='Гроші є, квартира повна речей. Тільки діти дзвонять рідко, а вечеряєте ви на самоті.';art=S.hero}
 else if(!dream&&S.v.c>=80&&S.v.f>=60){title='Добре ім’я';text='Ви не розбагатіли, але про вас кажуть: «На цю людину можна покластись». І вдома — тепло.';art=H[S.hero].spw}
 else if(dream&&S.v.c>=50){title='Мрія збулась';text=`${H[S.hero].dream} — тепер це правда. І вам не соромно дивитися людям в очі.`;art=S.hero}
 else if(dream){title='Мрія коштом совісті';text=`${H[S.hero].dream} — є. Але дехто з сусідів більше не вітається.`;art=S.hero}
 else{title='Вижили';text='Ви дожили до 2000 року. Мрія чекає — але ви вистояли, і родина поруч.';art=H[S.hero].spw}
 const score=S.mo*10+S.d*60+(dead?0:300)+Math.round((S.v.c+S.v.f)/2);
 const newRec=score>P.best;
 P.runs++;P.best=Math.max(P.best,score);
 const key=dead?'d_'+dead:dream?(S.v.c>=50?'dream':'dream_dirty'):title==='Багатий, але сам'?'alone':title==='Добре ім’я'?'name':'survive';
 const ew=dead?'w24_16':dream?'w13_12':'w3_5';const newW=!P.wis.includes(ew);if(newW){P.wis.push(ew);S.newWis=(S.newWis||[]).concat(ew)}
 const W=SW.WISBY[ew];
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
 $('#eE').innerHTML=`Кінцівки: ${EK.map(([k,i])=>P.ends.includes(k)?i:'<span class="q">?</span>').join(' ')}`;
 $('#eW').innerHTML=`<b>${W.ref}</b> «${W.t}»<span class="les">💡 ${W.l}</span>`;
 const nw=(S.newWis||[]).length;const lockW=SW.WIS.filter(w=>!P.wis.includes(w.id)&&w.on.length);const tip=lockW.length?lockW[Math.floor(Math.random()*lockW.length)].hint:'';
 $('#eN').innerHTML=(nw?`📜 Нових мудростей: <b>${nw}</b> · `:'')+`Книга: ${P.wis.length} з ${SW.WIS.length}`+(tip?`<br><small>Наступного разу: ${tip.toLowerCase()}</small>`:'');
}
const sq=v=>v>=40?'🟩':v>=20?'🟨':'🟥';
const grid=()=>S.grid.map(sq).join('')+'⬛'.repeat(Math.max(0,7-S.grid.length));
function share(){
 const t=`КУПОН '93 · ${S.daily?'🗓️ Виклик дня '+today()+' · ':''}${H[S.hero].n}\n${grid()}\n${$('#eT').textContent} · ${S.mo} міс.\n${location.href.split('#')[0]}`;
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
 $('#bWis').textContent=`📜 Мудрість ${P.wis.length}/${SW.WIS.length}`;$('#bPpl').textContent=`👥 Люди ${PEOPLE.filter(k=>P.met.includes(k)).length}/${PEOPLE.length}`;$('#bEnd').textContent=`🏆 Кінцівки ${P.ends.filter(k=>EK.some(e=>e[0]===k)).length}/${EK.length}`;$('#books').hidden=P.runs===0;
 {const all=SW.WIS,i=Math.floor(Date.now()/864e5)%all.length,w=all[i];$('#dayW').innerHTML=`<b>Мудрість дня · ${w.ref}</b>«${w.t}»<span class="les">💡 ${w.l}</span>`}
 $('#dailyB').innerHTML=`🗓️ Виклик дня${P.streak>1&&P.day===today()?` · 🔥 ${P.streak} дн. поспіль`:P.streak>0?` · 🔥 серія ${P.streak}`:''}<small>однакові картки для всіх сьогодні</small>`;$('#dailyB').hidden=P.runs===0;
 $('#best').textContent=P.best?`Рекорд: ${P.best} · партій: ${P.runs}`:'';
}

/* ---- свайп ---- */
function drag(){
 const card=$('#card');let x0=0,y0=0,dx=0,dy=0,on=false,id=null;
 const set=()=>{card.style.transform=`translate(${dx}px,${Math.abs(dx)*.06}px) rotate(${dx/18}deg)`;
  const side=dx<-30?'L':dx>30?'R':null;
  card.classList.toggle('l',side==='L');card.classList.toggle('r',side==='R');
  $('#hint').classList.remove('res');$('#hint').textContent=side?tx(S.cur[side].t):'';dots(side)};
 card.addEventListener('pointerdown',e=>{if(busy)return;on=true;id=e.pointerId;x0=e.clientX;y0=e.clientY;dx=0;dy=0;card.setPointerCapture(id);card.style.transition='none'});
 card.addEventListener('pointermove',e=>{if(!on)return;dx=e.clientX-x0;dy=e.clientY-y0;set()});
 const up=()=>{if(!on)return;on=false;card.style.transition='';
  if(Math.abs(dx)>Math.min(110,innerWidth*.22)&&Math.abs(dx)>Math.abs(dy)*1.2)choose(dx<0?'L':'R');
  else{dx=0;card.style.transform='';card.classList.remove('l','r');$('#hint').textContent='';dots(null)}};
 card.addEventListener('pointerup',up);card.addEventListener('pointercancel',up);
 const opt=side=>e=>{e.preventDefault();if(!busy)choose(side)};
 $('#optL').addEventListener('click',opt('L'));$('#optR').addEventListener('click',opt('R'));
 ['optL','optR'].forEach(i=>{const b=$('#'+i),s=i==='optL'?'L':'R';
  b.addEventListener('mouseenter',()=>{if(!busy){dots(s);$('#hint').textContent=''}});
  b.addEventListener('mouseleave',()=>dots(null))});
 document.addEventListener('keydown',e=>{if($('#game').hidden)return;
  if(e.key==='ArrowLeft')choose('L');if(e.key==='ArrowRight')choose('R')});
}

/* ---- старт ---- */
document.addEventListener('click',e=>{
 const h=e.target.closest('[data-h]');if(h&&!h.disabled){start(h.dataset.h);return}
 if(e.target.closest('#againB'))start(S.hero);
 if(e.target.closest('#toMenuB'))menu();
 if(e.target.closest('#contB'))resume();
 if(e.target.closest('#dailyB'))start(P.heroes[Math.floor(Date.now()/864e5)%P.heroes.length],1);
 const sb=e.target.closest('[data-sheet]');if(sb)sheet(sb.dataset.sheet);
 if(e.target.closest('#sheetX'))$('#sheet').hidden=true;
 if(e.target.closest('#menuB')){keep();menu()}
 if(e.target.closest('#shareB'))share();
});
drag();menu();
window.SWG={ramp:v=>RAMP=v,get:()=>S,choose,start,P:()=>P};
})();
