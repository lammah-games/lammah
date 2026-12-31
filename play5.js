'use strict';
// قوانين الألعاب الخمس. نفس شكل ألعاب engine.js: start, view(id,داخل الجولة), act, time, check.
// K = أدوات المحرك. s حالة الجولة، وتنرسل نسخة منها للنائب فلازم تبقى بيانات بس.
const nz5=s=>latin(s).replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064aa-zA-Z0-9 ]/g,'').trim().toLowerCase().split(/\s+/).map(w=>w.replace(/^ال(?=.{2})/,'')).join(' ');
const stem5=w=>{w=nz5(w).replace(/^(وال|بال|لل|ال)/,'');return w.length>4?w.replace(/(ات|ين|ون|يه|ه)$/,''):w.length>3?w.replace(/[هي]$/,''):w};
// غلطة حرف واحد في الكتابة
const off15=(a,b)=>{if(Math.min(a.length,b.length)<4||Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||a.slice(i)===b.slice(i+1)};
const match5=(A,t)=>{const m=nz5(t);if(!m)return-1;const k=A.findIndex(a=>a.some(x=>nz5(x)===m));if(k>=0)return k;const c=A.map((a,i)=>a.some(x=>off15(nz5(x),m))?i:-1).filter(i=>i>=0);return c.length===1?c[0]:-1};
const pts5=n=>n===1?'نقطة':n===2?'نقطتين':`${num(n)} نقاط`,rn5=k=>MAP[k][0],TURNS5=30;
const CLAIM5=['يسوى أضعاف اللي دفعته!','محتاج فلوس، ولا ما بعته','ما أقول شي، أنتم وحظكم'];
// سعر مرتب بدون كسور غريبة، وسعر «ينزل» حسب الباقي من الوقت: ينزل درجة كل نص ثانية تقريبا
const nice5=x=>x<100?Math.max(5,Math.round(x/5)*5):Math.round(x/10)*10;
const drop5=(top,f)=>nice5(20+(top-20)*(Math.ceil(Math.max(0,Math.min(1,f))*50)/50)**1.4);
const KD5={n:['اكتب مثل الناس','نقطة عن كل واحد يكتب نفس جوابك.'],p:['توأمك','٤ نقاط إذا كتبتوا نفس الجواب.'],u:['بالعكس!','جاوب صح، بس لا يكتب أحد مثلك: ٣ نقاط.']};
function FIVE(K){
 const{R,P,nm,on,list,team,give,enter,arm,finish,draw,pending,names,left,fb,fbk,feed,opt,now,pull,most}=K,S=()=>K.s;
 const mem=t=>S().ps.filter(i=>team(i)===t&&on(i)),tn=t=>`الفريق ${TEAMS[t]}`;
 // ———— تصويت الفريق: القرار للأغلبية، وإذا خلص الوقت فللأكثر، وعند التعادل للي سبق
 const clear=()=>{const s=S();s.v={};s.vo=[]};
 const vote=(p,v)=>{const s=S();s.v[p]=v;s.vo=s.vo.filter(i=>i!==p).concat(p)};
 const best=ids=>{const s=S(),c=new Map;for(const p of s.vo)if(ids.includes(p))c.set(s.v[p],(c.get(s.v[p])||0)+1);let b=null;for(const[v,n]of c)if(!b||n>b[1])b=[v,n];return b};
 const major=ids=>{const b=best(ids);return b&&b[1]>=most(ids.length)?b[0]:undefined};
 const faces=ids=>{const s=S(),o={};for(const p of s.vo)if(ids.includes(p))(o[s.v[p]]??=[]).push(nm(p));return o};
 const split=ids=>{const s=S();return ids.length>1&&ids.every(i=>i in s.v)&&major(ids)===undefined?[['p','اختلفتوا! لازم أغلبكم يتفق على واحد.']]:ids.length>1?[['p',`القرار للأغلبية: يكفي ${num(most(ids.length))} من ${num(ids.length)}.`]]:[]};
 const pickn=a=>a[rnd(a.length)];

 // ———— احتلال
 const war={
  own(t){const s=S();return REGS.filter(k=>s.o[k]===t)},
  reach(t){const s=S();return REGS.filter(k=>s.o[k]!==t&&(s.air||ADJ[k].some(a=>s.o[a]===t)))},
  pts(t){return this.own(t).reduce((a,k)=>a+VAL[k],0)+S().bon[t]},
  sync(){R.ts=[this.pts(0),this.pts(1),0,0]},
  start(){const s=S();let st=pickn(STARTS);if(rnd(2))st=[st[1],st[0]];s.st=st;s.o={};st.forEach((l,t)=>l.forEach(k=>s.o[k]=t));s.cap=[null,null];s.sus=[null,null];s.fort={};s.bon=[0,0];s.cards=[0,1].map(()=>({fort:1,air:1,spy:1,cut:1}));s.n=0;s.t=rnd(2);s.t0=s.t;clear();this.sync();enter('cap',30)},
  col(){const s=S();return s.p==='cap'||s.p==='res'?'sand':['red','blue'][s.p==='steal'?1-s.att:s.t]},
  duel(){return['duel',[0,1].map(t=>[R.ts[t],TEAMS[t]]),R.ts[0]+R.ts[1]?R.ts[0]/(R.ts[0]+R.ts[1])*100:50]},
  map(t,x={}){const s=S();return['map',{o:s.o,f:Object.keys(s.fort),c:x.all?s.cap.filter(Boolean):t>=0&&s.cap[t]?[s.cap[t]]:[],q:t>=0&&s.sus[t]||[],can:x.can||[],me:x.me,v:x.v||{},hot:x.hot||[]}]},
  head(){const s=S();return`الدور ${num(s.n)} من ${num(TURNS5)}${s.n>TURNS5-6?'، كل منطقة عليها نقطة زيادة':''}`},
  view(p){const s=S(),t=p?team(p):-1,D=this.duel(),me=p&&s.v[p],ids=t>=0?mem(t):[],F=t>=0?faces(ids):{},go=t===s.t;
   const idc=p?[['idc',t,`أنت مع ${tn(t)}`,'']]:[];
   if(s.p==='cap'){if(!p)return[['row','كل فريق يخبّي عاصمته'],D,this.map(-1),['p','العاصمة إذا طاحت تخسّر فريقها ٣ نقاط ومنطقة معها.']];const done=s.cap[t];return[['row','وين تخبّون عاصمتكم؟'],...idc,...(done?[['h',`عاصمتكم ${rn5(done)}`],this.map(t),['p','لا تقولونها بصوت عالي! ننتظر الفريق الثاني.']]:[['p','إذا طاحت تخسرون ٣ نقاط ومنطقة معها.'],this.map(t,{can:s.st[t],me,v:F}),['asks','v',s.st[t].map(k=>[k,rn5(k),'',F[k]||[]]),me],...split(ids)])]}
   if(s.p==='turn'){const f=s.mode==='fort',can=f?this.own(s.t).filter(k=>!s.fort[k]):this.reach(s.t),C=s.cards[s.t];
    if(!go)return[['row',`${tn(s.t)} يختار منطقة`],['p',this.head()],D,this.map(t),...(p?[['p','جهّزوا أنفسكم، يمكن يهجمون عليكم.']]:[])];
    return[['row',f?'وش تحصّنون؟':s.air?'إنزال! اختاروا أي منطقة':'دوركم! وين تروحون؟'],D,...(s.n>TURNS5-6?[['p','آخر الأدوار: كل منطقة عليها نقطة زيادة.']]:[]),this.map(t,{can,me,v:F}),['chips','v',can.map(k=>[k,rn5(k),f?'':pts5(VAL[k]),s.o[k]??-1,F[k]||[]]),me],...split(ids),
     f?['cards','v',[['back','رجوع','بدون تحصين',1,F.back||[]]],me]:['cards','v',[['c:fort','تحصين','سور على منطقة لكم',C.fort,F['c:fort']||[]],['c:air','إنزال','أي منطقة، بعيدة أو قريبة',C.air&&!s.air?1:0,F['c:air']||[]],['c:spy','كشّاف','يضيّق مكان عاصمتهم',C.spy&&s.cap[1-t]?1:0,F['c:spy']||[]]],me],...(s.feed?.length&&s.fn===s.n?[['p',s.feed[0]]]:[])]}
   const duel=s.from!=null,wh=rn5(s.k);
   if(s.p==='near'){const ans=ids.filter(i=>i in s.num).map(i=>[nm(i),num(s.num[i])]);return[['row',`${duel?'معركة على':'السؤال على'} ${wh}`],['p','الفريقين يكتبون أرقام. رقم الفريق هو اللي بالنص بين أرقامكم، والأقرب ياخذها.'],...idc,['q',s.nq[0]],...(!p?[]:p in s.num?[['p',`كتبت ${num(s.num[p])}`],left(ids.concat(mem(1-t)).filter(i=>!(i in s.num)))]:[['say','اكتب رقم','num'],...fbk(p)]),...(ans.length?[['hints',ans.map(([n,x])=>[n,[x]])]]:[])]}
   if(s.p==='rev')return[['h',s.msg],['p',s.line],...(s.nr?[['near',s.nr]]:[]),D,this.map(t,{hot:s.hot})];
   // أسئلة الخيارات
   const mine=p&&(s.p==='race'?!s.outT[t]:t===(s.p==='steal'?1-s.att:s.att)),cut=t>=0?s.cutv[t]:[],pub=s.outT.map((x,i)=>x?s.pk[i]:null),st=i=>i===s.bad?'no':t>=0&&pub[t]===i?'no':cut.includes(i)?'off':'';
   const title=s.p==='race'?`${t===1-s.att&&t===s.from?'دافعوا عن':'هجوم على'} ${wh}!`:s.p==='steal'?mine?`غلطوا! خطفوا ${wh}`:`الفرصة راحت إلى ${tn(1-s.att)}`:mine?`سؤالكم على ${wh}`:`${tn(s.att)} يجاوب على ${wh}`;
   const note=s.p==='race'?p&&s.outT[t]?'غلطتوا وطلعتوا من السباق.':s.outT[1-t]&&p?`${tn(1-t)} غلط وطلع! خذوا راحتكم.`:`السؤال للفريقين، والأسرع بالصح يفوز${s.need>1?` (السور ${num(s.win+1)} من ٢)`:''}.`:s.p==='steal'?mine?'لكم إذا جاوبتوا صح.':'':mine?`إذا غلطتوا ينتقل السؤال إلى ${tn(1-s.att)}.`:p?'فكّروا معهم، إذا غلطوا تنتقل لكم.':'';
   return[['row',title],...(note?[['p',note]]:[]),...idc,['q',s.q[0]],['asks',mine?'v':'',s.op.map((x,i)=>[i,x,st(i),mine?F[i]||[]:[]]),mine?me:null],...(mine?split(ids):[]),...(mine&&s.p!=='steal'&&s.cards[t].cut?[['cards','v',[['cut','احذفوا إجابتين','مرة وحدة في اللعبة',1,F.cut||[]]],me]]:[])]},
  act(p,a,v){const s=S(),t=team(p);
   if(s.p==='near'){if(a!=='say'||p in s.num)return;const x=toNum(v);if(isNaN(x)||Math.abs(x)>1e9)return fb(p,'اكتب رقم.');s.num[p]=Math.round(x);return this.check()}
   if(a!=='v')return;let ok=false;
   if(s.p==='cap')ok=!s.cap[t]&&s.st[t].includes(v);
   else if(s.p==='turn'&&t===s.t){const C=s.cards[t];ok=s.mode==='fort'?v==='back'||(this.own(t).includes(v)&&!s.fort[v]):this.reach(t).includes(v)||(v==='c:fort'&&C.fort&&this.own(t).some(k=>!s.fort[k]))||(v==='c:air'&&C.air&&!s.air)||(v==='c:spy'&&C.spy&&s.cap[1-t])}
   else if(['ask','steal','race'].includes(s.p)){if(s.p==='race'?s.outT[t]:t!==(s.p==='steal'?1-s.att:s.att))return;ok=v==='cut'?s.p!=='steal'&&s.cards[t].cut:Number.isInteger(v)&&s.op[v]!==undefined&&v!==s.bad&&!s.cutv[t].includes(v)}
   if(ok){vote(p,v);this.check()}},
  check(){const s=S();
   if(s.p==='near'){const all=[...mem(0),...mem(1)];if(all.length&&all.every(i=>i in s.num))this.time();return}
   if(!['cap','turn','ask','steal','race'].includes(s.p))return;
   for(const t of s.p==='turn'?[s.t]:s.p==='ask'?[s.att]:s.p==='steal'?[1-s.att]:[0,1]){const v=major(mem(t));if(v===undefined)continue;
    if(s.p==='cap'){if(!s.cap[t]){s.cap[t]=v;if(s.cap[1-t])return this.turn()}}
    else if(s.p==='turn')return this.use(v);
    else if(v==='cut'){s.cards[t].cut=0;s.cutv[t]=mix(s.op.map((_,i)=>i).filter(i=>s.op[i]!==s.q[1])).slice(0,2);mem(t).forEach(i=>delete s.v[i]);s.vo=s.vo.filter(i=>i in s.v)}
    else if(!s.outT[t])return this.lock(t,v)}},
  use(v){const s=S(),t=s.t,C=s.cards[t],more=()=>{clear();s.end=Math.max(s.end,now()+15000);arm()},say=x=>{s.fn=s.n;feed(x)};
   if(v==='c:fort'){s.mode='fort';return more()}if(v==='back'){s.mode='';return more()}
   if(v==='c:air'){C.air=0;s.air=true;return more()}
   if(v==='c:spy'){C.spy=0;s.sus[t]=mix([s.cap[1-t],...mix(this.own(1-t).filter(k=>k!==s.cap[1-t])).slice(0,1)]);say(`عاصمتهم وحدة من اللي عليها علامة استفهام: ${s.sus[t].map(rn5).join(' أو ')}.`);return more()}
   if(s.mode==='fort'){s.fort[v]=1;C.fort=0;s.mode='';say(`${rn5(v)} صار عليها سور، واللي يهجم يحتاج يفوز بسؤالين.`);return more()}
   s.k=v;s.att=t;s.from=s.o[v]??null;s.need=s.from!=null&&s.fort[v]?2:1;s.win=0;this.ask()},
  turn(){const s=S();if(s.n)s.t=1-s.t;s.n++;s.mode='';s.air=false;s.nr=null;s.hot=[];clear();if(s.n>TURNS5||!this.own(0).length||!this.own(1).length)return this.end();enter('turn',opt('c'))},
  ask(){const s=S();clear();s.fb={};s.bad=-1;s.outT=[0,0];s.pk=[null,null];s.cutv=[[],[]];s.nr=null;
   if(s.from!=null&&Math.random()<.35){s.nq=draw('warn',NUMQ);s.num={};return enter('near',opt('t')+10)}
   const l=VAL[s.k],[q,...z]=draw('war'+l,QL[l-1]);s.q=[q,z[0]];s.op=mix(z);enter(s.from!=null?'race':'ask',opt('t'))},
  lock(t,v){const s=S(),ok=s.op[v]===s.q[1],A=`الجواب: ${s.q[1]}.`;
   if(ok)return this.won(t,s.p==='race'?`${tn(t)} سبق! ${A}`:A);
   if(s.p==='ask'){s.bad=v;clear();return enter('steal',Math.max(12,Math.round(opt('t')*.6)))}
   if(s.p==='race'){s.outT[t]=1;s.pk[t]=v;mem(t).forEach(i=>delete s.v[i]);s.vo=s.vo.filter(i=>i in s.v);if(!s.outT[1-t])return;return this.won(null,`غلطوا الفريقين. ${A}`)}
   this.won(null,`غلطوا الفريقين. ${A}`)},
  won(w,line){const s=S(),k=s.k,D=s.from!=null;s.line=line;s.hot=[];s.again=false;const dbl=s.n>TURNS5-6;
   const took=(x,t)=>{s.o[x]=t;delete s.fort[x];s.hot.push(x);if(dbl)s.bon[t]++;for(const u of[0,1])if(s.sus[u])s.sus[u]=s.sus[u].filter(y=>s.o[y]===1-u)};
   if(D&&w===s.att&&++s.win<s.need){s.msg='طاح السور! باقي سؤال وتاخذونها';s.msg=`طاح سور ${rn5(k)}! باقي سؤال ثاني`;s.again=true}
   else if(w!=null&&(w===s.att||!D)){took(k,w);s.msg=D?`${tn(w)} أخذ ${rn5(k)} من ${tn(1-w)}`:w===s.att?`${tn(w)} أخذ ${rn5(k)}`:`${tn(w)} خطف ${rn5(k)}!`;
    if(D&&k===s.cap[1-w]){s.cap[1-w]=null;s.sus[w]=null;s.bon[w]+=3;s.msg=`طاحت عاصمة ${tn(1-w)}! كانت ${rn5(k)}`;const m=this.own(1-w);let e;if(m.length){e=pickn(m);took(e,w)}s.line+=` ${tn(w)} له ٣ نقاط زيادة${e?`، ومعها ${rn5(e)}`:''}.`}}
   else s.msg=D?`${rn5(k)} صمدت!`:`${rn5(k)} بقت فاضية`;
   this.sync();enter('rev',s.nr?9:7)},
  time(){const s=S();
   if(s.p==='cap'){for(const t of[0,1])s.cap[t]??=best(mem(t))?.[0]??pickn(s.st[t]);return this.turn()}
   if(s.p==='turn'){if(s.mode==='fort'){const b=best(mem(s.t))?.[0];if(b&&b!=='back'){s.fort[b]=1;s.cards[s.t].fort=0}s.mode='';clear()}const l=this.reach(s.t),b=best(mem(s.t))?.[0];return this.use(l.includes(b)?b:mix(l).sort((a,b)=>VAL[b]-VAL[a])[0])}
   if(s.p==='near'){const mid=t=>{const l=s.ps.filter(i=>team(i)===t&&i in s.num).map(i=>s.num[i]).sort((a,b)=>a-b);return l.length?l.length%2?l[l.length>>1]:Math.round((l[l.length/2-1]+l[l.length/2])/2):null},r=s.nq[1],V=[mid(0),mid(1)],d=V.map(x=>x==null?Infinity:Math.abs(x-r));s.nr=[V,r];if(d[0]===Infinity&&d[1]===Infinity){s.nr=null;return this.won(null,`محد كتب رقم. الجواب ${num(r)}.`)}
     return d[0]===d[1]?this.won(1-s.att,`${s.nq[0]} تساويتوا، والأفضلية للمدافع.`):this.won(d[0]<d[1]?0:1,`${s.nq[0]} ${tn(d[0]<d[1]?0:1)} أقرب.`)}
   if(s.p==='rev')return s.again?this.ask():this.turn();
   if(s.p==='race'){const g=[0,1].map(t=>!s.outT[t]&&best(mem(t))?.[0]),ok=[0,1].filter(t=>s.op[g[t]]===s.q[1]);return this.won(ok.length===1?ok[0]:null,`${ok.length>1?'تعادلتوا، فتبقى لصاحبها.':'خلص الوقت.'} الجواب: ${s.q[1]}.`)}
   const t=s.p==='steal'?1-s.att:s.att,b=best(mem(t))?.[0];if(Number.isInteger(b))return this.lock(t,b);if(s.p==='ask'){clear();return enter('steal',Math.max(12,Math.round(opt('t')*.6)))}this.won(null,`محد جاوبها. الجواب: ${s.q[1]}.`)},
  end(){const s=S();this.sync();const a=R.ts[0],b=R.ts[1],w=a===b?-1:a>b?0:1;finish(['big',w<0?'تعادل على الخريطة!':`الخريطة للفريق ${TEAMS[w]}!`],this.duel(),this.map(-1,{all:1}),['p',s.cap.some(Boolean)?`العواصم: ${[0,1].map(t=>`${TEAMS[t]} ${s.cap[t]?rn5(s.cap[t]):'طاحت'}`).join('، ')}.`:'طاحت العاصمتين!'])}};

 // ———— كود نيمز
 const KIND=['','','عادية','القنبلة'];
 const spy={
  gs(t){const s=S();return mem(t).filter(i=>i!==s.sp[t])},
  lft(t){return S().b.filter(x=>x.t===t&&!x.u).length},
  boss(t){const s=S(),l=s.ps.filter(i=>team(i)===t),c=l.filter(on).length?l.filter(on):l,m=Math.min(...c.map(i=>P(i).c||0)),x=pickn(c.filter(i=>(P(i).c||0)===m));P(x).c=(P(x).c||0)+1;return x},
  start(){const s=S(),n=t=>s.ps.filter(i=>team(i)===t).length;if(n(0)<2||n(1)<2)[...mix(s.ps.filter(on)),...mix(s.ps.filter(i=>!on(i)))].forEach((i,k)=>P(i).t=k%2);
   const f=(R.rn-1)%2,L1=globalThis.DEMO_SPY||WORDS5,w=[];for(let g=0;w.length<24&&g<400;g++){const x=draw('spyw',L1);if(!w.some(y=>stem5(y)===stem5(x)))w.push(x)}
   const k=mix([...Array(8).fill(f),...Array(7).fill(1-f),...Array(8).fill(2),3]);s.b=w.map((x,i)=>({w:x,t:k[i],u:0}));s.sp=[this.boss(0),this.boss(1)];s.t=f;s.us=[];s.lg=[];s.idle=0;s.hot=-1;clear();this.clue()},
  col(){const s=S();return s.p==='res'?['red','blue'][s.won]||'berry':['red','blue'][s.t]},
  clue(){const s=S();clear();s.fb={};s.cl=null;s.hot=-1;enter('clue',opt('t'))},
  go(){clear();S().hot=-1;enter('go',opt('g'))},
  board(p,x={}){const s=S(),t=p?team(p):-1,all=x.all||(p&&s.sp.includes(p)),F=x.v||{};return['wb',s.b.map((c,i)=>[c.w,c.u||all?c.t:-1,c.u,F[i]||[]]),x.act||'',x.me??null,s.hot,all&&!x.all?1:0]},
  view(p){const s=S(),t=p?team(p):-1,boss=p&&p===s.sp[t],go=t===s.t,ids=this.gs(s.t),D=['duel',[0,1].map(t=>[this.lft(t),`باقي ${TEAMS[t]}`]),50];
   const idc=p?[['idc',t,`أنت مع ${tn(t)}`,boss?'أنت الجاسوس: تشوف الألوان وتلمّح':`تخمّن، و${nm(s.sp[t])} يلمّح لكم`]]:[],cl=s.cl?[['clue',s.t,s.cl[0],s.cl[1],nm(s.sp[s.t])]]:[],lg=boss?[['lg']]:[];
   if(s.p==='clue')return[['row',go?boss?'دورك تلمّح':'جاسوسكم يفكر بتلميح':`دور ${tn(s.t)}`],...idc,...(go&&boss?[['cluein',this.lft(t)],...fbk(p)]:[['p',go?'ركّزوا، ولا تلمّحون له.':`${nm(s.sp[s.t])} يكتب تلميح لفريقه.`]]),this.board(p),...lg,D];
   if(s.p==='rev'){const x=s.b[s.hot];return[['row',x.t===3?'القنبلة!':x.t===2?'كلمة عادية':x.t===s.t?`صح! كلمة ${tn(s.t)}`:`طلعت كلمة ${tn(x.t)}!`],...idc,D,...cl,this.board(p)]}
   const can=go&&!boss,F=can?faces(ids):{};return[['row',can?s.gn<s.cl[1]?'دوركم! وش يقصد؟':'لكم كشفة زيادة إذا تبون':go?'ربعك يفكرون':`${tn(s.t)} يفكر`],...idc,...cl,this.board(p,{act:can?'v':'',me:p&&s.v[p],v:F}),...(can?[...(s.gn?[['cards','v',[['st','يكفي، خلّصنا','ينتقل الدور',1,F.st||[]]],s.v[p]]]:[]),['team5',t,ids.map(i=>[nm(i),i in s.v?s.v[i]==='st'?'يكفي':s.b[s.v[i]].w:''])],...split(ids)]:[]),...lg,D]},
  bad(c){const s=S(),m=nz5(c),x=s.b.find(x=>!x.u&&(stem5(x.w)===stem5(c)||[[m,nz5(x.w)],[nz5(x.w),m]].some(([a,b])=>b.length>3&&a.includes(b))));
   return m.length<2?'اكتب تلميحك أول.':/\s/.test(c)?'التلميح كلمة وحدة بس.':x?`ما يصير، «${x.w}» موجودة على اللوحة.`:s.us.includes(stem5(c))?'هالتلميح انقال قبل. اكتب غيره.':''},
  act(p,a,v){const s=S(),t=team(p);
   if(s.p==='clue'&&a==='clue'&&p===s.sp[s.t]&&t===s.t&&Array.isArray(v)){const c=String(v[0]||'').trim().replace(/\s+/g,' ').slice(0,18),e=this.bad(c);if(e)return fb(p,e);const n=Math.max(1,Math.min(this.lft(t),Math.round(+v[1])||1));s.us.push(stem5(c));s.cl=[c,n];s.gn=0;s.lg.push([t,c,n]);return this.go()}
   if(s.p==='go'&&a==='v'&&t===s.t&&p!==s.sp[t]&&(v==='st'?s.gn>0:s.b[v]&&!s.b[v].u)){vote(p,v);this.check()}},
  check(){const s=S();for(const t of[0,1]){const l=s.ps.filter(i=>team(i)===t);if(l.length<2){s.won=-1;return finish(['h','اللوحة وقفت'],['p',`${tn(t)} ما بقى فيه إلا واحد. نوزعكم من جديد في اللوحة الجاية.`])}if(!l.includes(s.sp[t]))s.sp[t]=this.boss(t)}
   if(s.p==='clue'&&!on(s.sp[s.t])&&s.end-now()>15000){s.end=now()+15000;arm()}
   if(s.p==='go'){const v=major(this.gs(s.t));if(v!==undefined)this.open(v)}},
  open(v){const s=S();if(v==='st')return this.swap();s.b[v].u=1;s.gn++;s.idle=0;clear();s.hot=v;enter('rev',3)},
  swap(){const s=S();s.t=1-s.t;if(++s.idle>8)return this.done(-1,'محد يلعب هاللوحة.');this.clue()},
  time(){const s=S();if(s.p==='clue')return this.swap();
   if(s.p==='go'){const b=best(this.gs(s.t));return b?this.open(b[0]):this.swap()}
   if(s.p==='rev'){const x=s.b[s.hot].t;if(x===3)return this.done(1-s.t,`${tn(s.t)} كشف القنبلة!`);for(const t of[0,1])if(!this.lft(t))return this.done(t,'كشفوا كل كلماتهم.');x===s.t&&s.gn<=s.cl[1]?this.go():this.swap()}},
  done(w,why){const s=S();s.won=w;s.hot=-1;if(w>=0){R.ts[w]+=1;s.td={[w]:1}}finish(['big',w>=0?`اللوحة للفريق ${TEAMS[w]}!`:'بدون فايز'],['p',why],this.board(null,{all:1}),['lg'],['logs',s.lg])}};

 // ———— المزاد. فلوس اللاعب هي نقاطه
 const cash=x=>`${num(x)} ريال`;
 // ثلاث طرق: o مفتوح (يزايد بأي رقم)، e ظرف سري، d سعر ينزل. الأسعار تتغير كل مرة عن أساسها في ITEMS
 const WAY5={o:['مزاد مفتوح','زايد بالرقم اللي تبيه، والأعلى ياخذه.'],e:['الظرف السري','كل واحد يكتب سعره بالسر. الأعلى ياخذه ويدفع اللي كتبه.'],d:['السعر ينزل','يبدأ غالي وينزل. أول واحد يصيح «لي!» ياخذه.']};
 const market={
  start(){const s=S();if(R.rn===1){R.pd={};R.dl={};R.md=['o','e','d',...mix(['o','o','o','o','o','o','e','e','e','d','d','d']),'e']}R.pd??={};R.dl??={};s.ps.forEach(i=>{P(i).s+=R.pd[i]?200:2000;R.pd[i]=1});
   const it=draw('lot',ITEMS),k=pickn([2,2,3,4,4]);s.m=R.md?.[(R.rn-1)%R.md.length]||'o';s.dbl=R.rn===R.rt?2:1;s.it=[it[0],it[1]];s.k=k;s.story=it[k][0];s.val=nice5(it[k][1]*(.7+Math.random()*.7)*s.dbl);s.est=Math.round(it[2][1]*(.85+Math.random()*.4)*s.dbl/50)*50;s.hs=[it[5],it[6]];s.h={};s.ps.forEach(i=>s.h[i]=[this.hint([])]);s.ok={};s.sl=null;s.own=null;enter('see',25)},
  hint(not){const s=S(),x=Math.random(),r=x<.28||(s.k===3&&x<.6)?0:s.k===2?1:s.k===4?-1:pickn([1,-1]),f=l=>pickn(l.filter(t=>!not.includes(t)));return f(r>0?s.hs[0]:r<0?s.hs[1]:DUM)},
  lot(c){const s=S();return['lot',s.it[1],s.it[0],c||'']},
  tip(p){const s=S();return s.h[p]?[['tip','معلومات لك أنت بس',s.h[p]]]:[]},
  est(){return['p',`الدلّال: كنز؟ يوصل ${cash(S().est)}. خردة؟ ما يسوى شي.`]},
  seats(){const s=S();return['seats',s.ps.filter(P).map(i=>[nm(i),cash(P(i).s),i===s.hi,!!s.wd?.[i]&&i!==s.hi,s.say?.[i]||'',i===s.sl])]},
  head(){const s=S();return s.dbl>1?'آخر غرض، قيمته دبل!':`الغرض ${num(R.rn)} من ${num(R.rt)}`},
  auc(sl){const s=S();s.sl=sl;s.pr=0;s.hi=null;s.wd={};s.say={};
   if(!sl&&s.m==='e'){s.en={};s.eo=[];return enter('env',opt('t')*2+14)}
   if(!sl&&s.m==='d'){s.top=nice5(s.est*(1+Math.random()*.25));enter('drop',26);s.T=s.end-now();return}
   enter('bid',opt('t')+8)},
  lo(){const s=S();return s.pr?s.pr+(s.pr<500?10:s.pr<2000?50:100):50}, // أقل زيادة
  can(i){const s=S();return i!==s.hi&&i!==s.sl&&!s.wd[i]&&P(i)?.s>=this.lo()},
  view(p,inn){const s=S(),my=p&&P(p),w=WAY5[s.m];
   if(s.p==='see')return[['row',this.head()],this.lot('m'),['way',s.m,...w],this.est(),...(inn?[...this.tip(p),...(s.h[p]?.length<2&&!(p in s.ok)&&my.s>=100?[['btn','inf',`معلومة ثانية بـ١٠٠ (معك ${num(my.s)})`,'alt']]:[]),p in s.ok?left(pending(s.ps,s.ok)):['btn','ok','جاهز للمزاد']]:[['p','كل واحد عنده معلومة سرية عنه.'],left(pending(s.ps,s.ok)),this.seats()])];
   if(s.p==='bid'){const me=s.hi===p&&p,sel=s.sl===p&&p;return[['h',s.it[0]],this.lot('s'),...(s.sl?[['p',sel?`أنت البايع. قلت لهم: «${s.cl}»`:`${nm(s.sl)} شاف قيمته ورجّعه للبيع، ويقول: «${s.cl}»`]]:[]),['price',s.pr||this.lo(),s.hi?me?'السعر عليك':nm(s.hi):'يبدأ من',me?1:0],['call',s.hi?1:0],
     ...(inn&&!sel?s.wd[p]?[['p','انسحبت من هالغرض.']]:[['soom','bid',this.lo(),my.s,me?1:0],['talk',[['bad','«هذا خردة!»',s.say[p]?0:1],['good','«يسوى أكثر!»',s.say[p]?0:1],['wd','انسحب',me?0:1]]],...this.tip(p)]:[]),this.seats()]}
   if(s.p==='env')return[['row',w[0]],this.lot(p in s.en?'':'s'),...(inn&&!(p in s.en)?[...(my.s>=10?[['soom','env',10,my.s,0]]:[]),['btn','no','ما أبيه','alt'],...this.tip(p),this.est()]:[...(p in s.en?[['p',s.en[p]?`ظرفك فيه ${cash(s.en[p])}`:'ما تبيه.']]:[]),left(pending(s.ps,s.en))])];
   if(s.p==='open')return[['row','نفتح الظروف!'],this.lot('s'),['big',s.hi?`${nm(s.hi)} بـ${cash(s.pr)}`:'محد يبيه!'],['score',s.eo.filter(i=>P(i)).map(i=>[nm(i),s.en[i],0])]];
   if(s.p==='drop')return[['row',w[0]],this.lot('s'),['drop',s.top,s.T,inn?my.s:-1],...(inn?[['p',`معك ${cash(my.s)}`],...this.tip(p)]:[]),this.est(),...(inn?[]:[this.seats()])];
   if(s.p==='own')return p===s.own?[['row',`صار لك بـ${cash(s.paid)}`],this.lot('s'),['val',s.val,s.val>=s.paid?1:0,s.story],['btn','take',`آخذ قيمته: ${cash(s.val)}`],['p','أو بعه عليهم وهم ما يدرون وش فيه:'],['stack','sell',CLAIM5.map((t,i)=>[i,`أبيعه: «${t}»`])],['say','أو اكتب كلامك وبعه']]:[['row',`أخذه ${nm(s.own)}`],this.lot(),['h',`بـ${cash(s.paid)}`],['p','يشوف قيمته الحقيقية بالسر… ياخذها ولا يبيعه عليكم؟'],this.seats()]},
  act(p,a,v){const s=S(),whole=Number.isInteger(v)?v:0;
   if(s.p==='see'){if(a==='ok'){s.ok[p]=1;this.check()}else if(a==='inf'&&!(p in s.ok)&&s.h[p]?.length===1&&P(p).s>=100){P(p).s-=100;s.h[p].push(this.hint(s.h[p]))}return}
   if(s.p==='bid'){if(a==='bid'&&whole>=this.lo()&&whole<=P(p).s&&this.can(p)){s.pr=whole;s.hi=p;s.end=now()+opt('t')*1000*(K.io.slow||1);this.check()}
    else if((a==='bad'||a==='good')&&p!==s.sl&&!s.wd[p]&&!s.say[p])s.say[p]=a==='bad'?'هذا خردة!':'يسوى أكثر!';
    else if(a==='wd'&&p!==s.hi&&p!==s.sl){s.wd[p]=1;this.check()}return}
   if(s.p==='env'){if(p in s.en)return;if(a==='no')s.en[p]=0;else if(a==='env'&&whole>=10&&whole<=P(p).s)s.en[p]=whole;else return;s.eo.push(p);this.check();return}
   if(s.p==='drop'){const x=drop5(s.top,(s.end-now())/s.T);if(a==='mine'&&P(p).s>=x){s.hi=p;s.pr=x;this.won()}return}
   if(s.p==='own'&&p===s.own){const t=a==='sell'?CLAIM5[v]:a==='say'?String(v??'').trim().slice(0,60):'';if(a==='take')this.fin(s.own);else if(t){s.cl=t;this.auc(s.own)}}},
  check(){const s=S();
   if(s.p==='see'){if(!pending(s.ps,s.ok).length)this.time()}
   else if(s.p==='env'){if(!pending(s.ps,s.en).length)this.time()}
   else if(s.p==='open'){if(s.hi&&!s.ps.includes(s.hi)){s.hi=s.eo.find(i=>s.ps.includes(i)&&s.en[i])||null;s.pr=s.en[s.hi]||0}}
   else if(s.p==='own'){if(!s.ps.includes(s.own))finish(['h','صاحب الغرض طلع'],['p','نروح للغرض اللي بعده.'])}
   else if(s.p==='bid'){if(s.hi&&!s.ps.includes(s.hi))return this.auc(s.sl);if(!s.ps.some(i=>on(i)&&this.can(i)))s.end=Math.min(s.end,now()+1800);arm()}},
  won(){const s=S();give(s.hi,-s.pr);if(s.sl){give(s.sl,s.pr);s.gain=s.pr-s.paid;s.paid=s.pr;return this.fin(s.hi)}s.own=s.hi;s.paid=s.pr;enter('own',35)},
  time(){const s=S();
   if(s.p==='see')return this.auc(null);
   if(s.p==='own')return this.fin(s.own);
   if(s.p==='env'){s.eo=s.eo.filter(i=>s.ps.includes(i)).map((i,k)=>[i,k]).sort((a,b)=>s.en[b[0]]-s.en[a[0]]||a[1]-b[1]).map(x=>x[0]);const w=s.eo[0];if(w&&s.en[w]){s.hi=w;s.pr=s.en[w]}return enter('open',7)}
   if(!['bid','open','drop'].includes(s.p))return;
   if(!s.hi)return s.sl?this.fin(s.sl,1):finish(this.lot(),['big','محد يبيه!'],['p',`${s.story}. قيمته كانت ${cash(s.val)}.`],...this.best());
   this.won()},
  best(){if(R.rn<R.rt||!R.dl)return[];const f=(x,t)=>x?[['p',`${t}: ${x[0]} دفع ${cash(x[2])} في «${x[1]}» وطلع يسوى ${cash(x[3])}.`]]:[];return[...f(R.dl.b,'صفقة الليلة'),...f(R.dl.w,'أكبر مقلب')]},
  fin(o,back){const s=S();give(o,s.val);const d=s.val-s.paid,g=x=>`${x>=0?'ربح':'خسارة'} ${cash(Math.abs(x))}`,r=[nm(o),s.it[0],s.paid,s.val,d];R.dl??={};if(d>0&&d>(R.dl.b?.[4]??0))R.dl.b=r;if(d<0&&d<(R.dl.w?.[4]??0))R.dl.w=r;
   finish(this.lot('s'),['val',s.val,d>=0?1:0,s.story],['p',`${nm(o)}: ${g(d)}${back?'، ومحد اشتراه منه':''}`],...(s.gain!=null?[['p',`${nm(s.sl)} من البيعة: ${g(s.gain)}`]]:[]),...this.best())}};

 // ———— زي الناس. اللعبة هي اللي تطابق الأجوبة، ومحد يحكم على جواب نفسه
 const same={
  start(){const s=S();s.i=0;s.ju={};s.sum={};this.ask()},
  ask(){const s=S(),n=opt('r');s.w=pull();s.A=s.w.r.map(x=>x.split('~').map(y=>y.trim()));s.a={};s.dj={};s.fb={};s.kd=s.i===n-1?'n':['n','p','n','u','n'][s.i%5];s.tw={};if(s.kd==='p'){const l=mix(s.ps.filter(on));for(let i=0;i+1<l.length;i+=2){s.tw[l[i]]=[l[i+1]];s.tw[l[i+1]]=[l[i]]}if(l.length%2&&l.length>2){const z=l[l.length-1];s.tw[z]=[l[0]];s.tw[l[0]].push(z)}}enter('q',opt('t'))},
  head(){const s=S();return['p',s.i===opt('r')-1?'السؤال الأخير، النقاط دبل!':`السؤال ${num(s.i+1)} من ${num(opt('r'))}`]},
  view(p,inn){const s=S(),tw=p&&s.tw[p],k=KD5[s.kd];
   if(s.p==='q')return[['row',tw?`توأمك: ${list(tw)}`:k[0]],this.head(),['p',tw?`انس الباقين! وش بيكتب ${list(tw)}؟ ٤ نقاط لو تطابقتوا.`:k[1]],['q',s.w.q],...(inn&&!(p in s.a)?[...(s.ju[p]?[]:[['joker','dbl','الدبل: نقاطك ضعف، مرة وحدة في اللعبة',s.dj[p]?1:0]]),['say','جوابك']]:[...(p in s.a?[['p',`جوابك: ${s.a[p]}${s.dj[p]?'، ومعه الدبل':''}`]]:[]),left(pending(s.ps,s.a))])];
   const g=s.pts[p]||0,mine=s.gr.find(x=>x.by.includes(p)),n=mine?mine.by.length-1:0;
   return[...(inn?[['h',!mine?'ما كتبت جواب':g?`+${num(g)}! ${s.kd==='u'?'محد كتب مثلك':s.kd==='p'?'تطابقتوا':n===1?'واحد كتب مثلك':`${num(n)} كتبوا مثلك`}`:s.kd==='u'?'فيه أحد كتب مثلك':s.kd==='p'?tw?`${nm(tw[0])} كتب: ${s.a[tw[0]]||'ولا شي'}`:'ما كان لك توأم':'محد كتب مثلك']]:[]),['p',s.w.q],['grps',s.gr.map(x=>[x.t,x.by.map(nm),x.by.includes(p)?1:0])],['score',K.board()]]},
  act(p,a,v){const s=S();if(s.p!=='q'||p in s.a)return;if(a==='dbl'&&!s.ju[p]){s.dj[p]?delete s.dj[p]:s.dj[p]=1;return}if(a!=='say')return;const t=String(v).trim().slice(0,30);if(!nz5(t))return;s.a[p]=t;if(s.dj[p])s.ju[p]=1;this.check()},
  check(){const s=S();if(s.p==='q'&&!pending(s.ps,s.a).length)this.time()},
  time(){const s=S(),n=opt('r');
   if(s.p==='q'){const G5=[];for(const p in s.a){if(!P(p))continue;const k=match5(s.A,s.a[p]),m=nz5(s.a[p]);let g=G5.find(x=>k>=0?x.k===k:x.k<0&&(nz5(x.t)===m||judge(x.t,s.a[p])===2));if(!g)G5.push(g={k,t:k>=0?s.A[k][0]:s.a[p],by:[]});g.by.push(p)}s.gr=G5.sort((a,b)=>b.by.length-a.by.length);s.pts={};s.d={};
    for(const g of s.gr)for(const p of g.by){const x=(s.kd==='n'?g.by.length-1:s.kd==='u'?g.by.length===1?3:0:s.tw[p]?.some(i=>g.by.includes(i))?4:0)*(s.i===n-1?2:1)*(s.dj[p]?2:1);if(x){s.pts[p]=x;give(p,x);s.sum[p]=(s.sum[p]||0)+x}}return enter('rev',10)}
   if(++s.i<n)return this.ask();s.d={...s.sum};finish()}};

 // ———— الشاهد
 const scene={
  start(){const s=S(),n=draw('scn',WIT.list.map((_,i)=>i)),C=WIT.list[n],Z=s.S=C.make();s.n=n;s.Q=[...mix(WIT.pq(Z.P)).slice(0,1),...mix(C.qs(Z)).slice(0,2)].map(([q,...z])=>({q,ok:z[0],o:mix(z)}));
   const ask=s.Q.map(x=>x.q+x.ok).join(),free=Z.P.filter(x=>!ask.includes(x.g)&&!ask.includes(x.h)),th=pickn(free.length?free:Z.P);s.th=th;const L6=mix([...Z.P.map(x=>({c:x.c,h:x.h,z:x===th})),{c:WIT.other(WIT.CN,th.c),h:th.h}]);s.tk=L6.findIndex(x=>x.z);s.L=L6.map(({c,h})=>({c,h}));
   s.S2=JSON.parse(JSON.stringify(Z));s.key=pickn(Object.keys(C.ch));s.lab=C.ch[s.key](s.S2);s.i=0;s.ok={};s.lg=[];enter('in',20)},
  view(p,inn){const s=S(),C=WIT.list[s.n],w=()=>left(pending(s.ps,s.a)),res=()=>inn?[['h',s.pts[p]>0?`صح! +${num(s.pts[p])}`:s.pts[p]<0?`غلط! ناقص ${num(-s.pts[p])}`:p in s.a?'غلط':'ما لحقت']]:[];
   if(s.p==='in')return[['big',`${C.crime}!`],['p',`كلكم شهود. تطلع لكم صورة من ${C.n} ${num(opt('s'))} ثواني بس. ركّزوا في الناس وفي المكان.`],...(inn&&!(p in s.ok)?[['btn','ok','جاهز، ورّني الصورة']]:[left(pending(s.ps,s.ok))])];
   if(s.p==='see')return[['row','ركّز!'],['scene',s.n,s.S]];
   if(s.p==='q'||s.p==='qr'){const x=s.Q[s.i],r=s.p==='qr',k=x.o.indexOf(x.ok);return[['row',`السؤال ${num(s.i+1)} من ٣`],...(r?res():[]),['q',x.q],['asks',inn&&!r&&!(p in s.a)?'ans':'',x.o.map((t,i)=>[i,t,r?i===k?'ok':s.a[p]===i?'no':'':'',r?s.ps.filter(j=>s.a[j]===i).map(nm):[]]),s.a[p]??null],...(r?[]:inn&&!(p in s.a)?[['joker','sure','متأكد: دبل لو صح، وناقص ١٠٠ لو غلط',s.su[p]?1:0]]:[w()])]}
   if(s.p==='sus'||s.p==='sr'){const r=s.p==='sr';return[['row','مين الحرامي؟'],r?inn?res()[0]:['h','هذا هو!']:['p',`الكاميرا شافته وهو ماسك ${s.th.g}. واحد من الصف ما كان موجود أصلا.`],['line',s.L,inn&&!r&&!(p in s.a)?1:0,s.a[p]??-1,r?s.tk:-1],...(r?[]:p in s.a||!inn?[w()]:[])]}
   if(s.p==='ch')return[['row','وش اللي تغيّر؟'],['p',inn&&!(p in s.a)?'رجعنا للمكان، وفيه شي واحد تغيّر. اضغط عليه في الصورة.':'فيه شي واحد تغيّر عن أول صورة.'],['scene',s.n,s.S2,inn&&!(p in s.a)?1:2,s.a[p]??''],...(p in s.a||!inn?[w()]:[])]},
  act(p,a,v){const s=S();if(s.p==='in'){if(a==='ok'){s.ok[p]=1;this.check()}return}if(!['q','sus','ch'].includes(s.p)||p in s.a)return;
   if(s.p==='q'&&a==='sure'){s.su[p]?delete s.su[p]:s.su[p]=1;return}
   if(s.p==='q'&&a==='ans'&&s.Q[s.i].o[v]!==undefined){s.a[p]=v;s.lt[p]=Math.max(0,s.end-now())/((s.end-s.b0)||1)}
   else if(s.p==='sus'&&a==='sus'&&s.L[v])s.a[p]=v;else if(s.p==='ch'&&a==='ch'&&(v in WIT.list[s.n].ch||/^p[0-4]$/.test(v)))s.a[p]=v;else return;this.check()},
  ask(){const s=S();s.a={};s.su={};s.lt={};enter('q',opt('t'));s.b0=now()},
  check(){const s=S();if((s.p==='in'&&!pending(s.ps,s.ok).length)||(['q','sus','ch'].includes(s.p)&&!pending(s.ps,s.a).length))this.time()},
  mark(f){const s=S();s.pts={};const ok=[];for(const p in s.a){if(!P(p))continue;const x=f(p);if(x){s.pts[p]=x;give(p,x)}if(x>0)ok.push(p)}return ok},
  time(){const s=S();
   if(s.p==='in')return enter('see',opt('s'));if(s.p==='see')return this.ask();
   if(s.p==='q'){const x=s.Q[s.i],k=x.o.indexOf(x.ok),ok=this.mark(p=>s.a[p]===k?(100+Math.round((s.lt[p]||0)*6)*10)*(s.su[p]?2:1):s.su[p]?-100:0);s.lg.push([x.q,x.ok,ok.length]);return enter('qr',5)}
   if(s.p==='qr'){if(++s.i<3)return this.ask();s.a={};return enter('sus',25)}
   if(s.p==='sus'){const ok=this.mark(p=>s.a[p]===s.tk?300:0);s.lg.push([`الحرامي: ماسك ${s.th.g}`,`لابس ${s.th.c}`,ok.length]);return enter('sr',6)}
   if(s.p==='sr'){s.a={};return enter('ch',20)}
   if(s.p!=='ch')return;const ok=this.mark(p=>s.a[p]===s.key?200:0);s.lg.push(['وش اللي تغيّر؟',s.lab,ok.length]);finish(['scene',s.n,s.S2,0,s.key],['p',`تغيّر ${s.lab}.`],['logq',s.lg])}};
 return{war,spy,market,same,scene}}
