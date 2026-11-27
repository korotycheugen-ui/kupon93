/* КУПОН '93 — ядро гри: стан, економіка, тижневий цикл */
(function(root){
'use strict';
const G=root.G=root.G||{};
const R=()=>G.rng(),rint=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>Math.round(n).toLocaleString('uk-UA');
G.u={R,rint,pick,clamp,fmt};

const Y0=1993,LAST=312,REFORM=156+36;
G.LAST=LAST;G.REFORM=REFORM;
const yearOf=w=>Y0+Math.floor((Math.min(Math.max(w,1),LAST)-1)/52);
const wyOf=w=>((Math.min(w,LAST)-1)%52)+1;
const yi=w=>yearOf(w)-Y0;
const MON=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
G.yearOf=yearOf;G.wyOf=wyOf;
G.dateOf=w=>{const d=new Date(yearOf(w),0,4+7*(wyOf(w)-1));return d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()};
const season=w=>{const x=wyOf(w);return x<=11||x>=45?'winter':x<=22?'spring':x<=35?'summer':'autumn'};
G.season=season;
G.SEAS={winter:'Зима',spring:'Весна',summer:'Літо',autumn:'Осінь'};

/* ---------- ДАНІ ---------- */
G.CHARS={
 eng:{n:`Микола`,role:`інженер`,bio:`15 років на заводі «Червоний Молот». Золоті руки, але зарплату дають шкарпетками.`,perk:`Ремонтує техніку за гроші. Машини та СТО на 20% дешевші.`,spouse:`Люда`,job:'plant',act:'repair',
  st:{cash:38000,usd:20,food:8,fuel:5,hp:80,mood:60,ties:1,repB:10,repC:0,repH:30,heat:5}},
 tch:{n:`Ірина`,role:`вчителька`,g:'f',bio:`Вчить математики в школі №12. Учні її люблять, держава — не дуже.`,perk:`Репетиторство. Настрій сім'ї падає повільніше, діти вчаться краще.`,spouse:`Віктор`,job:'school',act:'tutor',
  st:{cash:30000,usd:10,food:8,fuel:5,hp:80,mood:70,ties:2,repB:0,repC:0,repH:50,heat:2}},
 box:{n:`Віталій`,role:`екс-боксер`,bio:`Майстер спорту, тренер у напівживому спортзалі. Його поважають на районі. Поки що.`,perk:`Підробляє охоронцем. Рекет чіпляється вдвічі рідше.`,spouse:`Тамара`,job:'gym',act:'guard',
  st:{cash:25000,usd:30,food:8,fuel:5,hp:95,mood:55,ties:1,repB:0,repC:15,repH:20,heat:8}},
 frm:{n:`Петро`,role:`колгоспник`,bio:`Тракторист колгоспу «Світанок». Город, кури, погріб — а грошей ні копійки.`,perk:`Дача родить на 60% більше. Гонить самогон. Теплиця на 40% дешевша.`,spouse:`Марічка`,job:'kolhosp',act:'moonshine',
  st:{cash:12000,usd:5,food:24,fuel:10,hp:85,mood:60,ties:1,repB:0,repC:0,repH:35,heat:3}},
 cop:{n:`Олег`,role:`кооператор`,g:'m',bio:`Колишній комсорг, тепер «бізнесмен». Знає всіх і всім винен.`,perk:`Стартовий капітал і зв'язки. Оптова база. Справи на 15% дешевші.`,spouse:`Світлана`,job:null,act:'wholesale',
  st:{cash:60000,usd:150,food:6,fuel:4,hp:75,mood:55,ties:3,repB:25,repC:5,repH:10,heat:12}}
,
 gal:{n:`Галина`,role:`човничка`,g:'f',bio:`Колишня інженерка НДІ. Тепер — картаті сумки, автобус до Стамбула й «митнику, давайте домовимось».`,perk:`Поїздки на 30% дешевші, митниця вдвічі рідше забирає товар. «Обдзвонити клієнток» — продати товар без базару.`,spouse:`Сергій`,job:null,act:'clients',
  st:{cash:20000,usd:90,food:8,fuel:5,hp:85,mood:60,ties:3,repB:10,repC:0,repH:30,heat:6}},
 nat:{n:`Наталя`,role:`бухгалтерка`,g:'f',bio:`Головна бухгалтерка «Облпостачу». Бачить усі «чорні каси» міста — і мовчить.`,perk:`Веде бухгалтерію на стороні. Кредит дешевший, податкова лагідніша, піраміди видно за два місяці до краху.`,spouse:`Андрій`,job:'office',act:'books',
  st:{cash:42000,usd:25,food:8,fuel:5,hp:80,mood:60,ties:2,repB:15,repC:0,repH:40,heat:3}},
 les:{n:`Леся`,role:`перукарка`,g:'f',bio:`Майстриня з перукарні «Чародійка». Знає всі плітки міста й половину його секретів.`,perk:`Стриже вдома за гроші й плітки — плітки підказують ажіотаж на товари. Салони краси й ательє на 40% дешевші.`,spouse:`Тарас`,job:'salonjob',act:'haircut',
  st:{cash:30000,usd:15,food:8,fuel:5,hp:85,mood:65,ties:3,repB:5,repC:0,repH:35,heat:3}}
};
G.LOOKS=[{n:`Скромний образ`,d:`+$20 на старті`,f:s=>{s.usd+=20}},{n:`Діловий образ`,d:`ділова репутація +6`,f:s=>{s.repB+=6}},{n:`Яскравий образ`,d:`зв'язки +1, настрій +6`,f:s=>{s.ties+=1;s.mood+=6}}];
G.DIFF=[{n:`Легко`,d:`Більше запасів, м'якші удари долі.`},{n:`Нормально`,d:`Так, як було.`},{n:`Хардкор`,d:`Дорожча їжа, злий рекет, сім'я втомлюється швидше.`}];

const JOBS={
 plant:{n:`Завод «Червоний Молот»`,t:[9,9,10,11,13,14],pc:.36,pb:.34,barter:['socks','crystal','sugar','vodka','cig']},
 school:{n:`Школа №12`,t:[6,6,7,8,10,11],pc:.6,pb:.1,barter:['sugar','socks']},
 gym:{n:`Спортзал «Динамо»`,t:[5,5,6,7,8,9],pc:.45,pb:.15,barter:['vodka','cig']},
 kolhosp:{n:`Колгосп «Світанок»`,t:[4,4,5,5,6,6],pc:.22,pb:0,food:.65},
 dole:{n:`Біржа праці`,t:[2,2,2,3,3,3],pc:.8,pb:0},
 office:{n:`Бухгалтерія «Облпостачу»`,t:[8,8,9,11,12,13],pc:.55,pb:.2,barter:['sugar','crystal','vodka']},
 salonjob:{n:`Перукарня «Чародійка»`,t:[5,5,6,7,9,10],pc:.6,pb:.05,barter:['socks','gum']},
 civil:{n:`Міська адміністрація`,t:[10,10,11,13,15,17],pc:.9,pb:0}
};
G.JOBS=JOBS;

G.GOODS={
 socks:{n:`Шкарпетки`,u:`пара`,p:1,y:1993},
 crystal:{n:`Кришталь`,u:`ваза`,p:7,y:1993},
 sugar:{n:`Цукор`,u:`мішок`,p:11,y:1993},
 vodka:{n:`Горілка`,u:`ящик`,p:16,y:1993},
 cig:{n:`Сигарети`,u:`блок`,p:4,y:1993},
 jeans:{n:`Джинси «варьонка»`,u:`шт`,p:15,y:1993,ab:'pl',ap:6,dem:{1996:.85,1997:.75,1998:.65}},
 tapes:{n:`Відеокасети`,u:`шт`,p:6,y:1993,ab:'pl',ap:2.2,dem:{1997:.8,1998:.65}},
 bars:{n:`Шоколадні батончики`,u:`коробка`,p:13,y:1994,ab:'pl',ap:6},
 spirit:{n:`Спирт у пляшках`,u:`ящик`,p:18,y:1994,ab:'pl',ap:8,dem:{1997:.8,1998:.7}},
 jacket:{n:`Шкірянка`,u:`шт`,p:64,y:1993,ab:'tr',ap:26},
 gum:{n:`Жуйки з вкладишами`,u:`блок`,p:3,y:1993,ab:'tr',ap:.9},
 coat:{n:`Пуховик`,u:`шт`,p:38,y:1995,ab:'cn',ap:13},
 shoes:{n:`Кросівки «Abibas»`,u:`пара`,p:12,y:1995,ab:'cn',ap:3.5},
 cds:{n:`CD-диски`,u:`шт`,p:5,y:1997,ab:'cn',ap:1.2},
 vcr:{n:`Відеомагнітофон`,u:`шт`,p:190,y:1995,ab:'ae',ap:95,dem:{1998:.85}},
 pager:{n:`Пейджер`,u:`шт`,p:75,y:1996,ab:'ae',ap:28},
 phone:{n:`Мобільний телефон`,u:`шт`,p:420,y:1998,ab:'ae',ap:190}
};
G.TRIPS={
 pl:{n:`Човником у Польщу`,m:`Ринок у Перемишлі`,c:25,y:1993,wy:1,d:`Джинси, касети, згодом — батончики й спирт.`},
 tr:{n:`Шоп-тур у Стамбул`,m:`Ринок Лалелі, Стамбул`,c:90,y:1993,wy:10,d:`Шкірянки й жуйки.`},
 cn:{n:`Карго з Урумчі`,m:`Оптовий ринок Урумчі`,c:260,y:1995,wy:20,d:`Пуховики, кросівки, диски.`},
 ae:{n:`Техніка з Дубаю`,m:`Дубай, ринок електроніки`,c:420,y:1995,wy:30,d:`Відеомагнітофони, пейджери, мобільні.`}
};
G.BIZ={
 kiosk:{d:`Торгівля біля зупинки — пиво, цигарки, ковбаса.`,L:[
  {n:`Ларьок біля зупинки`,c:250,inc:[12,24],h:4,y:1993},
  {n:`Магазин «Продукти 24»`,c:1500,inc:[55,95],h:6,y:1994},
  {n:`Мережа мінімаркетів`,c:8000,inc:[230,380],h:9,y:1996}]},
 car:{d:`Спершу бомбіння, потім — таксопарк.`,L:[
  {n:`ВАЗ-2101 «копійка»`,c:320,inc:[0,0],h:1,y:1993},
  {n:`ВАЗ-2109 «дев'ятка»`,c:1800,inc:[0,0],h:2,y:1994},
  {n:`Таксопарк «Шашечки»`,c:9000,inc:[220,340],h:7,y:1996}]},
 video:{d:`Розваги: від бойовиків до «Квейка».`,L:[
  {n:`Відеосалон у підвалі ДК`,c:600,inc:[22,42],h:5,y:1993},
  {n:`Відеопрокат «Голлівуд»`,c:2000,inc:[70,120],h:5,y:1994},
  {n:`Комп'ютерний клуб`,c:6000,inc:[170,290],h:6,y:1997}]},
 farm:{d:`Своя їжа і гроші з землі.`,L:[
  {n:`Теплиця з помідорами`,c:500,inc:[14,28],h:1,y:1993,food:3},
  {n:`Фермерське господарство`,c:3500,inc:[110,180],h:2,y:1995,food:6}]},
 cafe:{d:`Тут сидять ті, хто вирішує питання.`,L:[
  {n:`Кафе-бар «Зустріч»`,c:1200,inc:[40,80],h:6,y:1994},
  {n:`Ресторан «Мрія»`,c:7000,inc:[200,340],h:8,y:1996}]},
 sto:{d:`Чесний бізнес — якщо такий буває.`,L:[
  {n:`СТО в гаражі`,c:900,inc:[25,50],h:2,y:1994},
  {n:`Автосервіс «Мотор»`,c:4000,inc:[110,190],h:4,y:1996}]},
 exch:{d:`Легальна міняла. Майже.`,L:[
  {n:`Обмінний пункт`,c:3000,inc:[80,160],h:8,y:1995}]},
 gas:{d:`Нафта — це влада. І постійні «гості».`,L:[
  {n:`Автозаправка`,c:15000,inc:[500,800],h:14,y:1997,ties:8}]},
 stall:{d:`Ринкова торгівля одягом — від контейнера до ТЦ.`,L:[
  {n:`Контейнер на ринку`,c:180,inc:[8,16],h:2,y:1993},
  {n:`Павільйон «Мода»`,c:1100,inc:[45,75],h:4,y:1995},
  {n:`Торговий центр`,c:22000,inc:[650,950],h:10,y:1998,ties:12}]},
 salon:{d:`Стрижки, хімія, манікюр — гроші є завжди.`,L:[
  {n:`Перукарня «Чародійка»`,c:400,inc:[12,24],h:2,y:1993},
  {n:`Салон краси`,c:2500,inc:[70,120],h:3,y:1996}]},
 bakery:{d:`Хліб потрібен усім і щодня.`,L:[
  {n:`Міні-пекарня`,c:1500,inc:[45,80],h:3,y:1994,food:2},
  {n:`Хлібозавод`,c:9000,inc:[250,380],h:5,y:1997,food:4}]},
 photo:{d:`Весілля, паспорти, «мильниці» в кожного.`,L:[
  {n:`Фотоательє`,c:700,inc:[20,40],h:2,y:1994},
  {n:`Фотосалон експрес-друку`,c:3000,inc:[90,150],h:3,y:1996}]},
 news:{d:`Оголошення «куплю-продам» читає все місто.`,L:[
  {n:`Газета оголошень`,c:600,inc:[18,34],h:1,y:1995},
  {n:`Рекламна агенція`,c:4000,inc:[120,200],h:3,y:1997}]},
 club:{d:`Музика, світло, бійки на виході.`,L:[
  {n:`Дискотека в ДК`,c:1000,inc:[35,70],h:7,y:1994},
  {n:`Нічний клуб «Олімп»`,c:9000,inc:[260,420],h:12,y:1997}]},
 travel:{d:`Шоп-тури для таких, як ви. Ваші поїздки на 30% дешевші.`,L:[
  {n:`Агенція шоп-турів`,c:1500,inc:[50,90],h:3,y:1995}]},
 pharm:{d:`Ліки — товар без сезону.`,L:[
  {n:`Аптечний кіоск`,c:1200,inc:[40,70],h:3,y:1995},
  {n:`Мережа аптек`,c:8000,inc:[220,340],h:5,y:1997}]},
 build:{d:`Євроремонти для «нових».`,L:[
  {n:`Будбригада`,c:800,inc:[30,60],h:3,y:1995},
  {n:`Будівельна фірма`,c:6000,inc:[180,300],h:6,y:1997}]},
 guard:{d:`Своя охорона: рекет приходить удвічі рідше.`,L:[
  {n:`Охоронна фірма «Щит»`,c:2500,inc:[80,140],h:6,y:1995}]},
 mobile:{d:`Найгарячіший товар кінця десятиліття.`,L:[
  {n:`Салон мобільного зв'язку`,c:5000,inc:[200,350],h:4,y:1998}]},
 bank:{d:`Гроші роблять гроші.`,L:[
  {n:`Кредитна спілка`,c:10000,inc:[300,500],h:8,y:1997,ties:15},
  {n:`Комерційний банк`,c:50000,inc:[1500,2400],h:12,y:1998,ties:30}]},
 atelier:{d:`Шиття на замовлення: від весільних суконь до костюмів для «нових».`,L:[
  {n:`Ательє «Модна штучка»`,c:500,inc:[16,30],h:1,y:1993},
  {n:`Будинок моди`,c:5000,inc:[140,230],h:3,y:1996}]},
 pastry:{d:`Пиріжки, торти, «Наполеон» на замовлення.`,L:[
  {n:`Кулінарія «Пиріжкова»`,c:700,inc:[22,40],h:1,y:1993,food:1},
  {n:`Кондитерська «Наполеон»`,c:4500,inc:[130,210],h:2,y:1996,food:2}]},
 dance:{d:`Танці для дітей і дорослих — радість без рекету.`,L:[
  {n:`Студія танців`,c:600,inc:[18,34],h:1,y:1994},
  {n:`Школа танців «Грація»`,c:3500,inc:[110,180],h:2,y:1996}]},
 wedding:{d:`Сукні, ресторани, фото — люди одружуються навіть у кризу.`,L:[
  {n:`Весільний салон «Лебідь»`,c:1400,inc:[45,85],h:2,y:1995},
  {n:`Весільна агенція «під ключ»`,c:6000,inc:[170,280],h:3,y:1997}]},
 kinder:{d:`Приватна освіта: діти доглянуті, ваші — теж. Освіта дітей +1 щотижня.`,L:[
  {n:`Приватний садочок`,c:1600,inc:[50,90],h:1,y:1995,edu:1},
  {n:`Приватна школа`,c:9000,inc:[240,360],h:2,y:1997,edu:1}]}
};
G.ITEMS={
 door:{cat:'Житло',L:[
  {n:`Залізні двері`,c:120,y:1993,fx:{prot:1},hf:'door',d:`Квартирні злодії йдуть до сусідів.`},
  {n:`Сигналізація з пультом`,c:600,y:1995,fx:{prot:1,heat:-1},d:`Увага рекету −1 щотижня.`}]},
 flat:{cat:'Житло',L:[
  {n:`Косметичний ремонт`,c:250,y:1993,fx:{mood:1},d:`Шпалери, лінолеум, побілка. Настрій +1/тиж.`},
  {n:`Євроремонт`,c:2500,y:1996,fx:{mood:2},once:{repB:10},hf:'euro',d:`Настрій +2/тиж, ділова репутація +10.`},
  {n:`Трикімнатна в центрі`,c:12000,y:1996,fx:{mood:3},hf:'flat',d:`Своя кімната кожному. Настрій +3/тиж.`},
  {n:`Котедж за містом`,c:40000,y:1997,fx:{mood:4,hp:1},once:{repB:15},d:`Камін, сосни, гараж на дві машини. Настрій +4, здоров'я +1/тиж.`}]},
 heat:{cat:'Житло',L:[
  {n:`Масляний обігрівач`,c:60,y:1993,fx:{cold:.5},d:`Без палива холод б'є вдвічі слабше.`},
  {n:`Газовий котел`,c:350,y:1994,fx:{fuel:1},hf:'boiler',d:`Взимку палива треба на 1 менше.`}]},
 phone:{cat:'Зв\'язок',L:[
  {n:`Домашній телефон`,c:200,y:1993,fx:{orders:.12},once:{ties:2},hf:'phone',d:`Зв'язки +2, замовлення частіше.`},
  {n:`Пейджер`,c:80,y:1995,fx:{orders:.05},once:{ties:1},d:`«Абонент 1257, передзвоніть». Замовлення частіше.`},
  {n:`Мобільний телефон`,c:700,y:1997,fx:{en:1,orders:.08},once:{repB:5},d:`+1 сила щотижня: питання вирішуються з машини.`}]},
 tv:{cat:'Побут',L:[
  {n:`Кольоровий «Електрон»`,c:150,y:1993,fx:{mood:1},d:`Настрій +1/тиж.`},
  {n:`Японський телевізор`,c:400,y:1994,fx:{mood:1},hf:'tv',d:`Ще +1 настрою щотижня.`},
  {n:`Відеомагнітофон і касети`,c:250,y:1994,fx:{mood:1},d:`Бойовики по вихідних. Ще +1.`},
  {n:`Домашній кінотеатр`,c:1500,y:1997,fx:{mood:1},once:{repB:3},d:`Сусіди приходять «на кіно». Ще +1.`}]},
 kitchen:{cat:'Побут',L:[
  {n:`Холодильник-морозилка`,c:300,y:1993,fx:{foodDisc:.1},d:`Купуєте їжу оптом — на 10% дешевше.`},
  {n:`Пральна машина-автомат`,c:350,y:1994,fx:{en:1},d:`Звільняє вечір: +1 сила щотижня.`},
  {n:`Мікрохвильовка`,c:200,y:1996,fx:{mood:1,foodDisc:.05},d:`Настрій +1, їжа ще на 5% дешевша.`},
  {n:`Посудомийна машина`,c:600,y:1997,fx:{en:1},d:`Ще +1 сила щотижня.`}]},
 sat:{cat:'Побут',L:[
  {n:`Супутникова антена`,c:300,y:1995,fx:{mood:1,edu:1},hf:'sat',d:`MTV і Discovery: настрій +1, освіта дітей +1/тиж.`},
  {n:`Кабельне ТБ`,c:200,y:1997,fx:{mood:1},d:`Ще +1 настрою.`}]},
 toys:{cat:'Діти',L:[
  {n:`Велосипед «Десна»`,c:40,y:1993,fx:{mood:1},d:`Сашко ганяє двором. Настрій +1/тиж.`},
  {n:`Ігрова приставка`,c:70,y:1993,fx:{mood:1},d:`«Танчики» до ночі. Ще +1.`},
  {n:`Плеєр з навушниками`,c:50,y:1994,fx:{mood:1},d:`Оля слухає касети. Ще +1.`},
  {n:`Ролики й скейт`,c:90,y:1996,fx:{mood:1,hp:1},d:`Настрій +1, здоров'я +1/тиж.`}]},
 study:{cat:'Діти',L:[
  {n:`Дитяча енциклопедія`,c:50,y:1993,fx:{edu:1},d:`Освіта дітей +1/тиж.`},
  {n:`Курси англійської`,c:300,y:1994,fx:{edu:1},d:`Ще +1 освіти щотижня.`},
  {n:`Комп'ютер Pentium`,c:1100,y:1996,fx:{edu:2},hf:'pc',d:`Освіта +2/тиж. Сашко на сьомому небі.`},
  {n:`Модем та інтернет`,c:500,y:1997,fx:{edu:1},d:`Діти листуються з усім світом. Ще +1.`}]},
 sport:{cat:'Діти',L:[
  {n:`Секція плавання`,c:120,y:1993,fx:{hp:1},d:`Здоров'я сім'ї +1/тиж.`},
  {n:`Домашній тренажер`,c:250,y:1995,fx:{hp:1},d:`Ще +1 здоров'я щотижня.`}]},
 style:{cat:'Статус',L:[
  {n:`Шкірянка й «адідаски»`,c:90,y:1993,once:{repC:3,ties:1},d:`На районі вас помічають. Зв'язки +1.`},
  {n:`Малиновий піджак`,c:300,y:1994,once:{repB:5,ties:2},d:`Ділова репутація +5, зв'язки +2.`},
  {n:`Золотий ланцюг`,c:600,y:1994,once:{repC:5,ties:2},d:`Кримінальна повага +5, зв'язки +2.`},
  {n:`Італійський костюм`,c:1500,y:1996,once:{repB:10,ties:3},d:`Двері чиновників відчиняються. Репутація +10.`}]},
 pcar:{cat:'Статус',L:[
  {n:`Старий «Москвич»`,c:350,y:1993,fx:{mood:1},d:`Возити сім'ю на дачу й на море. Настрій +1/тиж.`},
  {n:`Вживана «Ауді-80»`,c:2500,y:1995,fx:{en:1},once:{repB:5},d:`Швидше по справах: +1 сила щотижня.`},
  {n:`«Мерседес» з охоронцем`,c:30000,y:1997,fx:{heat:-2},once:{repB:20,ties:5},d:`Увага рекету −2/тиж. Зв'язки +5.`}]},
 gift:{cat:'Статус',L:[
  {n:`Дублянка для половинки`,c:400,y:1994,fx:{mood:1},d:`Настрій +1/тиж.`},
  {n:`Золоті прикраси`,c:800,y:1995,fx:{mood:1},d:`Ще +1.`},
  {n:`Норкова шуба`,c:3000,y:1996,fx:{mood:2},once:{repB:3},d:`Ще +2 настрою щотижня.`}]},
 health:{cat:'Здоров\'я',L:[
  {n:`Імпортна аптечка`,c:40,y:1993,fx:{hp:1},d:`Здоров'я +1/тиж.`},
  {n:`Знайомий лікар`,c:400,y:1994,fx:{hp:1},once:{ties:1},d:`Ще +1 здоров'я, зв'язки +1.`},
  {n:`Платна клініка`,c:1500,y:1996,fx:{hp:2},d:`Ще +2 здоров'я щотижня.`}]},
 dog:{cat:'Здоров\'я',L:[
  {n:`Вівчарка Рекс`,c:60,y:1993,fx:{prot:1,mood:1},d:`Захищає квартиру, діти обожнюють. Настрій +1.`}]},
 dacha:{cat:'Дача',L:[
  {n:`Погріб і сарай`,c:150,y:1993,fx:{harvest:.25},d:`Врожай картоплі +25%.`},
  {n:`Насос і полив`,c:300,y:1994,fx:{harvest:.25},d:`Ще +25% врожаю.`},
  {n:`Будиночок на дачі`,c:900,y:1995,fx:{mood:1,harvest:.1},d:`Літо за містом. Настрій +1/тиж.`},
  {n:`Лазня`,c:1200,y:1996,fx:{hp:1,mood:1},d:`Здоров'я +1, настрій +1/тиж.`}]}
};
G.PYR={
 kolos:{n:`Траст «Золотий Колос»`,r:.16},
 slava:{n:`«Слава-Капітал»`,r:.085}
};
G.CLIENTS=[
 {n:`Кум Степан`,ties:1,m:[1.4,1.7]},
 {n:`Ресторан «Мрія»`,repB:4,m:[1.5,1.8]},
 {n:`Бригадир Валера`,repC:5,heat:6,m:[1.8,2.3],valera:1},
 {n:`Директор школи`,repH:4,m:[1.3,1.5]},
 {n:`Перекупник з Москви`,repB:2,m:[1.6,2.0]},
 {n:`Весільна агенція «Лебідь»`,repB:2,m:[1.5,1.8]},
 {n:`Санаторій «Карпати»`,repB:3,m:[1.45,1.75]}
];

/* ---------- СТАН ---------- */
let S=null;
G.get=()=>S;G.set=s=>{S=s};
G.rng=()=>{if(S&&S.seeded){let t=S.rngState=(S.rngState+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}return Math.random()};
G.fresh=(ch,dif,mode,seed,look,story,kids)=>{
 const c=G.CHARS[ch],st=c.st;
 const s={v:4,ch,dif,w:1,cash:st.cash,usd:st.usd+(dif===0?30:0),food:st.food+(dif===0?6:0),fuel:st.fuel,hp:st.hp,mood:st.mood,heat:st.heat,ties:st.ties,
  repB:st.repB,repC:st.repC,repH:st.repH,edu:40,en:3,rate:650,lastRate:650,
  inv:{},px:{},biz:{},items:{},home:{},flags:{},q:[],orders:[],used:{},log:[],hist:[],
  st:{socks:0,trips:0,orders:0,maxHarvest:0,sold:0,kids:0,family:0,bizUp:0,items:0,dacha:0,goals:0,net:0},
  salary:0,bazaar:false,abroad:null,wholesale:false,manage:false,closed:{},exW:-9,
  pyr:{},bank:0,ovdp:0,loan:0,certs:0,shares:0,roof:null,auto:true,garden:{y:1993,planted:false,care:0,done:false},
  goals:[],netW:{},mod:null,seen:{},recent:[],rank:0,helper:false,coffeeW:0,bonusEn:0,hints:true,
  modal:null,over:null,lastEv:null,newAch:[],newMsg:[],yearSum:null,news:''};
 for(const k in G.GOODS){s.inv[k]=0;s.px[k]=G.GOODS[k].p}
 s.mode=mode||'full';s.endW=s.mode==='full'?LAST:52;if(seed){s.seeded=1;s.rngState=seed|0;s.seed=seed}s.stk={};s.rel={sp:60,ol:60,sa:60,gr:70,fr:50};s.decor={wall:0,cur:0,rug:1,fl:0};s.city='home';
 S=s;if(look!=null){s.look=look;G.LOOKS[look].f(s)}if(story||kids)s.story=1;if(kids)s.kids=1;indexSalary();G.newGoals();S.en=G.maxEn();
 return s;
};
const job=()=>{const c=G.CHARS[S.ch];if(S.career==='civil')return JOBS.civil;if(S.career==='biz')return null;if(!c.job)return null;if(c.job==='plant'&&S.flags.plantClosed)return JOBS.dole;return JOBS[c.job]};
G.job=job;
function indexSalary(){const J=job();if(J)S.salary=Math.round(J.t[yi(S.w)]*4*S.rate*(isGrn()?100:1))/(isGrn()?100:1)}

/* ---------- ЗВ'ЯЗКИ, РЕПУТАЦІЯ, БОНУСИ ---------- */
G.TIERS=[[0,`Ніхто`],[5,`Свій на районі`],[10,`Людина з контактами`],[20,`Впливовий`],[35,`Вирішує питання`],[60,`Сірий кардинал`]];
G.tier=t=>{let i=0;G.TIERS.forEach((x,j)=>{if(t>=x[0])i=j});return i};
G.B=()=>{const t=S.ties,rb=S.repB,rc=S.repC;
 return {
  inc:1+Math.min(.15,t*.0025)+Math.min(.15,rb*.0015)+(S.edu>=60?.05:0),
  disc:Math.min(.2,t*.0035),
  customs:Math.min(.9,t*.03),
  racket:(1-Math.min(.6,t*.01))*(1-Math.min(.4,rc*.006)),
  spread:Math.max(.012,.04-t*.0005-(S.mod&&S.mod.id==='fx'?.025:0)),
  orderRew:1+Math.min(.5,t*.008+rb*.003),
  orderCh:Math.min(.3,t*.005),
  loanRate:Math.max(.01,.025-rb*.0001-t*.0001-(S.ch==='nat'?.005:0)),
  pay:Math.min(.25,t*.006)+(S.mod&&S.mod.id==='jobs'?.25:0),
  tax:Math.max(.3,1-t*.012)
 }};
G.bonusList=()=>{const b=G.B(),p=x=>Math.round(x*100)+'%',L=[];
 L.push([`Зв'язки ${S.ties} · «${G.TIERS[G.tier(S.ties)][1]}»`,`дохід справ +${p(Math.min(.15,S.ties*.0025))}, справи дешевші на ${p(b.disc)}, митниця пропускає ${p(b.customs)}, міняла бере ${(b.spread*100).toFixed(1)}%, рекет рідше на ${p(1-Math.max(.4,1-S.ties*.01))}, зарплату платять частіше на ${p(Math.min(.25,S.ties*.006))}`]);
 L.push([`Ділова репутація ${S.repB}`,`дохід справ +${p(Math.min(.15,S.repB*.0015))}, замовлення дорожчі, дешевший кредит`]);
 L.push([`Кримінальна ${S.repC}`,`рекет рідше на ${p(Math.min(.4,S.repC*.006))}${S.repC>=45?', але міліція вже придивляється':''}`]);
 L.push([`Порядність ${S.repH}`,`${S.repH>=50?`клієнти довіряють: дохід справ +${Math.round(G.honestB()*100)}%${(S.st.dirty||0)?' (оборудки зменшують довіру)':''}`:`від 50 — до +20% доходу справ`}; ${S.repH>=60?`настрій сім'ї +1 щотижня`:`від 60 — настрій сім'ї +1 щотижня`}${(S.st.dirty||0)?`. Темних оборудок: ${S.st.dirty} — вони можуть спливти`:''}`]);
 L.push([`Освіта дітей ${S.edu}`,S.edu>=60?`діти допомагають у справах: дохід +5%`:`від 60 — дохід справ +5%; від неї залежить вступ Олі й доля Сашка`]);
 L.push([`Настрій ${S.mood}`,S.mood>=80?`сім'я підтримує: +1 сила щотижня`:S.mood<30?`сварки вдома: −1 сила`:`від 80 — +1 сила щотижня, нижче 30 — −1`]);
 L.push([`Здоров'я ${S.hp}`,S.hp<40?`слабкість: −1 сила`:`нижче 40 — −1 сила щотижня`]);
 return L};

G.risks=()=>{const L=[];const exposed=G.nBiz()>0||S.flags.watcher;
 L.push([`Рекет`,!exposed?`не загрожує, поки у вас немає справ`:S.roof?`не приходить — у вас «криша»`:`шанс на початку тижня ≈ ${Math.round(G.racketChance()*100)}% (зараз увага ${S.heat})`]);
 L.push([`«Наїзд» на 100 уваги`,S.roof?`не загрожує — «криша» захищає`:exposed||S.heat>=60?`якщо увага досягне 100 — заберуть половину доларів`:`далеко`]);
 L.push([`Обшук і суд`,S.repC<45?`неможливий, поки кримінальна репутація нижче 45 (зараз ${S.repC})`:S.heat<90?`можливий, якщо увага досягне 90 (зараз ${S.heat}). Знизьте увагу або кримінальну репутацію`:`<b class="bad">реальна загроза: кримінал ${S.repC}, увага ${S.heat}</b>`]);
 return L};

/* ---------- РЕЧІ ДЛЯ ДОМУ ---------- */
G.itemFx=()=>{const f={mood:0,edu:0,hp:0,en:0,foodDisc:0,fuel:0,cold:0,orders:0,harvest:0,prot:0,heat:0};
 for(const k in S.items){const lv=S.items[k]||0;for(let i=0;i<lv;i++){const x=G.ITEMS[k].L[i].fx;if(x)for(const e in x)f[e]+=x[e]}}return f};
G.itemNext=k=>{const lv=S.items[k]||0,L=G.ITEMS[k].L[lv];if(!L)return null;return {L,lv,why:L.y>yearOf(S.w)?`з ${L.y} року`:null}};
G.itemValue=()=>{let v=0;for(const k in S.items)for(let i=0;i<(S.items[k]||0);i++)v+=G.ITEMS[k].L[i].c;return v};
G.itemLevels=()=>Object.values(S.items).reduce((a,b)=>a+b,0);
function applyItem(k,lv){const L=G.ITEMS[k].L[lv];if(L.hf)S.home[L.hf]=true;const o=L.once;if(o)for(const e in o)S[e]+=o[e];S.items[k]=lv+1}
G.buyItem=k=>{const nx=G.itemNext(k);if(!nx)return `Максимум`;if(nx.why)return `Доступно ${nx.why}`;if(!payAny(nx.L.c))return `Потрібно ${G.usd(nx.L.c)}`;
 applyItem(k,nx.lv);S.mood+=4;S.st.items++;G.log(`Купили: ${nx.L.n}`);if(k==='flat'&&nx.lv>=2)G.grant('flat');if(k==='flat'&&nx.lv===3)G.grant('cottage');if(G.itemLevels()>=15)G.grant('items15');norm();return {t:`${nx.L.n} — ваше!`}};
G.giveItem=(k,lv)=>{while((S.items[k]||0)<lv)applyItem(k,S.items[k]||0)};

/* ---------- СИЛИ ---------- */
G.RANKS=[[0,`Злидар`],[150,`Виживальник`],[500,`Човник`],[1500,`Ларьочник`],[5000,`Комерсант`],[15000,`Бізнесмен`],[45000,`Новий українець`],[120000,`Магнат`],[500000,`Олігарх`]];
G.rankOf=v=>{let i=0;G.RANKS.forEach((r,j)=>{if(v>=r[0])i=j});return i};
G.rankEn=()=>(S.rank>=3?1:0)+(S.rank>=5?1:0)+(S.rank>=7?1:0);
G.maxEn=()=>{let e=3+G.itemFx().en+(S.helper?1:0)+G.rankEn()+(S.flags.extraEn||0)+(S.flags.turbo?1:0)+(S.career==='biz'?1:0)-(S.flags.baby&&S.w-S.flags.baby<26?1:0);if(S.mood>=80)e++;if(S.mood<30)e--;if(S.hp<40)e--;return clamp(e,2,7)};
G.helperCost=()=>[5,6,8,10,12,14][yi(S.w)];
G.coffeeCost=()=>Math.round([1.5,2,2.5,3,3,3.5][yi(S.w)]*10)/10;
G.coffee=()=>{if(S.coffeeW===S.w)return `Друга кава не допоможе — серце не залізне`;if(!payAny(G.coffeeCost()))return `Не вистачає грошей`;S.coffeeW=S.w;S.en++;S.hp-=1;return {t:`Кава «Пеле» з цикорієм. +1 сила цього тижня.`}};
G.setHelper=on=>{if(on&&!canAny(G.helperCost()))return `Не вистачає на першу зарплату`;S.helper=!!on;if(on){S.en++;G.grant('helper')}return {t:on?`Найняли помічника Василя. +1 сила щотижня за ${G.usd(G.helperCost())}.`:`Василь пішов. Без образ.`}};

/* ---------- СТОСУНКИ ---------- */
G.relName=k=>({sp:CH().spouse,ol:`Оля`,sa:`Сашко`,gr:`Бабуся Ганна`,fr:CH().g==='f'?`Подруга Тетяна`:`Друг Ігор`})[k];
const TALK={
 sp:[`Сиділи на кухні до ночі й згадували, як познайомились на танцях у ДК.`,`Разом ліпили вареники й сміялися з сусіда Жори.`,`Поговорили чесно: про гроші, страхи й мрії. Стало легше обом.`,`Прогулялися парком, як у молодості. Без розмов про курс.`],
 ol:[`Оля показала вірші, які пише потайки. Ви не знали, що вона так тонко відчуває.`,`Ходили з Олею по магазинах — дивились, не купували. Сміялись цілий день.`,`Оля розповіла про хлопця з паралельного класу. Ви вперше просто слухали.`,`Разом готувались до контрольної. Оля сказала: «Дякую, що ти поруч».`],
 sa:[`Сашко вчив вас грати в «Денді». Ви програли «Танчики» з рахунком 0:7.`,`Ганяли м'яча за гаражами. Сашко гордий, що його бачили з вами.`,`Майстрували разом шпаківню. Тепер вона висить на балконі.`,`Сашко розповів, хто кривдить його в школі. Ви вирішили це разом.`],
 gr:[`Бабуся Ганна розповідала про голод 1947-го й як вони вижили. Ваші проблеми здались меншими.`,`Пили чай з бабусиним вишневим варенням. Вона дала пораду, яка справді спрацювала.`,`Бабуся навчила Олю пекти пиріжки. Ви дивились і мовчали від тепла.`,`Відвезли бабусю на цвинтар до діда. Вона довго тримала вас за руку.`],
 fr:[`Зустрілися на каві й проговорили три години — як у студентські роки.`,`Допомогли одне одному з переїздом шафи. І з порадою щодо справ.`,`Дружня розмова — і раптом ідея, як заробити.`,`Сходили в кіно на новий фільм. Просто відпочили.`]
};
G.talk=k=>{if(S.en<1)return `Немає сил`;if(S.talkW&&S.talkW[k]===S.w)return `Уже говорили цього тижня`;S.talkW=S.talkW||{};S.talkW[k]=S.w;S.en--;S.rel[k]+=12;S.mood+=3;S.st.family++;
 if(k==='sa'||k==='ol')S.edu+=2;if(k==='gr'&&R()<.3)S.food+=2;if(k==='fr'&&R()<.25)S.ties++;
 const t=`${G.relName(k)}: ${pick(TALK[k])}`;G.log(t);norm();return {t}};
G.relFx=k=>({sp:S.rel.sp>=70?`підтримує вас: дохід справ +5%`:S.rel.sp<25?`відчуження — може бути криза`:`від 70 — дохід справ +5%`,
 ol:S.rel.ol>=70?`довіряє вам: освіта +1 щотижня, вступ легший`:`від 70 — освіта +1 щотижня`,
 sa:S.rel.sa<35?`віддаляється — ризик поганої компанії`:S.rel.sa>=70?`слухає вас: освіта +1 щотижня`:`нижче 35 — ризик поганої компанії`,
 gr:S.rel.gr>=70?`пече пиріжки: їжа +1 щотижня`:`від 70 — їжа +1 щотижня`,
 fr:S.rel.fr>=60?`дасть позику без відсотків (вкладка «Гроші»)`:`від 60 — позика без відсотків`})[k];
G.floanOp=op=>{if(op==='take'){if(S.rel.fr<60)return `Ще не настільки близькі`;if(S.floan>0)return `Спершу поверніть попередню`;const u=Math.round(150+S.ties*8);S.floan=u;S.floanW=S.w;S.usd+=u;return {t:`${G.relName('fr')} позичає ${G.usd(u)} без відсотків. Поверніть протягом півроку.`}}
 if(!S.floan)return;if(S.usd<S.floan)return `Потрібно ${G.usd(S.floan)}`;S.usd-=S.floan;S.floan=0;S.rel.fr+=8;return {t:`Борг повернено. Дружба міцніша.`}};
/* ---------- ДЕКОР І МІСТО ---------- */
G.DECOR={wall:[`Бежеві шпалери`,`Зелені в смужку`,`Блакитні з квітами`,`Бордові «під ремонт»`],cur:[`Тюль`,`Червоні штори`,`Сині штори`,`Жовті штори`],rug:[`Без килима`,`Килим на стіні`],fl:[`Без квітів`,`Герань на підвіконні`,`Фікус і фіалки`]};
G.setDecor=(k,v)=>{S.decor[k]=v;if(S.decorW!==S.w){S.decorW=S.w;S.mood+=2;norm();return {t:`Затишніше! Настрій +2.`}}return {t:`Готово.`}};
G.CITIES={home:{n:`Рідне місто`,inc:1,food:1,rent:0,heat:0,orders:0},kyiv:{n:`Київ`,inc:1.2,food:1.25,rent:1,heat:0,orders:.1},odesa:{n:`Одеса`,inc:1.08,food:1.05,rent:0,heat:2,orders:.05}};
G.cityR=()=>G.CITIES[S.city||'home'];
G.rentCost=()=>G.cityR().rent?[6,8,10,14,18,20][yi(S.w)]:0;

/* ---------- ГРОШІ ---------- */
const isGrn=()=>S.w>=REFORM;
G.isGrn=isGrn;
G.cur=()=>isGrn()?'грн':'крб';
const loc=u=>isGrn()?Math.round(u*S.rate*100)/100:Math.round(u*S.rate);
G.loc=loc;
G.fmtL=x=>isGrn()&&x<1000?(Math.round(x*100)/100).toLocaleString('uk-UA',{minimumFractionDigits:2,maximumFractionDigits:2}):fmt(x);
G.money=x=>G.fmtL(x)+' '+G.cur();
G.usd=x=>'$'+(x<100?(Math.round(x*10)/10).toLocaleString('uk-UA'):fmt(x));
const cmpN=x=>{const a=Math.abs(x),f=(v,d)=>v.toFixed(d).replace('.',',');if(a<1e5)return null;if(a<1e6)return f(x/1e3,a<1e5?1:0)+' тис';if(a<1e9)return f(x/1e6,a<1e7?2:1)+' млн';if(a<1e12)return f(x/1e9,a<1e10?2:1)+' млрд';return f(x/1e12,1)+' трлн'};
G.cmp=x=>cmpN(x)||G.fmtL(x);
G.moneyC=x=>G.cmp(x)+' '+G.cur();
G.usdC=x=>cmpN(x)?'$'+cmpN(x):G.usd(x);
const payL=u=>{const k=loc(u);if(S.cash<k)return false;S.cash-=k;return true};
const canAny=u=>S.cash>=loc(u)||S.usd>=u;
const payAny=u=>{if(payL(u))return true;if(S.usd>=u){S.usd-=u;return true}return false};
G.payL=payL;G.canAny=canAny;G.payAny=payAny;
const crisisMul=()=>S.flags.crisis?.8:1;
const modId=()=>S.mod&&S.mod.id;
G.foodUSD=()=>[.8,1,1.25,1.5,1.7,1.8][yi(S.w)]*(S.dif===2?1.3:1)*crisisMul()*(1-Math.min(.3,G.itemFx().foodDisc))*G.cityR().food*(modId()==='deficit'?1.4:modId()==='harvest'?.75:1);
G.fuelUSD=()=>[.8,1,1.25,1.5,1.7,1.8][yi(S.w)]*(S.dif===2?1.3:1)*1.6*(season(S.w)==='winter'?1.3:1);
G.demand=k=>{const d=G.GOODS[k].dem;let m=d&&d[yearOf(S.w)]||1;if(S.mod&&S.mod.g===k)m*=S.mod.m;return m};
G.buyP=k=>S.px[k]*G.demand(k)*1.12*(S.wholesale?.75:1)*(modId()==='cheap'?.8:1);
G.sellP=k=>S.px[k]*G.demand(k)*.88*(modId()==='fair'?1.15:1);
G.sellQuote=(k,q)=>{let p=S.px[k],t=0;for(let i=0;i<q;i++){t+=p*G.demand(k)*.88*(modId()==='fair'?1.15:1);p*=.985}return t};
G.buyQuote=(k,q)=>G.buyP(k)*q;
G.maxBuy=k=>S.abroad?Math.floor(S.usd/G.GOODS[k].ap):Math.floor(S.cash/Math.max(1e-9,loc(G.buyP(k))));
G.exQuote=(dir,u)=>{const sp=G.B().spread;return dir>0?(isGrn()?Math.round(u*S.rate*(1+sp)*100)/100:Math.round(u*S.rate*(1+sp))):(isGrn()?Math.round(u*S.rate*(1-sp)*100)/100:Math.round(u*S.rate*(1-sp)))};
G.tripCost=k=>Math.round(G.TRIPS[k].c*(1+.06*yi(S.w))*(S.biz.travel?.7:1)*(S.ch==='gal'?.7:1)*(S.city==='odesa'&&k==='tr'?.6:1));
G.certPrice=()=>({1995:8,1996:12,1997:6})[yearOf(S.w)]||5;
G.bizValue=()=>{let v=0;for(const k in S.biz){const lv=S.biz[k];for(let i=0;i<lv;i++)v+=G.BIZ[k].L[i].c}return v};
G.homeValue=()=>G.itemValue();
G.nBiz=()=>Object.values(S.biz).filter(x=>x>0).length;
G.worth=()=>{let v=S.usd+S.cash/S.rate+S.bank+S.ovdp/S.rate-S.loan;
 for(const k in S.pyr)v+=(S.pyr[k].amt||0)/S.rate;
 for(const k in G.GOODS)v+=S.inv[k]*S.px[k]*G.demand(k)*.85;
 v+=G.bizValue()*.55+G.itemValue()*.4+(S.certs+S.shares)*G.certPrice();
 if(S.flags.director)v+=20000;
 return v};
G.estIncome=()=>{let t=0;for(const k in S.biz){const lv=S.biz[k];if(!lv)continue;const L=G.BIZ[k].L[lv-1];t+=(L.inc[0]+L.inc[1])/2}
 t*=G.eff();if(S.flags.director)t+=600;if(S.flags.jv)t+=85;if(S.flags.watcher)t+=47;return Math.round(t*G.B().inc)};
G.eff=()=>1/(1+.1*Math.max(0,G.nBiz()-2));
G.racketFee=()=>Math.max(10,Math.round(G.estIncome()*.35));
G.roofFee=()=>Math.max(S.roof==='police'?4:5,Math.round(G.estIncome()*(S.roof==='police'?.1:.15)*(S.roof==='band'?1-Math.min(.5,S.repC*.006):1)));
G.loanMax=()=>Math.max(0,Math.round(100+G.bizValue()*.5+G.itemValue()*.3+S.repB*20-S.loan));

function norm(){
 if(S.rel)for(const k in S.rel)S.rel[k]=clamp(Math.round(S.rel[k]),0,100);
 for(const k of['hp','mood','heat','repB','repC','repH','edu','ties'])S[k]=clamp(Math.round(S[k]),0,100);
 for(const k of['food','fuel','certs','shares'])S[k]=Math.max(0,Math.round(S[k]));
 S.cash=Math.max(0,isGrn()?Math.round(S.cash*100)/100:Math.round(S.cash));
 S.usd=Math.max(0,Math.round(S.usd*100)/100);
 for(const k in S.inv)S.inv[k]=Math.max(0,Math.round(S.inv[k]));
}
G.norm=()=>norm();
G.log=t=>{S.log.unshift({w:S.w,t});if(S.log.length>150)S.log.length=150};
G.grant=id=>{S.newAch.push(id)};
G.sched=(id,dw)=>{S.q.push({w:S.w+dw,id})};

/* ---------- ДІЇ ---------- */
const CH=()=>G.CHARS[S.ch];
const garden=()=>{const y=yearOf(S.w);if(S.garden.y!==y)S.garden={y,planted:false,care:0,done:false};return S.garden};
G.garden=garden;
G.ACTS=[
 {id:'job',c:1,n:()=>job()?job().n:'',vis:()=>!!job(),
  d:()=>{const J=job();return J===JOBS.kolhosp?`Платять зерном і салом, рідше — грошима (${G.money(S.salary)}/міс).`:`Оклад ${G.money(S.salary)}/міс (≈${G.usd(S.salary/S.rate)}). Платять, коли захочуть.`},
  fx:()=>{const J=job(),r=R();
   if(J.food&&r<J.food){const f=rint(3,5);S.food+=f;return `Колгосп розрахувався натурою: їжа +${f}.`}
   if(r<J.pc+G.B().pay){const k=Math.round(S.salary/4*(isGrn()?100:1))/(isGrn()?100:1);S.cash+=k;if(S.ch==='tch')S.edu+=1;return `Каса відкрилась! ${G.money(k)} на руки. Витратьте, поки не знецінились.`}
   if(r<J.pc+G.B().pay+J.pb){const bl=J.barter.filter(k=>!(S.kids&&G.KIDS_NO_GOODS.includes(k)));const g=pick(bl.length?bl:['socks','sugar']);const q=g==='socks'?rint(15,30):g==='sugar'||g==='vodka'?1:rint(1,3);S.inv[g]+=q;return `Зарплату видали бартером: ${G.GOODS[g].n} × ${q}. Тепер це ваша проблема.`}
   S.mood-=3;return pick([`Каса закрита. Директор «на нараді в Києві».`,`Зарплату затримують. Знову. Пограли в доміно з колегами.`,`Бухгалтерка розвела руками: «Грошей нема, чекайте».`])}},
 {id:'bazaar',c:1,n:()=>`Стати на базарі`,
  d:()=>S.bazaar?`Ви вже на базарі — торгуйте у вкладці «Базар».`:`Відкриває купівлю й продаж товару на цей тиждень.`,
  ok:()=>S.bazaar?`Вже на базарі`:S.abroad?`Ви за кордоном`:null,
  fx:()=>{S.bazaar=true;G.tab='market';return `Розклали газетку на ящику. Базар відкритий.`}},
 {id:'wholesale',c:1,n:()=>`Оптова база`,vis:()=>S.ch==='cop',
  d:()=>`Знайомий завскладом: товар на базарі на 25% дешевше цього тижня. Базар теж відкривається.`,
  ok:()=>S.wholesale?`Вже домовились`:S.abroad?`Ви за кордоном`:null,
  fx:()=>{S.wholesale=true;S.bazaar=true;S.repB+=1;G.tab='market';return `Завскладом відчинив «чорний вхід». Закупівля дешевша на 25%.`}},
 {id:'dacha',c:1,n:()=>`Дача`,
  d:()=>{const g=garden(),x=wyOf(S.w);
   if(x>=14&&x<=21&&!g.planted)return `Посадити картоплю. Насіння ≈ ${G.usd(4)}. Восени — врожай.`;
   if(g.planted&&!g.done&&x>=22&&x<=32)return `Полоти й поливати (догляд ${g.care}/4). Більше догляду — більше картоплі.`;
   if(g.planted&&!g.done&&x>=33&&x<=43)return `Копати картоплю! Найважливіший день року.`;
   return season(S.w)==='winter'||season(S.w)==='autumn'?`Назбирати хмизу в лісосмузі: паливо +2.`:`Щавель, гриби, яблука з покинутого саду: їжа +2.`},
  ok:()=>{const g=garden(),x=wyOf(S.w);return x>=14&&x<=21&&!g.planted&&!canAny(4)?`Немає грошей на насіння`:null},
  fx:()=>{S.st.dacha++;const g=garden(),x=wyOf(S.w),m=(S.ch==='frm'?1.6:1)*(1+G.itemFx().harvest);
   if(x>=14&&x<=21&&!g.planted){payAny(4);g.planted=true;return `Посадили 6 соток картоплі. Спина болить, але це інвестиція.`}
   if(g.planted&&!g.done&&x>=22&&x<=32){g.care=Math.min(4,g.care+1);S.hp+=2;return `Пропололи. Колорадський жук переможений (поки що). Догляд ${g.care}/4.`}
   if(!S.flags.treasure&&R()<.015){S.flags.treasure=1;const u=rint(300,1500);S.usd+=u;G.grant('treasure');return `Лопата дзенькнула об щось металеве. Глечик із царськими червінцями! Нумізмат з Ужгорода дав ${G.usd(u)}. Про скарб — нікому.`}
   if(g.planted&&!g.done&&x>=33&&x<=43){const q=Math.round((14+g.care*7+rint(0,6))*m);S.food+=q;g.done=true;S.mood+=8;S.st.maxHarvest=Math.max(S.st.maxHarvest,q);return `Накопали ${q} пайків картоплі! Погріб повний — зима не страшна.`}
   if(season(S.w)==='winter'||season(S.w)==='autumn'){S.fuel+=Math.round(2*m);return `Принесли ${Math.round(2*m)} мішки хмизу.`}
   S.food+=Math.round(2*m);return `Назбирали щавлю й грибів. Їжа +${Math.round(2*m)}.`}},
 {id:'load',c:1,n:()=>yearOf(S.w)<1996?`Розвантажувати вагони`:`Підробіток на будові`,
  d:()=>`${yearOf(S.w)<1996?'Ніч на товарній станції':'Будують банк у центрі'}: ≈${G.usd(yearOf(S.w)<1996?3:6)} готівкою. Здоров'я −4.`,
  fx:()=>{const u=yearOf(S.w)<1996?2.5+R()*1.5:5+R()*3;S.cash+=loc(u);S.hp-=4;return `Відпрацювали зміну. ${G.money(loc(u))} на руки, спина — окремо.`}},
 {id:'repair',c:1,n:()=>`Ремонт техніки`,vis:()=>S.ch==='eng',
  d:()=>yearOf(S.w)<1996?`Телевізори «Електрон», магнітофони сусідів: ≈${G.usd(6)}.`:`Тепер ще й комп'ютери: ≈${G.usd(12)}.`,
  fx:()=>{const u=yearOf(S.w)<1996?4+R()*5:8+R()*8*(modId()==='tips'?1.5:1);S.cash+=loc(u);if(R()<.3)S.ties++;S.repB+=1;return `Полагодили ${pick(['«Електрон»','«Весну-212»','відик сусіда','пральку «Малютка»','монітор для бухгалтерії'])}. ${G.money(loc(u))}.`}},
 {id:'tutor',c:1,n:()=>`Репетиторство`,vis:()=>S.ch==='tch',
  d:()=>`Математика для дітей «нових» батьків: ≈${G.usd(yearOf(S.w)<1996?5:9)}. Освіта власних дітей +2.`,
  fx:()=>{const u=(yearOf(S.w)<1996?3:6)+R()*5*(modId()==='tips'?1.5:1);S.cash+=loc(u);S.edu+=2;S.repH+=1;if(R()<.35){S.ties++;return `Батько учня виявився начальником митниці. ${G.money(loc(u))} і зв'язки +1.`}return `Пояснили дроби синові бізнесмена. ${G.money(loc(u))}.`}},
 {id:'guard',c:1,n:()=>`Охорона дискотеки`,vis:()=>S.ch==='box',
  d:()=>`Стояти на дверях ДК: ≈${G.usd(11)}. Увага +3, кримінальна репутація +1.`,
  fx:()=>{const u=8+R()*6*(modId()==='tips'?1.5:1);S.cash+=loc(u);S.heat+=3;S.repC+=1;S.hp-=2;return `Ніч на дверях. Двоє «гостей» передумали заходити. ${G.money(loc(u))}.`}},
 {id:'moonshine',c:1,n:()=>`Гнати самогон`,vis:()=>S.ch==='frm'&&!S.kids,
  d:()=>`Мішок цукру (або ≈${G.usd(4)}) → 2 ящики «горілки». Увага +3.`,
  ok:()=>S.inv.sugar<1&&!canAny(4)?`Нема цукру`:null,
  fx:()=>{if(S.inv.sugar>0)S.inv.sugar--;else payAny(4);S.inv.vodka+=2;S.heat+=3;return `Апарат гуде в сараї. Два ящики первака — продайте на базарі.`}},
 {id:'taxi',c:1,n:()=>`Бомбити на машині`,vis:()=>S.biz.car>=1,
  d:()=>`Підвозити людей від вокзалу: ≈${G.usd(S.biz.car>=2?13:8)}. Увага +2.`,
  ok:()=>S.biz.car>=3?`Тепер у вас таксопарк — бомблять водії`:null,
  fx:()=>{const u=(5+R()*6)*(S.biz.car>=2?1.6:1)*(modId()==='tips'?1.5:1);S.cash+=loc(u);S.heat+=2;
   if(R()<.12){const f=loc(6);S.cash=Math.max(0,S.cash-f);return `Заробили ${G.money(loc(u))}, але ДАІшник «знайшов» порушення: −${G.money(f)}.`}
   return `Відвезли трьох челноків і одне весілля. ${G.money(loc(u))}.`}},
 {id:'manage',c:1,n:()=>`Об'їхати свої точки`,vis:()=>G.nBiz()>0,
  d:()=>`Перевірити касу, вирішити питання: дохід справ ×1,25 цього тижня, увага −4.`,
  ok:()=>S.manage?`Вже об'їхали`:null,
  fx:()=>{S.manage=true;S.heat-=4;S.repB+=1;return pick([`Продавчиня перестала «помилятися» в касі. Дохід цього тижня ×1,25.`,`Поміняли постачальника пива — дешевше на третину.`,`Навели порядок. Підлеглі бояться і поважають.`])}},
 {id:'clients',c:1,n:()=>`Обдзвонити клієнток`,vis:()=>S.ch==='gal',
  d:()=>`Постійні клієнтки беруть товар без базару на 10% дорожче: до 8 одиниць. Ділова репутація +1.`,
  ok:()=>!Object.keys(G.GOODS).some(k=>S.inv[k]>0)?`Нема товару`:null,
  fx:()=>{let left=8,tot=0;for(const k of Object.keys(G.GOODS).sort((a,b)=>S.px[b]-S.px[a])){const q=Math.min(left,S.inv[k]);if(q>0){tot+=G.sellQuote(k,q)*1.1;S.inv[k]-=q;left-=q}if(!left)break}
   S.cash+=loc(tot);S.st.sold+=tot;S.repB+=1;return `Клієнтки розібрали ${8-left} од. товару за ${G.moneyC(loc(tot))}. «Галю, а ще привезеш?»`}},
 {id:'books',c:1,n:()=>`Бухгалтерія на стороні`,vis:()=>S.ch==='nat',
  d:()=>`Звести баланс кооперативу чи ларьку: ≈${G.usd(yearOf(S.w)<1996?7:12)}. Іноді — зв'язки.`,
  fx:()=>{const u=((yearOf(S.w)<1996?5:9)+R()*5)*(modId()==='tips'?1.5:1);S.cash+=loc(u);S.repB+=1;if(R()<.3){S.ties++;return `Звели баланс директорові ринку. ${G.money(loc(u))} і зв'язки +1. Він тепер ваш боржник.`}return `Квартальний звіт для «Ромашки» здано. ${G.money(loc(u))}.`}},
 {id:'haircut',c:1,n:()=>`Стригти вдома`,vis:()=>S.ch==='les',
  d:()=>`Клієнтки приходять на кухню: ≈${G.usd(yearOf(S.w)<1996?5:9)}, а з ними — плітки про те, що скоро подорожчає.`,
  fx:()=>{const u=((yearOf(S.w)<1996?3:6)+R()*5)*(modId()==='tips'?1.5:1);S.cash+=loc(u);S.mood+=1;if(R()<.25)S.ties++;
   if(R()<.3){const g=pick(G.availGoods());S.mod={id:'hot',g,m:1.5,t:`Плітки з крісла`,d:`Клієнтка проговорилась: «${G.GOODS[g].n}» цього тижня йдуть утридорога (×1,5).`};return `Дружина митника, поки сохла хімія, розповіла: «${G.GOODS[g].n}» зараз підуть утридорога! ${G.money(loc(u))}.`}
   return pick([`Хімія, стрижка «каскад» і новини всього району. ${G.money(loc(u))}.`,`Підстригли пів під'їзду. ${G.money(loc(u))} і свіжі плітки.`])}},
 {id:'club',c:1,n:()=>`Клуб ділових жінок`,net:8,vis:()=>G.CHARS[S.ch].g==='f'&&yearOf(S.w)>=1994,
  d:()=>`Підприємниці міста: чай, ідеї, взаємодопомога. ≈${G.usd(netCost(20))}. Зв'язки +2 (до 40), ділова репутація +3, шанс на ідею чи клієнтку. Раз на тиждень.`,
  ok:()=>S.ties<8?`Відкриється з 8 зв'язків`:S.netW.club===S.w?`Раз на тиждень`:!canAny(netCost(20))?`Потрібно ${G.usd(netCost(20))}`:null,
  fx:()=>{S.netW.club=S.w;payAny(netCost(20));S.ties+=S.ties<40?2:0;S.repB+=3;S.st.net++;S.rel.fr+=4;const r=R();
   if(r<.3){S.flags.boost=(S.flags.boost||0)+3;return `Власниця мережі аптек поділилась ідеєю для вашої справи. Три тижні дохід +20%. Зв'язки +2.`}
   if(r<.55&&S.orders.length<4){newOrder(1.3);return `Учасниця клубу стала вашою клієнткою — нове вигідне замовлення! Зв'язки +2.`}
   return pick([`Обговорили податки, дітей і де брати гарний товар. Зв'язки +2.`,`Голова клубу пообіцяла познайомити вас із «потрібною людиною» в мерії. Зв'язки +2.`])}},
 {id:'kum',c:1,n:()=>G.CHARS[S.ch].g==='f'?`Посидіти з кумою`:`Посидіти з кумом`,net:1,
  d:()=>S.ties>=15?`Кум уже познайомив вас з усіма. Тепер — тільки душевні посиденьки: настрій +3.`:S.kids?`Чай з тортом ≈ ${G.usd(3)}. Зв'язки +1 (до 15).`:`Пляшка й закуска ≈ ${G.usd(3)} (або ящик горілки). Зв'язки +1 (до 15).`,
  ok:()=>S.inv.vodka<1&&!canAny(3)?`Нема з чим іти`:null,
  fx:()=>{if(!payAny(3))S.inv.vodka--;S.hp-=2;S.st.net++;if(S.ties>=15){S.mood+=3;return `Кум уже познайомив вас з усіма, кого знав. Посиділи душевно, але нових зв'язків тут не буде — шукайте вище.`}S.ties++;
   return pick([`Кум знає всіх: від митника до начальника РУВС. Зв'язки +1.`,`Кум розповів, де брати дефіцит. Зв'язки +1.`,`До ранку вирішили долю країни. І заодно ваші справи. Зв'язки +1.`])}},
 {id:'sauna',c:1,vis:()=>!S.kids,n:()=>`Сауна з «потрібними людьми»`,net:5,
  d:()=>`Директор ринку, заступник начальника митниці, віники. ≈${G.usd(netCost(15))}. Зв'язки +2 (до 30), здоров'я +2, шанс на вигідну підказку. Раз на тиждень.`,
  ok:()=>S.ties<5?`Відкриється з 5 зв'язків`:S.netW.sauna===S.w?`Раз на тиждень`:!canAny(netCost(15))?`Потрібно ${G.usd(netCost(15))}`:null,
  fx:()=>{S.netW.sauna=S.w;payAny(netCost(15));S.ties+=S.ties<30?2:0;S.hp+=2;S.repB+=1;S.st.net++;
   if(R()<.35){const g=pick(G.availGoods());S.mod={id:'hot',g,m:1.5,t:`Підказка з сауни`,d:`На ${G.GOODS[g].n.toLowerCase()} цього тижня шалений попит: ціна ×1,5.`};return `Між другим і третім заходом директор ринку шепнув: «${G.GOODS[g].n} цього тижня підуть утридорога». Зв'язки +2.`}
   return pick([`Попарились, поговорили «за життя». Тепер вас кличуть на «ти». Зв'язки +2.`,`Віник, пиво, анекдоти. Митник обіцяв «не помічати» вашу валізу. Зв'язки +2.`])}},
 {id:'resto',c:1,n:()=>`Вечеря з чиновником`,net:12,
  d:()=>`Ресторан, коньяк, «питання вирішимо». ≈${G.usd(netCost(60))}. Зв'язки +3 (до 50), увага −8, шанс на велике замовлення. Раз на тиждень.`,
  ok:()=>S.ties<12?`Відкриється з 12 зв'язків`:S.netW.resto===S.w?`Раз на тиждень`:!canAny(netCost(60))?`Потрібно ${G.usd(netCost(60))}`:null,
  fx:()=>{S.netW.resto=S.w;payAny(netCost(60));S.ties+=S.ties<50?3:1;S.heat-=8;S.repB+=2;S.st.net++;
   if(R()<.4&&S.orders.length<4){newOrder(1.4);return `Заступник мера згадав, що районній лікарні треба постачальник. Нове вигідне замовлення! Зв'язки +3.`}
   return `Чиновник довго хвалив ваш бізнес і обіцяв «прикрити від перевірок». Увага −8, зв'язки +3.`}},
 {id:'hunt',c:1,vis:()=>!S.kids,n:()=>`Полювання з генералом`,net:25,
  d:()=>`Мисливське господарство, баня, генерал міліції і прокурор області. ≈${G.usd(netCost(250))}. Зв'язки +4 (до 75), увага −20, може закрити кримінальну справу. Раз на 3 тижні.`,
  ok:()=>S.ties<25?`Відкриється з 25 зв'язків`:S.w-(S.netW.hunt||-9)<3?`Раз на 3 тижні`:!canAny(netCost(250))?`Потрібно ${G.usd(netCost(250))}`:null,
  fx:()=>{S.netW.hunt=S.w;payAny(netCost(250));S.ties+=S.ties<75?4:1;S.heat-=20;S.repB+=3;S.repC+=1;S.st.net++;
   if(S.q.some(x=>x.id==='arrest')){S.q=S.q.filter(x=>x.id!=='arrest');return `Генерал між пострілами сказав: «Твою папку я закрив». Обшуку не буде. Зв'язки +4.`}
   return `Кабана не вполювали, зате вполювали дружбу з генералом. Увага −20, зв'язки +4.`}},
 {id:'gala',c:1,n:()=>`Благодійний вечір у мера`,net:40,
  d:()=>`Смокінги, губернатор, депутати. Внесок ≈${G.usd(netCost(900))}. Зв'язки +5, порядність +4, ділова репутація +5, кримінальна −8, вигідне держзамовлення. Раз на 8 тижнів.`,
  ok:()=>S.ties<40?`Відкриється з 40 зв'язків`:S.w-(S.netW.gala||-99)<8?`Раз на 8 тижнів`:!canAny(netCost(900))?`Потрібно ${G.usd(netCost(900))}`:null,
  fx:()=>{S.netW.gala=S.w;payAny(netCost(900));S.ties+=5;S.repH+=4;S.repB+=5;S.heat-=10;S.repC-=8;S.st.net++;const big=Math.round(netCost(900)*1.3+G.estIncome()*.5);S.usd+=big;if(S.ties>=60)G.grant('network');
   return `Ваш внесок на дитячий будинок оголосили зі сцени. Мер потиснув руку, а області потрібен постачальник: держзамовлення принесло ${G.usd(big)}.`}},
 {id:'kids',c:1,n:()=>`Уроки з дітьми`,
  d:()=>`Оля й Сашко за підручниками. Освіта дітей +5, настрій +3. Без занять освіта потроху падає.`,
  fx:()=>{S.edu+=5;S.mood+=3;S.st.kids++;if(R()<.2){const st=G.giveSticker();return `Сашко після уроків похвалився новим вкладишем: «${G.STK[st][0]}»! Освіта дітей +5.`}return pick([`Розібрали з Олею англійські часи. Сашко нарешті зрозумів дроби.`,`Читали вголос «Кобзаря». Сашко заснув на другій сторінці, але слухав.`,`Вирішили задачі з фізики. Оля сказала: «Ти найкращий репетитор».`])}},
 {id:'family',c:1,n:()=>`Вечір з родиною`,
  d:()=>`Чай, лото, «Поле чудес». Настрій +12, здоров'я +3.`,
  fx:()=>{S.mood+=12;S.hp+=3;S.st.family++;for(const k in S.rel)S.rel[k]+=3;return pick([`Діти сміялися, ${CH().spouse} вперше за місяць не рахує гроші.`,`Грали в лото на сірники. Бабуся Ганна виграла все.`,`Дивились «Санта-Барбару» всією сім'єю. Сварились, хто кого любить.`])}},
 {id:'charity',c:1,n:()=>`Допомогти громаді`,
  d:()=>`Ремонт дитсадка, допомога лікарні, пенсіонерам. ≈${G.usd(netCost(10))}. Кримінальна репутація −4, порядність +3, увага −3.`,
  ok:()=>!canAny(netCost(10))?`Потрібно ${G.usd(netCost(10))}`:null,
  fx:()=>{payAny(netCost(10));S.repC-=4;S.repH+=3;S.heat-=3;S.mood+=2;S.st.helped=(S.st.helped||0)+1;return pick([`Пофарбували паркан дитсадка разом з батьками. Люди почали говорити про вас інакше.`,`Привезли ліки в районну лікарню. Головлікар потиснув руку при всіх.`,`Оплатили обіди для пенсіонерів у їдальні. Баба Галя тепер захищає вас на лавці.`])}},
 {id:'rest',c:1,n:()=>`Відлежатися`,
  d:()=>`Чай з малиною і сон до обіду. Здоров'я +12.`,
  fx:()=>{S.hp+=12;S.mood+=1;return `Відіспались за всі 90-ті. Здоров'я +12.`}}
];
const netCost=u=>Math.round(u*(1+.3*yi(S.w)));
G.tripActs=()=>Object.keys(G.TRIPS).filter(k=>{const t=G.TRIPS[k];return yearOf(S.w)>t.y||(yearOf(S.w)===t.y&&wyOf(S.w)>=t.wy)});
G.doTrip=k=>{const c=G.tripCost(k);if(S.en<3)return `Потрібен цілий тиждень`;if(S.usd<c)return `Потрібно ${G.usd(c)} готівкою`;if(S.abroad||S.bazaar)return `Цього тижня вже зайняті`;
 S.en=0;S.usd-=c;S.abroad=k;S.st.trips++;G.tab='market';
 const t=`${G.TRIPS[k].m}. Закупіться у вкладці «Базар» — і назад.`;G.log(t);return null};
G.doAct=id=>{const a=G.ACTS.find(x=>x.id===id);if(!a)return;if(S.en<a.c)return `Немає сил — закінчуйте тиждень`;const why=a.ok&&a.ok();if(why)return why;
 S.en-=a.c;const t=a.fx();G.log(t);norm();return {t}};

/* ---------- РИНОК ---------- */
G.KIDS_NO_GOODS=['vodka','cig','spirit'];
G.availGoods=()=>Object.keys(G.GOODS).filter(k=>G.GOODS[k].y<=yearOf(S.w)&&!(S.kids&&G.KIDS_NO_GOODS.includes(k)));
G.trade=(k,dir,q)=>{
 const g=G.GOODS[k];
 if(S.abroad){if(g.ab!==S.abroad)return `Тут цього не продають`;const c=g.ap*q;if(S.usd<c)return `Не вистачає доларів`;S.usd-=c;S.inv[k]+=q;return {t:`Куплено: ${g.n} × ${q} за ${G.usd(c)}`}}
 if(!S.bazaar)return `Спершу станьте на базарі`;
 if(dir>0){const c=loc(G.buyP(k)*q);if(S.cash<c)return `Не вистачає ${G.cur()} — обміняйте долари`;S.cash-=c;S.inv[k]+=q;S.px[k]*=1+Math.min(.5,.01*q);return {t:`Куплено ${g.n} × ${q} за ${G.money(c)}`}}
 q=Math.min(q,S.inv[k]);if(!q)return `Нема товару`;
 let tot=0;for(let i=0;i<q;i++){tot+=G.sellP(k);S.px[k]*=.985}
 S.inv[k]-=q;S.cash+=loc(tot);S.st.sold+=tot;if(k==='socks')S.st.socks+=q;norm();
 return {t:`Продано ${g.n} × ${q}: +${G.money(loc(tot))}`};
};
G.exch=(dir,u)=>{
 const sp=G.B().spread;
 if(dir>0){const r=S.rate*(1+sp);if(u==='all')u=Math.floor(S.cash/r*100)/100;const c=isGrn()?Math.round(u*r*100)/100:Math.round(u*r);if(u<=0||S.cash<c)return `Не вистачає ${G.cur()}`;S.cash-=c;S.usd+=u}
 else{if(u==='all')u=S.usd;if(u<=0||S.usd<u-1e-9)return `Не вистачає доларів`;S.usd-=u;S.cash+=G.exQuote(-1,u)}
 if(S.exW!==S.w&&!S.biz.exch){S.heat+=yearOf(S.w)>=1996?1:3;S.exW=S.w}
 norm();return {t:dir>0?`Купили ${G.usd(u)}`:`Продали ${G.usd(u)}`};
};
G.shop=(what,q)=>{const u=(what==='food'?G.foodUSD():G.fuelUSD())*q;if(!payL(u)){if(S.usd>=u*1.05){S.usd-=u*1.05}else return `Не вистачає грошей`}
 S[what]+=q;norm();return {t:`${what==='food'?'Їжа':'Паливо'} +${q}`}};
G.bizCost=(k,lv)=>{let c=G.BIZ[k].L[lv].c*(1-G.B().disc);if(S.ch==='box'&&k==='guard')c*=.7;if(S.ch==='les'&&(k==='salon'||k==='atelier'))c*=.6;if(S.ch==='cop')c*=.85;if(S.ch==='eng'&&(k==='car'||k==='sto'))c*=.8;if(S.ch==='frm'&&k==='farm')c*=.6;return Math.round(c)};
G.KIDS_NO_BIZ=['club','gas','exch','bank'];
G.bizNext=k=>{const lv=S.biz[k]||0,L=G.BIZ[k].L[lv];if(!L)return null;const why=L.y>yearOf(S.w)?`з ${L.y} року`:L.ties&&S.ties<L.ties?`потрібно ${L.ties} зв'язків`:null;return {L,lv,c:G.bizCost(k,lv),why}};
G.buyBiz=k=>{const nx=G.bizNext(k);if(!nx)return `Максимум`;if(nx.why)return `Доступно ${nx.why}`;if(S.usd<nx.c)return `Потрібно ${G.usd(nx.c)}`;
 S.usd-=nx.c;S.biz[k]=nx.lv+1;S.heat+=5;S.mood+=5;S.repB+=nx.lv?6:4;S.st.bizUp++;if(G.nBiz()>=10)G.grant('biz10');G.log(`Нова справа: ${nx.L.n}`);G.grant('kiosk');
 if(G.nBiz()>=5)G.grant('empire');if(!G.BIZ[k].L[nx.lv+1]&&G.BIZ[k].L.length>1)G.grant('top');norm();return {t:`Тепер у вас: ${nx.L.n}!`}};
G.sellBiz=k=>{const lv=S.biz[k];if(!lv)return;const L=G.BIZ[k].L[lv-1];const v=Math.round(L.c*.55);S.usd+=v;S.biz[k]=lv-1;G.log(`Продали: ${L.n}`);return {t:`Продано за ${G.usd(v)}`}};
G.pyrOp=(k,op)=>{const p=S.pyr[k];if(!p||p.dead)return;
 if(op==='in'){const a=Math.round(S.cash/2);if(a<1)return `Немає ${G.cur()}`;S.cash-=a;p.amt+=a;p.paid+=a/S.rate;S.st.pyrIn=1}
 if(op==='all'){const a=S.cash;if(a<1)return `Немає ${G.cur()}`;S.cash=0;p.amt+=a;p.paid+=a/S.rate;S.st.pyrIn=1}
 if(op==='out'){if(!p.amt)return;const a=Math.round(p.amt*.95);S.cash+=a;if(a/S.rate>p.paid*1.05)G.grant('pyrEscape');p.amt=0;p.paid=0;norm();return {t:`Забрали ${G.money(a)} (мінус 5% «за обслуговування»)`}}
 norm();return {t:`Вклад: ${G.money(p.amt)}`}};
G.bankOp=(op,u)=>{if(op==='in'){u=u==='all'?S.usd:Math.min(u,S.usd);if(u<=0)return `Нема доларів`;S.usd-=u;S.bank+=u}else{u=u==='all'?S.bank:Math.min(u,S.bank);if(u<=0)return;S.bank-=u;S.usd+=u}norm();return {t:`На рахунку ${G.usd(S.bank)}`}};
G.ovdpOp=op=>{if(S.flags.ovdpFrozen)return `ОВДП заморожені до 2000 року`;if(op==='in'){const a=Math.round(S.cash/2*100)/100;if(a<1)return `Немає гривень`;S.cash-=a;S.ovdp+=a}else{S.cash+=S.ovdp;S.ovdp=0}norm();return {t:`ОВДП: ${G.money(S.ovdp)}`}};
G.loanOp=(op,u)=>{if(op==='take'){u=Math.min(typeof u==='number'?u:G.loanMax(),G.loanMax());if(u<=0)return `Банк більше не дає`;S.loan+=u;S.usd+=u;return {t:`Взяли кредит ${G.usd(u)} під 2,5% на тиждень`}}
 u=Math.min(u==='all'?S.loan:u,S.loan,S.usd);if(u<=0)return `Нема доларів`;S.loan-=u;S.usd-=u;norm();return {t:`Кредит: ${G.usd(S.loan)}`}};
G.certOp=(op,n)=>{const p=G.certPrice();if(op==='buy'){if(S.usd<p*n)return `Потрібно ${G.usd(p*n)}`;S.usd-=p*n;S.certs+=n;return {t:`Скупили ${n} сертифікатів у сусідів`}}
 if(op==='sell'){n=Math.min(n,S.certs);if(!n)return;S.certs-=n;S.usd+=p*n*.9;return {t:`Продали ${n} сертифікатів`}}
 if(op==='inv'){if(!S.certs)return;if(S.flags.plantClosed)return `Завод закрито`;S.shares+=S.certs;S.certs=0;return {t:`Тепер у вас ${S.shares} акцій заводу`}}};
G.orderFill=i=>{const o=S.orders[i];if(!o)return;if(S.inv[o.g]<o.q)return `Потрібно ${o.q} шт.`;const c=G.CLIENTS[o.c];
 S.inv[o.g]-=o.q;S.usd+=o.rew;S.st.orders++;if(c.ties)S.ties+=c.ties;if(c.repB)S.repB+=c.repB;if(c.repC)S.repC+=c.repC;if(c.repH)S.repH+=c.repH;if(c.heat)S.heat+=c.heat;
 S.orders.splice(i,1);G.log(`Замовлення для «${c.n}» виконано: +${G.usd(o.rew)}`);norm();return {t:`${c.n} задоволений: +${G.usd(o.rew)}`}};
G.setRoof=r=>{if(r==='police'&&S.ties<5)return `Потрібно 5 зв'язків`;S.roof=r;if(r)G.grant('roof');if(r==='band')S.repC+=8;return {t:r?`Домовились. Тепер у вас «криша».`:`Ви знову самі по собі.`}};

/* ---------- ЗАМОВЛЕННЯ ---------- */
G.newOrder=m=>newOrder(m);
function newOrder(mult){
 const cl=G.CLIENTS.map((c,i)=>i).filter(i=>!G.CLIENTS[i].valera||S.flags.valera>0);
 const ci=pick(cl),c=G.CLIENTS[ci];
 const gs=G.availGoods();const g=pick(gs),gd=G.GOODS[g];
 const big=gd.p>=60,q=big?rint(1,3):gd.p>=10?rint(3,8):rint(10,30);
 const rew=Math.round(q*gd.p*G.demand(g)*(c.m[0]+R()*(c.m[1]-c.m[0]))*G.B().orderRew*(mult||1)*(modId()==='wedding'?1.2:1));
 S.orders.push({c:ci,g,q,rew,dl:S.w+rint(4,9)});
}

/* ---------- ТИЖДЕНЬ ---------- */
function rateGrowth(){const y=yearOf(S.w),x=wyOf(S.w);
 if(y===1993)return 1.054+R()*.048;
 if(y===1994)return x>=40&&x<=46?1.07+R()*.04:1.008+R()*.016;
 if(y===1995)return 1.003+R()*.012;
 if(y===1996)return x<36?.997+R()*.01:1+R()*.006;
 if(y===1997)return .999+R()*.004;
 return x>=33&&x<=39?1.06+R()*.03:1.0005+R()*.004}

G.processWeek=(sum,away)=>{
 const y0=yearOf(S.w),wy0=wyOf(S.w),B=G.B(),IF=G.itemFx();
 if(S.abroad){
  const ch=S.flags.talisman?0:(S.ch==='gal'?.5:1)*(S.city==='odesa'?.7:1)*[.2,.3,.4][S.dif]*(modId()==='customs'?2:modId()==='border'?0:1);
  if(R()<ch){
   if(R()<B.customs)sum.push(`Митник — знайомий знайомих. Кордон пройшли без втрат.`);
   else{let lost=0;for(const k in G.GOODS)if(G.GOODS[k].ab===S.abroad){const q=Math.ceil(S.inv[k]*.3);S.inv[k]-=q;lost+=q}
    sum.push(lost?`<span class="bad">Митник «конфіскував» ${lost} од. товару.</span>`:`Митник обшукав автобус, але у вас нічого не знайшов.`)}
  }else sum.push(`Кордон пройшли тихо. Товар — у валізах.`);
  S.abroad=null;
 }
 // справи
 let inc=0,bf=0,bh=0;
 for(const k in S.biz){const lv=S.biz[k];if(!lv)continue;const L=G.BIZ[k].L[lv-1];bh+=L.h;if(L.edu)S.edu+=L.edu;if(S.closed[k])continue;inc+=rint(L.inc[0],L.inc[1]);if(L.food)bf+=L.food}
 bh+=G.cityR().heat;
 if(S.flags.director){inc+=rint(400,800);bh+=5}
 if(S.flags.jv)inc+=rint(60,110);
 if(S.flags.watcher){inc+=rint(35,60);bh+=6;S.repC+=1}
 if(S.flags.board)inc+=rint(15,30);
 if(S.flags.coder)inc+=rint(30,60);
 if(S.flags.olyaWork)inc+=rint(4,8);
 if(S.flags.lodger)inc+=rint(8,14);
 if(S.flags.jv2)inc+=rint(25,45);
 if(S.flags.holding)inc*=1.3;
 if(S.flags.boostOn)inc*=1.2;
 if(S.flags.gold>0){inc*=3;S.flags.gold--}
 inc*=G.cityR().inc*(S.rel.sp>=70?1.05:1)*(1+G.honestB());
 if(S.flags.compete>0){inc*=.7;S.flags.compete--}
 if(S.manage)inc*=1.25;
 inc*=G.eff();
 inc*=[1.1,1,.85][S.dif]*B.inc*(modId()==='boom'?1.25:modId()==='slump'?.8:1);
 inc=Math.round(inc);
 if(inc){S.usd+=inc;sum.push(`Справи принесли ${G.usdC(inc)}.`)}
 if(bf){S.food+=bf}
 S.heat+=(S.roof?Math.round(bh*.35):bh)+IF.heat;
 if(S.roof&&(G.nBiz()||S.flags.watcher)){const f=G.roofFee();if(S.usd>=f){S.usd-=f;if(S.roof==='band'&&R()<.25)S.repC+=1;sum.push(`«Криша» забрала свої ${G.usdC(f)}.`)}
  else{S.roof=null;sum.push(`<span class="bad">Не було чим платити «криші». Тепер ви без захисту.</span>`)}}
 if(G.rentCost()){if(payAny(G.rentCost()))sum.push(`Оренда київської квартири: ${G.usd(G.rentCost())}.`);else{S.mood-=6;sum.push(`<span class="bad">Нема чим платити за оренду — господиня свариться. Настрій −6.</span>`)}}
 if(S.flags.baby){S.food=Math.max(0,S.food-1);S.mood+=1}
 if(S.helper){if(payAny(G.helperCost()))sum.push(`Помічник Василь отримав ${G.usd(G.helperCost())}.`);else{S.helper=false;sum.push(`<span class="bad">Не було чим платити помічникові — він пішов.</span>`)}}
 S.closed={};
 // автозакупівля
 const winter=season(S.w)==='winter';
 const fuelNeed=winter?Math.max(0,(2-IF.fuel)*(S.flags.tec?2:1)+(modId()==='cold'?1:modId()==='warm'?-1:0)):0;S.flags.tec=0;
 if(S.auto&&!away){
  const nf=Math.max(0,8-S.food);if(nf){const u=G.foodUSD()*nf;if(payL(u)||(S.usd>=u*1.05&&(S.usd-=u*1.05,true))){S.food+=nf;sum.push(`Автозакупівля: їжа +${nf}.`)}}
  const nu=Math.max(0,fuelNeed*2-S.fuel);if(nu){const u=G.fuelUSD()*nu;if(payL(u)||(S.usd>=u*1.05&&(S.usd-=u*1.05,true))){S.fuel+=nu;sum.push(`Автозакупівля: паливо +${nu}.`)}}
 }
 const need=away?3:4,hit=S.dif===2?17:S.dif===0?10:14;
 if(S.food>=need){S.food-=need;if(S.hp<100)S.hp+=2}
 else{S.food=0;S.hp-=hit;S.mood-=8;sum.push(`<span class="bad">Їжі не вистачило. Сім'я голодувала: здоров'я −${hit}.</span>`)}
 if(winter){if(S.fuel>=fuelNeed)S.fuel-=fuelNeed;else{S.fuel=0;const d=Math.round(9*(1-IF.cold));S.hp-=d;S.mood-=6;sum.push(`<span class="bad">Нема чим топити. Холод: здоров'я −${d}.</span>`)}}
 S.mood-=(away?4:2)+(S.dif===2?1:0)-(S.ch==='tch'?1:0);
 S.mood+=IF.mood+(S.repH>=60?1:0);S.hp+=IF.hp;
 if(S.w%2===0)S.edu-=1;S.edu+=IF.edu;
 for(const k in S.rel){if(k!=='gr'||S.w%2===0)S.rel[k]-=1;S.rel[k]=clamp(Math.round(S.rel[k]),0,100)}
 if(S.rel.ol>=70)S.edu+=1;if(S.rel.sa>=70&&S.w%2===0)S.edu+=1;if(S.rel.gr>=70&&S.food<40)S.food+=1;
 if(S.rel.sp<25&&R()<.12&&!S.q.some(x=>x.id==='n_rift'))S.q.push({w:S.w+1,id:'n_rift'});
 if(S.floan>0&&S.w-S.floanW>26)S.rel.fr-=2;if(S.ch==='tch'&&R()<.5)S.edu+=1;
 if(S.mood>90&&R()<.3)S.hp+=1;
 if(S.repC>0&&!S.flags.watcher&&S.roof!=='band'&&S.w%3===0)S.repC-=1;
 if(S.ties>50&&S.w%2===0)S.ties--;else if(S.ties>20&&S.w%4===0)S.ties--;else if(S.ties>10&&S.w%8===0)S.ties--;
 // фінанси
 for(const k in S.pyr){const p=S.pyr[k];if(p.dead)continue;
  if(S.w>=p.crash){p.dead=true;S.flags.lost=p.amt;if(p.amt>0)G.grant('pyrVictim');p.amt=0;S.q.unshift({w:S.w+1,id:'crash_'+k})}
  else if(p.amt>0)p.amt=Math.round(p.amt*(1+G.PYR[k].r))}
 if(S.bank>0){S.bank*=1.006;if(yearOf(S.w)>=1994&&R()<.0035&&!S.flags.bankDead)S.q.unshift({w:S.w+1,id:'bankfail'})}
 if(S.ovdp>0&&!S.flags.ovdpFrozen)S.ovdp=Math.round(S.ovdp*1.008*100)/100;
 if(S.loan>0){S.loan=Math.round(S.loan*(1+B.loanRate)*100)/100;if(S.loan>Math.max(300,(G.worth()+S.loan)*.7)&&R()<.25)S.q.unshift({w:S.w+1,id:'collect'})}
 // курс
 S.lastRate=S.rate;S.rate=S.rate*rateGrowth()*(modId()==='rate'?(yearOf(S.w)<=1995?1.06:1.01):1);
 S.rate=isGrn()?Math.round(S.rate*1000)/1000:Math.round(S.rate);
 if(wy0%13===0){indexSalary();sum.push(`Зарплати проіндексували: ${G.moneyC(S.salary)}/міс.`)}
 for(const k in G.GOODS){const b=G.GOODS[k].p;let p=S.px[k]*(.88+R()*.26);p+=(b-p)*.25;S.px[k]=Math.max(b*.55,Math.min(b*1.9,p))}
 // замовлення
 for(let i=S.orders.length-1;i>=0;i--){const o=S.orders[i];if(S.w>=o.dl){const c=G.CLIENTS[o.c];S.orders.splice(i,1);
  if(c.valera){S.heat+=15;sum.push(`<span class="bad">Ви підвели Валеру. Увага +15.</span>`)}else{S.ties=Math.max(0,S.ties-1);sum.push(`<span class="bad">Зірвали замовлення «${c.n}». Зв'язки −1.</span>`)}}}
 if(!away&&S.orders.length<3&&(R()<.3+IF.orders+B.orderCh+G.cityR().orders||modId()==='wedding'))newOrder();
 // спокій
 S.heat-=(S.flags.deputy?6:S.roof==='police'?5:3)+S.heat*.08;
 if(!S.kids&&S.repC>=45&&S.heat>=90&&R()<.15&&!S.q.some(x=>x.id==='arrest'))S.q.push({w:S.w+1,id:'arrest'});
 // завдання
 G.goalTick(sum);
 S.st.weeks=(S.st.weeks||0)+1;S.st.moodSum=(S.st.moodSum||0)+S.mood;if(yearOf(S.w)<1996&&S.cash/S.rate>25)S.st.idle=(S.st.idle||0)+1;
 // наступний тиждень
 S.hist.push({w:S.w,r:S.lastRate,v:Math.round(G.worth())});
 S.w++;S.bazaar=false;S.wholesale=false;S.manage=false;
 if(S.w===REFORM){S.cash=Math.round(S.cash/1000)/100;S.rate=Math.round(S.rate/100)/1000;S.lastRate=S.lastRate/100000;S.salary=Math.round(S.salary/1000)/100;S.ovdp=0;
  for(const k in S.pyr)S.pyr[k].amt=Math.round(S.pyr[k].amt/1000)/100;sum.push(`Купони обміняли на гривні: 100 000 крб = 1 грн.`)}
 if(wyOf(S.w)===1&&S.w>1&&S.w<=S.endW){S.yearSum={y:y0,hist:S.hist.filter(h=>yearOf(h.w)===y0)}}
 norm();
 const rk=G.rankOf(G.worth());if(rk>S.rank){S.rank=rk;const bonus=rk===3||rk===5||rk===7;S.newMsg.push(`Новий статус: «${G.RANKS[rk][1]}»!${bonus?' Тепер у вас +1 сила щотижня.':''}`);if(rk===8)G.grant('oligarch')}
 if(S.w<=S.endW){G.rollMod(sum);S.en=Math.max(1,G.maxEn()+S.bonusEn+(modId()==='energy'?1:modId()==='tired'?-1:0));S.bonusEn=0}
 norm();
 if(S.w>S.endW){S.over='win';return}
 if(S.story&&S.hp<=0){S.hp=30;if(!S.q.some(x=>x.id==='hospital'))S.q.unshift({w:S.w,id:'hospital'})}else if(S.story&&S.mood<=0){S.mood=25;if(!S.q.some(x=>x.id==='familycrisis'))S.q.unshift({w:S.w,id:'familycrisis'})}else
 if(S.hp<=0){if(!S.flags.hpSaved){S.flags.hpSaved=1;S.hp=30;S.q.unshift({w:S.w,id:'hospital'})}else S.over='hp'}
 else if(S.mood<=0){if(!S.flags.moodSaved){S.flags.moodSaved=1;S.mood=25;S.q.unshift({w:S.w,id:'familycrisis'})}else S.over='mood'}
};
G.awayWeeks=n=>{for(let i=0;i<n&&!S.over;i++)G.processWeek([],true);S.en=0};

/* ---------- ТИЖДЕНЬ-МОДИФІКАТОР ---------- */
G.MODS=[
 {id:'hot',t:`Ажіотаж`,w:5,mk:()=>{const g=pick(G.availGoods());return {g,m:1.5,d:`Усі хочуть «${G.GOODS[g].n}»: ціна на базарі ×1,5.`}}},
 {id:'glut',t:`Затоварення`,w:3,mk:()=>{const g=pick(G.availGoods());return {g,m:.6,d:`Ринок завалили «${G.GOODS[g].n}»: ціна ×0,6. Час купувати дешево?`}}},
 {id:'fair',t:`Ярмарок`,w:3,d:`На базарі ярмарок: усе продається на 15% дорожче.`},
 {id:'cheap',t:`Розпродаж на оптовій`,w:3,d:`Закупівля на базарі на 20% дешевша.`},
 {id:'deficit',t:`Дефіцит продуктів`,w:3,d:`У гастрономі порожньо: їжа дорожча на 40%.`},
 {id:'harvest',t:`Овочевий сезон`,w:4,cond:()=>['summer','autumn'].includes(season(S.w)),d:`Базар ломиться від овочів: їжа дешевша на 25%.`},
 {id:'customs',t:`Митниця лютує`,w:3,d:`Нова команда на кордоні: шанс конфіскації вдвічі вищий.`},
 {id:'border',t:`Митники в настрої`,w:2,d:`На кордоні свято: цього тижня без конфіскацій.`},
 {id:'checks',t:`Рейди ОБЕП`,w:3,cond:()=>G.nBiz()>0,d:`Податківці ходять по точках. Увага рекету +6.`,once:()=>{S.heat+=6}},
 {id:'calm',t:`Тихий тиждень`,w:3,d:`Бандити поїхали на «стрілку» в сусіднє місто. Увага −8.`,once:()=>{S.heat-=8}},
 {id:'boom',t:`Гроші в місті`,w:3,cond:()=>G.nBiz()>0,d:`Шахтарям видали зарплату за пів року: справи принесуть +25%.`},
 {id:'slump',t:`Безгрошів'я`,w:3,cond:()=>G.nBiz()>0,d:`У людей нема грошей: справи принесуть −20%.`},
 {id:'cold',t:`Люті морози`,w:4,cond:()=>season(S.w)==='winter',d:`−25° на вулиці: палива треба на 1 більше.`},
 {id:'warm',t:`Відлига`,w:3,cond:()=>season(S.w)==='winter',d:`Капає з дахів: палива треба на 1 менше.`},
 {id:'holiday',t:`Свято в місті`,w:3,d:`День міста: концерт на площі, феєрверк. Настрій +5.`,once:()=>{S.mood+=5}},
 {id:'flu',t:`Епідемія грипу`,w:3,cond:()=>['winter','autumn'].includes(season(S.w)),d:`Половина школи на лікарняному. Здоров'я −6.`,once:()=>{S.hp-=6}},
 {id:'jobs',t:`Каса відкрита`,w:3,cond:()=>!!job(),d:`На роботі видають борги по зарплаті: шанс отримати гроші +25%.`},
 {id:'fx',t:`Курсова гойдалка`,w:3,d:`Міняли конкурують за клієнтів: комісія обміну значно нижча.`},
 {id:'rate',t:`Чутки про девальвацію`,w:3,d:`Усі скуповують долари: купон/гривня цього тижня впаде сильніше.`},
 {id:'wedding',t:`Сезон весіль`,w:3,cond:()=>['summer','autumn'].includes(season(S.w)),d:`Гарантоване нове замовлення, нагороди +20%.`},
 {id:'energy',t:`Довгі вихідні`,w:3,d:`Свята посеред тижня: +1 сила.`},
 {id:'tired',t:`Аврал`,w:2,d:`Усе валиться з рук: −1 сила цього тижня.`},
 {id:'tips',t:`Щедрий тиждень`,w:3,d:`Клієнти щедрі: підробітки й бомбіння дають у 1,5 раза більше.`}
];
G.rollMod=sum=>{if(R()<.2){S.mod=null;return}
 const pool=[];G.MODS.forEach(m=>{if(m.cond&&!m.cond())return;if(S.mod&&S.mod.id===m.id)return;for(let i=0;i<m.w;i++)pool.push(m)});
 const m=pick(pool);const x=m.mk?m.mk():{};S.mod=Object.assign({id:m.id,t:m.t,d:m.d},x);if(m.once)m.once();};

/* ---------- ЗАВДАННЯ ---------- */
G.GOALS=[
 {id:'worth',t:n=>`Збільшити статок на ${G.usd(n)}`,mk:()=>Math.max(40,Math.round(G.worth()*.12/10)*10),val:()=>G.worth()},
 {id:'orders',t:n=>`Виконати ${n} замовлення`,mk:()=>rint(1,2),val:()=>S.st.orders},
 {id:'trips',t:()=>`З'їздити за кордон`,mk:()=>1,val:()=>S.st.trips,cond:()=>S.usd>=40},
 {id:'sold',t:n=>`Продати товару на ${G.usd(n)}`,mk:()=>Math.max(30,Math.round(G.worth()*.08/10)*10),val:()=>S.st.sold},
 {id:'kids',t:n=>`Позайматися з дітьми ${n} рази`,mk:()=>rint(2,3),val:()=>S.st.kids},
 {id:'family',t:n=>`Провести ${n} вечори з родиною`,mk:()=>2,val:()=>S.st.family},
 {id:'ties',t:n=>`Здобути ${n} нових зв'язки`,mk:()=>rint(2,4),val:()=>S.ties},
 {id:'net',t:n=>`Попрацювати з нетворком ${n} рази`,mk:()=>2,val:()=>S.st.net},
 {id:'biz',t:()=>`Відкрити або розширити справу`,mk:()=>1,val:()=>S.st.bizUp,cond:()=>S.usd>=150},
 {id:'item',t:()=>`Купити щось для дому`,mk:()=>1,val:()=>S.st.items},
 {id:'cash',t:n=>`Мати ${G.usd(n)} готівкою`,abs:1,mk:()=>Math.max(80,Math.round((S.usd+G.estIncome()*3+60)/10)*10),val:()=>S.usd},
 {id:'heat',t:n=>`Знизити увагу рекету до ${n}`,lte:1,mk:()=>Math.max(5,Math.round(S.heat/2)),val:()=>S.heat,cond:()=>S.heat>=30},
 {id:'dacha',t:()=>`Двічі попрацювати на дачі`,mk:()=>2,val:()=>S.st.dacha},
 {id:'mood',t:n=>`Підняти настрій сім'ї до ${n}`,abs:1,mk:()=>Math.min(95,Math.max(0,S.mood)+15),val:()=>S.mood,cond:()=>S.mood<80}
];
const BONUS=[{t:`+1 сила наступного тижня`,f:()=>{S.bonusEn++}},{t:`зв'язки +2`,f:()=>{S.ties+=2}},{t:`настрій +10`,f:()=>{S.mood+=10}},{t:`ділова репутація +4`,f:()=>{S.repB+=4}},{t:`освіта дітей +5`,f:()=>{S.edu+=5}}];
G.goalProg=g=>{const D=G.GOALS.find(x=>x.id===g.id);const v=D.val();if(D.lte)return v<=g.n?1:Math.max(0,1-(v-g.n)/Math.max(1,g.base-g.n));if(D.abs)return Math.min(1,v/Math.max(1,g.n));return Math.min(1,Math.max(0,(v-g.base)/g.n))};
G.goalText=g=>G.GOALS.find(x=>x.id===g.id).t(g.n);
G.newGoals=()=>{while(S.goals.length<3){const have=S.goals.map(g=>g.id);const pool=G.GOALS.filter(d=>!have.includes(d.id)&&(!d.cond||d.cond()));const D=pick(pool);
 S.goals.push({id:D.id,n:D.mk(),base:D.val(),dl:S.w+6,rew:Math.round([15,25,40,60,80,100][yi(S.w)]+G.estIncome()*.3),b:rint(0,BONUS.length-1)})}};
G.checkGoals=()=>{const done=[];for(let i=S.goals.length-1;i>=0;i--){const g=S.goals[i];if(G.goalProg(g)>=1){S.usd+=g.rew;BONUS[g.b].f();S.st.goals++;done.push(`Завдання виконано: «${G.goalText(g)}». Нагорода ${G.usd(g.rew)} і ${BONUS[g.b].t}.`);S.goals.splice(i,1)}}
 if(S.st.goals>=10)G.grant('goals10');if(S.st.goals>=30)G.grant('goals30');if(done.length){G.newGoals();norm()}return done};
G.goalBonus=g=>BONUS[g.b].t;
G.goalTick=sum=>{G.checkGoals().forEach(t=>sum.push(t));for(let i=S.goals.length-1;i>=0;i--)if(S.w>=S.goals[i].dl){sum.push(`Завдання «${G.goalText(S.goals[i])}» не встигли.`);S.goals.splice(i,1)}G.newGoals()};

/* ---------- ПІДКАЗКИ ---------- */
G.hints=()=>{const H=[],y=yearOf(S.w);
 if(S.hp<40)H.push(`Здоров'я низьке — «Відлежатися» або купіть аптечку в «Сім'ї». Нижче 40 ви втрачаєте силу.`);
 if(S.mood<40)H.push(`Настрій сім'ї падає — вечір з родиною або подарунок. Від 80 сім'я дає +1 силу.`);
 if(!S.auto&&S.food<4)H.push(`Їжі менше ніж на тиждень — купіть у «Запасах».`);
 if(season(S.w)==='winter'&&S.fuel<2&&!S.auto)H.push(`Зима, а палива мало.`);
 if(y<1996&&S.cash/S.rate>25)H.push(`Купони тануть щотижня — обміняйте зайві на долари у вкладці «Гроші».`);
 const fill=S.orders.findIndex(o=>S.inv[o.g]>=o.q);if(fill>=0)H.push(`Можна виконати замовлення «${G.CLIENTS[S.orders[fill].c].n}» — вкладка «Справи».`);
 if(S.heat>60&&!S.roof&&G.nBiz())H.push(`Увага рекету висока. «Криша», охоронна фірма або нетворкінг її знизять.`);
 const inv=Object.keys(G.GOODS).filter(k=>S.inv[k]>0);if(inv.length&&!S.bazaar&&!S.abroad&&S.en>0)H.push(`У вас є товар — станьте на базарі й продайте.`);
 if(S.ties<5&&S.w>8)H.push(`Мало зв'язків. Кожен зв'язок дає дохід, знижки й захист — посидьте з кумом.`);
 for(const k in G.BIZ){const nx=G.bizNext(k);if(nx&&!nx.why&&S.usd>=nx.c*1.2&&S.usd>150){H.push(`Вистачає на «${nx.L.n}» (${G.usd(nx.c)}) — це +${G.usd(Math.round((nx.L.inc[0]+nx.L.inc[1])/2))} на тиждень.`);break}}
 if(y>=1995&&y<=1996&&S.edu<60)H.push(`Олі скоро вступати — для вступу без хабаря треба освіта 60+.`);
 if(S.en>0&&S.en===G.maxEn()&&S.w>3)H.push(`У вас ще ${S.en} сил(и) — не залишайте їх невикористаними.`);
 if(!S.helper&&S.usd>G.helperCost()*20&&S.w>30)H.push(`Можете дозволити помічника: +1 сила щотижня (вкладка «Сім'я»).`);
 return H};
/* ---------- АВТОПІЛОТ ---------- */
const scoreOf=c=>{const o=S;S=c;const v=G.worth();S=o;return v+c.mood*10+c.hp*10-c.heat*5+c.repH*4-c.repC*4+c.edu*4+c.ties*15+c.repB*5-(c.over?1e7:0)};
G.bestChoice=id=>{const e=G.E[id],o=S;let best=-1,bs=-Infinity;
 e.ch.forEach((ch,i)=>{if(ch.req&&ch.req(o))return;let sc=0;for(let k=0;k<3;k++){const c=JSON.parse(JSON.stringify(o));S=c;try{ch.fx(c);norm()}catch(err){}S=o;sc+=scoreOf(c)}if(sc>bs){bs=sc;best=i}});
 S=o;return best<0?0:best};
G.autoWeek=()=>{const out=[];
 // подія
 if(S.modal&&S.modal.ev&&S.modal.res==null){const e=G.E[S.modal.ev],i=G.bestChoice(S.modal.ev);const r=e.ch[i].fx(S);norm();if(e.once)S.used[S.modal.ev]=1;out.push(`${e.t}: ${r}`);G.log(`${e.t}: ${r}`)}
 S.modal=null;S.yearSum=null;if(S.over)return out;
 // замовлення
 for(let i=S.orders.length-1;i>=0;i--)if(S.inv[S.orders[i].g]>=S.orders[i].q)G.orderFill(i);
 // дії
 const tryA=id=>{const r=G.doAct(id);return r&&r.t};
 const invV=Object.keys(G.GOODS).reduce((a,k)=>a+S.inv[k]*S.px[k],0);
 const tr=G.tripActs().filter(k=>S.usd>=G.tripCost(k)*3.5).sort((a,b)=>G.TRIPS[b].c-G.TRIPS[a].c)[0];
 if(tr&&S.flags.autoTrips&&S.en>=3&&S.hp>50&&S.mood>55&&invV<S.usd*.3&&G.nBiz()<2&&S.usd<700&&!G.doTrip(tr)){const gs=Object.keys(G.GOODS).filter(k=>G.GOODS[k].ab===tr&&G.GOODS[k].y<=yearOf(S.w));const bud=S.usd*.7;
  for(const k of gs){const n=Math.min(20,Math.floor(bud/gs.length/G.GOODS[k].ap));if(n>0)G.trade(k,1,n)}out.push(`Автопілот з'їздив: ${G.TRIPS[tr].n.toLowerCase()}`)}
 if(S.hp<45)tryA('rest');
 if(S.mood<60)tryA('family');
 if(Object.keys(G.GOODS).some(k=>S.inv[k]>0)&&!S.bazaar&&S.en>0){tryA('bazaar');for(const k in G.GOODS)if(S.inv[k]>0)G.trade(k,-1,Math.min(S.inv[k],15))}
 if(G.nBiz())tryA('manage');
 if(S.edu<55)tryA('kids');
 for(const id of['gala','hunt','resto','sauna'])if(S.en>0&&S.ties<60&&G.ACTS.find(a=>a.id===id).net<=S.ties&&S.usd>netCost({gala:900,hunt:250,resto:60,sauna:15}[id])*15){tryA(id);break}
 if(S.ties<15&&S.en>0&&S.w%3===0)tryA('kum');
 if(job())tryA('job');
 const ca=G.CHARS[S.ch].act;
 tryA('dacha');
 let guard=0;while(S.en>0&&guard++<8){let ok=false;
  for(const id of[ca!=='wholesale'&&ca!=='moonshine'?ca:null,'taxi',S.hp>60?'load':null,S.mood<90?'family':'kids'])if(id&&tryA(id)){ok=true;break}
  if(!ok)break}
 // гроші
 const keep=loc(G.foodUSD()*10);if(yearOf(S.w)<1996&&S.cash>keep)G.exch(1,Math.floor((S.cash-keep)/(S.rate*1.05)*100)/100);
 for(const k of Object.keys(G.BIZ)){const nx=G.bizNext(k);if(nx&&!nx.why&&S.usd>nx.c*1.5+80){G.buyBiz(k);out.push(`Автопілот відкрив: ${nx.L.n}`)}}
 for(const k of Object.keys(G.ITEMS)){const nx=G.itemNext(k);if(nx&&!nx.why&&S.usd>nx.L.c*5+200)G.buyItem(k)}
 if(!S.roof&&G.nBiz()>=2&&S.heat>45)G.setRoof(S.ties>=5?'police':'band');
 if(!S.helper&&S.usd>G.helperCost()*80&&G.estIncome()>G.helperCost()*4)G.setHelper(true);
 norm();
 const sum=[];G.processWeek(sum,false);
 sum.forEach(t=>{if(/bad|Завдання виконано|статус/.test(t))out.push(t.replace(/<[^>]+>/g,''))});
 return out};

G.prepWeek=sum=>{const y=yearOf(Math.min(S.w,LAST)),N=G.NEWS[y];S.news=N[(S.w*7+3)%N.length];const ev=G.pickEvent();S.lastEv=ev;
 S.fact=(S.w*13+S.ch.length*7)%G.FACTS.length;S.modal={ev,sum:sum||[],res:null,stage:S.yearSum?'year':'ev'}};
/* ---------- КОЛЕСО ФОРТУНИ ---------- */
G.wheelCost=()=>0;
G.honestB=()=>S.repH>=50?Math.min(.2,(S.repH-50)*.004)*Math.max(0,1-(S.st.dirty||0)/8):0;
G.WHEEL=[
 {id:'thanks',n:`Подяка організаторів`,w:24},
 {id:'cash',n:`Виручка з прилавка`,w:24},
 {id:'stk',n:`Вкладиш`,w:12},
 {id:'goods',n:`Обмін товаром`,w:10},
 {id:'ties',n:`Нові знайомства`,w:10},
 {id:'mood',n:`Свято для дітей`,w:8},
 {id:'order',n:`Нова клієнтка`,w:6},
 {id:'gold',n:`Тиждень ярмарку`,w:3},
 {id:'cert',n:`Грамота «Сумлінний підприємець»`,w:1.6},
 {id:'breath',n:`Нові сили`,w:1},
 {id:'main',n:`Головний приз ярмарку`,w:.6}
];
G.spin=()=>{if(S.wheelW===S.w)return `Ярмарок буває раз на тиждень`;const free=S.flags.freeSpin>0;if(!free&&S.en<1)return `Потрібна 1 сила`;if(free)S.flags.freeSpin--;else S.en--;S.wheelW=S.w;S.st.spins=(S.st.spins||0)+1;S.st.helped=(S.st.helped||0)+(R()<.3?1:0);
 const pool=G.WHEEL.filter(x=>!(x.id==='breath'&&(S.flags.extraEn||0)>=2)&&!(x.id==='gold'&&!G.nBiz())&&!(x.id==='cert'&&S.flags.cert));
 let tot=0;pool.forEach(x=>tot+=x.w*(x.id==='cash'||x.id==='thanks'?1:1+S.repH/200));let r=R()*tot,seg=pool[0];for(const x of pool){r-=x.w*(x.id==='cash'||x.id==='thanks'?1:1+S.repH/200);if(r<=0){seg=x;break}}
 const base=[4,5,6,8,10,12][yi(S.w)];let t;
 switch(seg.id){
  case 'thanks':S.mood+=4;S.repH+=1;t=`Ви допомагали ставити намети й розносили чай. Організатори подякували при всіх. Настрій +4.`;break;
  case 'cash':S.usd+=base*2;t=`Постояли за прилавком ярмарку: виручка ${G.usd(base*2)}.`;break;
  case 'stk':{const st=G.giveSticker();t=`Діти виміняли на ярмарку вкладиш «${G.STK[st][0]}»!`;break}
  case 'goods':{const g=pick(G.availGoods());const q=Math.max(1,Math.round(base*6/G.GOODS[g].p));S.inv[g]+=q;t=`Вигідно обмінялись із селянами з району: ${G.GOODS[g].n} × ${q}.`;break}
  case 'ties':S.ties+=3;t=`За сусіднім прилавком — дружина заступника мера. Зв'язки +3.`;break;
  case 'mood':S.mood+=15;for(const k in S.rel)S.rel[k]+=3;t=`Карусель, цукрова вата, концерт самодіяльності. Діти щасливі. Настрій +15.`;break;
  case 'order':if(S.orders.length<4)newOrder(1.3);S.ties+=1;t=`Клієнтка з ярмарку зробила вигідне замовлення.`;break;
  case 'gold':S.flags.gold=(S.flags.gold||0)+3;t=`ТИЖДЕНЬ ЯРМАРКУ! Вашу справу помітило все місто: три тижні дохід утричі більший.`;break;
  case 'cert':S.flags.cert=1;S.repB+=10;S.ties+=3;S.repH+=5;G.grant('talisman');t=`ГРАМОТА «СУМЛІННИЙ ПІДПРИЄМЕЦЬ»! Мер вручив її на сцені. Ділова репутація +10, люди довіряють більше.`;break;
  case 'breath':S.flags.extraEn=(S.flags.extraEn||0)+1;S.en++;t=`НОВІ СИЛИ! На ярмарку ви знайшли однодумців, які взялися допомагати. +1 сила щотижня — назавжди.`;break;
  case 'main':S.usd+=base*60;S.mood+=15;G.grant('jackpot');t=`ГОЛОВНИЙ ПРИЗ ЯРМАРКУ — за найкращий прилавок! ${G.usd(base*60)} і стрічка через плече.`;break;
 }
 norm();G.log(`Ярмарок у ДК: ${t}`);return {t,seg:G.WHEEL.indexOf(seg),id:seg.id}};

/* ---------- ВКЛАДИШІ «ТУРБО» ---------- */
G.STK=[[`Ferrari Testarossa`,5],[`Lamborghini Countach`,4],[`Porsche 911 Turbo`,5],[`BMW M3`,6],[`Mercedes 190E`,6],[`Audi Quattro`,6],[`Toyota Supra`,6],[`Nissan 300ZX`,6],
 [`Ford Mustang`,6],[`Chevrolet Corvette`,5],[`Dodge Viper`,4],[`Jaguar XJ220`,3],[`Lotus Esprit`,5],[`Aston Martin Virage`,4],[`Mazda RX-7`,6],[`Honda NSX`,5],
 [`Mitsubishi 3000GT`,6],[`Volvo 850`,6],[`Saab 900 Turbo`,6],[`BMW 850i`,5],[`Bugatti EB110`,2],[`McLaren F1`,1.5],[`ЗАЗ «Таврія»`,1.5],[`«Запорожець» 968`,1]];
G.giveSticker=()=>{let tot=0;G.STK.forEach(x=>tot+=x[1]);let r=R()*tot,i=0;for(;i<G.STK.length;i++){r-=G.STK[i][1];if(r<=0)break}i=Math.min(i,G.STK.length-1);
 S.stk[i]=(S.stk[i]||0)+1;G.stkCheck();return i};
G.stkCheck=()=>{const n=Object.keys(S.stk).length;
 if(n>=8&&!S.flags.stk8){S.flags.stk8=1;S.ties+=2;S.newMsg.push(`8 різних вкладишів! Двір заздрить: зв'язки +2.`)}
 if(n>=16&&!S.flags.stk16){S.flags.stk16=1;S.mood+=15;S.newMsg.push(`16 вкладишів! Сашко — найкрутіший у класі: настрій +15.`)}
 if(n>=G.STK.length&&!S.flags.turbo){S.flags.turbo=1;S.en++;G.grant('turbo');S.newMsg.push(`Повна колекція «Турбо»! +1 сила щотижня назавжди.`)}};
G.stkSwap=()=>{const d=Object.keys(S.stk).reduce((a,k)=>a+S.stk[k]-1,0);if(d<3)return `Потрібно 3 дублікати`;let need=3;
 for(const k of Object.keys(S.stk).sort((a,b)=>S.stk[b]-S.stk[a])){while(S.stk[k]>1&&need>0){S.stk[k]--;need--}}
 const missing=G.STK.map((_,i)=>i).filter(i=>!S.stk[i]);if(!missing.length)return `Колекцію вже зібрано`;const i=pick(missing);S.stk[i]=1;G.stkCheck();return {t:`Обміняли три дублікати у дворі на «${G.STK[i][0]}»!`}};

/* ---------- УРОКИ 90-Х ДЛЯ СЬОГОДНІ ---------- */
G.LESSONS=[
 ['inflation',`Інфляція з'їдає готівку`,`Купони втрачали 5–10% вартості щотижня. Хто тримав зарплату в шухляді — бідніть швидше за всіх.`,`Інфляція й сьогодні з'їдає заощадження, хоч і повільніше. Гроші «під матрацом» щороку дешевшають. Порівнюйте ставку депозиту чи дохідність інвестицій з інфляцією: якщо вона нижча — ви втрачаєте.`,s=>s.w>=4&&yearOf(s.w)<1996],
 ['spread',`Комісія обміну`,`Міняла заробляв на різниці між курсом купівлі й продажу.`,`Обмінники, банки й картки теж беруть комісію та спред. 2–4% на кожному обміні за рік складаються у відчутну суму. Порівнюйте курси й не міняйте валюту туди-сюди без потреби.`,s=>s.exW>0],
 ['pyramid',`Ознаки піраміди`,`«Золотий Колос» платив старим вкладникам грошима нових — доки нові не закінчились.`,`Ознаки ті самі й сьогодні: гарантований високий дохід, бонуси за залучення друзів, тиск «встигніть до кінця акції», немає ліцензії. Перевіряйте компанію в реєстрах фінансових регуляторів. Якщо дохід здається надто гарним — найімовірніше, це обман.`,s=>Object.keys(s.pyr).length>0],
 ['pyrdead',`Ризикуйте лише тим, що готові втратити`,`Піраміда лопнула за один день — і гроші разом з нею.`,`У ризиковані активи вкладайте лише ту частину, втрата якої не зруйнує ваше життя. Подушка безпеки й гроші на базові потреби мають лежати окремо.`,s=>Object.values(s.pyr).some(p=>p.dead)],
 ['loan',`Ціна кредиту`,`2,5% на тиждень звучить скромно, але за рік борг зростає більш ніж утричі.`,`Дивіться на реальну річну ставку, а не на «маленький щоденний відсоток». Складні відсотки працюють і проти вас: позичайте на те, що приносить дохід, а не на споживання.`,s=>s.loan>0],
 ['emergency',`Фінансова подушка`,`Без запасів одна погана зима — і сім'я в лікарні.`,`Подушка на 3–6 місяців витрат рятує, коли втрачаєш роботу чи хворієш. Почніть з малого: відкладайте частину кожного доходу ще до того, як почали витрачати.`,s=>s.flags.hpSaved||s.flags.moodSaved],
 ['payback',`Строк окупності`,`Ларьок за $250 з доходом близько $18 на тиждень окупався приблизно за 14 тижнів.`,`Перш ніж вкладатися в бізнес, порахуйте строк окупності: вкладення ÷ чистий прибуток за період. Врахуйте оренду, податки, конкурентів і час, який бізнес забере у вас.`,s=>G.nBiz()>0],
 ['depth',`Глибина ринку`,`Продаєте багато одразу — ціна на базарі падає з кожною одиницею.`,`Великий обсяг одразу продається дешевше: на ринку обмежена кількість покупців за доброю ціною. Розбивайте великі угоди на частини й шукайте кількох покупців.`,s=>s.st.sold>=60],
 ['diversify',`Диверсифікація`,`Криза 1998-го вдарила по тих, хто тримав усе в гривні, ОВДП чи одному банку.`,`Не тримайте всі гроші в одній валюті, одному банку чи одному активі. Диверсифікація нудна, але саме вона рятує в кризу.`,s=>s.flags.crisis||s.flags.bankDead],
 ['network',`Зв'язки — це капітал`,`Кум, сауна, полювання з генералом — у 90-ті зв'язки відкривали двері.`,`Мережа контактів і сьогодні — капітал. Найкраще працює чесний обмін допомогою: спершу давайте, потім просіть. Підтримуйте стосунки, а не лише користуйтеся ними.`,s=>s.ties>=10],
 ['family',`Сім'я — це ресурс`,`Щаслива сім'я дає вам сили, а виснажена — йде.`,`Вигорання реальне. Час із близькими — не втрачений час, а ресурс, з якого ви берете сили на роботу. Плануйте його так само серйозно, як справи.`,s=>s.flags.moodSaved||(s.mood>=85&&s.w>26)],
 ['fraud',`Як не стати жертвою шахраїв`,`«Мерседес» без документів, фальшиві долари, «гарантований дохід».`,`Шахраї тиснуть поспіхом і обіцянками. Перевіряйте документи, не робіть передоплату незнайомцям, нікому не повідомляйте коди з SMS. Будь-яке «тільки сьогодні» — привід зупинитися й подумати.`,s=>s.seen.merc||s.seen.n_scam_deposit||s.seen.certscam||s.seen.fake],
 ['education',`Освіта — найкраща інвестиція`,`Освіта визначала, чи вирвуться діти з бідності.`,`Навчання дає найвищу віддачу: нові навички підвищують дохід усе життя. І це стосується не лише дітей — ваша власна освіта теж.`,s=>s.flags.olya==='student'||s.edu>=75],
 ['honesty',`Репутація накопичується`,`Порядність давала довіру людей і спокій удома.`,`Репутація працює як складні відсотки: будується повільно, а втрачається за один день. Чесність — довгострокова стратегія.`,s=>s.repH>=60],
 ['crime',`Ціна «сірих» схем`,`Швидкі гроші з кримінальним присмаком закінчувались обшуком.`,`«Сірі» схеми можуть дати швидкий прибуток, але штрафи, втрата бізнесу чи свободи з'їдають усю вигоду. Рахуйте ризик, а не лише дохід.`,s=>s.repC>=30],
 ['luck',`Азарт — пастка`,`Наперсточники на базарі завжди вигравали: «переможці» були їхніми братами.`,`Азартні ігри й ставки математично вигідні лише організатору й руйнують сім'ї. Найнадійніший шлях — праця, терпіння й чесність (Приповісті 13:11).`,s=>s.seen.shells],
 ['honest_long',`Чесність — довга гра`,`Хабар давав швидкий результат, але тягнув за собою нові проблеми.`,`Чесний шлях часто повільніший, але стійкіший: репутацію, довіру клієнтів і спокій совісті не купиш. «Добре ім'я цінніше за велике багатство» (Приповісті 22:1).`,s=>(s.st.dirty||0)>=2||s.repH>=70],
 ['giving',`Щедрість`,`Хто допомагав сусідам у 90-ті, той рідко лишався сам у біді.`,`Щедрість — не бізнес-стратегія, а спосіб жити. Плануйте частину доходу на допомогу іншим так само, як плануєте витрати.`,s=>(s.st.helped||0)>=8]
];
G.profile=()=>{const s=S,st=s.st,P=[],wk=Math.max(1,st.weeks||1);
 const idle=(st.idle||0)/Math.max(1,Math.min(wk,156));
 P.push(idle>.35?[`Заощадження`,`Ви часто тримали купони, поки вони знецінювались. Сьогодні це аналог грошей «під матрацом» при інфляції: шукайте, де гроші хоча б не дешевшають.`]:[`Заощадження`,`Ви вміло захищали гроші від інфляції. Зберігайте цю звичку й у житті.`]);
 P.push(st.pyrIn?[`Ризик`,`Ви вкладали в піраміди. Пам'ятайте ознаки: надто високий гарантований дохід і гроші нових учасників.`]:[`Ризик`,`Ви оминули піраміди. Скептицизм до «гарантованих» прибутків — цінна навичка.`]);
 P.push(G.nBiz()>=3||s.bank>0?[`Диверсифікація`,`Кілька джерел доходу — ваша сильна сторона.`]:[`Диверсифікація`,`Більшість доходу йшла з одного джерела. Подумайте, як мати кілька незалежних.`]);
 const am=(st.moodSum||0)/wk;
 P.push(am>=65?[`Баланс`,`Сім'я була щаслива. Ви знайшли рівновагу між справами й домом.`]:[`Баланс`,`Настрій сім'ї був низький (у середньому ${Math.round(am)}). У житті це вигорання — плануйте час для близьких.`]);
 if(s.flags.hadLoan)P.push([`Борги`,s.loan>0?`Ви завершили з боргом. Складні відсотки працюють проти позичальника.`:`Ви брали кредит і повернули його — головне, щоб він працював на дохід.`]);
 return P};

/* ---------- ДОСЯГНЕННЯ ---------- */
G.ACH=[
 ['first',`Перший тиждень`,`Пережити перший тиждень.`,s=>s.w>=2],
 ['socks',`Шкарпетковий магнат`,`Продати 100 пар шкарпеток.`,s=>s.st.socks>=100],
 ['shuttle',`Човник`,`5 закордонних поїздок.`,s=>s.st.trips>=5],
 ['shuttle20',`Король кордонів`,`20 закордонних поїздок.`,s=>s.st.trips>=20],
 ['million',`Купоно-мільйонер`,`Мати 1 000 000 крб готівкою.`,s=>s.w<REFORM&&s.cash>=1e6],
 ['billion',`Купоно-мільярдер`,`Мати 1 000 000 000 крб готівкою.`,s=>s.w<REFORM&&s.cash>=1e9],
 ['usd1k',`Заначка`,`Мати $1 000 готівкою.`,s=>s.usd>=1000],
 ['usd10k',`Валютний резерв`,`Мати $10 000 готівкою.`,s=>s.usd>=10000],
 ['usd50k',`Валіза доларів`,`Мати $50 000 готівкою.`,s=>s.usd>=50000],
 ['pyrEscape',`Вийшов вчасно`,`Забрати гроші з піраміди з прибутком.`],
 ['pyrVictim',`Жертва піраміди`,`Втратити вклад у піраміді.`],
 ['potato',`Картопляний король`,`Накопати 40+ пайків за раз.`,s=>s.st.maxHarvest>=40],
 ['kiosk',`Своя справа`,`Відкрити першу справу.`],
 ['empire',`Імперія`,`5 різних справ одночасно.`],
 ['top',`На вершині`,`Прокачати справу до найвищого рівня.`],
 ['roof',`Під дахом`,`Домовитися про «кришу».`],
 ['brave',`Сміливець`,`Послати рекетирів і вціліти.`],
 ['orders10',`Надійний постачальник`,`Виконати 10 замовлень.`,s=>s.st.orders>=10],
 ['orders30',`Логістичний геній`,`Виконати 30 замовлень.`,s=>s.st.orders>=30],
 ['y1993',`Пережив 1993-й`,`Дожити до 1994 року.`,s=>s.w>52],
 ['grn',`Гривня!`,`Дожити до грошової реформи.`,s=>s.w>=REFORM],
 ['win',`Пережив 90-ті`,`Дожити до 1999 року.`],
 ['newukr',`Новий українець`,`Фінал зі статком $50 000+.`],
 ['honest',`Чесна людина`,`Фінал з порядністю 80+.`],
 ['boss',`Авторитет`,`Кримінальна репутація 80+.`,s=>s.repC>=80],
 ['prison',`Казенний дім`,`Потрапити за ґрати.`],
 ['director',`Червоний директор`,`Стати директором заводу.`],
 ['deputy',`Слуга громади`,`Стати депутатом міськради.`],
 ['greencard',`Американська мрія`,`Виграти грін-карту.`],
 ['student',`Розумниця`,`Оля вступила без хабаря.`],
 ['coder',`Програміст`,`Сашко заробляє на комп'ютерах.`],
 ['family',`Міцна сім'я`,`Фінал з настроєм сім'ї 80+.`],
 ['hardcore',`Хардкор`,`Пережити 90-ті на «Хардкорі».`],
 ['crimea',`Море!`,`Вивезти сім'ю в Крим.`],
 ['ovdp',`Жертва ОВДП`,`Втратити гроші в кризу 1998-го.`],
 ['prophet',`Валютний пророк`,`Зустріти кризу 1998-го з 80% статку в доларах.`],
 ['flat',`Квартирне питання`,`Купити квартиру в центрі.`],
 ['nodebt',`Кредит закрито`,`Взяти й повернути кредит.`],
 ['jv',`Спільне підприємство`,`Заробити з американським партнером.`],
 ['all5',`П'ять доль`,`Пройти гру всіма п'ятьма героями.`],
 ['goals10',`Цілеспрямований`,`Виконати 10 завдань.`],
 ['goals30',`Машина результатів`,`Виконати 30 завдань.`],
 ['oligarch',`Олігарх`,`Досягти статусу «Олігарх».`],
 ['network',`Сірий кардинал`,`Набрати 60 зв'язків.`,s=>s.ties>=60],
 ['ties20',`Впливова людина`,`Набрати 20 зв'язків.`,s=>s.ties>=20],
 ['cottage',`Котедж`,`Купити котедж за містом.`],
 ['items15',`Повна хата`,`15 покупок для дому.`],
 ['helper',`Права рука`,`Найняти помічника.`],
 ['biz10',`Магнат`,`10 різних справ одночасно.`],
 ['treasure',`Скарб`,`Знайти скарб на дачі.`,null,1],
 ['egg_logo',`Археолог`,`Знайти заначку діда.`,null,1],
 ['egg_window',`Сімейний скарб`,`Достукатися до своєї родини.`,null,1],
 ['future',`Лист із майбутнього`,`Отримати лист від себе.`,null,1],
 ['ufo',`Вони серед нас`,`Побачити НЛО.`,null,1],
 ['jackpot',`Найкращий прилавок`,`Отримати головний приз ярмарку.`,null,1],
 ['talisman',`Сумлінний підприємець`,`Отримати грамоту на ярмарку.`],
 ['dream',`Мрія`,`Здійснити особисту мрію персонажа.`],
 ['cleanhands',`Чесний хліб`,`Пройти кампанію без жодного хабаря чи темної оборудки.`],
 ['legacy',`Добре ім'я`,`Допомогти 30 людям за гру.`,s=>(s.st.helped||0)>=30],
 ['church',`Громада`,`Пройти сюжетну лінію церкви до кінця.`,null,1],
 ['zhora',`Друге життя`,`Допомогти Жорі змінитися.`,null,1],
 ['turbo',`Колекціонер`,`Зібрати всі вкладиші «Турбо».`],
 ['stk12',`Пів колекції`,`Зібрати 12 різних вкладишів.`,s=>Object.keys(s.stk||{}).length>=12],
 ['sprint',`Спринтер`,`Пройти спринт або виклик дня.`],
 ['daily',`Виклик прийнято`,`Завершити виклик дня.`],
 ['w_gal',`Човничка`,`Пройти гру за Галину.`],['w_nat',`Бухгалтерка`,`Пройти гру за Наталю.`],['w_les',`Перукарка`,`Пройти гру за Лесю.`],
 ['rel80',`Тепла родина`,`Усі стосунки на 80+.`,s=>s.rel&&Object.values(s.rel).every(v=>v>=80)],
 ['cozy',`Затишок`,`Облаштувати дім: килим, квіти й штори.`,s=>s.decor&&s.decor.rug&&s.decor.fl&&s.decor.cur],
 ['kyiv',`Підкорити столицю`,`Переїхати до Києва.`],['odesa',`Одеса-мама`,`Переїхати до Одеси.`],['baby',`Поповнення`,`Зустріти нового члена сім'ї.`],
 ['story',`Історія завершена`,`Пройти гру в режимі «Історія».`],
 ['lessons',`Уроки засвоєно`,`Відкрити всі уроки 90-х.`],
 ['net20',`Нетворкер`,`20 разів попрацювати з нетворком.`,s=>s.st.net>=20],
 ['w_eng',`Інженер`,`Пройти гру за Миколу.`],['w_tch',`Вчителька`,`Пройти гру за Ірину.`],['w_box',`Боксер`,`Пройти гру за Віталія.`],
 ['w_frm',`Колгоспник`,`Пройти гру за Петра.`],['w_cop',`Кооператор`,`Пройти гру за Олега.`]
];

/* ---------- ФІНАЛ ---------- */
G.ending=()=>{
 const s=S,w=G.worth(),f=s.flags,c=G.CHARS[s.ch];
 let t,x;
 if(s.over==='hp'){t=`Лікарня`;x=`Здоров'я сім'ї не витримало голоду й холоду. 90-ті ламали й сильніших.`}
 else if(s.over==='mood'){t=`Сім'я поїхала до мами`;x=`Одного ранку на столі записка: «Поїхали з дітьми до мами в село. Подумай». Сім'я — головний ресурс. Ви його втратили.`}
 else if(s.over==='prison'){t=`Казенний дім`;x=`Суд був швидким. Адвокат — дорогим. Сім'я носить передачі. Вийдете вже в іншій країні — у 2000-х.`}
 else if(s.over==='emig'){t=`Американська мрія`;x=`Аеропорт «Бориспіль», чотири валізи, сльози бабусі Ганни. Попереду — Чикаго, мийка посуду і нове життя. Статок у кишені: ${G.usd(w)}.`}
 else{
  if(f.director){t=`Червоний директор`;x=`Ви — господар «Червоного Молота». Завод працює, люди отримують зарплату грошима. Не шкарпетками.`}
  else if(f.deputy&&s.repC<60){t=`Депутат`;x=`Мандат міськради, кабінет із фікусом і власний водій. Тепер ви вирішуєте, кому відкривати ларьки.`}
  else if(s.repC>=80&&s.repC>s.repH){t=`Авторитет`;x=`Вас знають усі. Шанують — більшість. Бояться — решта. Спите з пістолетом під подушкою.`}
  else if(w>=500000){t=`Олігарх`;x=`Банк, заправки, торговий центр і депутати на зарплаті. Ви не пережили 90-ті — ви їх купили.`}
  else if(w>=120000){t=`Магнат`;x=`Десяток справ, своя людина в кожному кабінеті й ранкова пробіжка з охоронцем. Ви — один з тих, хто тримає місто.`}
  else if(w>=50000){t=`Новий українець`;x=`Малиновий піджак, «Мерседес» і рахунок за кордоном. Ви пройшли 90-ті на самий верх.`}
  else if(w>=15000){t=`Бізнесмен`;x=`Справи працюють, податкова «своя», діти вчаться. Ви — середній клас, якого в країні майже немає.`}
  else if(w>=4000){t=`Кооператор`;x=`Своя справа годує сім'ю. 1999-й зустрічаєте з планами, а не зі страхом.`}
  else if(w>=800){t=`Міцний середняк`;x=`Заначка під матрацом, повний погріб і сусіди, що просять позичити. Ви пройшли 90-ті з плюсом.`}
  else{t=`Вижили`;x=`Без бізнесу й заначок, але всі живі й разом. Мільйони українців пройшли 90-ті саме так.`}
 }
 const fates=[];
 const ol=f.olya;
 fates.push(`Оля: `+(f.olyaCanada?`вчиться в Торонто, дзвонить щонеділі.`:ol==='student'?`студентка університету, вступила сама.`:ol==='bribe'?`студентка (за $600 у конверті).`:ol==='market'?`торгує на ринку, мріє про власний магазин.`:s.w>180?`шукає себе.`:`ще школярка.`));
 fates.push(`Сашко: `+(f.coder?`програміст — робить сайти для американців.`:f.sasha==='bad'?`стоїть на обліку в міліції.`:f.sasha==='sport'?`кандидат у майстри спорту з боксу.`:s.edu>=60?`відмінник, мріє про інститут.`:`звичайний школяр.`));
 const spH=s.rel?Math.round((s.mood+s.rel.sp)/2):s.mood;
 fates.push(`${c.spouse}: `+(spH>=70?`у домі щастя — каже, найкращі роки попереду.`:spH>=35?`втома, але поруч.`:`мовчання за вечерею. Дуже багато мовчання.`));
 if(s.mode!=='full'&&s.over==='win'){t=`1993-й пройдено: «${G.RANKS[s.rank][1]}»`;x=`Ви пережили рік гіперінфляції. Статок ${G.usd(w)}. ${w>=5000?'Для 1993-го це фантастика!':w>=1500?'Дуже гідно для такого року.':w>=500?'Непогано: сім\'я сита, а заначка є.':'Головне — вижили.'}`}
 if(f.baby)fates.push(`Найменший: росте всім на радість — головний скарб 90-х.`);
 if(s.city&&s.city!=='home')fates.push(`Місто: ${G.cityR().n} стало вашим домом.`);
 if(s.career==='civil')fates.push(`Кар'єра: держслужба — стабільність і вплив.`);
 if(f.olyaDesign)fates.push(`Оля мріє про власний будинок моди.`);
 const dirty=s.st.dirty||0,helped=s.st.helped||0,relAvg=s.rel?Math.round(Object.values(s.rel).reduce((a,b)=>a+b,0)/Object.keys(s.rel).length):s.mood;const famH=Math.round((relAvg+s.mood)/2);
 const legacy=[];
 legacy.push(helped>=20?`Ви допомогли ${helped} людям. Про вас кажуть: «Там завжди відчинені двері».`:helped>=8?`Ви допомогли ${helped} людям — і вони це пам'ятають.`:`Добрих справ було небагато (${helped}). 90-ті змушували думати про своїх — але не тільки про них.`);
 legacy.push(dirty===0?`Жодного хабаря, жодної темної оборудки. Ваш хліб — чесний.`:dirty<=3?`Кілька разів ви поступились совістю (${dirty}). Ви це пам'ятаєте.`:`Темних оборудок було багато (${dirty}). Гроші лишились, а спокій — ні.`);
 legacy.push(famH>=70?`Сім'я поруч і щаслива.`:famH>=45?`Сім'я поруч, хоч часу на неї бракувало (стосунки ${relAvg}).`:`Діти виросли, поки ви працювали: стосунки ${relAvg}. Гроші цього не повернуть.`);
 if(f.church)legacy.push(f.baptized?`Ви знайшли віру й громаду, яка стала другою сім'єю.`:`Громада з домашньої групи стала для вашої сім'ї опорою в найважчі роки.`);
 if(f.zhora)legacy.push(`Жора, якому колись усі відмовили, тепер сам допомагає іншим вибратися з біди.`);
 const honor=dirty===0&&s.repH>=70&&s.over==='win'&&s.mode==='full';
 const D=G.DREAMS&&G.DREAMS[s.ch],dreamOk=D&&(s.dream===1||G.dreamP()>=1);
 if(D)legacy.unshift(dreamOk?`Мрія «${D.n}» здійснилась.`:`Мрія «${D.n}» лишилась мрією (${Math.round(G.dreamP()*100)}%).`);
 const score=Math.round(w+s.repH*80+relAvg*40+s.edu*25+helped*300-dirty*800+(honor?20000:0)+(dreamOk?15000:0)+(f.director?5000:0)+(f.deputy?3000:0));
 const ach=[];
 if(s.over==='win'&&s.mode!=='full'){ach.push('sprint');if(s.mode==='daily')ach.push('daily')}
 if(s.over==='win'&&s.story)ach.push('story');
 if(honor)ach.push('cleanhands');if(dreamOk)ach.push('dream');
 if(s.over==='win'&&s.mode==='full'){ach.push('win','w_'+s.ch);if(w>=50000)ach.push('newukr');if(s.repH>=80)ach.push('honest');if(s.mood>=80)ach.push('family');if(s.dif===2)ach.push('hardcore')}
 if(s.over==='prison')ach.push('prison');
 return {t,x,fates,score,worth:w,ach,legacy,honor,helped,dirty};
};
})(typeof window!=='undefined'?window:globalThis);
