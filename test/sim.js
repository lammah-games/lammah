const fs=require('fs'),vm=require('vm'),assert=require('assert');const src=['data.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8').replace("'use strict';",'')).join('\n');
let now=1e12,q=[],id=0;const ctx={Date:{now:()=>now},Math,JSON,console,Object,setTimeout:(f,t)=>{q.push({f,t:now+t,id:++id});return id},clearTimeout:i=>{q=q.filter(x=>x.id!==i)}};vm.createContext(ctx);
vm.runInContext(src+';globalThis.X={Engine,G,judge,L}',ctx);const{Engine,G,judge,L}=ctx.X;
const mk=(names,V={})=>{q=[];const e=Engine({code:'1',send:(i,v)=>V[i]=JSON.parse(JSON.stringify(v)),save(){},kick(){}});names.forEach(n=>e.join('tk'+n,n));e.V=V;return e};
const fire=()=>{const t=q.sort((a,b)=>a.t-b.t).shift();if(!t)return false;now=Math.max(now,t.t);t.f();return true};
const all=(e,a,v)=>e.R.ps.forEach(p=>e.act(p.id,e.R.k,a,v));
const startG=(e,g)=>{e.act(e.R.ch,0,'!pick',g);assert.equal(e.R.g,g);all(e,'!ready');assert(e.R.st,'started '+g)};
const sc=e=>Object.fromEntries(e.R.ps.map(p=>[p.id,p.s]));
// 1. الدخيل: الأصوات تنحسب
{const e=mk(['أ','ب','ج','د']);startG(e,'dakheel');const s=e.R.st,imp=s.imp,civ=s.ps.filter(i=>i!==imp);
 for(const p of s.ps)assert.equal(JSON.stringify(e.view(p)).includes(s.w),p!==imp,'word visibility');
 all(e,'ok');assert.equal(s.p,'hint');
 e.act(civ[0],e.R.k,'say',s.w);assert(!(civ[0] in s.a),'word refused');
 for(let q=0;q<3;q++){assert.equal(s.p,'hint');s.ps.forEach((p,n)=>{e.act(p,e.R.k,'say','سري'+q+n+'س');if(n<3)for(const o of s.ps)if(o!==p)assert(!JSON.stringify(e.view(o)).includes('سري'+q+n),'hidden until all answer')});assert.equal(s.p,'rev');assert(JSON.stringify(e.view(civ[1])).includes('سري'+q+'0'));assert(!JSON.stringify(e.view(civ[1])).includes('سري'+((q+1)%3)+'0'));all(e,'ok')}
 assert.equal(s.p,'vote');civ.forEach(i=>e.act(i,e.R.k,'accuse',imp));e.act(imp,e.R.k,'accuse',civ[0]);assert.equal(s.p,'guess','caught');
 e.act(imp,e.R.k,'guess',s.o.findIndex(w=>w!==s.w));assert.equal(s.p,'res');assert.deepEqual(sc(e),Object.fromEntries(e.R.ps.map(p=>[p.id,p.id===imp?0:1])));
 assert(JSON.stringify(e.view(civ[0])).includes('صوّتوا على'));
 // جولة ٢ لحالها، ودخيل ثاني
 all(e,'!ready');assert.equal(e.R.rn,2);assert.notEqual(e.R.st.imp,imp);const t=e.R.st;all(e,'ok');while(t.p==='hint'||t.p==='rev')fire();const c2=t.ps.filter(i=>i!==t.imp);c2.forEach(i=>e.act(i,e.R.k,'accuse',c2.find(x=>x!==i)));e.act(t.imp,e.R.k,'accuse',c2[0]);assert.equal(t.p,'res');
 const before=sc(e);all(e,'!ready');assert.equal(e.R.rn,3);const u=e.R.st;all(e,'ok');while(u.p==='hint'||u.p==='rev')fire();while(u.p!=='res')fire();all(e,'!ready');assert.equal(e.R.rn,4);for(let i=0;i<3;i++){const u=e.R.st;all(e,'ok');while(u.p!=='res')fire();all(e,'!ready')}assert(e.R.fin,'podium');console.log('dakheel',JSON.stringify(e.R.fin.rows),e.R.fin.win.join());
 const ch=e.R.ch;all(e,'!ready');assert(!e.R.fin&&!e.R.g);assert.notEqual(e.R.ch,ch,'chooser rotates')}
// 2. الدور يدور على الكل، وغير صاحب الدور ما يقدر
{const e=mk(['أ','ب','ج','د']),seen=[];for(let i=0;i<8;i++){const c=e.R.ch;seen.push(c);const o=e.R.ps.find(p=>p.id!==c).id;e.act(o,0,'!pick','koora');assert(!e.R.g);e.act(c,0,'!pick','koora');all(e,'!ready');e.next();all(e,'!ready')}assert.equal(new Set(seen.slice(0,4)).size,4);console.log('chooser',seen.join(' '))}
// 3. ارسم
{const e=mk(['أ','ب','ج','د']);startG(e,'draw');const xs=[];for(let r=0;r<20;r++){const s=e.R.st;xs.push(s.x);e.act(s.x,e.R.k,'word',0);const w=s.q;s.gs.forEach(g=>assert(!JSON.stringify(e.view(g)).includes('"'+w+'"')));fire();assert(s.hl&&s.p==='play','half hint');assert(JSON.stringify(e.view(s.gs[0])).includes('وأولها'));s.gs.forEach(g=>e.act(g,e.R.k,'say',w));assert.equal(s.p,'res');all(e,'!ready')}assert.equal(new Set(xs).size,4,'everyone draws');assert(e.R.fin);console.log('draw',JSON.stringify(e.R.fin.rows))}
// 4. كورة
{const e=mk(['أ','ب','ج','د']);startG(e,'koora');const s=e.R.st;for(let i=0;i<25;i++){const r=s.o.indexOf(s.w.r[0]);e.act('p1',e.R.k,'ans',r);['p2','p3','p4'].forEach(p=>e.act(p,e.R.k,'ans',(r+1)%4));assert.equal(s.p,'rev');fire()}assert(e.R.fin);assert.deepEqual([...e.R.fin.win],['أ']);assert.equal(e.R.ps[0].w,1);console.log('koora',JSON.stringify(e.R.fin.rows))}
// 5. توب ١٠
{const e=mk(['أ','ب','ج','د']);startG(e,'top10');for(let r=0;r<10;r++){const s=e.R.st;s.o.forEach((x,i)=>e.act('p'+(i%4+1),e.R.k,'say',x[0]));assert.equal(s.p,'res','all found');all(e,'!ready')}assert(e.R.fin);console.log('top10',JSON.stringify(e.R.fin.rows))}
// 6. قصّ عليهم
{const e=mk(['أ','ب','ج','د']);startG(e,'gass');for(let i=0;i<15;i++){const s=e.R.st;['p1','p2','p3','p4'].forEach((p,j)=>e.act(p,e.R.k,'say','كذبة '+'سشصض'[j]));assert.equal(s.p,'v');assert.equal(s.o.length,5);const t=s.o.findIndex(x=>x.ok),l=s.o.findIndex(x=>x.by.includes('p1'));e.act('p1',e.R.k,'ans',l);assert(!('p1'in s.a),'own lie');e.act('p1',e.R.k,'ans',t);['p2','p3'].forEach(p=>e.act(p,e.R.k,'ans',l));e.act('p4',e.R.k,'ans',t);assert.equal(s.p,'rev');fire()}assert(e.R.fin);assert.equal(e.R.fin.rows[0][1],60);console.log('gass',JSON.stringify(e.R.fin.rows))
 const f=mk(['أ','ب','ج','د']);startG(f,'gass');for(let i=0;i<60&&!f.R.fin;i++){const s=f.R.st;if(s.o&&s.p!=='w')assert(s.o.every(x=>x.ok||x.by.length||s.w.r.includes(x.t)),'no unrelated decoy');fire()}assert(f.R.fin,'idle ends')}
// 7. لمّة فيود بقوانين صاحبته
{const e=mk(['نورة','سارة','فهد','خالد']);e.act('p1',0,'!pick','feud');[['p1',0],['p2',0],['p3',1],['p4',1]].forEach(([i,t])=>e.act(i,0,'!team',t));all(e,'!ready');assert.equal(e.R.rt,8);const T=i=>e.R.ps.find(p=>p.id===i).t,say=t=>e.act(e.R.st.cur,e.R.k,'say',t);let s=e.R.st;const V=()=>e.view('p1');
 // جولة ١ أزرق: صح ثم ٣ أخطاء، والأحمر يجيبها ويكمل ثم يغلط
 assert.equal(T(s.cur),1);assert.equal(V().c,'blue');const first=s.cur;say(s.o[0][0]);assert.notEqual(s.cur,first,'turns rotate');assert.equal(T(s.cur),1);
 say('غغغ');say('غغغ');assert.equal(s.xs,1,'repeat not punished');say('ظظظ');assert(!s.st);say('ضضض');assert(s.st);assert.equal(T(s.cur),0,'red gets one try');assert.equal(V().c,'red');
 const r1=s.cur;say(s.o[1][0]);assert(s.took);assert.equal(T(s.cur),0);assert.notEqual(s.cur,r1);say(s.o[2][0]);say('ذذذ');assert.equal(s.p,'res');const g=e.R.ts[0];assert(g>0&&e.R.ts[1]===0,'red takes all');assert.equal(g,[0,1,2].reduce((a,i)=>a+Math.round(200*(8-i)/72),0));
 // جولة ٢ أحمر: ٣ أخطاء والأزرق يخطي، فالنقاط للأحمر
 all(e,'!ready');s=e.R.st;assert.equal(T(s.cur),0);assert.equal(V().c,'red');say(s.o[3][0]);say('ااا');say('ببب');say('تتت');assert.equal(T(s.cur),1);say('ثثث');assert.equal(s.p,'res');assert(e.R.ts[0]>g&&e.R.ts[1]===0);
 // جولة ٣ أزرق يكشف الكل
 all(e,'!ready');s=e.R.st;assert.equal(T(s.cur),1);for(const o of s.o)say(o[0]);assert.equal(s.p,'res');assert(e.R.ts[1]>95);
 // جولة ٤: ولا جواب صح
 all(e,'!ready');s=e.R.st;const b4=[...e.R.ts];say('ااا');say('ببب');say('تتت');assert(s.st&&T(s.cur)===1);say('ثثث');assert.equal(s.p,'res');assert.deepEqual([...e.R.ts],b4);all(e,'!ready');for(let g=0;g<400&&!e.R.fin;g++)e.R.st?.p==='res'?all(e,'!ready'):fire();assert(e.R.fin);console.log('feud',JSON.stringify(e.R.fin.rows));}
{let bad=0;for(const w of L.feud){const items=w.r.map(x=>x.split('~'));const e=mk(['أ','ب']);e.act('p1',0,'!pick','feud');all(e,'!ready');items.forEach((x,i)=>x.forEach(y=>{const s=e.R.st;s.o=items;s.f={};s.said=[];s.xs=0;s.st=false;s.c=0;e.act(s.cur,e.R.k,'say',y);if(!(i in s.f)){bad++;console.log('mismatch',w.q,y,Object.keys(s.f))}if(s.p==='res')all(e,'!ready')}))}console.log('feud words bad',bad)}
// 8. عشوائي: انقطاع وخروج وتخطي وتصويت إخراج
for(const g of G)for(let run=0;run<60;run++){const e=mk(['أ','ب','ج','د','ه'].slice(0,3+run%3));e.join('tv','',true);e.act(e.R.ch,0,'!pick',g.id);let n=0;while(!(e.R.played&&!e.R.g&&!e.R.fin)){if(++n>3000)throw Error('stuck '+g.id+' '+e.R.st?.p);
 for(const i in e.V)if(/undefined|NaN|\[object/.test(JSON.stringify(e.V[i])))throw Error('bad '+JSON.stringify(e.V[i]));
 const o=[];for(const p of e.R.ps){if(!p.on||p.scr)continue;for(const b of e.view(p.id).b||[]){if(b[0]==='btn')o.push([p.id,b[1]]);if(b[0]==='pick')b[2].forEach(x=>o.push([p.id,b[1],x[0]]));if(b[0]==='say')o.push([p.id,'say',Math.random()<.3?(Array.isArray(e.R.st.o?.[0])?e.R.st.o[rnd(e.R.st.o.length)][0]:e.R.st.q||'سس'):'كلمة'+rnd(99)])}}
 const z=Math.random();if(run%5===4&&z<.03)e.act(e.R.ps[rnd(e.R.ps.length)].id,0,Math.random()<.5?'!out':'!in');else if(run%4===1&&z<.02){const p=e.R.ps[rnd(e.R.ps.length)];e.online(p.id,!p.on)}else if(run%4===2&&z<.01&&e.R.ps.length>2)e.drop(e.R.ps[rnd(e.R.ps.length)].id);else if(run%4===3&&z<.02)e.act('p1',0,'!skip');
 if(!o.length||Math.random()<.1){if(!fire()&&!o.length)throw Error('dead '+g.id+' '+JSON.stringify([e.R.st?.p,e.R.g,e.R.fin]))}else{const a=o[rnd(o.length)];now+=200;e.act(a[0],e.R.k,a[1],a[2])}}}
function rnd(k){return Math.floor(Math.random()*k)}
{const e=mk(['أ','ب','ج','د']);e.act('p1',0,'!kick','p4');e.act('p1',0,'!kick','p4');e.act('p1',0,'!kick','p4');assert.equal(e.R.ps.length,4);assert(e.view('p2').kk&&!e.view('p4').kk);e.act('p2',0,'!kick','p4');assert.equal(e.R.ps.length,3);assert(!JSON.stringify(Object.values(e.V)).includes('tkأ'),'token leak')}
console.log('ALL OK');
// 9. منقطع وقت بداية الجولة ثم رجع: يكمل معهم (بلاغ ١)
for(const g of['feud','koora','top10','gass','draw','dakheel']){const e=mk(['أ','ب','ج','د']);e.act('p1',0,'!pick',g);e.online('p2',false);if(g!=='dakheel')e.online('p4',false);all(e,'!ready');assert(e.R.st,g);assert.equal(e.R.st.ps.length,4);if(e.R.st.imp)assert(e.R.st.imp!=='p2');e.online('p2',true);e.online('p4',true);for(const i of['p2','p4'])assert(!JSON.stringify(e.view(i)).includes('من الجولة الجاية'),g);
 if(g==='feud'){const s=e.R.st,seen=new Set();for(let i=0;i<4;i++){seen.add(s.cur);e.act(s.cur,e.R.k,'say',s.o[i][0])}assert.equal(seen.size,2,'both teammates play')}}
{const e=mk(['أ','ب','ج']);startG(e,'koora');e.join('tkس','س');assert(e.R.st.ps.includes('p4'))}
console.log('REJOIN OK');
// 10. الفرق والإعدادات
{const e=mk(['أ','ب','ج','د']);e.act('p1',0,'!pick','koora');const S=v=>e.act('p1',0,'!set',v);
 e.act('p2',0,'!set',['r',5]);assert(!e.R.cfg.koora,'only the picker');S(['r',5]);S(['t',10]);S(['teams',2]);assert.deepEqual({...e.R.cfg.koora},{t:10,teams:2});
 for(const i of['p1','p2','p3','p4'])e.act(i,0,'!team',i==='p1'||i==='p2'?0:1);assert.deepEqual([...e.R.ps.map(p=>p.t)],[0,0,1,1]);
 all(e,'!ready');const s=e.R.st;assert(e.R.teams);assert.equal(Math.round((s.end-now)/1000),10);for(let i=0;i<25;i++){const r=s.o.indexOf(s.w.r[0]);e.act('p3',e.R.k,'ans',r);['p1','p2','p4'].forEach(p=>e.act(p,e.R.k,'ans',(r+1)%4));fire()}
 assert(e.R.fin);assert.deepEqual([...e.R.fin.win],['الفريق الأزرق']);assert.deepEqual([...e.R.ps.map(p=>p.w)],[0,0,1,1]);assert.deepEqual([...e.R.ps.map(p=>p.t)],[0,0,1,1]);
 all(e,'!ready');e.act('p2',0,'!pick','feud');assert.deepEqual([...e.R.ps.map(p=>p.t)],[0,0,1,1],'teams kept');e.act('p2',0,'!set',['r',2]);all(e,'!ready');assert.equal(e.R.rt,8);}
{const e=mk(['أ','ب','ج','د']);e.act('p1',0,'!pick','draw');e.act('p1',0,'!set',['teams',2]);e.act('p1',0,'!set',['r',2]);all(e,'!ready');assert.equal(e.R.rt,20);const s=e.R.st,t=i=>e.R.ps.find(p=>p.id===i).t;assert(s.gs.every(g=>t(g)===t(s.x)),'team guesses');}
{const e=mk(['أ','ب','ج','د']);e.act('p1',0,'!pick','draw');e.act('p1',0,'!set',['teams',4]);e.act('p1',0,'!set',['teams',2]);['p1','p2','p3','p4'].forEach(i=>e.act(i,0,'!team',0));all(e,'!ready');assert.equal(new Set(e.R.ps.map(p=>p.t)).size,2,'empty team fixed')}
{const e=mk(['أ','ب','ج']);e.act('p1',0,'!pick','dakheel');e.act('p1',0,'!set',['cat','حيوانات']);e.act('p1',0,'!set',['laps',1]);e.act('p1',0,'!set',['r',1]);all(e,'!ready');const s=e.R.st;assert.equal(s.c,'حيوانات');all(e,'ok');let n=0;while(s.p==='hint'||s.p==='rev'){n++;fire()}assert.equal(n,2);while(s.p!=='res')fire();assert.equal(e.R.st.p,'res','shows result');assert.equal(e.R.rt,6)}
console.log('SETTINGS OK');

// 11. الخروج من اللعبة مع البقاء في الغرفة
for(const g of G.map(x=>x.id)){const e=mk(['أ','ب','ج','د','ه']);e.act('p1',0,'!pick',g);all(e,'!ready');e.act('p2',0,'!out');assert.equal(e.R.ps.length,5);assert(e.R.st,g);assert(!e.R.st.ps.includes('p2'));const v=e.view('p2');assert(v.out&&v.b.some(b=>b[1]==='!in'));assert(!JSON.stringify(v).includes(e.R.st.w?.q&&g==='draw'?e.R.st.q||'@@':'@@'));
 for(let i=0;i<60&&e.R.st;i++){fire()} e.act('p2',0,'!in');assert(!e.R.out.p2);
 const f=mk(['أ','ب','ج','د']);f.act('p1',0,'!pick',g);all(f,'!ready');const x=f.R.st.x||f.R.st.imp||f.R.st.cur||'p3';f.act(x,0,'!out');assert(f.R.st,g+' continues');assert(!f.R.st.ps.includes(x));if(f.R.st.p!=='res')assert.notEqual(f.R.st.cur,x);['p1','p2','p3','p4'].forEach(i=>f.act(i,0,'!out'));assert(!f.R.g&&!f.R.st&&!Object.keys(f.R.out).length,'all out -> room '+g);assert.equal(f.R.ps.length,4)}
{const e=mk(['أ','ب','ج','د']);startG(e,'koora');e.act('p3',0,'!out');e.act('p3',0,'!in');assert(e.R.st.ps.includes('p3'))}
{const e=mk(['أ','ب','ج']);e.act('p1',0,'!pick','koora');e.act('p1',0,'!out');['p2','p3'].forEach(i=>e.act(i,0,'!ready'));assert(e.R.st&&e.R.st.ps.length===2)}
console.log('OUT OK');

// 12. حد المحاولات
{const e=mk(['أ','ب','ج']);e.act('p1',0,'!pick','draw');e.act('p1',0,'!set',['x',3]);all(e,'!ready');const s=e.R.st;e.act(s.x,e.R.k,'word',0);const[a,b]=s.gs;const w=i=>['زقزق','كركم','طنطل','هبهب'][i];
 e.act(a,e.R.k,'say',w(0));e.act(a,e.R.k,'say',w(0));assert.equal(s.tr[a],1);e.act(a,e.R.k,'say',w(1));e.act(a,e.R.k,'say',w(2));assert.equal(s.p,'play');e.act(a,e.R.k,'say',s.q);assert(!s.ok.includes(a),'no more tries');assert(JSON.stringify(e.view(a)).includes('خلصت محاولاتك'));for(let i=0;i<3;i++)e.act(b,e.R.k,'say',w(i));assert.equal(s.p,'res')}
{const e=mk(['أ','ب','ج','د']);startG(e,'feud');const s=e.R.st;const c=s.cur;e.act(c,e.R.k,'say','ززز');const d=s.cur;assert.notEqual(c,d);e.act(d,e.R.k,'say','ززز');assert.equal(s.cur,d);assert.equal(s.xs,1);e.act(d,e.R.k,'say','ززز');assert.equal(s.xs,2);assert.notEqual(s.cur,d)}
{const D=vm.runInContext('({DAK,CATS,L})',ctx);for(const c of D.CATS){const l=D.DAK[c];assert(l.length>=15,c);assert.equal(new Set(l).size,l.length,c)}const q=D.L.draw.map(x=>x.q);assert.equal(new Set(q).size,q.length);console.log('cats',D.CATS.length,'words',D.CATS.flatMap(c=>D.DAK[c]).length,'draw',q.length);
 // بيانات التجربة
 const x=vm.createContext({console,Math,Date,setInterval(){},addEventListener(){},rnd:n=>Math.floor(Math.random()*n)});vm.runInContext(fs.readFileSync(__dirname+'/../data.js','utf8').replace("'use strict';",'')+';var DEMO=[1,"x",0];'+fs.readFileSync(__dirname+'/../bot.js','utf8').replace("'use strict';",'').replace('const HINT=','const HINT=globalThis.HH=').replace('const PIC=','const PIC=globalThis.PP=')+';globalThis.OO={DAK,L}',x);
 for(const c of D.CATS){assert(x.HH[c],c);for(const w in x.HH[c]){assert(x.OO.DAK[c].includes(w),c+' '+w);assert.equal(x.HH[c][w].length,4,w);assert(x.HH[c][w].every(a=>a.length>1),w)}}
 for(const w in x.PP)assert(x.OO.L.draw.find(y=>y.q===w),w);for(let i=0;i<50;i++)assert(x.DEMO_PIC()?.q)}
console.log('LIMITS OK');

{const e=mk(['أ','ب','ج']);e.act('p1',0,'!pick','top10');e.act('p1',0,'!set',['x',3]);all(e,'!ready');const s=e.R.st,w=['زقزق','كركم','طنطل'],say=(p,v)=>e.act(p,e.R.k,'say',v);
 say('p1',s.o[4][0]);assert(4 in s.f&&!s.tr.p1);say('p1',w[0]);say('p1',w[0]);assert.equal(s.tr.p1,1);say('p2',s.o[4][0]);assert(!s.tr.p2,'taken is free');say('p1',w[1]);say('p1',w[2]);assert.equal(s.p,'q');say('p1',s.o[5][0]);assert(!(5 in s.f));assert(JSON.stringify(e.view('p1')).includes('خلصت محاولاتك')&&JSON.stringify(e.view('p2')).includes('باقي لك ٣'));
 for(const p of['p2','p3'])w.forEach(x=>say(p,x));assert.equal(s.p,'res');all(e,'!ready');assert.equal(e.R.st.p,'q');assert(JSON.stringify(e.view('p1')).includes('باقي لك ٣'),'reset');console.log('TOP10 OK')}

{const nm=[...'ابتثجحخدذرزسشصضطظعغف'];const go=(g,n,teams,split)=>{const e=mk(nm.slice(0,n));e.act('p1',0,'!pick',g);e.act('p1',0,'!set',['r',1]);if(teams)e.act('p1',0,'!set',['teams',teams]);if(split)split.forEach((t,i)=>e.act('p'+(i+1),0,'!team',t));const v=JSON.stringify(e.view('p1'));assert(!v.includes('عدد الجولات')&&!v.includes('undefined')&&!v.includes('NaN'),v);all(e,'!ready');assert(e.R.st,g);return[e,v]};
 // ارسم: كل واحد يرسم مرتين بالضبط بدون فرق
 for(const n of[2,3,4,5,7,10,11,20]){const[e,v]=go('draw',n);const E={2:8,3:5,4:5,5:4,7:3,10:2,11:2,20:1}[n];assert.equal(e.R.rt,E*n);assert(e.R.rt>=15);const c={};let g=0;while(!e.R.fin&&g++<999){if(e.R.st.p==='res'){c[e.R.st.x]=(c[e.R.st.x]||0)+1;all(e,'!ready')}else fire()}assert(Object.keys(c).length===n&&Object.values(c).every(x=>x===E),n+JSON.stringify(c))}
 // فرق غير متساوية ٣ ضد ٢
 {const[e,v]=go('draw',5,2,[0,0,0,1,1]);assert.equal(e.R.rt,24);assert(v.includes('على الأقل'));const c={},T=[0,0];let g=0;while(!e.R.fin&&g++<999){if(e.R.st.p==='res'){const x=e.R.st.x;c[x]=(c[x]||0)+1;T[e.R.ps.find(p=>p.id===x).t]++;all(e,'!ready')}else fire()}assert.deepEqual(T,[12,12]);assert(Object.values(c).every(x=>x>=4))}
 for(const[n,w]of[[2,8],[4,8],[6,8],[8,8],[10,10],[16,12]])assert.equal(go('feud',n)[0].R.rt,w,'feud '+n);
 assert.equal(go('feud',5,0,[0,0,0,1,1])[0].R.rt,8);
 for(const[n,w]of[[3,6],[4,6],[7,7],[9,6]])assert.equal(go('dakheel',n)[0].R.rt,w);
 {const[e,v]=go('top10',4);assert.equal(e.R.rt,10);assert(v.includes('١٠ قوائم'));const q=new Set;let g=0;while(!e.R.fin&&g++<999){q.add(e.R.st.w.q);if(e.R.st.p==='res')all(e,'!ready');else fire()}assert.equal(q.size,10,'no repeat')}
 for(const k of['koora','gass']){const[e,v]=go(k,4);const N=k==='koora'?25:15;assert(v.includes(k==='koora'?'٢٥ سؤال':'١٥ سؤال'));const q=new Set;let g=0;while(!e.R.fin&&g++<999){if(e.R.st.w)q.add(e.R.st.w.q);if(e.R.st.p==='res')all(e,'!ready');else fire()}assert.equal(q.size,N,k+q.size)}
 // كل إجابة في توب ١٠ تنقبل لخانتها، والغلط ما ينقبل
 const src=fs.readFileSync(__dirname+'/../bot.js','utf8'),NEAR=eval(src.match(/const NEAR=(\[.*\]);/)[1]);
 for(const x of L.top10){assert.equal(x.r.length,10,x.q);const o=x.r.map(y=>y.split('~'));assert.equal(new Set(o.map(y=>y[0])).size,10);const find=v=>{const e=[1,0].map(ex=>o.findIndex(a=>a.some(y=>ex?v===y:judge(v,y)===2)));return e[0]>=0?e[0]:e[1]};o.forEach((a,i)=>a.forEach(y=>{const other=o.findIndex((b,k)=>k!==i&&b.some(z=>judge(y,z)===2));if(other>=0)console.log('CLASH',x.q,y,o[other][0])}));const n=NEAR.find(y=>x.q.includes(y[0]));assert(n,'NEAR '+x.q);n[1].split('/').forEach(w=>{if(o.some(a=>a.some(y=>judge(w,y)===2)))console.log('NEAR hit',x.q,w)})}
 console.log('ROUNDS OK',L.top10.length)}

// ١٢. أسئلة المندس حسب الفئة، وإعادة التصويت إذا تعادلوا
{const e=mk(['أ','ب','ج','د']);startG(e,'dakheel');const s=e.R.st;assert.equal(s.qs[0][0],4,'number first');assert.equal(new Set(s.qs.map(x=>x[0])).size,5);assert.equal(s.qs.length,5);
 all(e,'ok');while(s.p!=='vote')fire();const c=s.ps.filter(i=>i!==s.imp),k=()=>e.R.k;const tie=()=>{e.act(c[0],k(),'accuse',c[1]);e.act(c[1],k(),'accuse',s.imp);e.act(c[2],k(),'accuse',s.imp);e.act(s.imp,k(),'accuse',c[1])};
 tie();assert.equal(s.p,'vote','revote');assert.equal(s.re.length,2);assert.equal(Object.keys(s.v).length,0);e.act(c[1],k(),'accuse',c[2]);assert(!(c[1] in s.v),'only tied');const b=sc(e);tie();assert.equal(s.p,'res');assert.equal(sc(e)[s.imp]-b[s.imp],2);
 assert(JSON.stringify(e.view(c[0])).includes(s.qs[2][1]));console.log('REVOTE OK')}
// ١٣. المحتوى: بدون تكرار، وكل كلمة وخيار سليم
{const {QS,CATS,DAK}=vm.runInContext('({QS,CATS,DAK})',ctx);for(const c of CATS){assert(QS[c],c);for(const f of[0,1,2,3])assert(QS[c].some(x=>x[0]===f),c+f);assert(QS[c].filter(x=>x[0]===4).length>1)}
 const f=[],alt=r=>r.split('~').map(x=>x.trim());for(const g of['koora','gass','feud','top10'])assert.equal(new Set(L[g].map(x=>x.q)).size,L[g].length,g);
 for(const x of L.koora)if(x.r.length!==4||new Set(x.r).size!==4)f.push(x.q);
 for(const x of L.gass){if(x.r.length!==3)f.push(x.q);const t=alt(x.r[0]);for(const l of x.r.slice(1))if(t.some(y=>judge(l,y)===2))f.push('lie '+x.q)}
 for(const x of L.feud){if(x.r.length!==8)f.push(x.q+x.r.length);const o=x.r.map(alt);o.forEach((a,i)=>a.forEach(y=>o.forEach((b,j)=>j!==i&&b.some(z=>vm.runInContext('norm',ctx)(y)===vm.runInContext('norm',ctx)(z))&&f.push('feud '+x.q+': '+y+' = '+b[0]))))}
 assert.deepEqual(f,[]);console.log('CONTENT OK',['gass','koora','feud','top10','draw'].map(g=>g+' '+L[g].length).join(', '),'dakheel',CATS.flatMap(c=>DAK[c]).length,'q',Object.values(QS).flat().length)}
// ١٤. كذبات الكمبيوتر في التجربة ما تساوي الجواب الصح
{const b=fs.readFileSync(__dirname+'/../bot.js','utf8');for(const x of L.gass){const m=b.split("'"+x.q+"':[");if(m.length<2){console.log('no bot lie',x.q);continue}for(const l of eval('['+m[1].split(']')[0]+']'))assert(!x.r[0].split('~').some(y=>judge(l,y)===2),x.q+l)}console.log('LIES OK')}
// ١٥. الرسام المندس: خط واحد بالدور، والمندس ما تطلع له الكلمة، وإعادة التصويت
{const e=mk(['أ','ب','ج','د']);startG(e,'fake');const s=e.R.st,k=()=>e.R.k,ln=i=>[{c:'#123456',w:.05,p:[.1,.1+i*.05,.5,.5]}];assert.equal(e.R.rt,6);assert.notEqual(s.or[0],s.imp);
 for(const p of s.ps)assert.equal(JSON.stringify(e.view(p)).includes(s.w),p!==s.imp,'word');all(e,'ok');
 for(let i=0;i<8;i++){assert.equal(s.p,'turn');const c=s.cur;assert.equal(c,s.or[i%4]);const o=s.ps.find(x=>x!==c);e.act(o,k(),'sub',ln(i));assert.equal(s.pic.length,i,'only current');if(i===1){e.act(c,k(),'sub',[{c:'#000000',w:.01,p:[.1,.1,.101,.1]}]);assert.equal(s.pic.length,1,'too short')}if(i===2){fire();assert.equal(s.cur,s.or[3],'time skips');s.pic.push({by:c,c:s.co[c],w:.014,p:[0,0,1,1]});continue}e.act(c,k(),'sub',ln(i));assert.equal(s.pic[i].c,s.co[c],'player color')}
 assert.equal(s.p,'vote');assert(!JSON.stringify(e.view(s.imp)).includes('"'+s.w+'"'));const c=s.ps.filter(i=>i!==s.imp);c.forEach(i=>e.act(i,k(),'accuse',s.imp));e.act(s.imp,k(),'accuse',c[0]);assert.equal(s.p,'guess');e.act(s.imp,k(),'guess',s.o.indexOf(s.w));assert.equal(s.p,'res');assert.deepEqual(Object.values(sc(e)),[1,1,1,1]);
 all(e,'!ready');{const s=e.R.st;all(e,'ok');const c=s.cur;e.drop(c);if(e.R.st===s&&s.p==='turn')assert.notEqual(s.cur,c,'drawer left');let g=0;while(!e.R.fin&&g++<400)e.R.st?.p==='res'?all(e,'!ready'):fire();assert(e.R.fin)}
 const long=mk(['أ','ب','ج']);startG(long,'fake');const t=long.R.st;all(long,'ok');long.act(t.cur,long.R.k,'sub',[{c:'#000000',w:.01,p:Array.from({length:3000},(_,i)=>Math.abs(Math.sin(i/90)))}]);assert(t.pic[0].p.length<=184,'stroke kept small');console.log('FAKE OK')}
// ١٦. إنسان حيوان جماد
{const e=mk(['أ','ب','ج','د']);startG(e,'harf');const s=e.R.st,k=()=>e.R.k,l=s.l='ب',W=(...a)=>a;assert.equal(e.R.rt,8);
 e.act('p1',k(),'stop',W('بدر','','باب','بصل','بريدة'));assert(!s.stop);e.act('p1',k(),'stop',W('بدر','بقرة','كرسي','بصل','بريدة'));assert(!s.stop,'wrong letter');assert(JSON.stringify(e.view('p1')).includes('ما تبدأ'));
 const t0=s.end;e.act('p1',k(),'stop',W('بدر','بقرة','باب','بصل','البحرين'));assert.equal(s.stop,'p1');assert(s.end<t0&&s.end-now<=7000);assert.equal(s.p,'w');assert(!JSON.stringify(e.view('p2')).includes('بقرة'),'secret');
 e.act('p2',k(),'sub',W('بسمة','بقره','','تفاح','بحرين'));e.act('p3',k(),'sub',W('بدر','بطة','برميل','بطيخ','باريس'));fire();assert.equal(s.p,'rev','late player does not block');
 const id=(c,t)=>c+'-'+s.gr[c].findIndex(g=>g.t===t);assert.equal(s.gr[1].find(g=>g.t==='بقرة').by.length,2,'same word merges');assert.equal(s.gr[4].length,2,'al ignored');assert(s.gr[3].find(g=>g.t==='تفاح').bad);
 e.act('p3',k(),'no',id(2,'برميل'));assert(!s.no[id(2,'برميل')],'not own');e.act('p1',k(),'no',id(2,'برميل'));e.act('p2',k(),'no',id(2,'برميل'));e.act('p1',k(),'no',id(3,'بطيخ'));all(e,'ok');assert.equal(s.p,'res');
 assert.deepEqual(sc(e),{p1:5+5+10+10+5,p2:10+5+0+0+5,p3:5+10+0+10+10,p4:0});
 const X=vm.runInContext('({HARF})',ctx);let g=0;const seen=new Set;while(!e.R.fin&&g++<200){if(e.R.st&&e.R.rn>1)seen.add(e.R.st.l);e.R.st?.p==='res'?all(e,'!ready'):fire()}assert(e.R.fin);assert.equal(seen.size,7,'letters repeat');assert.equal(new Set(X.HARF).size,X.HARF.length);console.log('HARF OK')}
// ١٧. مين كتبها
{const e=mk(['أ','ب','ج','د']);startG(e,'meen');const s=e.R.st,k=()=>e.R.k;assert.equal(e.R.rt,8);['p1','p2','p3','p4'].forEach((p,i)=>{e.act(p,k(),'say',i<2?'نفس الشي':'سر'+p);if(i<3)assert(!JSON.stringify(e.view('p4')).includes('سرp3'))});assert.equal(s.p,'g');assert.equal(s.l.length,3);
 for(let n=0;n<3;n++){const g=s.l[s.i],o=s.ps.filter(i=>!g.by.includes(i)),b=sc(e);for(const p of s.ps){const v=JSON.stringify(e.view(p));assert.equal(v.includes('هذا جوابك'),g.by.includes(p))}assert(!JSON.stringify(e.view(o[0])).includes('عرفوها'));e.act(g.by[0],k(),'who',o[0]);assert.deepEqual(sc(e),b);o.forEach((p,j)=>e.act(p,k(),'who',j?s.ps.find(x=>x!==p&&!g.by.includes(x)):g.by[0]));assert.equal(s.p,'r');const a=sc(e);assert.equal(a[o[0]]-b[o[0]],1);assert.equal(a[g.by[0]]-b[g.by[0]],o.length-1);fire()}
 assert.equal(s.p,'res');let g=0;while(!e.R.fin&&g++<200)e.R.st?.p==='res'?all(e,'!ready'):fire();assert(e.R.fin);const big=mk([...'ابتثجحخدذ']);startG(big,'meen');const t=big.R.st;t.ps.forEach(p=>big.act(p,big.R.k,'say','ج'+p));assert.equal(t.l.length,6,'cap');console.log('MEEN OK')}
// ١٨. بيانات التجربة للألعاب الجديدة
{const x=vm.createContext({console,Math,Date,setInterval(){},addEventListener(){},rnd:n=>Math.floor(Math.random()*n)});const B=fs.readFileSync(__dirname+'/../bot.js','utf8').replace("'use strict';",'').replace('const FPIC=','const FPIC=globalThis.FF=').replace('const DIC=','const DIC=globalThis.DD=').replace('const SAY=','const SAY=globalThis.SS=');
 vm.runInContext(src.replace(/globalThis\.X=.*/,'')+';var DEMO=[1,"x",0];globalThis.Q0=L.meen.map(x=>x.q);globalThis.O={FAKE,HARF,norm};'+B,x);const{FAKE,HARF,norm}=x.O;for(const c in x.DEMO_FAKE)for(const w of x.DEMO_FAKE[c]){assert(FAKE[c].includes(w),w);assert(x.FF[w].length>=8,w)}
 for(const c in FAKE)assert.equal(new Set(FAKE[c]).size,FAKE[c].length,c);for(const l of HARF){assert.equal(x.DD[l]?.length,5,l);x.DD[l].forEach(a=>a.forEach(w=>assert(/^[أإآ]/.test(w)?l==='ا':norm(w.replace(/^ال(?=.{3})/,''))[0]===l,l+w)))}for(const q in x.SS){assert(x.Q0.includes(q),q);assert.equal(new Set(x.SS[q]).size,7,q)}assert.equal(new Set(x.Q0).size,x.Q0.length);console.log('DEMO3 OK fake',Object.values(FAKE).flat().length,'meen',x.Q0.length,'harf',HARF.length)}
