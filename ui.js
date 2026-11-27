/* КУПОН '93 — інтерфейс */
{
const $=q=>document.querySelector(q);
const {fmt,R}=G.u;
const SAVE='kupon93_v4',META='kupon93_meta';
let S=null,prev={},qty=1,exAmt={buy:'',sell:''},hintI=0,autoRun=null,quiet=false;
G.tab='acts';
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
let meta=ls.get(META)||{ach:{},runs:[],won:{}};
const saveMeta=()=>ls.set(META,meta);
const save=()=>{if(S&&!S.over)ls.set(SAVE,S)};
function toast(t,cls){if(quiet)return;const e=$('#toast');e.innerHTML=t;e.className='toast on '+(cls||'');clearTimeout(toast.h);toast.h=setTimeout(()=>e.className='toast',cls?3600:2800)}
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
  win+=`<rect x="${128+c*19}" y="${22+f*17}" width="10" height="10" rx="1" fill="${ours?(S.home.euro?'#ffe9a8':S.hp>30?'#ffd35c':'#7a6a3a'):lit?'#f6d67a':'#3a3f4a'}"${ours?' stroke="#ff5b4c" stroke-width="1.5"':''}/>`}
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
 ${tree(108,26)}${tree(316,22)}${kiosk}${video}${cafe}${car}${gas}${sign}${snow}</svg>`;
}

/* ---------- ГОЛОВНИЙ ЕКРАН ---------- */
function stat(id,label,val,sub,bar,bad){return `<div class="st" data-s="${id}"><small>${label}</small><span>${val}</span>${sub?`<em>${sub}</em>`:''}${bar!=null?`<div class="bar${bad?' bad':''}"><i style="width:${bar}%"></i></div>`:''}</div>`}
const mini=(n,v,bad)=>`<div class="mini"><small>${n}</small><div class="bar${bad?' bad':''}"><i style="width:${v}%"></i></div><b>${v}</b></div>`;
function render(){
 if(!S)return;
 const w=Math.min(S.w,G.LAST),y=G.yearOf(w);
 const pct=(S.rate/S.lastRate-1)*100;
 $('#scene').innerHTML=scene()+`<div class="ticker">$1 = ${G.cmp(S.rate)} ${G.cur()}${S.w>1?`<em class="${pct<0?'dn':''}">${pct>=0?'▲':'▼'} ${Math.abs(pct).toFixed(1)}%</em>`:''}</div><div class="ticker r">Статок ${G.usdC(G.worth())}</div><div class="ticker d"><b>${y}, тиждень ${G.wyOf(w)}</b> · ${G.dateOf(w)}</div>`;
 $('#news').innerHTML=`<span>Новини:</span> ${esc(S.news||'')}`;
 $('#mod').innerHTML=S.mod?`<b>Цей тиждень: ${S.mod.t}.</b> ${S.mod.d}`:'<b>Цей тиждень:</b> без несподіванок.';
 const H=S.hints?G.hints():[];
 $('#hint').hidden=!H.length;if(H.length){hintI%=H.length;$('#hint').innerHTML=`<b>Порада</b><span>${H[hintI]}</span>${H.length>1?`<button class="lnk" data-hintnext>ще ${H.length-1}</button>`:''}`}
 const winter=G.season(w)==='winter',mx=G.maxEn();
 const vals={cash:S.cash,usd:S.usd,food:S.food,fuel:S.fuel,hp:S.hp,mood:S.mood,heat:S.heat,ties:S.ties};
 const tier=G.TIERS[G.tier(S.ties)][1];
 $('#stats').innerHTML=stat('cash',G.isGrn()?'Гривні':'Купони',G.cmp(S.cash),`≈ ${G.usdC(S.cash/S.rate)}`)+stat('usd','Долари',G.usdC(S.usd),S.bank||S.loan?`${S.bank?'банк '+G.usdC(S.bank):''}${S.loan?' борг '+G.usdC(S.loan):''}`:'')+
  stat('food','Їжа, пайків',S.food,`на ${Math.floor(S.food/4)} тиж`)+
  stat('fuel','Паливо',S.fuel,winter?'зима: потрібно':'')+stat('hp',`Здоров'я`,S.hp,'',S.hp,S.hp<40)+stat('mood',`Настрій сім'ї`,S.mood,S.mood>=80?'+1 сила':S.mood<30?'−1 сила':'',S.mood,S.mood<35)+
  stat('heat','Увага рекету',S.heat,'',S.heat,true)+stat('ties',`Зв'язки`,S.ties,tier)+
  `<div class="st"><small>Сили</small><div class="en">${Array.from({length:Math.max(mx,S.en)},(_,i)=>`<i class="${i<S.en?'':'off'}"></i>`).join('')}</div><em>макс. ${mx}</em></div>`;
 for(const k in vals){const el=document.querySelector(`[data-s="${k}"]`);if(prev[k]!=null&&prev[k]!==vals[k]){const up=k==='heat'?vals[k]<prev[k]:vals[k]>prev[k];el.classList.add('flash');if(!up)el.classList.add('dn')}}
 prev=vals;
 const rk=S.rank,nx=G.RANKS[rk+1],wv=G.worth();
 const rp=nx?Math.max(0,Math.min(100,(wv-G.RANKS[rk][0])/(nx[0]-G.RANKS[rk][0])*100)):100;
 $('#reps').innerHTML=`<div class="rank"><small>Статус</small><b>${G.RANKS[rk][1]}</b><div class="bar"><i style="width:${rp}%"></i></div><em>${nx?`до «${nx[1]}» — ${G.usdC(nx[0])}`:'вершина'}</em></div>`+
  mini('Ділова',S.repB)+mini(S.repC>=45?'Кримінал · ризик суду':'Кримінал',S.repC,true)+mini('Порядність',S.repH)+mini('Освіта дітей',S.edu);
 $('#goals').innerHTML=`<div class="gh"><b>Завдання</b><small>нагорода — долари й бонус</small></div>`+S.goals.map(g=>{const p=Math.round(G.goalProg(g)*100),left=g.dl-S.w;
  return `<div class="goal"><div><span>${G.goalText(g)}</span><small>${G.usd(g.rew)} + ${G.goalBonus(g)} · ${left<=1?'<b class="bad">останній тиждень</b>':`ще ${left} тиж`}</small></div><div class="bar"><i style="width:${p}%"></i></div></div>`}).join('');
 const badge={biz:S.orders.length};
 document.querySelectorAll('#tabs button').forEach(b=>{b.setAttribute('aria-selected',b.dataset.t===G.tab);const n=badge[b.dataset.t];b.querySelector('i').textContent=n?n:''});
 $('#panel').innerHTML={acts:pActs,market:pMarket,biz:pBiz,money:pMoney,family:pFamily,log:pLog}[G.tab]();
 $('#endBtn').textContent=S.en>0?`Кінець тижня ▶  (сил: ${S.en})`:'Кінець тижня ▶';
 renderModal();
}
const sec=(h,p,body,cls)=>`<div class="sec ${cls||''}"><h3>${h}</h3>${p?`<p>${p}</p>`:''}${body||''}</div>`;
const btn=(attr,label,cls,dis)=>`<button class="btn ${cls||''}" ${attr} ${dis?'disabled':''}>${label}</button>`;
const row=(nm,sub,btns)=>`<div class="row"><span class="nm">${nm}${sub?`<small>${sub}</small>`:''}</span>${btns?`<span class="bts">${btns}</span>`:''}</div>`;

function actCard(a){const why=(S.en<a.c?'Немає сил':null)||(a.ok&&a.ok());const lock=a.net&&S.ties<a.net;
 return `<button class="act ${lock?'locked':''} ${a.net?'net':''}" data-act="${a.id}" ${why?'disabled':''}><b>${a.n()}</b><p>${a.d()}</p><span class="cost">${'●'.repeat(a.c)} ${a.c} сила${why?' · '+why:''}</span></button>`}
function pActs(){
 const cc=G.coffeeCost();
 const sup=`<div class="supply"><span>Запаси</span>${btn('data-shop="food,4"',`Їжа +4 · ${G.moneyC(G.loc(G.foodUSD()*4))}`)}${btn('data-shop="fuel,2"',`Паливо +2`)}${btn('data-coffee',`Кава: +1 сила · ${G.usd(cc)}`,'',S.coffeeW===S.w)}<label class="tog"><input type="checkbox" data-auto ${S.auto?'checked':''}> Автозакупівля їжі й палива</label></div>`;
 const vis=G.ACTS.filter(a=>!a.vis||a.vis());
 const FAM=['kids','family','rest','charity'];const work=vis.filter(a=>!a.net&&!FAM.includes(a.id)),fam=vis.filter(a=>FAM.includes(a.id)),net=vis.filter(a=>a.net);
 const nextNet=net.find(a=>S.ties<a.net);
 const trips=G.tripActs().map(k=>{const t=G.TRIPS[k],c=G.tripCost(k);const why=S.en<3?'Потрібно 3 сили':S.usd<c?`Потрібно ${G.usd(c)} готівкою`:S.abroad||S.bazaar?'Цього тижня вже зайняті':null;
  return `<button class="act trip" data-trip="${k}" ${why?'disabled':''}><b>${t.n}</b><p>Квиток ${G.usd(c)}${S.biz.travel?' (знижка агенції)':''}. ${t.d}</p><span class="cost">●●● 3 сили, тиждень${why?' · '+why:''}</span></button>`}).join('');
 return sup+`<h4 class="gh4">Заробіток</h4><div class="grid">${work.map(actCard).join('')}</div>`+
  `<h4 class="gh4">Нетворкінг <small>${S.ties} зв'язків · «${G.TIERS[G.tier(S.ties)][1]}»${nextNet?` · наступний рівень з ${nextNet.net}`:''}</small></h4><div class="grid">${net.map(actCard).join('')}</div>`+
  `<h4 class="gh4">Сім'я і громада</h4><div class="grid">${fam.map(actCard).join('')}</div>`+
  `<h4 class="gh4">Поїздки за кордон</h4><div class="grid">${trips}</div>`;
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
    return row(`${g.n}${hot} · у вас ${n}`,`купівля ${G.moneyC(G.loc(G.buyP(k)))} · продаж ${G.moneyC(G.loc(G.sellP(k)))} за ${g.u}`,
     (g.ab?'':btn(`data-tr="${k},1"`,`Купити ${qb} · ${G.moneyC(cb)}`,'',!qb||S.cash<cb))+(n?btn(`data-tr="${k},-1"`,`Продати ${qs} · +${G.moneyC(gs)}`,'pri',!qs):''))}).join(''));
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
 const name=cur?`${cur.n} ${lvTag}`:`${B.L[0].n}`;
 const info=cur?(cur.inc[1]?`дохід ${G.usd(cur.inc[0])}–${G.usd(cur.inc[1])}/тиж · увага +${cur.h}`:`відкриває бомбіння · увага +${cur.h}`)+(cur.food?` · їжа +${cur.food}`:''):`${B.d} Дохід ${G.usd(B.L[0].inc[0])}–${G.usd(B.L[0].inc[1])}/тиж.`;
 const up=nx?btn(`data-buy="${k}"`,`${lv?'Розширити → '+nx.L.n:'Відкрити'} · ${G.usdC(nx.c)}`,'pri',!!nx.why||S.usd<nx.c)+(nx.why?`<small class="why">${nx.why}</small>`:''):'';
 return row(name,info,up+(lv?btn(`data-sell="${k}"`,`Продати ${G.usdC(Math.round(cur.c*.55))}`):''))}
function pBiz(){
 const ord=S.orders.length?S.orders.map((o,i)=>{const c=G.CLIENTS[o.c],g=G.GOODS[o.g],left=o.dl-S.w;
  return row(`${c.n}: ${g.n} × ${o.q}`,`нагорода ${G.usd(o.rew)} · у вас ${S.inv[o.g]} · ${left<=1?'<b class="bad">останній тиждень</b>':`ще ${left} тиж.`}${g.ab?` · везуть з-за кордону`:''}`,btn(`data-order="${i}"`,'Віддати','pri',S.inv[o.g]<o.q))}).join(''):'<p>Поки немає. Їх частіше пропонують тим, у кого є телефон і зв\'язки.</p>';
 const y=G.yearOf(S.w),ks=Object.keys(G.BIZ);
 const mine=ks.filter(k=>S.biz[k]>0),can=ks.filter(k=>!S.biz[k]&&G.BIZ[k].L[0].y<=y),soon=ks.filter(k=>!S.biz[k]&&G.BIZ[k].L[0].y===y+1);
 const eff=Math.round(G.eff()*100),B=G.B();
 const sp=[];const f=S.flags;
 if(f.director)sp.push(`Завод «Червоний Молот» (ви — директор): $400–800/тиж`);if(f.jv)sp.push(`Спільне підприємство з Джоном: $60–110/тиж`);if(f.jv2)sp.push(`Пай у маршрутці: $25–45/тиж`);
 if(f.watcher)sp.push(`«Смотрящий» на ринку: $35–60/тиж, увага +6`);if(f.board)sp.push(`Дивіденди заводу: $15–30/тиж`);if(f.coder)sp.push(`Сашко-програміст: $30–60/тиж`);
 if(f.olyaWork)sp.push(`Оля на ринку: $4–8/тиж`);if(f.lodger)sp.push(`Оренда (квартирантка або пай): $8–14/тиж`);if(f.boostOn||f.boost)sp.push(`Підсилення: дохід справ +20% ще ${f.boost||0} тиж`);
 const exposed=G.nBiz()>0||f.watcher;
 const risk=sec('Ризики зараз','Увага рекету — від справ, обміну валют і темних справ; щотижня сама спадає. Кримінальна репутація — від бригад і кримінальних рішень; спадає, якщо не мати бандитської «криші», і від допомоги громаді.',`<div class="bon">${G.risks().map(([h,t])=>`<div><b>${h}</b><span>${t}</span></div>`).join('')}</div>`);
 const roof=exposed?sec('«Криша»',S.roof?`Зараз: ${S.roof==='band'?'бригада':'міліція'} · ${G.usd(G.roofFee())}/тиж. Рекет вас не чіпає, увага від справ утричі менша.`:`Без «криші» рекет приходить тим частіше, чим вища увага. Шанс на початку тижня ≈ ${Math.round(G.racketChance()*100)}% (залежить від уваги). Знижують його зв'язки, кримінальна репутація та охоронна фірма. «Криша» прибирає рекет і «наїзд» повністю.`,
  row('Бригада',`${G.usd(Math.max(5,Math.round(G.estIncome()*.15)))}/тиж · кримінальна репутація поволі росте`,btn('data-roof="band"',S.roof==='band'?'Ваша':'Домовитись','',S.roof==='band'))+
  row('Міліція',`${G.usd(Math.max(4,Math.round(G.estIncome()*.1)))}/тиж · потрібно 5+ зв'язків`,btn('data-roof="police"',S.roof==='police'?'Ваша':'Домовитись','',S.roof==='police'||S.ties<5))+
  (S.roof?row('Відмовитись від «криші»','',btn('data-roof="none"','Відмовитись')):'')):'';
 return sec(`Замовлення <span class="lv">${S.orders.length}/3</span>`,'',ord)+
  sec('Ваші справи',mine.length?`Очікуваний дохід ${G.usdC(G.estIncome())}/тиж. Бонус від зв'язків і репутації: +${Math.round((B.inc-1)*100)}%.${G.nBiz()>2?` Ефективність управління ${eff}% — чим більше справ, тим більше крадуть; «Об'їхати точки» допомагає.`:''}`:'Поки жодної. Перша справа — найважча.',mine.map(bizRow).join(''))+
  (can.length?sec('Можна відкрити',`Знижка від зв'язків: ${Math.round(B.disc*100)}%.`,can.map(bizRow).join('')):'')+
  (soon.length?sec(`Скоро, з ${y+1} року`,'',soon.map(k=>row(G.BIZ[k].L[0].n,G.BIZ[k].d)).join('')):'')+
  (sp.length?sec('Інші доходи','',sp.map(t=>`<div class="row">${t}</div>`).join('')):'')+risk+roof;
}
function pMoney(){
 let out=exchSec();const y=G.yearOf(S.w);
 for(const k in S.pyr){const p=S.pyr[k],P=G.PYR[k];
  if(p.dead){out+=sec(P.n,'Офіс опечатано.');continue}
  const warn=S.w>=p.crash-3?` <b class="bad">Біля офісу дивна черга: люди хочуть забрати гроші, а каса «на обліку».</b>`:'';
  out+=sec(`${P.n} · ${Math.round(P.r*1000)/10}% на тиждень`,`Ваш вклад: <b class="mono">${G.moneyC(p.amt)}</b> (≈${G.usdC(p.amt/S.rate)}). Вкладників: ${fmt(9000+S.w*1650)}.${warn}`,
   `<div class="bts">${btn(`data-pyr="${k},in"`,'Вкласти половину','',!S.cash)}${btn(`data-pyr="${k},all"`,'Вкласти все','',!S.cash)}${btn(`data-pyr="${k},out"`,'Забрати вклад','pri',!p.amt)}</div>`)}
 if(y>=1994)out+=sec('Банк «Південь-Кредит» · депозит у $',`0,6% на тиждень. На рахунку: <b class="mono">${G.usdC(S.bank)}</b>. Банк захищає від квартирних злодіїв, але банки в 90-ті іноді лопаються.`,
  `<div class="bts">${btn('data-bank="in,100"','+$100','',S.usd<1)}${btn('data-bank="in,1000"','+$1000','',S.usd<1)}${btn('data-bank="in,all"','Усі $','',S.usd<1)}${btn('data-bank="out,all"','Забрати все','pri',!S.bank)}</div>`);
 if(S.flags.ovdpOn)out+=sec('ОВДП',S.flags.ovdpFrozen?`Заморожено до 2000 року. Лежить: ${G.moneyC(S.ovdp)}.`:`0,8% на тиждень у гривнях. Вкладено: <b class="mono">${G.moneyC(S.ovdp)}</b>.`,
  S.flags.ovdpFrozen?'':`<div class="bts">${btn('data-ovdp="in"','Вкласти половину гривень','',!S.cash)}${btn('data-ovdp="out"','Забрати','pri',!S.ovdp)}</div>`);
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
 return sec(`Сім'я`,c.perk,fam)+sec('Що дають ваші показники','Кожен показник реально змінює гру — прокачуйте те, що потрібно вашій стратегії.',bon)+sec('Ризики','Жоден показник сам не закінчує гру. Програти можна лише так: двічі довести здоров\'я або настрій сім\'ї до нуля, або сісти після другого обшуку.',`<div class="bon">${G.risks().map(([h,t])=>`<div><b>${h}</b><span>${t}</span></div>`).join('')}</div>`)+
  sec('Сили',`Зараз максимум ${G.maxEn()} на тиждень. Більше сил дають: пральна машина, посудомийка, мобільний, авто, помічник, високий настрій і статус «Ларьочник», «Бізнесмен», «Магнат».`,help)+
  sec('Дім і речі',`Щотижневий ефект усіх речей: ${sumFx||'поки нічого'}. Кожну лінію можна прокачувати.`,items);
}
function pLog(){
 const n=Object.keys(meta.ach).length;
 return sec('Налаштування','',`<label class="tog"><input type="checkbox" data-hints ${S.hints?'checked':''}> Показувати поради</label>`+btn('data-help','Як грати'))+sec('Досягнення',`Відкрито ${n} з ${G.ACH.length}.`,btn('data-achs','Переглянути всі'))+
  sec('Журнал','',`<div class="log">${S.log.length?S.log.map(l=>`<div><b>${G.yearOf(l.w)}·${G.wyOf(l.w)}</b>${l.t}</div>`).join(''):'Поки що порожньо.'}</div>`);
}

/* ---------- МОДАЛКИ ---------- */
function openModal(html,cls){$('#modal').hidden=false;$('#modal').className='modal '+(cls||'');$('#mcard').innerHTML=html;$('#mcard').scrollTop=0}
function closeModal(){$('#modal').hidden=true}
const factBox=()=>{const f=G.FACTS[S.fact||0];return `<div class="fact"><b>А ви знали?</b> ${f}</div><button class="lnk apl2" data-autodlg>Перемотати тижні автопілотом</button>`};
function renderModal(){
 if(autoRun)return;
 const m=S.modal;if(!m){closeModal();return}
 const head=`<div class="wk">${G.yearOf(S.w)} · тиждень ${G.wyOf(S.w)} · ${G.dateOf(S.w)}</div>`;
 if(m.stage==='year')return openModal(yearHtml());
 const sum=m.sum&&m.sum.length?`<div class="sum">${m.sum.map(x=>`<div>${x}</div>`).join('')}</div>`:'';
 const modl=S.mod?`<div class="modl"><b>${S.mod.t}:</b> ${S.mod.d}</div>`:'';
 if(m.res!=null){const e=m.ev&&G.E[m.ev];return openModal(`${head}<h2>${e?e.t:'Новий тиждень'}</h2><p class="res">${m.res}</p>${m.dl||''}<button class="ch go" data-close>До справ →</button>`)}
 if(!m.ev)return openModal(`${head}<h2>Звичайний тиждень</h2>${sum}${modl}<p class="txt">${pickQuiet()}</p>${factBox()}<button class="ch go" data-close>До справ →</button>`);
 const e=G.E[m.ev],x=typeof e.x==='function'?e.x(S):e.x;
 openModal(`${head}<h2>${e.t}</h2>${sum}${modl}<p class="txt">${x}</p>${e.ch.map((o,i)=>{const why=o.req&&o.req(S);const sub=typeof o.s==='function'?o.s(S):o.s;const t=typeof o.t==='function'?o.t(S):o.t;
  return `<button class="ch" data-ch="${i}" ${why?'disabled':''}>${t}${sub||why?`<small>${[sub,why].filter(Boolean).join(' · ')}</small>`:''}</button>`}).join('')}${factBox()}`);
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
 m.res=r;m.dl=deltas(b,snap());save();render();
}
function endWeek(){
 if(!S||S.modal||S.over||autoRun)return;
 const sum=[],cashU=S.cash/S.rate;
 G.processWeek(sum,false);
 const pct=((S.rate/S.lastRate-1)*100);
 const lost=cashU-S.cash/S.rate;
 if(Math.abs(pct)>=.3)sum.unshift(`Курс: $1 = ${G.cmp(S.lastRate)} → <b>${G.cmp(S.rate)}</b> ${G.cur()} (${pct>0?'+':''}${pct.toFixed(1)}%)`+(lost>.5&&pct>0?` · ваші ${G.cur()} «схудли» на ${G.usdC(lost)}`:''));
 checkAch();
 if(S.over){showEnd();return}
 startWeek(sum);
}
function startWeek(sum){G.prepWeek(sum);hintI=0;save();render()}
function shareText(en){const c=G.CHARS[S.ch];return `КУПОН '93 — гра про виживання в Україні 90-х.\nЯ грав за: ${c.n}, ${c.role} (${G.DIFF[S.dif].n.toLowerCase()}).\nФінал: «${en.t}». Статок ${G.usdC(en.worth)}, рахунок ${fmt(en.score)}.\nА ти переживеш 90-ті?`}
function showEnd(){
 const en=G.ending();
 en.ach.forEach(unlock);
 if(S.over==='win'){meta.won[S.ch]=1;if(Object.keys(meta.won).length>=5)unlock('all5')}
 meta.runs.push({ch:S.ch,dif:S.dif,t:en.t,score:en.score,worth:Math.round(en.worth),y:G.yearOf(Math.min(S.w,G.LAST)),d:Date.now()});
 meta.runs.sort((a,b)=>b.score-a.score);meta.runs=meta.runs.slice(0,15);saveMeta();ls.del(SAVE);
 const best=meta.runs[0]&&meta.runs[0].score===en.score;
 const txt=shareText(en);
 openModal(`<div class="wk">${S.over==='win'?'1 січня 1999':G.dateOf(Math.min(S.w,G.LAST))}</div><h2>${en.t}</h2><p class="txt">${en.x}</p>
  <div class="sum">${en.fates.map(f=>`<div>${f}</div>`).join('')}</div>
  <div class="sum"><div>Статок: <b>${G.usdC(en.worth)}</b> · статус «${G.RANKS[S.rank][1]}»</div><div>Рахунок: <b>${fmt(en.score)}</b>${best?' — <b>новий рекорд!</b>':''}</div><div>Справ: ${G.nBiz()} · зв'язків: ${S.ties} · завдань: ${S.st.goals} · поїздок: ${S.st.trips}</div><div>Ділова ${S.repB} · кримінальна ${S.repC} · порядність ${S.repH} · освіта дітей ${S.edu}</div><div>Досягнень: ${Object.keys(meta.ach).length} з ${G.ACH.length}</div></div>
  <textarea class="share" readonly id="shareTxt">${esc(txt)}</textarea>
  <button class="ch" data-copy>Скопіювати результат, щоб поділитися</button>
  <button class="ch go" data-menu>Головне меню</button>`);
 S=null;
}

/* ---------- АВТОПІЛОТ ---------- */
function autoDlg(){
 const y=G.yearOf(S.w);
 openModal(`<div class="wk">Автопілот</div><h2>Прискорити гру</h2><p class="txt">Автопілот сам працює, торгує, відкриває справи, купує речі й обирає найвигідніші варіанти в подіях. Ви побачите підсумок і зможете взяти керування будь-коли.</p>
  <button class="ch go" data-autogo="4">4 тижні<small>швидко перемотати рутину</small></button>
  <button class="ch go" data-autogo="13">Квартал<small>13 тижнів</small></button>
  ${y<1998?`<button class="ch go" data-autogo="year">До кінця ${y} року</button>`:''}
  <button class="ch go" data-autogo="end">До фіналу<small>побачити результат</small></button>
  <button class="ch" data-back>Скасувати</button>`);
}
function autoStart(arg){
 const target=arg==='end'?G.LAST+1:arg==='year'?(G.yearOf(S.w)-1993+1)*52+1:S.w+(+arg);
 const v0=G.worth(),w0=S.w,ev=[];unlockedNow.length=0;quiet=true;
 autoRun={stop:false};
 openModal(`<div class="wk">Автопілот</div><h2 id="apT">Їдемо…</h2><div class="bar big"><i id="apB" style="width:0%"></i></div><p class="txt" id="apL"></p><button class="ch" data-autostop>Зупинити</button>`);
 const total=Math.max(1,target-w0);
 const step=()=>{
  if(!autoRun)return;
  for(let k=0;k<2&&S.w<target&&!S.over&&!autoRun.stop;k++){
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
   openModal(`<div class="wk">Автопілот</div><h2>Минуло ${S.w-w0} тиж.</h2><div class="sum"><div>Статок: ${G.usdC(v0)} → <b>${G.usdC(G.worth())}</b></div><div>Статус: «${G.RANKS[S.rank][1]}» · справ: ${G.nBiz()} · зв'язків: ${S.ties}</div>${unlockedNow.length?`<div>Нові досягнення: ${unlockedNow.join(', ')}</div>`:''}</div>
    <div class="log apl">${ev.slice(-40).reverse().map(x=>`<div>${x}</div>`).join('')||'<div>Спокійні тижні без пригод.</div>'}</div>
    <button class="ch go" data-autodone>Взяти керування →</button>`);return}
  setTimeout(step,16);
 };
 setTimeout(step,30);
}

/* ---------- МЕНЮ ---------- */
function menu(){
 S=null;const sv=ls.get(SAVE);const n=Object.keys(meta.ach).length;
 openModal(`<div class="big">КУПОН <b>'93</b></div>
  <p>Україна, 1993–1998. Гіперінфляція, рекет, піраміди, гривня, криза. Шість років, щоб вижити — і, можливо, стати олігархом.</p>
  <div class="rate0" id="r0">$1 = 650 крб</div><p style="font-size:13px">так виглядав курс купона протягом 1993 року</p>
  ${sv&&sv.v===4&&!sv.over?`<button class="ch go" data-cont>Продовжити · ${G.CHARS[sv.ch].n}, ${G.yearOf(sv.w)}</button>`:''}
  <button class="ch ${sv?'':'go'}" data-new>Нова гра</button>
  <div class="mrow2"><button class="ch" data-achs>Досягнення · ${n}/${G.ACH.length}</button><button class="ch" data-recs>Рекорди</button></div>
  <button class="ch" data-help>Як грати</button>
  <p class="note">Натхненно реальними подіями. Імена, фірми й сюжети вигадані.</p>`,'start');
 const el=$('#r0');if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent='$1 = 650 → 32 000 крб';return}
 const t0=performance.now();(function tick(t){if(!document.getElementById('r0'))return;const k=Math.min(1,(t-t0)/3200);el.textContent=`$1 = ${fmt(650*Math.pow(50,k))} крб`;if(k<1)requestAnimationFrame(tick)})(t0);
}
function help(){
 openModal(`<div class="wk">Довідка</div><h2>Як грати</h2><div class="helpb">
  <p><b>Мета</b> — провести сім'ю крізь 1993–1998 роки: не померти з голоду, не втратити сім'ю й не сісти. А ще — розбагатіти.</p>
  <p><b>Тиждень</b> — це хід. У вас є сили (кружечки): витрачайте їх на дії, потім тисніть «Кінець тижня». Щотижня — нова подія, модифікатор тижня й факт про 90-ті.</p>
  <p><b>Купони тануть.</b> До 1996 року інфляція з'їдає готівку щотижня — тримайте заощадження в доларах або в товарі.</p>
  <p><b>Заробляйте:</b> робота, підробітки, базар (купити дешевше — продати дорожче), поїздки човником за кордон, замовлення клієнтів, справи.</p>
  <p><b>Зв'язки</b> — головний ресурс: дають дохід, знижки, кращий курс, захист від митниці й рекету. Прокачуйте нетворкінг: кум → сауна → ресторан → полювання → прийом у мера.</p>
  <p><b>Справи</b> приносять долари щотижня, але привертають рекет. «Криша», охоронна фірма й зв'язки рятують.</p>
  <p><b>Ризики.</b> <i>Увага рекету</i> росте від справ і темних оборудок і щотижня спадає сама. Чим вона вища, тим частіше приходить рекет. На 100 стається «наїзд» — забирають половину доларів. «Криша» прибирає і рекет, і «наїзд». <i>Кримінальна репутація</i> від 45 разом з увагою від 90 загрожує обшуком: перший раз відпустять, другий — 50% суду. Знижують її благодійність, допомога громаді, прийом у мера й відмова від бандитської «криші».</p>
  <p><b>Програш</b> настає лише в трьох випадках: здоров'я або настрій сім'ї вдруге впали до нуля (перший раз гра дає шанс), або суд після обшуку. Решта — це ризики, а не кінець.</p>
  <p><b>Сім'я:</b> настрій 80+ дає силу, нижче 30 — забирає. Освіта дітей визначає їхню долю. Речі для дому дають щотижневі бонуси.</p>
  <p><b>Завдання</b> — три цілі на 6 тижнів з нагородами. <b>Статус</b> росте зі статком і дає додаткові сили.</p>
  <p><b>Автопілот</b> (кнопка вгорі) перемотує тижні, якщо хочеться швидше до результату.</p></div>
  <button class="ch go" data-back>Зрозуміло</button>`,S?'':'start');
}
let pickCh='eng',pickDif=1;
function charSel(){
 openModal(`<div class="wk">Нова гра</div><h2>Хто ви в 1993-му?</h2>
  <div class="chars">${Object.keys(G.CHARS).map(k=>{const c=G.CHARS[k];return `<button class="chc ${k===pickCh?'on':''}" data-pickch="${k}"><b>${c.n}, ${c.role}${meta.won[k]?' <span class="lv">пройдено</span>':''}</b><span>${c.bio}</span><small>${c.perk}</small></button>`}).join('')}</div>
  <h3 class="h3">Складність</h3><div class="difs">${G.DIFF.map((d,i)=>`<button class="chc ${i===pickDif?'on':''}" data-dif="${i}"><b>${d.n}</b><small>${d.d}</small></button>`).join('')}</div>
  <button class="ch go" data-start>Почати</button><button class="ch" data-menu>Назад</button>`,'start');
}
function achList(){
 openModal(`<div class="wk">Відкрито ${Object.keys(meta.ach).length} з ${G.ACH.length}</div><h2>Досягнення</h2><div class="achs">${G.ACH.map(a=>`<div class="${meta.ach[a[0]]?'on':''}"><b>${a[1]}</b><small>${a[2]}</small></div>`).join('')}</div><button class="ch go" data-back>Назад</button>`,S?'':'start');
}
function recs(){
 openModal(`<h2>Рекорди</h2><div class="sum">${meta.runs.length?meta.runs.map((r,i)=>`<div>${i+1}. <b>${fmt(r.score)}</b> · ${G.CHARS[r.ch].n} · ${r.t} · ${G.usdC(r.worth)} · ${G.DIFF[r.dif].n.toLowerCase()} · до ${r.y}</div>`).join(''):'Ще немає завершених ігор.'}</div><button class="ch go" data-back>Назад</button>`,'start');
}

/* ---------- ПОДІЇ ІНТЕРФЕЙСУ ---------- */
function updExPrev(kind){const v=parseFloat(exAmt[kind])||0,el=document.getElementById('exprev-'+kind);if(!el||!S)return;
 if(kind==='buy'){const c=G.exQuote(1,v);el.innerHTML=v?`Віддасте ${G.moneyC(c)}${c>S.cash?' — <b class="bad">не вистачає</b>':''}`:''}
 else el.innerHTML=v?`Отримаєте ${G.moneyC(G.exQuote(-1,v))}${v>S.usd?' — <b class="bad">не вистачає доларів</b>':''}`:''}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.new!=null)return charSel();
 if(d.pickch){pickCh=d.pickch;return charSel()}
 if(d.dif!=null){pickDif=+d.dif;return charSel()}
 if(d.start!=null){S=G.fresh(pickCh,pickDif);G.tab='acts';prev={};return startWeek([])}
 if(d.cont!=null){S=ls.get(SAVE);G.set(S);prev={};G.tab='acts';render();if(!S.modal)closeModal();return}
 if(d.menu!=null){if(autoRun)return;save();return menu()}
 if(d.achs!=null)return achList();
 if(d.recs!=null)return recs();
 if(d.help!=null)return help();
 if(d.copy!=null){const t=$('#shareTxt');try{navigator.clipboard.writeText(t.value).then(()=>{b.textContent='Скопійовано!'},()=>{t.select();b.textContent='Виділено — скопіюйте вручну'})}catch(err){t.select()}return}
 if(d.back!=null){if(S){render();if(!S.modal)closeModal()}else menu();return}
 if(!S)return;
 if(d.autostop!=null){if(autoRun)autoRun.stop=true;return}
 if(autoRun)return;
 if(d.autodlg!=null)return autoDlg();
 if(d.autogo)return autoStart(d.autogo);
 if(d.autodone!=null){prev={};render();return}
 if(d.next!=null){S.yearSum=null;S.modal.stage='ev';save();return render()}
 if(d.close!=null){S.modal=null;save();return render()}
 if(d.ch!=null)return choose(+d.ch);
 if(d.t){G.tab=d.t;return render()}
 if(d.hintnext!=null){hintI++;return render()}
 if(d.qty){qty=d.qty==='max'?'max':+d.qty;return render()}
 const before=snap();
 if(d.act)return res(G.doAct(d.act),before);
 if(d.coffee!=null)return res(G.coffee(),before);
 if(d.helper!=null)return res(G.setHelper(d.helper==='1'),before);
 if(d.trip){const r=G.doTrip(d.trip);if(r)return toast(r);return after()}
 if(d.tr){const[k,dir]=d.tr.split(',');const q=qOf(k,+dir);if(!q)return toast('Нічого купувати чи продавати');return res(G.trade(k,+dir,q),before)}
 if(d.ex){const[dir,u]=d.ex.split(',');return res(G.exch(+dir,u==='all'?'all':+u),before)}
 if(d.exq){const[k,v]=d.exq.split(',');exAmt[k]=v;const inp=document.querySelector(`[data-exin="${k}"]`);if(inp)inp.value=v;return updExPrev(k)}
 if(d.exgo){const v=parseFloat(exAmt[d.exgo])||0;if(v<=0)return toast('Введіть суму в доларах');const r=G.exch(d.exgo==='buy'?1:-1,v);if(r&&r.t)exAmt[d.exgo]='';return res(r,before)}
 if(d.shop){const[w,q]=d.shop.split(',');return res(G.shop(w,+q),before)}
 if(d.buy)return res(G.buyBiz(d.buy),before);
 if(d.sell)return res(G.sellBiz(d.sell),before);
 if(d.item)return res(G.buyItem(d.item),before);
 if(d.pyr){const[k,op]=d.pyr.split(',');return res(G.pyrOp(k,op),before)}
 if(d.bank){const[op,u]=d.bank.split(',');return res(G.bankOp(op,u==='all'?'all':+u),before)}
 if(d.ovdp)return res(G.ovdpOp(d.ovdp),before);
 if(d.loan){const[op,u]=d.loan.split(',');const r=G.loanOp(op,u==='all'?'all':+u);if(op==='pay'&&S.loan===0&&S.flags.hadLoan)G.grant('nodebt');if(op==='take'&&r&&r.t)S.flags.hadLoan=1;return res(r,before)}
 if(d.cert){const[op,n]=d.cert.split(',');return res(G.certOp(op,+n),before)}
 if(d.order!=null)return res(G.orderFill(+d.order),before);
 if(d.roof)return res(G.setRoof(d.roof==='none'?null:d.roof),before);
});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.exin;if(k){exAmt[k]=e.target.value;updExPrev(k)}});
document.addEventListener('change',e=>{if(e.target.matches('[data-auto]')&&S){S.auto=e.target.checked;save()}if(e.target.matches('[data-hints]')&&S){S.hints=e.target.checked;save();render()}});
$('#endBtn').addEventListener('click',endWeek);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===document.body&&S&&!S.modal)endWeek()});
menu();
}
