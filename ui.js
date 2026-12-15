/* КУПОН '93 — інтерфейс */
{
const $=q=>document.querySelector(q);
const {fmt,R}=G.u;
const SAVE='kupon93_v4',META='kupon93_meta';
let S=null,prev={},qty=1,exAmt={buy:'',sell:''},hintI=0,autoRun=null,quiet=false;
G.tab='acts';
let AC=null;
const sfx=type=>{if(meta.mute||quiet)return;try{if(navigator.vibrate){const v={bad:40,coin:8,fan:[20,40,20]}[type];if(v)navigator.vibrate(v)}}catch(e){}try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime;
 const tone=(f,d,st,tp,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=tp||'square';o.frequency.setValueAtTime(f,t+(st||0));g.gain.setValueAtTime(v||.035,t+(st||0));g.gain.exponentialRampToValueAtTime(.0001,t+(st||0)+d);o.connect(g);g.connect(AC.destination);o.start(t+(st||0));o.stop(t+(st||0)+d+.03)};
 const noise=(d,v)=>{const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=v;s.buffer=b;s.connect(g);g.connect(AC.destination);s.start(t)};
 ({click:()=>tone(520,.04,0,'square',.018),coin:()=>{tone(988,.07,0,'square',.03);tone(1319,.16,.06,'square',.03)},
  week:()=>{noise(.12,.025);tone(523,.11,.1,'triangle',.05);tone(659,.11,.21,'triangle',.05);tone(784,.22,.32,'triangle',.05)},
  bad:()=>{tone(196,.22,0,'sawtooth',.03);tone(147,.32,.16,'sawtooth',.03)},good:()=>{tone(784,.09,0,'triangle',.05);tone(1047,.2,.09,'triangle',.05)},
  fan:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,i*.11,'triangle',.05)),tv:()=>noise(.18,.03)})[type]()}catch(e){}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
let meta=ls.get(META)||{ach:{},runs:[],won:{}};
const saveMeta=()=>ls.set(META,meta);
const save=()=>{if(S&&!S.over)ls.set(SAVE,S)};
function toast(t,cls){if(quiet)return;if(cls==='ach')sfx('fan');const e=$('#toast');e.innerHTML=t;e.className='toast on '+(cls||'');clearTimeout(toast.h);toast.h=setTimeout(()=>e.className='toast',cls?3600:2800)}
const unlockedNow=[];
function unlock(id){if(meta.ach[id])return;const a=G.ACH.find(x=>x[0]===id);if(!a)return;meta.ach[id]=Date.now();saveMeta();unlockedNow.push(a[1]);toast(`<b>Досягнення:</b> ${a[1]}`,'ach')}
function checkAch(){if(!S)return;for(const a of G.ACH)if(a[3]&&!meta.ach[a[0]]&&a[3](S))unlock(a[0]);while(S.newAch.length)unlock(S.newAch.shift());
 const gd=G.checkGoals();gd.forEach(t=>{G.log(t);toast(t,'goal')});
 while(S.newMsg.length){const m=S.newMsg.shift();G.log(m);toast(m,'goal')}}
const snap=()=>({usd:S.usd+S.cash/S.rate,food:S.food,fuel:S.fuel,hp:S.hp,mood:S.mood,heat:S.heat,ties:S.ties,repB:S.repB,repC:S.repC,repH:S.repH,edu:S.edu,en:S.en});
const DN={usd:['$',1],food:['їжа',0],fuel:['паливо',0],hp:["здоров'я",0],mood:['настрій',0],heat:['увага',0],ties:["зв'язки",0],repB:['ділова',0],repC:['кримінал',0],repH:['порядність',0],edu:['освіта',0],en:['сили',0]};
function deltas(a,b){const out=[];for(const k in DN){let d=b[k]-a[k];if(k==='usd'){if(Math.abs(d)<.5)continue;d=Math.round(d)}else if(!d)continue;
 const good=k==='heat'||k==='repC'?d<0:d>0;out.push(`<span class="dl ${good?'up':'dn'}">${k==='usd'?(d>0?'+':'−')+G.usdC(Math.abs(d)):`${DN[k][0]} ${d>0?'+':'−'}${Math.abs(d)}`}</span>`)}
 return out.length?`<div class="dls">${out.join('')}</div>`:''}
function res(r,before){if(!r)return;if(typeof r==='string')toast(esc(r));else if(r.t){const d=before?deltas(before,snap()):'';toast(esc(r.t)+d)}after()}
function after(){G.norm();checkAch();save();render()}

/* ---------- СЦЕНА ---------- */
function scene(){
 const se=G.season(S.w),w=S.w,y=G.yearOf(w);
 const sky={winter:['#55667f','#c6d0dc'],spring:['#6f9fd1','#e6eef2'],summer:['#3f86d6','#f3e6c0'],autumn:['#7a6b8f','#f0b37c']}[se];
 const ground={winter:'#e9eef3',spring:'#7fa05a',summer:'#8ca34f',autumn:'#9b7a45'}[se];
 let win='',seed=w*7+3;
 for(let f=0;f<5;f++)for(let c=0;c<9;c++){seed=(seed*9301+49297)%233280;const lit=seed/233280<(.22+S.mood/240);const ours=f===2&&c===4;
  win+=`<rect x="${128+c*19}" y="${22+f*17}" width="10" height="10" rx="1" fill="${ours?(S.home.euro?'#ffe9a8':S.hp>30?'#ffd35c':'#7a6a3a'):lit?'#f6d67a':'#3a3f4a'}"${ours?' stroke="#ff5b4c" stroke-width="1.5" data-egg="win" style="cursor:pointer"':''}/>`}
 const snow=se==='winter'?`<g class="snow" fill="#fff" opacity=".85">${Array.from({length:26},(_,i)=>`<circle cx="${(i*37)%400}" cy="${(i*13)%40-10}" r="${1+i%2}" style="animation-duration:${4+i%5}s;animation-delay:-${i%7}s"/>`).join('')}</g>`:'';
 const tree=(x,h)=>`<g transform="translate(${x} 0)"><rect x="-2" y="${118-h}" width="4" height="${h}" fill="#4a3a2a"/>${se==='winter'?'':`<circle cy="${118-h}" r="${h*.55}" fill="${se==='autumn'?'#d27a2c':'#3f7a3a'}"/>`}</g>`;
 const k=S.biz.kiosk||0;
 const kiosk=!k?'':k===1?`<g transform="translate(22 86)"><rect width="58" height="36" fill="#2f5d8a"/><rect y="-8" width="62" height="10" x="-2" fill="#c8231a"/><text x="29" y="0" fill="#fff" font-size="7" text-anchor="middle" font-family="Russo One">ЛАРЬОК</text><rect x="6" y="8" width="46" height="16" fill="#f6d67a"/><rect x="10" y="12" width="6" height="12" fill="#c8231a"/><rect x="19" y="14" width="6" height="10" fill="#2a7"/><rect x="28" y="11" width="6" height="13" fill="#fff"/></g>`
  :`<g transform="translate(8 72)"><rect width="96" height="50" fill="${k===3?'#e8e4da':'#d9cdb4'}"/><rect y="-10" width="96" height="12" fill="${k===3?'#1f7a4c':'#c8231a'}"/><text x="48" y="-1" fill="#fff" font-size="8" text-anchor="middle" font-family="Russo One">${k===3?'МІНІМАРКЕТ':'ПРОДУКТИ 24'}</text><rect x="8" y="10" width="34" height="26" fill="#9fd0f0"/><rect x="54" y="10" width="34" height="40" fill="#5a4636"/><rect x="58" y="14" width="26" height="20" fill="#9fd0f0"/></g>`;
 const c=S.biz.car||0;
 const car=!c?'':`<g transform="translate(305 104)"><rect y="4" width="62" height="13" rx="3" fill="${c===1?'#b8352b':c===2?'#2a4f7a':'#f2c230'}"/><path d="M12 4 L20 -6 H44 L52 4Z" fill="${c===1?'#b8352b':c===2?'#2a4f7a':'#f2c230'}"/><path d="M18 3 L23 -3 H31 V3Z M34 3 V-3 H42 L47 3Z" fill="#cfe3f0"/>${c===3?'<rect x="26" y="-11" width="12" height="5" fill="#111"/><rect x="28" y="-10" width="3" height="3" fill="#fff"/><rect x="33" y="-10" width="3" height="3" fill="#fff"/>':''}<circle cx="14" cy="18" r="5" fill="#222"/><circle cx="48" cy="18" r="5" fill="#222"/></g>`;
 const v=S.biz.video||0;
 const video=!v?'':`<g transform="translate(128 104)"><rect width="62" height="14" fill="#111"/><text x="31" y="10" fill="${v===3?'#5ef0ff':'#ff5b4c'}" font-size="8" text-anchor="middle" font-family="Russo One">${['','ВІДЕО','ПРОКАТ','КОМП-КЛУБ'][v]}</text></g>`;
 const cafe=S.biz.cafe?`<g transform="translate(232 102)"><rect width="62" height="16" fill="#5a1f3a"/><text x="31" y="11" fill="#ffd35c" font-size="8" text-anchor="middle" font-family="Russo One">${S.biz.cafe>1?'РЕСТОРАН':'КАФЕ-БАР'}</text></g>`:'';
 const gas=S.biz.gas?`<g transform="translate(352 60)"><rect width="44" height="6" fill="#c8231a"/><rect x="4" y="6" width="4" height="40" fill="#666"/><rect x="36" y="6" width="4" height="40" fill="#666"/><rect x="16" y="30" width="12" height="18" fill="#ddd"/><text x="22" y="5" fill="#fff" font-size="5" text-anchor="middle" font-family="Russo One">АЗС</text></g>`:'';
 const sat=S.home.sat?`<g transform="translate(212 48)"><ellipse cx="0" cy="0" rx="6" ry="7" fill="#ddd" transform="rotate(-30)"/><rect x="-1" y="4" width="2" height="6" fill="#888"/></g>`:'';
 const pyr=Object.keys(S.pyr).find(k=>!S.pyr[k].dead);
 const sign=pyr?`<g transform="translate(330 70)"><rect width="60" height="22" fill="#f6d67a" stroke="#7a5a10"/><text x="30" y="9" font-size="6" text-anchor="middle" fill="#5a3c00" font-family="Russo One">${pyr==='kolos'?'ЗОЛОТИЙ':'СЛАВА-'}</text><text x="30" y="18" font-size="6" text-anchor="middle" fill="#5a3c00" font-family="Russo One">${pyr==='kolos'?'КОЛОС 16%':'КАПІТАЛ 8,5%'}</text></g>`:'';
 const bill=y>=1995?`<g transform="translate(12 18)"><rect width="84" height="30" fill="#fff" stroke="#333"/><rect x="40" y="30" width="4" height="40" fill="#555"/><text x="42" y="13" font-size="7" text-anchor="middle" fill="#c8231a" font-family="Russo One">${y>=1997?'МОБІЛЬНИЙ ЗВ\'ЯЗОК':y>=1996?'ПЕЙДЖЕРИ':'ГОРІЛКА «НАША»'}</text><text x="42" y="23" font-size="6" text-anchor="middle" fill="#333" font-family="PT Sans">${y>=1997?'майбутнє вже тут':y>=1996?'будь на зв\'язку':'як за Союзу'}</text></g>`:'';
 return `<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Двір панельки, ${G.SEAS[se].toLowerCase()} ${y}"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="bd" x1="0" x2="1"><stop offset="0" stop-color="#8e8c88"/><stop offset=".7" stop-color="#a9a6a0"/><stop offset="1" stop-color="#77756f"/></linearGradient></defs>
 <rect width="400" height="150" fill="url(#sk)"/><rect x="0" y="60" width="70" height="60" fill="#6f7a86" opacity=".45"/><rect x="330" y="40" width="80" height="80" fill="#6f7a86" opacity=".4"/>
 ${bill}<rect x="118" y="14" width="184" height="106" fill="url(#bd)"/><rect x="118" y="14" width="184" height="3" fill="#cfcbc3"/><rect x="296" y="14" width="6" height="106" fill="#000" opacity=".15"/>
 ${win}${sat}<rect x="200" y="108" width="20" height="12" fill="#3a2f25"/><rect y="118" width="400" height="32" fill="${ground}"/><rect y="118" width="400" height="2" fill="#000" opacity=".12"/>
 <rect x="300" y="10" width="7" height="30" fill="#6f7a86" opacity=".8"/>${G.ART.smoke(303,8,'#e6e4de')}${tree(108,26)}${tree(316,22)}${kiosk}${video}${cafe}${car}${gas}${sign}${snow}</svg>`;
}

/* ---------- ГОЛОВНИЙ ЕКРАН ---------- */
function stat(id,label,val,sub,bar,bad){return `<div class="st" data-s="${id}" data-info="${id}"><small>${label}</small><span>${val}</span>${sub?`<em>${sub}</em>`:''}${bar!=null?`<div class="bar${bad?' bad':''}"><i style="width:${bar}%"></i></div>`:''}</div>`}
const RELN=()=>({sp:G.CHARS[S.ch].spouse,ol:'Оля',sa:'Сашко',gr:'бабуся Ганна',fr:'друзі'});
const gauge=(id,info,label,val,sub,bar,lvl,extra)=>`<div class="ga ga-${id} ${lvl||''}" data-info="${info}" data-s="g_${id}"><div class="gl"><small>${label}</small><b>${val}</b></div>${bar!=null?`<div class="bar${lvl==='bad'?' bad':''}"><i style="width:${Math.max(3,bar)}%"></i></div>`:''}${extra||''}<em>${sub}</em></div>`;
function hud(pct){
 const liq=S.usd+S.cash/S.rate,mx=G.maxEn(),cashU=S.cash/S.rate,iG=G.isGrn();
 const bills=Math.min(6,Math.max(cashU>.5?1:0,Math.ceil(Math.log10(Math.max(1,S.cash))/1.2)));
 const melt=!iG&&pct>0&&cashU>1;
 const stack=`<div class="bills ${melt&&meltW!==S.w?'melt':''}" aria-hidden="true">${Array.from({length:bills},(_,i)=>`<i style="--i:${i}"></i>`).join('')}${S.usd>=1?'<i class="usd"></i>':''}</div>`;meltW=S.w;
 const msub=melt?`${G.cmp(S.cash)} ${G.cur()} <span class="bad">тануть ${pct.toFixed(1)}%/тиж</span>`:S.bank||S.loan?`${S.bank?'у банку '+G.usdC(S.bank):''}${S.loan?' · борг '+G.usdC(S.loan):''}`:`${G.cmp(S.cash)} ${G.cur()} + ${G.usdC(S.usd)}`;
 const rn=RELN(),worst=Object.keys(S.rel).sort((a,b)=>S.rel[a]-S.rel[b])[0],relAvg=Math.round(Object.values(S.rel).reduce((a,b)=>a+b,0)/5),famH=Math.round((S.mood+relAvg)/2);
 const fsub=S.rel[worst]<35?`<span class="bad">${rn[worst]} віддаляється</span>`:famH>=75?`у домі тепло`:famH>=45?`втомлені, але разом`:`<span class="bad">вдома холодно</span>`;
 const fw=Math.floor(S.food/4),bi=G.burnInfo?G.burnInfo():null;
 const hsub=fw<1?`<span class="bad">їжа закінчилась!</span>`:G.season(S.w)==='winter'&&S.fuel<3?`<span class="bad">мало палива</span>`:bi?`<span class="${bi[1]==='bad'?'bad':'warn'}">${bi[0]}</span>`:`їжі на ${fw} тиж`;
 const pr=S.repC>=45&&S.heat>=60,rk=Math.max(S.heat,pr?90:0);
 const rw=rk>=75?['Критично','bad']:rk>=50?['Небезпечно','bad']:rk>=25?['Неспокійно','warn']:['Спокійно',''];
 const rsub=pr?`<span class="bad">ризик арешту</span>`:S.roof?`криша: ${S.roof==='band'?'бригада':'міліція'}`:G.nBiz()?`без «криші»`:`ви нікому не цікаві`;
 const D=G.DREAMS&&G.DREAMS[S.ch],dp=D?Math.round(G.dreamP()*100):0;
 const gls=S.goals.slice().sort((a,b)=>a.dl-b.dl),g0=gls[0],gdone=S.goals.filter(g=>G.goalProg(g)>=1).length;
 return `<div class="gas">${gauge('money','cash','Гроші',G.usdC(liq),msub,null,'',stack)}${gauge('fam','mood',"Сім'я",famH,fsub,famH,famH<35?'bad':famH<50?'warn':'')}${gauge('hp','hp',"Здоров'я",S.hp,hsub,S.hp,S.hp<35?'bad':S.hp<55?'warn':'')}${gauge('risk','heat','Ризик',rw[0],rsub,rk,rw[1])}</div>
 <div class="hrow"><div class="enrow" data-s="en" data-info="en"><small>Сили</small><div class="en">${Array.from({length:Math.max(mx,S.en)},(_,i)=>`<i class="${i<S.en?'':'off'}"></i>`).join('')}</div></div>${S.mode!=='full'?`<button class="dream" data-mission><small>Мета · ще ${Math.max(0,Math.ceil((S.endW-S.w+1)/(S.fast?2:1)))} ${S.fast?'ходів':'тиж.'}</small><b>Пережити 1993 рік</b><div class="bar"><i style="width:${Math.min(100,Math.round(S.w/S.endW*100))}%"></i></div></button>`:D?`<button class="dream" data-mission><small>Мрія · до 1999 ще ${Math.max(0,1999-G.yearOf(S.w))} р.</small><b>${D.n}</b><div class="bar"><i style="width:${dp}%"></i></div></button>`:''}</div>
 ${g0?`<button class="goalline" data-more><span><b>Завдання ${gdone}/${S.goals.length}</b> · ${G.goalText(g0)}</span><em>${g0.dl-S.w<=1?'останній тиждень':'ще '+(g0.dl-S.w)+' тиж'}</em></button>`:''}
 <button class="morebtn" data-more aria-expanded="${!!meta.more}">${meta.more?'Згорнути ▴':'Запаси, репутація, статус і всі завдання ▾'}</button>`;
}
let meltW=0,lastLiq=null;
const mini=(n,v,bad,k)=>`<div class="mini" data-info="${k}"><small>${n}</small><div class="bar${bad?' bad':''}"><i style="width:${v}%"></i></div><b>${v}</b></div>`;
function render(){
 if(!S)return;
 const w=Math.min(S.w,G.LAST),y=G.yearOf(w);
 const pct=(S.rate/S.lastRate-1)*100;
 $('#scene').innerHTML=scene()+`<div class="ticker">$1 = ${G.cmp(S.rate)} ${G.cur()}${S.w>1?`<em class="${pct<0?'dn':''}">${pct>=0?'▲':'▼'} ${Math.abs(pct).toFixed(1)}%</em>`:''}</div><div class="ticker r">Статок ${G.usdC(G.worth())}</div><div class="me" data-info="mood" title="Ваш персонаж: настрій сім'ї">${G.ART.portrait(S.ch,G.ART.moodOf(S))}</div><div class="ticker d"><b>${y}, тиждень ${G.wyOf(w)}</b> · ${G.dateOf(w)}${S.city&&S.city!=='home'?' · '+G.cityR().n:''}</div>`;
 $('#news').innerHTML=`<b class="tvl">НОВИНИ</b><span>${esc(S.news||'')}</span>`;$('#news').dataset.info='news';
 $('#mod').innerHTML=S.mod?`<b>Особливість тижня — ${S.mod.t}:</b> ${S.mod.d}`:'';$('#mod').hidden=!S.mod;$('#news').classList.toggle('solo',!S.mod);
 const H=S.hints?G.hints():[];
 $('#hint').hidden=!H.length;if(H.length){hintI%=H.length;$('#hint').innerHTML=`<b>Порада</b><span>${H[hintI]}</span>${H.length>1?`<button class="lnk" data-hintnext>ще ${H.length-1}</button>`:''}`}
 const winter=G.season(w)==='winter',mx=G.maxEn();
 $('#hud').innerHTML=hud(pct);
 {const liq=S.usd+S.cash/S.rate,el=document.querySelector('.ga-money .gl b');if(el&&lastLiq!=null&&Math.abs(liq-lastLiq)>=.5&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const a=lastLiq,t0=performance.now();el.classList.add(liq>a?'up':'dn');(function tk(t){const k=Math.min(1,(t-t0)/600),e=1-Math.pow(1-k,3);if(!el.isConnected)return;el.textContent=G.usdC(a+(liq-a)*e);if(k<1)requestAnimationFrame(tk);else el.classList.remove('up','dn')})(t0)}lastLiq=liq}
 $('#more').hidden=!meta.more;
 const vals={cash:S.cash,usd:S.usd,food:S.food,fuel:S.fuel,hp:S.hp,mood:S.mood,heat:S.heat,ties:S.ties};
 const tier=G.TIERS[G.tier(S.ties)][1];
 $('#stats').innerHTML=stat('food','Їжа, пайків',S.food,`на ${Math.floor(S.food/4)} тиж`)+
  stat('fuel','Паливо',S.fuel,winter?'зима: потрібно':'')+
  stat('heat','Увага рекету',S.heat,'',S.heat,true)+stat('ties',`Зв'язки`,S.ties,tier)+
  (S.bank||S.loan?stat('usd','Банк і борги',S.bank?G.usdC(S.bank):'—',S.loan?'борг '+G.usdC(S.loan):''):'');
 for(const k in vals){const el=document.querySelector(`[data-s="${k}"]`);if(el&&prev[k]!=null&&prev[k]!==vals[k]){const up=k==='heat'?vals[k]<prev[k]:vals[k]>prev[k];el.classList.add('flash');if(!up)el.classList.add('dn')}}
 prev=vals;
 const rk=S.rank,nx=G.RANKS[rk+1],wv=G.worth();
 const rp=nx?Math.max(0,Math.min(100,(wv-G.RANKS[rk][0])/(nx[0]-G.RANKS[rk][0])*100)):100;
 $('#reps').innerHTML=`<div class="rank" data-info="rank"><small>Статус</small><b>${G.RANKS[rk][1]}</b><div class="bar"><i style="width:${rp}%"></i></div><em>${nx?`до «${nx[1]}» — ${G.usdC(nx[0])}`:'вершина'}</em></div>`+
  mini('Ділова',S.repB,0,'repB')+mini(S.repC>=45?'Кримінал · ризик суду':'Кримінал',S.repC,true,'repC')+mini('Порядність',S.repH,0,'repH')+mini('Освіта дітей',S.edu,0,'edu');
 $('#goals').innerHTML=`<div class="gh" data-info="goals"><b>Завдання</b><small>нагорода — долари й бонус</small></div>`+S.goals.map(g=>{const p=Math.round(G.goalProg(g)*100),left=g.dl-S.w;
  return `<div class="goal"><div><span>${G.goalText(g)}</span><small>${G.usd(g.rew)} + ${G.goalBonus(g)} · ${left<=1?'<b class="bad">останній тиждень</b>':`ще ${left} тиж`}</small></div><div class="bar"><i style="width:${p}%"></i></div></div>`}).join('');
 const badge={biz:S.orders.length};
 if(S.prog){S.tabsOn=S.tabsOn||{};for(const [t,f,n,d] of TABU){if(!S.tabsOn[t]&&f(S)){S.tabsOn[t]=1;if(S.w>1)setTimeout(()=>toast(`<b>Нова вкладка: ${n}</b><br>${d}`,'goal'),600)}}if(G.tab!=='acts'&&!S.tabsOn[G.tab])G.tab='acts'}
 document.querySelectorAll('#tabs button').forEach(b=>{const lk=!!S.prog&&b.dataset.t!=='acts'&&!(S.tabsOn||{})[b.dataset.t];b.hidden=false;b.classList.toggle('lock',lk);b.title=lk?'Відкриється згодом — або натисніть, щоб відкрити зараз':'';b.setAttribute('aria-selected',b.dataset.t===G.tab);const n=badge[b.dataset.t];b.querySelector('i').textContent=n?n:''});
 $('#panel').innerHTML={acts:pActs,market:pMarket,biz:pBiz,money:pMoney,family:pFamily,log:pLog}[G.tab]();
 $('#endBtn').textContent=S.en>0?`Кінець тижня ▶  (сил: ${S.en})`:'Кінець тижня ▶';
 renderModal();
 if(!S.modal&&!autoRun){if(S.tut!=null)tutShow();else tipTick()}else if(popOn&&S.modal)unpop();
}
const sec=(h,p,body,cls)=>`<div class="sec ${cls||''}"><h3>${h}</h3>${p?`<p>${p}</p>`:''}${body||''}</div>`;
const btn=(attr,label,cls,dis)=>`<button class="btn ${cls||''}" ${attr} ${dis?'disabled':''}>${label}</button>`;
const row=(nm,sub,btns)=>`<div class="row"><span class="nm">${nm}${sub?`<small>${sub}</small>`:''}</span>${btns?`<span class="bts">${btns}</span>`:''}</div>`;

function actCard(a){const why=(S.en<a.c?'Немає сил':null)||(a.ok&&a.ok());const lock=a.net&&S.ties<a.net;
 return `<button class="act ${lock?'locked':''} ${a.net?'net':''} ${a.sig?'sig':''}" data-act="${a.id}" ${why?'disabled':''}><b>${a.n()}</b><p>${a.d()}</p><span class="cost">${'●'.repeat(a.c)} ${a.c} сила${why?' · '+why:''}</span></button>`}
function nowList(){const L=[],y=G.yearOf(S.w),ra=Object.values(S.rel).reduce((a,b)=>a+b,0)/5,bi=G.burnInfo&&G.burnInfo();
 const can=id=>{const a=G.ACTS.find(x=>x.id===id);return a&&(!a.vis||a.vis())&&S.en>=a.c&&!(a.ok&&a.ok())};
 const add=(t,why,attr)=>{if(L.length<3&&!L.some(x=>x.t===t))L.push({t,why,attr})};
 if(!S.auto&&S.food<4)add(`Купити їжу`,`їжі менше ніж на тиждень`,'data-shop="food,4"');
 if(S.hp<40&&can('rest'))add(`Відлежатися`,`здоров'я ${S.hp} — ще трохи, і ви зляжете`,'data-act="rest"');
 if((S.mood<45||ra<35||(bi&&bi[1]==='bad'))&&can('family'))add(`Вечір з родиною`,bi?`ви виснажені, а рідні чекають`:`сім'ї бракує вас`,'data-act="family"');
 if(Object.keys(G.GOODS).some(k=>S.inv[k]>0)&&!S.bazaar&&!S.abroad&&can('bazaar'))add(`Стати на базарі`,`у вас є товар на продаж`,'data-act="bazaar"');
 if(S.orders.some(o=>S.inv[o.g]>=o.q))add(`Виконати замовлення`,`товар уже є — клієнт заплатить більше`,'data-t="biz"');
 if(y<1996&&S.cash/S.rate>25)add(`Обміняти купони на долари`,`купони тануть щотижня`,'data-t="money"');
 for(const k in G.BIZ){const nx=G.bizNext(k);if(nx&&!nx.why&&S.usd>=nx.c*1.1&&S.usd>150){add(`Відкрити «${nx.L.n}»`,`вистачає грошей — це щотижневий дохід`,'data-t="biz"');break}}
 {const la=G.legacyAvail?G.legacyAvail().filter(l=>!(S.legacy&&S.legacy[l.id])&&S.usd>=l.c*1.3):[];if(la.length&&G.yearOf(S.w)>=1996)add(`Справа життя: ${la[0].n}`,`вистачає грошей — це лишиться після вас`,'data-t="family"')}
 if(can('sig')){const x=G.SIG[S.ch][1];add(`${G.SIG[S.ch][0]} ★`,`фірмова дія: ${(typeof x==='function'?x(S):x).replace(/^./,c=>c.toLowerCase())}`,'data-act="sig"')}
 if(G.nBiz()&&can('manage')&&!S.manage)add(`Об'їхати свої точки`,`дохід справ ×1,25 цього тижня`,'data-act="manage"');
 const ca=G.CHARS[S.ch].act;if(ca&&can(ca))add(G.ACTS.find(x=>x.id===ca).n(),`ваш власний заробіток`,`data-act="${ca}"`);
 if(can('job'))add(G.ACTS.find(x=>x.id==='job').n(),`зарплата, якщо пощастить`,'data-act="job"');
 if(S.edu<55&&can('kids'))add(`Уроки з дітьми`,`освіта дітей падає`,'data-act="kids"');
 if(can('dacha'))add(`Дача`,`їжа чи паливо без грошей`,'data-act="dacha"');
 return L}
const grp=(id,h,body)=>`<section class="grp" data-grp="${id}"><h4 class="gh4">${h}</h4>${body}</section>`;
const TABU=[['market',s=>s.w>=2,`Базар`,`купуйте дешевше, продавайте дорожче`],['family',s=>s.w>=3,`Сім'я`,`діти, дім і що робить рідних щасливими`],['money',s=>s.w>=4||s.cash/s.rate>40,`Гроші`,`обмін купонів на долари й банк — купони тануть щотижня`],['biz',s=>s.w>=6||(s.orders||[]).length>0,`Справи`,`замовлення й власний бізнес`],['log',s=>s.w>=8,`Журнал`,`історія, досягнення й колекції`]];
const UNL=[['net',s=>s.w>=5||s.ties>=3,`Нетворкінг`,`зв'язки дають дохід, знижки й захист — вкладка «Дії»`],['trip',s=>s.w>=8||s.usd>=40,`Поїздки за кордон`,`човником до Польщі й Туреччини — вкладка «Дії»`],['fun',s=>s.w>=4,`Ярмарок і ігри`,`раз на тиждень — ярмарок у ДК і міні-ігри`],['stk',s=>Object.keys(s.stk||{}).length>0,`Вкладиші «Турбо»`,`колекція — у вкладці «Журнал»`]];
function unl(){const o={};S.unl=S.unl||{};for(const [k,f,n,d] of UNL){const v=S.unl[k]||(f(S)?1:0);if(v&&!S.unl[k]){S.unl[k]=1;if(S.w>1)setTimeout(()=>toast(`<b>Відкрито: ${n}</b><br>${d}`,'goal'),300)}o[k]=v}return o}
function pActs(){
 const cc=G.coffeeCost();
 const sup=`<div class="supply"><span>Запаси</span>${btn('data-shop="food,4"',`Їжа +4 · ${G.moneyC(G.loc(G.foodUSD()*4))}`)}${btn('data-shop="fuel,2"',`Паливо +2`)}${btn('data-coffee',`Кава: +1 сила · ${G.usd(cc)}`,'',S.coffeeW===S.w)}<label class="tog"><input type="checkbox" data-auto ${S.auto?'checked':''}> Автозакупівля їжі й палива</label></div>`;
 const vis=G.ACTS.filter(a=>!a.vis||a.vis());
 const FAM=['kids','family','rest','charity'];const work=vis.filter(a=>!a.net&&!FAM.includes(a.id)),fam=vis.filter(a=>FAM.includes(a.id)),net=vis.filter(a=>a.net);
 const nextNet=net.find(a=>S.ties<a.net);
 const trips=G.tripActs().map(k=>{const t=G.TRIPS[k],c=G.tripCost(k);const why=S.en<3?'Потрібно 3 сили':S.usd<c?`Потрібно ${G.usd(c)} готівкою`:S.abroad||S.bazaar?'Цього тижня вже зайняті':null;
  return `<button class="act trip" data-trip="${k}" ${why?'disabled':''}><b>${t.n}</b><p>Квиток ${G.usd(c)}${S.biz.travel?' (знижка агенції)':''}. ${t.d}</p><span class="cost">●●● 3 сили, тиждень${why?' · '+why:''}</span></button>`}).join('');
 const fs=S.flags.freeSpin||0;
 const wheel=`<div class="wheelrow"><div><b>Ярмарок у ДК</b><small>Раз на тиждень: поставити прилавок, допомогти організаторам, познайомитися з людьми. Без ставок і квитків — лише 1 сила. Порядність підвищує шанс на грамоту й головний приз.</small></div>${btn('data-wheel',S.wheelW===S.w?'Уже були':fs?'Запрошення (без сил)':`Піти · 1 сила`,'pri',S.wheelW===S.w||(!fs&&S.en<1))}</div>`;
 const mgw=S.mgW||{};
 const mgs=`<h4 class="gh4">Ігри</h4><div class="grid"><button class="act" data-mgweek="catch" ${S.en<1||mgw.catch===S.w?'disabled':''}><b>Ігровий автомат «Картата сумка»</b><p>Аркада: ловіть товар, тікайте від митника. Кожні 100 очок — долари; 400+ — вкладиш «Турбо».</p><span class="cost">● 1 сила · раз на тиждень${mgw.catch===S.w?' · уже грали':''}</span></button><button class="act" data-mgweek="memory" ${S.en<1||mgw.memory===S.w?'disabled':''}><b>«Пам'ятка» з Сашком</b><p>Знайдіть пари вкладишів. Стосунки з Сашком, освіта дітей і настрій — тим більше, чим швидше.</p><span class="cost">● 1 сила · раз на тиждень${mgw.memory===S.w?' · уже грали':''}</span></button></div>`;
 const NL=nowList();
 const now=NL.length?`<div class="now"><div class="nowh">Що зробити зараз</div>${NL.map(x=>`<button class="nowb" ${x.attr}><b>${x.t}</b><small>${x.why}</small></button>`).join('')}</div>`:'';
 const U=unl();
 return now+sup+grp('work','Заробіток',`<div class="grid">${work.map(actCard).join('')}</div>`,true)+
  grp('fam',"Сім'я і громада",`<div class="grid">${fam.map(actCard).join('')}</div>`,S.w<30)+
  (!U.net?'':grp('net',`Нетворкінг <small>${S.ties} зв'язків · «${G.TIERS[G.tier(S.ties)][1]}»${nextNet?` · наступний рівень з ${nextNet.net}`:''}</small>`,`<div class="grid">${net.map(actCard).join('')}</div>`,false))+
  (!U.trip?'':grp('trip','Поїздки за кордон',`<div class="grid">${trips}</div>`,false))+
  (!U.fun?'':grp('fun','Ярмарок і ігри',wheel+mgs.replace('<h4 class="gh4">Ігри</h4>',''),false));
}
const QTY=[1,5,10,25,50,100,'max'];
const qOf=(k,dir)=>qty==='max'?(dir>0?G.maxBuy(k):S.inv[k]):qty;
function pMarket(){
 const chips=`<div class="chips"><span>Кількість:</span>${QTY.map(q=>`<button class="chip ${qty===q?'on':''}" data-qty="${q}">${q==='max'?'Макс':q}</button>`).join('')}</div>`;
 let goods;
 if(S.abroad){
  const ks=Object.keys(G.GOODS).filter(k=>G.GOODS[k].ab===S.abroad&&G.GOODS[k].y<=G.yearOf(S.w));
  goods=sec(G.TRIPS[S.abroad].m,`У вас ${G.usdC(S.usd)}. Купуйте за долари — вдома продасте на базарі. Митник може забрати 30% (зв'язки допомагають).`,chips+
   ks.map(k=>{const g=G.GOODS[k],q=Math.max(0,qOf(k,1)),c=g.ap*q;return row(`${g.n} · у вас ${S.inv[k]}`,`тут ${G.usd(g.ap)} · вдома продасте ≈ ${G.usd(G.sellP(k))} · маржа ×${(G.sellP(k)/g.ap).toFixed(1)}`,btn(`data-tr="${k},1"`,`Купити ${q} · ${G.usdC(c)}`,'pri',!q||S.usd<c))}).join(''));
 }else if(!S.bazaar){
  const have=Object.keys(G.GOODS).filter(k=>S.inv[k]>0);
  goods=sec('Базар',`Щоб купувати й продавати, витратьте 1 силу на «Стати на базарі».`,(have.length?have.map(k=>row(`${G.GOODS[k].n} × ${S.inv[k]}`,`продасте ≈ ${G.moneyC(G.loc(G.sellP(k)))} за ${G.GOODS[k].u} · разом ≈ ${G.usdC(G.sellQuote(k,S.inv[k]))}`)).join(''):'<p>Товару немає.</p>')+btn('data-act="bazaar"','Стати на базарі (1 сила)','pri',S.en<1||S.abroad));
 }else{
  goods=sec(S.wholesale?'Базар · оптова база −25%':'Базар — ви за прилавком',`Ціна падає з кожною проданою одиницею й відновлюється за тиждень-два. Імпорт купують лише за кордоном.`,chips+
   G.availGoods().filter(k=>!G.GOODS[k].ab||S.inv[k]).map(k=>{const g=G.GOODS[k],n=S.inv[k],qb=Math.max(0,qOf(k,1)),qs=Math.min(n,qOf(k,-1)),cb=G.loc(G.buyQuote(k,qb)),gs=G.loc(G.sellQuote(k,qs));
    const hot=S.mod&&S.mod.g===k?` <span class="tag ${S.mod.m>1?'up':'dn'}">${S.mod.m>1?'ажіотаж':'затоварення'}</span>`:'';
    const pp=S.prevPx&&S.prevPx[k],ch=pp?(S.px[k]/pp-1)*100:0,tag=Math.abs(ch)>=3?` <span class="pch ${ch>0?'up':'dn'}">${ch>0?'▲':'▼'}${Math.abs(ch).toFixed(0)}% за тиждень</span>`:'';
    return row(`${g.n}${hot} · у вас ${n}`,`купівля ${G.moneyC(G.loc(G.buyP(k)))} · продаж ${G.moneyC(G.loc(G.sellP(k)))} за ${g.u}${tag}`,
     (g.ab?'':btn(`data-tr="${k},1"`,`Купити ${qb} · ${G.moneyC(cb)}`,'',!qb||S.cash<cb))+(n?btn(`data-tr="${k},-1"`,`Продати ${qs} · +${G.moneyC(gs)}`,'pri',!qs)+btn(`data-hag="${k},${qs}"`,(S.hagW||{})[k]===S.w?'Покупець пішов':'Торгуватися','hag',!qs||(S.hagW||{})[k]===S.w):''))}).join(''));
 }
 const fm=G.fuelUSD();
 const shop=sec('Гастроном і склад палива',`Сім'я з'їдає 4 пайки на тиждень, взимку спалює ${Math.max(0,2-G.itemFx().fuel)} палива.`,
  row('Їжа',`${G.moneyC(G.loc(G.foodUSD()))} за пайок`,btn('data-shop="food,4"','+4','pri')+btn('data-shop="food,12"','+12')+btn('data-shop="food,24"','+24'))+
  row('Вугілля, дрова',`${G.moneyC(G.loc(fm))} за од.`,btn('data-shop="fuel,2"','+2')+btn('data-shop="fuel,6"','+6')+btn('data-shop="fuel,12"','+12')));
 return goods+exchSec()+shop;
}
function exchSec(){
 const legal=G.yearOf(S.w)>=1996,sp=G.B().spread;
 const bA=parseFloat(exAmt.buy)||0,sA=parseFloat(exAmt.sell)||0;
 const allU=Math.floor(S.cash/(S.rate*(1+sp))*100)/100;
 return sec(legal?'Обмінник':'Міняла біля ЦУМу',`Продає $ по ${G.cmp(S.rate*(1+sp))}, купує по ${G.cmp(S.rate*(1-sp))} ${G.cur()} (комісія ${(sp*100).toFixed(1)}% — менша з кожним зв'язком).${legal?'':' Незаконно: увага +3 за тиждень обміну.'}`,
  `<div class="exb"><label>Купити доларів<input type="number" inputmode="decimal" min="0" step="any" data-exin="buy" value="${esc(exAmt.buy)}" placeholder="сума в $"></label>
   <div class="prev" id="exprev-buy">${bA?`Віддасте ${G.moneyC(G.exQuote(1,bA))}${G.exQuote(1,bA)>S.cash?' — <b class="bad">не вистачає</b>':''}`:`Усі ${G.cur()} = ${G.usdC(allU)}`}</div>
   <div class="bts">${btn('data-exq="buy,10"','$10')}${btn('data-exq="buy,100"','$100')}${btn('data-exgo="buy"','Купити','pri')}${btn('data-ex="1,all"',`Усі ${G.cur()} → ${G.usdC(allU)}`)}</div></div>
  <div class="exb"><label>Продати доларів<input type="number" inputmode="decimal" min="0" step="any" data-exin="sell" value="${esc(exAmt.sell)}" placeholder="сума в $"></label>
   <div class="prev" id="exprev-sell">${sA?`Отримаєте ${G.moneyC(G.exQuote(-1,sA))}${sA>S.usd?' — <b class="bad">не вистачає доларів</b>':''}`:`$100 = ${G.moneyC(G.exQuote(-1,100))}`}</div>
   <div class="bts">${btn('data-exq="sell,10"','$10')}${btn('data-exq="sell,100"','$100')}${btn('data-exgo="sell"','Продати','pri')}</div></div>`);
}
function bizRow(k){const B=G.BIZ[k],lv=S.biz[k]||0,cur=lv?B.L[lv-1]:null,nx=G.bizNext(k);
 const lvTag=`<span class="lv">${lv}/${B.L.length}</span>`;
 const name=(G.isAff(k)?'★ ':'')+(cur?`${cur.n} ${lvTag}`:`${B.L[0].n}`);
 const info=cur?(cur.inc[1]?`дохід ${G.usd(cur.inc[0])}–${G.usd(cur.inc[1])}/тиж · увага +${cur.h}`:`відкриває бомбіння · увага +${cur.h}`)+(cur.food?` · їжа +${cur.food}`:''):`${B.d} ${B.L[0].inc[1]?`Дохід ${G.usd(B.L[0].inc[0])}–${G.usd(B.L[0].inc[1])}/тиж${G.isAff(k)?' + 30% вам':''}.`:'Дохід — через дію «Бомбити на машині» у «Діях».'}`;
 const up=nx?btn(`data-buy="${k}"`,`${lv?'Розширити → '+nx.L.n:'Відкрити'} · ${G.usdC(nx.c)}`,'pri',!!nx.why||S.usd<nx.c)+(nx.why?`<small class="why">${nx.why}</small>`:''):'';
 return row(name,info,up+(lv?btn(`data-sell="${k}"`,`Продати ${G.usdC(Math.round(cur.c*.55))}`):''))}
function pBiz(){
 const ord=S.orders.length?S.orders.map((o,i)=>{const c=G.CLIENTS[o.c],g=G.GOODS[o.g],left=o.dl-S.w;
  return row(`${c.n}: ${g.n} × ${o.q}`,`нагорода ${G.usd(o.rew)} · у вас ${S.inv[o.g]} · ${left<=1?'<b class="bad">останній тиждень</b>':`ще ${left} тиж.`}${g.ab?` · везуть з-за кордону`:''}`,btn(`data-order="${i}"`,'Віддати','pri',S.inv[o.g]<o.q))}).join(''):'<p>Поки немає. Їх частіше пропонують тим, у кого є телефон і зв\'язки.</p>';
 const y=G.yearOf(S.w),ks=Object.keys(G.BIZ);
 const kidsNo=k=>S.kids&&G.KIDS_NO_BIZ.includes(k);
 const mine=ks.filter(k=>S.biz[k]>0),can=ks.filter(k=>!S.biz[k]&&G.BIZ[k].L[0].y<=y&&!kidsNo(k)),soon=ks.filter(k=>!S.biz[k]&&G.BIZ[k].L[0].y===y+1&&!kidsNo(k));
 const eff=Math.round(G.eff()*100),B=G.B();
 const sp=[];const f=S.flags;
 if(f.director)sp.push(`Завод «Червоний Молот» (ви — директор): $400–800/тиж`);if(f.jv)sp.push(`Спільне підприємство з Джоном: $60–110/тиж`);if(f.jv2)sp.push(`Пай у маршрутці: $25–45/тиж`);
 if(f.watcher)sp.push(`«Смотрящий» на ринку: $35–60/тиж, увага +6`);if(f.board)sp.push(`Дивіденди заводу: $15–30/тиж`);if(f.coder)sp.push(`Сашко-програміст: $30–60/тиж`);
 if(f.olyaWork)sp.push(`Оля на ринку: $4–8/тиж`);if(f.lodger)sp.push(`Оренда (квартирантка або пай): $8–14/тиж`);if(f.boostOn||f.boost)sp.push(`Підсилення: дохід справ +20% ще ${f.boost||0} тиж`);
 const exposed=(G.nBiz()>0||f.watcher)&&!S.kids;
 const risk=S.kids?'':sec('Ризики зараз','Увага рекету — від справ, обміну валют і темних справ; щотижня сама спадає. Кримінальна репутація — від бригад і кримінальних рішень; спадає, якщо не мати бандитської «криші», і від допомоги громаді.',`<div class="bon">${G.risks().map(([h,t])=>`<div><b>${h}</b><span>${t}</span></div>`).join('')}</div>`);
 const roof=exposed?sec('«Криша»',S.roof?`Зараз: ${S.roof==='band'?'бригада':'міліція'} · ${G.usd(G.roofFee())}/тиж. Рекет вас не чіпає, увага від справ утричі менша.`:`Без «криші» рекет приходить тим частіше, чим вища увага. Шанс на початку тижня ≈ ${Math.round(G.racketChance()*100)}% (залежить від уваги). Знижують його зв'язки, кримінальна репутація та охоронна фірма. «Криша» прибирає рекет і «наїзд» повністю.`,
  row('Бригада',`${G.usd(Math.max(5,Math.round(G.estIncome()*.15)))}/тиж · кримінальна репутація поволі росте`,btn('data-roof="band"',S.roof==='band'?'Ваша':'Домовитись','',S.roof==='band'))+
  row('Міліція',`${G.usd(Math.max(4,Math.round(G.estIncome()*.1)))}/тиж · потрібно 5+ зв'язків`,btn('data-roof="police"',S.roof==='police'?'Ваша':'Домовитись','',S.roof==='police'||S.ties<5))+
  (S.roof?row('Відмовитись від «криші»','',btn('data-roof="none"','Відмовитись')):'')):'';
 return sec(`Замовлення <span class="lv">${S.orders.length}/3</span>`,'',ord)+
  sec('Ваші справи',mine.length?`Очікуваний дохід ${G.usdC(G.estIncome())}/тиж. Бонус від зв'язків і репутації: +${Math.round((B.inc-1)*100)}%.${G.nBiz()>2?` Ефективність управління ${eff}% — чим більше справ, тим більше крадуть; «Об'їхати точки» допомагає.`:''}`:'Поки жодної. Перша справа — найважча.',mine.map(bizRow).join(''))+
  (can.filter(G.isAff).length?sec(`★ Для вас — ${G.CHARS[S.ch].n} на цьому знається`,`★ +30% доходу й на 15% дешевше саме для вас. Знижка від зв'язків: ${Math.round(B.disc*100)}%.`,can.filter(G.isAff).map(bizRow).join(''),'aff'):'')+
  (can.filter(k=>!G.isAff(k)).length?sec('Інші справи',`Можна, але без вашого бонусу.`,can.filter(k=>!G.isAff(k)).map(bizRow).join('')):'')+
  (soon.length?sec(`Скоро, з ${y+1} року`,'',soon.map(k=>row((G.isAff(k)?'★ ':'')+G.BIZ[k].L[0].n,G.BIZ[k].d)).join('')):'')+
  (sp.length?sec('Інші доходи','',sp.map(t=>`<div class="row">${t}</div>`).join('')):'')+risk+roof;
}
function pMoney(){
 let out=exchSec();const y=G.yearOf(S.w);
 for(const k in S.pyr){const p=S.pyr[k],P=G.PYR[k];
  if(p.dead){out+=sec(P.n,'Офіс опечатано.');continue}
  const warn=S.flags.knowCrash?` <b class="bad">Лист із майбутнього: лопне на ${G.yearOf(p.crash)}·${G.wyOf(p.crash)} (через ${p.crash-S.w} тиж).</b>`:S.w>=p.crash-3?` <b class="bad">Біля офісу дивна черга: люди хочуть забрати гроші, а каса «на обліку».</b>`:'';
  out+=sec(`${P.n} · ${Math.round(P.r*1000)/10}% на тиждень`,`Ваш вклад: <b class="mono">${G.moneyC(p.amt)}</b> (≈${G.usdC(p.amt/S.rate)}). Вкладників: ${fmt(9000+S.w*1650)}.${warn}`,
   `<div class="bts">${btn(`data-pyr="${k},in"`,'Вкласти половину','',!S.cash)}${btn(`data-pyr="${k},all"`,'Вкласти все','',!S.cash)}${btn(`data-pyr="${k},out"`,'Забрати вклад','pri',!p.amt)}</div>`)}
 if(y>=1994)out+=sec('Банк «Південь-Кредит» · депозит у $',`0,6% на тиждень. На рахунку: <b class="mono">${G.usdC(S.bank)}</b>. Банк захищає від квартирних злодіїв, але банки в 90-ті іноді лопаються.`,
  `<div class="bts">${btn('data-bank="in,100"','+$100','',S.usd<1)}${btn('data-bank="in,1000"','+$1000','',S.usd<1)}${btn('data-bank="in,all"','Усі $','',S.usd<1)}${btn('data-bank="out,all"','Забрати все','pri',!S.bank)}</div>`);
 if(S.flags.ovdpOn)out+=sec('ОВДП',S.flags.ovdpFrozen?`Заморожено до 2000 року. Лежить: ${G.moneyC(S.ovdp)}.`:`0,8% на тиждень у гривнях. Вкладено: <b class="mono">${G.moneyC(S.ovdp)}</b>.`,
  S.flags.ovdpFrozen?'':`<div class="bts">${btn('data-ovdp="in"','Вкласти половину гривень','',!S.cash)}${btn('data-ovdp="out"','Забрати','pri',!S.ovdp)}</div>`);
 out+=sec(`Позика без відсотків · ${G.relName('fr')}`,S.rel.fr>=60?`До ${G.usd(Math.round(150+S.ties*8))}. Поверніть протягом пів року — інакше дружба постраждає.${S.floan?` Борг: <b>${G.usd(S.floan)}</b>.`:''}`:`Доступна, коли стосунки 60+ (зараз ${S.rel.fr}). Час разом — у вкладці «Сім'я».`,S.rel.fr>=60?`<div class="bts">${btn('data-floan="take"','Позичити','',!!S.floan)}${btn('data-floan="pay"','Повернути','pri',!S.floan)}</div>`:'');
 if(y>=1994)out+=sec('Кредит',`${(G.B().loanRate*100).toFixed(1)}% на тиждень у доларах (ділова репутація знижує ставку). Борг: <b class="mono">${G.usdC(S.loan)}</b>. Банк дасть ще ${G.usdC(G.loanMax())}.`,
  `<div class="bts">${btn('data-loan="take,100"','Взяти $100','',G.loanMax()<1)}${btn('data-loan="take,1000"','Взяти $1000','',G.loanMax()<1)}${btn('data-loan="pay,all"','Погасити','pri',!S.loan||!S.usd)}</div>`);
 if(S.flags.certsOn&&y<=1997||S.certs||S.shares)out+=sec('Сертифікати й акції',`Сертифікатів: <b>${S.certs}</b> · акцій заводу: <b>${S.shares}</b>${S.flags.plantClosed?' (завод закрито)':''}. Ціна в сусідів ≈ ${G.usd(G.certPrice())}. 30 акцій — місце в раді, 60 — шанс на директорство.`,
  y<=1997?`<div class="bts">${btn('data-cert="buy,5"',`Скупити 5 · ${G.usd(G.certPrice()*5)}`)}${btn('data-cert="buy,20"',`Скупити 20 · ${G.usd(G.certPrice()*20)}`)}${btn('data-cert="sell,99"','Продати всі','',!S.certs)}${btn('data-cert="inv,0"','Вкласти в завод','pri',!S.certs||S.flags.plantClosed)}</div>`:'');
 return out;
}
function pFamily(){
 const c=G.CHARS[S.ch],y=G.yearOf(S.w),f=S.flags;
 const ol=f.olyaCanada?'вчиться в Канаді':f.olya==='student'||f.olya==='bribe'?'студентка':f.olya==='market'?'торгує на ринку':'школярка';
 const sa=f.coder?'програміст':f.sasha==='bad'?'на обліку в міліції':f.sasha==='sport'?'боксує':'школяр';
 const gr=f.granny==='op'?'після операції, бадьора':f.granny==='weak'?'слабка, більше лежить':'пече пиріжки';
 const fam=`<div class="fam"><div><b>${c.n}</b><small>${c.role}, ви</small></div><div><b>${c.spouse}</b><small>${S.mood>=70?'в домі щастя':S.mood>=35?'втома':'на межі'}</small></div>
  <div><b>Оля, ${14+y-1993}</b><small>${ol}</small></div><div><b>Сашко, ${10+y-1993}</b><small>${sa}</small></div><div><b>Бабуся Ганна</b><small>${gr}</small></div>${S.items.dog?'<div><b>Рекс</b><small>охороняє квартиру</small></div>':''}</div>`;
 const bon=`<div class="bon">${G.bonusList().map(([h,t])=>`<div><b>${h}</b><span>${t}</span></div>`).join('')}</div>`;
 const hc=G.helperCost();
 const help=row(`Помічник Василь`,S.helper?`працює: +1 сила щотижня за ${G.usd(hc)}`:`+1 сила щотижня за ${G.usd(hc)} на тиждень`,btn(`data-helper="${S.helper?0:1}"`,S.helper?'Звільнити':'Найняти',S.helper?'':'pri',!S.helper&&!G.canAny(hc)));
 const fx=G.itemFx();
 const cats={};for(const k in G.ITEMS)(cats[G.ITEMS[k].cat]=cats[G.ITEMS[k].cat]||[]).push(k);
 const items=Object.keys(cats).map(cat=>`<h4 class="gh4">${cat}</h4>`+cats[cat].map(k=>{const I=G.ITEMS[k],lv=S.items[k]||0,nx=G.itemNext(k);
  const have=lv?I.L.slice(0,lv).map(L=>L.n).join(' → '):'';
  return row(nx?nx.L.n:I.L[lv-1].n+' ✓',(have&&nx?`є: ${have}. `:'')+(nx?nx.L.d+(nx.why?` Доступно ${nx.why}.`:''):I.L[lv-1].d)+` <span class="lv">${lv}/${I.L.length}</span>`,nx?btn(`data-item="${k}"`,G.usdC(nx.L.c),'pri',!!nx.why||!G.canAny(nx.L.c)):'')}).join('')).join('');
 const sumFx=[fx.mood&&`настрій +${fx.mood}`,fx.hp&&`здоров'я +${fx.hp}`,fx.edu&&`освіта +${fx.edu}`,fx.en&&`сили +${fx.en}`,fx.heat&&`увага ${fx.heat}`].filter(Boolean).join(', ');
 const rel=`<div class="rels">${Object.keys(S.rel).map(k=>`<div class="relr"><i class="av sm">${G.ART.portrait(k==='sp'?(G.CHARS[S.ch].g==='f'?'spM':'spF'):k==='fr'?(G.CHARS[S.ch].g==='f'?'frF':'frM'):k,S.rel[k]>=60?1:S.rel[k]>=30?0:-1)}</i><div><b>${G.relName(k)}</b><small>${G.relFx(k)}</small></div><div class="bar${S.rel[k]<35?' bad':''}"><i style="width:${S.rel[k]}%"></i></div><b class="mono">${S.rel[k]}</b>${btn(`data-talk="${k}"`,'Провести час','',S.en<1||(S.talkW&&S.talkW[k]===S.w))}</div>`).join('')}</div>`;
 const dec=Object.keys(G.DECOR).map(k=>`<div class="chips"><span>${{wall:'Шпалери',cur:'Вікно',rug:'Килим',fl:'Квіти'}[k]}:</span>${G.DECOR[k].map((n,i)=>`<button class="chip ${S.decor[k]===i?'on':''}" data-decor="${k},${i}">${n}</button>`).join('')}</div>`).join('');
 const LA=G.legacyAvail?G.legacyAvail():[];
 const leg=LA.length?sec('Справи життя',`Гроші, які лишаться після вас у людях. Статок понад $100 тис. мало важить у фінальному рахунку, а кожна справа життя — у півтора раза більше, ніж коштує, і вона стане рядком у фіналі.`,LA.map(l=>row(`${l.n}${S.legacy&&S.legacy[l.id]?' <span class="lv">зроблено</span>':''}`,`${l.d} · ${G.usdC(l.c)}`,S.legacy&&S.legacy[l.id]?'':btn(`data-leg="${l.id}"`,`Зробити · ${G.usd(l.c)}`,'pri',S.usd<l.c))).join(''),'legacy'):'';
 return leg+sec(`Ваша оселя${S.city&&S.city!=='home'?' · '+G.cityR().n:''}`,`Квартира змінюється з кожною покупкою. Облаштуйте її на свій смак — раз на тиждень це піднімає настрій.${S.look!=null?` Ваш стиль: ${G.LOOKS[S.look].n.toLowerCase()}.`:''}`,`<div class="home">${homeSVG()}</div>`+dec)+sec(`Сім'я`,c.perk,fam)+sec('Стосунки','Кожен у сім\'ї пам\'ятає ваші рішення. Час разом (1 сила) зміцнює стосунки, а високі стосунки дають реальні бонуси.',rel)+sec('Що дають ваші показники','Кожен показник реально змінює гру — прокачуйте те, що потрібно вашій стратегії.',bon)+sec('Ризики','Жоден показник сам не закінчує гру. Програти можна лише так: двічі довести здоров\'я або настрій сім\'ї до нуля, або сісти після другого обшуку.',`<div class="bon">${G.risks().map(([h,t])=>`<div><b>${h}</b><span>${t}</span></div>`).join('')}</div>`)+
  sec('Сили',`Зараз максимум ${G.maxEn()} на тиждень. Більше сил дають: пральна машина, посудомийка, мобільний, авто, помічник, високий настрій і статус «Ларьочник», «Бізнесмен», «Магнат».`,help)+
  sec('Дім і речі',`Щотижневий ефект усіх речей: ${sumFx||'поки нічого'}. Кожну лінію можна прокачувати.`,items);
}
function pLog(){
 const n=Object.keys(meta.ach).length;
 const ns=Object.keys(S.stk||{}).length,dup=Object.keys(S.stk||{}).reduce((a,k)=>a+S.stk[k]-1,0);
 const stk=sec(`Вкладиші «Турбо» <span class="lv">${ns}/${G.STK.length}</span>`,`Вкладиші з жуйок — від уроків з дітьми, ярмарку в ДК, жуйок зі Стамбула й обмінів у дворі. 8 різних — зв'язки +2, 16 — настрій +15, повна колекція — +1 сила назавжди. Дублікатів: ${dup}.`,
  `<div class="stks">${G.STK.map((x,i)=>`<div class="${S.stk[i]?'on':''} ${x[1]<2?'rare':''}"><b>${i+1}</b><span>${S.stk[i]?x[0]:'?'}</span>${S.stk[i]>1?`<em>×${S.stk[i]}</em>`:''}</div>`).join('')}</div>`+btn('data-swap','Обміняти 3 дублікати на новий','pri',dup<3));
 const ln=G.LESSONS.filter(l=>meta.lessons&&meta.lessons[l[0]]);
 const les=sec(`Уроки 90-х для сьогодні <span class="lv">${ln.length}/${G.LESSONS.length}</span>`,`Кожна механіка гри має реальний урок. Нові уроки відкриваються, коли ви з ними стикаєтесь.`,ln.map(l=>`<details class="les"><summary>${l[1]}</summary><p><b>Тоді:</b> ${l[2]}</p><p><b>Сьогодні:</b> ${l[3]}</p></details>`).join('')||'<p>Поки жодного — грайте, і вони з\'являться.</p>');
 return les+(ns?stk:'')+sec('Налаштування','',`<label class="tog"><input type="checkbox" data-hints ${S.hints?'checked':''}> Показувати поради</label><label class="tog"><input type="checkbox" data-exact ${meta.exact?'checked':''}> Точні цифри наслідків у подіях (за замовчуванням — лише натяки ↑↓)</label><label class="tog"><input type="checkbox" data-mute ${meta.mute?'':'checked'}> Звуки</label><div class="bts">`+btn('data-help','Як грати')+btn('data-tutagain','Пройти навчання ще раз')+'</div>'+`<label class="tog"><input type="checkbox" data-breakoff ${meta.breakOff?'':'checked'}> Нагадувати про перерву кожні 45 хвилин</label>`)+sec('Досягнення',`Відкрито ${n} з ${G.ACH.length}.`,btn('data-achs','Переглянути всі'))+
  sec('Журнал','',`<div class="log">${S.log.length?S.log.map(l=>`<div><b>${G.yearOf(l.w)}·${G.wyOf(l.w)}</b>${l.t}</div>`).join(''):'Поки що порожньо.'}</div>`);
}

/* ---------- МОДАЛКИ ---------- */
function openModal(html,cls){$('#modal').hidden=false;$('#modal').className='modal '+(cls||'');$('#mcard').innerHTML=html;$('#mcard').scrollTop=0}
function closeModal(){$('#modal').hidden=true}
/* ===== Пролог: кінематографічний вступ ===== */
const PROLOG=[
 {k:'hero',c:'Пролог',tag:'31 грудня 1992 · 23:58',t:'Країна вперше зустрічає Новий рік незалежною. Над панельками сніг, у кіоску горить світло. Курс за рік виріс у десятки разів — і це <em>лише початок</em>.'},
 {k:'kitchen',c:'Кухня',tag:'2 січня · 00:40',t:'На столі — пачка купонів. Три роки тому за таку брали машину. Сьогодні — два кілограми ковбаси. Діти сплять. Ви рахуєте вдруге, ніби сума зміниться.'},
 {k:'bazaar',c:'Базар',tag:'4 січня · 06:10',t:'Тут уже всі: інженери продають дрилі, вчительки — светри з Польщі. Хтось возить товар фурами. А <em>хтось записує</em>, хто скільки заробив.'},
 {k:'racket',c:'Двір',tag:'4 січня · 22:15',t:'У кожного кіоску є «дах». Темна оборудка дає швидкі гроші, але сліди лишаються. Вони спливуть — пізніше, <em>через людей</em>.'},
 {k:'street',c:'Справа № 93',tag:'справу відкрито',t:'Міліція не допоможе, банк не сховає, держава не пояснить. Є ви, ваша сім\'я і час, що тане разом з купонами. Що залишиться після вас — <em>вирішуєте ви</em>.'}
];
let plgI=0;
function prolog(i){plgI=Math.max(0,Math.min(PROLOG.length-1,i));const el=$('#prolog');if(!el)return;const p=PROLOG[plgI],last=plgI===PROLOG.length-1;
 el.hidden=false;document.body.classList.add('plg-on');
 el.innerHTML=`<div class="plg-img">${G.ART.PH.has(p.k)?`<img src="img/s/${p.k}.webp" alt="" draggable="false">`:G.ART.scene(p.k)}</div>
 <div class="plg-bar">${PROLOG.map((_,j)=>`<i class="${j<plgI?'on':j===plgI?'cur':''}"></i>`).join('')}</div>
 <div class="plg-box" role="dialog" aria-label="Пролог"><div class="plg-k"><i>${p.c}</i><span>${p.tag}</span></div><p>${p.t}</p>
 <div class="plg-btns">${plgI?'<button class="pb" data-pgo="-1">Назад</button>':''}${last?'':'<button class="pb" data-pskip>Пропустити пролог</button>'}<button class="pb pri" data-pgo="1">${last?'Почати справу':'Далі'} <kbd>Пробіл</kbd></button></div></div>`;
 el.querySelector('.pri').focus({preventScroll:true});sfx(plgI?'coin':'week')}
function prologEnd(){const el=$('#prolog');if(!el||el.hidden)return;el.hidden=true;el.innerHTML='';document.body.classList.remove('plg-on');if(!meta.plg){meta.plg=1;saveMeta()}}
document.addEventListener('click',e=>{const b=e.target.closest('#prolog button');if(!b)return;e.stopPropagation();
 if(b.dataset.pskip!=null)return prologEnd();const dir=+b.dataset.pgo;if(dir>0&&plgI===PROLOG.length-1)return prologEnd();prolog(plgI+dir)},true);
document.addEventListener('keydown',e=>{const el=$('#prolog');if(!el||el.hidden)return;
 if(e.key===' '||e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();e.stopPropagation();plgI===PROLOG.length-1?prologEnd():prolog(plgI+1)}
 else if(e.key==='ArrowLeft'){e.preventDefault();prolog(plgI-1)}else if(e.key==='Escape'){e.preventDefault();prologEnd()}},true);
const factBox=()=>{const f=G.FACTS[S.fact||0];return `<div class="fact"><b>А ви знали?</b> ${f}</div><button class="lnk apl2" data-autodlg>Перемотати тижні автопілотом</button>`};
function renderModal(){
 if(autoRun)return;
 const m=S.modal;if(!m){closeModal();return}
 const head=`<div class="wk">${G.yearOf(S.w)} · тиждень ${G.wyOf(S.w)} · ${G.dateOf(S.w)}</div>`;
 if(m.stage==='year')return openModal(yearHtml());
 if(m.stage==='goal')return openModal(missionHtml(false));
 if(m.ev&&m.res==null&&!m.sumSeen&&((m.sum&&m.sum.length)||S.mod)){
  const ss=m.sum&&m.sum.length?`<div class="sum">${m.sum.map(x=>`<div>${x}</div>`).join('')}</div>`:'';
  const md=S.mod?`<div class="modl"><b>${S.mod.t}:</b> ${S.mod.d}</div>`:'';
  return openModal(`<div class="wk">${G.yearOf(S.w)} · тиждень ${G.wyOf(S.w)} · ${G.dateOf(S.w)}</div><h2>Підсумок тижня</h2>${ss}${md}${factBox()}<button class="ch go" data-sumok>Що сталося далі →</button>`)}
 const sum=m.sum&&m.sum.length?`<div class="sum">${m.sum.map(x=>`<div>${x}</div>`).join('')}</div>`:'';
 const modl=S.mod?`<div class="modl"><b>${S.mod.t}:</b> ${S.mod.d}</div>`:'';
 if(m.res!=null){const e=m.ev&&G.E[m.ev];return openModal(`${m.ev?G.ART.evArt(m.ev,S):''}${head}<h2>${e?e.t:'Новий тиждень'}</h2><p class="res">${m.res}</p>${m.dl||''}<button class="ch go" data-close>До справ →</button>`)}
 if(!m.ev)return openModal(`<div class="evart">${G.ART.sceneP(G.season(S.w)==='winter'?'winter':'street')}</div>${head}<h2>Звичайний тиждень</h2>${sum}${modl}<p class="txt">${pickQuiet()}</p>${factBox()}<button class="ch go" data-close>До справ →</button>`);
 const e=G.E[m.ev],x=typeof e.x==='function'?e.x(S):e.x;
 openModal(`${G.ART.evArt(m.ev,S)}${head}<h2>${e.t}</h2><p class="txt">${x}</p>${e.ch.map((o,i)=>{const why=o.req&&o.req(S);if(o.fb&&why)return '';const sub0=typeof o.s==='function'?o.s(S):o.s,sub=meta.exact?sub0:G.vague(sub0);const t=typeof o.t==='function'?o.t(S):o.t;
  return `<button class="ch" data-ch="${i}" ${why?'disabled':''}>${t}${sub||why?`<small>${[sub,why].filter(Boolean).join(' · ')}</small>`:''}</button>`}).join('')}`);
}
const pickQuiet=()=>{const Q=[`Нічого не сталось. У 90-ті це вже подарунок.`,`Тихий тиждень. Сусід свердлить, курс росте, життя триває.`,`Звичайний тиждень: черги, базар, «Поле чудес».`].concat(G.GRANNY);return Q[(S.w*5)%Q.length]};
function yearHtml(){
 const ys=S.yearSum,h=ys.hist;if(!h.length)return '';
 const ny=ys.y+1;
 const line=(arr,log)=>{const v=arr.map(a=>log?Math.log(Math.max(a,1e-9)):a),mn=Math.min(...v),mx=Math.max(...v)||1;return v.map((a,i)=>`${(i/(v.length-1||1)*300).toFixed(1)},${(95-(a-mn)/((mx-mn)||1)*85).toFixed(1)}`).join(' ')};
 const rn=x=>x.w<G.REFORM&&ys.y>=1996?x.r/100000:x.r;
 const r0=rn(h[0]),r1=S.rate,v0=h[0].v,v1=Math.round(G.worth());
 const nw=[];
 for(const k in G.GOODS)if(G.GOODS[k].y===ny)nw.push(`товар «${G.GOODS[k].n}»`);
 for(const k in G.BIZ)G.BIZ[k].L.forEach(L=>{if(L.y===ny)nw.push(L.n)});
 for(const k in G.TRIPS)if(G.TRIPS[k].y===ny)nw.push(G.TRIPS[k].n.toLowerCase());
 for(const k in G.ITEMS)G.ITEMS[k].L.forEach(L=>{if(L.y===ny)nw.push(L.n.toLowerCase())});
 const f2=v=>ys.y>=1996&&v<1000?(Math.round(v*100)/100).toLocaleString('uk-UA'):G.cmp(v);
 return `<div class="wk">Підсумки року</div><h2>${ys.y} позаду</h2>
  <div class="charts"><div><small>Курс долара</small><svg viewBox="0 0 300 100" preserveAspectRatio="none"><polyline points="${line(h.map(rn).concat([S.rate]),true)}" fill="none" stroke="var(--red)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><span class="mono">${f2(r0)} → ${f2(r1)} ${G.cur()}</span></div>
  <div><small>Ваш статок</small><svg viewBox="0 0 300 100" preserveAspectRatio="none"><polyline points="${line(h.map(x=>x.v).concat([v1]))}" fill="none" stroke="var(--kup)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><span class="mono">${G.usdC(v0)} → ${G.usdC(v1)}</span></div></div>
  <div class="sum"><div>Статус: <b>${G.RANKS[S.rank][1]}</b> · справ: ${G.nBiz()} · зв'язків: ${S.ties} · завдань виконано: ${S.st.goals}</div></div>
  ${ny<=1998?`<p class="txt"><b>Що нового в ${ny}:</b> ${nw.length?nw.join(', '):'нові випробування'}.</p>`:''}
  <button class="ch go" data-next>Зустріти ${ny} →</button>`;
}
function choose(i){
 const m=S.modal,e=G.E[m.ev],o=e.ch[i];if(o.req&&o.req(S))return;
 const b=snap();const r=o.fx(S);G.norm();G.log(`${e.t}: ${r}`);
 if(e.once)S.used[m.ev]=1;
 checkAch();
 if(S.over){S.modal=null;showEnd();return}
 m.res=r;m.dl=deltas(b,snap());sfx(snap().usd>=b.usd&&S.hp>=b.hp&&S.mood>=b.mood?'good':'bad');save();render();
}
function calFlip(d0,d1){const el=$('#flip');if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const pg=(d,cls)=>{const p=d.split(' ');return `<div class="cpg ${cls}"><div class="mh">${(p[1]||'').toUpperCase()}</div><div class="dd">${p[0]}</div><div class="yy">${p[2]||''} рік</div></div>`};
 el.innerHTML=`<div class="cal">${pg(d1,'new')}${pg(d0,'old')}</div>`;el.hidden=false;clearTimeout(calFlip.t);calFlip.t=setTimeout(()=>{el.hidden=true},950)}
function endWeek(){
 if(!S||S.modal||S.over||autoRun)return;const dOld=G.dateOf(Math.min(S.w,G.LAST));
 const sum=[],cashU=S.cash/S.rate;
 G.processWeek(sum,false);
 if(S.fast&&!S.over&&S.w<=S.endW){const s2=[];S._half=1;G.processWeek(s2,false);delete S._half;s2.forEach(x=>{if(!sum.includes(x))sum.push(x)})}
 const pct=((S.rate/S.lastRate-1)*100);
 const lost=cashU-S.cash/S.rate;
 if(Math.abs(pct)>=.3)sum.unshift(`Курс: $1 = ${G.cmp(S.lastRate)} → <b>${G.cmp(S.rate)}</b> ${G.cur()} (${pct>0?'+':''}${pct.toFixed(1)}%)`+(lost>.5&&pct>0?` · ваші ${G.cur()} «схудли» на ${G.usdC(lost)}`:''));
 checkAch();
 if(S.over){showEnd();return}
 calFlip(dOld,G.dateOf(Math.min(S.w,G.LAST)));
 startWeek(sum);
}
function startWeek(sum){G.prepWeek(sum);hintI=0;save();render()}
function shareText(en){const c=G.CHARS[S.ch];const md=S.mode==='daily'?`Виклик дня ${dayStr()}`:S.mode==='quick'?'1993 за 15 хвилин':S.mode==='sprint'?'Спринт: 1993 рік':'Повна кампанія 1993–1998';
 const ra=Object.values(S.rel).reduce((a,b)=>a+b,0)/5,fam=Math.round((S.mood+ra)/2),g=G.shareGrid();
 return `КУПОН '93 · ${md}\n${c.n}, ${c.role} — ${en.t.includes('«')?en.t:'«'+en.t+'»'}\n${g?g+'\n':''}💵 ${G.usdC(en.worth)} · 👨‍👩‍👧 ${fam} · 🤲 ${en.helped} · ${en.dirty?'🕶 '+en.dirty:'✋ чесно'}\nРахунок ${fmt(en.score)}. А ти переживеш 90-ті?\nhttps://korotycheugen-ui.github.io/kupon93/`}
const dayStr=()=>{const d=new Date();return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`};
const daySeed=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function showEnd(){
 unpop();const en=G.ending();
 en.ach.forEach(unlock);
 if(S.over==='win'){meta.won[S.ch]=1;if(Object.keys(meta.won).length>=5)unlock('all5')}
 if(S.mode==='daily'){meta.daily=meta.daily||{};const k=dayStr();if(!meta.daily[k]||meta.daily[k]<en.score)meta.daily[k]=en.score}
 meta.runs.push({m:S.mode,ch:S.ch,dif:S.dif,t:en.t,score:en.score,worth:Math.round(en.worth),y:G.yearOf(Math.min(S.w,G.LAST)),d:Date.now()});
 meta.runs.sort((a,b)=>b.score-a.score);meta.runs=meta.runs.slice(0,15);saveMeta();ls.del(SAVE);
 const best=meta.runs[0]&&meta.runs[0].score===en.score;
 const txt=shareText(en);
 openModal(`${G.ART.endArt(S.over,S)}<div class="wk">${S.over==='win'?(S.mode==='full'?'1 січня 1999':'1 січня 1994'):G.dateOf(Math.min(S.w,G.LAST))}${S.mode==='daily'?' · Виклик дня '+dayStr():''}</div><h2>${en.t}</h2><p class="txt">${en.x}</p>
  <h3 class="h3">Ваш результат</h3><div class="sgrid">${esc(txt.split('\n').slice(1,-2).join('\n')).replace(/\n/g,'<br>')}</div>
  <textarea class="share" readonly id="shareTxt" hidden>${esc(txt)}</textarea>
  <button class="ch go" data-share>Поділитися результатом<small>Telegram, Viber, будь-куди</small></button>
  <button class="ch" data-copy>Скопіювати текст</button>
  <div class="sum">${en.fates.map(f=>`<div>${f}</div>`).join('')}</div>
  <h3 class="h3">Що залишилось після вас</h3><div class="sum legacy">${en.legacy.map(f=>`<div>${f}</div>`).join('')}${en.honor?'<div><b>Відзнака «Чесний хліб»</b> — +20 000 до рахунку.</div>':''}</div>
  <div class="sum"><div>Статок: <b>${G.usdC(en.worth)}</b> · статус «${G.RANKS[S.rank][1]}»</div><div>Рахунок: <b>${fmt(en.score)}</b>${best?' — <b>новий рекорд!</b>':''}</div><div>Справ: ${G.nBiz()} · зв'язків: ${S.ties} · завдань: ${S.st.goals} · поїздок: ${S.st.trips}</div><div>Ділова ${S.repB} · кримінальна ${S.repC} · порядність ${S.repH} · освіта дітей ${S.edu}</div><div>Досягнень: ${Object.keys(meta.ach).length} з ${G.ACH.length}</div></div>
  <h3 class="h3">Ваш фінансовий профіль</h3><div class="bon">${G.profile().map(([h,t])=>`<div><b>${h}</b><span>${t}</span></div>`).join('')}</div>
  <a class="ch fb" href="${fbUrl(en)}" target="_blank" rel="noopener">Відгук автору<small>2 хвилини — і гра стане кращою</small></a>
  <button class="ch go" data-menu>Головне меню</button>`);
 S=null;
}

/* ---------- АВТОПІЛОТ ---------- */
function autoDlg(){
 const y=G.yearOf(S.w);
 openModal(`<div class="wk">Автопілот</div><h2>Прискорити гру</h2><p class="txt">Автопілот сам працює, торгує, відкриває справи, купує речі й обирає найвигідніші варіанти в подіях. Він трохи дбає про відпочинок і рідних, але думає передусім про гроші: родина, втома й здоров'я — на вашій совісті. Якщо стане небезпечно або треба ухвалити важливе рішення, автопілот зупиниться й поверне керування вам.</p>
  <button class="ch go" data-autogo="4">4 тижні<small>швидко перемотати рутину</small></button>
  <button class="ch go" data-autogo="13">Квартал<small>13 тижнів</small></button>
  ${y<1998?`<button class="ch go" data-autogo="year">До кінця ${y} року</button>`:''}
  <button class="ch go" data-autogo="end">До фіналу<small>побачити результат</small></button>
  <button class="ch" data-back>Скасувати</button>`);
}
function autoStart(arg){
 const target=arg==='end'?G.LAST+1:arg==='year'?(G.yearOf(S.w)-1993+1)*52+1:S.w+(+arg);
 if(S.tut!=null){S.tut=null;meta.tutDone=1;saveMeta();unpop()}
 const v0=G.worth(),w0=S.w,ev=[];unlockedNow.length=0;quiet=true;
 autoRun={stop:false};
 openModal(`<div class="wk">Автопілот</div><h2 id="apT">Їдемо…</h2><div class="bar big"><i id="apB" style="width:0%"></i></div><p class="txt" id="apL"></p><button class="ch" data-autostop>Зупинити</button>`);
 const total=Math.max(1,target-w0);let why='';
 const danger=()=>{const ra=Object.values(S.rel).reduce((a,b)=>a+b,0)/5,bi=G.burnInfo&&G.burnInfo();const L=[];
  if(S.modal&&['d_leave','d_burnout','d_promise','arrest','familycrisis','hospital','sig_cop','d_peredel'].includes(S.modal.ev))L.push('ev:'+S.modal.ev);
  if(S.hp<30)L.push('hp');if(S.mood<25)L.push('mood');if(ra<18)L.push('rel');if(bi&&bi[1]==='bad')L.push('burn');return L};
 const DW={hp:`здоров'я на межі`,mood:`сім'я на межі`,rel:`рідні віддалились`,burn:`ви виснажені`};
 const d0=new Set(danger());
 const step=()=>{
  if(!autoRun)return;
  for(let k=0;k<2&&S.w<target&&!S.over&&!autoRun.stop;k++){
   const dn=danger().filter(x=>!d0.has(x)||x.startsWith('ev:'));if(dn.length&&(S.w>w0||dn[0].startsWith('ev:'))){why=dn[0].startsWith('ev:')?`важливе рішення — «${G.E[dn[0].slice(3)].t}». Вирішіть самі.`:DW[dn[0]]+'. Подбайте про родину чи відпочинок.';autoRun.stop=true;break}
   {const bi=G.burnInfo&&G.burnInfo();if(bi){const n=bi[1]==='bad'?3:2;for(let i=0;i<n&&S.en>1;i++)G.doAct(i===0&&S.hp<70?'rest':i===2?'kids':'family')}const wr=Object.keys(S.rel).sort((x,y)=>S.rel[x]-S.rel[y])[0];if(S.rel[wr]<30&&S.en>2)G.talk(wr)}
   let o=[];try{o=G.autoWeek()}catch(err){console.error(err);autoRun.stop=true}
   o.forEach(t=>ev.push(`<b>${G.yearOf(S.w-1)}·${G.wyOf(S.w-1)}</b> ${t}`));
   checkAch();
   if(S.over)break;
   G.prepWeek([]);S.yearSum=null;
  }
  const p=Math.round((S.w-w0)/total*100);
  const t=$('#apT');if(t){t.textContent=`${G.yearOf(Math.min(S.w,G.LAST))} · тиждень ${G.wyOf(Math.min(S.w,G.LAST))} · ${G.usdC(G.worth())}`;$('#apB').style.width=p+'%';$('#apL').innerHTML=ev.slice(-3).join('<br>')}
  if(S.over){autoRun=null;quiet=false;showEnd();return}
  if(S.w>=target||autoRun.stop){autoRun=null;quiet=false;save();
   sfx(why?'bad':'good');openModal(`<div class="wk">Автопілот</div><h2>Минуло ${S.w-w0} тиж.</h2>${why?`<p class="res"><b>Автопілот зупинився:</b> ${why}</p>`:''}<div class="sum"><div>Статок: ${G.usdC(v0)} → <b>${G.usdC(G.worth())}</b></div><div>Статус: «${G.RANKS[S.rank][1]}» · справ: ${G.nBiz()} · зв'язків: ${S.ties}</div>${unlockedNow.length?`<div>Нові досягнення: ${unlockedNow.join(', ')}</div>`:''}</div>
    <div class="log apl">${ev.slice(-40).reverse().map(x=>`<div>${x}</div>`).join('')||'<div>Спокійні тижні без пригод.</div>'}</div>
    <button class="ch go" data-autodone>Взяти керування →</button>`);return}
  setTimeout(step,16);
 };
 setTimeout(step,30);
}

/* ---------- МЕНЮ ---------- */
const VER='2026.11.27';
function fbUrl(en){const s=S;const ab=meta.runs.length;let b=`**Що сподобалось:**\n\n**Що заплутало чи дратувало:**\n\n**Де й чому ви зупинились:**\n\n---\nВерсія ${VER} · партій зіграно: ${ab}`;
 if(s&&en)b+=` · ${G.CHARS[s.ch].n}, ${s.mode}, складність ${s.dif} · фінал «${en.t}» · тиждень ${s.w} · рахунок ${en.score}`;
 return `https://github.com/korotycheugen-ui/kupon93/issues/new?labels=feedback&title=${encodeURIComponent('Відгук: КУПОН \'93')}&body=${encodeURIComponent(b)}`}
function menu(){
 unpop();S=null;const sv=ls.get(SAVE);const n=Object.keys(meta.ach).length;
 openModal(`<div class="keyart">${G.ART.keyP()}<div class="kick">Справа № 93 · Україна · 1993–1998</div></div><div class="big">Купон <b>'93</b></div>
  <p>Україна, 1993–1998. Гіперінфляція, рекет, піраміди, гривня, криза. Шість років, щоб вижити — і, можливо, стати олігархом.</p>
  <div class="rate0" id="r0">$1 = 650 крб</div><p style="font-size:13px">так виглядав курс купона протягом 1993 року</p>
  <a class="ch go big2" href="swipe.html" style="display:block;text-decoration:none">Легка гра · свайп<small>5 хвилин · тягни картку вліво чи вправо</small></a>
  ${!(sv&&sv.v===4&&!sv.over)&&!meta.runs.length?`<button class="ch big2" data-quick>Повна гра · 15 хвилин<small>2 дотики — і ви в 1993-му</small></button>`:''}
  ${sv&&sv.v===4&&!sv.over?`<button class="ch go" data-cont>Продовжити · ${G.CHARS[sv.ch].n}, ${G.yearOf(sv.w)}${sv.mode==='daily'?' (виклик дня)':sv.mode==='quick'?' (15 хвилин)':sv.mode==='sprint'?' (спринт)':''}</button>`:''}
  <button class="ch ${sv||!meta.runs.length?'':'go'}" data-new>${meta.runs.length?'Нова гра':'Нова гра з налаштуваннями'}</button>
  <button class="ch daily" data-daily>Виклик дня · ${dayStr()}<small>15 хвилин, однаковий день для всіх — порівняйте результат з друзями${meta.daily&&meta.daily[dayStr()]?` · ваш рекорд сьогодні: ${fmt(meta.daily[dayStr()])}`:''}</small></button>
  <div class="mrow2"><button class="ch" data-achs>Досягнення · ${n}/${G.ACH.length}</button><button class="ch" data-recs>Рекорди</button></div>
  <div class="mrow2"><button class="ch" data-help>Як грати</button><button class="ch" data-mgmenu>Міні-ігри</button></div>
  <button class="ch" data-plg>Пролог<small>як усе почалося · 1 хвилина</small></button>
  <a class="ch fb" href="${fbUrl()}" target="_blank" rel="noopener">Відгук автору<small>що сподобалось, що заплутало, де ви кинули гру</small></a>
  <p class="note">Натхненно реальними подіями. Імена, фірми й сюжети вигадані.<br>© 2026 Євгеній Коротич. Усі права захищено.</p>`,'start');
 const el=$('#r0');if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent='$1 = 650 → 32 000 крб';return}
 const t0=performance.now();(function tick(t){if(!document.getElementById('r0'))return;const k=Math.min(1,(t-t0)/3200);el.textContent=`$1 = ${fmt(650*Math.pow(50,k))} крб`;if(k<1)requestAnimationFrame(tick)})(t0);
}
let qMode='quick',pickCh='eng',pickDif=1,pickMode='full',pickLook=0,pickStory=false,pickKids=false;
function missionHtml(again){const c=G.CHARS[S.ch],D=G.DREAMS[S.ch],sg=G.SIG[S.ch],sd=typeof sg[1]==='function'?sg[1](S):sg[1],short=S.mode!=='full';
 const aff=(G.AFF[S.ch]||[]).map(k=>G.BIZ[k].L[0].n).join(', ');
 if(S.prog&&!again)return `<div class="mission">${G.ART.portrait(S.ch,1)}</div><div class="wk">${c.n}, ${c.role}</div><h2>${short?'Мета: пережити 1993 рік':'Мета: провести сім\'ю до 1999 року'}</h2>
 <p class="txt">Гроші, сім'я і здоров'я мають бути вище нуля. Почніть з базару, а гра підкаже решту — нові можливості відкриватимуться по одній.</p>
 ${D?`<div class="sum"><b>Мрія: ${D.n}</b></div>`:''}
 <button class="ch go" data-goalok>Почати →</button>`;
 return `<div class="mission">${G.ART.portrait(S.ch,1)}</div><div class="wk">${c.n}, ${c.role}</div><h2>${short?'Ваша мета: пережити 1993 рік':'Ваша мета: провести сім\'ю до 1999 року'}</h2>
 <p class="txt">${short?`26 ходів, кожен — два тижні. Не дайте здоров'ю й настрою сім'ї впасти до нуля. Наприкінці отримаєте результат, яким можна поділитися.`:`Шість років гіперінфляції, рекету й криз. Не дайте здоров'ю й настрою сім'ї впасти до нуля. Ваш результат — не лише статок, а й сім'я, люди, яким ви допомогли, і чесність.`}</p>
 <div class="sum"><b>Як цього досягти</b><div>1. Продайте товар на базарі й міняйте купони на долари — купони тануть щотижня.</div><div>2. Відкрийте першу справу у «Справах»: ★ ${aff} — для вас вигідніші.</div><div>3. Не забувайте родину: вечір з родиною, уроки з дітьми, відпочинок.</div><div>4. Не знаєте, що робити, — блок «Що зробити зараз» у «Діях».</div></div>
 ${D?`<div class="sum"><b>Мрія: ${D.n}${short?' (у повній кампанії)':''}</b><div>${D.how||D.d}</div></div>`:''}
 <div class="sum"><b>Фірмова дія ★ ${sg[0]}</b><div>${sd} Раз на 26 тижнів, у вкладці «Дії».</div></div>
 <button class="ch go" ${again?'data-back':'data-goalok'}>${again?'Повернутися до гри':'Зрозуміло, почати →'}</button>`}
function newGame(){unpop();S=pickMode==='daily'?G.fresh(Object.keys(G.CHARS)[daySeed()%Object.keys(G.CHARS).length],1,'daily',daySeed()):G.fresh(pickCh,pickKids?0:pickDif,pickMode,null,pickLook,pickStory,pickKids);S.tut=meta.tutDone?null:0;S.prog=meta.runs.length<3&&pickMode!=='daily'?1:0;S.tabsOn={};G.tab='acts';prev={};startWeek([]);if(S.modal&&S.w===1){S.modal.stage='goal';save();render()}if(!meta.plg)prolog(0)}
function quickSel(){
 openModal(`<div class="wk">Швидкий старт</div><h2>Хто ви в 1993-му?</h2><p class="txt">${qMode==='quick'?`Україна, гіперінфляція. Мета — пережити 1993 рік: 26 ходів, кожен — два тижні. Купони тануть, тож думайте швидко.`:`Україна, гіперінфляція. Мета — провести сім'ю до 1999 року. Купони тануть щотижня, тож думайте швидко.`}</p>
  <div class="chips qmode"><button class="chip ${qMode==='quick'?'on':''}" data-qm="quick">15 хвилин · 1993</button><button class="chip ${qMode==='full'?'on':''}" data-qm="full">Уся історія · 1993–1998</button></div><div class="qch">${Object.keys(G.CHARS).map(k=>`<button class="qc" data-qch="${k}"><i class="av">${G.ART.portrait(k,1)}</i><b>${G.CHARS[k].n}</b><small>${G.CHARS[k].role}</small></button>`).join('')}</div>
  <button class="ch" data-menu>Назад</button>`,'start')}
function charSel(){
 openModal(`<div class="wk">Нова гра</div><h2>Хто ви в 1993-му?</h2>
  <div class="chars">${Object.keys(G.CHARS).map(k=>{const c=G.CHARS[k];return `<button class="chc pc ${k===pickCh?'on':''}" data-pickch="${k}"><i class="av">${G.ART.portrait(k,k===pickCh?2:1)}</i><b>${c.n}, ${c.role}${meta.won[k]?' <span class="lv">пройдено</span>':''}</b><span>${c.bio}</span><small>${c.perk}</small></button>`}).join('')}</div>
  <h3 class="h3">Складність</h3><div class="difs">${G.DIFF.map((d,i)=>`<button class="chc ${i===pickDif?'on':''}" data-dif="${i}"><b>${d.n}</b><small>${d.d}</small></button>`).join('')}</div>
  <h3 class="h3">Образ</h3><div class="difs">${G.LOOKS.map((l,i)=>`<button class="chc ${i===pickLook?'on':''}" data-look="${i}"><b>${l.n}</b><small>${l.d}</small></button>`).join('')}</div>
  <h3 class="h3">Режим</h3><div class="difs two"><button class="chc ${pickStory&&!pickKids?'on':''}" data-story="1"><b>«Історія»</b><small>Без програшу: сюжет, стосунки й справи без стресу</small></button><button class="chc ${pickKids?'on':''}" data-kidsm="1"><b>Сімейний</b><small>Для дітей і підлітків: без бандитів, алкоголю й ставок; не можна програти</small></button></div>
  <h3 class="h3">Тривалість</h3><div class="difs two"><button class="chc ${pickMode==='quick'?'on':''}" data-mode="quick"><b>15 хвилин</b><small>1993 рік за 26 ходів: кожен хід — два тижні</small></button><button class="chc ${pickMode==='full'?'on':''}" data-mode="full"><b>Повна кампанія</b><small>1993–1998, 312 тижнів, усі сюжети й фінали</small></button><button class="chc ${pickMode==='sprint'?'on':''}" data-mode="sprint"><b>Спринт</b><small>Лише 1993 рік — 52 тижні, хвилин на 30</small></button></div>
  <button class="ch go" data-start>Почати</button><button class="ch" data-menu>Назад</button>`,'start');
}
function achList(){
 openModal(`<div class="wk">Відкрито ${Object.keys(meta.ach).length} з ${G.ACH.length}</div><h2>Досягнення</h2><div class="achs">${G.ACH.map(a=>a[4]&&!meta.ach[a[0]]?`<div class="secret"><b>???</b><small>Секретне досягнення</small></div>`:`<div class="${meta.ach[a[0]]?'on':''}"><b>${a[1]}</b><small>${a[2]}</small></div>`).join('')}</div><button class="ch go" data-back>Назад</button>`,S?'':'start');
}
function recs(){
 openModal(`<h2>Рекорди</h2><div class="sum">${meta.runs.length?meta.runs.map((r,i)=>`<div>${i+1}. <b>${fmt(r.score)}</b> · ${r.m==='daily'?'виклик дня · ':r.m==='quick'?'15 хв · ':r.m==='sprint'?'спринт · ':''}${G.CHARS[r.ch].n} · ${r.t} · ${G.usdC(r.worth)} · ${G.DIFF[r.dif].n.toLowerCase()} · до ${r.y}</div>`).join(''):'Ще немає завершених ігор.'}</div><button class="ch go" data-back>Назад</button>`,'start');
}

/* ---------- НАВЧАННЯ І ДОВІДКА ---------- */
meta.tabSeen=meta.tabSeen||{};meta.tips=meta.tips||{};
let popOn=null;
function pop(html,cls){const p=$('#pop');p.innerHTML=`<div class="popc">${html}</div>`;p.className='pop '+(cls||'');p.hidden=false;popOn=true}
function unpop(){$('#pop').hidden=true;popOn=null;document.querySelectorAll('.tut-hl').forEach(e=>e.classList.remove('tut-hl'))}
const INTRO=[
 [`Суть гри`,`Ви — звичайна сім'я в Україні 1993 року. Завод не платить, гроші знецінюються щотижня, на базарі — рекет. Мета — провести сім'ю крізь шість років, до 1999-го: зберегти здоров'я, настрій сім'ї й свободу. А якщо пощастить — розбагатіти.`],
 [`Як іде хід`,`Один хід — це тиждень. Спершу — подія з вибором. Потім ви витрачаєте <b>сили</b> (кружечки) на дії: робота, базар, сім'я, нетворкінг. Далі тиснете <b>«Кінець тижня»</b>: сім'я їсть, курс росте, справи приносять гроші. Усього 312 тижнів.`],
 [`Головне правило 1993-го`,`<b>Купони тануть.</b> Ціни ростуть на 5–10% щотижня, тож купони в кишені щотижня дешевшають. Тримайте заощадження в <b>доларах</b> (міняла — у вкладках «Базар» і «Гроші») або в товарі. Після реформи 1996-го прийде стабільна гривня.`],
 [`Як розбагатіти`,`Продайте те, що дали замість зарплати, → торгуйте на базарі → їздіть човником за кордон → відкрийте першу справу (ларьок — $250) → розширюйтесь і заводьте <b>зв'язки</b>. Не забувайте про сім'ю: настрій 80+ дає додаткову силу, а голод і холод можуть закінчити гру.`],
 [`Ризики`,`Справи приносять гроші, але й <b>увагу рекету</b>. Чим вона вища, тим частіше приходять «спортсмени». «Криша» від бригади чи міліції захищає. Кримінальна репутація понад 45 разом з високою увагою — ризик обшуку й суду.`],
 [`Що далі`,`Перші кроки вас проведе <b>навчання</b>. Будь-який показник на екрані можна натиснути — і побачити, що він означає й як на нього впливати. Повна довідка — в меню, кнопка «Як грати». Успіхів у 90-х!`]
];
function introSlides(i){
 const [h,t]=INTRO[i];
 openModal(`<div class="wk">Знайомство з грою · ${i+1} з ${INTRO.length}</div><h2>${h}</h2><p class="txt">${t}</p>
  <div class="dots">${INTRO.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>
  ${i<INTRO.length-1?`<button class="ch go" data-intro="${i+1}">Далі →</button>`:`<button class="ch go" data-introdone>Почати гру →</button>`}
  ${i>0?`<button class="ch" data-intro="${i-1}">← Назад</button>`:''}<button class="lnk" data-introdone>Пропустити знайомство</button>`,'start');
}
const TUT=[
 {core:1,sel:'#hud .gas',h:`Стежте за чотирма картками`,t:`<b>Гроші</b>, <b>сім'я</b> і <b>здоров'я</b> мають бути вище нуля. <b>Ризик</b> — щоб був низьким. Натисніть на картку — побачите пояснення.`},
 {sel:'[data-s="en"]',h:`Сили`,t:`Сили — ваш час. Кожна дія коштує 1 силу, поїздка за кордон — 3. Щотижня сили відновлюються. Але якщо тижнями працювати без відпочинку й без сім'ї, накопичується втома — і вона б'є по здоров'ю.`},
 {sel:'#hud .dream',h:`Мрія вашого персонажа`,t:`У кожного героя своя мрія — і своя фірмова дія ★ у вкладці «Дії», яку можна використати раз на пів року. Здійснена мрія — окремий фінал і великий бонус до рахунку.`,skip:()=>!document.querySelector('#hud .dream')},
 {sel:'#hud .goalline',h:`Завдання`,t:`Три цілі на 6 тижнів. За кожну — долари й бонус. Найпростіший спосіб зрозуміти, чим зайнятися. Кнопка нижче відкриває всі показники: запаси, репутацію, статус і всі завдання.`,skip:()=>!document.querySelector('#hud .goalline')},
 {sel:'#news',h:`Новини й тиждень`,t:`Телевізор показує новини країни, а рядок під ним — особливість цього тижня: ажіотаж на товар, морози, рейди. Він підказує, що вигідно саме зараз.`},
 {sel:'#hint',h:`Поради`,t:`Жовтий рядок підказує найважливіше саме зараз: голод, зайві купони, замовлення, загроза рекету. Натисніть «ще», щоб побачити інші поради. Вимкнути їх можна в «Журналі».`,skip:()=>$('#hint').hidden},
 {sel:'#tabs',h:`Вкладки`,t:`<b>Дії</b> — що робити цього тижня. <b>Базар</b> — купити й продати товар, обміняти валюту, купити їжу. <b>Справи</b> — замовлення, бізнес, «криша». <b>Гроші</b> — міняла, банк, кредити. <b>Сім'я</b> — діти, речі для дому, пояснення показників. <b>Журнал</b> — історія й досягнення.`},
 {sel:'.supply',h:`Запаси`,t:`Тут швидко купуються їжа й паливо. Увімкнена <b>автозакупівля</b> сама докуповує їх наприкінці тижня, якщо є гроші. Залиште її ввімкненою, поки освоюєтесь.`},
 {sel:'[data-act="bazaar"]',h:`Перший крок`,t:`Найкращий початок: <b>станьте на базарі</b> й продайте те, що вам видали замість зарплати. Потім обміняйте зайві купони на долари — у тій самій вкладці «Базар», розділ «Міняла».`},
 {core:1,sel:'.now',h:`Не знаєте, що робити?`,t:`Тут гра сама підказує найкорисніші дії. Просто натискайте зверху вниз.`,skip:()=>!document.querySelector('.now')},
 {core:1,sel:'#endBtn',h:`Кінець тижня`,t:`Сили скінчились — тисніть тут. Нові вкладки й дії відкриватимуться самі, по одній.`}
];
function tutShow(){
 if(!S||S.tut==null||S.modal||autoRun)return;
 let i=S.tut;while(TUT[i]&&((TUT[i].skip&&TUT[i].skip())||(meta.tutCore&&!TUT[i].core)))i++;S.tut=i;
 if(!TUT[i]){S.tut=null;meta.tutDone=1;saveMeta();unpop();toast('Навчання завершено. Довідка — у меню, «Як грати».','goal');return}
 const st=TUT[i];if(st.sel==='.supply'||st.sel==='.now'||st.sel==='[data-act="bazaar"]'){if(G.tab!=='acts'){G.tab='acts';render();return}}
 document.querySelectorAll('.tut-hl').forEach(e=>e.classList.remove('tut-hl'));
 const el=document.querySelector(st.sel);if(el){el.classList.add('tut-hl');el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 const tn=meta.tutCore?TUT.filter(t=>t.core):TUT,ti=tn.indexOf(st)+1;
 pop(`<div class="wk">Навчання · ${ti} з ${tn.length}</div><h3>${st.h}</h3><p>${st.t}</p><div class="bts">${i>0?btn('data-tut="-1"','← Назад'):''}${btn('data-tut="1"',i<TUT.length-1?'Далі →':'Готово','pri')}${btn('data-tutskip','Пропустити навчання')}</div>`,'tut');
}
const TABI={
 market:[`Базар і міняла`,`Щоб торгувати, витратьте 1 силу на «Стати на базарі». Купуйте дешевше — продавайте дорожче: ціна падає з кожною проданою одиницею, тож великі партії продавайте частинами. Кількість обирайте кнопками «1 / 5 / 10 … Макс». У «Міняли» введіть суму в доларах — одразу побачите, скільки отримаєте.`],
 biz:[`Справи`,`<b>Замовлення</b> — клієнти платять у 1,5–2 рази більше за товар, але чекають до дедлайну. <b>Свої справи</b> щотижня приносять долари, кожну можна розширювати. Але справи підвищують увагу рекету — внизу видно ризики й «кришу».`],
 money:[`Гроші`,`<b>Міняла</b> — купони на долари й назад. <b>Піраміди</b> обіцяють казкові відсотки й колись лопаються — встигніть забрати. <b>Банк</b> захищає долари від злодіїв, <b>кредит</b> дорогий, <b>сертифікати</b> (1995–1997) відкривають шлях у власники заводу.`],
 family:[`Сім'я`,`Тут доля дітей, бабусі й половинки, пояснення кожного показника, <b>помічник</b> (+1 сила) і <b>речі для дому</b>. Кожна річ дає щотижневий бонус: настрій, здоров'я, освіту дітей, сили. Лінії речей можна прокачувати.`],
 log:[`Журнал`,`Історія всього, що з вами сталося, досягнення й налаштування: поради, повторне навчання, довідка.`]
};
function tabIntro(t){if(!meta.tutDone||meta.tabSeen[t]||!TABI[t]||S.tut!=null)return;meta.tabSeen[t]=1;saveMeta();
 pop(`<div class="wk">Вперше тут</div><h3>${TABI[t][0]}</h3><p>${TABI[t][1]}</p><div class="bts">${btn('data-unpop','Зрозуміло','pri')}</div>`)}
const TIPS=[
 ['order',()=>S.orders.length>0,`Перше замовлення!`,`Клієнт хоче товар і платить більше за базар. Подивіться у вкладці «Справи», що саме потрібно, — купіть на базарі чи за кордоном і віддайте до дедлайну. Зірване замовлення коштує зв'язків.`],
 ['abroad',()=>!!S.abroad,`Ви за кордоном`,`Вкладка «Базар» тепер — закордонний ринок. Купуйте за долари: вдома продасте в 2–3 рази дорожче. На кордоні митник може забрати частину — зв'язки допомагають.`],
 ['biz',()=>G.nBiz()>0,`Перша справа!`,`Тепер щотижня приходитимуть долари. Дія «Об'їхати точки» підвищує дохід на 25%. Слідкуйте за увагою рекету — коли вона росте, подумайте про «кришу» у вкладці «Справи».`],
 ['heat',()=>S.heat>=45&&!S.roof,`Увага рекету росте`,`Чим вища увага, тим частіше приходить рекет, а на 100 буде «наїзд». Знизити її допомагають «Об'їхати точки», нетворкінг, допомога громаді. «Криша» прибирає рекет зовсім.`],
 ['ties5',()=>S.ties>=5,`Нові двері`,`У вас 5 зв'язків — відкрилася «Сауна з потрібними людьми» у вкладці «Дії». Кожен зв'язок дає дохід, знижки й кращий курс. Наступні рівні — на 12, 25 і 40 зв'язках.`],
 ['mood',()=>S.mood<40,`Сім'я втомилася`,`Настрій сім'ї низький. Якщо він двічі впаде до нуля — гра закінчиться. Вечір з родиною, речі для дому, подарунки й море піднімають настрій.`],
 ['hunger',()=>S.food<4&&!S.auto,`Мало їжі`,`Їжі менше ніж на тиждень, а автозакупівлю вимкнено. Купіть їжу у «Запасах» (вкладка «Дії») — голод б'є по здоров'ю.`],
 ['grn',()=>S.w>=G.REFORM,`Тепер гривня`,`Купони обміняли на гривні. Інфляція майже зникла — тепер гроші можна тримати і в гривнях. Але 1998-го буде криза: пам'ятайте про долари.`]
];
function tipTick(){if(!S||S.modal||S.tut!=null||popOn||autoRun)return;
 meta.lessons=meta.lessons||{};
 for(const l of G.LESSONS)if(!meta.lessons[l[0]]&&l[4](S)){meta.lessons[l[0]]=1;saveMeta();if(Object.keys(meta.lessons).length>=G.LESSONS.length)unlock('lessons');return pop(`<div class="wk">Урок 90-х для сьогодні · ${Object.keys(meta.lessons).length} з ${G.LESSONS.length}</div><h3>${l[1]}</h3><p><b>Тоді:</b> ${l[2]}</p><p><b>Сьогодні:</b> ${l[3]}</p><div class="bts">${btn('data-unpop','Зрозуміло','pri')}</div>`,'lesson')}
 if(breakTick())return;
 if(!meta.tutDone)return;
 for(const [id,c,h,t] of TIPS)if(!meta.tips[id]&&c()){meta.tips[id]=1;saveMeta();pop(`<div class="wk">Підказка</div><h3>${h}</h3><p>${t}</p><div class="bts">${btn('data-unpop','Зрозуміло','pri')}</div>`);return}}
const INFO={
 cash:[`Купони / гривні`,`Національна валюта. До вересня 1996 — купоно-карбованці, які щотижня знецінюються на 5–10% (у 1993-му найшвидше). Ними платять зарплату, за ними продають на базарі. Тримайте мінімум на їжу, решту міняйте на долари. Після реформи — гривні, стабільні до кризи 1998-го.`],
 usd:[`Долари`,`Надійні гроші 90-х. Ними купують справи, речі для дому, квитки за кордон. Великі суми вдома ризиковані (квартирні злодії) — допомагають залізні двері, пес або депозит у банку.`],
 food:[`Їжа`,`Сім'я з'їдає 4 пайки на тиждень. Без їжі — здоров'я −14 щотижня. Купуйте в «Запасах», вирощуйте картоплю на дачі (посадка у квітні, копання з серпня), або увімкніть автозакупівлю.`],
 fuel:[`Паливо`,`Взимку (грудень–березень) потрібно 2 одиниці на тиждень, інакше холод б'є по здоров'ю. Газовий котел зменшує потребу, обігрівач пом'якшує холод. Хмиз можна збирати на дачі восени й узимку.`],
 hp:[`Здоров'я`,`Здоров'я всієї сім'ї. Падає від голоду, холоду, важкої роботи, хвороб. Нижче 40 — мінус одна сила. Якщо впаде до нуля вдруге — гра закінчиться. Піднімають: «Відлежатися», аптечка, лікар, секція плавання, море.`],
 news:[`Новини`,`Телевізор показує, що відбувається в країні цього тижня — це атмосфера 90-х і підказка, куди рухається економіка. Під ним, якщо є, — особливість тижня, яка прямо впливає на гру: ажіотаж на товар, морози, рейди податківців.`],
 dream:[`Мрія`,`У кожного персонажа своя мрія — справа життя. Прогрес видно на смужці. Здійснена мрія дає окремий рядок у фіналі, досягнення й +15 000 до рахунку. Фірмова дія ★ у вкладці «Дії» допомагає наблизитися до неї.`],
 mood:[`Настрій сім'ї`,`Щотижня трохи падає сам. 80+ — сім'я підтримує вас: +1 сила. Нижче 30 — сварки: −1 сила. Якщо вдруге впаде до нуля — сім'я поїде. Піднімають: вечір з родиною, телевізор та інші речі, подарунки, свята, порядність 60+.`],
 heat:[`Увага рекету`,`Наскільки ви помітні для бандитів. Росте від справ, обміну валют, темних оборудок. Щотижня спадає сама. Від неї залежить шанс рекету, на 100 — «наїзд». «Криша» прибирає обидві загрози. Знижують: «Об'їхати точки», нетворкінг, допомога громаді.`],
 ties:[`Зв'язки`,`Головний ресурс 90-х. Дають: до +15% доходу справ, знижку на справи до 20%, менший курс у міняли, захист на митниці й від рекету, частіші зарплати й кращі замовлення. Набирайте нетворкінгом: кум → сауна (5) → ресторан (12) → полювання (25) → прийом у мера (40). Без підтримки поволі зменшуються.`],
 en:[`Сили`,`Скільки дій можна зробити за тиждень. Звичайна дія — 1 сила, поїздка за кордон — 3. Більше сил: пральна машина, посудомийка, мобільний, авто, помічник, кава (раз на тиждень), настрій 80+, статуси «Ларьочник», «Бізнесмен», «Магнат».`],
 rank:[`Статус`,`Ваше місце в житті за статком: від «Злидаря» до «Олігарха». Статуси «Ларьочник», «Бізнесмен» і «Магнат» дають +1 силу назавжди.`],
 repB:[`Ділова репутація`,`Росте, коли відкриваєте й розширюєте справи, виконуєте замовлення, ходите на ділові зустрічі. Дає до +15% доходу справ, дорожчі замовлення, дешевший кредит і відкриває сюжети (вибори 1998-го).`],
 repC:[`Кримінальна репутація`,`Росте від бригад, бандитської «криші» й кримінальних рішень. Плюс — рекет приходить рідше. Мінус — від 45 разом з увагою 90+ можливий обшук і суд. Спадає сама без бандитської «криші», знижується благодійністю й допомогою громаді.`],
 repH:[`Порядність`,`Чесні вчинки, допомога людям, благодійність. Від 60 — настрій сім'ї +1 щотижня. Впливає на фінал і на деякі сюжети.`],
 edu:[`Освіта дітей`,`Росте від уроків з дітьми, енциклопедій, курсів, комп'ютера; поволі падає без занять. Від 60 — дохід справ +5%. Визначає, чи вступить Оля без хабаря і ким стане Сашко.`],
 goals:[`Завдання`,`Три цілі на 6 тижнів. Прогрес видно на смужці. Нагорода — долари й бонус. Не встигли — нічого страшного, прийде нова ціль.`]
};
function showInfo(k){const x=INFO[k];if(!x)return;pop(`<h3>${x[0]}</h3><p>${x[1]}</p><div class="bts">${btn('data-unpop','Зрозуміло','pri')}</div>`)}
function help(){
 const sec2=(h,t,open)=>`<details ${open?'open':''}><summary>${h}</summary><div>${t}</div></details>`;
 openModal(`<div class="wk">Довідка</div><h2>Як грати</h2><div class="helpb">
 ${sec2('Суть гри',`<p>Ви — сім'я в Україні 1993–1998 років. Треба прожити 312 тижнів: не допустити голоду й холоду, зберегти сім'ю й свободу. Чим більший статок наприкінці — тим кращий фінал і рахунок. Є 5 героїв з різними перевагами й 3 рівні складності.</p>`,1)}
 ${sec2('Як іде тиждень',`<p>1. Подія з вибором (і факт про 90-ті).<br>2. Ви витрачаєте сили на дії у вкладках.<br>3. «Кінець тижня»: сім'я їсть і гріється, курс змінюється, справи платять, приходить підсумок.</p>`)}
 ${sec2('Перші 10 тижнів: що робити',`<p>• Продайте на базарі те, що дали замість зарплати.<br>• Зайві купони одразу міняйте на долари — вони тануть.<br>• Ходіть на роботу й підробляйте, раз на тиждень — вечір з родиною.<br>• Зберіть $100–150 і з'їздіть човником у Польщу.<br>• Посидьте з кумом: зв'язки знадобляться.<br>• До весни назбирайте $250 на ларьок. У квітні посадіть картоплю на дачі.</p>`)}
 ${sec2('Що де шукати',`<p><b>Дії</b> — робота, нетворкінг, сім'я, поїздки, запаси.<br><b>Базар</b> — торгівля, міняла, гастроном.<br><b>Справи</b> — замовлення, бізнес, ризики, «криша».<br><b>Гроші</b> — міняла, піраміди, банк, ОВДП, кредит, сертифікати.<br><b>Сім'я</b> — діти, що дають показники, помічник, речі для дому.<br><b>Журнал</b> — історія, досягнення, налаштування.<br>Кнопка <b>Автопілот</b> угорі перемотує тижні.</p>`)}
 ${sec2('Що перевіряти щотижня',`<p>• Їжа на 1+ тиждень, взимку — паливо.<br>• Здоров'я й настрій вище 40.<br>• Купони не лежать мертвим вантажем (до 1996-го).<br>• Жовтий рядок порад і модифікатор тижня.<br>• Замовлення з дедлайнами (червона цифра на вкладці «Справи»).<br>• Увага рекету: якщо вище 50 — «криша» або нетворкінг.<br>• Не лишайте сил невикористаними.</p>`)}
 ${sec2('Мрія, втома й сім\'я',`<p><b>Мрія.</b> У кожного персонажа своя мрія й фірмова дія ★ (раз на пів року). Здійснена мрія — окремий фінал і +15 000 до рахунку.<br><b>Втома.</b> Що більше справ, то більше навантаження. Якщо тижнями не відпочивати й не бути з сім'єю, втома б'є по здоров'ю.<br><b>Сім'я.</b> Нові речі не замінюють вас. Якщо стосунки охолонуть, рідні можуть піти.<br><b>Торг.</b> На базарі можна торгуватися: більше грошей або покупець піде.<br><b>Події.</b> Наслідки виборів показано натяками ↑↓, а точні цифри — вже після рішення. Увімкнути точні цифри можна в «Журналі».</p>`)}
 ${sec2('Показники',`<p>Натисніть будь-яку картку показника на головному екрані — з'явиться пояснення. Коротко: <b>зв'язки</b> дають дохід, знижки й захист; <b>ділова</b> репутація — дохід; <b>кримінальна</b> — захист від рекету, але ризик суду; <b>порядність</b> — настрій; <b>освіта</b> — доля дітей і +5% доходу; <b>настрій 80+</b> — додаткова сила.</p>`)}
 ${sec2('Гроші й торгівля',`<p>Базар: ціна падає з кожною проданою одиницею й відновлюється за тиждень-два — продавайте частинами. Імпорт (джинси, шкірянки, техніка) купується лише за кордоном за долари. Замовлення платять у 1,5–2 рази більше за ринок. Піраміди обов'язково лопаються — питання лише коли.</p>`)}
 ${sec2('Справи й ризики',`<p>Справа щотижня приносить долари й увагу рекету. Чим більше справ — тим нижча ефективність (крадуть), «Об'їхати точки» допомагає. Без «криші» рекет приходить з шансом, що залежить від уваги; на 100 уваги — «наїзд». «Криша» прибирає обидва. Кримінальна репутація 45+ і увага 90+ — ризик обшуку.</p>`)}
 ${sec2('Як можна програти',`<p>Лише трьома способами: здоров'я вдруге впало до нуля, настрій сім'ї вдруге впав до нуля (перший раз гра дає шанс), або суд після повторного обшуку.</p>`)}
 ${sec2('Словничок 90-х',`<p><b>Купон</b> — купоно-карбованець, гроші 1992–1996. <b>Човник</b> — торговець, що возить товар з-за кордону в картатих сумках. <b>Криша</b> — захист бізнесу за плату. <b>Рекет</b> — вимагання грошей у підприємців. <b>Міняла</b> — вуличний обмінник валют. <b>Бомбити</b> — підвозити людей на своїй машині за гроші. <b>Піраміда</b> — фонд, що платить старим вкладникам грошима нових.</p>`)}
 </div>
 <button class="ch go" data-back>Зрозуміло</button>${S?'<button class="ch" data-tutagain>Пройти навчання ще раз</button>':''}`,S?'':'start');
}

/* ---------- МІНІ-ІГРИ І ОСЕЛЯ ---------- */
function mgMenu(){openModal(`<div class="wk">Ігри з 90-х</div><h2>Міні-ігри</h2><p class="txt">Можна грати просто так, без кампанії. А в самій грі вони дають нагороди — вкладка «Дії», розділ «Ігри».</p>
 <button class="ch go" data-mgplay="catch">«Картата сумка»<small>аркада: ловіть товар, тікайте від митника · рекорд ${localStorage.getItem('k93_mg_catch')||0}</small></button>
 <button class="ch go" data-mgplay="memory">«Пам'ятка «Турбо»»<small>знайдіть пари вкладишів · рекорд ${localStorage.getItem('k93_mg_mem')||0}</small></button>
 <button class="ch" data-menu>Назад</button>`,'start')}
function mgWeek(k){if(S.en<1)return toast('Немає сил');S.mgW=S.mgW||{};if(S.mgW[k]===S.w)return toast('Раз на тиждень');S.en--;S.mgW[k]=S.w;save();
 G.MG[k==='catch'?'catchGame':'memoryGame'](sc=>{const b=snap();let t;
  if(k==='catch'){const u=Math.floor(sc/100)*[1,1.5,2,2.5,3,3.5][G.yearOf(S.w)-1993];if(u>0)S.usd+=u;S.mood+=3;t=`Рахунок ${sc}: виграш ${G.usd(u)}`;if(sc>=400){const st=G.giveSticker();t+=` і вкладиш «${G.STK[st][0]}»`}}
  else{const q=Math.max(1,Math.round(sc/40));S.rel.sa+=4+q;S.edu+=q;S.mood+=2+q;t=`Сашко в захваті! Стосунки +${4+q}, освіта +${q}`}
  G.log(`Міні-гра: ${t}`);G.norm();toast(esc(t)+deltas(b,snap()));checkAch();save();render()})}
function homeSVG(){
 const it=k=>S.items[k]||0,d=S.decor||{wall:0,cur:0,rug:1,fl:0},O='stroke="#2b2128" stroke-width="1.4" stroke-linejoin="round"';
 const lux=it('flat')>=2,walls=['#e3d3ad','#b7cfa8','#b3cbe0','#b06a62'],wall=lux?'#efe7d6':walls[d.wall];
 const curs=[['#f4f1ea','#ddd6c8'],['#b8352b','#8e241c'],['#2f5d8a','#20456a'],['#e0b030','#b88a18']],[cc,cd]=curs[d.cur];
 const id='h'+S.w;
 let s=`<svg viewBox="0 0 400 240" role="img" aria-label="Ваша квартира"><defs>
  <pattern id="${id}w1" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${wall}"/><rect width="6" height="18" fill="#000" opacity=".06"/></pattern>
  <pattern id="${id}w2" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="${wall}"/><g fill="#fff" opacity=".5"><circle cx="8" cy="8" r="3"/><circle cx="5" cy="5" r="1.6"/><circle cx="11" cy="5" r="1.6"/><circle cx="5" cy="11" r="1.6"/><circle cx="11" cy="11" r="1.6"/></g><path d="M25 22 q4 -6 0 -10 q-4 4 0 10z" fill="#2e6b3a" opacity=".35"/></pattern>
  <pattern id="${id}w0" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="${wall}"/><path d="M15 4 q5 6 0 11 q-5 -5 0 -11z M15 15 q5 6 0 11 q-5 -5 0 -11z" fill="#8a6d3b" opacity=".18"/></pattern>
  <pattern id="${id}pq" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#a87442"/><path d="M0 12 L12 0 M12 12 L24 0" stroke="#7c5230" stroke-width="2"/><path d="M0 0 L12 12 M12 0 L24 12" stroke="#c08a52" stroke-width="1" opacity=".6"/></pattern>
  <pattern id="${id}li" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#8a7458"/><rect width="10" height="10" fill="#7a6448"/><rect x="10" y="10" width="10" height="10" fill="#7a6448"/></pattern>
  <radialGradient id="${id}gl"><stop offset="0" stop-color="#fff3c2" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c2" stop-opacity="0"/></radialGradient>
 </defs>`;
 // стіна, стеля, підлога
 s+=`<rect width="400" height="176" fill="${lux?wall:`url(#${id}w${[0,1,2,0][d.wall]})`}"/><rect width="400" height="12" fill="#f3efe6"/><rect y="11" width="400" height="3" fill="#cfc6b4"/>`;
 s+=`<rect y="176" width="400" height="64" fill="url(#${id}${it('flat')>=1?'pq':'li'})"/><rect y="172" width="400" height="6" fill="#6e4a2c" ${O}/>`;
 // килим на стіні
 if(d.rug){s+=`<g><rect x="16" y="22" width="156" height="94" rx="3" fill="#8b1e2d" ${O}/><rect x="23" y="29" width="142" height="80" fill="none" stroke="#e0b030" stroke-width="3"/><rect x="29" y="35" width="130" height="68" fill="#a5263a"/>`;
  for(let i=0;i<8;i++)s+=`<path d="M${34+i*16} 37 l5 5 l-5 5 l-5 -5z M${34+i*16} 91 l5 5 l-5 5 l-5 -5z" fill="#1f4e79"/>`;
  s+=`<path d="M94 44 L124 69 L94 94 L64 69Z" fill="#1f4e79" ${O}/><path d="M94 54 L112 69 L94 84 L76 69Z" fill="#e0b030"/><circle cx="94" cy="69" r="6" fill="#8b1e2d"/><path d="M44 69 l8 -8 l8 8 l-8 8z M128 69 l8 -8 l8 8 l-8 8z" fill="#e0b030"/>`;
  for(let i=0;i<20;i++)s+=`<path d="M${20+i*8} 116 v5" stroke="#e0b030" stroke-width="1.5"/>`;s+=`</g>`}
 else if(it('flat')>=3)s+=`<rect x="40" y="30" width="110" height="70" fill="#fff" stroke="#c9a227" stroke-width="5"/><path d="M46 94 L80 60 L100 78 L118 62 L144 94Z" fill="#7cb342"/><circle cx="128" cy="48" r="8" fill="#f2c230"/>`;
 // люстра
 s+=`<circle cx="224" cy="30" r="${S.mood>=60?44:28}" fill="url(#${id}gl)"/><path d="M224 14 V20" stroke="#2b2128" stroke-width="1.5"/><path d="M208 25 Q224 17 240 25" fill="none" stroke="#b88a18" stroke-width="2.5"/>${[208,224,240].map(x=>`<path d="M${x-4} 25 h8 l-2 7 h-4z" fill="#f6e7b0" ${O}/>`).join('')}`;
 // стінка
 s+=`<g><rect x="184" y="38" width="80" height="136" fill="#7a4f2c" ${O}/><rect x="189" y="43" width="70" height="44" fill="#a7c7cf" opacity=".55" ${O}/>`;
 for(let i=0;i<5;i++)s+=`<path d="M${195+i*13} 80 l3 -12 h-6z M${195+i*13} 80 v4" stroke="#fff" stroke-width="1" fill="#e8f4f8" opacity=".9"/>`;
 s+=`<path d="M224 43 v44" stroke="#2b2128" stroke-width="1.2"/><rect x="189" y="92" width="70" height="${it('tv')?0:32}" fill="#5e3a1e"/>`;
 const bk=it('study')?['#c62828','#1565c0','#2e7d32','#e0b030','#6a1b9a','#c62828','#1565c0']:['#8d6e63','#a1887f','#6d4c41'];bk.forEach((c,i)=>s+=`<rect x="${191+i*9}" y="${it('tv')?93:100}" width="7" height="${it('tv')?0:22}" fill="${c}" ${O}/>`);
 if(it('phone'))s+=`<g transform="translate(244 116)"><rect x="-9" y="-2" width="18" height="8" rx="2" fill="#c62828" ${O}/><circle r="4" cy="1" fill="#f3efe6" stroke="#2b2128"/></g>`;
 s+=`<rect x="189" y="128" width="34" height="42" fill="#8a5a33" ${O}/><rect x="225" y="128" width="34" height="42" fill="#8a5a33" ${O}/><circle cx="219" cy="149" r="2" fill="#e0b030"/><circle cx="229" cy="149" r="2" fill="#e0b030"/></g>`;
 const tv=it('tv');if(tv){const big=tv>=4;s+=`<g><rect x="${big?190:196}" y="${big?90:94}" width="${big?68:56}" height="${big?40:34}" rx="4" fill="#2a2a2e" ${O}/><rect x="${big?195:201}" y="${big?95:99}" width="${big?58:46}" height="${big?30:24}" rx="3" fill="${tv>=2?'#4fc3f7':'#7a8f7a'}"/><path d="M${big?200:206} ${big?102:105} h${big?30:22}" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M215 90 l-8 -12 M233 90 l8 -12" stroke="#555" stroke-width="1.5"/></g>`;if(tv>=3)s+=`<rect x="200" y="124" width="40" height="4" fill="#111"/>`}
 // вікно
 const view=S.city==='odesa'?`<rect x="276" y="70" width="72" height="40" fill="#1e88e5"/><path d="M276 70 h72" stroke="#fff" stroke-width="1"/>`:S.city==='kyiv'?`<path d="M282 110 v-30 h10 v30 M298 110 v-46 h12 v46 M316 110 v-26 h10 v26 M330 110 v-38 h12 v38" fill="#90a4ae"/><path d="M304 64 q6 -12 12 0" fill="#e0b030"/>`:`<rect x="280" y="66" width="26" height="44" fill="#a9a59d"/><rect x="314" y="56" width="32" height="54" fill="#9a968e"/>${[0,1,2].map(i=>`<rect x="${284+i*7}" y="72" width="4" height="5" fill="#f6d67a"/><rect x="${318+i*9}" y="62" width="5" height="6" fill="#f6d67a"/>`).join('')}`;
 s+=`<rect x="272" y="28" width="80" height="86" fill="${G.season(S.w)==='winter'?'#c6d0dc':'#9fd0f0'}" ${O}/>${view}${G.season(S.w)==='winter'?'<rect x="272" y="104" width="80" height="10" fill="#fff"/>':''}<path d="M312 28 v86 M272 70 h80" stroke="#f3efe6" stroke-width="4"/><rect x="272" y="28" width="80" height="86" fill="none" stroke="#f3efe6" stroke-width="5"/>`;
 if(it('sat'))s+=`<g transform="translate(342 40)"><ellipse rx="7" ry="9" fill="#ddd" transform="rotate(-30)" ${O}/></g>`;
 s+=`<rect x="268" y="114" width="88" height="5" fill="#f3efe6" ${O}/>`;
 if(d.fl){s+=`<rect x="280" y="104" width="12" height="10" fill="#b5651d" ${O}/><circle cx="286" cy="99" r="7" fill="${d.fl===2?'#2e7d32':'#d32f2f'}" ${O}/>`;if(d.fl===2)s+=`<rect x="330" y="102" width="12" height="12" fill="#b5651d" ${O}/><path d="M336 102 q-8 -16 -2 -22 q8 6 2 22z" fill="#388e3c" ${O}/>`}
 s+=`<path d="M262 20 h100" stroke="#8a6d3b" stroke-width="3"/><path d="M262 20 q-4 50 4 100 h18 q-6 -50 -2 -100z" fill="${cc}" ${O}/><path d="M270 24 q-2 46 2 92 M278 24 q-2 46 2 92" stroke="${cd}" stroke-width="2" fill="none"/><path d="M362 20 q4 50 -4 100 h-18 q6 -50 2 -100z" fill="${cc}" ${O}/><path d="M354 24 q2 46 -2 92 M346 24 q2 46 -2 92" stroke="${cd}" stroke-width="2" fill="none"/>`;
 s+=`<g>${[0,1,2,3,4,5,6].map(i=>`<rect x="${284+i*8}" y="126" width="6" height="${it('kitchen')>=2?0:26}" rx="2" fill="#eceae4" ${O}/>`).join('')}</g>`;
 if(it('kitchen')>=2)s+=`<rect x="292" y="132" width="40" height="40" rx="3" fill="#f5f5f5" ${O}/><circle cx="312" cy="154" r="11" fill="#cfd8dc" ${O}/><circle cx="312" cy="154" r="6" fill="#90a4ae"/>`;
 if(it('kitchen'))s+=`<g><rect x="364" y="86" width="34" height="88" rx="4" fill="#f5f5f5" ${O}/><path d="M364 116 h34" stroke="#2b2128" stroke-width="1.2"/><rect x="391" y="94" width="3" height="14" fill="#999"/><rect x="391" y="122" width="3" height="18" fill="#999"/><text x="381" y="168" font-size="5" text-anchor="middle" fill="#888" font-family="PT Sans">ДНІПРО</text></g>`;
 // диван
 const sofa=lux?['#3d5a80','#2b4162']:['#7a4a3a','#5d3428'];
 s+=`<g><rect x="12" y="122" width="168" height="32" rx="10" fill="${sofa[0]}" ${O}/>${[52,96,140].map(x=>`<circle cx="${x}" cy="137" r="1.6" fill="${sofa[1]}"/>`).join('')}<rect x="16" y="146" width="160" height="26" rx="6" fill="${sofa[0]}" ${O}/><rect x="6" y="132" width="18" height="44" rx="7" fill="${sofa[1]}" ${O}/><rect x="168" y="132" width="18" height="44" rx="7" fill="${sofa[1]}" ${O}/>`;
 s+=`<rect x="32" y="132" width="26" height="18" rx="5" fill="#e0b030" ${O} transform="rotate(-8 45 141)"/><rect x="134" y="132" width="26" height="18" rx="5" fill="#2fa39a" ${O} transform="rotate(8 147 141)"/><path d="M70 144 h50 l4 22 h-58z" fill="#f3efe6" ${O}/><path d="M74 150 h44 M72 158 h48" stroke="#c2455a" stroke-width="2" stroke-dasharray="4 3"/></g>`;
 // килим на підлозі й столик
 s+=`<ellipse cx="150" cy="214" rx="120" ry="18" fill="#7a2f3a" ${O}/><ellipse cx="150" cy="214" rx="104" ry="13" fill="none" stroke="#e0b030" stroke-width="2" stroke-dasharray="6 4"/>`;
 s+=`<g><rect x="106" y="186" width="70" height="8" rx="2" fill="#8a5a33" ${O}/><path d="M112 194 v16 M170 194 v16" stroke="#5e3a1e" stroke-width="4"/>`;
 if(it('study')>=3)s+=`<rect x="124" y="164" width="34" height="22" rx="2" fill="#ddd" ${O}/><rect x="128" y="167" width="26" height="15" fill="#1565c0"/>`;
 else s+=`<path d="M124 186 q0 -12 10 -12 q10 0 10 12z" fill="#f3efe6" ${O}/><path d="M144 178 l8 -3" stroke="#2b2128" stroke-width="2"/><circle cx="134" cy="172" r="2" fill="#2b2128"/><rect x="152" y="180" width="8" height="6" fill="#fff" ${O}/><rect x="162" y="180" width="8" height="6" fill="#fff" ${O}/>`;
 s+=`</g>`;
 if(it('toys'))s+=`<circle cx="250" cy="214" r="9" fill="#e53935" ${O}/><path d="M241 214 h18" stroke="#fff" stroke-width="2"/>`;
 if(it('toys')>=2)s+=`<rect x="266" y="208" width="24" height="12" rx="3" fill="#455a64" ${O}/><circle cx="271" cy="221" r="3" fill="#222"/><circle cx="285" cy="221" r="3" fill="#222"/>`;
 if(S.items.dog)s+=`<g transform="translate(60 214)"><ellipse rx="20" ry="9" fill="#8d6e63" ${O}/><circle cx="20" cy="-7" r="8" fill="#8d6e63" ${O}/><path d="M24 -13 l4 -7 l3 8Z" fill="#5d4037"/><circle cx="23" cy="-8" r="1.3" fill="#2b2128"/></g>`;
 if(S.flags.baby)s+=`<g transform="translate(330 204)"><rect x="-26" y="-14" width="52" height="24" rx="4" fill="#f8bbd0" ${O}/>${[-18,-9,0,9,18].map(x=>`<path d="M${x} -14 v24" stroke="#c2185b" stroke-width="1.2"/>`).join('')}<circle cx="-6" cy="-4" r="6" fill="#ffe0b2" ${O}/></g>`;
 return s+`</svg>`}

/* ---------- КОЛЕСО, ПАСХАЛКИ, ПЕРЕРВА ---------- */
function hagDlg(k,q){const g=G.GOODS[k],base=G.loc(G.sellQuote(k,q)),o1=G.haggleOdds(k,.15),o2=G.haggleOdds(k,.3);
 const word=p=>p>=.7?'майже напевно':p>=.5?'швидше так':p>=.3?'50 на 50… або гірше':'малоймовірно';
 openModal(`<div class="wk">Базар · торг</div><h2>${g.n} × ${q}</h2><p class="txt">Перекупник крутить товар у руках: «${G.moneyC(base)} — і по руках». ${S.mod&&S.mod.g===k&&S.mod.m>1?'Сьогодні на цей товар ажіотаж — у вас сильна позиція.':'Якщо перегнете — піде до сусіда, а ціна в ряду впаде.'}</p>
  <button class="ch go" data-tr="${k},-1">Погодитись<small>${G.moneyC(base)}</small></button>
  <button class="ch" data-hagdo="${k},${q},0.15">«Накиньте ще 15%»<small>${G.moneyC(base*1.15)} · ${word(o1)}</small></button>
  <button class="ch" data-hagdo="${k},${q},0.3">«Менше ніж на 30% дорожче не віддам»<small>${G.moneyC(base*1.3)} · ${word(o2)}</small></button>
  <button class="ch" data-back>Передумати</button>`)}
function wheelSpin(){const b=snap();const r=G.spin();if(!r||typeof r==='string')return toast(esc(r||''));
 const big=['gold','cert','breath','main'].includes(r.id);
 openModal(`<div class="wk">Ярмарок · ДК «Металург»</div><h2>${esc(G.WHEEL[r.seg].n)}</h2><p class="res ${big?'bigwin':''}">${esc(r.t)}</p>${deltas(b,snap())}<button class="ch go" data-back>Далі →</button>`);
 if(big)toast(`<b>${G.WHEEL[r.seg].n}!</b>`,'ach');G.norm();checkAch();save();
}
let logoTaps=0,winTaps=0;
const WINQ=[`Бабуся Ганна махає з вікна: «Не забудь хліба купити!»`,`Сашко показує у вікно новий вкладиш.`,`Оля зачинила штори — в неї «особисте життя».`,`З вікна пахне борщем.`,`Хтось у вашому вікні вчить англійську: «London is the capital…»`,`Кіт Мурчик дивиться на вас з підвіконня з осудом.`,`На кухні грає радіо: щось про курс купона.`,`Бабуся поливає герань і хреститься на ваш бізнес.`,`Хтось стукає з того боку. Тричі.`];
function eggTap(k){
 if(k==='logo'){logoTaps++;if(logoTaps>=5&&!S.flags.egg_logo){S.flags.egg_logo=1;S.usd+=93;unlock('egg_logo');toast('Ви знайшли заначку діда в старому радіоприймачі: <b>+$93</b>!','ach');after()}return}
 if(k==='win'){winTaps++;if(winTaps>=10&&!S.flags.egg_window){S.flags.egg_window=1;S.usd+=50;S.mood+=5;unlock('egg_window');toast('Бабуся Ганна відчинила вікно й скинула вузлик: «Це тобі на чорний день». <b>+$50</b>','ach');return after()}toast(WINQ[winTaps%WINQ.length])}
}
let lastBreak=Date.now();
function breakTick(){if(meta.breakOff||Date.now()-lastBreak<45*60000)return false;lastBreak=Date.now();
 pop(`<div class="wk">Турбота про гравця</div><h3>Час на перерву?</h3><p>Ви граєте вже 45 хвилин. Встаньте, розімніться, випийте води, гляньте у вікно. Гра нікуди не дінеться — прогрес збережено.</p><div class="bts">${btn('data-breakok','Добре, дякую','pri')}${btn('data-breaknever','Не нагадувати')}</div>`);return true}

/* ---------- ПОДІЇ ІНТЕРФЕЙСУ ---------- */
function updExPrev(kind){const v=parseFloat(exAmt[kind])||0,el=document.getElementById('exprev-'+kind);if(!el||!S)return;
 if(kind==='buy'){const c=G.exQuote(1,v);el.innerHTML=v?`Віддасте ${G.moneyC(c)}${c>S.cash?' — <b class="bad">не вистачає</b>':''}`:''}
 else el.innerHTML=v?`Отримаєте ${G.moneyC(G.exQuote(-1,v))}${v>S.usd?' — <b class="bad">не вистачає доларів</b>':''}`:''}
document.addEventListener('click',e=>{
 const egg=e.target.closest('[data-egg]');if(egg&&S&&!S.modal)return eggTap(egg.dataset.egg);
 const inf=e.target.closest('[data-info]');if(inf&&S&&!S.modal&&!e.target.closest('button')){showInfo(inf.dataset.info);return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.plg!=null)return prolog(0);
 if(d.quick!=null)return quickSel();
 if(d.qm){qMode=d.qm;return quickSel()}
 if(d.qch){pickCh=d.qch;pickDif=1;pickMode=qMode;pickStory=false;pickKids=false;meta.introSeen=1;meta.tutCore=1;saveMeta();return newGame()}
 if(d.new!=null)return charSel();
 if(d.pickch){pickCh=d.pickch;return charSel()}
 if(d.dif!=null){pickDif=+d.dif;return charSel()}
 if(d.mode){pickMode=d.mode;return charSel()}
 if(d.look!=null){pickLook=+d.look;return charSel()}
 if(d.story){pickStory=!pickStory;if(!pickStory)pickKids=false;return charSel()}
 if(d.kidsm){pickKids=!pickKids;pickStory=pickKids||pickStory;return charSel()}
 if(d.mgplay){return G.MG[d.mgplay==='catch'?'catchGame':'memoryGame'](()=>{if(!S)mgMenu()})}
 if(d.mgmenu!=null)return mgMenu();
 if(d.daily!=null){pickMode='daily';const k=Object.keys(G.CHARS)[daySeed()%Object.keys(G.CHARS).length],c=G.CHARS[k];return openModal(`<div class="wk">Виклик дня · ${dayStr()}</div><h2>${c.n}, ${c.role}</h2><p class="txt">Сьогодні всі грають одним героєм на «Нормально», з однаковим початком і випадковостями. Один рік — 1993-й. Ваш рахунок можна порівняти з друзями: скопіюйте результат у фіналі.</p><p class="txt">${c.bio}</p><button class="ch go" data-start>Почати виклик</button><button class="ch" data-menu>Назад</button>`,'start')}
 if(d.new!=null&&pickMode==='daily')pickMode='full';
 if(d.start!=null){if(!meta.introSeen)return introSlides(0);return newGame()}
 if(d.intro!=null)return introSlides(+d.intro);
 if(d.introdone!=null){meta.introSeen=1;saveMeta();return newGame()}
 if(d.cont!=null){S=ls.get(SAVE);if(!S.endW){S.endW=G.LAST;S.mode='full'}S.stk=S.stk||{};G.set(S);prev={};G.tab='acts';render();if(!S.modal)closeModal();return}
 if(d.menu!=null){if(autoRun)return;save();return menu()}
 if(d.achs!=null)return achList();
 if(d.recs!=null)return recs();
 if(d.help!=null)return help();
 if(d.share!=null){const t=$('#shareTxt').value;if(navigator.share){navigator.share({text:t}).catch(()=>{});return}try{navigator.clipboard.writeText(t).then(()=>{b.innerHTML='Скопійовано — вставте в Telegram'})}catch(err){}return}
 if(d.copy!=null){const t=$('#shareTxt');try{navigator.clipboard.writeText(t.value).then(()=>{b.textContent='Скопійовано!'},()=>{t.select();b.textContent='Виділено — скопіюйте вручну'})}catch(err){t.select()}return}
 if(d.back!=null){if(S){render();if(!S.modal)closeModal()}else menu();return}
 if(!S)return;
 if(d.autostop!=null){if(autoRun)autoRun.stop=true;return}
 if(autoRun)return;
 if(d.autodlg!=null)return autoDlg();
 if(d.autogo)return autoStart(d.autogo);
 if(d.autodone!=null){prev={};render();return}
 if(d.next!=null){S.yearSum=null;S.modal.stage='ev';save();return render()}
 if(d.goalok!=null){S.modal.stage='ev';save();return render()}
 if(d.mission!=null){unpop();return openModal(missionHtml(true))}
 if(d.sumok!=null){S.modal.sumSeen=1;save();return render()}
 if(d.close!=null){S.modal=null;save();return render()}
 if(d.ch!=null)return choose(+d.ch);
 if(d.t){G.tab=d.t;if(S.prog){S.tabsOn=S.tabsOn||{};S.tabsOn[d.t]=1}render();return tabIntro(d.t)}
 if(d.unpop!=null)return unpop();
 if(d.tut!=null){S.tut=Math.max(0,S.tut+(+d.tut));return tutShow()}
 if(d.tutskip!=null){S.tut=null;meta.tutDone=1;saveMeta();unpop();return save()}
 if(d.tutagain!=null){meta.tutCore=0;meta.tutDone=0;meta.tabSeen={};meta.tips={};saveMeta();S.tut=0;G.tab='acts';closeModal();return render()}
 if(d.hintnext!=null){hintI++;return render()}
 if(d.mgweek){return mgWeek(d.mgweek)}
 if(d.talk){return res(G.talk(d.talk),snap())}
 if(d.decor){const[k,v]=d.decor.split(',');return res(G.setDecor(k,+v),snap())}
 if(d.floan){return res(G.floanOp(d.floan),snap())}
 if(d.wheel!=null)return wheelSpin();
 if(d.swap!=null)return res(G.stkSwap());
 if(d.breakok!=null){lastBreak=Date.now();return unpop()}
 if(d.breaknever!=null){meta.breakOff=1;saveMeta();return unpop()}
 if(d.qty){qty=d.qty==='max'?'max':+d.qty;return render()}
 if(d.more!=null){meta.more=meta.more?0:1;saveMeta();render();if(meta.more)$('#more').scrollIntoView({block:'start',behavior:'smooth'});return}
 if(d.hag){const[k,q]=d.hag.split(',');return hagDlg(k,+q)}
 if(d.act||d.tr||d.buy||d.item||d.shop)sfx(d.tr&&d.tr.endsWith('-1')?'coin':'click');
 const before=snap();
 if(d.hagdo){const[k,q,a]=d.hagdo.split(',');const r=G.haggle(k,+q,+a);sfx(r&&r.fail?'bad':'coin');closeModal();return res(r&&r.fail?r.t:r,before)}
 if(d.act)return res(G.doAct(d.act),before);
 if(d.coffee!=null)return res(G.coffee(),before);
 if(d.helper!=null)return res(G.setHelper(d.helper==='1'),before);
 if(d.trip){const r=G.doTrip(d.trip);if(r)return toast(r);return after()}
 if(d.tr){if(!$('#modal').hidden&&!S.modal)closeModal();const[k,dir]=d.tr.split(',');const q=qOf(k,+dir);if(!q)return toast('Нічого купувати чи продавати');return res(G.trade(k,+dir,q),before)}
 if(d.ex){const[dir,u]=d.ex.split(',');return res(G.exch(+dir,u==='all'?'all':+u),before)}
 if(d.exq){const[k,v]=d.exq.split(',');exAmt[k]=v;const inp=document.querySelector(`[data-exin="${k}"]`);if(inp)inp.value=v;return updExPrev(k)}
 if(d.exgo){const v=parseFloat(exAmt[d.exgo])||0;if(v<=0)return toast('Введіть суму в доларах');const r=G.exch(d.exgo==='buy'?1:-1,v);if(r&&r.t)exAmt[d.exgo]='';return res(r,before)}
 if(d.shop){const[w,q]=d.shop.split(',');return res(G.shop(w,+q),before)}
 if(d.buy)return res(G.buyBiz(d.buy),before);
 if(d.sell)return res(G.sellBiz(d.sell),before);
 if(d.item)return res(G.buyItem(d.item),before);
 if(d.leg){sfx('fan');return res(G.legacyBuy(d.leg),before)}
 if(d.pyr){const[k,op]=d.pyr.split(',');return res(G.pyrOp(k,op),before)}
 if(d.bank){const[op,u]=d.bank.split(',');return res(G.bankOp(op,u==='all'?'all':+u),before)}
 if(d.ovdp)return res(G.ovdpOp(d.ovdp),before);
 if(d.loan){const[op,u]=d.loan.split(',');const r=G.loanOp(op,u==='all'?'all':+u);if(op==='pay'&&S.loan===0&&S.flags.hadLoan)G.grant('nodebt');if(op==='take'&&r&&r.t)S.flags.hadLoan=1;return res(r,before)}
 if(d.cert){const[op,n]=d.cert.split(',');return res(G.certOp(op,+n),before)}
 if(d.order!=null)return res(G.orderFill(+d.order),before);
 if(d.roof)return res(G.setRoof(d.roof==='none'?null:d.roof),before);
});
document.addEventListener('toggle',e=>{const g=e.target&&e.target.dataset&&e.target.dataset.grp;if(g){meta.grp=meta.grp||{};meta.grp[g]=e.target.open?1:0;saveMeta()}},true);
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.exin;if(k){exAmt[k]=e.target.value;updExPrev(k)}});
document.addEventListener('change',e=>{if(e.target.matches('[data-breakoff]')){meta.breakOff=e.target.checked?0:1;saveMeta()}if(e.target.matches('[data-auto]')&&S){S.auto=e.target.checked;save()}if(e.target.matches('[data-hints]')&&S){S.hints=e.target.checked;save();render()}if(e.target.matches('[data-exact]')){meta.exact=e.target.checked?1:0;saveMeta()}if(e.target.matches('[data-mute]')){meta.mute=e.target.checked?0:1;saveMeta();sfx('good')}});
$('#endBtn').addEventListener('click',()=>{sfx('week');endWeek()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===document.body&&S&&!S.modal)endWeek()});
menu();
}
