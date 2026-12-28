'use strict';
// قوانين «البنك المسروق» و«المزور» و«آخر واحد في الجزيرة». نفس شكل play5.js: K أدوات المحرك، وs بيانات بس.
const pick6=a=>a[rnd(a.length)];
// ———— أقفال البنك. كل قفل: q اللي يشوفه صاحبه، a الحل (ما يطلع لأحد)، c معلومتين عند اثنين غيره
const WIRE6=[['أحمر','#e5322d'],['أزرق','#2f6bff'],['أخضر','#1fa956'],['أصفر','#ffc928'],['بنفسجي','#8b4dff'],['برتقالي','#ff8a1f'],['أبيض','#ffffff'],['وردي','#ff6fb5']];
const KIND6={wire:['لوحة الأسلاك','اقطع السلك الصح، والباقي يصيح.',36],cam:['غرفة الكاميرات','طفّ الأربع اللي تشوفكم بس.',42],badge:['مكتب الحراسة','طلّع بطاقة الحارس الصح.',46],laser:['ممر الليزر','كل شعاع له حركة. غلطة وحدة تكفي.',44],safe:['الخزنة','لفّ القرص وثبّت كل رقم.',52],run:['الهروب','ارسم طريق السيارة، والشرطة بالشوارع.',52]};
const POSE6=['نط','انزل','ازحف'],RW=6,RH=5,RS=[5,4],RG=[0,0];
const nb6=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<RW&&b<RH);
const path6=bad=>{const k=(x,y)=>y*RW+x,from={},q=[RS];from[k(...RS)]=-1;while(q.length){const[x,y]=q.shift();if(x===RG[0]&&y===RG[1]){const o=[];let c=k(x,y);while(c!==-1){o.unshift(c);c=from[c]}return o}for(const[a,b]of mix(nb6(x,y)))if(!(k(a,b)in from)&&!bad.includes(k(a,b))){from[k(a,b)]=k(x,y);q.push([a,b])}}return null};
const PAD6=9;
const LOCK6={
 wire:{make(lv){const n=6+(lv>0?1:0)+(lv>1?1:0),o=mix(WIRE6.map((_,i)=>i)).slice(0,n),a=o[0],r=o.slice(1),h=Math.ceil(r.length/2);return{q:mix(o),a,c:[mix([a,...r.slice(0,h)]),mix([a,...r.slice(h)])]}},
  ok:(l,v)=>v===l.a,fake:(l,i)=>mix(l.q.filter(x=>x!==l.a)).slice(0,l.c[i].length)},
 cam:{make(){const a=mix([...Array(PAD6).keys()]).slice(0,4);return{q:PAD6,a:[...a].sort(),c:[a.slice(0,2),a.slice(2)]}},
  ok:(l,v)=>Array.isArray(v)&&[...v].sort().join()===l.a.join(),fake(l,i){const o=mix([...Array(PAD6).keys()].filter(x=>!l.a.includes(x)));return[l.c[i][0],o[0]]}},
 // بطاقة: [شماغ/كاب، نظارة/عيون، شنب/لحية، ربطة]
 badge:{make(){const T=mix([0,1,2,3].flatMap(a=>[0,1,2].map(b=>[a,b]))),B=mix([0,1,2,3].flatMap(a=>[0,1,2].map(b=>[a,b]))),t=T[0],b=B[0],o=[[...t,...b],[...t,...B[1]],[...t,...B[2]],[...T[1],...b],[...T[2],...b],[...T[1],...B[1]],[...T[3],...B[2]],[...T[2],...B[3]],[...T[3],...B[1]]],q=mix(o);return{q,a:q.indexOf(o[0]),c:[['t',...t],['b',...b]]}},
  ok:(l,v)=>v===l.a,fake(l,i){const t=l.c[i],o=l.q.map(f=>i?f.slice(2):f.slice(0,2)).filter(f=>f.join()!==t.slice(1).join());return[t[0],...pick6(o)]}},
 laser:{make(lv){const n=4+(lv>0?1:0)+(lv>1?1:0),a=Array.from({length:n},()=>rnd(3));return{q:n,a,c:[0,1].map(z=>a.map((x,i)=>[i,x]).filter(([i])=>i%2===z))}},
  ok:(l,v)=>Array.isArray(v)&&v.join()===l.a.join(),fake(l,i){const c=l.c[i].map(x=>[...x]),k=rnd(c.length);c[k][1]=(c[k][1]+1+rnd(2))%3;return c}},
 safe:{make(lv){const n=lv>0?4:3,a=[];while(a.length<n){const x=rnd(20);if(!a.includes(x))a.push(x)}return{q:n,a,c:[0,1].map(z=>a.map((x,i)=>[i,x]).filter(([i])=>i%2===z))}},
  ok:(l,v)=>Array.isArray(v)&&v.join()===l.a.join(),fake(l,i){const c=l.c[i].map(x=>[...x]),k=rnd(c.length);do c[k][1]=rnd(20);while(l.a.includes(c[k][1]));return c}},
 run:{make(){const all=[...Array(RW*RH).keys()].filter(k=>k!==0&&k!==RW*RH-1);let bad=[];for(let t=0;t<80;t++){bad=mix(all).slice(0,11);const p=path6(bad);if(p&&p.length<=14){let hit=0;for(let j=0;j<20;j++)hit+=path6([]).some(x=>bad.includes(x))?1:0;if(hit>=17)break}bad=[]}if(!bad.length)bad=[1,7,13,16,22,27];
   return{q:0,a:bad,c:[bad.filter(k=>k%RW>=RW/2),bad.filter(k=>k%RW<RW/2)].map((b,i)=>[i,b])}},
  ok:(l,v)=>Array.isArray(v)&&v[0]===RW*RH-1&&v[v.length-1]===0&&v.length<40&&v.every((c,i)=>Number.isInteger(c)&&!l.a.includes(c)&&(!i||nb6(v[i-1]%RW,Math.floor(v[i-1]/RW)).some(([x,y])=>y*RW+x===c))),
  fake(l,i){const half=[...Array(RW*RH).keys()].filter(k=>k!==0&&k!==RW*RH-1&&(k%RW>=RW/2)===!i&&!l.c[i][1].includes(k)),o=l.c[1-i][1];let b=l.c[i][1];for(let t=0;t<60;t++){b=mix(half).slice(0,l.c[i][1].length);const p=path6([...b,...o]);if(p&&p.some(x=>l.c[i][1].includes(x)))break}return[i,b]}}};
// الأدوار: كل واحد له قدرة وحدة في السرقة
const ROLE6={key:['الخزنجي','يد خفيفة','أول غلطة على قفلك ما تنحسب، وتجرب مرة ثانية.'],eye:['المراقب','كاميرا مخفية','اختار واحد وشف أوراقه الحين.'],hack:['الهكر','طفّ الإنذار','ينزل الإنذار نقطة.'],bag:['الحمّال','شنطة كبيرة','فلوس هالباب دبل.'],drive:['السواق','وقت زيادة','١٥ ثانية زيادة للكل.']};
const BANK6=['بنك الحارة','برج المال','الخزنة الملكية'],LOOT6=[50,75,100,150,225];
const cops6=n=>n<7?1:n<11?2:n<16?3:4;
// ———— الجزيرة: سداسيات بإحداثيات q,r
const HEX6=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]],hk=(q,r)=>q+','+r,hp=k=>k.split(',').map(Number);
const hd=(a,b)=>{const[q,r]=hp(a),[x,y]=hp(b);return(Math.abs(q-x)+Math.abs(r-y)+Math.abs(q+r-x-y))/2};
// ———— المزور: الرسمة تنحفظ نص قصير، كل رقم خانتين
const pack6=(d,max=700)=>{const l=cleanInk(d).slice(0,70),tot=l.reduce((a,k)=>a+k.p.length/2,0),st=Math.max(1,Math.ceil(tot/max)),E=x=>Math.round(x*1200).toString(36).padStart(2,'0');return l.map(k=>{const p=[];for(let i=0;i<k.p.length/2;i++)if(i%st===0||i===k.p.length/2-1)p.push(E(k.p[i*2])+E(k.p[i*2+1]));return k.c.slice(1)+E(Math.min(1,k.w*10))+p.join('')}).join(' ')};
const unpack6=s=>String(s||'').split(' ').filter(Boolean).map(t=>{const N=i=>(parseInt(t.slice(i,i+2),36)||0)/1200,p=[];for(let i=8;i+1<t.length;i+=2)p.push(N(i));return{c:'#'+t.slice(0,6),w:N(6)/10,p}});
const FORGE6='جمل يسوق سيارة|سمكة لابسة شماغ|قطوة على كرسي ملك|دلة تطير|نخلة لابسة نظارة|ديك يشرب شاي|بيت له رجول|موزة زعلانة|فيل على دراجة|حرامي يسرق بطيخة|روبوت يطبخ كبسة|زرافة في مصعد|أخطبوط يرسم|ساعة تركض|سحابة تمطر قهوة|خروف هارب|قمر نايم|جزمة فيها ورد|عنكبوت يلعب كورة|ثلاجة مفتوحة وفيها بطريق|حوت في كاس|برج مايل|شمس معها مظلة|سيارة لها أجنحة|مهرج يبكي|تمساح عند الدكتور|شبح خواف|بقرة على سطح|دب يصيد سمك|بيضة تفقس تفاحة|صاروخ من بيتزا|كرسي معضّل|ضب يلبس نظارة|طيارة ورق عالقة بنخلة|غواصة في مسبح|سلحفاة في سباق|كيكة عليها قلعة|شخص طايح من سلم|بومة تقرا كتاب|كلب يمشي صاحبه|بحر داخل شنطة|فراشة لها شنب|تلفزيون خايف|جبل يعطس|عصفور ثقيل على غصن|بركان يطلع آيسكريم|قنفذ عند الحلاق|سندباد على سجادة|فطر تحته ناس|قلم يهرب من الممحاة|مفتاح وقفل يحبون بعض|كاكتوس يبي حضن|نملة شايلة بيت|قرد في فضاء|دجاجة تحاكم ثعلب|خيمة على القمر|بطة ملكة|باص مزحوم مرة|أسد عند الحلاق|لمبة عندها فكرة'.split('|');
function SIX(K){
 const{R,P,nm,on,list,give,enter,arm,finish,draw,pending,names,left,fb,fbk,opt,now,few}=K,S=()=>K.s,slow=()=>K.io.slow||1;
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 // تعليم سريع أول مرة: كل لاعب بخطواته، ومن لعبها قبل ينتظر البقية. ما يتكرر في نفس الغرفة
 const learn=(g,next)=>{const s=S();R.lrn??={};s.lr=s.ps.filter(p=>!R.lrn[g+p]);s.ls={};s.ld={};if(s.lr.some(on))enter('learn',100);else next()};
 const learned=g=>{const s=S();s.lr.forEach(p=>R.lrn[g+p]=1)},learnt=()=>{const s=S();return s.p==='learn'&&!pending(s.lr,s.ld).length};
 const wait6=p=>{const s=S();return[['h',p?'أنت جاهز!':'تعليم سريع'],['p',p?'البقية يكملون التعليم.':'شوفوا جوالاتكم.'],left(pending(s.lr,s.ld))]};
 const mates6=p=>{const o=S().ps.filter(i=>i!==p);return[o[0],o[1]]};
 // ———— البنك المسروق
 const bank={
  start(){const s=S(),n=cops6(s.ps.length),old=R.cop6||[],l=mix(s.ps.filter(on)),c=[...l.filter(i=>!old.includes(i)),...l.filter(i=>old.includes(i)),...mix(s.ps.filter(i=>!on(i)))].slice(0,n);R.cop6=c;
   s.cops=c;s.lv=(R.rn-1)%3;s.rl={};const ro=mix(Object.keys(ROLE6));mix(s.ps).forEach((i,k)=>s.rl[i]=ro[k%5]);s.u={};s.al=0;s.mx=Math.round(.8+n*3.8+s.ps.length*.32);s.nb=R.rn===1?1:0;s.ds=s.nb?['wire',pick6(['cam','badge','laser']),'run']:[...mix(['wire','cam','badge','laser']).slice(0,3),'safe','run'];if(s.nb)s.mx=Math.max(3,Math.round(s.mx*.6));s.dr=-1;s.cash=0;s.log=[];s.kn={};s.ok={};s.hit={};s.sw=null;s.nt=[];s.tot={};s.bad={};learn('bank',()=>enter('role',30))},
  prac(){const s=S();return s.nb&&!s.dr}, // أول باب في أول سرقة تدريب: الغلط ما ينحسب
  col:()=>'vault',
  crew(){const s=S();return s.ps.filter(i=>s.kn[i]!=='cop')},
  sc(st){const s=S();return['heist',{d:s.dr,k:s.ds,al:s.al,mx:s.mx,cash:s.cash,lv:s.lv,st,crew:s.ps.map(i=>[i,nm(i),s.rl[i],s.kn[i]||''])}]},
  cop(p){const s=S();return s.cops.includes(p)&&s.kn[p]!=='cop'},
  view(p,inn){const s=S(),al=['alarm',s.al,s.mx,s.cash],K6=KIND6[s.ds[s.dr]],me=inn&&p,role=me&&ROLE6[s.rl[p]],cop=me&&this.cop(p),jail=me&&s.kn[p]==='cop';
   const mates=cop?s.cops.filter(i=>i!==p):[];
   if(s.p==='learn'){if(!me||!s.lr.includes(p)||s.ld[p])return wait6(me);const[st,t]=s.ls[p]||[0,0],[a,b]=mates6(p),h=x=>[['row',`تعليم سريع: ${num(st+1)} من ٣`],['teach',...x]],sk=['btn','know','أعرفها، تخطي','alt'];
    if(!st)return[...h([`سلك واحد بس هو الصح، وحله عند اثنين. اللون اللي قاله ${nm(a)} وقاله ${nm(b)} هو الأخضر. اضغطه ثم «اقطع السلك».`,'wire:2']),['asks6',[[nm(a),[0,1,2],0],[nm(b),[2,3,6],0]],'wire'],['lock','wire',[0,3,2,6,1,7],t,0],...fbk(p),sk];
    if(st===1)return[...h(['صح عليك! والحين فيه ناس حلهم عندك أنت. افتح «أوراقي للناس»، وقل لهم المكتوب بصوت عالي.','tab']),['tabs6',1],['tells','wire',[[nm(a),[1,3,7],0,3,a,0]]],sk];
    return[...h(['انتبه! بينكم شرطي متخفي، ويقدر يكذب عليك.','']),['locks',[[[nm(p),nm(a),nm(b)],2]]],['p','إذا خرب قفل، المشتبهين ثلاثة: اللي فتحه، والاثنين اللي عطوه. وبعدها تصوّتون مين الشرطي.'],['alarm',4,6,50],['p','كل قفل يخرب يزيد الإنذار. إذا امتلى خسرتوا، وإذا وصلتوا السيارة فزتوا.'],['btn','know','فهمت، يله نبدأ']]}
   if(s.p==='role')return[['row',BANK6[s.lv]],['p',`${s.nb?'ثلاث':'خمس'} أبواب، وبينكم ${s.cops.length>1?num(s.cops.length)+' شرطة متخفين':'شرطي متخفي'}.`],...(me?[...(R.rn===2?[['p','جديد: من الحين كل واحد له دور وقدرة، مرة وحدة في السرقة.']]:[]),['idcard',s.nb?'':s.rl[p],s.nb?'':role[0],s.nb?'':role[1],s.nb?'':role[2],cop?1:0,mates.map(nm)],p in s.ok?left(pending(s.ps,s.ok)):['btn','ok','حفظت دوري']]:[this.sc('walk'),...(s.nb?[]:[['crew',s.ps.map(i=>[nm(i),s.rl[i],ROLE6[s.rl[i]][0]])]]),left(pending(s.ps,s.ok))])];
   if(s.p==='door')return[['row',this.prac()?`باب تدريب: ${K6[0]}`:`الباب ${num(s.dr+1)}: ${K6[0]}`],this.sc('walk'),al,['big',K6[1]],...(s.dr===0?[['p',this.prac()?'الغلط هنا ما ينحسب. الكل يقول الصح، حتى الشرطي!':'قفلك عندك، وحله عند اثنين غيرك. اسألهم بصوت عالي!']]:s.nb&&s.dr===1?[['p','خلص التدريب! من الحين الشرطي يقدر يكذب.']]:[]),...this.notes()];
   if(s.p==='play'){const L=s.L,ids=Object.keys(L),done=ids.filter(i=>L[i].st),head=[['row',K6[0]],al];
    if(!me||jail)return[...head,...(me&&s.nb?[['h','انمسكت!'],['p','تابعهم وهم يكملون بدونك.']]:me?[['p',s.fog[p]?`دخّنت على ${nm(s.fog[p])}.`:'انمسكت، بس تقدر ترمي دخان على شاشة واحد:'],...(s.fog[p]?[]:[['pick','fog',names(ids.filter(i=>!L[i].st))]])]:[this.sc('play')]),['prog',ids.map(i=>[nm(i),L[i].st?1:0])],...this.notes()];
    const l=L[p],b=[...head];
    const tell=ids.flatMap(o=>L[o].by.slice(1).map((x,i)=>x===p?[o,i]:null)).filter(Boolean);
    const tl=['tells',s.ds[s.dr],tell.map(([o,i])=>[nm(o),L[o].h[i],L[o].st?1:0,globalThis.DEMO_TALK&&o!==p&&!L[o].st?(L[o].sd[i]?2:1):0,o,i])],lk=l&&!l.st;if(lk&&tell.length)b.push(['tabs6',tell.filter(([o])=>!L[o].st).length]);if(tell.length)b.push(tl);
    if(lk)b.push(['asks6',l.by.slice(1).map((x,i)=>[nm(x),!on(x)||!s.ps.includes(x)?l.h[i]:l.sd[i]||null,!on(x)||!s.ps.includes(x)?1:0]),s.ds[s.dr]],...(Object.values(s.fog).includes(p)?[['fog6']]:[]),['lock',s.ds[s.dr],l.q,l.t,s.lv],...fbk(p));
    else b.push(['h',l?'خلصت قفلك':'ما عليك قفل هالباب'],['p','ساعد الباقين، ولا أحد يعرف وش طلع لين يخلصون كلهم.'],['prog',ids.map(i=>[nm(i),L[i].st?1:0])]);
    b.push(...this.pow(p,cop));return[...b,...this.notes()]}
   if(s.p==='chk'){const bad=s.last.filter(x=>x[1]===2).length;return[['row',this.prac()?'خلص التدريب!':bad?bad===1?'الإنذار صاح!':`الإنذار صاح ${num(bad)} مرات!`:'نظيف! محد حس فيكم'],this.sc(bad&&!this.prac()?'bad':'ok'),al,...this.mine(p,bad),['locks',s.last.map(([by,st])=>[by.map(nm),st])],...this.notes()]}
   if(s.p==='meet'){const c=this.crew().filter(i=>!s.kn[i]),v=me&&s.v[p];return[['row','اجتماع العصابة'],al,['evid',s.log.map(([k,by])=>[KIND6[k][0],by.map(nm)]),c.map(i=>[nm(i),s.bad[i]||0,s.tot[i]||0,i]).sort((a,b)=>b[1]/(b[2]||1)-a[1]/(a[2]||1)),me&&!jail?p:0,v??null],...(s.log.length<4&&s.dr<(s.nb?2:1)?[['p','كل قفل خرب وراه ثلاثة: اللي فتحه، والاثنين اللي عطوه. مين يتكرر؟']]:[]),left(pending(this.crew(),s.v)),...(me&&!jail?this.pow(p,cop):[])]}
   if(s.p==='vd')return[['h',s.vd[0]],['verd',...s.vd.slice(1)],al,...this.notes()];
   return[]},
  // سطر لكل لاعب: وش صار بقفله هو، عشان ما يحسب غلط غيره عليه
  mine(p,bad){const s=S(),l=p&&s.last.find(x=>x[0][0]===p);if(this.prac())return[['mine6',l&&l[1]===2?2:1,!l?'هذا تدريب':l[1]===1?'قفلك سليم!':'قفلك خرب','هذا باب تدريب، والغلط ما ينحسب.']];if(!l)return[];const[o,a,b]=l[0];
   return[l[1]===1?['mine6',1,'قفلك سليم!',bad?'الإنذار صاح من قفل غيرك.':'']:l[2]?['mine6',2,'خلص الوقت وقفلك مقفول','استعجل عليهم الباب الجاي.']:['mine6',2,'قفلك خرب!',`إذا مشيت على كلامهم، فواحد منهم معلومته غلط: ${nm(a)} أو ${nm(b)}.`]]},
  notes(){const n=S().nt;return n.length?[['notes',n]]:[]},
  // القدرة تطلع للكل بنفس الشكل، والشرطي له خيار زيادة جواها
  pow(p,cop){const s=S();if(s.nb)return[];const k=s.rl[p],r=ROLE6[k],use=s.p==='play'&&!s.u[p]&&k!=='key',sp=s.spy?.[p];return[['power',k,r[1],r[2],s.u[p]?2:use?1:0,k==='eye'&&use?names(Object.keys(s.L).filter(i=>i!==p&&s.kn[i]!=='cop')):null,cop?[s.swd?.[p]?1:0,names(this.crew().filter(i=>i!==p&&!s.cops.includes(i)))]:null],...(sp&&s.p==='play'?[['peek6',s.ds[s.dr],nm(sp),this.papers(sp)]]:[])]},
  papers(x){const L=S().L;return Object.keys(L).flatMap(o=>L[o].by.slice(1).map((y,i)=>y===x?[nm(o),L[o].h[i]]:null)).filter(Boolean)},
  next(){const s=S();s.dr++;s.nt=[];s.fog={};s.spy={};enter('door',s.dr?s.nb?8:6:9)},
  deal(){const s=S(),k=s.ds[s.dr],c=this.crew(),o=mix(c.filter(on)),l=o.length>2?o:mix(c);s.L={};s.b2=0;
   l.forEach((p,i)=>{const z=LOCK6[k].make(s.lv),n=l.length,by=[p,l[(i+1)%n],l[(i+2)%n]];s.L[p]={...z,h:[...z.c],by,t:0,st:0,sd:[null,null]}});
   if(s.sw){const m=[];for(const p in s.L)s.L[p].by.slice(1).forEach((x,i)=>x===s.sw[1]&&m.push([p,i]));if(m.length){const[p,i]=pick6(m);s.L[p].h[i]=LOCK6[k].fake(s.L[p],i);s.swl.push([s.sw[1],nm(p)])}s.sw=null}
   if(globalThis.DEMO_TALK)for(const p in s.L){const L=s.L[p];L.by.slice(1).forEach((x,i)=>{if(x!=='p1')L.sd[i]=!this.prac()&&s.cops.includes(x)&&Math.random()<.5?LOCK6[k].fake(L,i):L.h[i]})}
   const out=s.cops.every(i=>s.kn[i]==='cop')?.75:1;enter('play',(KIND6[k][2]-s.lv*3+(l.length>8?8:0))*opt('t')*out)},
  act(p,a,v){const s=S();
   if(s.p==='learn'){if(!s.lr.includes(p)||s.ld[p])return;const[st,t]=s.ls[p]||[0,0];if(a==='know'){s.ld[p]=1;this.check()}else if(a==='try'&&!st){if(v===2)s.ls[p]=[1,0];else{s.ls[p]=[0,t+1];fb(p,'مو هو. دوّر اللون اللي قالوه الاثنين: الأخضر.')}}else if(a==='sy'&&st===1)s.ls[p]=[2,0];return}
   if(s.p==='role'){if(a==='ok'){s.ok[p]=1;this.check()}return}
   const cop=this.cop(p),jail=s.kn[p]==='cop';
   if(a==='swap'&&cop&&(s.p==='play'||s.p==='meet')&&!s.swd?.[p]&&!s.sw&&!s.nb&&s.dr<4&&this.crew().includes(v)&&!s.cops.includes(v)){(s.swd??={})[p]=1;s.swl??=[];s.sw=[p,v];return}
   if(s.p==='meet'){if(a==='acc'&&!jail&&(v==='skip'||(v!==p&&this.crew().includes(v)&&!s.kn[v]))){s.v[p]=v;this.check()}return}
   if(s.p!=='play')return;
   if(a==='fog'&&!s.nb&&jail&&!s.fog[p]&&s.L[v]&&!s.L[v].st){s.fog[p]=v;return}
   if(jail)return;
   if(a==='sy'&&globalThis.DEMO_TALK&&Array.isArray(v)){const L=s.L[v[0]],i=+v[1];if(L&&L.by[i+1]===p&&!L.sd[i])L.sd[i]=v[2]?L.h[i]:LOCK6[s.ds[s.dr]].fake(L,i);return}
   if(a==='pow'&&!s.nb&&!s.u[p]){const k=s.rl[p];if(k==='key')return;if(k==='eye'){if(v===p||!s.L[v])return;s.spy[p]=v}else if(k==='hack'){if(!s.al)return fb(p,'الإنذار أصلا طافي.');s.al--}else if(k==='bag')s.b2=1;else{s.end+=15000*slow();arm()}
    s.u[p]=1;s.nt.push(k==='eye'?`${nm(p)} شغّل الكاميرا المخفية`:k==='hack'?`${nm(p)} نزّل الإنذار نقطة`:k==='bag'?`${nm(p)} جاب شنطة كبيرة: فلوس هالباب دبل`:`${nm(p)} زوّد الوقت ١٥ ثانية`);return}
   const l=s.L[p];if(a==='try'&&l&&!l.st){if(LOCK6[s.ds[s.dr]].ok(l,v))l.st=1;else if(!s.nb&&s.rl[p]==='key'&&!s.u[p]){s.u[p]=1;l.t++;return fb(p,'غلط! بس يدك خفيفة ومحد حس. جرّب مرة ثانية.')}else l.st=2;this.check()}},
  check(){const s=S();
   if(learnt())return this.time();
   if(s.p==='role'&&!pending(s.ps,s.ok).length)return this.time();
   if(['play','meet','door'].includes(s.p)&&!s.cops.some(i=>s.ps.includes(i)))return this.over(1,'الشرطي طلع من اللعبة، وهربتوا!');
   if(s.p==='play'&&!Object.keys(s.L).some(i=>!s.L[i].st&&on(i)&&s.ps.includes(i)))return this.time();
   if(s.p==='meet'&&!pending(this.crew(),s.v).length)this.time()},
  time(){const s=S();
   if(s.p==='learn'){learned('bank');return enter('role',30)}
   if(s.p==='role')return this.next();
   if(s.p==='door')return this.deal();
   if(s.p==='play'){let ok=0,n=0;s.last=[];for(const i in s.L){const l=s.L[i];if(!l.st&&(!on(i)||!s.ps.includes(i)))continue;const st=l.st===1?1:2;n++;s.last.push([l.by,st,l.st?0:1]);if(this.prac()){if(st===1)ok++;continue}l.by.forEach(x=>s.tot[x]=(s.tot[x]||0)+1);if(st===1)ok++;else{s.al++;s.log.push([s.ds[s.dr],l.by]);l.by.forEach(x=>s.bad[x]=(s.bad[x]||0)+1)}}
    s.cash+=Math.round(LOOT6[s.dr+(s.nb&&s.dr===2?2:0)]*[1,1.5,2][s.lv]*(n?ok/n:0)*(s.b2?2:1)/5)*5;return enter('chk',9)}
   if(s.p==='chk'){if(s.al>=s.mx)return this.over(0,'الإنذار امتلى والشرطة طوّقت البنك!');if(s.dr>=s.ds.length-1)return this.over(1,'السيارة طارت، وهربتوا بالفلوس!');if(s.cops.some(i=>!s.kn[i])&&s.log.length){s.v={};s.nt=[];return enter('meet',opt('m'))}return this.next()}
   if(s.p==='meet'){const c={};for(const p in s.v)if(P(p))c[s.v[p]]=(c[s.v[p]]||0)+1;const l=Object.entries(c).sort((a,b)=>b[1]-a[1]),vs=Object.entries(s.v).filter(([p])=>P(p)).map(([p,x])=>[nm(p),x==='skip'?'':nm(x)]);
    if(!l.length||l[0][0]==='skip'||(l[1]&&l[1][1]===l[0][1])||!P(l[0][0])){s.vd=[l.length&&l[1]&&l[1][1]===l[0][1]?'تعادلت الأصوات':'ما اتهمتوا أحد','',0,vs];return enter('vd',6)}
    const x=l[0][0],y=s.cops.includes(x);s.kn[x]=y?'cop':'ok';if(y){for(const p in s.v)if(s.v[p]===x&&!s.cops.includes(p))s.hit[p]=(s.hit[p]||0)+1;s.nt=['بدون الشرطي الوقت أقل: الدورية بالطريق!']}else s.al++;
    s.vd=[y?`${nm(x)} هو الشرطي!`:`${nm(x)} بريء! وراح الوقت، وزاد الإنذار`,nm(x),y?1:2,vs];return enter('vd',8)}
   if(s.p==='vd'){if(s.al>=s.mx)return this.over(0,'الإنذار امتلى والشرطة طوّقت البنك!');return this.next()}},
  over(win,msg){const s=S(),m=[1,1.5,2][s.lv],all=s.cops.every(i=>s.kn[i]==='cop');s.d={};
   for(const p of s.ps){const c=s.cops.includes(p);give(p,Math.round((c?win?s.kn[p]?0:s.cash*.4:450*m*(s.kn[p]?.6:1):(win?s.cash:s.cash*.25)+(s.hit[p]||0)*80*m)/5)*5)}
   finish(['big',win?'هربتوا!':'انمسكتوا!'],this.sc(win?'escape':'caught'),['p',msg],['cops6',s.cops.map(i=>[nm(i),s.kn[i]==='cop'?1:0])],...(s.swl?.length?[['p',`الشرطي بدّل ورقة ${s.swl.map(([x,o])=>`${nm(x)} اللي كانت لـ${o}`).join('، و')}.`]]:[]),['p',win?`معكم ${num(s.cash)} ألف${all?', والشرطي مربوط بالكرسي':''}.`.replace(',','،'):`طاح أغلبها، وبقى معكم الربع من ${num(s.cash)} ألف.`])}};

 // ———— المزور
 const forge={
  start(){const s=S();s.a={};R.fq=(R.fq||[]).filter(x=>s.ps.includes(x.by));if(R.rn===1){R.fq=[];R.fs={}}if(R.fq.length)return this.look();s.w={};s.ps.forEach(i=>s.w[i]=i!=='p1'&&globalThis.DEMO_FORGE?draw('forge*',DEMO_FORGE):draw('forge',FORGE6));enter('org',opt('d')+15)},
  view(p,inn){const s=S(),me=inn&&p;
   if(s.p==='org')return me&&!(p in s.a)?[['row',`ارسم: ${s.w[p]}`],['p','هذي لوحتك الأصلية، والباقين بيزورونها بعدين.'],['pad',0]]:[['clk'],['h',me?'لوحتك دخلت المعرض':'كل واحد يرسم لوحته الأصلية'],left(pending(s.ps,s.a))];
   const A=s.o;
   if(s.p==='look')return[['row',p===A.by?'لوحتك انعرضت!':'احفظها زين!'],['frame',A.d,`«${A.w}» بريشة ${nm(A.by)}`],['p',p===A.by?'بتزور لوحتك بنفسك: ارسمها ثاني، وخل فيها فرق يخدعهم.':'بتختفي وترسمها من ذاكرتك.']];
   if(s.p==='copy')return me&&!(p in s.a)?[['row',p===A.by?'زوّر لوحتك':'زوّرها من ذاكرتك'],['pad',0]]:[['clk'],['h',me?'نسختك جاهزة':`يزورون لوحة ${nm(A.by)}`],left(pending(s.ps,s.a))];
   const own=s.g6.findIndex(x=>x[0]===p&&!x[2]);
   return[['row','وين الأصلية؟'],...(p===A.by?[['p','أنت الفنان، ما تصوّت. لا تضحك!']]:me?[['p',own>=0?'نسختك عليها علامة، وما تقدر تختارها.':'اضغط اللوحة اللي تحسها أصلية.']]:[]),['gal',s.g6.map((x,i)=>[x[1],i===own?'نسختك':'',0,[]]),me&&p!==A.by?1:0,s.v[p]??null,own],...(p in s.v||!me||p===A.by?[left(pending(s.ps.filter(i=>i!==A.by),s.v))]:[])]},
  look(){const s=S();s.a={};s.o=R.fq.shift();enter('look',opt('l'))},
  act(p,a,v){const s=S();
   if((s.p==='org'||s.p==='copy')&&a==='sub'&&Array.isArray(v)&&!(p in s.a)){s.a[p]=pack6(v,s.ps.length>8?340:700);this.check()}
   else if(s.p==='vote'&&a==='gal'&&p!==s.o.by&&s.g6[v]&&!(s.g6[v][0]===p&&!s.g6[v][2])){s.v[p]=v;this.check()}},
  check(){const s=S();if(s.p==='vote'?!pending(s.ps.filter(i=>i!==s.o.by),s.v).length:['org','copy'].includes(s.p)&&!pending(s.ps,s.a).length)this.time()},
  time(){const s=S();
   if(s.p==='org'){R.fq=mix(s.ps.filter(i=>(s.a[i]||'').length>30)).map(i=>({by:i,w:s.w[i],d:s.a[i]})).slice(0,R.rt-R.rn+1);if(!R.fq.length)return finish(['h','محد رسم شي!'],['p','نعيدها في الجولة الجاية.']);return this.look()}
   if(s.p==='look'){s.a={};return enter('copy',opt('d'))}
   if(s.p==='copy'){R.fs??={};const l=mix(s.ps.filter(i=>(s.a[i]||'').length>20)).sort((a,b)=>(R.fs[a]||0)-(R.fs[b]||0)).slice(0,7);if(!l.length)return finish(['h','محد زوّرها!'],['frame',s.o.d,`«${s.o.w}» بريشة ${nm(s.o.by)}`]);l.forEach(i=>R.fs[i]=(R.fs[i]||0)+1);s.g6=mix([[s.o.by,s.o.d,1],...l.map(i=>[i,s.a[i],0])]);s.v={};s.a={};return enter('vote',30)}
   if(s.p!=='vote')return;const by=s.g6.map(()=>[]);for(const p in s.v){if(!P(p))continue;const x=s.g6[s.v[p]];by[s.v[p]].push(nm(p));if(x[2]){give(p,2);give(s.o.by,1)}else give(x[0],1)}
   const k=s.g6.findIndex(x=>x[2]),m=s.g6.map((x,i)=>x[2]?-1:by[i].length),top=Math.max(...m);
   finish(['h',by[k].length?`عرفها ${num(by[k].length)} من ${num(Object.keys(s.v).length)}`:'محد عرف الأصلية!'],['gal',s.g6.map((x,i)=>[x[1],x[2]?`الأصلية: ${nm(x[0])}`:x[0]===s.o.by?`نسخة ثانية من ${nm(x[0])}`:nm(x[0]),x[2]?1:0,by[i]]),0,null,-1],...(top>0?[['p',`أخطر مزور: ${s.g6.filter((_,i)=>m[i]===top).map(x=>nm(x[0])).join('، ')}`]]:[]))}};

 // ———— آخر واحد في الجزيرة
 const isle={
  start(){const s=S(),n=s.ps.length,r=n<5?2:n<11?3:4;s.T=[];for(let q=-r;q<=r;q++)for(let z=-r;z<=r;z++)if(Math.abs(q+z)<=r)s.T.push(hk(q,z));s.at={};const mid=s.T.filter(k=>hd(k,'0,0')<r||n>12);
   const pos=[];for(const p of mix(s.ps)){const f=mix(s.T.filter(k=>!pos.includes(k))).sort((a,b)=>Math.min(9,...pos.map(x=>hd(b,x)))-Math.min(9,...pos.map(x=>hd(a,x))));const k=f.find(k=>mid.includes(k))||f[0];pos.push(k);s.at[p]=k}
   s.r0=r;s.dead=[];s.tn=0;s.an={};s.jp={};s.kl={};s.nu={};s.sunk=[];s.cr=[];s.sv={};s.ev=[];s.nut=null;learn('isle',()=>this.turn())},
  live(){const s=S();return s.ps.filter(i=>s.at[i]&&!s.dead.some(d=>d.includes(i)))},
  turn(){const s=S(),occ=this.live().map(i=>s.at[i]),f=s.T.filter(k=>!s.fresh?.includes(k));s.tn++;s.mv={};s.ev=[];
   const n=Math.max(1,Math.round(s.T.length*(s.tn===1?.12:s.tn<4?.2:.28))),w=k=>hd(k,'0,0')+Math.random()*2.2,c={};for(const p in s.sv)if(s.T.includes(s.sv[p]))c[s.sv[p]]=(c[s.sv[p]]||0)+1;const sh=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,1+Math.floor(s.dead.flat().length/4)).map(x=>x[0]);
   s.cr=[...new Set([...sh,...[...s.T].sort((a,b)=>w(b)-w(a)).slice(0,n)])];if(s.cr.length>=s.T.length&&s.T.length>1)s.cr=s.cr.slice(0,s.T.length-1);s.shk=sh;s.sv={};
   const free=s.T.filter(k=>!occ.includes(k)&&!s.cr.includes(k));s.nut=free.length?pick6(free):null;enter('pick',s.tn===1?opt('t')+8:opt('t'))},
  // وش يقدر يسوي من مكانه: خلايا جنبه، أو على بعد ثنتين إذا يبي ينط
  can(p){const s=S(),h=s.at[p],occ=Object.fromEntries(this.live().map(i=>[s.at[i],i]));return s.T.flatMap(k=>{const d=hd(k,h);return d===1?[[k,occ[k]?'p':'m']]:d===2&&R.rn>1&&!s.jp[p]&&!occ[k]?[[k,'j']]:[]})},
  isl(p,x={}){const s=S(),al=this.live();return['isl',{r:s.r0,T:s.T,cr:s.p==='pick'?s.cr:[],sk:s.p==='show'?s.sunk:[],shk:s.p==='pick'?s.shk||[]:[],nut:s.nut,at:s.ps.filter(i=>s.at[i]&&(al.includes(i)||s.p==='show'&&s.dead.at(-1)?.includes(i)&&s.dt===s.tn)).map(i=>[i,nm(i),s.at[i],al.includes(i)?s.p==='pick'&&s.lk?.[i]?2:1:3]),me:p||'',can:x.can||[],mv:x.mv||null}]},
  view(p,inn){const s=S(),me=inn&&p&&s.at[p],al=this.live(),liv=me&&al.includes(p);if(s.p==='learn')return this.les(me?p:'');const h=[['row',s.p==='show'?s.ev.length?'وش صار؟':'الموج هدى':liv?'اختار حركتك بالسر':me?'أنت قرش الحين!':`باقي ${num(al.length)} على الجزيرة`]];
   if(s.p==='show')return[...h,this.isl(p),['evs',s.ev.slice(0,7)]];
   if(liv){const c=this.can(p),m=s.mv[p];return[...h,this.isl(p,{can:c,mv:m||[s.at[p],'s']}),['p',!m?`${s.cr.includes(s.at[p])?'مكانك بيغرق! ':''}اضغط مكان جنبك تروح له، أو واحد جنبك تدفه.`:{m:'بتتحرك.',j:'بتنط خطوتين، والنطة مرة وحدة.',p:`بتدف ${nm(al.find(i=>s.at[i]===m[0]))}. إذا تحرك من مكانه تطيح مكانه.`,a:'بتثبت: اللي يدفك يرتد.',s:'بتبقى مكانك.'}[m[1]]],...(s.tn===1&&R.rn===2?[['p','جديد: تقدر تنط خطوتين، أو تثبت مكانك فاللي يدفك يرتد. كل وحدة مرة.']]:[]),['acts6',[['s','ابقى',1],...(R.rn>1?[['a',s.an[p]?'المرساة خلصت':'ثبّت المرساة',s.an[p]?0:1]]:[])],m?.[1]||''],['btn','lock',s.lk?.[p]?'غيّرت رأيي':'اعتمد',s.lk?.[p]?'alt':'']]}
   if(me)return[...h,this.isl(p,{can:s.T.filter(k=>!s.cr.includes(k)).map(k=>[k,'x']),mv:s.sv[p]?[s.sv[p],'x']:null}),['p','اضغط مكان تبيه يغرق الدور الجاي. الأكثر أصوات يغرق.']];
   return[...h,this.isl(p),['p','المكان المشقق يغرق نهاية الدور.']]},
  les(p){const s=S();if(!p||!s.lr.includes(p)||s.ld[p])return wait6(p);const[st,mv]=s.ls[p]||[0,0],o=mates6(p)[0],T=['0,0',...HEX6.map(([a,b])=>hk(a,b))],me=st===1?'1,0':'0,0',to=['1,0','0,0','-1,0'][st];
   const at=[[p,nm(p),me,1],...(st>1?[[o,nm(o),st===2?'-1,0':'-2,0',st===2?1:3]]:[])],L=[['هذا أنت، حولك حلقة بيضا. اضغط المكان اللي عليه السهم، ثم «اعتمد».'],['مكانك صار أحمر، يعني بيغرق نهاية الدور! اهرب منه.'],[`جنبك ${nm(o)}، والبحر ورا. اضغط الصورة عشان تدف، ثم «اعتمد».`],[`طيّحت ${nm(o)} في البحر! وآخر واحد يبقى على الجزيرة يفوز.`]][st][0];
   return[['row',`تعليم سريع: ${num(st+1)} من ٤`],['teach',L,st<3?'hex:'+to:''],['isl',{r:1,T:st>1?T.filter(k=>!['1,0','1,-1'].includes(k)):T,cr:st===1?['1,0','1,-1']:[],sk:[],shk:[],nut:null,at,me:p,can:st<3?[[to,st===2?'p':'m']]:[],mv:mv?[to,st===2?'p':'m']:null}],
    ...(st<3?[['btn','lock','اعتمد'],['btn','know','أعرفها، تخطي','alt']]:[['p','في اللعب الكل يختار بالسر، وتتنفذ حركاتكم مع بعض. إذا دفيت واحد وهرب، تروح مكانه.'],['btn','know','فهمت، يله نبدأ']])]},
  act(p,a,v){const s=S();if(s.p==='learn'){if(!s.lr.includes(p)||s.ld[p])return;const[st,mv]=s.ls[p]||[0,0];if(a==='know'){s.ld[p]=1;this.check()}else if(st<3&&a==='go'&&v===['1,0','0,0','-1,0'][st])s.ls[p]=[st,1];else if(st<3&&a==='lock'&&mv)s.ls[p]=[st+1,0];return}if(s.p!=='pick'||!s.at[p])return;const liv=this.live().includes(p);
   if(a==='go'){if(!liv){if(s.T.includes(v)&&!s.cr.includes(v))s.sv[p]=v;return}if(s.lk?.[p])delete s.lk[p];const c=this.can(p).find(x=>x[0]===v);if(v===s.at[p])s.mv[p]=[v,'s'];else if(c)s.mv[p]=[...c];return}
   if(!liv)return;if(a==='st6'&&(v==='s'||(v==='a'&&R.rn>1&&!s.an[p]))){if(s.lk?.[p])delete s.lk[p];s.mv[p]=[s.at[p],v]}
   else if(a==='lock'){s.lk??={};if(s.lk[p])delete s.lk[p];else{s.mv[p]??=[s.at[p],'s'];s.lk[p]=1}this.check()}},
  check(){const s=S(),l=this.live();if(learnt())return this.time();if(s.p==='pick'){if(l.length<2)return this.end();if(!l.some(i=>on(i)&&!s.lk?.[i]))this.time()}},
  time(){const s=S();if(s.p==='learn'){learned('isle');return this.live().length<2?this.end():this.turn()}if(s.p==='show'){if(this.live().length<2||!s.T.length)return this.end();return this.turn()}if(s.p!=='pick')return;this.solve()},
  solve(){const s=S(),l=this.live(),A={...s.at},M=Object.fromEntries(l.map(i=>[i,s.mv[i]||[A[i],'s']])),B={...A},out={},E=(...x)=>s.ev.push(x);s.lk={};
   for(const i of l){if(M[i][1]==='a')s.an[i]=1;if(M[i][1]==='j')s.jp[i]=1}
   // ١. اللي يتحركون: إذا اثنين على نفس المكان يرتدون
   const mv=l.filter(i=>'mj'.includes(M[i][1])),cnt={};mv.forEach(i=>(cnt[M[i][0]]??=[]).push(i));for(const k in cnt)if(cnt[k].length>1)E('x',`${list(cnt[k])} تصادموا ورجعوا`);else B[cnt[k][0]]=k;
   // ٢. الدف: يصيب اللي ما تحرك. الهارب يخلي الدافع يندفع لمكانه، والثابت يرد الدفة
   const hit={},ps=l.filter(i=>M[i][1]==='p');for(const i of mix(ps)){const t=l.find(j=>A[j]===M[i][0]);if(!t)continue;const[q,r]=hp(A[i]),[x,y]=hp(A[t]),d=[x-q,y-r];
    if(M[t][1]==='a'){const k=hk(q-d[0],r-d[1]);E('a',`${nm(t)} ثابت، و${nm(i)} ارتد`);(hit[i]??=[]).push([k,t])}
    else if(B[t]!==A[t]){const z=ps.filter(j=>M[j][0]===M[i][0]);if(z.length===1&&!l.some(j=>B[j]===A[t])){B[i]=A[t];E('m',`${nm(t)} هرب، و${nm(i)} اندفع مكانه`)}}
    else(hit[t]??=[]).push([hk(x+d[0],y+d[1]),i])}
   for(const t in hit){const c={};hit[t].forEach(([k])=>c[k]=(c[k]||0)+1);const m=Math.max(...Object.values(c)),k=pick6(Object.keys(c).filter(k=>c[k]===m)),by=hit[t].filter(x=>x[0]===k).map(x=>x[1]);
    if(!s.T.includes(k)){B[t]=k;out[t]=by;E('d',`${list(by)} طيّح ${nm(t)} في البحر!`)}else if(l.some(j=>j!==t&&B[j]===k))E('p',`${list(by)} دف ${nm(t)}، بس ما فيه مكان`);else{B[t]=k;out[t]=out[t]||null;s.pb={...s.pb,[t]:by};E('p',`${list(by)} دف ${nm(t)}`)}}
   Object.assign(s.at,B);
   if(s.nut){const w=l.find(i=>B[i]===s.nut&&!Array.isArray(out[i]));if(w){s.nu[w]=(s.nu[w]||0)+1;E('n',`${nm(w)} أخذ جوزة الهند`)}}
   // ٣. الغرق
   s.sunk=s.cr;s.T=s.T.filter(k=>!s.cr.includes(k));const dead=[];for(const i of l){const o=Array.isArray(out[i]);if(o||!s.T.includes(s.at[i])){dead.push(i);const by=o?out[i]:s.pb?.[i];if(by)by.forEach(j=>j!==i&&(s.kl[j]=(s.kl[j]||0)+1));if(!o)E('d',by?`${nm(i)} غرق بسبب دفة ${list(by)}`:`${nm(i)} غرق مع مكانه`)}}
   s.pb={};if(dead.length){s.dead.push(dead);s.dt=s.tn}enter('show',7+Math.min(3,s.ev.length*.5))},
  end(){const s=S(),l=this.live(),rank=l.length?[l,...s.dead.slice().reverse()]:s.dead.slice().reverse(),pt=[5,3,1];let k=0;for(const g of rank){for(const i of g)if(P(i)&&pt[k])give(i,pt[k]);k+=g.length;if(k>2)break}
   for(const i of s.ps){const x=(s.kl[i]||0)*2+(s.nu[i]||0);if(x)give(i,x)}
   const w=(rank[0]||[]).filter(P),kt=Object.entries(s.kl).sort((a,b)=>b[1]-a[1])[0];finish(['big',w.length===1?`${nm(w[0])} آخر واحد!`:w.length?'غرقوا مع بعض!':'محد بقى'],...(w.length>1?[['p',list(w)]]:[]),this.isl(''),...(kt&&P(kt[0])?[['p',`أكثر واحد غدر: ${nm(kt[0])}، طيّح ${num(kt[1])}`]]:[]))}};
 return{bank,forge,isle}}
