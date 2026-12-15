/* КУПОН '93 — векторна графіка: портрети й сцени (плакатний стиль 90-х) */
(function(root){
'use strict';
const G=root.G;
const A=G.ART={};
let uid=0;

/* ===================== ПОРТРЕТИ ===================== */
const SK={a:'#f1c7a3',b:'#e2ae86',c:'#c98f68',d:'#f6d5bb'};
const SH={a:'#d9a684',b:'#c8916c',c:'#a8714f',d:'#e3b99a'};
const hair=(st,c)=>{switch(st){
 case 'short':return `<path d="M39 52 Q37 25 60 24 Q83 25 81 52 Q79 38 70 35 Q60 40 48 36 Q41 40 39 52Z" fill="${c}"/>`;
 case 'grey':return `<path d="M39 50 Q38 28 60 27 Q82 28 81 50 Q78 39 60 37 Q42 39 39 50Z" fill="${c}"/><path d="M38 48 Q36 58 40 62 L41 50Z M82 48 Q84 58 80 62 L79 50Z" fill="${c}"/>`;
 case 'shaved':return `<path d="M40 48 Q40 27 60 27 Q80 27 80 48 Q76 33 60 32 Q44 33 40 48Z" fill="${c}" opacity=".55"/>`;
 case 'slick':return `<path d="M39 50 Q36 24 60 23 Q85 23 81 50 Q80 34 66 31 Q52 30 46 36 Q41 41 39 50Z" fill="${c}"/><path d="M50 29 Q62 25 74 30" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>`;
 case 'bun':return `<circle cx="60" cy="21" r="9" fill="${c}"/><path d="M38 54 Q36 26 60 26 Q84 26 82 54 Q80 38 60 36 Q40 38 38 54Z" fill="${c}"/>`;
 case 'bob':return `<path d="M36 66 Q32 24 60 23 Q88 24 84 66 L78 68 Q80 44 72 38 Q62 44 46 38 Q40 46 42 68Z" fill="${c}"/>`;
 case 'perm':{let s='';[[40,44],[38,54],[40,64],[44,34],[52,28],[60,26],[68,28],[76,34],[80,44],[82,54],[80,64],[47,40],[73,40]].forEach(([x,y],i)=>s+=`<circle cx="${x}" cy="${y}" r="${i>10?6:7.5}" fill="${c}"/>`);return s}
 case 'big90':return `<path d="M32 70 Q26 30 50 20 Q62 14 74 20 Q96 30 88 70 Q86 78 80 74 Q84 46 74 36 Q64 46 46 40 Q38 50 40 74 Q34 78 32 70Z" fill="${c}"/><path d="M46 40 Q56 30 74 36 Q66 32 60 31Z" fill="#fff" opacity=".2"/>`;
 case 'pony':return `<path d="M80 40 Q96 50 90 76 Q86 62 80 56Z" fill="${c}"/><path d="M38 56 Q36 25 60 24 Q84 25 82 56 Q80 40 66 36 Q54 42 44 38 Q40 44 38 56Z" fill="${c}"/>`;
 case 'boy':return `<path d="M38 54 Q35 26 60 24 Q85 26 82 54 Q80 40 72 37 L68 42 L62 36 L56 42 L50 36 L44 41 Q40 45 38 54Z" fill="${c}"/>`;
 case 'kerchief':return `<path d="M34 62 Q32 22 60 21 Q88 22 86 62 L80 64 Q82 36 60 34 Q38 36 40 64Z" fill="${c}"/><path d="M42 64 L36 82 L50 70Z M78 64 L84 82 L70 70Z" fill="${c}"/><g fill="#fff" opacity=".55"><circle cx="50" cy="30" r="2"/><circle cx="62" cy="27" r="2"/><circle cx="73" cy="31" r="2"/><circle cx="44" cy="44" r="2"/><circle cx="78" cy="46" r="2"/></g>`;
 case 'messy':return `<path d="M38 54 Q32 24 58 22 Q88 22 82 54 Q82 44 76 40 L74 46 L68 38 L62 44 L56 37 L50 44 L45 39 Q40 46 38 54Z" fill="${c}"/>`;
 default:return '';
}};
const hat=(st,c)=>st==='cap'?`<path d="M36 44 Q38 24 60 23 Q82 24 84 44Z" fill="${c}"/><path d="M34 44 Q60 36 92 46 Q90 50 84 48 Q60 42 36 48Z" fill="${c}" opacity=".85"/><path d="M60 23 L60 44" stroke="#000" stroke-opacity=".15"/>`
 :st==='ushanka'?`<path d="M36 48 Q36 20 60 19 Q84 20 84 48Z" fill="${c}"/><rect x="33" y="44" width="54" height="9" rx="4" fill="#6b5a48"/><path d="M34 50 L30 72 L40 70 L40 52Z M86 50 L90 72 L80 70 L80 52Z" fill="#6b5a48"/>`:'';
const cloth=(st,c,c2)=>{const base=`<path d="M12 120 Q14 94 40 87 L52 84 L68 84 L80 87 Q106 94 108 120Z" fill="${c}"/>`;
 switch(st){
 case 'shirt':return base+`<path d="M50 84 L60 98 L70 84 L66 82 L60 90 L54 82Z" fill="${c2||'#f3efe6'}"/><path d="M24 104 L96 104 M24 112 L96 112 M36 92 L36 120 M84 92 L84 120" stroke="#000" stroke-opacity=".12"/>`;
 case 'overall':return base+`<path d="M50 84 L60 96 L70 84Z" fill="#f3efe6"/><rect x="44" y="96" width="32" height="24" fill="${c2}"/><path d="M44 96 L40 86 M76 96 L80 86" stroke="${c2}" stroke-width="5"/><rect x="66" y="100" width="2" height="9" fill="#c8231a"/>`;
 case 'cardigan':return base+`<path d="M52 84 L60 104 L68 84Z" fill="${c2}"/><path d="M60 104 L60 120" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/><circle cx="64" cy="110" r="1.6" fill="#fff"/><circle cx="64" cy="117" r="1.6" fill="#fff"/>`;
 case 'track':return base+`<path d="M60 86 L60 120" stroke="#ddd" stroke-width="2"/><path d="M52 84 Q60 92 68 84" fill="none" stroke="${c2}" stroke-width="5"/><path d="M22 120 Q22 98 40 90 M98 120 Q98 98 80 90" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/>`;
 case 'vatnik':return base+`<path d="M50 84 L60 94 L70 84" fill="${c2}"/><path d="M18 100 L102 100 M16 110 L104 110 M60 94 L60 120" stroke="#000" stroke-opacity=".22"/>`;
 case 'leather':return base+`<path d="M50 84 L60 104 L70 84Z" fill="#f3efe6"/><path d="M58 90 L62 90 L64 110 L60 114 L56 110Z" fill="${c2}"/><path d="M50 84 L40 104 L52 100 Z M70 84 L80 104 L68 100Z" fill="#000" opacity=".25"/>`;
 case 'puffer':return base+`<path d="M18 98 Q60 104 102 98 M16 108 Q60 114 104 108" stroke="#000" stroke-opacity=".2" fill="none" stroke-width="1.5"/><path d="M48 84 Q60 94 72 84 L72 80 L48 80Z" fill="${c2}"/><path d="M82 90 L48 120" stroke="#5b3c8c" stroke-width="7"/><path d="M82 90 L48 120" stroke="#e9e3f2" stroke-width="7" stroke-dasharray="3 3"/>`;
 case 'blazer':return base+`<path d="M52 84 L60 100 L68 84Z" fill="${c2||'#f3efe6'}"/><path d="M52 84 L44 108 L56 96Z M68 84 L76 108 L64 96Z" fill="#000" opacity=".22"/><circle cx="60" cy="110" r="1.8" fill="#000" opacity=".35"/>`;
 case 'smock':return base+`<path d="M50 84 L60 96 L70 84Z" fill="${c2}"/><rect x="66" y="100" width="14" height="10" rx="2" fill="#000" opacity=".15"/><path d="M70 98 L76 106 M76 98 L70 106" stroke="#d9d9d9" stroke-width="1.6"/><circle cx="70" cy="98" r="1.6" fill="none" stroke="#d9d9d9"/><circle cx="76" cy="98" r="1.6" fill="none" stroke="#d9d9d9"/>`;
 case 'dress':return base+`<path d="M48 84 Q60 98 72 84" fill="${c2}"/><g fill="#fff" opacity=".5"><circle cx="34" cy="104" r="2"/><circle cx="50" cy="112" r="2"/><circle cx="72" cy="108" r="2"/><circle cx="88" cy="104" r="2"/></g>`;
 case 'school':return base+`<path d="M50 84 L60 94 L70 84Z" fill="#f3efe6"/><path d="M57 92 L63 92 L61 104 L59 104Z" fill="#c8231a"/>`;
 default:return base;
}};
const mouth=(m,f)=>m>0?`<path d="M52 69 Q60 ${f?75:76} 68 69" stroke="#7a3b2e" stroke-width="2.2" fill="${m>1?'#fff':'none'}" stroke-linecap="round"/>`
 :m<0?`<path d="M53 73 Q60 68 67 73" stroke="#7a3b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
 :`<path d="M54 71 L66 71" stroke="#7a3b2e" stroke-width="2.2" stroke-linecap="round"/>`;
const OL='stroke="#2b2128" stroke-width="1.7" stroke-linejoin="round"';
const FACE={round:f=>`M40 52 Q40 ${f?82:84} 60 ${f?86:87} Q80 ${f?82:84} 80 52 Q80 30 60 30 Q40 30 40 52Z`,
 long:()=>`M42 50 Q41 86 60 91 Q79 86 78 50 Q78 28 60 28 Q42 28 42 50Z`,
 square:()=>`M39 50 L40 76 Q45 89 60 89 Q75 89 80 76 L81 50 Q81 29 60 29 Q39 29 39 50Z`,
 heart:()=>`M40 50 Q41 76 60 87 Q79 76 80 50 Q80 30 60 30 Q40 30 40 50Z`,
 wide:()=>`M37 54 Q38 84 60 87 Q82 84 83 54 Q82 31 60 31 Q38 31 37 54Z`};
const NOSE={s:sh=>`<path d="M60 57 L58 63 Q60 65 62 63" stroke="${sh}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
 m:sh=>`<path d="M60 55 L57 64 Q60 66 63 64" stroke="${sh}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
 b:sh=>`<path d="M60 53 Q56 62 55 64 Q60 68 65 64 Q64 62 61 56" stroke="${sh}" stroke-width="1.8" fill="${sh}" fill-opacity=".35" stroke-linecap="round"/>`,
 h:sh=>`<path d="M58 53 Q64 58 64 63 Q61 66 57 64" stroke="${sh}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`};
A.face=(p,mood)=>{const id='pf'+(uid++),m=mood==null?1:mood,sk=SK[p.sk||'a'],sh=SH[p.sk||'a'];
 const bw=p.bw||2.6,brow=m<0?`<path d="M45 47 L54 49 M75 47 L66 49" stroke="${p.bc||p.hc}" stroke-width="${bw}" stroke-linecap="round"/>`:`<path d="M45 47 Q49 45 54 47 M66 47 Q71 45 75 47" stroke="${p.bc||p.hc}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
 const ey=p.ey||'dot',dl=(uid*1.7%5).toFixed(1);
 const eye=x=>ey==='almond'?`<path d="M${x-4.5} 55 Q${x} 50.5 ${x+4.5} 55 Q${x} 58.5 ${x-4.5} 55Z" fill="#fff"/><circle cx="${x}" cy="55" r="2.3" fill="#2a2230"/>`:ey==='narrow'?`<path d="M${x-4} 55.5 Q${x} 53 ${x+4} 55.5" stroke="#2a2230" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:`<ellipse cx="${x}" cy="55" rx="${p.f?2.6:2.4}" ry="${p.f?3.2:2.8}" fill="#2a2230"/><circle cx="${x+.9}" cy="54" r=".8" fill="#fff"/>`;
 const eyes=`<g class="eyes" style="animation-delay:-${dl}s">${eye(50)}${eye(70)}${p.f&&ey!=='narrow'?`<path d="M46 53 L44 51 M74 53 L76 51" stroke="#2a2230" stroke-width="1.4"/>`:''}${p.bags?`<path d="M46 60 Q50 62 54 60 M66 60 Q70 62 74 60" stroke="${sh}" stroke-width="1.2" fill="none"/>`:''}</g>`;
 let acc='';const a=p.acc||[];
 if(a.includes('stache'))acc+=`<path d="M49 66 Q60 61 71 66 Q66 69 60 67 Q54 69 49 66Z" fill="${p.mc||p.hc}"/>`;
 if(a.includes('glasses'))acc+=`<g fill="none" stroke="#3a3438" stroke-width="1.8"><rect x="42" y="50" width="15" height="11" rx="4"/><rect x="63" y="50" width="15" height="11" rx="4"/><path d="M57 55 L63 55"/></g>`;
 if(a.includes('scar'))acc+=`<path d="M73 43 L77 50" stroke="#a65a48" stroke-width="1.6"/>`;
 if(a.includes('nose2'))acc+=`<path d="M58 57 Q62 61 59 64" stroke="${sh}" stroke-width="2" fill="none"/>`;
 if(a.includes('lines'))acc+=`<path d="M44 61 Q46 63 47 61 M73 61 Q74 63 76 61 M50 41 L70 41" stroke="${sh}" stroke-width="1.2" fill="none"/>`;
 if(a.includes('lips'))acc+=`<path d="M53 70 Q60 74 67 70 Q60 72 53 70Z" fill="#c2455a" opacity=".8"/>`;
 if(a.includes('ear'))acc+=`<circle cx="37" cy="64" r="2.4" fill="#f2c230"/><circle cx="83" cy="64" r="2.4" fill="#f2c230"/>`;
 if(a.includes('beads'))acc+=`<path d="M46 88 Q60 100 74 88" stroke="#f3efe6" stroke-width="3" stroke-dasharray=".1 5" stroke-linecap="round" fill="none"/>`;
 if(a.includes('chain'))acc+=`<path d="M48 88 Q60 98 72 88" stroke="#e0b030" stroke-width="2" fill="none"/>`;
 if(a.includes('blush'))acc+=`<circle cx="45" cy="64" r="4" fill="#e88" opacity=".35"/><circle cx="75" cy="64" r="4" fill="#e88" opacity=".35"/>`;
 if(a.includes('stubble'))acc+=`<path d="M42 66 Q60 90 78 66 Q76 80 60 84 Q44 80 42 66Z" fill="#3a3038" opacity=".18"/>`;
 if(a.includes('freck'))acc+=`<g fill="#b0704a" opacity=".55"><circle cx="46" cy="63" r=".9"/><circle cx="49" cy="65" r=".9"/><circle cx="44" cy="66" r=".9"/><circle cx="74" cy="63" r=".9"/><circle cx="71" cy="65" r=".9"/><circle cx="76" cy="66" r=".9"/></g>`;
 if(a.includes('mole'))acc+=`<circle cx="70" cy="70" r="1.2" fill="#5a3a2a"/>`;
 if(a.includes('pen'))acc+=`<rect x="28" y="96" width="2.4" height="10" fill="#2a4f7a"/>`;
 return `<svg viewBox="0 0 120 120" class="pt" role="img" aria-label="${p.n||''}"><defs><clipPath id="${id}"><circle cx="60" cy="60" r="60"/></clipPath></defs><g clip-path="url(#${id})">
 <rect width="120" height="120" fill="${p.bg||'#5b3c8c'}"/><circle cx="60" cy="60" r="44" fill="#fff" opacity=".08"/>
 ${p.back||''}<g ${OL}>${cloth(p.cl,p.cc,p.cc2)}</g><path d="M51 74 L51 88 Q60 94 69 88 L69 74Z" fill="${sh}" ${OL}/>
 ${p.h==='big90'||p.h==='bob'||p.h==='pony'||p.h==='perm'?`<g ${OL}>${hair(p.h,p.hc)}</g>`:''}
 <ellipse cx="38" cy="58" rx="4" ry="6" fill="${sh}" ${OL}/><ellipse cx="82" cy="58" rx="4" ry="6" fill="${sh}" ${OL}/>
 <path d="${(FACE[p.fs]||FACE.round)(p.f)}" fill="${sk}" ${OL}/>
 ${p.age?`<path d="M44 74 Q60 88 76 74" stroke="${sh}" stroke-width="1.2" fill="none"/>`:''}
 ${(NOSE[p.ns]||NOSE.m)(sh)}
 ${eyes}${brow}${mouth(m,p.f)}${acc}
 ${p.h!=='big90'&&p.h!=='bob'&&p.h!=='pony'&&p.h!=='perm'?`<g ${OL}>${hair(p.h,p.hc)}</g>`:p.h==='big90'?`<path d="M44 42 Q56 30 76 38 Q66 34 60 34 Q50 34 44 42Z" fill="${p.hc}"/>`:''}
 ${p.h==='bob'?`<path d="M40 54 Q38 29 60 29 Q82 29 80 54 Q78 42 70 40 Q60 46 44 41 Q41 46 40 54Z" fill="${p.hc}"/><path d="M37 50 Q36 64 40 72 L42 56Z M83 50 Q84 64 80 72 L78 56Z" fill="${p.hc}"/>`:p.h==='pony'?`<path d="M40 54 Q39 30 60 29 Q81 30 80 50 Q72 36 56 40 Q46 42 40 54Z" fill="${p.hc}"/>`:''}
 <g ${OL}>${hat(p.hat,p.htc)}</g></g><circle cx="60" cy="60" r="58.5" fill="none" stroke="#2b2128" stroke-width="3"/></svg>`};

A.P={
 eng:{n:`Микола`,fs:'square',ns:'b',bags:1,bw:3.2,sk:'b',h:'grey',hc:'#8b8580',bc:'#5f5953',acc:['stache','lines','pen'],mc:'#6f6863',cl:'overall',cc:'#4a6f99',cc2:'#3c5c82',bg:'#2f5d8a',age:1},
 tch:{n:`Ірина`,fs:'heart',ns:'s',ey:'almond',f:1,sk:'d',h:'bun',hc:'#5b3a26',acc:['glasses','beads','lips'],cl:'cardigan',cc:'#8a4a6b',cc2:'#f3efe6',bg:'#b8860b'},
 box:{n:`Віталій`,fs:'wide',ns:'h',ey:'narrow',bw:3.4,sk:'b',h:'shaved',hc:'#3a2f2a',acc:['scar','nose2','stubble'],cl:'track',cc:'#24408f',cc2:'#1a2f6b',bg:'#c8231a'},
 frm:{n:`Петро`,fs:'long',ns:'b',bw:3,sk:'c',h:'short',hc:'#6b4a2e',acc:['stache','lines'],mc:'#5a3c22',cl:'vatnik',cc:'#5d6b45',cc2:'#3e4a2c',bg:'#7a9a3a',hat:'cap',htc:'#4a4f58',age:1},
 cop:{n:`Олег`,fs:'long',ns:'m',ey:'narrow',sk:'a',h:'slick',hc:'#2a2422',acc:['chain'],cl:'leather',cc:'#2b2b30',cc2:'#a3243a',bg:'#5b3c8c'},
 gal:{n:`Галина`,fs:'round',ns:'s',ey:'almond',f:1,sk:'a',h:'perm',hc:'#8a3f22',acc:['ear','lips','blush'],cl:'puffer',cc:'#b44a2f',cc2:'#e8d9c4',bg:'#1f7a7a'},
 nat:{n:`Наталя`,fs:'long',ns:'s',f:1,sk:'d',h:'bob',hc:'#2e2626',acc:['lips','ear','glasses','mole'],cl:'blazer',cc:'#3c4a5e',cc2:'#f3efe6',bg:'#6b6f7a'},
 les:{n:`Леся`,fs:'heart',ns:'s',ey:'almond',f:1,sk:'a',h:'big90',hc:'#c23a6a',acc:['ear','lips','blush'],cl:'smock',cc:'#2fa39a',cc2:'#f3efe6',bg:'#f2a03a'},
 // сім'я та NPC
 spM:{n:`чоловік`,sk:'b',h:'short',hc:'#4a3a2c',acc:['stubble'],cl:'shirt',cc:'#7a6a4a',bg:'#6b8aa8'},
 spF:{n:`дружина`,f:1,sk:'d',h:'bob',hc:'#7a4a2c',acc:['lips','ear'],cl:'dress',cc:'#a84a5a',cc2:'#f3efe6',bg:'#d79a6a'},
 ol:{n:`Оля`,fs:'heart',ns:'s',f:1,sk:'d',h:'pony',hc:'#c49a4a',acc:['ear','blush'],cl:'dress',cc:'#3a8a9a',cc2:'#f3efe6',bg:'#e0c060'},
 sa:{n:`Сашко`,fs:'round',ns:'s',sk:'d',h:'messy',hc:'#8a5a2a',acc:['blush','freck'],cl:'school',cc:'#33476b',bg:'#58a85a'},
 gr:{n:`бабуся Ганна`,fs:'wide',ns:'b',ey:'narrow',f:1,sk:'b',h:'kerchief',hc:'#b8232a',acc:['lines'],cl:'cardigan',cc:'#5a4a5a',cc2:'#8a7a6a',bg:'#e9d8b8',age:1},
 zhora:{n:`Жора`,fs:'long',ns:'b',bags:1,sk:'c',h:'messy',hc:'#5a5450',acc:['stubble','nose2','lines'],cl:'vatnik',cc:'#55555e',cc2:'#3a3a40',bg:'#3a4a5a',age:1},
 zhora2:{n:`Жора`,sk:'b',h:'short',hc:'#5a5450',acc:['lines'],cl:'shirt',cc:'#e9e6dd',cc2:'#fff',bg:'#7aa0c8',age:1},
 vera:{n:`Віра Петрівна`,fs:'round',ns:'s',f:1,sk:'d',h:'bun',hc:'#c8c2bc',acc:['glasses','lines'],cl:'cardigan',cc:'#4a6a8a',cc2:'#f3efe6',bg:'#f2d28a',age:1},
 valera:{n:`Валера «Бульдог»`,fs:'square',ns:'h',ey:'narrow',bw:3.6,sk:'b',h:'shaved',hc:'#2a2422',acc:['chain','nose2','scar','stubble'],cl:'leather',cc:'#1a1a1e',cc2:'#1a1a1e',bg:'#4a1f2a'},
 tolik:{n:`Толік`,fs:'wide',ns:'b',sk:'a',h:'slick',hc:'#6a3a1a',acc:['stache','chain'],mc:'#6a3a1a',cl:'blazer',cc:'#a3243a',cc2:'#1a1a1e',bg:'#2a2a30'},
 john:{n:`Джон`,sk:'d',h:'short',hc:'#d8b060',acc:['glasses'],cl:'blazer',cc:'#2a3a5a',cc2:'#f3efe6',bg:'#3a7ac8'},
 official:{n:`інспектор`,fs:'square',ns:'m',ey:'narrow',sk:'a',h:'slick',hc:'#4a4440',acc:['glasses','stache'],mc:'#4a4440',cl:'blazer',cc:'#5a5a48',cc2:'#f3efe6',bg:'#8a8a78'},
 frF:{n:`подруга`,f:1,sk:'a',h:'perm',hc:'#5a3a26',acc:['ear','lips'],cl:'blazer',cc:'#2f6f9a',cc2:'#f3efe6',bg:'#c2455a'},
 frM:{n:`кум`,sk:'c',h:'short',hc:'#3a2a20',acc:['stache','stubble'],mc:'#3a2a20',cl:'vatnik',cc:'#6a5a4a',cc2:'#4a3a2a',bg:'#d8a040'},
 pastor:{n:`пастор`,fs:'long',ns:'m',sk:'b',h:'grey',hc:'#9a948e',acc:['lines'],cl:'blazer',cc:'#2a2a34',cc2:'#f3efe6',bg:'#c8a64a',age:1}
};
A.IMG=new Set(["boss", "box", "cop", "dir", "doc", "eng", "frF", "frM", "frm", "gal", "gr", "john", "les", "mil", "nat", "official", "ol", "pastor", "sa", "spF", "spM", "spM2", "tch", "tolik", "valera", "vera", "zhora", "zhora2"]);
A.portrait=(k,mood)=>{if(A.IMG.has(k))return `<img class="pimg" src="img/p/${k}.webp" alt="${(A.P[k]&&A.P[k].n)||''}" draggable="false">`;const p=A.P[k];return p?A.face(p,mood):''};
A.moodOf=s=>s.mood>=65?1:s.mood>=35?0:-1;

/* ===================== СЦЕНИ ===================== */
const sky=(a,b)=>{const id='sk'+(uid++);return [`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,`url(#${id})`]};
const panel=(x,y,w,h,c,lit)=>{let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;for(let r=0;r<Math.floor((h-8)/14);r++)for(let q=0;q<Math.floor((w-6)/12);q++){const on=((x*7+r*13+q*31)%5)<(lit||2);s+=`<rect x="${x+5+q*12}" y="${y+6+r*14}" width="6" height="7" fill="${on?'#f6d67a':'#2c3038'}"/>`}return s};
const person=(x,y,c,sc,opt)=>{opt=opt||{};const s=sc||1;return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-30" width="14" height="22" rx="5" fill="${c}"/><rect x="-6" y="-9" width="5" height="16" fill="${opt.leg||'#2a2a30'}"/><rect x="1" y="-9" width="5" height="16" fill="${opt.leg||'#2a2a30'}"/><circle cy="-36" r="6.5" fill="${opt.sk||'#e2ae86'}"/>${opt.hair?`<path d="M-6.5 -37 Q-6 -44 0 -44 Q6 -44 6.5 -37 Q3 -40 0 -40 Q-3 -40 -6.5 -37Z" fill="${opt.hair}"/>`:''}${opt.cap?`<path d="M-7 -39 Q0 -48 7 -39Z" fill="${opt.cap}"/>`:''}${opt.bag?`<rect x="7" y="-20" width="14" height="14" fill="#e9e3f2" stroke="#5b3c8c" stroke-width="1.5"/><path d="M7 -15 L21 -15 M7 -10 L21 -10 M12 -20 L12 -6 M17 -20 L17 -6" stroke="#5b3c8c" stroke-width="1.2"/>`:''}</g>`};
const smoke=(x,y,c)=>`<g class="smoke" fill="${c||'#e8e6e0'}">${[0,1,2,3].map(i=>`<circle cx="${x}" cy="${y}" r="${5+i*2}" style="animation-delay:-${i*1.1}s"/>`).join('')}</g>`;
A.smoke=smoke;
const W=(id,inner,defs,lbl)=>`<svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice" class="scn" role="img" aria-label="${lbl||''}"><defs>${defs||''}</defs>${inner}</svg>`;

const S={};
S.bazaar=()=>{const [d,f]=sky('#9fc3e6','#f2e3c4');let st='';const cs=['#c8231a','#2f6f9a','#e0a800','#1f7a4c','#5b3c8c'];
 for(let i=0;i<5;i++){const x=10+i*80;st+=`<g transform="translate(${x} 62)"><path d="M0 0 L70 0 L64 14 L6 14Z" fill="${cs[i]}"/><path d="M0 0 L70 0" stroke="#fff" stroke-width="2" stroke-dasharray="7 7"/><rect x="6" y="14" width="2" height="40" fill="#6a5a4a"/><rect x="62" y="14" width="2" height="40" fill="#6a5a4a"/><rect x="4" y="38" width="62" height="14" fill="#a8875a"/>${[0,1,2,3,4].map(j=>`<rect x="${8+j*11}" y="${30-(j%2)*4}" width="9" height="${8+(j%2)*4}" fill="${['#f3efe6','#c2455a','#f2c230','#7fa05a','#8fb0d8'][(i+j)%5]}"/>`).join('')}</g>`}
 return W('bazaar',`<rect width="400" height="140" fill="${f}"/><rect x="0" y="20" width="400" height="40" fill="#b9b4aa" opacity=".6"/>${panel(20,10,70,52,'#a9a59d',1)}${panel(300,6,80,56,'#9a968e',1)}<rect y="116" width="400" height="24" fill="#8a8274"/>${st}${person(60,132,'#5b3c8c',1,{bag:1,hair:'#8a3f22'})}${person(150,134,'#2b2b30',1.05,{cap:'#1a1a1e'})}${person(250,132,'#c8231a',.95,{hair:'#3a2f2a'})}${person(330,134,'#3c5c82',1,{bag:1,cap:'#6b5a48'})}<text x="200" y="16" text-anchor="middle" font-family="Russo One" font-size="11" fill="#c8231a">РИНОК «ЦЕНТРАЛЬНИЙ»</text>`,d,'Базар')};
S.kitchen=()=>W('kitchen',`<rect width="400" height="140" fill="#e8dcc0"/><rect width="400" height="62" fill="#d6c7a4"/><g opacity=".35">${Array.from({length:20},(_,i)=>`<rect x="${i*20}" y="0" width="10" height="62" fill="#c4b38c"/>`).join('')}</g>
 <rect x="150" y="10" width="100" height="62" fill="#2c3e5a"/><rect x="154" y="14" width="44" height="54" fill="#5a7aa8"/><rect x="202" y="14" width="44" height="54" fill="#5a7aa8"/><circle cx="226" cy="30" r="6" fill="#f6eac0"/>
 <path d="M146 8 L146 74 Q160 60 166 74 L166 8Z M254 8 L254 74 Q240 60 234 74 L234 8Z" fill="#c8231a" opacity=".85"/>
 <rect x="20" y="30" width="60" height="40" fill="#f3efe6"/><rect x="24" y="34" width="24" height="16" fill="#e0d8c8"/><circle cx="66" cy="40" r="6" fill="#c8231a"/>
 <rect x="300" y="20" width="44" height="80" rx="4" fill="#f3f3ee"/><rect x="300" y="52" width="44" height="2" fill="#bbb"/><rect x="338" y="30" width="2" height="14" fill="#888"/><text x="322" y="96" font-size="6" text-anchor="middle" fill="#888" font-family="PT Sans">ДНІПРО</text>
 <rect y="96" width="400" height="44" fill="#b5835a"/><rect x="70" y="84" width="220" height="12" fill="#e9e3d6"/><g fill="#e9e3d6"><rect x="80" y="96" width="6" height="44"/><rect x="274" y="96" width="6" height="44"/></g>
 <g transform="translate(180 72)"><ellipse cx="0" cy="12" rx="18" ry="4" fill="#fff"/><path d="M-12 12 Q-12 -2 0 -2 Q12 -2 12 12Z" fill="#c8231a"/><g fill="#fff"><circle cx="-6" cy="4" r="1.6"/><circle cx="2" cy="1" r="1.6"/><circle cx="7" cy="6" r="1.6"/></g></g>
 <g transform="translate(130 76)"><rect x="-6" y="0" width="12" height="10" fill="#f3efe6"/><path d="M-6 4 Q-12 4 -12 8 Q-12 10 -6 10" stroke="#f3efe6" stroke-width="1.5" fill="none"/></g>
 <g transform="translate(232 74)"><ellipse cx="0" cy="10" rx="14" ry="3" fill="#fff"/><path d="M-10 9 Q0 -4 10 9Z" fill="#d8b060"/></g>`,'','Кухня');
S.racket=()=>{const [d,f]=sky('#1a1c28','#3a2a3a');return W('racket',`<rect width="400" height="140" fill="${f}"/>${panel(0,8,90,110,'#3a3c44',1)}${panel(300,0,100,120,'#34363e',1)}<rect x="90" y="40" width="210" height="80" fill="#2a2c34"/><rect x="170" y="70" width="40" height="50" fill="#14151a"/>
 <path d="M190 40 L170 70 L210 70Z" fill="#f6d67a" opacity=".15"/><circle cx="190" cy="44" r="4" fill="#f6d67a"/>
 <rect y="118" width="400" height="22" fill="#26262c"/>
 <g transform="translate(230 98)"><rect x="0" y="0" width="110" height="22" rx="4" fill="#111"/><path d="M14 0 L24 -14 L86 -14 L98 0Z" fill="#111"/><path d="M28 -11 L36 -2 L56 -2 L56 -11Z M60 -11 L60 -2 L84 -2 L78 -11Z" fill="#3a4a5a"/><circle cx="22" cy="22" r="7" fill="#222"/><circle cx="88" cy="22" r="7" fill="#222"/><rect x="104" y="6" width="6" height="4" fill="#f6d67a"/></g>
 ${person(140,132,'#1a1a1e',1.15,{leg:'#111',sk:'#d8a080'})}${person(165,132,'#1a1a1e',1.2,{leg:'#111',sk:'#d8a080'})}${person(210,132,'#2a2a30',1.1,{leg:'#111',sk:'#c99070'})}
 <g transform="translate(60 120)"><rect x="-20" y="-40" width="40" height="40" fill="#2f5d8a"/><rect x="-22" y="-48" width="44" height="10" fill="#c8231a"/><rect x="-16" y="-34" width="32" height="14" fill="#f6d67a" opacity=".8"/></g>`,d,'Рекет')};
S.office=()=>W('office',`<rect width="400" height="140" fill="#cfd4c4"/><rect width="400" height="80" fill="#b9c2ad"/><rect x="40" y="14" width="70" height="50" fill="#e8eadf"/><g stroke="#9aa08a"><path d="M40 39 L110 39 M75 14 L75 64"/></g>
 <rect x="160" y="10" width="44" height="56" fill="#8a6a3a"/><rect x="164" y="14" width="36" height="48" fill="#e8dcc0"/><circle cx="182" cy="32" r="10" fill="#c49a6a"/><path d="M168 60 Q182 40 196 60Z" fill="#2a2a30"/>
 <rect x="300" y="6" width="70" height="90" fill="#7a6a4a"/><g fill="#c8b88a">${[0,1,2,3,4].map(i=>`<rect x="306" y="${12+i*16}" width="58" height="12"/>`).join('')}</g>
 <rect y="92" width="400" height="48" fill="#8a6a4a"/><rect x="90" y="80" width="230" height="14" fill="#6a4a2a"/><rect x="96" y="94" width="10" height="46" fill="#5a3a20"/><rect x="304" y="94" width="10" height="46" fill="#5a3a20"/>
 <g transform="translate(130 64)"><rect width="40" height="16" fill="#f3efe6"/><rect x="4" y="-4" width="40" height="16" fill="#fff"/><path d="M8 0 L40 0 M8 4 L36 4 M8 8 L40 8" stroke="#888"/></g>
 <g transform="translate(200 70)"><rect width="28" height="10" fill="#c8231a"/><rect x="6" y="-6" width="16" height="6" fill="#222"/></g>
 <g transform="translate(250 60)"><rect width="34" height="20" rx="2" fill="#333"/><rect x="3" y="3" width="28" height="8" fill="#9ab88a"/><g fill="#666">${[0,1,2,3].map(i=>`<rect x="${4+i*7}" y="13" width="5" height="4"/>`).join('')}</g></g>
 <text x="75" y="76" text-anchor="middle" font-family="Russo One" font-size="8" fill="#5a5a48">ПЕРЕВІРКА</text>`,'','Кабінет');
S.border=()=>{const [d,f]=sky('#8fb0d8','#e6eef2');return W('border',`<rect width="400" height="140" fill="${f}"/><path d="M0 80 Q100 60 200 74 Q300 88 400 70 L400 140 L0 140Z" fill="#7fa05a"/><rect y="104" width="400" height="36" fill="#6a6a6a"/><path d="M0 122 L400 122" stroke="#fff" stroke-width="2" stroke-dasharray="14 12"/>
 <g transform="translate(262 60)"><rect width="10" height="50" fill="#c8231a"/><rect x="10" y="0" width="120" height="8" fill="#f3efe6"/>${[0,1,2,3,4,5].map(i=>`<rect x="${10+i*20}" y="0" width="10" height="8" fill="#c8231a"/>`).join('')}<rect x="-48" y="10" width="40" height="40" fill="#e9e6dd"/><rect x="-42" y="18" width="28" height="12" fill="#8fb0d8"/><text x="-28" y="44" text-anchor="middle" font-size="6" font-family="Russo One" fill="#333">МИТНИЦЯ</text></g>
 <g transform="translate(8 70)"><rect width="190" height="44" rx="8" fill="#e0a800"/><rect x="0" y="30" width="190" height="6" fill="#c8231a"/>${[0,1,2,3,4,5].map(i=>`<rect x="${12+i*28}" y="8" width="22" height="16" rx="2" fill="#3a4a5a"/>`).join('')}<circle cx="34" cy="44" r="9" fill="#222"/><circle cx="160" cy="44" r="9" fill="#222"/><text x="95" y="35.5" text-anchor="middle" font-family="Russo One" font-size="6" fill="#fff">ЛЬВІВ — СТАМБУЛ</text>
 <g transform="translate(40 -8)">${[0,1,2,3].map(i=>`<rect x="${i*30}" y="-10" width="22" height="18" fill="#e9e3f2" stroke="#5b3c8c" stroke-width="1.5"/><path d="M${i*30} -4 L${i*30+22} -4 M${i*30+11} -10 L${i*30+11} 8" stroke="#5b3c8c" stroke-width="1.2"/>`).join('')}</g></g>
 ${person(300,132,'#4a5a3a',1,{cap:'#2a3a2a'})}`,d,'Кордон')};
S.factory=()=>{const [d,f]=sky('#8a8a90','#c8c0b0');return W('factory',`<rect width="400" height="140" fill="${f}"/><g fill="#6a6a70"><rect x="40" y="0" width="16" height="70"/><rect x="80" y="10" width="16" height="60"/></g>${smoke(48,2,'#c8c4bc')}${smoke(88,10,'#c8c4bc')}
 <path d="M0 60 L60 40 L60 60 L120 40 L120 60 L180 40 L180 60 L240 40 L240 60 L300 40 L300 120 L0 120Z" fill="#7a6a5a"/>${[0,1,2,3,4,5,6,7,8,9].map(i=>`<rect x="${10+i*28}" y="74" width="20" height="26" fill="${i%3?'#2c3038':'#f6d67a'}"/>`).join('')}
 <rect x="300" y="50" width="100" height="70" fill="#8a7a6a"/><text x="350" y="68" text-anchor="middle" font-family="Russo One" font-size="9" fill="#c8231a">ЧЕРВОНИЙ</text><text x="350" y="80" text-anchor="middle" font-family="Russo One" font-size="9" fill="#c8231a">МОЛОТ</text>
 <rect y="118" width="400" height="22" fill="#5a5a5a"/>${person(150,134,'#4a6f99',1,{cap:'#4a4f58'})}${person(175,134,'#4a6f99',1,{})}${person(200,134,'#5d6b45',1,{cap:'#4a4f58'})}<g transform="translate(140 104)"><rect width="74" height="12" fill="#f3efe6"/><text x="37" y="9" text-anchor="middle" font-size="7" font-family="Russo One" fill="#c8231a">ДАЙТЕ ЗАРПЛАТУ!</text></g>`,d,'Завод')};
S.winter=()=>{const [d,f]=sky('#4a5a72','#b8c4d4');return W('winter',`<rect width="400" height="140" fill="${f}"/>${panel(30,10,150,110,'#8e8c88',1)}${panel(220,20,150,100,'#9a968e',0)}<rect x="60" y="0" width="8" height="12" fill="#6e6c68"/>${smoke(64,0,'#d8dce4')}<rect y="114" width="400" height="26" fill="#eef2f6"/>
 <g fill="#fff">${Array.from({length:40},(_,i)=>`<circle cx="${(i*47)%400}" cy="${(i*29)%110}" r="${1+i%2}"/>`).join('')}</g>
 <g transform="translate(196 92)"><path d="M0 0 L8 -26 L16 0Z" fill="#a8c8e8" opacity=".9"/><path d="M20 4 L24 -18 L28 4Z" fill="#a8c8e8" opacity=".9"/></g>
 ${person(110,136,'#5a4a3a',1.1,{cap:'#6b5a48'})}${person(130,136,'#3a6a5a',.8,{cap:'#c8231a'})}<g transform="translate(300 120)"><path d="M0 0 Q10 -24 20 0Z" fill="#eef2f6"/><path d="M14 -2 Q18 -20 30 -2Z" fill="#dde4ec"/></g>`,d,'Зима')};
S.hospital=()=>W('hospital',`<rect width="400" height="140" fill="#dfe8e4"/><rect width="400" height="76" fill="#cfe0da"/><rect y="76" width="400" height="6" fill="#4a8a7a"/><rect y="82" width="400" height="58" fill="#b8c8c0"/>
 <rect x="40" y="16" width="60" height="44" fill="#eef6f2" stroke="#4a8a7a" stroke-width="3"/><path d="M70 22 L70 54 M54 38 L86 38" stroke="#c8231a" stroke-width="8"/>
 <g transform="translate(150 60)"><rect width="150" height="16" rx="3" fill="#f3f3ee"/><rect x="0" y="-14" width="30" height="16" rx="5" fill="#fff"/><rect x="30" y="-6" width="120" height="10" rx="3" fill="#8fb0d8"/><rect x="6" y="16" width="4" height="30" fill="#888"/><rect x="140" y="16" width="4" height="30" fill="#888"/></g>
 <g transform="translate(330 20)"><rect x="-2" width="4" height="80" fill="#888"/><rect x="-10" y="0" width="20" height="26" rx="4" fill="#cfe8f6" stroke="#888"/><path d="M0 26 Q-20 40 -30 56" stroke="#888" fill="none"/></g>
 <text x="70" y="12" text-anchor="middle" font-family="Russo One" font-size="8" fill="#4a8a7a">ЛІКАРНЯ №2</text>`,'','Лікарня');
S.community=()=>{const [d,f]=sky('#f6d68a','#fff3d6');return W('community',`<rect width="400" height="140" fill="${f}"/><rect x="60" y="20" width="280" height="100" fill="#e8dcc0"/><path d="M50 22 L200 -4 L350 22Z" fill="#b8a07a"/>
 <rect x="170" y="30" width="60" height="70" rx="30" fill="#fff8e0"/><path d="M200 40 L200 90 M184 56 L216 56" stroke="#c8a64a" stroke-width="5"/>
 <path d="M200 30 L120 120 L280 120Z" fill="#fff" opacity=".25"/>
 <rect x="80" y="96" width="240" height="6" fill="#8a6a4a"/>${[0,1,2,3,4,5,6,7,8].map(i=>person(96+i*26,134,['#5b3c8c','#c8231a','#2f6f9a','#1f7a4c','#e0a800','#8a4a6b','#3c4a5e','#b44a2f','#5d6b45'][i],.85,{hair:i%2?'#5a3a26':'#c8c2bc'})).join('')}
 <rect y="120" width="400" height="20" fill="#a88a5a"/><text x="200" y="16" text-anchor="middle" font-family="Russo One" font-size="9" fill="#5a4a2a">ДІМ МОЛИТВИ · УСІ ЗАПРОШЕНІ</text>`,d,'Громада')};
S.party=()=>W('party',`<rect width="400" height="140" fill="#2c2540"/><g>${Array.from({length:14},(_,i)=>`<circle cx="${20+i*28}" cy="${14+(i%3)*6}" r="4" fill="${['#f2c230','#c8231a','#2fa39a','#b195e6'][i%4]}"/>`).join('')}</g><path d="M0 12 Q200 40 400 12" stroke="#f3efe6" stroke-width="1" fill="none"/>
 <rect y="96" width="400" height="44" fill="#5a3a2a"/><rect x="40" y="84" width="320" height="14" fill="#f3efe6"/>
 ${[70,120,170,230,280,330].map((x,i)=>`<g transform="translate(${x} 84)"><ellipse cx="0" cy="0" rx="14" ry="4" fill="#fff"/><path d="M-10 0 Q0 -10 10 0Z" fill="${['#c8231a','#f2c230','#7fa05a','#d8b060','#c2455a','#f6d67a'][i]}"/></g>`).join('')}
 <g transform="translate(200 60)"><rect x="-4" y="0" width="8" height="24" fill="#1f7a4c"/><rect x="-3" y="-8" width="6" height="8" fill="#e9e3d6"/></g>
 <g transform="translate(340 10)"><path d="M0 74 L20 20 L40 74Z" fill="#1f5a3a"/><circle cx="20" cy="20" r="4" fill="#f2c230"/><circle cx="14" cy="50" r="3" fill="#c8231a"/><circle cx="28" cy="40" r="3" fill="#2fa39a"/></g>`,'','Свято');
S.village=()=>{const [d,f]=sky('#8fc0e8','#eef4d8');return W('village',`<rect width="400" height="140" fill="${f}"/><circle cx="340" cy="26" r="14" fill="#f6d67a"/><path d="M0 76 Q120 56 240 72 Q330 84 400 66 L400 140 L0 140Z" fill="#8ca34f"/>
 <g transform="translate(60 50)"><rect width="80" height="44" fill="#f3efe6"/><path d="M-8 2 L40 -26 L88 2Z" fill="#7a5a3a"/><rect x="58" y="-24" width="8" height="16" fill="#7a5a3a"/>${smoke(62,-26,'#eef0ea')}<rect x="12" y="12" width="18" height="16" fill="#5a7aa8"/><rect x="50" y="12" width="18" height="16" fill="#5a7aa8"/><path d="M12 12 L30 28 M30 12 L12 28" stroke="#3a8a5a" stroke-width="2"/></g>
 ${[0,1,2,3,4,5,6].map(i=>`<path d="M${180+i*30} 120 L${190+i*30} 90 L${200+i*30} 120" stroke="#5a8a3a" stroke-width="3" fill="none"/>`).join('')}
 <g transform="translate(300 100)"><ellipse cx="0" cy="0" rx="22" ry="12" fill="#f3efe6"/><circle cx="-12" cy="-4" r="4" fill="#3a2a2a"/><circle cx="8" cy="2" r="5" fill="#3a2a2a"/><rect x="-16" y="8" width="4" height="10" fill="#f3efe6"/><rect x="10" y="8" width="4" height="10" fill="#f3efe6"/><circle cx="22" cy="-6" r="7" fill="#f3efe6"/></g>
 ${person(160,132,'#5d6b45',1,{cap:'#4a4f58'})}<rect x="0" y="120" width="400" height="20" fill="#7a6a3a"/>`,d,'Село')};
S.tv=()=>W('tv',`<rect width="400" height="140" fill="#3a2f2a"/><g opacity=".5">${Array.from({length:10},(_,i)=>`<rect x="${i*40}" y="0" width="20" height="140" fill="#4a3a30"/>`).join('')}</g>
 <g transform="translate(130 16)"><rect width="140" height="104" rx="10" fill="#5a4636"/><rect x="10" y="10" width="100" height="78" rx="14" fill="#0d120f"/><rect x="14" y="14" width="92" height="70" rx="12" fill="#2a4a3a"/><text x="60" y="44" text-anchor="middle" font-family="Russo One" font-size="11" fill="#c9f5cf">НОВИНИ</text><text x="60" y="60" text-anchor="middle" font-family="PT Mono" font-size="8" fill="#c9f5cf">$1 = ????? крб</text>
 <g opacity=".2">${Array.from({length:12},(_,i)=>`<rect x="14" y="${16+i*6}" width="92" height="1.5" fill="#000"/>`).join('')}</g>
 <circle cx="124" cy="28" r="5" fill="#c8b88a"/><circle cx="124" cy="46" r="5" fill="#c8b88a"/><rect x="116" y="62" width="16" height="22" fill="#4a3a2a"/><path d="M40 0 L20 -14 M80 0 L100 -14" stroke="#888" stroke-width="2"/></g>
 <rect y="120" width="400" height="20" fill="#2a1f1a"/><g transform="translate(40 80)"><rect width="60" height="40" rx="6" fill="#8a4a3a"/></g><g transform="translate(300 80)"><rect width="60" height="40" rx="6" fill="#8a4a3a"/></g>`,'','Телевізор');
S.street=()=>{const [d,f]=sky('#9fc3e6','#e8e2d0');return W('street',`<rect width="400" height="140" fill="${f}"/>${panel(0,14,120,100,'#a9a59d',2)}${panel(140,24,120,90,'#9a968e',2)}${panel(280,8,120,106,'#a4a098',2)}<rect y="112" width="400" height="28" fill="#8a8a84"/>
 <g transform="translate(250 92)"><rect width="40" height="22" fill="#2f5d8a"/><rect x="-2" y="-6" width="44" height="7" fill="#c8231a"/><rect x="4" y="5" width="32" height="10" fill="#f6d67a"/></g>
 ${person(80,134,'#3c5c82',1,{cap:'#6b5a48'})}${person(200,134,'#8a4a6b',.95,{hair:'#5a3a26'})}${person(330,134,'#5b3c8c',1,{bag:1,hair:'#8a3f22'})}`,d,'Двір')};
S.church=S.community;
A.SCN=S;
A.scene=k=>(S[k]||S.street)();

/* ===== події → сцени й обличчя ===== */
const MAP=[
 [/^ch_|^aid$|missionary|n_church|n_orphan|n_school|d_old_debt|n_trust/,'community'],
 [/hospital|sick|n_doctor|d_burnout|familycrisis|d_med_gr/,'hospital'],
 [/racket|naizd|valera|n_brigade|n_avtoritet|n_robbery|d_peredel|compete|n_crash|garage|d_bag/,'racket'],
 [/tax|sanepid|firecheck|n_kru|raid|bankfail|n_nat|certs|ovdp|collect|n_journo|n_shadow|d_supplier|n_clean|arrest|n_birthday_boss|n_rent|n_thief|d_guar|sig_cop|n_supplier|n_kyiv_inv/,'office'],
 [/italy|portugal|n_gal_border|n_gal_friend|john|^dv|emig|n_odesa_port|d_italy|n_exchange/,'border'],
 [/strike|^f\d|copper|plant|n_patent|inventor|trust|crash_/,'factory'],
 [/pipes|tec|blackout|n_gasdebt|n_snow|xmas_cold/,'winter'],
 [/elect|pres94|oct94|const96|reform|crisis98|panic|rumor|n_dynamo|mcd|n_quiz|n_ufo|n_future|n_tvad|spectrum/,'tv'],
 [/wedding|n_jubilee|xmas|^ny$|paska|n_tree|n_bday|n_tamada|n_wedbiz|n_dance|n_camp|crimea|n_rock|n_kyiv_life|n_sa_hero/,'party'],
 [/pig|bugs|n_cow|n_cellar|n_land|n_good_harvest|salo|n_carpathy|n_heat|granny_op/,'village'],
 [/legs|shells|fake|jeans|n_odesa_privoz|smuggle|buyer|n_les|queue|sugarpay|n_stickers|n_wheel|n_beggar|n_auction|d_thief_kid|d_vitka|merc|tolik/,'bazaar'],
 [/olya|sasha|granny|n_ol_|n_gr_|parents|tamagotchi|d_choice_med|d_leave|d_promise|n_rift|n_baby|tp_|n_fight|n_olymp|n_drunk|neighbor|n_fr|lodger|brother|d_med_ol|d_italy_back|intro/,'kitchen']
];
const WHO=[
 [/valera/,'valera'],[/ch_zhora2/,'zhora2'],[/ch_zhora|n_drunk/,'zhora'],[/ch_invite|ch_group|ch_sunday/,'vera'],[/ch_decision|ch_build|missionary/,'pastor'],
 [/olya|n_ol_|n_olymp|d_med_ol/,'ol'],[/sasha|n_sa_|n_fight|n_stickers|tamagotchi/,'sa'],[/granny|n_gr_|d_med_gr/,'gr'],[/merc|tolik/,'tolik'],[/john/,'john'],
 [/tax|sanepid|firecheck|n_kru|n_clean|n_birthday_boss/,'official'],[/d_leave|d_promise|n_rift|d_italy/,'SP']
];
/* ===== фото-сцени (Google Flow), вектор — запасний варіант ===== */
A.PH=new Set(['hero','kitchen','bazaar','racket','street','office','border','factory','winter','hospital','community','party','village','tv']);
if(typeof document!=='undefined'&&typeof Image!=='undefined')setTimeout(()=>A.PH.forEach(k=>{const i=new Image();i.src=`img/s/${k}.webp`}),1200);
A.photo=(k,cls)=>A.PH.has(k)?`<img class="ph${cls?' '+cls:''}" src="img/s/${k}.webp" alt="" draggable="false" decoding="async">`:'';
A.sceneP=k=>A.photo(k)||A.scene(k);
A.keyP=()=>A.PH.has('hero')?`<img class="ph key" src="img/s/hero.webp" alt="Нічний двір, 1993" draggable="false">`:A.key();
A.evArt=(id,s)=>{let sc='street';for(const [re,k] of MAP)if(re.test(id)){sc=k;break}
 let who=null;for(const [re,k] of WHO)if(re.test(id)){who=k;break}
 if(who==='SP')who=G.CHARS[s.ch].g==='f'?'spM':'spF';
 const neg=/racket|naizd|arrest|tax|d_leave|crash|bankfail|sick|hospital|d_bag_cops|theft|n_robbery|familycrisis|d_burnout|d_guar_bad|n_shadow/.test(id);
 return `<div class="evart">${A.sceneP(sc)}${who?`<div class="evwho">${A.portrait(who,neg?-1:0)}</div>`:''}</div>`};
A.endArt=(over,s)=>{const sc=over==='hp'?'hospital':over==='mood'?'kitchen':over==='prison'?'office':over==='emig'?'border':s&&s.flags&&s.flags.church?'community':'party';
 return `<div class="evart end">${A.sceneP(sc)}<div class="evwho big">${A.portrait(s.ch,over==='win'?(s.mood>=50?2:1):-1)}</div></div>`};

/* ===== ключовий арт меню ===== */
A.key=()=>{const [d,f]=sky('#1a1230','#c8231a');return `<svg viewBox="0 0 400 190" class="key" role="img" aria-label="Нічне місто 1993 року"><defs>${d}</defs><rect width="400" height="190" fill="${f}"/>
 <circle cx="300" cy="70" r="46" fill="#f2c230" opacity=".9"/>
 ${[0,1,2,3,4,5].map(i=>`<rect x="286" y="${46+i*9}" width="28" height="${i%2?2:3}" fill="#c8231a" opacity=".55"/>`).join('')}
 ${panel(10,60,90,110,'#1d1a26',1)}${panel(110,30,110,140,'#232030',2)}${panel(330,80,70,90,'#1d1a26',1)}
 <g transform="translate(232 130)"><rect width="70" height="44" fill="#2f5d8a"/><rect x="-3" y="-12" width="76" height="14" fill="#c8231a"/><text x="35" y="-2" text-anchor="middle" font-family="Russo One" font-size="9" fill="#fff">ЛАРЬОК 24</text><rect x="8" y="8" width="54" height="22" fill="#f6d67a"/><rect x="12" y="14" width="7" height="16" fill="#c8231a"/><rect x="22" y="16" width="7" height="14" fill="#2a7"/><rect x="32" y="12" width="7" height="18" fill="#fff"/><rect x="42" y="15" width="7" height="15" fill="#5b3c8c"/></g>
 <rect x="150" y="18" width="8" height="14" fill="#232030"/>${smoke(154,16,'#6a5a7a')}<rect y="172" width="400" height="18" fill="#0d0b12"/><g class="snow" fill="#fff">${Array.from({length:18},(_,i)=>`<circle cx="${(i*53)%400}" cy="${(i*17)%60-20}" r="${1+i%2}" style="animation-duration:${5+i%4}s;animation-delay:-${i%6}s"/>`).join('')}</g>
 ${person(190,184,'#5b3c8c',1.6,{bag:1,hair:'#8a3f22',leg:'#14121a'})}${person(140,184,'#14121a',1.5,{cap:'#000',leg:'#000',sk:'#b88a6a'})}
 <g fill="#fff">${Array.from({length:22},(_,i)=>`<circle cx="${(i*67)%400}" cy="${(i*23)%60}" r="${i%3?.8:1.4}" opacity=".8"/>`).join('')}</g></svg>`};
})(typeof window!=='undefined'?window:globalThis);
