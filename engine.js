'use strict';
// محرك الغرفة: يشتغل على جوال واحد من اللاعبين (المشغّل)، بدون أي صلاحيات زيادة له.
// كل شاشة قائمة «بلوكات» مثل ['big','نص'] يرسمها app.js. ما يطلع سر لاعب إلا في شاشته.
const TEAMS=['الأحمر','الأزرق','الأصفر','الأخضر'];
const num=x=>Number(x).toLocaleString('ar-EG',{useGrouping:Number(x)>9999});
const latin=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const toNum=s=>parseFloat(latin(s).replace(/[^\d.-]/g,''));
const rnd=k=>Math.floor(Math.random()*k);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>latin(s).replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/[ىئ]/g,'ي').replace(/ؤ/g,'و').replace(/[^\p{L}\p{N}\s]/gu,' ').trim().toLowerCase().split(/\s+/).map(w=>w.length>4?w.replace(/^ال/,''):w).join(' ');
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
// ٢ صح، ١ قريب، ٠ غلط
const judge=(a,b)=>{a=norm(a).replace(/ /g,'');b=norm(b).replace(/ /g,'');if(!a)return 0;if(a===b)return 2;const d=lev(a,b);return b.length>4&&d===1?2:b.length>3&&d<=2?1:0};
const gameOf=id=>G.find(g=>g.id===id);
const NEED={trivia:2,koora:2,top10:3,feud:3};
const parseMine=(g,text)=>(text||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>line(s.replace(/،/g,g.need?'/':'،'))).filter(o=>o.q&&(!g.need||o.r.length>=(NEED[g.id]||1))&&(!g.num||!isNaN(toNum(o.r[0])))&&(g.id!=='scramble'||(o.q.length>3&&!/\s/.test(o.q)))).map(o=>({q:o.q.slice(0,120),r:o.r.slice(0,10).map(x=>x.slice(0,60))}));

function Engine(io,saved){
 const R=saved||{code:io.code,pub:io.pub||null,tk:{},ban:[],ps:[],n:0,kk:{},sk:{},rd:{},out:{},seen:{},cfg:{},ch:null,rn:0,rt:0,fin:null,te:0,teams:false,tc:2,ts:[0,0,0,0],g:null,st:null,k:0,used:io.used||{},cus:{},msg:null};
 let timer,s=R.st;
 const now=()=>Date.now();
 const P=id=>R.ps.find(p=>p.id===id),nm=id=>P(id)?.n||'لاعب طلع',on=id=>!!P(id)?.on;
 const list=a=>a.map(nm).join('، ');
 const players=()=>R.ps.filter(p=>!p.scr);
 const team=id=>P(id)?.t??0;
 const give=(id,x)=>{const p=P(id);if(!p)return;p.s+=x;s.d[id]=(s.d[id]||0)+x;if(R.teams)R.ts[p.t]+=x};
 const enter=(p,sec)=>{R.k++;s.p=p;s.end=sec?now()+sec*1000*(io.slow||1):0;arm()};
 const arm=()=>{clearTimeout(timer);if(s?.mark&&s.p!=='res'&&now()<s.end){timer=setTimeout(()=>{s.mark=0;s.hl=true;arm();push()},Math.max(0,s.mark-now()));return}if(R.te&&(!s||s.p==='res')){timer=setTimeout(()=>{late();push()},Math.max(0,R.te-now())+300);return}if(!s)return;const t=s.p==='run'&&s.boom?s.boom:s.end;if(t)timer=setTimeout(()=>{game().time?.();push()},Math.max(0,t-now())+(s.boom||s.p==='look'?0:['kharban','harf','forge'].includes(s.g)?2500:700))};
 // نهاية جولة: تطلع النتيجة ثواني، ثم الجولة اللي بعدها لحالها، وبعد آخر جولة منصة الفوز
 const finish=(...b)=>{s.res=b;delete s.boom;delete s.mark;R.sk={};R.rd={};if(['koora','gass','same'].includes(s.g))return podium();R.te=now()+12000*(io.slow||1);enter('res',0)};
 const podium=()=>{const rows=board().map(x=>x.slice(0,2)),top=rows[0]?.[1]||0;let win=[];
  if(top>0){if(R.teams){const t=Array.from({length:R.tc},(_,i)=>i).filter(i=>R.ts[i]===top);win=t.map(i=>`الفريق ${TEAMS[i]}`);players().forEach(p=>t.includes(p.t)&&p.w++)}else{const w=players().filter(p=>p.s===top&&!R.out[p.id]);w.forEach(p=>p.w++);win=w.map(p=>p.n)}}
  R.fin={g:R.g,rows,win};s=R.st=null;R.k++;R.rd={};R.sk={};wait(20)};
 const draw=(key,l)=>{let u=(R.used[key]||[]).filter(i=>i<l.length);if(u.length>=l.length)u=l.length>1?u.slice(-1):[];const left=l.map((_,i)=>i).filter(i=>!u.includes(i)),i=left[rnd(left.length)];R.used[key]=[...u,i];return l[i]};
 const mine=id=>parseMine(gameOf(id),Object.values(R.cus[id]||{}).join('\n'));
 const pull=()=>{const id=s.g,m=mine(id),src=m.length?'both':'site',own=src==='mine'||(src==='both'&&Math.random()<Math.max(.35,m.length/(m.length+L[id].length)));return own?draw(id+'*',m):draw(id,L[id])};
 const pending=(ids,map)=>ids.filter(i=>on(i)&&!(i in map));
 // اللي لعب أقل ياخذ الدور، ومع الفرق يتناوبون
 const perf=()=>{let c=s.ps.filter(on);if(!c.length)c=s.ps;if(R.teams){const cnt={};c.forEach(i=>cnt[team(i)]??=R.tp?.[team(i)]||0);const m=Math.min(...Object.values(cnt));c=c.filter(i=>cnt[team(i)]===m)}const m=Math.min(...c.map(i=>P(i).c||0));c=mix(c.filter(i=>(P(i).c||0)===m));P(c[0]).c=(P(c[0]).c||0)+1;R.tp??={};R.tp[team(c[0])]=(R.tp[team(c[0])]||0)+1;return c[0]};
 const guessers=x=>{const o=s.ps.filter(i=>i!==x),mates=o.filter(i=>team(i)===team(x));return R.teams&&mates.length?mates:o};
 const names=ids=>ids.map(i=>[i,nm(i)]);
 const few=ids=>ids.length>6?`${list(ids.slice(0,5))} و${num(ids.length-5)} غيرهم`:list(ids);
 const left=ids=>['p',ids.length?`باقي: ${few(ids)}`:'ثواني…'];
 const fb=(id,t)=>{s.fb??={};s.fb[id]=[t,(s.fb[id]?.[1]||0)+1]};
 const fbk=id=>s.fb?.[id]?[['fb',...s.fb[id]]]:[];
 const feed=(t)=>{s.feed=[t,...(s.feed||[])].slice(0,4)};

 const quiz=id=>({
  start(){s.w=pull();const o=id==='mathal'?[s.w.r[0],...mix([...new Set(L.mathal.map(x=>x.r[0]))].filter(x=>x!==s.w.r[0])).slice(0,3)]:s.w.r;s.o=mix(o);s.a={};s.ord=[];enter('q',22)},
  view(id2,inn){const done=id2 in s.a;return[['clk'],['big',s.w.q+(id==='mathal'?'…':'')],inn?['pick','ans',s.o.map((x,i)=>[i,x]),s.a[id2]]:['opts',s.o],['p',done?'وصل جوابك.':'']].filter(b=>b[1]!=='').concat(done||!inn?[left(pending(s.ps,s.a))]:[])},
  act(p,a,v){if(a==='ans'&&!(p in s.a)&&s.o[v]!==undefined){s.a[p]=+v;s.ord.push(p);this.check()}},
  check(){if(s.p==='q'&&!pending(s.ps,s.a).length)this.time()},
  time(){const r=s.o.indexOf(s.w.r[0]),ok=s.ord.filter(i=>s.a[i]===r);ok.forEach((i,k)=>give(i,k?2:3));finish(['p',s.w.q],['big',s.w.r[0]],['p',ok.length?`جاوبوا صح: ${list(ok)}${ok.length>1?`. والأسرع ${nm(ok[0])}`:''}`:'محد جابها!'])}});
 const stage=(id)=>{const head=id==='head';return{
  start(){s.x=perf();s.gs=guessers(s.x);s.log=[];if(head)s.help=mix(s.gs.filter(on))[0]||s.gs[0];if(id==='taboo'){const o=s.ps.filter(i=>i!==s.x&&!(R.teams&&team(i)===team(s.x)));s.judge=mix(o.filter(on))[0]||null}enter('ready',30)},
  view(p){const g=gameOf(id),me=p===s.x;
   if(s.p==='ready')return me?[['p','دورك!'],['h',head?'أنت تخمّن':{charades:'أنت تمثّل',sound:'أنت تقلّد الصوت',taboo:'أنت تشرح'}[id]],['p',head?'الكلمة تطلع عند الباقين، وهم يشرحون لك.':g.r[1]],['btn','go','جاهز، شغّل الوقت']]:[['p','الدور على'],['big',nm(s.x)],['p',s.gs.includes(p)?(head?'بتطلع لكم الكلمة، اشرحوها بدون ما تقولونها.':'ركّز وخمّن بصوت عالي.'):p&&p===s.judge?'أنت الحكم: لو قال كلمة ممنوعة اضغط الزر.':'تابعوا.']];
   const hits=['p',`عرفوا ${num(s.log.length)}`],ban=id==='taboo'?[['ban',s.w.r]]:[];
   if(head)return me?[['clk'],['big','خمّن!'],['p','اسألهم واسمع شرحهم.'],hits]:s.gs.includes(p)||!p?[['clk'],['big',s.w.q],p===s.help?['two',['ok','عرفها',s.x],['skip','تخطي']]:['p','اشرحوا له بدون ما تقولون الكلمة.'],hits]:[['clk'],['p',`${nm(s.x)} يخمّن.`],hits];
   if(me)return[['clk'],['big',s.w.q],...ban,['p','مين عرفها؟ اضغط اسمه.'],['pick','ok',names(s.gs)],['btn','skip','تخطي','alt'],hits];
   if(p&&p===s.judge)return[['clk'],['big',s.w.q],...ban,['btn','buzz','قال كلمة ممنوعة!'],hits];
   return[['clk'],['art',id],['h',`${nm(s.x)} ${{charades:'يمثّل',sound:'يقلّد',taboo:'يشرح'}[id]}`],['p',s.gs.includes(p)?'خمّن بصوت عالي!':'تابعوا.'],hits]},
  act(p,a,v){
   if(s.p==='ready'){if(a==='go'&&p===s.x){s.w=pull();enter('play',60)}return}
   if(s.p!=='play')return;const ctl=head?s.help:s.x;
   if(a==='ok'&&p===ctl){if(head)give(s.x,1);else{if(!s.gs.includes(v))return;give(s.x,1);if(!R.teams)give(v,1)}s.log.push(s.w.q)}
   else if(a==='buzz'&&p===s.judge)give(s.x,-1);
   else if(!(a==='skip'&&p===ctl))return;
   s.w=pull();R.k++},
  time(){if(s.p==='ready'){s.w=pull();return enter('play',60)}if(s.p!=='play')return;finish(['p',`${nm(s.x)} خلّص الوقت`],['big',s.log.length?`عرفوا ${num(s.log.length)}`:'ولا كلمة!'],...(s.log.length?[['p',s.log.join('، ')]]:[]))}}};
 const typed=(id)=>({
  start(){s.w=pull();s.ok=[];s.try={};
   if(id==='scramble'){do s.l=mix([...s.w.q]);while(s.l.join('')===s.w.q&&new Set(s.w.q).size>1);enter('q',45)}else{s.c=1;enter('q',14)}},
  view(p,inn){const got=s.ok.includes(p),b=[['clk']];
   if(id==='scramble')b.push(['h',s.w.r[0]?`الفئة: ${s.w.r[0]}`:'رتّبوا الحروف'],['tiles',s.l]);
   else b.push(['p',`وش المدينة؟ (${num(s.w.r.length-s.c+1)} نقاط)`],...s.w.r.slice(0,s.c).map((c,i)=>[i===s.c-1?'big':'p',c]));
   if(got)b.push(['h','عرفتها!'],left(pending(s.ps,Object.fromEntries(s.ok.map(i=>[i,1])))));
   else if(inn)b.push(...(id==='city'&&s.try[p]===s.c?[['p','محاولة وحدة لكل تلميح. انتظر اللي بعده.']]:[['say','اكتب الجواب']]),...fbk(p));
   if(s.ok.length)b.push(['p',`عرفوها: ${list(s.ok)}`]);return b},
  act(p,a,v){if(a!=='say'||s.ok.includes(p)||(id==='city'&&s.try[p]===s.c))return;const j=judge(v,s.w.q);if(j===2){give(p,id==='city'?s.w.r.length-s.c+1:Math.max(1,3-s.ok.length));s.ok.push(p);this.check()}else{s.try[p]=s.c;fb(p,j?'قريب جدًا!':'مو هي.')}},
  check(){if(s.p==='q'&&!s.ps.some(i=>on(i)&&!s.ok.includes(i)))this.done()},
  time(){if(id==='city'&&s.c<s.w.r.length){s.c++;s.end=now()+14000;arm()}else this.done()},
  done(){finish(['p','الجواب'],['big',s.w.q],['p',s.ok.length?`عرفوها: ${list(s.ok)}`:'محد عرفها!'])}});

 const GAMES={
  feud:{ // جولة لكل فريق بالتناوب. بعد الأخطاء محاولة للفريق الثاني، وإذا صابت يكمل اللوحة لين يغلط
   mem(t){return s.ps.filter(i=>team(i)===t&&on(i))},
   start(){if([0,1].some(t=>!this.mem(t).length))spread();
    const first=R.rn%2?1:0;s.tm=[first,1-first];s.c=0;s.st=false;s.took=false;s.w=pull();s.o=s.w.r.slice(0,8).map(x=>x.split('~').map(y=>y.trim()));s.f={};s.xs=0;s.said=[];const n=Math.floor((R.rn-1)/2);s.nn=[n,n];this.turn()},
   val(i){const n=s.o.length;return Math.round(200*(n-i)/(n*(n+1)))},
   pot(){return Object.keys(s.f).reduce((a,i)=>a+this.val(+i),0)},
   find(v){const t=' '+norm(v)+' ';let h=s.o.findIndex(x=>x.some(y=>norm(y)===t.trim()));if(h<0)h=s.o.findIndex((x,i)=>!(i in s.f)&&x.some(y=>judge(v,y)===2));if(h<0)h=s.o.findIndex((x,i)=>!(i in s.f)&&x.some(y=>norm(y).length>2&&(t.includes(' '+norm(y)+' ')||(norm(v).length>3&&(' '+norm(y)+' ').includes(t)))));return h},
   tn(c){return`الفريق ${TEAMS[s.tm[c]]}`},
   col(){return['red','blue'][s.tm[s.p==='res'?s.won:s.c]]},
   sides(){return['sides',s.tm.map((t,c)=>[t,TEAMS[t],s.ps.filter(i=>team(i)===t).map(i=>[nm(i),s.p!=='res'&&i===s.cur]),c===s.c,R.ts[t]])]},
   slots(all){return['slots',s.o.map((x,i)=>i in s.f?[x[0],num(this.val(i))]:all?[x[0],'']:null)]},
   view(p){const mine=p&&team(p)===s.tm[s.c],f=s.feed?.length?[['feed',s.feed.slice(0,2)]]:[],x=opt('x');
    const top=[this.sides(),['row',s.w.q],this.slots(),['xs',s.st?x:s.xs,x]];
    const head=s.st?s.took?`${this.tn(s.c)} سرقها ويكمل! أول غلطة تنهي الجولة.`:`محاولة وحدة للفريق ${TEAMS[s.tm[s.c]]} ${this.pot()?`على ${num(this.pot())} نقطة`:''}`:`جولة ${this.tn(s.c)}`;
    return[...top,['p',head],...(p===s.cur?[['h','دورك!'],['say','جواب واحد بس'],...fbk(p)]:[['h',`الجواب عند ${nm(s.cur)}`],...(p?[['p',mine?s.st&&!s.took?'ساعدوه، هي محاولة وحدة.':'جهّز جوابك، دورك جاي.':s.st?'ادعوا إنهم يغلطون!':'فكروا بجواب، يمكن تجيكم الفرصة.']]:[])]),...f]},
   act(p,a,v){if(a!=='say'||p!==s.cur||!norm(v))return;const t=String(v).trim().slice(0,40),pass=['ما ادري','مدري','ما اعرف','باس'].includes(norm(v)),h=pass?-1:this.find(v);
    // المكرر له تنبيه واحد في الدور، والثاني ينحسب غلطة
    const rep=h in s.f?'هذي مكشوفة':h<0&&!pass&&s.said.includes(norm(v))?'انقالت قبل وغلط':'';if(rep){if(!s.wr){s.wr=true;return fb(p,rep+'. باقي لك محاولة وحدة.')}feed([nm(p),t,false]);return this.miss()}
    feed([nm(p),t,h>=0]);if(h<0){s.said.push(norm(v));return this.miss()}
    s.f[h]=1;if(s.st)s.took=true;Object.keys(s.f).length===s.o.length?this.end(s.c):this.turn()},
   turn(){const m=this.mem(s.tm[s.c]);if(!m.length)return s.st?this.end(0):this.steal();s.cur=m[s.nn[s.c]++%m.length];s.fb={};s.wr=false;enter('play',opt('t')+(s.st&&!s.took?15:0))},
   miss(){if(s.st)return this.end(s.took?1:0);if(++s.xs>=opt('x'))this.steal();else this.turn()},
   steal(){if(!this.mem(s.tm[1]).length)return this.end(0);s.st=true;s.c=1;this.turn()},
   end(c){const x=this.pot();s.won=c;R.ts[s.tm[c]]+=x;s.td={[s.tm[c]]:x};finish(['p',c?'سرقوا الجولة!':Object.keys(s.f).length===s.o.length?'كشفوا اللوحة كلها!':s.st?'ما قدروا يسرقونها!':'خلصت الجولة'],['big',`${this.tn(c)} +${num(x)}`],['p',s.w.q],this.slots(true))},
   check(){if(s.p==='play'&&!on(s.cur))this.turn()},
   time(){if(s.p==='play'){feed([nm(s.cur),'خلص وقته']);this.miss()}}},
  gass:{ // كل واحد يكتب جواب كذب، ثم يختارون الصح من بينها. الأسئلة ورا بعض
   start(){s.i=0;this.ask()},
   ask(){s.w=pull();s.t=s.w.r[0].split('~').map(x=>x.trim());s.lie={};s.a={};s.fb={};enter('w',opt('t'))},
   head(){return['p',`السؤال ${num(s.i+1)} من ${num(opt('r'))}`]},
   view(p,inn){
    if(s.p==='w'){const done=p in s.lie;return[this.head(),['clk'],['h',s.w.q],...(inn&&!done?[['p','اكتب جواب غلط بس يبان صح.'],['say','كذبتك'],...fbk(p)]:[...(done?[['p',`كذبتك: ${s.lie[p]}`]]:[]),left(pending(s.ps,s.lie))])]}
    if(s.p==='v')return[['clk'],['h',s.w.q],['p','واحد منها بس صح.'],inn?['pick','ans',s.o.map((x,i)=>[i,x.t]).filter(([i])=>!s.o[i].by.includes(p)),s.a[p]]:['opts',s.o.map(x=>x.t)],...(p in s.a||!inn?[left(pending(s.ps,s.a))]:[])];
    const g=s.pts[p]||0;return[['p',s.w.q],['big',s.t[0]],...(inn?[['h',g?`+${num(g)}`:'انقصّ عليك!']]:[]),['lies',s.o.map((x,i)=>[x.t,x.ok?'الصح':x.by.length?`كذبة ${list(x.by)}`:'من عندنا',list(this.who(i)),x.ok]).sort((a,b)=>!!b[3]-!!a[3])]]},
   who(i){return Object.keys(s.a).filter(p=>s.a[p]===i)},
   act(p,a,v){
    if(s.p==='w'&&a==='say'&&!(p in s.lie)){const t=String(v).trim().slice(0,40);if(!norm(t))return;if(s.t.some(x=>judge(t,x)===2))return fb(p,'هذا الجواب الصح! اكتب كذبة غيره.');s.lie[p]=t;this.check()}
    else if(s.p==='v'&&a==='ans'&&!(p in s.a)&&s.o[v]&&!s.o[v].by.includes(p)){s.a[p]=+v;this.check()}},
   check(){if((s.p==='w'&&!pending(s.ps,s.lie).length)||(s.p==='v'&&!pending(s.ps,s.a).length))this.time()},
   time(){
    if(s.p==='w'){const o=[{t:s.t[0],by:[],ok:true}];
     for(const p in s.lie){const same=o.find(x=>!x.ok&&norm(x.t)===norm(s.lie[p]));same?same.by.push(p):o.push({t:s.lie[p],by:[p]})}
     const more=s.w.r.slice(1);
     for(const t of more)if(o.length<4&&!o.some(x=>judge(t,x.t)===2)&&!s.t.some(x=>judge(t,x)===2))o.push({t,by:[]});
     s.o=mix(o);if(o.length<3&&!Object.keys(s.lie).length){s.a={};s.pts={};enter('rev',6);return}enter('v',35);return}
    if(s.p==='v'){s.pts={};const add=(p,x)=>{if(!P(p))return;s.pts[p]=(s.pts[p]||0)+x;give(p,x)};s.o.forEach((x,i)=>{const w=this.who(i);if(x.ok)w.forEach(p=>add(p,2));else x.by.forEach(b=>w.length&&add(b,w.length))});enter('rev',10);return}
    if(++s.i<opt('r'))return this.ask();
    const m=Math.max(0,...Object.values(s.d)),w=s.ps.filter(i=>m&&s.d[i]===m);finish(['p',w.length>1?'أكبر كذابين':'أكبر كذاب'],['big',w.length?list(w):'محد!'],['p','مجموع نقاط اللعبة كلها.'])}},
  top10:{ // الكل يكتب مع بعض، والخانة لأول واحد يجيبها. الترتيب المتأخر نقاطه أكثر
   start(){s.w=pull();s.o=s.w.r.map(x=>x.split('~').map(y=>y.trim()));s.f={};s.tr={};s.gd=[];enter('q',opt('t'))},
   lft(p){return opt('x')-(s.tr[p]||0)}, // الغلط بس ينقص المحاولات
   slots(all){return['slots',s.o.map((x,i)=>i in s.f?[x[0],nm(s.f[i])]:all?[x[0],'']:null)]},
   view(p,inn){return[['row',s.w.q],this.slots(),...(!inn?[]:this.lft(p)<1?[['h','خلصت محاولاتك'],['p','تابع القائمة لين يخلصون.']]:[['say','اكتب واحد من القائمة'],...fbk(p),['p',this.lft(p)===1?'باقي لك غلطة وحدة':this.lft(p)===2?'باقي لك غلطتين':`باقي لك ${num(this.lft(p))} غلطات`]])]},
   act(p,a,v){if(a!=='say'||s.p!=='q'||!s.ps.includes(p)||this.lft(p)<1||!norm(v))return;let hit=-1,near=false;
    for(const exact of[1,0])if(hit<0)hit=s.o.findIndex(x=>x.some(y=>{const j=judge(v,y);if(j===1)near=true;return exact?norm(v)===norm(y):j===2}));
    if(hit<0){if(near)return fb(p,'قريب، تأكد من الكتابة!');const k=p+' '+norm(v);if(s.gd.includes(k))return fb(p,'كتبتها قبل، غيرها.');s.gd.push(k);s.tr[p]=(s.tr[p]||0)+1;fb(p,'مو من القائمة.');return this.check()}
    if(hit in s.f)return fb(p,s.f[hit]===p?'جبتها قبل!':`انأخذت قبلك! (${nm(s.f[hit])})`);
    s.f[hit]=p;give(p,hit+1);fb(p,`رقم ${num(hit+1)}! +${num(hit+1)}`);this.check()},
   check(){if(s.p==='q'&&(Object.keys(s.f).length===s.o.length||!s.ps.some(i=>on(i)&&this.lft(i)>0)))this.time()},
   time(){if(s.p!=='q')return;const n=Object.keys(s.f).length;finish(['h',n===s.o.length?'كشفتوها كلها!':`كشفتوا ${num(n)} من ${num(s.o.length)}`],['p',s.w.q],this.slots(true))}},
  koora:{ // مباراة من ١٠ أسئلة تمشي لحالها، والأخير بدبل نقاط
   start(){s.i=0;s.run={};this.ask()},
   ask(){s.w=pull();s.o=mix(s.w.r.slice(0,4));s.a={};s.ord=[];enter('q',opt('t'))},
   head(){return['p',s.i===opt('r')-1?'السؤال الأخير، بدبل النقاط!':`السؤال ${num(s.i+1)} من ${num(opt('r'))}`]},
   view(p,inn){const r=s.o.indexOf(s.w.r[0]);
    if(s.p==='q')return[this.head(),['clk'],['h',s.w.q],inn?['pick','ans',s.o.map((x,i)=>[i,x]),s.a[p]]:['opts',s.o],...(p in s.a||!inn?[left(pending(s.ps,s.a))]:[])];
    const g=s.pts[p];return[...(inn?[['h',g?`هدف! +${num(g)}`:p in s.a?'برا المرمى!':'ما لحقت!']]:[]),['p',s.w.q],['big',s.w.r[0]],...(s.run[p]>2?[['p',`${num(s.run[p])} ورا بعض! نقطة زيادة.`]]:[]),['score',board()]]},
   act(p,a,v){if(s.p==='q'&&a==='ans'&&!(p in s.a)&&s.o[v]!==undefined){s.a[p]=+v;s.ord.push(p);this.check()}},
   check(){if(s.p==='q'&&!pending(s.ps,s.a).length)this.time()},
   time(){
    if(s.p==='q'){const r=s.o.indexOf(s.w.r[0]),ok=s.ord.filter(i=>s.a[i]===r);s.pts={};s.d={};s.ps.forEach(i=>s.run[i]=ok.includes(i)?(s.run[i]||0)+1:0);ok.forEach((i,k)=>{const x=((k?2:3)+(s.run[i]>2?1:0))*(s.i===opt('r')-1?2:1);s.pts[i]=x;give(i,x);s.sum??={};s.sum[i]=(s.sum[i]||0)+x});enter('rev',6);return}
    if(++s.i<opt('r'))return this.ask();
    s.d={...s.sum};const m=Math.max(0,...Object.values(s.d)),w=s.ps.filter(i=>m&&s.d[i]===m);finish(['p',w.length>1?'تعادل على لقب ملك الكورة':'ملك الكورة'],['big',w.length?list(w):'محد!'])}},
  trivia:quiz('trivia'),mathal:quiz('mathal'),charades:stage('charades'),sound:stage('sound'),taboo:stage('taboo'),head:stage('head'),city:typed('city'),scramble:typed('scramble'),
  bomb:{
   start(){s.w=pull();s.o=mix(s.ps);s.i=0;s.boom=now()+20000+rnd(35000);enter('run',0)},
   hold(){for(let k=0;k<s.o.length;k++){const x=s.o[(s.i+k)%s.o.length];if(on(x)){s.i=(s.i+k)%s.o.length;return x}}return s.o[s.i]},
   view(p){const h=this.hold();return p===h?[['p','القنبلة معك! قل:'],['big',s.w.q],['bomb'],['btn','pass','قلتها، مررها']]:[['p','قولوا:'],['h',s.w.q],['art','bomb'],['p','القنبلة مع'],['big',nm(h)]]},
   act(p,a){if(a==='pass'&&p===this.hold()){s.i=(s.i+1)%s.o.length;R.k++}},check(){},
   time(){const h=this.hold();s.ps.forEach(i=>i!==h&&give(i,1));finish(['boom'],['p','انفجرت عند'],['big',nm(h)],['p','والباقين لهم نقطة.'])}},
  draw:{
   start(){s.x=perf();s.gs=guessers(s.x);s.ok=[];s.tr={};s.gd=[];const pl=()=>s.x!=='p1'&&globalThis.DEMO_PIC?.()||pull(),a=pl();let b=pl();for(let i=0;i<9&&b.q===a.q;i++)b=pl();s.o=[a.q,b.q];s.al={[a.q]:a.r,[b.q]:b.r};enter('choose',20)},
   view(p){const me=p===s.x;
    if(s.p==='choose')return me?[['p','دورك ترسم! اختار كلمة:'],['clk'],['pick','word',s.o.map((x,i)=>[i,x])]]:[['p','بيرسم الحين'],['big',nm(s.x)],['clk']];
    const f=s.feed?.length?[['feed',s.feed]]:[];
    if(me)return[['row',s.q],['pad',s.ink],...f];
    const L1=s.q.split(' ').map(x=>num(x.length)).join(' + ');return[['clk'],['watch',s.ink],['len',`${L1} حروف${s.hl?`، وأولها «${s.q[0]}»`:''}`,s.q.replace(/ /g,'').length,s.hl?s.q[0]:''],...(!s.gs.includes(p)?[['p',p?'فريقه يخمّن.':`رسمة ${nm(s.x)}`]]:s.ok.includes(p)?[['h','عرفتها!']]:this.lft(p)<1?[['h','خلصت محاولاتك'],['p','تابع الرسمة، والجواب يطلع في الآخر.']]:[['say','وش الرسمة؟'],...fbk(p),['p',this.lft(p)===1?'باقي لك محاولة وحدة':this.lft(p)===2?'باقي لك محاولتين':`باقي لك ${num(this.lft(p))} محاولات`]]),...f]},
   lft(p){return opt('x')-(s.tr[p]||0)},
   act(p,a,v){
    if(s.p==='choose'){if(a==='word'&&p===s.x&&s.o[v])this.begin(s.o[v]);return}
    if(s.p==='play'&&a==='say'&&s.gs.includes(p)&&!s.ok.includes(p)&&this.lft(p)>0&&norm(v)){const j=Math.max(...[s.q,...(s.al[s.q]||[])].map(x=>judge(v,x))),k=p+norm(v);if(j<2){if(s.gd.includes(k))return fb(p,'كتبتها قبل، غيرها.');s.gd.push(k);s.tr[p]=(s.tr[p]||0)+1}if(j===2){s.ok.push(p);give(p,Math.max(1,4-s.ok.length));give(s.x,1);feed([nm(p),'عرفها!',1]);this.check()}else{fb(p,j?'قريب جدًا!':'مو هي.');feed([nm(p),String(v).slice(0,40)]);this.check()}}},
   begin(w){s.q=w;s.hl=false;enter('play',opt('t'));s.mark=opt('hint')?now()+(s.end-now())/2:0;s.ink=R.k;arm()},
   check(){if(s.p==='play'&&!s.gs.some(i=>on(i)&&!s.ok.includes(i)&&this.lft(i)>0))this.time()},
   time(){if(s.p==='choose')this.begin(s.o[0]);else if(s.p==='play')finish(['p',`رسمة ${nm(s.x)}`],['big',s.q],['watch',s.ink],['p',s.ok.length?`عرفوها: ${list(s.ok)}`:'محد عرفها!'])}},
  kharban:{
   start(){s.o=mix(s.ps);s.sug=s.o.map(()=>pull().q);s.ch=s.o.map(()=>[]);s.step=0;s.tot=Math.min(s.o.length,6);s.got={};enter('do',50)},
   ci(p){const n=s.o.length;return(s.o.indexOf(p)-s.step+n*9)%n},
   view(p,inn){
    if(s.p==='al'){const c=s.ch[s.a],e=c[s.b],hb=p?[['btn','nx',s.b<c.length-1?'اللي بعدها':s.a<s.ch.length-1?'السالفة اللي بعدها':'خلصنا']]:[];return[['p',`سالفة ${nm(s.o[s.a])} (${num(s.a+1)} من ${num(s.ch.length)})`],['h',s.b?`${nm(e.by)} ${e.d?'رسمها كذا':'فهمها كذا'}`:'بدت كذا'],e.d?['still',e.d]:['big',e.t],...hb]}
    if(!inn||p in s.got)return[['clk'],['art','kharban'],['h',inn?'وصلت!':'الكل يشتغل'],left(pending(s.o,s.got))];
    const i=this.ci(p),prev=s.ch[i][s.step-1];
    if(!s.step)return[['clk'],['h','اكتب جملة غريبة'],['p','اللي بعدك بيرسمها.'],['draft',s.sug[i]]];
    return s.step%2?[['row','ارسم: '+prev.t],['pad',0]]:[['clk'],['h','وش تشوف؟'],['still',prev.d],['draft','اكتب اللي فهمته']]},
   act(p,a,v){
    if(s.p==='al'){if(a==='nx'){R.k++;if(s.b<s.ch[s.a].length-1)s.b++;else if(s.a<s.ch.length-1){s.a++;s.b=0}else finish(['h','خلصت السوالف!'],['p','هذي اللعبة للضحك، وما فيها نقاط.'])}return}
    if(a!=='sub'||!s.o.includes(p)||p in s.got)return;const i=this.ci(p);
    if(s.step%2){if(!Array.isArray(v))return;s.ch[i][s.step]={by:p,d:cleanInk(v)}}else{const t=String(v||'').trim().slice(0,70);s.ch[i][s.step]={by:p,t:t||(s.step?'ما فهمت شي':s.sug[i])}}
    s.got[p]=1;this.check()},
   check(){if(s.p==='do'&&!pending(s.o,s.got).length)this.time()},
   time(){if(s.p!=='do')return;s.o.forEach(p=>{const i=this.ci(p);s.ch[i][s.step]??=s.step%2?{by:p,d:[]}:{by:p,t:s.step?'ما فهمت شي':s.sug[i]}});s.got={};if(++s.step>=s.tot){s.a=s.b=0;enter('al',0)}else enter('do',s.step%2?80:45)}},
  dakheel:{ // سؤال يجاوبه الكل بالسر، ثم تنكشف الأجوبة مع بعض، ثم السؤال اللي بعده، ثم التصويت
   start(){const m=mine('dakheel').map(o=>o.q),own=m.length>5&&Math.random()<.5;s.c=CATS.includes(opt('cat'))?opt('cat'):own?'كلامنا':mix(CATS.filter(x=>x!==R.lcat))[0];R.lcat=s.c;const l=s.c==='كلامنا'?m:DAK[s.c];{const w=globalThis.DEMO_WORDS?.[s.c]||l;s.w=draw('d'+s.c,w)}s.qs=this.qs(s.c);
    const l1=s.ps.filter(on),c=l1.length>2?l1.filter(i=>i!==R.limp):l1;s.imp=R.limp=c[rnd(c.length)];s.ok={};s.v={};s.h=[];s.a={};
    s.o=mix([s.w,...mix(l.filter(w=>w!==s.w)).slice(0,5)]);s.or=mix(s.ps);s.n=-1;enter('card',25)},
   qs(c){const l=QS[c];if(!l)return mix(DQ).map(t=>[0,t]);const by=f=>draw('q'+f+c,l.filter(x=>x[0]===f));return[by(4),...mix([0,1,2,3]).map(by)]},
   laps(){return opt('laps')},
   card(p){return['peek',p===s.imp?'أنت المندس':s.w,s.c]},
   hints(n){return['hints',s.or.filter(P).map(i=>[nm(i),s.h.filter(x=>x.by===i&&(n==null||x.n===n)).map(x=>x.t)])]},
   all(m=[]){return s.qs.slice(0,s.n+1).map((q,n)=>['ans',[q[1],this.hints(n)[1].map(([i,l])=>[i,l[0]||''])],...m])}, // الأجوبة تحت كل سؤال، عشان الغريب يبان
   view(p,inn){const me=p===s.imp;
    if(s.p==='card')return inn&&!(p in s.ok)?[['clk'],['p',`الفئة: ${s.c}`],['secret',me?'أنت المندس':s.w,me],['p',me?'الباقين يعرفون الكلمة وأنت لا. سوّ نفسك تعرفها.':'واحد منكم ما يعرف الكلمة. لا تفضحها.'],['btn','ok','فهمت']]:[['clk'],['art','dakheel'],['h','الكل يشوف كلمته'],left(pending(s.ps,s.ok))];
    const head=['p',`السؤال ${num(s.n+1)} من ${num(this.laps())}`];
    if(s.p==='hint')return[head,['clk'],['h',s.qs[s.n][1]],...(inn&&!(p in s.a)?[['p',me?'ما تعرف الكلمة، فاكتب جواب يمشي عليهم.':'جاوب عن الكلمة، بس لا توضحها للمندس.'],['say','جوابك',...(s.qs[s.n][0]===4?['num']:[])],...fbk(p)]:[...(p in s.a?[['p',`جوابك: ${s.a[p]}`],['p','الأجوبة تنكشف إذا جاوبوا كلهم.']]:[]),left(pending(s.ps,s.a))]),...(inn?[this.card(p)]:[]),...(s.n?[['p',`الأجوبة على: ${s.qs[s.n-1][1]}`],this.hints(s.n-1)]:[])];
    if(s.p==='rev')return[head,['clk'],['h',s.qs[s.n][1]],this.hints(s.n),...(inn?[...(p in s.ok?[left(pending(s.ps,s.ok))]:[['btn','ok',s.n+1<this.laps()?'السؤال اللي بعده':'نصوّت']]),this.card(p)]:[])];
    if(s.p==='vote')return[['clk'],['h',s.re?'تعادل! مين المندس؟':'مين المندس؟'],['p',s.re?`صوّتوا مرة ثانية بين: ${list(s.re)}`:'مين جوابه غريب؟ تناقشوا، ثم صوّتوا.'],...(inn?[['pick','accuse',names(s.ps.filter(i=>i!==p&&(!s.re||s.re.includes(i)))),s.v[p]]]:[]),left(pending(s.ps,s.v)),...this.all(),...(inn?[this.card(p)]:[])];
    return me?[['clk'],['p','كشفوك! باقي لك فرصة:'],['h','وش كانت الكلمة؟'],['pick','guess',s.o.map((x,i)=>[i,x])],...this.all()]:[['clk'],['p','كشفتوه! المندس هو'],['big',nm(s.imp)],['p','يحاول يعرف الكلمة الحين.'],...this.all()]},
   act(p,a,v){
    if((s.p==='card'||s.p==='rev')&&a==='ok'){s.ok[p]=1;this.check()}
    else if(s.p==='hint'&&a==='say'&&s.ps.includes(p)&&!(p in s.a)){const t=String(v).trim().slice(0,30);if(!norm(t))return;
     if(p!==s.imp&&(judge(t,s.w)===2||(' '+norm(t)+' ').includes(' '+norm(s.w)+' ')))return fb(p,'لا تقول الكلمة نفسها!');
     if(s.h.some(x=>norm(x.t)===norm(t)))return fb(p,'انقال في سؤال قبل، غيره.');
     s.a[p]=t;this.check()}
    else if(s.p==='vote'&&a==='accuse'&&v!==p&&(s.re||s.ps).includes(v)){s.v[p]=v;this.check()}
    else if(s.p==='guess'&&a==='guess'&&p===s.imp&&s.o[v])this.end(s.o[v])},
   ask(){s.n++;s.a={};s.fb={};enter('hint',opt('t'))},
   next(){if(s.n+1<this.laps())return this.ask();s.v={};enter('vote',75)},
   check(){if((s.p==='card'||s.p==='rev')&&!pending(s.ps,s.ok).length)this.time();else if(s.p==='hint'&&!pending(s.ps,s.a).length)this.time();else if(s.p==='vote'&&!pending(s.ps,s.v).length)this.time();else if(s.p==='guess'&&!on(s.imp))this.end('')},
   time(){if(s.p==='card')this.ask();else if(s.p==='rev')this.next();
    else if(s.p==='hint'){s.or.forEach(i=>s.h.push({by:i,n:s.n,t:s.a[i]||'ما جاوب'}));s.ok={};enter('rev',20)}
    else if(s.p==='vote'){const c={};for(const i in s.v)if(P(s.v[i]))c[s.v[i]]=(c[s.v[i]]||0)+1;const m=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(i=>c[i]===m);s.top=top;
      if(m&&top.length>1&&!s.re){s.re=top;s.v={};enter('vote',40);return}
     Object.keys(s.v).forEach(i=>s.v[i]===s.imp&&give(i,1));
     if(m&&top.length===1&&top[0]===s.imp)enter('guess',25);else{give(s.imp,2);this.show(m?top.length===1?`غلط، مو ${nm(top[0])}! المندس هو`:'تعادلتوا مرتين ونجا! المندس هو':'محد صوّت! المندس هو')}}
    else if(s.p==='guess')this.end('')},
   end(w){const ok=w===s.w;if(ok)give(s.imp,1);this.show(ok?'كشفتوه، بس عرف الكلمة!':w?`كشفتوه، وقال «${w}» وغلط!`:'كشفتوه، وما عرف الكلمة!')},
   show(t){const by={};for(const i in s.v)(by[s.v[i]]??=[]).push(i);finish(['p',t],['big',nm(s.imp)],['p',`الكلمة «${s.w}»`],...(Object.keys(by).length?[['p','صوّتوا على:'],['hints',Object.entries(by).map(([i,l])=>[nm(i),l.map(nm)])]]:[]),...this.all([1]))}},
  harf:{ // حرف وخمس خانات. أول واحد يخلص يوقف الباقين، ثم يراجعون الكلمات ويعترضون بالأغلبية
   key:t=>norm(String(t).trim().replace(/^ال(?=.{3})/,'')).replace(/ /g,''),
   hit(t){const w=String(t).trim();return/^[أإآ]/.test(w)||(s.l==='ا'&&/^ا/.test(w))?s.l==='ا':this.key(w)[0]===s.l},
   start(){s.l=draw('harf',HARF);s.a={};s.no={};enter('w',opt('t'))},
   view(p,inn){
    if(s.p==='w'){const st=s.stop?[['h',`وقف! من ${nm(s.stop)}`]]:[];return[['let',s.l],...(inn&&!(p in s.a)?[...(s.stop?st:[]),['five',COL],...fbk(p)]:[...st,['p',p?'وصلت كلماتك. ننتظر الباقين.':'الكل يكتب…'],left(pending(s.ps,s.a))])]}
    return[['row','صح ولا غلط؟'],['p','كلمة غلط؟ اضغط عليها. إذا اعترض الأغلبية تطيح.'],...(inn&&!(p in s.ok)?[['btn','ok','كلها تمام']]:[left(pending(s.ps,s.ok))]),['words',this.rows(p,inn)]]},
   need(g){return most(s.ps.filter(i=>on(i)&&!g.by.includes(i)).length)},
   nos(c,i){return Object.keys(s.no[c+'-'+i]||{}).filter(on).length},
   out(c,i){const g=s.gr[c][i],n=s.ps.filter(x=>on(x)&&!g.by.includes(x)).length;return g.bad||(n>0&&this.nos(c,i)>=this.need(g))},
   rows(p,inn){return s.gr.map((l,c)=>[COL[c],l.map((g,i)=>[g.t,g.by.map(nm),this.out(c,i)?0:g.by.length>1?5:10,g.bad?0:this.nos(c,i),!g.bad&&inn&&!g.by.includes(p)?c+'-'+i:'',!!s.no[c+'-'+i]?.[p]])])},
   act(p,a,v){
    if(s.p==='w'&&(a==='sub'||a==='stop')&&!(p in s.a)&&Array.isArray(v)){const w=COL.map((_,i)=>String(v[i]??'').trim().slice(0,24));
     if(a==='stop'){const e=w.findIndex(x=>!norm(x));if(e>=0)return fb(p,`باقي لك خانة «${COL[e]}».`);const b=w.find(x=>!this.hit(x));if(b)return fb(p,`«${b}» ما تبدأ بحرف ${s.l}.`)}
     s.a[p]=w;if(a==='stop'&&!s.stop){s.stop=p;s.end=Math.min(s.end,now()+7000*(io.slow||1));arm()}this.check()}
    else if(s.p==='rev'&&a==='ok'){s.ok[p]=1;this.check()}
    else if(s.p==='rev'&&a==='no'){const[c,i]=String(v).split('-').map(Number),g=s.gr[c]?.[i];if(!g||g.bad||g.by.includes(p))return;const m=s.no[c+'-'+i]??={};m[p]?delete m[p]:m[p]=1}},
   check(){if((s.p==='w'&&!pending(s.ps,s.a).length)||(s.p==='rev'&&!pending(s.ps,s.ok).length))this.time()},
   time(){
    if(s.p==='w'){s.gr=COL.map((_,c)=>{const l=[];for(const p in s.a){const t=s.a[p][c];if(!P(p)||!norm(t))continue;const g=l.find(x=>this.key(x.t)===this.key(t));g?g.by.push(p):l.push({t,by:[p],bad:!this.hit(t)})}return l});s.ok={};
     if(!s.gr.some(l=>l.length))return finish(['p',`حرف ${s.l}`],['big','محد كتب شي!']);enter('rev',60);return}
    if(s.p!=='rev')return;s.gr.forEach((l,c)=>l.forEach((g,i)=>{if(!this.out(c,i))g.by.forEach(p=>give(p,g.by.length>1?5:10))}));const m=Math.max(0,...Object.values(s.d)),w=s.ps.filter(i=>m&&s.d[i]===m);
    finish(['p',`حرف ${s.l}، والأحسن`],['big',w.length?list(w):'محد!'],['words',this.rows(null,false)])}},
  meen:{ // سؤال شخصي بالسر، ثم كل جواب لحاله ويخمنون صاحبه
   start(){s.w=pull();s.a={};enter('w',opt('t'))},
   gs(){return s.ps.filter(i=>!s.l[s.i].by.includes(i))},
   view(p,inn){
    if(s.p==='w')return[['clk'],['h',s.w.q],...(inn&&!(p in s.a)?[['p','جوابك سر. اكتب شي ما يتوقعونه منك.'],['say','جوابك']]:[...(p in s.a?[['p',`جوابك: ${s.a[p]}`]]:[]),left(pending(s.ps,s.a))])];
    const g=s.l[s.i],top=[['row',s.w.q],['quote',g.t,`الجواب ${num(s.i+1)} من ${num(s.l.length)}`]];
    if(s.p==='g')return[...top,...(!inn?[['h','مين كتبها؟']]:g.by.includes(p)?[['h','هذا جوابك!'],['p','سوّ نفسك تفكر ولا تفضح نفسك.']]:[['h','مين كتبها؟'],['pick','who',names(s.ps.filter(i=>i!==p)),s.v[p]]]),['p',`خمّنوا ${num(this.gs().filter(i=>i in s.v).length)} من ${num(this.gs().length)}`]];
    const ok=Object.keys(s.v).filter(i=>g.by.includes(s.v[i]));return[...top,['big',list(g.by)],['p',ok.length?`عرفوها: ${list(ok)}`:'محد عرفها!'],...(inn&&!g.by.includes(p)?[['h',ok.includes(p)?'صح! +١':'غلط']]:[])]},
   act(p,a,v){if(s.p==='w'&&a==='say'&&!(p in s.a)){const t=String(v).trim().slice(0,60);if(!norm(t))return;s.a[p]=t;this.check()}
    else if(s.p==='g'&&a==='who'&&v!==p&&s.ps.includes(v)&&this.gs().includes(p)){s.v[p]=v;this.check()}},
   check(){if((s.p==='w'&&!pending(s.ps,s.a).length)||(s.p==='g'&&!pending(this.gs(),s.v).length))this.time()},
   next(){s.v={};enter('g',opt('g'))},
   time(){
    if(s.p==='w'){const l=[];for(const p in s.a){if(!P(p))continue;const g=l.find(x=>norm(x.t)===norm(s.a[p]));g?g.by.push(p):l.push({t:s.a[p],by:[p]})}s.l=mix(l).slice(0,6);s.i=0;if(!l.length)return finish(['p',s.w.q],['big','محد جاوب!']);return this.next()}
    if(s.p==='g'){const by=s.l[s.i].by;for(const i in s.v)if(P(i)){if(by.includes(s.v[i]))give(i,1);else by.forEach(b=>give(b,1))}enter('r',7);return}
    if(++s.i<s.l.length)return this.next();finish(['h',s.w.q],['ans',['كل واحد وجوابه',s.l.flatMap(g=>g.by.filter(P).map(i=>[nm(i),g.t]))]])}},
  kam:{
   start(){s.w=pull();s.a={};enter('q',35)},
   view(p,inn){return[['clk'],['big',s.w.q],...(inn&&!(p in s.a)?[['say','اكتب الرقم','num'],...fbk(p)]:[['p',p in s.a?`توقعك: ${num(s.a[p])}`:''],left(pending(s.ps,s.a))].filter(b=>b[1]))]},
   act(p,a,v){if(a!=='say'||p in s.a)return;const x=toNum(v);if(isNaN(x)||Math.abs(x)>1e12){fb(p,'اكتب رقم.');return}s.a[p]=x;this.check()},
   check(){if(s.p==='q'&&!pending(s.ps,s.a).length)this.time()},
   time(){const r=toNum(s.w.r[0]),ids=Object.keys(s.a).filter(P),m=Math.min(...ids.map(i=>Math.abs(s.a[i]-r))),w=ids.filter(i=>Math.abs(s.a[i]-r)===m);w.forEach(i=>give(i,m?2:3));finish(['p',s.w.q],['big',num(r)],['p',w.length?`${m?'الأقرب':'جابها بالضبط'}: ${list(w)}`:'محد كتب رقم.'],...(ids.length?[['p',ids.map(i=>`${nm(i)}: ${num(s.a[i])}`).join('، ')]]:[]))}},
  khayrok:{
   start(){s.x=perf();s.w=pull();s.gs=guessers(s.x);s.a={};enter('pick',30)},
   view(p){const o=[[0,s.w.q],[1,s.w.r[0]]],me=p===s.x;
    if(s.p==='pick')return me?[['clk'],['h','لو خيّروك، وش تختار؟'],['pick','mine',o],['p','جاوب بصدق، والباقين يتوقعون.']]:[['clk'],['p','يختار بالسر'],['big',nm(s.x)],['opts',o.map(x=>x[1])]];
    return s.gs.includes(p)?[['clk'],['h',`وش اختار ${nm(s.x)}؟`],['pick','ans',o,s.a[p]]]:[['clk'],['h',`وش اختار ${nm(s.x)}؟`],['opts',o.map(x=>x[1])],left(pending(s.gs,s.a))]},
   act(p,a,v){v=+v;if(v!==0&&v!==1)return;if(s.p==='pick'&&a==='mine'&&p===s.x){s.m=v;enter('q',25)}else if(s.p==='q'&&a==='ans'&&s.gs.includes(p)){s.a[p]=v;this.check()}},
   check(){if(s.p==='q'&&!pending(s.gs,s.a).length)this.time()},
   time(){if(s.p==='pick')return finish(['h',`${nm(s.x)} ما اختار`],['p','نروح للي بعده.']);const ok=Object.keys(s.a).filter(i=>s.a[i]===s.m);ok.forEach(i=>give(i,1));finish(['p',`${nm(s.x)} اختار`],['big',s.m?s.w.r[0]:s.w.q],['p',ok.length?`يعرفونه زين: ${list(ok)}`:'محد يعرفه!'])}},
  kathab:{
   start(){s.x=perf();s.gs=s.ps.filter(i=>i!==s.x);s.w=pull();s.lie=rnd(2);s.a={};enter('card',45)},
   view(p){const me=p===s.x;
    if(s.p==='card')return me?[['p','دورك تحكي سالفة عن:'],['h',s.w.q],['big',s.lie?'اكذب':'اصدق'],['p',s.lie?'اخترع سالفة ما صارت، وخلّها مقنعة.':'احكِ سالفة صارت لك فعلًا.'],['btn','go','جاهز أحكي'],['btn','swap','موضوع غيره','alt']]:[['p','بيحكي لكم سالفة'],['big',nm(s.x)],['art','kathab']];
    return me?[['h','احكِ سالفتك'],['p',s.w.q],['peek',s.lie?'اكذب':'اصدق'],left(pending(s.gs,s.a))]:[['p',`سالفة ${nm(s.x)} عن: ${s.w.q}`],['h','اسمعها، ثم احكم'],s.gs.includes(p)?['pick','ans',[[0,'صدق'],[1,'كذب']],s.a[p]]:['opts',['صدق','كذب']],left(pending(s.gs,s.a))]},
   act(p,a,v){if(s.p==='card'&&p===s.x){if(a==='go')enter('q',150);else if(a==='swap'){s.w=pull();R.k++}}else if(s.p==='q'&&a==='ans'&&s.gs.includes(p)&&(+v===0||+v===1)){s.a[p]=+v;this.check()}},
   check(){if(s.p==='q'&&!pending(s.gs,s.a).length)this.time()},
   time(){if(s.p==='card')return enter('q',150);const ids=Object.keys(s.a),ok=ids.filter(i=>s.a[i]===s.lie);ok.forEach(i=>give(i,1));if(ids.length>ok.length)give(s.x,ids.length-ok.length);finish(['p',`سالفة ${nm(s.x)} طلعت`],['big',s.lie?'كذب!':'صدق!'],['p',ok.length?`كشفوها: ${list(ok)}`:'محد كشفها!'])}}
 };
GAMES.fake={...GAMES.dakheel, // كل واحد خط واحد بالدور على نفس اللوحة. البطاقة والتصويت وفرصة المندس من dakheel
   start(){s.c=draw('fcat',globalThis.DEMO_FAKE?Object.keys(DEMO_FAKE):Object.keys(FAKE));const l=FAKE[s.c];s.w=draw('f'+s.c,globalThis.DEMO_FAKE?.[s.c]||l);
    const l1=s.ps.filter(on),c=l1.length>2?l1.filter(i=>i!==R.limp):l1;s.imp=R.limp=c[rnd(c.length)];s.ok={};s.v={};s.pic=[];s.o=mix([s.w,...mix(l.filter(w=>w!==s.w)).slice(0,5)]);
    s.or=mix(s.ps);if(s.or[0]===s.imp)s.or.push(s.or.shift());s.co=Object.fromEntries(s.or.map((i,k)=>[i,FC[k%FC.length]]));s.n=-1;s.tot=s.or.length*opt('laps');enter('card',25)},
   order(){return['order',s.or.filter(P).map(i=>[nm(i),s.co[i],s.p==='turn'&&i===s.cur])]},
   all(m=[]){return[['pic',0,s.pic,...m],this.order()]},
   view(p,inn){const me=p===s.imp,card=inn?[this.card(p)]:[];
    if(s.p==='card'){const b=GAMES.dakheel.view.call(this,p,inn);return b.map(x=>x[0]==='art'?['art','fake']:x[0]==='p'&&me&&x[1].startsWith('الباقين')?['p','الباقين يعرفون الكلمة وأنت لا. راقب خطوطهم وارسم كأنك تعرف.']:x)}
    if(s.p==='turn')return[['row',p===s.cur?'دورك! خط واحد بس':`يرسم الحين: ${nm(s.cur)}`],p===s.cur?['one',R.k,s.pic,s.co[p]]:['pic',R.k,s.pic],...(p===s.cur?fbk(p):[]),this.order(),...card];
    if(s.p==='vote')return[['clk'],['h',s.re?'تعادل! مين المندس؟':'مين المندس؟'],['p',s.re?`صوّتوا مرة ثانية بين: ${list(s.re)}`:'مين خطه غريب؟ تناقشوا، ثم صوّتوا.'],...this.all(),...(inn?[['pick','accuse',names(s.ps.filter(i=>i!==p&&(!s.re||s.re.includes(i)))),s.v[p]]]:[]),left(pending(s.ps,s.v)),...card];
    return GAMES.dakheel.view.call(this,p,inn)},
   act(p,a,v){if(s.p!=='turn')return GAMES.dakheel.act.call(this,p,a,v);if(a!=='sub'||p!==s.cur)return;
    const k=cleanInk(v)[0];if(!k)return;const n=k.p.length/2,st=Math.max(1,Math.ceil(n/90)),q=[];let len=0;for(let i=0;i<n;i++){if(i)len+=Math.hypot(k.p[i*2]-k.p[i*2-2],k.p[i*2+1]-k.p[i*2-1]);if(i%st===0||i===n-1)q.push(k.p[i*2],k.p[i*2+1])}
    if(len<.02)return fb(p,'الخط قصير مرة، طوّله.');s.pic.push({by:p,c:s.co[p],w:.014,p:q});this.next()},
   next(){s.fb={};while(++s.n<s.tot){const i=s.or[s.n%s.or.length];if(!s.ps.includes(i)||!on(i))continue;s.cur=i;return enter('turn',opt('t'))}s.v={};s.cur=null;enter('vote',75)},
   check(){if(s.p==='turn'){if(!on(s.cur)||!s.ps.includes(s.cur))this.next()}else GAMES.dakheel.check.call(this)},
   time(){if(s.p==='card'||s.p==='turn')this.next();else GAMES.dakheel.time.call(this)}};
 const game=()=>GAMES[s.g];
 const board=()=>R.teams?Array.from({length:R.tc},(_,t)=>[`الفريق ${TEAMS[t]}`,R.ts[t],s?Object.entries(s.d).reduce((a,[i,x])=>a+(team(i)===t&&P(i)?x:0),s.td?.[t]||0):0]).sort((a,b)=>b[1]-a[1]):players().filter(p=>!R.out[p.id]).map(p=>[p.n,p.s,s?.d[p.id]||0]).sort((a,b)=>b[1]-a[1]);

 // ———— سير الغرفة. الكل سواء: اختيار اللعبة بالدور، والتخطي والإخراج بالأغلبية
 // الأفعال العامة تبدأ بـ «!» عشان ما تتعارض مع أفعال الألعاب
 const live=()=>players().filter(p=>p.on&&!R.out[p.id]),most=n=>Math.floor(n/2)+1,cnt=m=>Object.keys(m).filter(on).length;
 const wait=sec=>{R.te=sec?now()+sec*1000*(io.slow||1):0;arm()};
 const chooser=()=>{const l=live();if(!l.length){R.ch=null;return}const m=Math.min(...l.map(p=>p.cn||0));R.ch=l.find(p=>(p.cn||0)===m).id};
 const lobby=()=>{s=R.st=null;R.g=null;R.fin=null;R.teams=false;R.by=null;R.k++;R.sk={};R.rd={};R.kk={};R.out={};chooser();wait(R.played&&!R.pub?40:0);pubgo()};
 // الغرفة العشوائية: لعبتها محددة، وتبدأ لحالها أول ما يكتمل العدد
 const pubNeed=()=>Math.max(2,minOf(R.pub)),pubgo=()=>{if(!R.pub||s||R.g||R.fin)return;const n=live().length;if(n<pubNeed()){if(R.te)wait(0)}else if(!R.te)wait(15)};
 const sets=id=>SETS[id]?.(live().length)||[];
 const opt=(k,id=s.g)=>{if(k==='r')return FIX[id];const o=sets(id).find(x=>x[0]===k);const v=R.cfg[id]?.[k];return o?.[2].some(x=>x[0]===v)?v:o?.[3]};
 // عدد الجولات ينحسب من اللاعبين والفرق، ومو من الإعدادات. big = أكبر فريق
 const big=()=>Math.max(1,...Array.from({length:R.tc},(_,t)=>players().filter(p=>p.t===t&&!R.out[p.id]).length));
 const each=n=>n<3?8:n<5?5:n<7?4:n<10?3:n<15?2:1; // رسمات كل واحد
 // الهدف: اللعبة الوحدة جلسة كاملة، تقريبا ثلث ساعة إلى نص ساعة
 const rounds=(id,n)=>id==='forge'?n<5?12:n<7?n*2:Math.min(n,12):id==='draw'?each(n)*(R.teams?big()*R.tc:n):id==='feud'?2*Math.min(6,Math.max(4,big())):id==='dakheel'||id==='fake'?(n>8?6:Math.max(6,n)):['koora','gass','same','war'].includes(id)?1:FIX[id]&&id!=='top10'?FIX[id]:id==='top10'?FIX.top10:id==='harf'?8:id==='meen'?(n>5?6:8):3;
 const many=(n,w)=>n===2?w[2]:`${num(n)} ${n>10?w[1]:w[0]}`,J=['جولات','جولة','جولتين'];
 const plan=(id,n)=>{const k=rounds(id,n);return id==='draw'?`${many(k,['رسمات','رسمة','رسمتين'])}، كل واحد يرسم ${each(n)===2?'مرتين':each(n)===1?'مرة':num(each(n))+' مرات'}${k>each(n)*n?' على الأقل':''}`:id==='feud'?`${many(k,J)}، ${many(k/2,J)} لكل فريق`:['koora','gass','same'].includes(id)?`${num(FIX[id])} سؤال`:PL5[id]?`${num(id==='war'?TURNS5:id==='forge'?k:FIX[id])} ${PL5[id]}`:id==='top10'?`${num(FIX.top10)} قوائم`:many(k,J)};
 const spread=()=>[...mix(players().filter(p=>p.on)),...mix(players().filter(p=>!p.on))].forEach((p,i)=>p.t=i%R.tc);
 const holes=()=>Array.from({length:R.tc},(_,t)=>t).some(t=>!live().some(p=>p.t===t));
 const useTeams=()=>{const n=opt('teams',R.g)||1,tc=R.tc;R.teams=n>1;if(R.teams){R.tc=n;if(tc!==n||!R.split||players().some(p=>p.t>=n)){spread();R.split=true}}};
 const pickGame=id=>{s=R.st=null;R.fin=null;R.g=id;R.k++;R.rd={};R.sk={};const c=P(R.ch);R.by=R.ch;if(c)c.cn=(c.cn||0)+1;const old=R.seen[id];R.seen[id]=1;R.played=true;R.rn=0;R.old=!!old;useTeams();wait(R.pub?25:90)};
 const begin=()=>{const id=R.g,ps=players().filter(p=>!R.out[p.id]).map(p=>p.id);if(!id||live().length<minOf(id)){lobby();return false}
  if(!R.rn){players().forEach(p=>{p.s=0;p.c=0});R.ts=[0,0,0,0];R.tp={};if(R.teams&&holes())spread();R.rt=rounds(id,ps.length)}
  R.rn++;R.te=0;R.sk={};R.rd={};s=R.st={g:id,ps,d:{}};GAMES[id].start();return true};
 const late=()=>{if(s?.p==='res')R.rn<R.rt?begin():podium();else if(R.fin)lobby();else if(R.g)begin();
  else if(R.pub)live().length>=pubNeed()?pickGame(R.pub):wait(0);else{const l=G.filter(g=>live().length>=minOf(g.id));l.length&&live().length>1?pickGame(l[rnd(l.length)].id):wait(0)}};
 const settle=()=>{const n=live().length;if(!n)return;
  if(!s&&!R.g&&!on(R.ch)){chooser();if(R.played&&!R.pub)wait(40)}pubgo();
  if((s?.p==='res'||R.fin||(R.g&&!s))&&!live().some(p=>!R.rd[p.id]))return late();
  if(s&&s.p!=='res'&&cnt(R.sk)>=most(n)){if(s.sum)s.d={...s.sum};finish(['h','تخطينا الجولة'])}};
 const kickNeed=()=>Math.max(2,most(live().length-1));
 const ALL={
  '!pick'(p,v){if(R.pub||s||R.g||R.fin||p.id!==R.ch||!gameOf(v)||live().length<minOf(v))return;pickGame(v)},
  '!set'(p,v){if(s||!R.g||p.id!==R.by||!Array.isArray(v))return;const o=sets(R.g).find(x=>x[0]===v[0]);if(!o||!o[2].some(x=>x[0]===v[1]))return;if(v[0]==='teams'&&live().length<v[1])return;(R.cfg[R.g]??={})[v[0]]=v[1];useTeams();R.rd={};wait(90)},
  '!team'(p,v){if(s||!R.g||!R.teams||!(+v>=0&&+v<R.tc))return;p.t=+v},
  '!mix'(p){if(s||!R.g||!R.teams||p.id!==R.by)return;spread()},
  '!ready'(p){if(!s||s.p==='res')R.rd[p.id]=1},
  '!out'(p){if(R.out[p.id]||R.fin||!R.g)return;R.out[p.id]=1;delete R.sk[p.id];delete R.rd[p.id];pullOut(p.id)},
  '!in'(p){if(!R.out[p.id])return;delete R.out[p.id];joinMid(p.id)},
  '!skip'(p){if(s&&s.p!=='res'){if(R.sk[p.id])delete R.sk[p.id];else R.sk[p.id]=1}},
  '!kick'(p,v){if(!P(v)||v===p.id)return;const m=R.kk[v]??={};if(m[p.id])delete m[p.id];else m[p.id]=1;if(Object.keys(m).filter(i=>on(i)&&i!==v).length>=kickNeed()){delete R.kk[v];R.ban.push(R.tk[v]);io.kick?.(v);drop(v)}else if(!Object.keys(m).length)delete R.kk[v]},
  '!cus'(p,v){if(R.pub)return;const g=gameOf(v?.g);if(!g)return;(R.cus[g.id]??={})[p.id]=String(v.t||'').slice(0,3000);if(!R.cus[g.id][p.id].trim())delete R.cus[g.id][p.id]},
  '!me'(p,v){const f=+v?.f;if(Number.isInteger(f)&&f>=0&&f<20&&!R.ps.some(q=>q!==p&&q.f===f))p.f=f;const n=String(v?.n||'').trim().slice(0,14);if(n&&!s&&!R.g&&!R.fin&&norm(n)!==norm(p.n))p.n=uniq(n,p.id)},
  '!msg'(p,v){if(R.pub)return;const t=String(v||'').trim().slice(0,120);if(!t||now()-(p.mt||0)<15000)return;p.mt=now();R.msg={i:now(),n:p.n,t};setTimeout(()=>{if(R.msg&&now()-R.msg.i>8500){R.msg=null;push()}},9000)}};
 // لاعب ما عاد يلعب الجولة: طلع من الغرفة أو من اللعبة بس
 function pullOut(id){
  if(s&&s.p!=='res'){const x=id===s.x||id===s.imp;for(const k of['ps','gs'])if(s[k])s[k]=s[k].filter(i=>i!==id);
   if(s.ps.length<minOf(s.g))return lobby();
   if(x)finish(['h','اللاعب طلع من اللعبة'],['p','نكمل بالجولة اللي بعدها.']);else{if(id===s.help)s.help=s.gs.find(on);if(id===s.judge)s.judge=null;if(id===s.cur&&s.g==='feud')game().turn();else game().check?.()}}
  else if((s||(R.g&&!R.fin))&&live().length<minOf(R.g))return lobby();
  settle()}
 function drop(id){R.ps=R.ps.filter(p=>p.id!==id);delete R.tk[id];delete last[id];delete R.kk[id];for(const m of[R.sk,R.rd,R.out,...Object.values(R.kk)])delete m[id];pullOut(id)}
 const MID=['harf','meen','koora','gass','top10','feud','draw','war','spy','same','scene'];
 const joinMid=id=>{if(s&&s.p!=='res'&&MID.includes(s.g)&&!s.ps.includes(id)){s.ps.push(id);s.gs?.push(id)}};
 function view(id){
  const p=P(id),pid=p&&!p.scr?id:null,n=live().length,b={k:R.k,me:pid,msg:R.msg,code:R.code,c:'milk',end:0,ps:players().map(x=>({id:x.id,n:x.n,w:x.w,on:x.on,f:x.f})),pub:R.pub||undefined};
  const go=t=>pid&&!R.rd[pid]?[['btn','!ready',t]]:pid?[['p',`ننتظر: ${few(live().filter(x=>!R.rd[x.id]).map(x=>x.id))}`]]:[];
  b.outs=Object.keys(R.out).length;
  if(pid&&R.out[pid]){b.out=true;b.b=[['h','طلعت من اللعبة'],['p',`أنت باقي في الغرفة، والبقية يلعبون ${gameOf(R.g).h}. إذا خلصوا تختارون لعبة جديدة مع بعض.`],['btn','!in','ارجع العب معهم'],['leave'],...(R.fin?[['score',R.fin.rows]]:R.rn?[['score',board().map(x=>x.slice(0,2))]]:[])];return b}
  if(s){const res=s.p==='res',g=gameOf(s.g);b.c=game().col?.()||g.c;b.end=res?R.te:s.end;b.t=[g.h,R.rt>1?`${num(R.rn)} من ${num(R.rt)}`:''];
   b.b=res?[...s.res.filter(x=>pid||s.g!=='dakheel'||x[2]!==1),['score',board()],...go(R.rn<R.rt?'الجولة اللي بعدها':'شوفوا الفايز')]:game().view(pid,s.ps.includes(pid));
   if(pid&&!s.ps.includes(pid)&&!res)b.b.push(['p','بتدخل معهم من الجولة الجاية.'])}
  else if(R.fin){const f=R.fin,g=gameOf(f.g);b.c=g.c;b.end=R.te;b.t=[g.h,''];b.b=[['cup'],['p',f.win.length>1?'تعادلوا على الفوز':'الفايز'],['big',f.win.length?f.win.join(' و'):'محد فاز هالمرة'],['score',f.rows],...go('اللعبة اللي بعدها')]}
  else if(R.g){const g=gameOf(R.g);b.c=g.c;b.end=R.te;b.t=[g.h,''];const mineBy=pid===R.by;
   b.b=[['h',g.h],['how',RULE[g.id]||g.r,!R.old],...(R.teams?[['teams',Array.from({length:R.tc},(_,t)=>[TEAMS[t],players().filter(x=>x.t===t).map(x=>x.n)]),p?.t??-1,mineBy,!!pid]]:[]),
    ['p',plan(R.g,n)],['sets',sets(R.g).map(o=>[o[0],o[1],o[2].map(x=>[...x,o[0]==='teams'&&n<x[0]]),opt(o[0],R.g)]),mineBy],...(mineBy||!pid?[]:[['p',`الإعدادات عند ${nm(R.by)} هالمرة.`]]),...go('جاهز')]}
  else{b.end=R.te;if(pid)b.lob={ch:nm(R.ch),need:R.pub?pubNeed():0,mine:R.ch===pid,scr:R.ps.length-players().length};
   else b.b=[['p','ادخلوا من جوالاتكم'],['code',R.code],['people',b.ps],['h',n>1?`اختيار اللعبة عند ${nm(R.ch)}`:'ننتظر البقية']]}
  if(pid&&R.teams)b.team=p.t;
  if(pid){const v=Object.entries(R.kk).find(([i,m])=>i!==pid&&Object.keys(m).some(on));
   b.sk=s&&s.p!=='res'?[cnt(R.sk),most(n),!!R.sk[pid],list(Object.keys(R.sk))]:null;
   b.kk=v?[v[0],nm(v[0]),cnt(v[1]),kickNeed(),!!v[1][pid]]:null}
  return b}
 const last={},seq={};
 function push(){R.st=s;io.save(R);for(const p of[...R.ps]){const v=view(p.id),j=JSON.stringify(v);if(last[p.id]===j)continue;last[p.id]=j;seq[p.id]=(seq[p.id]||0)+1;io.send(p.id,v,seq[p.id])}}
 const minOf=id=>MIN[id]||1;
 // القطعة: اللي اختارها إذا محد سبقه، وإلا قطعة رقمه، وإلا أول وحدة فاضية
 const piece=(f,id)=>{const u=R.ps.map(p=>p.f),ok=i=>Number.isInteger(i)&&i>=0&&i<20&&!u.includes(i),k=(parseInt(String(id).slice(1))||1)-1;return ok(f)?f:ok(k%20)?k%20:[...Array(20).keys()].find(ok)??0};
 // اسمين نفس الشي ما ينفرق بينهم في التصويت، فالثاني ياخذ رقم. الشاشات ما تنحسب من الـ٢٠
 const uniq=(n,id)=>{const has=x=>R.ps.some(p=>p.id!==id&&!p.scr&&norm(p.n)===norm(x));if(!n||!has(n))return n;let i=2;while(has(`${n.slice(0,11)} ${num(i)}`))i++;return`${n.slice(0,11)} ${num(i)}`};
 Object.assign(GAMES,FIVE({R,io,P,nm,on,list,team,give,enter,arm,finish,draw,pending,names,left,fb,fbk,feed,opt,now,pull,most,board,get s(){return s}}));
 Object.assign(GAMES,SIX({R,io,P,nm,on,list,give,enter,arm,finish,draw,pending,names,few,left,fb,fbk,opt,now,get s(){return s}}));
 const api={R,view,push,minOf,mine,board,players,seq:id=>seq[id]||0,
  join(tk,name,scr,f){if(R.ban.includes(tk))return null;const id=Object.keys(R.tk).find(i=>R.tk[i]===tk);return api.add(id||`p${++R.n}`,name,scr,tk,f)},
  add(id,name,scr,tk,f){let p=P(id);name=uniq(String(name||'').trim().slice(0,14),id);if(p){p.on=true;if(name)p.n=name}else{if(scr?R.ps.length-players().length>=4:players().length>=(R.pub?8:20))return null;R.tk[id]=tk||id;const c=[0,0,0,0];players().forEach(x=>c[x.t]++);const t=c.slice(0,R.tc).indexOf(Math.min(...c.slice(0,R.tc)));p={id,n:name||'لاعب',t,s:0,w:0,cn:Math.max(0,...players().map(x=>x.cn||0)),on:true,scr:!!scr,f:scr?undefined:piece(f,id),c:Math.min(...players().map(x=>x.c||0),99)%99};R.ps.push(p);if(!R.ch&&!p.scr)R.ch=id;if(!p.scr)joinMid(id)}pubgo();push();return p},
  drop(id){if(P(id)){drop(id);push()}},
  online(id,x){const p=P(id);if(!p||p.on===x)return;p.on=x;if(!x){if(s&&s.p!=='res')game().check?.();settle()}else pubgo();push()},
  act(id,k,a,v){const p=P(id);if(!p||p.scr)return;if(Object.hasOwn(ALL,a)){ALL[a](p,v);if(P(id))settle();push();return}if(!s||s.p==='res'||k!==R.k||!s.ps.includes(id))return;game().act(id,a,v);push()},
  choose(g){R.rn=0;R.ch??=players()[0]?.id;pickGame(g);push()},home(){lobby();push()},start(){const ok=begin();push();return ok},
  next(){if(s&&s.p!=='res')finish(['h','تخطينا الجولة']);else late();push()},
  set(f){f(R);push()},resend(id){delete last[id];push()},resume(){arm()},stop(){clearTimeout(timer)}};
 return api}
// إعدادات كل لعبة: [المفتاح، العنوان، الخيارات، الافتراضي]
const TM=['teams','كيف نلعب؟',[[1,'كل واحد لحاله'],[2,'فريقين'],[3,'٣ فرق'],[4,'٤ فرق']],1];
// الألعاب اللي يلعبها الكل بنفس الوقت: هاتريك وسقها عليهم وتوب ١٠. الباقي في rounds()
const PL5={war:'دور',spy:'لوحات',market:'غرض',scene:'قضايا',bank:'سرقات',forge:'لوحة'};
const FIX={bank:3,forge:12,koora:25,gass:15,top10:10,same:30,spy:5,market:16,scene:10}; // أسئلة أو قوائم اللعبة الوحدة
const SETS={
 draw:()=>[TM,['x','محاولات التخمين',[[3,'٣ لكل واحد'],[5,'٥']],5],['t','وقت الرسم',[[50,'٥٠ ثانية'],[80,'٨٠'],[120,'١٢٠']],80],['hint','المساعدة',[[1,'أول حرف بنص الوقت'],[0,'بدون']],1]],
 dakheel:()=>[['laps','الأسئلة قبل التصويت',[[1,'سؤال'],[2,'سؤالين'],[3,'٣'],[4,'٤']],3],['cat','الفئة',['عشوائي',...CATS].map(c=>[c,c]),'عشوائي'],['t','وقت الجواب',[[25,'٢٥ ثانية'],[45,'٤٥'],[70,'٧٠']],45]],
 fake:n=>[['laps','كم خط لكل واحد؟',[[1,'خط'],[2,'خطين'],[3,'٣']],n>8?1:2],['t','وقت الخط',[[15,'١٥ ثانية'],[25,'٢٥'],[40,'٤٠']],25]],
 harf:()=>[TM,['t','وقت الكتابة',[[60,'دقيقة'],[90,'دقيقة ونص'],[120,'دقيقتين']],90]],
 meen:()=>[['t','وقت الجواب',[[30,'٣٠ ثانية'],[60,'دقيقة'],[90,'دقيقة ونص']],60],['g','وقت التخمين',[[15,'١٥ ثانية'],[25,'٢٥'],[40,'٤٠']],25]],
 koora:()=>[TM,['t','وقت السؤال',[[10,'١٠ ثواني'],[15,'١٥'],[25,'٢٥']],15]],
 top10:()=>[TM,['x','الغلطات المسموحة',[[3,'٣ لكل واحد'],[5,'٥']],5],['t','وقت القائمة',[[60,'دقيقة'],[80,'٨٠ ثانية'],[120,'دقيقتين']],80]],
 gass:()=>[['t','وقت كتابة الكذبة',[[30,'٣٠ ثانية'],[45,'٤٥'],[70,'٧٠']],45]],
 feud:()=>[['x','الأخطاء المسموحة',[[2,'غلطتين'],[3,'٣'],[4,'٤']],3],['t','وقت الجواب',[[15,'١٥ ثانية'],[25,'٢٥'],[40,'٤٠']],25],['teams','الفرق',[[2,'فريقين']],2]],
 war:()=>[['t','وقت السؤال',[[15,'١٥ ثانية'],[22,'٢٢'],[35,'٣٥']],22],['c','وقت اختيار المنطقة',[[25,'٢٥ ثانية'],[40,'٤٠'],[60,'دقيقة']],40],['teams','الفرق',[[2,'فريقين']],2]],
 spy:()=>[['t','وقت التلميح',[[60,'دقيقة'],[90,'دقيقة ونص'],[150,'دقيقتين ونص']],90],['g','وقت التخمين',[[45,'٤٥ ثانية'],[75,'دقيقة وربع'],[120,'دقيقتين']],75],['teams','الفرق',[[2,'فريقين']],2]],
 market:()=>[['t','العد بعد كل مزايدة',[[6,'٦ ثواني'],[9,'٩'],[14,'١٤']],9]],
 same:()=>[['t','وقت الجواب',[[20,'٢٠ ثانية'],[30,'٣٠'],[45,'٤٥']],30]],
 bank:()=>[['t','وقت الأبواب',[[1.35,'براحتنا'],[1,'عادي'],[.75,'مستعجلين']],1],['m','وقت الاجتماع',[[30,'٣٠ ثانية'],[50,'٥٠'],[80,'٨٠']],50]],
 forge:()=>[['d','وقت الرسم',[[30,'٣٠ ثانية'],[40,'٤٠'],[60,'٦٠']],40]],
 scene:()=>[TM,['s','وقت الصورة',[[7,'٧ ثواني'],[10,'١٠'],[15,'١٥']],10],['t','وقت السؤال',[[10,'١٠ ثواني'],[15,'١٥'],[25,'٢٥']],15]]};
const FC=['#17131f','#e11d48','#1d6ff2','#0a9a4b','#f97316','#8b2be2','#00a3a3','#92400e','#ec4899','#65a30d','#64748b','#ca8a04']; // ألوان الرسامين
const MIN={bank:4,forge:3,war:2,spy:4,market:3,same:3,scene:2,fake:3,harf:2,meen:3,draw:2,gass:2,feud:2,charades:2,sound:2,taboo:2,head:2,khayrok:2,kathab:2,bomb:2,kharban:3,dakheel:3};
// يقبل بس خطوط سليمة وبحجم معقول
const cleanInk=d=>{let t=0;const o=[];for(const k of(Array.isArray(d)?d:[]).slice(0,400)){if(!k||!Array.isArray(k.p)||!/^#[0-9a-f]{6}$/i.test(k.c))continue;const p=k.p.slice(0,4000).map(Number).filter(Number.isFinite).map(x=>+Math.min(1,Math.max(0,x)).toFixed(3));if(p.length%2)p.pop();if(p.length<2)continue;t+=p.length;if(t>16000)break;o.push({c:k.c,w:Math.min(.1,Math.max(.002,+k.w||.012)),p})}return o};
