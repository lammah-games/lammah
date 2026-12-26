'use strict';
// محرك الغرفة: يشتغل على جوال المضيف فقط، ويقرر وش يشوف كل لاعب.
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
const NEED={trivia:2};
const parseMine=(g,text)=>(text||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>line(s.replace(/،/g,g.need?'/':'،'))).filter(o=>o.q&&(!g.need||o.r.length>=(NEED[g.id]||1))&&(!g.num||!isNaN(toNum(o.r[0])))&&(g.id!=='scramble'||(o.q.length>3&&!/\s/.test(o.q)))).map(o=>({q:o.q.slice(0,120),r:o.r.map(x=>x.slice(0,60))}));

function Engine(io,saved){
 const R=saved||{code:io.code,host:'h',ps:[],n:0,teams:false,tc:2,ts:[0,0,0,0],g:null,st:null,k:0,used:{},cus:{},src:{},msg:''};
 let timer,s=R.st;
 const now=()=>Date.now();
 const P=id=>R.ps.find(p=>p.id===id),nm=id=>P(id)?.n||'لاعب طلع',on=id=>!!P(id)?.on;
 const list=a=>a.map(nm).join('، ');
 const players=()=>R.ps.filter(p=>!p.scr);
 const team=id=>P(id)?.t??0;
 const give=(id,x)=>{const p=P(id);if(!p)return;p.s+=x;s.d[id]=(s.d[id]||0)+x;if(R.teams)R.ts[p.t]+=x};
 const enter=(p,sec)=>{R.k++;s.p=p;s.end=sec?now()+sec*1000:0;arm()};
 const arm=()=>{clearTimeout(timer);if(!s)return;const t=s.p==='run'&&s.boom?s.boom:s.end;if(t)timer=setTimeout(()=>{game().time?.();push()},Math.max(0,t-now())+(s.boom?0:s.g==='kharban'?2500:700))};
 const finish=(...b)=>{s.res=b;delete s.boom;enter('res',0)};
 const draw=(key,l)=>{let u=(R.used[key]||[]).filter(i=>i<l.length);if(u.length>=l.length)u=l.length>1?u.slice(-1):[];const left=l.map((_,i)=>i).filter(i=>!u.includes(i)),i=left[rnd(left.length)];R.used[key]=[...u,i];return l[i]};
 const mine=id=>parseMine(gameOf(id),R.cus[id]);
 const pull=()=>{const id=s.g,m=mine(id),src=m.length?(R.src[id]||'both'):'site',own=src==='mine'||(src==='both'&&Math.random()<Math.max(.35,m.length/(m.length+L[id].length)));return own?draw(id+'*',m):draw(id,L[id])};
 const pending=(ids,map)=>ids.filter(i=>on(i)&&!(i in map));
 // اللي لعب أقل ياخذ الدور، ومع الفرق يتناوبون
 const perf=()=>{let c=s.ps.filter(on);if(!c.length)c=s.ps;if(R.teams){const cnt={};c.forEach(i=>cnt[team(i)]??=R.tp?.[team(i)]||0);const m=Math.min(...Object.values(cnt));c=c.filter(i=>cnt[team(i)]===m)}const m=Math.min(...c.map(i=>P(i).c||0));c=mix(c.filter(i=>(P(i).c||0)===m));P(c[0]).c=(P(c[0]).c||0)+1;R.tp??={};R.tp[team(c[0])]=(R.tp[team(c[0])]||0)+1;return c[0]};
 const guessers=x=>{const o=s.ps.filter(i=>i!==x),mates=o.filter(i=>team(i)===team(x));return R.teams&&mates.length?mates:o};
 const names=ids=>ids.map(i=>[i,nm(i)]);
 const left=ids=>['p',ids.length?`باقي: ${list(ids.slice(0,6))}`:'ثواني…'];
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
  start(){s.x=perf();s.gs=guessers(s.x);s.log=[];if(head)s.help=mix(s.gs.filter(on))[0]||s.gs[0];if(id==='taboo'){const o=s.ps.filter(i=>i!==s.x&&!(R.teams&&team(i)===team(s.x)));s.judge=mix(o.filter(on))[0]||null}enter('ready',0)},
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
  time(){if(s.p!=='play')return;finish(['p',`${nm(s.x)} خلّص الوقت`],['big',s.log.length?`عرفوا ${num(s.log.length)}`:'ولا كلمة!'],...(s.log.length?[['p',s.log.join('، ')]]:[]))}}};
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
  trivia:quiz('trivia'),mathal:quiz('mathal'),charades:stage('charades'),sound:stage('sound'),taboo:stage('taboo'),head:stage('head'),city:typed('city'),scramble:typed('scramble'),
  bomb:{
   start(){s.w=pull();s.o=mix(s.ps);s.i=0;s.boom=now()+20000+rnd(35000);enter('run',0)},
   hold(){for(let k=0;k<s.o.length;k++){const x=s.o[(s.i+k)%s.o.length];if(on(x)){s.i=(s.i+k)%s.o.length;return x}}return s.o[s.i]},
   view(p){const h=this.hold();return p===h?[['p','القنبلة معك! قل:'],['big',s.w.q],['bomb'],['btn','pass','قلتها، مررها']]:[['p','قولوا:'],['h',s.w.q],['art','bomb'],['p','القنبلة مع'],['big',nm(h)]]},
   act(p,a){if(a==='pass'&&p===this.hold()){s.i=(s.i+1)%s.o.length;R.k++}},check(){},
   time(){const h=this.hold();s.ps.forEach(i=>i!==h&&give(i,1));finish(['boom'],['p','انفجرت عند'],['big',nm(h)],['p','والباقين لهم نقطة.'])}},
  draw:{
   start(){s.x=perf();s.gs=guessers(s.x);s.ok=[];const a=pull();let b=pull();for(let i=0;i<5&&b.q===a.q;i++)b=pull();s.o=[a.q,b.q];enter('choose',20)},
   view(p){const me=p===s.x;
    if(s.p==='choose')return me?[['p','دورك ترسم! اختار كلمة:'],['clk'],['pick','word',s.o.map((x,i)=>[i,x])]]:[['p','بيرسم الحين'],['big',nm(s.x)],['clk']];
    const f=s.feed?.length?[['feed',s.feed]]:[];
    if(me)return[['row',s.q],['pad',s.ink],...f];
    return[['clk'],['watch',s.ink],...(!s.gs.includes(p)?[['p',p?'فريقه يخمّن.':`رسمة ${nm(s.x)}`]]:s.ok.includes(p)?[['h','عرفتها!']]:[['say','وش الرسمة؟'],...fbk(p)]),...f]},
   act(p,a,v){
    if(s.p==='choose'){if(a==='word'&&p===s.x&&s.o[v])this.begin(s.o[v]);return}
    if(s.p==='play'&&a==='say'&&s.gs.includes(p)&&!s.ok.includes(p)){const j=judge(v,s.q);if(j===2){s.ok.push(p);give(p,Math.max(1,4-s.ok.length));give(s.x,1);feed([nm(p),'عرفها!',1]);this.check()}else{fb(p,j?'قريب جدًا!':'مو هي.');feed([nm(p),String(v).slice(0,40)])}}},
   begin(w){s.q=w;enter('play',80);s.ink=R.k},
   check(){if(s.p==='play'&&!s.gs.some(i=>on(i)&&!s.ok.includes(i)))this.time()},
   time(){if(s.p==='choose')this.begin(s.o[0]);else if(s.p==='play')finish(['p',`رسمة ${nm(s.x)}`],['big',s.q],['watch',s.ink],['p',s.ok.length?`عرفوها: ${list(s.ok)}`:'محد عرفها!'])}},
  kharban:{
   start(){s.o=mix(s.ps);s.sug=s.o.map(()=>pull().q);s.ch=s.o.map(()=>[]);s.step=0;s.tot=Math.min(s.o.length,6);s.got={};enter('do',50)},
   ci(p){const n=s.o.length;return(s.o.indexOf(p)-s.step+n*9)%n},
   view(p,inn){
    if(s.p==='al'){const c=s.ch[s.a],e=c[s.b],hb=p===R.host?[['btn','nx',s.b<c.length-1?'اللي بعدها':s.a<s.ch.length-1?'السالفة اللي بعدها':'خلصنا']]:[];return[['p',`سالفة ${nm(s.o[s.a])} (${num(s.a+1)} من ${num(s.ch.length)})`],['h',s.b?`${nm(e.by)} ${e.d?'رسمها كذا':'فهمها كذا'}`:'بدت كذا'],e.d?['still',e.d]:['big',e.t],...hb]}
    if(!inn||p in s.got)return[['clk'],['art','kharban'],['h',inn?'وصلت!':'الكل يشتغل'],left(pending(s.o,s.got))];
    const i=this.ci(p),prev=s.ch[i][s.step-1];
    if(!s.step)return[['clk'],['h','اكتب جملة غريبة'],['p','اللي بعدك بيرسمها.'],['draft',s.sug[i]]];
    return s.step%2?[['row','ارسم: '+prev.t],['pad',0]]:[['clk'],['h','وش تشوف؟'],['still',prev.d],['draft','اكتب اللي فهمته']]},
   act(p,a,v){
    if(s.p==='al'){if(a==='nx'&&p===R.host){R.k++;if(s.b<s.ch[s.a].length-1)s.b++;else if(s.a<s.ch.length-1){s.a++;s.b=0}else finish(['h','خلصت السوالف!'],['p','هذي اللعبة للضحك، وما فيها نقاط.'])}return}
    if(a!=='sub'||!s.o.includes(p)||p in s.got)return;const i=this.ci(p);
    if(s.step%2){if(!Array.isArray(v))return;s.ch[i][s.step]={by:p,d:cleanInk(v)}}else{const t=String(v||'').trim().slice(0,70);s.ch[i][s.step]={by:p,t:t||(s.step?'ما فهمت شي':s.sug[i])}}
    s.got[p]=1;this.check()},
   check(){if(s.p==='do'&&!pending(s.o,s.got).length)this.time()},
   time(){if(s.p!=='do')return;s.o.forEach(p=>{const i=this.ci(p);s.ch[i][s.step]??=s.step%2?{by:p,d:[]}:{by:p,t:s.step?'ما فهمت شي':s.sug[i]}});s.got={};if(++s.step>=s.tot){s.a=s.b=0;enter('al',0)}else enter('do',s.step%2?80:45)}},
  dakheel:{
   start(){const m=mine('dakheel').map(o=>o.q),src=R.src.dakheel||'both',own=m.length&&(src==='mine'||(src==='both'&&Math.random()<.5));s.c=own?'كلامنا':CATS[rnd(CATS.length)];const l=own?m:DAK[s.c];s.w=draw('d'+s.c,l);s.imp=s.ps[rnd(s.ps.length)];s.ok={};s.v={};
    let o=mix([...new Set(l)].filter(w=>w!==s.w));if(o.length<5)o.push(...mix(WORDS.filter(w=>w!==s.w&&!o.includes(w))));o=o.slice(0,5);o.splice(rnd(6),0,s.w);s.o=o;enter('card',30)},
   view(p,inn){const me=p===s.imp,mineCard=me?'أنت الدخيل':s.w;
    if(s.p==='card')return inn&&!(p in s.ok)?[['clk'],['p',`الفئة: ${s.c}`],['big',mineCard],['p',me?'مثّل أنك تعرف الكلمة، واكتشفها من كلامهم.':'واحد فيكم ما يعرفها. لا تفضحها.'],['btn','ok','حفظتها']]:[['clk'],['art','dakheel'],['h','الكل يشوف كلمته'],left(pending(s.ps,s.ok))];
    if(s.p==='talk')return[['clk'],['h','اسألوا بعض'],['p',`الفئة: ${s.c}. أول سؤال من عند ${nm(s.f)}، ويدور عليكم.`],...(inn?[['peek',mineCard],p in s.ok?['p','وصل طلبك للتصويت.']:['btn','ready','جاهز أصوّت'],['p',`جاهزين للتصويت: ${num(Object.keys(s.ok).length)} من ${num(s.ps.filter(on).length)}`]]:[['art','dakheel']])];
    if(s.p==='vote')return[['clk'],['h','مين الدخيل؟'],inn?['pick','vote',names(s.ps.filter(i=>i!==p)),s.v[p]]:['art','dakheel'],left(pending(s.ps,s.v))];
    return me?[['clk'],['p','كشفوك! باقي لك فرصة:'],['h','وش كانت الكلمة؟'],['pick','guess',s.o.map((x,i)=>[i,x])]]:[['clk'],['p','كشفتوه! الدخيل هو'],['big',nm(s.imp)],['p','يحاول يعرف الكلمة الحين…']]},
   act(p,a,v){
    if(s.p==='card'&&a==='ok'){s.ok[p]=1;this.check()}
    else if(s.p==='talk'&&a==='ready'){s.ok[p]=1;if(Object.keys(s.ok).length>s.ps.filter(on).length/2)this.vote()}
    else if(s.p==='vote'&&a==='vote'&&v!==p&&s.ps.includes(v)){s.v[p]=v;this.check()}
    else if(s.p==='guess'&&a==='guess'&&p===s.imp&&s.o[v])this.end(s.o[v])},
   check(){if(s.p==='card'&&!pending(s.ps,s.ok).length)this.time();else if(s.p==='vote'&&!pending(s.ps,s.v).length)this.time()},
   vote(){s.v={};enter('vote',40)},
   time(){if(s.p==='card'){s.ok={};s.f=mix(s.ps)[0];enter('talk',180)}else if(s.p==='talk')this.vote();else if(s.p==='vote'){const c={};Object.values(s.v).forEach(i=>c[i]=(c[i]||0)+1);const m=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(i=>c[i]===m);if(top.length===1&&top[0]===s.imp)enter('guess',25);else{give(s.imp,2);finish(['p',top.length===1?`${nm(top[0])} بريء! الدخيل هو`:'ما اتفقتوا! الدخيل هو'],['big',nm(s.imp)],['p',`والكلمة «${s.w}». له نقطتين.`])}}else if(s.p==='guess')this.end('')},
   end(w){const ok=w===s.w;if(ok)give(s.imp,1);else s.ps.forEach(i=>i!==s.imp&&give(i,1));finish(['p',ok?'عرف الكلمة! نقطة للدخيل':w?`اختار «${w}» وغلط. نقطة لكل الباقين`:'ما جاوب. نقطة لكل الباقين'],['big',nm(s.imp)],['p',`الكلمة «${s.w}»`])}},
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
   start(){s.x=perf();s.gs=s.ps.filter(i=>i!==s.x);s.w=pull();s.lie=rnd(2);s.a={};enter('card',0)},
   view(p){const me=p===s.x;
    if(s.p==='card')return me?[['p','دورك تحكي سالفة عن:'],['h',s.w.q],['big',s.lie?'اكذب':'اصدق'],['p',s.lie?'اخترع سالفة ما صارت، وخلّها مقنعة.':'احكِ سالفة صارت لك فعلًا.'],['btn','go','جاهز أحكي'],['btn','swap','موضوع غيره','alt']]:[['p','بيحكي لكم سالفة'],['big',nm(s.x)],['art','kathab']];
    return me?[['h','احكِ سالفتك'],['p',s.w.q],['peek',s.lie?'اكذب':'اصدق'],left(pending(s.gs,s.a))]:[['p',`سالفة ${nm(s.x)} عن: ${s.w.q}`],['h','اسمعها، ثم احكم'],s.gs.includes(p)?['pick','ans',[[0,'صدق'],[1,'كذب']],s.a[p]]:['opts',['صدق','كذب']],left(pending(s.gs,s.a))]},
   act(p,a,v){if(s.p==='card'&&p===s.x){if(a==='go')enter('q',0);else if(a==='swap'){s.w=pull();R.k++}}else if(s.p==='q'&&a==='ans'&&s.gs.includes(p)&&(+v===0||+v===1)){s.a[p]=+v;this.check()}},
   check(){if(s.p==='q'&&!pending(s.gs,s.a).length)this.time()},
   time(){const ids=Object.keys(s.a),ok=ids.filter(i=>s.a[i]===s.lie);ok.forEach(i=>give(i,1));if(ids.length>ok.length)give(s.x,ids.length-ok.length);finish(['p',`سالفة ${nm(s.x)} طلعت`],['big',s.lie?'كذب!':'صدق!'],['p',ok.length?`كشفوها: ${list(ok)}`:'محد كشفها!'])}}
 };
 const game=()=>GAMES[s.g];
 const board=()=>R.teams?Array.from({length:R.tc},(_,t)=>[`الفريق ${TEAMS[t]}`,R.ts[t],s?Object.entries(s.d).reduce((a,[i,x])=>a+(team(i)===t&&P(i)?x:0),0):0]).sort((a,b)=>b[1]-a[1]):players().map(p=>[p.n,p.s,s?.d[p.id]||0]).sort((a,b)=>b[1]-a[1]);
 const people=()=>R.ps.map(p=>({id:p.id,n:p.n,t:p.t,s:p.s,on:p.on,scr:!!p.scr}));
 function view(id){
  const p=P(id),pid=p&&!p.scr?id:null,b={k:R.k,msg:R.msg,code:R.code,c:'milk',end:0};
  if(s){b.c=s.p==='res'&&s.g==='bomb'?'sun':gameOf(s.g).c;b.end=s.end;b.b=s.p==='res'?[...s.res,['score',board()],...(id===R.host?[]:[['p','الجولة الجاية من عند المضيف.']])]:game().view(pid,s.ps.includes(pid));if(pid&&!s.ps.includes(pid)&&s.p!=='res')b.b.push(['p','بتدخل معهم من الجولة الجاية.'])}
  else if(R.g){const g=gameOf(R.g);b.c=g.c;b.b=[['art',g.id],['h',g.h],['p',g.t],['p','المضيف يجهزها، ثواني وتبدأ.']]}
  else b.b=[...(pid?[]:[['p','ادخلوا من جوالاتكم'],['code',R.code]]),['h',pid?`هلا ${p.n}!`:'مين معنا؟'],['people',people().filter(x=>!x.scr),R.teams],...(pid&&R.teams?[['p','فريقك:'],['pick','team',Array.from({length:R.tc},(_,t)=>[t,TEAMS[t]]),p.t]]:[]),...(players().some(x=>x.s)?[['score',board()]]:[]),['p','المضيف يختار اللعبة.']];
  return b}
 const last={},seq={};
 function push(){R.st=s;io.save(R);for(const p of[...R.ps]){const v=view(p.id),j=JSON.stringify(v);if(last[p.id]===j)continue;last[p.id]=j;seq[p.id]=(seq[p.id]||0)+1;io.send(p.id,v,seq[p.id])}io.changed?.()}
 const minOf=id=>({draw:2,charades:2,sound:2,taboo:2,head:2,khayrok:2,kathab:2,bomb:2,kharban:3,dakheel:3}[id]||1);
 const api={R,view,push,minOf,mine,board,players,seq:id=>seq[id]||0,
  add(id,name,scr){let p=P(id);name=String(name||'').trim().slice(0,14);if(p){p.on=true;if(name)p.n=name}else{if(R.ps.length>=20)return null;const c=[0,0,0,0];players().forEach(x=>c[x.t]++);const t=c.slice(0,R.tc).indexOf(Math.min(...c.slice(0,R.tc)));p={id,n:name||'لاعب '+num(++R.n),t,s:0,on:true,scr:!!scr,c:Math.min(...players().map(x=>x.c||0),99)%99};R.ps.push(p)}push();return p},
  drop(id){R.ps=R.ps.filter(p=>p.id!==id);delete last[id];if(s&&s.p!=='res'){if(!s.ps.some(P)){this.home();return}if(id===s.x||id===s.imp)finish(['h','اللاعب طلع من الغرفة'],['p','نبدأ جولة جديدة.']);else{for(const k of['ps','gs'])if(s[k])s[k]=s[k].filter(i=>i!==id);if(id===s.help)s.help=s.gs.find(on);if(id===s.judge)s.judge=null;game().check?.()}}push()},
  online(id,x){const p=P(id);if(!p||p.on===x)return;p.on=x;if(!x&&s&&s.p!=='res')game().check?.();push()},
  act(id,k,a,v){if(a==='team'&&!s){const p=P(id);if(p&&+v>=0&&+v<R.tc)p.t=+v;push();return}if(!s||s.p==='res'||k!==R.k||!s.ps.includes(id))return;game().act(id,a,v);push()},
  choose(g){s=null;clearTimeout(timer);R.g=g;R.k++;push()},home(){this.choose(null)},
  start(){const id=R.g,ps=players().filter(p=>p.on).map(p=>p.id);if(ps.length<minOf(id))return false;s=R.st={g:id,ps,d:{}};game().start();push();return true},
  next(){if(s&&s.p!=='res'&&s.g!=='kharban'&&game().time&&s.p!=='ready'&&s.p!=='card'&&s.p!=='choose'){s.boom?game().time():s.g==='city'?game().done():game().time();push();return}if(!this.start())this.home()},
  set(f){f(R);push()},shuffle(){mix(players()).forEach((p,i)=>p.t=i%R.tc);push()},zero(){R.ps.forEach(p=>p.s=0);R.ts=[0,0,0,0];push()},
  resend(id){delete last[id];push()},resume(){arm()},stop(){clearTimeout(timer)}};
 return api}
// يقبل بس خطوط سليمة وبحجم معقول
const cleanInk=d=>{let t=0;const o=[];for(const k of(Array.isArray(d)?d:[]).slice(0,400)){if(!k||!Array.isArray(k.p)||!/^#[0-9a-f]{6}$/i.test(k.c))continue;const p=k.p.slice(0,4000).map(Number).filter(Number.isFinite).map(x=>+Math.min(1,Math.max(0,x)).toFixed(3));if(p.length%2)p.pop();if(p.length<2)continue;t+=p.length;if(t>16000)break;o.push({c:k.c,w:Math.min(.1,Math.max(.002,+k.w||.012)),p})}return o};
