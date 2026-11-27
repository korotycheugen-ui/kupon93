/* КУПОН '93 — складність, мрії персонажів, дилеми, відчутна інфляція, торг */
(function(root){
'use strict';
const G=root.G;const {R,rint,pick,clamp}=G.u;const E=G.E;
const yr=s=>G.yearOf(s.w);
const est=s=>Math.max(20,G.estIncome?G.estIncome():20);

/* ===== Скорочення: прибрано найслабші події-заповнювачі ===== */
['salo','n_parcel','n_lotto2','n_pigeons','n_video_night','n_lift','n_neighbors_flood','vote_house','pager','n_galya','n_tamada','n_marsh','n_auction'].forEach(k=>{if(E[k])E[k].p=0});

/* ===== 1. Вигорання і занедбана сім'я ===== */
const REST=['rest','family','kids','sig_rest'];
const oldAct=G.doAct;
const addRest=(s,n)=>{if(s.restW!==s.w){s.restW=s.w;s.restN=0}s.restN+=n};
G.doAct=id=>{const r=oldAct(id);const s=G.get();if(r&&r.t&&REST.includes(id))addRest(s,id==='rest'?3:2);return r};
const oldTalk=G.talk;
G.talk=k=>{const r=oldTalk(k);const s=G.get();if(r&&typeof r!=='string')addRest(s,2);return r};
G.burnInfo=()=>{const s=G.get(),b=s.burn||0,T=(G.TUNE||{burn:10}).burn;return b>=T?[`Виснаження`,`bad`]:b>=T*.6?[`Втома накопичується`,`warn`]:null};
const oldPW=G.processWeek;
G.processWeek=(sum,away)=>{const s=G.get();
 // відчутна інфляція: запам'ятати ціни й курс до змін
 s.prevPx=Object.assign({},s.px);const cash0=s.cash,rate0=s.rate;
 // вигорання: тиждень без відпочинку, коли всі сили витрачені
 const k=[.6,1,1.42][s.dif];
 G.TUNE=G.TUNE||{load:.25,cap:3.5,rel:4,burn:10,mood:5,hpk:.6,hpmax:9};
 if(!away&&s.w>3){const used=Math.max(0,Math.min(1,(G.maxEn()-Math.max(0,s.en))/Math.max(1,G.maxEn()))),load=used*(1+Math.min(G.TUNE.cap,G.nBiz()*G.TUNE.load))*k,rest=s.restW===s.w?s.restN:0;s.burn=Math.min(30,Math.max(0,Math.round(((s.burn||0)+load-rest)*10)/10))}
 // чим більше справ, тим менше вас удома
 const busy=Math.min(G.TUNE.bmax||3,Math.floor(G.nBiz()/G.TUNE.rel*k));if(busy>0)for(const r in s.rel)s.rel[r]-=busy;
 const BT=G.TUNE.burn;if((s.burn||0)>=BT){const d=Math.min(G.TUNE.hpmax||8,Math.round((s.burn-BT+1)*(G.TUNE.hpk||.5)));s.hp-=d;s.mood-=1;sum.push(`<span class="bad">Ви на межі виснаження: здоров'я −${d}. Відпочиньте або проведіть час із сім'єю.</span>`)}
 if((s.burn||0)>=BT*1.6&&s.w-(s.flags.burnW||-99)>26&&!s.q.some(x=>x.id==='d_burnout')){s.flags.burnW=s.w;s.q.unshift({w:s.w+1,id:'d_burnout'})}
 // сім'я: якщо стосунки занедбані, настрій тане швидше
 const relAvg=Object.values(s.rel).reduce((a,b)=>a+b,0)/Object.keys(s.rel).length;
 if(relAvg<35){const d=Math.round(((35-relAvg)/G.TUNE.mood+Math.max(0,G.itemFx().mood))*k);if(d>0){s.mood-=d;sum.push(`<span class="bad">Вдома вас майже не бачать. Нові речі не замінюють вас: настрій сім'ї −${d}.</span>`)}}
 if(s.rel.sp<12&&s.w-(s.flags.leaveW||-99)>30&&!s.kids&&!s.story&&!s.q.some(x=>x.id==='d_leave')){s.flags.leaveW=s.w;s.flags.leaveN=(s.flags.leaveN||0)+1;s.q.unshift({w:s.w+1,id:'d_leave'})}
 // вік і стрес великої справи
 if(yr(s)>=1996&&G.worth()>40000&&s.w%3===0){s.hp-=Math.round(2*k)}
 oldPW(sum,away);
 // підсумок інфляції
 if(s.dream!==1&&G.dreamDone&&G.dreamDone()){s.dream=1;sum.push(`<b>Мрія здійснилась: «${G.DREAMS[s.ch].n}»!</b>`);G.grant('dream')}
};
E.d_burnout={t:`Серце прихопило`,x:s=>`Посеред наради в грудях стискає. ${G.CHARS[s.ch].spouse} везе вас до лікаря: «Ще місяць такого ритму — і ляжете надовго».`,
 ch:[{t:`Взяти два тижні відпочинку`,s:`наступного тижня — майже без сил`,fx:s=>{s.burn=0;s.bonusEn=(s.bonusEn||0)-2;s.hp+=15;s.mood+=8;for(const k in s.rel)s.rel[k]+=6;return `Ви вперше за роки поїхали з сім'єю до бабусі в село. Справи трохи постраждали. Ви — ні.`}},
  {t:`Перетерпіти`,s:`ризиковано`,fx:s=>{s.hp-=12;if(R()<.4){s.hp-=15;s.q.unshift({w:s.w+2,id:'hospital'});return `Через два тижні — швидка. Мікроінфаркт. Лікар каже: «Вам пощастило — цього разу».`}return `Ковтнули валідол і поїхали далі. Цього разу обійшлося.`}}]};
E.d_leave={t:`Валізи в коридорі`,x:s=>`${G.CHARS[s.ch].spouse} стоїть у коридорі з валізою: «Ти одружений з бізнесом. Я поїду до мами з дітьми. Подумай, чи ми тобі ще потрібні».`,
 ch:[{t:`Кинути все й поїхати за ними`,s:`дорого коштуватиме справам`,fx:s=>{s.flags.leaveQ=0;s.rel.sp+=30;s.rel.ol+=10;s.rel.sa+=10;s.mood+=10;s.bonusEn=(s.bonusEn||0)-2;const k=Object.keys(s.biz).find(x=>s.biz[x]>0);if(k)s.closed[k]=1;return `Ви приїхали в село наступного ранку. Довго мовчали на лавці. Потім поговорили — вперше за рік.`}},
  {t:`Пообіцяти змінитися`,req:s=>(s.flags.leaveN||0)>=2?`Обіцянкам більше не вірять`:null,fx:s=>{s.flags.leaveQ=0;s.rel.sp+=12;s.flags.promise=s.w;G.sched('d_promise',10);return `«Добре. Але це востаннє». Через десять тижнів вона перевірить, чи ви дотримали слова.`}},
  {t:`Відпустити`,s:`гра закінчиться`,fx:s=>{s.over='mood';return `Двері зачинились тихо. Найтихіший звук у вашому житті.`}}]};
E.d_promise={t:`Обіцянка`,x:s=>s.rel.sp>=35?`${G.CHARS[s.ch].spouse} заварює чай і всміхається: «Ти справді змінився».`:`${G.CHARS[s.ch].spouse} мовчки дивиться на годинник: ви знову прийшли опівночі.`,
 ch:[{t:`Далі`,fx:s=>{if(s.rel.sp>=35){s.mood+=10;return `Обіцянку дотримано. У домі знову тепло.`}if(s.rel.sp<20){s.over='mood';return `Наступного ранку квартира порожня.`}s.rel.sp-=5;s.mood-=8;return `Ще один шанс. Останній.`}}]};

/* ===== 2. Масштабовані загрози великого бізнесу ===== */
E.d_peredel={p:3,y:[1995,1998],cond:s=>G.worth()>60000&&s.roof!=='band'&&!s.kids,t:`Переділ`,x:s=>`Нові люди в місті — «київські». Вони не просять, а повідомляють: «Половина твоєї найкращої точки тепер наша».`,
 ch:[{t:`Віддати частку`,s:`втратите частину статку`,fx:s=>{const v=Math.round(G.worth()*.08);s.usd=Math.max(0,s.usd-v);s.heat-=20;return `Ви віддали ${G.usdC(v)}. Ковтнули. Живі.`}},
  {t:`Звернутися до своїх зв'язків`,req:s=>s.ties<35?`Потрібно 35 зв'язків`:null,fx:s=>{s.ties-=8;s.heat+=10;return R()<.7?`Генерал зробив кілька дзвінків. «Київські» поїхали так само раптово, як з'явились.`:(s.usd=Math.max(0,s.usd-Math.round(G.worth()*.05)),`Дзвінки допомогли лише частково — довелось поступитися.`)}},
  {t:`Не віддавати нічого`,s:`небезпечно`,fx:s=>{if(R()<.5){s.hp-=25;s.heat+=25;const k=Object.keys(s.biz).filter(x=>s.biz[x]>0).sort((a,b)=>G.BIZ[b].L[s.biz[b]-1].c-G.BIZ[a].L[s.biz[a]-1].c)[0];if(k)s.biz[k]--;return `Уночі точку спалили, а вас зустріли біля під'їзду. Ви в лікарні, бізнес — менший.`}s.repB+=6;s.heat+=10;return `Ви не прогнулись. «Київські» перевірили на міцність — і відступили. Поки що.`}}]};

/* ===== 3. Дилеми без правильної відповіді (точні наслідки — пізніше) ===== */
E.d_bag={p:3,t:`Сумка сусіда`,x:`Сусід Едик з третього під'їзду, блідий, з великою спортивною сумкою: «Сховай на тиждень. Не питай, що там. Даю $50, і я твій боржник».`,
 ch:[{t:`Сховати`,s:`гроші зараз, ризик потім`,fx:s=>{s.usd+=50;G.sched(R()<.5?'d_bag_cops':'d_bag_ok',rint(2,5));return `Сумка під ліжком. Ви не спите третю ніч.`}},
  {t:`Відмовити`,fx:s=>{G.sched('d_bag_after',rint(4,8));return `Едик постояв, кивнув і пішов до інших дверей.`}},
  {t:`Відкрити при ньому`,fx:s=>{s.repH+=2;s.ties-=1;return `Він вирвав сумку й побіг сходами. Наступного дня вас не впізнав.`}}]};
E.d_bag_cops={t:`Обшук`,x:`О шостій ранку — дзвінок у двері. Міліція: «Ваш сусід Едик дав свідчення».`,ch:[{t:`Віддати сумку`,fx:s=>{s.heat+=25;s.repC+=8;s.repB-=6;return `У сумці — крадені ікони з музею. Три допити, підписка про невиїзд, сусіди шепочуться.`}}]};
E.d_bag_ok={t:`Борг Едика`,x:`Едик забрав сумку й поставив на стіл коньяк: «Ти людина. Якщо щось — я поруч».`,ch:[{t:`Далі`,fx:s=>{s.ties+=4;s.heat-=5;return `Едик тримав слово: на вашу точку більше ніхто не косився.`}}]};
E.d_bag_after={t:`Едик`,x:`Едика забрали посеред дня. Кажуть, сумку він так і не знайшов, куди сховати.`,ch:[{t:`Далі`,fx:s=>{s.repH+=2;return `Ви не знаєте, чи правильно вчинили. Ніхто не знає.`}}]};

E.d_italy={p:2,cond:s=>yr(s)>=1994&&!s.flags.spAway&&!s.kids,once:1,t:`Заробітки`,x:s=>{const m=G.CHARS[s.ch].g==='f';return `${G.CHARS[s.ch].spouse} ${m?'приніс':'принесла'} оголошення: «${m?'Будівельники в Португалію':'Доглядальниця в Італію'}, $400 на місяць». «Пів року — і ми вилізем із боргів. Я поїду?»`},
 ch:[{t:`Хай їде`,s:`гроші щомісяця, але сім'я поділиться`,fx:s=>{s.flags.spAway=26;s.rel.sp-=10;s.mood-=8;return `Автобус відходить о п'ятій ранку. Діти махають, поки його видно.`}},
  {t:`Ні, ми впораємось разом`,fx:s=>{s.rel.sp+=6;s.mood-=3;return `«Разом» означає ще тугіше затягнути паски.`}}]};
E.d_italy_back={t:`Повернення`,x:`Через пів року — автобус з Італії. Подарунки, засмага, гроші… і чужі інтонації. Діти соромляться обійняти.`,ch:[{t:`Обійняти першим`,fx:s=>{s.rel.sp+=15;s.mood+=12;return `Перший вечір всі сидять до третьої ночі на кухні.`}}]};

E.d_guarantor={p:3,cond:s=>s.usd>150,t:`Поручитель`,x:s=>`Двоюрідний брат бере кредит у банку на ${G.usd(Math.round(Math.max(300,est(s)*6)/10)*10)}: «Тільки підпиши як поручитель. Я ж не підведу!»`,
 ch:[{t:`Підписати`,s:`довіра родині`,fx:s=>{s.rel.fr+=8;s.flags.guar=Math.round(Math.max(300,est(s)*6)/10)*10;G.sched(R()<.45?'d_guar_bad':'d_guar_ok',rint(12,20));return `Брат обіймає: «Ти — справжній!»`}},
  {t:`Відмовити`,fx:s=>{s.rel.fr-=10;s.mood-=3;return `На Великдень брат сидітиме в іншому кінці столу.`}}]};
E.d_guar_bad={t:`Лист із банку`,x:s=>`Брат зник. Банк вимагає повернути ${G.usd(s.flags.guar||300)} з вас як поручителя.`,ch:[{t:`Платити`,fx:s=>{const v=s.flags.guar||300;if(s.usd>=v)s.usd-=v;else{s.loan+=v-s.usd;s.usd=0}s.mood-=10;return `Ви заплатили за чужу безвідповідальність. Брат подзвонив через рік — з Москви.`}}]};
E.d_guar_ok={t:`Брат віддав`,x:`Брат закрив кредит і привіз ящик мандаринів: «Пам'ятаю, хто підписав, коли ніхто не хотів».`,ch:[{t:`Далі`,fx:s=>{s.rel.fr+=10;s.ties+=3;return `Тепер у вас є людина, яка не відмовить.`}}]};

E.d_choice_med={p:3,cond:s=>yr(s)>=1994,t:`Ліки чи навчання`,x:s=>`Бабусі Ганні потрібні імпортні ліки. Олі — оплата підготовчих курсів до університету. Обидва — по ${G.usd(Math.round(Math.max(60,est(s)*2)/5)*5)}. Обидва — цього тижня.`,
 ch:[{t:`Ліки бабусі`,fx:s=>{const v=Math.round(Math.max(60,est(s)*2)/5)*5;G.payAny(v);s.rel.gr+=12;s.rel.ol-=8;s.edu-=4;G.sched('d_med_ol',rint(8,14));return `Бабуся одужує. Оля мовчки складає підручники в шафу.`}},
  {t:`Курси Олі`,fx:s=>{const v=Math.round(Math.max(60,est(s)*2)/5)*5;G.payAny(v);s.rel.ol+=10;s.edu+=6;s.rel.gr-=4;G.sched('d_med_gr',rint(6,10));return `Оля світиться. Бабуся каже: «Не переймайтесь, я ще ого-го».`}},
  {t:`Позичити й купити все`,s:`борг`,fx:s=>{const v=Math.round(Math.max(60,est(s)*2)/5)*5;s.loan+=v*2.2;s.rel.gr+=8;s.rel.ol+=8;s.mood-=4;return `Позичили під відсотки. Обидві щасливі, ви — рахуєте.`}}]};
E.d_med_ol={t:`Оля сама`,x:`Оля влаштувалась прибиральницею в бібліотеку, щоб платити за курси сама.`,ch:[{t:`Далі`,fx:s=>{s.rel.ol+=4;s.edu+=3;s.flags.olyaSelf=1;return `Вона вступить. І ніколи не забуде, як це далося.`}}]};
E.d_med_gr={t:`Бабуся злягла`,x:`Бабуся Ганна таки злягла. Лікар хитає головою: «Треба було раніше».`,ch:[{t:`Доглядати`,fx:s=>{s.hp-=6;s.mood-=8;s.en=Math.max(0,s.en-1);s.rel.gr+=10;return `Тиждень біля ліжка. Бабуся встала — повільніше, ніж раніше.`}}]};

E.d_supplier_bad={p:3,cond:s=>G.nBiz()>=2,t:`Прострочка`,x:`Ви дізнаєтесь: ваш найдешевший постачальник перебиває дати на прострочених консервах і возить їх у шкільні їдальні. Без нього ваші ціни зростуть.`,
 ch:[{t:`Розірвати угоду і заявити`,s:`справи постраждають`,fx:s=>{s.flags.compete=(s.flags.compete||0)+6;s.repH+=8;s.st.helped=(s.st.helped||0)+3;return `Постачальника закрили. Шість тижнів ви працюєте собі у збиток. Діти в школах їдять нормальну їжу.`}},
  {t:`Мовчки змінити постачальника`,fx:s=>{s.flags.compete=(s.flags.compete||0)+3;return `Ви вийшли зі схеми. Він возить далі.`}},
  {t:`Це не моя справа`,fx:s=>{s.st.dirty=(s.st.dirty||0)+1;G.sched('d_supplier_news',rint(10,20));return `Ціни лишились низькими.`}}]};
E.d_supplier_news={t:`Отруєння в школі`,x:`У газеті: «Масове отруєння в школі №7. Слідство шукає постачальників». Серед клієнтів — ваша фірма.`,ch:[{t:`Далі`,fx:s=>{s.repB-=12;s.heat+=15;s.mood-=8;return `Двадцять дітей у лікарні. Ви знали.`}}]};

E.d_thief_kid={p:3,cond:s=>G.nBiz()>0,t:`Малий злодюжка`,x:`Сашків однокласник Вітька вкрав з вашої точки блок цигарок. Його мама п'є, батька немає. Продавчиня тримає його за комір.`,
 ch:[{t:`Викликати міліцію`,fx:s=>{s.heat-=3;s.rel.sa-=6;G.sched('d_vitka_bad',rint(30,50));return `Вітьку поставили на облік. Сашко тиждень з вами не розмовляє.`}},
  {t:`Взяти його на роботу`,s:`ризик`,fx:s=>{s.st.helped=(s.st.helped||0)+1;s.rel.sa+=6;G.sched(R()<.3+s.repH/250?'d_vitka_good':'d_vitka_steal',rint(12,24));return `Вітька миє підлогу на точці й отримує обід.`}},
  {t:`Відпустити з розмовою`,fx:s=>{s.rel.sa+=3;return `Він слухав, дивлячись у підлогу. Що з ним буде — невідомо.`}}]};
E.d_vitka_good={t:`Вітька`,x:`Вітька вже не миє підлогу — стоїть за касою. Не вкрав жодної копійки. Вступає в технікум.`,ch:[{t:`Далі`,fx:s=>{s.st.helped=(s.st.helped||0)+2;s.repH+=5;s.flags.boost=(s.flags.boost||0)+3;return `«Дядьку, ви перший, хто в мене повірив».`}}]};
E.d_vitka_steal={t:`Каса`,x:`З каси зникли тижнева виручка. І Вітька.`,ch:[{t:`Далі`,fx:s=>{s.usd=Math.max(0,s.usd-Math.round(est(s)));s.mood-=4;return `Може, ви дали шанс не тому. А може — зарано його відпустили.`}}]};
E.d_vitka_bad={t:`Вітька в бригаді`,x:`Вітька, той самий, тепер ходить у шкірянці з «бригадою» вашого району.`,ch:[{t:`Далі`,fx:s=>{s.heat+=6;return `Він вас упізнав. Не привітався.`}}]};

E.d_old_debt={p:2,cond:s=>yr(s)>=1996&&G.worth()>3000,once:1,t:`Старий борг`,x:`Колишній колега Борис у 1993-му позичив вам $50, коли нічого було їсти. Тепер його завод закрили, а донька хворіє. Формально ви йому нічого не винні — ви тоді віддали.`,
 ch:[{t:`Віддати «борг» удесятеро`,s:`$500`,req:s=>s.usd<500?`Потрібно $500`:null,fx:s=>{s.usd-=500;s.st.helped=(s.st.helped||0)+2;s.mood+=6;return `Борис плакав. Ви — теж, але пізніше, в машині.`}},
  {t:`Дати роботу`,req:s=>!G.nBiz()?`Немає справи`:null,fx:s=>{s.st.helped=(s.st.helped||0)+1;s.repH+=3;return `Борис — завідувач складом. Найчесніший, якого ви мали.`}},
  {t:`Ми в розрахунку`,fx:s=>{s.repH-=4;return `Формально — так.`}}]};

/* ===== 4. Мрія кожного персонажа і його фірмовий хід ===== */
G.DREAMS={
 eng:{n:`Свій автосервіс`,d:`Відкрити «Автосервіс «Мотор» — справу, де ваші руки працюють на вас.`,p:s=>(s.biz.sto||0)/2},
 tch:{n:`Діти — в університет`,d:`У 1998 році освіта дітей 90+, і жоден не пішов на вулицю.`,p:s=>Math.min(yr(s)>=1998?1:.9,s.edu/90)*(s.flags.sasha==='bad'?.5:1)},
 box:{n:`Чесна сила`,d:`Відкрити охоронну фірму «Щит» (з 1995 року) і тримати кримінальну репутацію нижче 40. Допомога громаді її знижує.`,p:s=>((s.biz.guard?1:0)+(s.repC<40?1:Math.max(0,1-(s.repC-40)/40)))/2},
 frm:{n:`Своя земля`,d:`Розвинути теплицю до фермерського господарства.`,p:s=>(s.biz.farm||0)/2},
 cop:{n:`Чесний бізнесмен`,d:`Вісім справ, ділова репутація 90+, порядність 60+ і не більше двох темних оборудок.`,p:s=>(s.st.dirty||0)>2?0:Math.min(1,(Math.min(1,s.repB/90)+Math.min(1,G.nBiz()/8)+Math.min(1,s.repH/60))/3)*(yr(s)>=1996?1:.95)},
 gal:{n:`Від сумок — до торгового центру`,d:`Пройти шлях від контейнера на ринку до власного ТЦ.`,p:s=>(s.biz.stall||0)/3},
 nat:{n:`Свій банк`,d:`Відкрити кредитну спілку — гроші, які працюють чесно.`,p:s=>s.biz.bank?1:Math.min(.9,G.worth()/30000)},
 les:{n:`Салон краси`,d:`Від стрижок на кухні — до власного салону краси.`,p:s=>(s.biz.salon||0)/2}
};
G.dreamP=()=>{const s=G.get(),D=G.DREAMS[s.ch];return D?Math.max(0,Math.min(1,D.p(s))):0};
G.dreamDone=()=>G.dreamP()>=1;
const SIG={
 eng:[`Золоті руки`,s=>`Тиждень у гаражі з інструментами: наступне відкриття чи розширення будь-якої справи коштуватиме на 40% менше.`,s=>{s.flags.sigDisc=1;return `Тиждень у гаражі з паяльником і фарбою. Наступна справа обійдеться на 40% дешевше.`}],
 tch:[`Випускники`,s=>`Колишні учні допомагають: зв'язки +6, освіта дітей +5 і нове замовлення з оплатою в 1,6 раза вищою за звичайну.`,s=>{s.ties+=6;s.edu+=5;if(s.orders.length<4)G.newOrder(1.6);return `«Ірино Петрівно, для вас — що завгодно!» Колишній учень тепер завідує складом у порту.`}],
 box:[`Розмова по-чоловічому`,s=>`Ідете на «стрілку» самі: увага рекету −40 (зараз ${Math.round(s.heat)}), здоров'я −4.`,s=>{s.heat-=40;s.hp-=4;return `Ви прийшли на «стрілку» самі, без зброї. Вас вислухали. Більше не приходили.`}],
 frm:[`Повний погріб`,s=>`Відкриваєте погріб: їжа +30 (≈ 7 тижнів для сім'ї), паливо +8, зв'язки +2 — сусіди беруть сало в борг.`,s=>{s.food+=30;s.fuel+=8;s.ties+=2;return `Погріб відчинено. Пів під'їзду тепер вам винні — і вдячні.`}],
 cop:[`Позика під слово`,s=>`Старі знайомі позичають ${G.usd(Math.round(Math.max(200,est(s)*5)/10)*10)} без відсотків. Повернути через 13 тижнів, інакше впаде ділова репутація.`,s=>{const a=Math.round(Math.max(200,est(s)*5)/10)*10;s.usd+=a;s.flags.copDebt=a;G.sched('sig_cop',13);return `${G.usd(a)} під чесне слово. Через 13 тижнів — віддати.`}],
 gal:[`Великий рейс`,s=>`Без поїздки й без грошей: стамбульські оптовики передають 3 партії імпортного товару на ≈ ${G.usd(Math.round(Math.max(60,est(s)*1.5)))} за базарними цінами. Продасте у вкладці «Базар».`,s=>{const gs=Object.keys(G.GOODS).filter(k=>G.GOODS[k].ab&&G.GOODS[k].y<=yr(s));let t=0;for(let i=0;i<3;i++){const k=pick(gs);const q=Math.max(2,Math.round(Math.max(60,est(s)*1.5)/G.GOODS[k].p/3));s.inv[k]+=q;t+=q}return `Стамбульські оптовики передали ${t} одиниць товару «на слово». Продайте на базарі.`}],
 nat:[`Аудит`,s=>`Зводите всі баланси: увага рекету −20, ділова репутація +6 і точна дата, коли лусне кожна піраміда в місті.`,s=>{s.heat-=20;s.repB+=6;const P=Object.keys(s.pyr).filter(k=>!s.pyr[k].dead).map(k=>`«${G.PYR[k].n}» лусне приблизно через ${Math.max(1,s.pyr[k].crash-s.w)} тиж.`);return `Ви звели всі цифри. ${P.length?P.join(' '):'Пірамід у місті вже немає.'}`}],
 les:[`Салонні плітки`,s=>`Клієнтки підказують, що розхоплюють: ваш найцінніший товар цього тижня продасться в 1,6 раза дорожче. Зв'язки +3.`,s=>{const have=Object.keys(G.GOODS).filter(k=>s.inv[k]>0);const g=have.length?have.sort((a,b)=>s.inv[b]*s.px[b]-s.inv[a]*s.px[a])[0]:pick(G.availGoods());s.mod={id:'hot',g,m:1.6,t:`Салонні плітки`,d:`«${G.GOODS[g].n}» цього тижня розхоплюють: ціна ×1,6.`};s.ties+=3;return `Між фарбуванням і манікюром ви дізнались, що «${G.GOODS[g].n}» цього тижня йдуть утридорога.`}]
};
G.SIG=SIG;
G.ACTS.unshift({id:'sig',c:1,sig:1,n:()=>`★ ${SIG[G.get().ch][0]}`,vis:()=>!!SIG[G.get().ch],
 d:()=>{const s=G.get(),x=SIG[s.ch][1],l=26-(s.w-(s.sigW||-99));return `${typeof x==='function'?x(s):x} ${l>0?`Наступного разу — з ${G.dateOf(Math.min(G.LAST,s.w+l))}.`:`Можна раз на 26 тижнів, зараз — доступно.`}`},
 ok:()=>{const s=G.get();const l=26-(s.w-(s.sigW||-99));return l>0?`знову з ${G.dateOf(Math.min(G.LAST,s.w+l))}`:null},
 fx:()=>{const s=G.get();s.sigW=s.w;const r=SIG[s.ch][2](s);return `${r} Наступного разу — з ${G.dateOf(Math.min(G.LAST,s.w+26))}.`}});
E.sig_cop={t:`Час віддавати`,x:s=>`Старі знайомі нагадують про позику: ${G.usd(s.flags.copDebt||0)}.`,
 ch:[{t:`Віддати`,req:s=>s.usd<(s.flags.copDebt||0)?`Не вистачає`:null,fx:s=>{s.usd-=s.flags.copDebt||0;s.flags.copDebt=0;s.ties+=3;s.repB+=4;return `Віддали день у день. Наступного разу дадуть більше.`}},
  {t:`Попросити відстрочку`,fx:s=>{s.flags.copDebt=Math.round((s.flags.copDebt||0)*1.3);G.sched('sig_cop',6);s.repB-=6;s.ties-=3;return `Дали, але подивились інакше.`}}]};
const oldCost=G.bizCost;G.bizCost=(k,lv)=>{const c=oldCost(k,lv);return G.get().flags.sigDisc?Math.round(c*.6):c};
const oldBuy=G.buyBiz;G.buyBiz=k=>{const r=oldBuy(k);if(r&&r.t)G.get().flags.sigDisc=0;return r};
// заробітки за кордоном: щомісячні перекази
const oldPW2=G.processWeek;
G.processWeek=(sum,away)=>{const s=G.get();if(s.flags.spAway>0){s.flags.spAway--;if(s.w%4===0){const u=yr(s)>=1996?150:110;s.usd+=u;sum.push(`Переказ з-за кордону: ${G.usd(u)}.`)}s.rel.sp-=1;if(s.flags.spAway===0)s.q.unshift({w:s.w+1,id:'d_italy_back'})}oldPW2(sum,away)};

/* ===== 5. Торг на базарі ===== */
G.haggleOdds=(k,ask)=>{const s=G.get();let p=ask<=.15?.62:.33;p+=s.repB/400+(s.mod&&s.mod.g===k&&s.mod.m>1?.15:0)+(s.ch==='gal'||s.ch==='les'?.08:0)-(s.mod&&s.mod.g===k&&s.mod.m<1?.2:0);return clamp(p,.08,.92)};
G.haggle=(k,q,ask)=>{const s=G.get();if(!s.bazaar)return `Спершу станьте на базарі`;q=Math.min(q,s.inv[k]);if(!q)return `Нема товару`;s.hagW=s.hagW||{};if(s.hagW[k]===s.w)return `Цей покупець уже пішов`;
 const ok=R()<G.haggleOdds(k,ask);
 if(!ok){s.hagW[k]=s.w;s.px[k]*=.96;return {fail:1,t:pick([`«Та за такі гроші я в Польщі куплю!» Покупець пішов, а сусідні продавці збили ціну.`,`Перекупник плюнув і пішов до конкурента. Ціна на ряду трохи впала.`,`«Ти що, з глузду з'їхав?» — і більше не повернувся.`])}}
 const base=G.sellQuote(k,q);const r=G.trade(k,-1,q);if(!r||!r.t)return r;const extra=base*ask;s.cash+=G.loc(extra);s.st.sold+=extra;
 return {t:`Вторгувались! ${G.GOODS[k].n} × ${q} на ${Math.round(ask*100)}% дорожче: +${G.moneyC(G.loc(base+extra))}.`}};

/* ===== 6. Натяки замість точних цифр ===== */
G.vague=t=>{if(!t||typeof t!=='string')return t;
 return t.split(/,\s*/).map(p=>{
  if(/^\s*\$\d/.test(p)||/^Потрібно|^Сили|^Треба|^Немає|сила/.test(p.trim()))return p;
  const m=p.match(/^(.*?)\s*([+−-])\s*\$?\d[\d\s,.]*%?(.*)$/);if(m){const nm=(m[1]||'').trim(),up=m[2]==='+';
   if(/^\+?\$?$/.test(nm)||!nm)return up?'гроші ↑':'гроші ↓';return `${nm} ${up?'↑':'↓'}`}
  return p}).join(', ')};
})(typeof window!=='undefined'?window:globalThis);
(function(){const G=(typeof window!=='undefined'?window:globalThis).G;if(G.ADULT)['d_bag','d_bag_cops','d_bag_ok','d_bag_after','d_peredel','d_vitka_bad','d_leave','d_promise'].forEach(k=>G.ADULT.add(k))})();
/* запасний вихід: якщо жоден варіант недоступний (нема грошей), гравець не застрягає */
(function(){const G=(typeof window!=='undefined'?window:globalThis).G;
 for(const id in G.E){const e=G.E[id];if(!e.ch||!e.ch.length||!e.ch.every(o=>o.req))continue;
  const fb={fb:1,t:`Розвести руками: «Грошей нема»`,s:`ділова репутація ↓`,fx:s=>{s.repB-=3;s.mood-=4;s.heat+=3;return `Ви чесно показали порожній гаманець. Вас запам'ятали — не з кращого боку.`}};
  fb.req=s=>e.ch.some(o=>o!==fb&&!(o.req&&o.req(s)))?'—':null;e.ch.push(fb)}})();
/* ===== Справжня різниця складності й справи життя ===== */
(function(){const G=(typeof window!=='undefined'?window:globalThis).G;const {R,clamp}=G.u;const E=G.E;
G.DIFF[0].d=`Два другі шанси, справи на 10% дешевші, втома м'яка. Для знайомства з грою.`;
G.DIFF[1].d=`Один другий шанс, баланс як задумано.`;
G.DIFF[2].d=`Жодного другого шансу. Справи на 25% дорожчі, їжа дорожча, рекет злий, сім'я й здоров'я вимогливіші.`;
const oc=G.bizCost;G.bizCost=(k,lv)=>Math.round(oc(k,lv)*[.9,1,1.25][G.get().dif]);
const opw=G.processWeek;
G.processWeek=(sum,away)=>{const s=G.get();
 if(s.dif===2&&!s.story&&!s.kids){s.flags.hpSaved=1;s.flags.moodSaved=1}
 if(s.flags.home2&&s.w%2===0){s.mood+=2;s.hp+=1}
 opw(sum,away);
 if(s.dif===0&&(s.over==='hp'||s.over==='mood')&&!s.flags.save2){const o=s.over;s.over=null;s.flags.save2=1;if(o==='hp'){s.hp=30;s.q.unshift({w:s.w,id:'hospital'})}else{s.mood=25;s.q.unshift({w:s.w,id:'familycrisis'})}sum.push(`<b>Ще один шанс (легкий рівень).</b>`)}
};
G.LEGACY=[
 {id:'granny',n:`Будинок у селі для бабусі Ганни`,c:6000,y:1995,d:`Хата з садом, де бабуся доживатиме віку серед своїх яблунь.`,fx:s=>{s.rel.gr+=30;s.mood+=8},line:`Бабуся Ганна доживає віку в хаті з садом, який сама посадила.`},
 {id:'flat',n:`Квартира для Олі`,c:12000,y:1996,d:`Своє житло, щоб Оля могла вчитися й почати доросле життя.`,fx:s=>{s.rel.ol+=25;s.edu+=4;s.mood+=6},line:`Оля має свою квартиру й не залежить від нікого.`},
 {id:'stip',n:`Стипендії для дітей із бідних родин`,c:20000,y:1996,d:`Двадцять дітей із робітничих сімей щороку отримують стипендію на навчання.`,fx:s=>{s.st.helped=(s.st.helped||0)+40;s.repH+=10;s.edu+=3},line:`Ваша стипендія вивела в люди сорок дітей із робітничих родин.`},
 {id:'home2',n:`Свій дім за містом`,c:45000,y:1996,d:`Дім із садом, куди з'їжджаються діти й онуки. Щотижня трохи кращі настрій і здоров'я.`,fx:s=>{s.flags.home2=1;s.mood+=15},line:s=>{const ra=Object.values(s.rel).reduce((a,b)=>a+b,0)/5;return ra>=45?`Ваш дім за містом — місце, де щонеділі збирається вся родина.`:`Дім за містом великий і тихий: діти приїжджають рідко.`}},
 {id:'school',n:`Ремонт школи №12`,c:35000,y:1996,d:`Нові вікна, спортзал і комп'ютерний клас для школи, де вчаться ваші діти.`,fx:s=>{s.st.helped=(s.st.helped||0)+60;s.repH+=10;s.repB+=8},line:`Школа №12 з вашим комп'ютерним класом — найкраща в районі.`},
 {id:'church',n:`Новий дім молитви для громади`,c:25000,y:1996,cond:s=>s.flags.church,d:`Простора зала, недільна школа й кухня для бездомних.`,fx:s=>{s.st.helped=(s.st.helped||0)+30;s.mood+=6},line:`У домі молитви, який ви допомогли збудувати, щонеділі годують бездомних.`},
 {id:'hospital',n:`Обладнання для міської лікарні`,c:60000,y:1997,d:`Апарат УЗД, реанімація для новонароджених, ремонт дитячого відділення.`,fx:s=>{s.st.helped=(s.st.helped||0)+100;s.repH+=15;s.repB+=6},line:`Тисячі дітей народились у відділенні, яке ви обладнали.`},
 {id:'plant',n:`Врятувати цех «Червоного Молота»`,c:120000,y:1997,cond:s=>!s.flags.director,d:`Викупити цех і зберегти 200 робочих місць для людей, з якими ви колись працювали.`,fx:s=>{s.st.helped=(s.st.helped||0)+200;s.repH+=20;s.repB+=15},line:`Двісті сімей мають роботу в цеху, який ви не дали закрити.`}
];
G.legacyAvail=()=>{const s=G.get();return G.LEGACY.filter(l=>G.yearOf(s.w)>=l.y&&!(l.cond&&!l.cond(s)))};
G.legacyBuy=id=>{const s=G.get(),l=G.LEGACY.find(x=>x.id===id);if(!l)return;s.legacy=s.legacy||{};if(s.legacy[id])return `Уже зроблено`;if(s.usd<l.c)return `Потрібно ${G.usd(l.c)}`;
 s.usd-=l.c;s.legacy[id]=1;s.legacyV=(s.legacyV||0)+l.c;l.fx(s);G.norm();G.log(`Справа життя: ${l.n}`);G.grant('legacy1');return {t:`${l.n} — зроблено. ${typeof l.line==='function'?l.line(s):l.line}`}};
if(!G.ACH.some(a=>a[0]==='legacy1'))G.ACH.push(['legacy1',`Справа життя`,`Завершити першу справу життя.`]);
const oe=G.ending;
G.ending=()=>{const s=G.get(),en=oe();const L=G.LEGACY.filter(l=>s.legacy&&s.legacy[l.id]);
 L.forEach(l=>en.legacy.push(typeof l.line==='function'?l.line(s):l.line));
 // рахунок: статок понад $100 тис. важить менше, справи життя — більше
 const w=en.worth,extra=w>100000?(w-100000)*.7:0,lv=(s.legacyV||0)*1.5;
 en.score=Math.round(en.score-extra+lv);
 if(L.length>=3&&s.over==='win')en.legacy.push(`Ваше ім'я місто пам'ятатиме довше, ніж ваш статок.`);
 return en};
})();
/* ===== Режим «15 хвилин» і сітка результату для шерингу ===== */
(function(){const G=(typeof window!=='undefined'?window:globalThis).G;
const of=G.fresh;G.fresh=(...a)=>{const s=of(...a);s.fast=(s.mode==='quick'||s.mode==='daily')?1:0;s.st.grid=[];s.st.ygrid=[];return s};
const mon=w=>G.dateOf(Math.min(w,G.LAST)).split(' ')[1];
const sq=(s,w0,m0)=>{const w=G.worth(),r=(w-w0)/Math.max(40,Math.abs(w0));return (r<-.05||s.mood<30||s.hp<30)?'🟥':(r>.05&&s.mood>=50)?'🟩':'🟨'};
G.gridSq=sq;
const opw=G.processWeek;
G.processWeek=(sum,away)=>{const s=G.get();s.st.grid=s.st.grid||[];s.st.ygrid=s.st.ygrid||[];
 if(s.st.mk==null){s.st.mk=mon(s.w);s.st.mw0=G.worth();s.st.yk=G.yearOf(s.w);s.st.yw0=G.worth()}
 opw(sum,away);
 if(s.over)return;
 const m=mon(s.w);if(m!==s.st.mk){s.st.grid.push(sq(s,s.st.mw0));s.st.mk=m;s.st.mw0=G.worth()}
 const y=G.yearOf(Math.min(s.w,G.LAST));if(y!==s.st.yk||s.w>s.endW){s.st.ygrid.push(sq(s,s.st.yw0));s.st.yk=y;s.st.yw0=G.worth()}};
G.shareGrid=()=>{const s=G.get();if(!s)return '';const g=(s.mode==='full'?s.st.ygrid:s.st.grid)||[];const all=g.slice();
 if(s.mode!=='full'&&s.st.mw0!=null&&all.length<12)all.push(sq(s,s.st.mw0));
 const rows=[];for(let i=0;i<all.length;i+=6)rows.push(all.slice(i,i+6).join(''));return rows.join('\n')};
})();

(function(){const G=(typeof window!=='undefined'?window:globalThis).G;const a=G.ACTS.find(x=>x.id==='guard');if(a){const f=a.fx;a.fx=()=>{const s=G.get(),r=f();if(G.u.R()<.6)s.repC-=1;return r}}})();
/* У режимі «15 хвилин» другий тиждень ходу — м'якший: гравець не мав дій, тож втрати настрою, здоров'я й стосунків удвічі менші */
(function(){const G=(typeof window!=='undefined'?window:globalThis).G;const opw=G.processWeek;
G.processWeek=(sum,away)=>{const s=G.get();if(!s._half)return opw(sum,away);
 const m0=s.mood,h0=s.hp,r0=Object.assign({},s.rel);opw(sum,away);if(s.over&&s.over!=='win'){}
 if(s.mood<m0)s.mood+=Math.round((m0-s.mood)*.6);if(s.hp<h0)s.hp+=Math.round((h0-s.hp)*.6);
 for(const k in s.rel)if(s.rel[k]<r0[k])s.rel[k]+=Math.round((r0[k]-s.rel[k])*.6);G.norm()};})();
/* ===== Свої справи для кожного героя і шлях до мрії ===== */
(function(){const G=(typeof window!=='undefined'?window:globalThis).G;
G.AFF={eng:['sto','car','build','mobile','video'],tch:['kinder','news','photo','video'],box:['guard','club','gas','car'],frm:['farm','bakery','pastry','kiosk'],
 cop:['kiosk','exch','cafe','bank','gas'],gal:['stall','travel','kiosk','atelier'],nat:['exch','bank','pharm','news'],les:['salon','atelier','wedding','dance']};
G.isAff=k=>{const s=G.get();return !!(s&&G.AFF[s.ch]&&G.AFF[s.ch].includes(k))};
const oc=G.bizCost;G.bizCost=(k,lv)=>Math.round(oc(k,lv)*(G.isAff(k)?.85:1));
const opw=G.processWeek;
G.processWeek=(sum,away)=>{const s=G.get();opw(sum,away);if(s.over)return;
 let b=0;for(const k of (G.AFF[s.ch]||[])){const lv=s.biz[k];if(!lv||s.closed&&s.closed[k])continue;const L=G.BIZ[k].L[lv-1];b+=(L.inc[0]+L.inc[1])/2*.3}
 b=Math.round(b*G.eff());if(b>0){s.usd+=b;sum.push(`Ваші справи — ви на них знаєтесь: ще +${G.usdC(b)}.`)}};
const H={eng:`Відкрийте «СТО в гаражі» (з 1994 року) у вкладці «Справи», потім розширте до «Автосервісу «Мотор»». Фірмова дія «Золоті руки» здешевлює це на 40%.`,
 tch:`Займайтеся з дітьми й репетиторством, не дайте Сашкові піти на вулицю. У 1998 році освіта дітей має бути 90+.`,
 box:`Охоронна фірма «Щит» відкривається з 1995 року. Тримайте кримінальну репутацію нижче 40 — її знижує «Допомогти громаді».`,
 frm:`Відкрийте «Теплицю з помідорами», а з 1995 року розширте до фермерського господарства.`,
 cop:`Вісім справ, ділова репутація 90+, порядність 60+ і не більше двох темних оборудок.`,
 gal:`Відкрийте «Контейнер на ринку», з 1995 — «Павільйон «Мода»», а з 1998 — «Торговий центр».`,
 nat:`Збирайте капітал і зв'язки (15+): «Кредитна спілка» відкривається з 1997 року.`,
 les:`Відкрийте «Перукарню «Чародійка»», а з 1996 року розширте до салону краси.`};
for(const k in H)if(G.DREAMS[k])G.DREAMS[k].how=H[k];
})();
