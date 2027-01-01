const fs=require('fs'),vm=require('vm'),assert=require('assert');const src=['data.js','data5.js','wit.js','play5.js','play6.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8').replace("'use strict';",'')).join('\n');
// «المندس» موقوفة في الموقع، بس «الرسام المندس» مبني فوق قوانينها، فتبقى مختبرة هنا
assert(src.includes("'sound','dakheel'];"),'dakheel parked');
let now=1e12,q=[],id=0;const ctx={Date:{now:()=>now},Math,JSON,console,Object,setTimeout:(f,t)=>{q.push({f,t:now+t,id:++id});return id},clearTimeout:i=>{q=q.filter(x=>x.id!==i)}};vm.createContext(ctx);
vm.runInContext(src.replace("'sound','dakheel'];","'sound'];")+';globalThis.X2=drop5;globalThis.W5=WIT;globalThis.X={Engine,G,judge,L}',ctx);const{Engine,G,judge,L}=ctx.X;
const mk=(names,V={})=>{q=[];const e=Engine({code:'1',send:(i,v)=>V[i]=JSON.parse(JSON.stringify(v)),save(){},kick(){}});names.forEach(n=>e.join('tk'+n,n));e.V=V;return e};
const fire=()=>{const t=q.sort((a,b)=>a.t-b.t).shift();if(!t)return false;now=Math.max(now,t.t);t.f();return true};
const all=(e,a,v)=>e.R.ps.forEach(p=>e.act(p.id,e.R.k,a,v));
const startG=(e,g)=>{e.act(e.R.ch,0,'!pick',g);assert.equal(e.R.g,g);all(e,'!ready');assert(e.R.st,'started '+g)};
// أفعال بلوكات الألعاب الخمس
// أفعال ألعاب البنك والمزور والجزيرة العشوائية
const rn6=n=>Math.floor(Math.random()*n);
const acts6=b=>b[0]==='lock'?[['try',b[1]==='wire'?b[2][rn6(b[2].length)]:b[1]==='badge'?rn6(9):b[1]==='cam'?[0,1,2,3]:b[1]==='run'?[29,28,27,26,25,24,18,12,6,0]:Array.from({length:b[2]},()=>rn6(3))]]:b[0]==='evid'&&b[3]?[...b[2].map(x=>['acc',x[3]]),['acc','skip']]:b[0]==='power'?[...(b[4]===1?b[5]?b[5].map(x=>['pow',x[0]]):[['pow']]:[]),...(b[6]&&!b[6][0]?b[6][1].map(x=>['swap',x[0]]):[])]:b[0]==='gal'&&b[2]?b[1].map((_,i)=>['gal',i]):b[0]==='pad'?[['sub',[{c:'#cc2d1c',w:.012,p:Array.from({length:40},()=>Math.random())}]]]:[];
const acts5=b=>['asks','chips'].includes(b[0])?b[1]?b[2].filter(x=>!['no','off'].includes(x[2])||b[0]==='chips').map(x=>[b[1],x[0]]):[]:b[0]==='cards'?b[2].filter(x=>x[3]).map(x=>[b[1],x[0]]):b[0]==='soom'?b[3]>=b[2]&&!b[4]?[[b[1],b[2]+Math.floor(Math.random()*(b[3]-b[2]+1)*Math.random())],[b[1],b[2]]]:[]:b[0]==='drop'?b[3]>=0?[['mine']]:[]:b[0]==='talk'?b[1].filter(x=>x[2]).map(x=>[x[0]]):b[0]==='joker'?[[b[1]]]:b[0]==='stack'?b[2].map(x=>[b[1],x[0]]):b[0]==='wb'&&b[2]?b[1].map((x,i)=>[b[2],i]).filter((x,i)=>!b[1][i][2]):b[0]==='cluein'?[['clue',['تلميح'+Math.random().toString(36).slice(2,6).replace(/\d/g,'x'),1+Math.floor(Math.random()*3)]]]:b[0]==='line'&&b[2]?b[1].map((_,i)=>['sus',i]):b[0]==='scene'&&b[3]===1?[['ch','p1'],['ch','cat'],['ch','sofa']]:[];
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
// يتوزع على ٤ عمليات عشان يخلص بسرعة: كل وحدة تاخذ جزء من التجارب، والباقي يكمل هنا
const RAND=process.env.RAND,KIDS=[];if(RAND===undefined)for(let i=0;i<4;i++)KIDS.push(new Promise(ok=>{const c=require('child_process').spawn(process.execPath,[__filename],{env:{...process.env,RAND:String(i)},stdio:['ignore','ignore','inherit']});c.on('exit',x=>{if(x){console.error('RANDOM FAIL',i);process.exitCode=1}ok(x)})}));
if(RAND!==undefined)for(const g of G)for(let run=+RAND;run<60;run+=4){const e=mk(['أ','ب','ج','د','ه','و'].slice(0,(['spy','bank'].includes(g.id)?4:3)+run%3));e.join('tv','',true);e.act(e.R.ch,0,'!pick',g.id);let n=0;while(!(e.R.played&&!e.R.g&&!e.R.fin)){if(++n>3000)throw Error('stuck '+g.id+' '+e.R.st?.p);
 for(const i in e.V)if(/undefined|NaN|\[object/.test(JSON.stringify(e.V[i])))throw Error('bad '+JSON.stringify(e.V[i]));
 const o=[];for(const p of e.R.ps){if(!p.on||p.scr)continue;for(const b of e.view(p.id).b||[]){if(b[0]==='btn')o.push([p.id,b[1]]);if(b[0]==='pick')b[2].forEach(x=>o.push([p.id,b[1],x[0]]));for(const x of[...acts5(b),...acts6(b)])o.push([p.id,...x]);if(b[0]==='say')o.push([p.id,'say',Math.random()<.3?(e.R.st.p==='near'?String(1+rnd(900)):Array.isArray(e.R.st.o?.[0])?e.R.st.o[rnd(e.R.st.o.length)][0]:e.R.st.q||'سس'):'كلمة'+rnd(99)])}}
 const z=Math.random();if(run%5===4&&z<.03)e.act(e.R.ps[rnd(e.R.ps.length)].id,0,Math.random()<.5?'!out':'!in');else if(run%4===1&&z<.02){const p=e.R.ps[rnd(e.R.ps.length)];e.online(p.id,!p.on)}else if(run%4===2&&z<.01&&e.R.ps.length>2)e.drop(e.R.ps[rnd(e.R.ps.length)].id);else if(run%4===3&&z<.02)e.act('p1',0,'!skip');
 if(!o.length||Math.random()<.1){if(!fire()&&!o.length)throw Error('dead '+g.id+' '+JSON.stringify([e.R.st?.p,e.R.g,e.R.fin]))}else{const a=o[rnd(o.length)];now+=200;e.act(a[0],e.R.k,a[1],a[2])}}}
if(RAND!==undefined)process.exit(0);
function rnd(k){return Math.floor(Math.random()*k)}
{const e=mk(['أ','ب','ج','د']);e.act('p1',0,'!kick','p4');e.act('p1',0,'!kick','p4');e.act('p1',0,'!kick','p4');assert.equal(e.R.ps.length,4);assert(e.view('p2').kk&&!e.view('p4').kk);e.act('p2',0,'!kick','p4');assert.equal(e.R.ps.length,3);assert(!JSON.stringify(Object.values(e.V)).includes('tkأ'),'token leak')}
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
 const N=['أ','ب','ج','د',...(['spy','bank'].includes(g)?['ه','و','ز']:[])],f=mk(N);f.act('p1',0,'!pick',g);all(f,'!ready');const x=f.R.st.x||f.R.st.imp||f.R.st.cur||f.R.st.sp?.[0]||'p3';f.act(x,0,'!out');assert(f.R.st,g+' continues');assert(!f.R.st.ps.includes(x));if(f.R.st.p!=='res')assert.notEqual(f.R.st.cur,x);f.R.ps.map(p=>p.id).forEach(i=>f.act(i,0,'!out'));assert(!f.R.g&&!f.R.st&&!Object.keys(f.R.out).length,'all out -> room '+g);assert.equal(f.R.ps.length,N.length)}
{const e=mk(['أ','ب','ج','د']);startG(e,'koora');e.act('p3',0,'!out');e.act('p3',0,'!in');assert(e.R.st.ps.includes('p3'))}
{const e=mk(['أ','ب','ج']);e.act('p1',0,'!pick','koora');e.act('p1',0,'!out');['p2','p3'].forEach(i=>e.act(i,0,'!ready'));assert(e.R.st&&e.R.st.ps.length===2)}
console.log('OUT OK');

// 12. حد المحاولات
{const e=mk(['أ','ب','ج']);e.act('p1',0,'!pick','draw');e.act('p1',0,'!set',['x',3]);all(e,'!ready');const s=e.R.st;e.act(s.x,e.R.k,'word',0);const[a,b]=s.gs;const w=i=>['زقزق','كركم','طنطل','هبهب'][i];
 e.act(a,e.R.k,'say',w(0));e.act(a,e.R.k,'say',w(0));assert.equal(s.tr[a],1);e.act(a,e.R.k,'say',w(1));e.act(a,e.R.k,'say',w(2));assert.equal(s.p,'play');e.act(a,e.R.k,'say',s.q);assert(!s.ok.includes(a),'no more tries');assert(JSON.stringify(e.view(a)).includes('خلصت محاولاتك'));for(let i=0;i<3;i++)e.act(b,e.R.k,'say',w(i));assert.equal(s.p,'res')}
{const e=mk(['أ','ب','ج','د']);startG(e,'feud');const s=e.R.st;const c=s.cur;e.act(c,e.R.k,'say','ززز');const d=s.cur;assert.notEqual(c,d);e.act(d,e.R.k,'say','ززز');assert.equal(s.cur,d);assert.equal(s.xs,1);e.act(d,e.R.k,'say','ززز');assert.equal(s.xs,2);assert.notEqual(s.cur,d)}
{const D=vm.runInContext('({DAK,CATS,L})',ctx);for(const c of D.CATS){const l=D.DAK[c];assert(l.length>=15,c);assert.equal(new Set(l).size,l.length,c)}const q=D.L.draw.map(x=>x.q);assert.equal(new Set(q).size,q.length);console.log('cats',D.CATS.length,'words',D.CATS.flatMap(c=>D.DAK[c]).length,'draw',q.length);
 // بيانات التجربة
 const x=vm.createContext({console,Math,Date,setInterval(){},addEventListener(){},rnd:n=>Math.floor(Math.random()*n)});vm.runInContext(fs.readFileSync(__dirname+'/../data.js','utf8').replace("'use strict';",'')+';var ASSOC={},DEMO=[1,"x",0];'+fs.readFileSync(__dirname+'/../bot.js','utf8').replace("'use strict';",'').replace('const HINT=','const HINT=globalThis.HH=').replace('const PIC=','const PIC=globalThis.PP=')+';globalThis.OO={DAK,L}',x);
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

// ١٩. احتلال: القرار للأغلبية، والأسرار لفريقها، والخطف والسباق والسور والعاصمة
{const X=vm.runInContext('({ADJ,REGS,TURNS5,VAL})',ctx);const e=mk(['أ','ب','ج','د','ه','و']);e.act('p1',0,'!pick','war');['p1','p2','p3','p4','p5','p6'].forEach((i,k)=>e.act(i,0,'!team',k<3?0:1));all(e,'!ready');const s=e.R.st,k=()=>e.R.k,T=t=>t?['p4','p5','p6']:['p1','p2','p3'],V=(t,v,n=2)=>T(t).slice(0,n).forEach(i=>e.act(i,k(),'v',v));
 V(0,s.st[0][0],1);assert.equal(s.cap[0],null,'one vote is not enough');V(0,s.st[0][0]);assert.equal(s.cap[0],s.st[0][0]);assert(!JSON.stringify(e.view('p4')).includes('عاصمتكم '+vm.runInContext('MAP',ctx)[s.cap[0]][0]),'capital secret');V(1,s.st[1][1]);assert.equal(s.p,'turn');
 const mp=i=>e.view(i).b.find(b=>b[0]==='map')[1];assert.deepEqual([...mp('p1').c],[s.cap[0]]);assert.deepEqual([...mp('p5').c],[s.cap[1]]);e.join('tktv','',true);assert.equal(mp('p7').c.length,0,'tv');
 let t=s.t;const go=()=>{t=s.t;const f=X.REGS.find(r=>s.o[r]===undefined&&X.ADJ[r].some(a=>s.o[a]===t));V(t,f);return f};const f=go();assert.equal(s.p,'ask');assert.equal(s.att,t);
 e.act(T(1-t)[0],k(),'v',0);assert.equal(s.vo.length,0,'other team blocked');const R0=()=>s.op.indexOf(s.q[1]),W0=()=>s.op.findIndex((x,i)=>x!==s.q[1]&&i!==s.bad);
 e.act(T(t)[0],k(),'v',R0());e.act(T(t)[1],k(),'v',W0());e.act(T(t)[2],k(),'v',W0());assert.equal(s.p,'steal','majority wrong');assert(!JSON.stringify(e.view(T(1-t)[0])).includes('"ok"'));e.act(T(1-t)[0],k(),'v',s.bad);assert.equal(s.vo.length,0);V(1-t,R0());assert.equal(s.p,'rev');assert.equal(s.o[f],1-t,'stolen');fire();assert.equal(s.p,'turn');
 // سباق على منطقة محصنة وفيها العاصمة
 t=s.t;const en=1-t,cap=s.cap[en];s.fort[cap]=1;V(t,'c:air');assert(s.air&&!s.cards[t].air);V(t,'c:spy');assert(s.sus[t].includes(cap));assert(!JSON.stringify(e.view(T(en)[0])).includes('استفهام'));V(t,'c:fort');assert.equal(s.mode,'fort');const o=X.REGS.find(r=>s.o[r]===t);V(t,o);assert(s.fort[o]);
 const save=ctx.Math.random;V(t,cap);assert.equal(s.need,2);for(let g=0;g<2;g++){if(s.p==='near'){T(t).forEach(i=>e.act(i,k(),'say',String(s.nq[1])));T(en).forEach(i=>e.act(i,k(),'say','١'));}else{assert.equal(s.p,'race');V(en,W0());assert.equal(s.outT[en],1);assert.equal(s.p,'race');if(s.cards[t].cut){V(t,'cut');assert.equal(s.cutv[t].length,2)}V(t,R0())}assert.equal(s.p,'rev');if(!g){assert(s.again);assert.equal(s.o[cap],en);fire()}}
 assert.equal(s.o[cap],t);assert.equal(s.cap[en],null);assert(s.bon[t]>=3);assert.equal(e.R.ts[t],X.REGS.filter(r=>s.o[r]===t).reduce((a,r)=>a+X.VAL[r],0)+s.bon[t]);
 let g=0;while(!e.R.fin&&g++<900)e.R.st?.p==='res'?all(e,'!ready'):fire();assert(e.R.fin,'idle ends');console.log('WAR OK',JSON.stringify(e.R.fin.rows))}
// ٢٠. كود نيمز
{const e=mk(['أ','ب','ج','د','ه','و']);e.act('p1',0,'!pick','spy');['p1','p2','p3','p4','p5','p6'].forEach((i,k)=>e.act(i,0,'!team',k<3?0:1));all(e,'!ready');const s=e.R.st,k=()=>e.R.k;assert.equal(e.R.rt,5);const t=s.t,b=s.sp[t],gs=()=>s.ps.filter(i=>e.R.ps.find(p=>p.id===i).t===s.t&&i!==s.sp[s.t]);
 const wb=i=>e.view(i).b.find(x=>x[0]==='wb')[1];e.join('tktv','',true);for(const i of[...s.ps,'p7'])assert.equal(wb(i).filter(x=>x[1]>=0).length,s.sp.includes(i)?24:0,'colors only for spies');assert.deepEqual([0,1,2,3].map(x=>s.b.filter(y=>y.t===x).length),t?[7,8,8,1]:[8,7,8,1]);
 const c=(w,n=1)=>e.act(s.sp[s.t],k(),'clue',[w,n]);c('كلمتين هنا');assert.equal(s.p,'clue');c(s.b[0].w);assert.equal(s.p,'clue');c('ال'+s.b[0].w);assert.equal(s.p,'clue');e.act(gs()[0],k(),'clue',['زقزق',1]);assert.equal(s.p,'clue');c('زقزقة',1);assert.equal(s.p,'go');assert(JSON.stringify(e.view('p7')).includes('زقزقة'));
 const i1=s.b.findIndex(x=>x.t===t),[g1,g2]=gs();e.act(g1,k(),'v','st');assert(!(g1 in s.v),'must guess first');e.act(b,k(),'v',i1);assert(!(b in s.v),'spy cannot vote');e.act(g1,k(),'v',i1);assert.equal(s.p,'go','waits for majority');e.act(g2,k(),'v',i1);assert.equal(s.p,'rev');fire();assert.equal(s.p,'go','extra guess');gs().forEach(i=>e.act(i,k(),'v','st'));assert.equal(s.p,'clue');assert.equal(s.t,1-t);
 c('طنطل',2);const bm=s.b.findIndex(x=>x.t===3);gs().forEach(i=>e.act(i,k(),'v',bm));fire();assert.equal(s.p,'res');assert.equal(e.R.ts[t],1,'bomb loses');all(e,'!ready');assert.notEqual(e.R.st.t,t,'starter alternates');assert(e.R.st.sp.every(i=>!s.sp.includes(i)),'spies rotate');
 // الجاسوس يطلع
 {const s=e.R.st,x=s.sp[s.t];e.act(x,0,'!out');assert(e.R.st&&e.R.st.p==='clue'&&!s.sp.includes(x))}
 let g=0;while(!e.R.fin&&g++<900)e.R.st?.p==='res'?all(e,'!ready'):fire();assert(e.R.fin,'idle ends');console.log('SPY OK')}
// ٢١. المزاد
{const e=mk(['أ','ب','ج','د']);startG(e,'market');const s=e.R.st,k=()=>e.R.k,M=i=>e.R.ps.find(p=>p.id===i).s;assert.equal(e.R.rt,16);assert.equal(s.m,'o','starts open');assert(s.ps.every(i=>M(i)===2000));for(const i of s.ps){const v=JSON.stringify(e.view(i));assert(v.includes(s.h[i][0]));assert(!v.includes(s.story),'value secret')}
 e.act('p1',k(),'inf');assert.equal(M('p1'),1900);assert.equal(s.h.p1.length,2);e.act('p1',k(),'inf');assert.equal(M('p1'),1900);all(e,'ok');assert.equal(s.p,'bid');e.act('p1',k(),'bid',40);assert.equal(s.hi,null,'too low');for(const x of[60.5,'99',NaN,null,-5,1901])e.act('p1',k(),'bid',x);assert.equal(s.hi,null,'bad numbers');e.act('p1',k(),'bid',137);assert.equal(s.pr,137,'any number');e.act('p1',k(),'bid',900);assert.equal(s.pr,137,'not against self');now+=3000;e.act('p2',k(),'bid',140);assert.equal(s.pr,137,'below the step');e.act('p2',k(),'bid',611);assert.equal(s.pr,611);assert.equal(s.end,now+9000,'countdown resets');e.act('p3',k(),'bad');assert(JSON.stringify(e.view('p1')).includes('خردة'));e.act('p3',k(),'wd');e.act('p3',k(),'bid',900);assert.equal(s.hi,'p2');fire();
 assert.equal(s.p,'own');assert.equal(M('p2'),1389);assert(JSON.stringify(e.view('p2')).includes(s.story)&&!JSON.stringify(e.view('p1')).includes(s.story));e.act('p1',k(),'take');assert.equal(s.p,'own');e.act('p2',k(),'say','فيه ذهب والله');assert.equal(s.sl,'p2');assert(JSON.stringify(e.view('p1')).includes('فيه ذهب والله'),'own words');e.act('p2',k(),'bid',50);assert.equal(s.hi,null);e.act('p4',k(),'bid',500);assert.equal(s.pr,500);fire();assert.equal(s.p,'res');assert.equal(M('p2'),1889);assert.equal(M('p4'),1500+s.val);all(e,'!ready');assert.equal(M('p2'),2089,'allowance');
 // الظرف السري: محد يشوف أرقام غيره، والأعلى ياخذه، وعند التعادل الأسرع
 {const s=e.R.st;assert.equal(s.m,'e');all(e,'ok');assert.equal(s.p,'env');e.act('p1',k(),'env',733);e.act('p1',k(),'env',1500);for(const i of['p2','p3','p4'])assert(!JSON.stringify(e.view(i)).includes('733')&&!JSON.stringify(e.view(i)).includes('٧٣٣'),'sealed');assert(JSON.stringify(e.view('p1')).includes('٧٣٣'));e.act('p2',k(),'env',99999);assert(!('p2'in s.en));e.act('p3',k(),'env',733);e.act('p2',k(),'no');const m=M('p1');e.act('p4',k(),'env',20);assert.equal(s.p,'open');assert.equal(s.hi,'p1');assert.equal(JSON.stringify(s.eo),'["p1","p3","p4","p2"]');fire();assert.equal(s.p,'own');assert.equal(M('p1'),m-733);e.act('p1',k(),'take');all(e,'!ready')}
 // السعر ينزل: يبدأ غالي وينزل، واللي يضغط أول يدفع سعر لحظته
 {const s=e.R.st;assert.equal(s.m,'d');all(e,'ok');assert.equal(s.p,'drop');assert(s.top>=s.est);s.end=now+s.T;const hi=ctx.X2(s.top,1),mid=ctx.X2(s.top,.5),lo=ctx.X2(s.top,0);assert(hi>mid&&mid>lo&&lo===20);const p=e.R.ps.find(p=>p.id==='p2');p.s=mid-1;e.act('p2',k(),'mine');assert.equal(s.p,'drop','cannot afford');now=s.end-s.T/2;p.s=mid;e.act('p2',k(),'mine');assert.equal(s.p,'own');assert.equal(s.paid,mid);assert.equal(p.s,0);e.act('p3',k(),'mine');assert.equal(s.own,'p2');e.act('p2',k(),'take');all(e,'!ready')}
 // طلوع صاحب أعلى ظرف: ينتقل للي بعده
 {const f=mk(['أ','ب','ج','د']);startG(f,'market');const s=f.R.st;s.m='e';all(f,'ok');[['p1',900],['p2',400],['p3',300],['p4',100]].forEach(([i,x])=>f.act(i,f.R.k,'env',x));assert.equal(s.hi,'p1');f.act('p1',f.R.k,'!out');assert.equal(s.hi,'p2');fire();assert.equal(s.own,'p2');assert.equal(s.paid,400)}
 {const e=mk(['أ','ب','ج']);let hi=0,lo=1e9;const set=new Set;for(let i=0;i<30;i++){const e=mk(['أ','ب','ج']);startG(e,'market');const v=e.R.st.val;hi=Math.max(hi,v);lo=Math.min(lo,v);set.add(v)}assert(set.size>10&&hi>900,'prices vary '+lo+'-'+hi)}
 q=[];all(e,'ok');let g=0;while(!e.R.fin&&g++<900)e.R.st?.p==='res'?all(e,'!ready'):q.length?fire():all(e,'ok');assert(e.R.fin);assert(e.R.dl,'deals');console.log('MARKET OK',JSON.stringify(e.R.fin.rows))}
// ٢٢. زي الناس: اللعبة تطابق بنفسها
{const m=vm.runInContext('match5',ctx),A=[['خيمة'],['موية','ماء'],['قهوة','دلة'],['حطب']];assert.deepEqual(['الخيمه','خييمة','مويه','الدله','رجل'].map(x=>m(A,x)),[0,0,1,2,-1]);
 const e=mk(['أ','ب','ج','د']);startG(e,'same');const s=e.R.st,k=()=>e.R.k;const q=(l,x)=>['p1','p2','p3','p4'].forEach((p,i)=>e.act(p,k(),'say',l[i]));assert.equal(s.kd,'n');const a=s.A[0][0],b=s.A[1][0];e.act('p1',k(),'dbl');assert(!JSON.stringify(e.view('p2')).includes('معه الدبل'));e.act('p1',k(),'say',a);assert(!JSON.stringify(e.view('p2')).includes('جوابك: '+a));['p2','p3'].forEach(p=>e.act(p,k(),'say',a));e.act('p4',k(),'say',b);assert.deepEqual({...s.pts},{p1:4,p2:2,p3:2});fire();
 assert.equal(s.kd,'p');e.act('p1',k(),'dbl');assert(!s.dj.p1,'once');const w=s.tw.p1[0],o=['p2','p3','p4'].filter(i=>i!==w);e.act('p1',k(),'say','سسسس');e.act(w,k(),'say','سسسس');e.act(o[0],k(),'say','ككككك');e.act(o[1],k(),'say','ممممم');assert.equal(s.pts.p1,4);assert(!s.pts[o[0]]);
 let g=0;while(!e.R.fin&&g++<900)fire();assert(e.R.fin);const f=mk(['أ','ب','ج']);startG(f,'same');assert.equal(f.R.st.kd,'n');fire();fire();assert.equal(Object.keys(f.R.st.tw).length,3,'odd twins');console.log('SAME OK')}
// ٢٣. الشاهد
// كل مكان: كل تغيير له مكان ينضغط، ويغيّر الرسمة فعلًا، وكل سؤال له أربع خيارات مختلفة، والأفضل إن ما يتكرر مكان في اللعبة
{const W=ctx.W5;assert(W.list.length>=20);assert.equal(new Set(W.list.map(c=>c.n)).size,W.list.length);
 for(const C of W.list)for(let t=0;t<12;t++){const s=C.make(),d=C.draw(s);assert(!/NaN|undefined/.test(d),C.n);for(let i=0;i<5;i++)assert(d.includes(`data-k="p${i}"`),C.n+' p'+i);
  for(const[q,...o]of[...C.qs(s),...W.pq(s.P)]){assert.equal(o.length,4,C.n+q);assert.equal(new Set(o.map(String)).size,4,C.n+' '+q+' '+o)}
  for(const k in C.ch){assert(d.includes(`data-k="${k}"`),C.n+' '+k);const z=JSON.parse(JSON.stringify(s));assert(C.ch[k](z),C.n+k);assert.notEqual(C.draw(z),d,C.n+' '+k+' no change')}}
 console.log('PLACES OK',W.list.length)}
{const e=mk(['أ','ب','ج']);startG(e,'scene');const s=e.R.st,k=()=>e.R.k,sees=i=>e.view(i).b.some(b=>b[0]==='scene');assert.equal(e.R.rt,10);assert(!sees('p1'));all(e,'ok');assert(sees('p1'));fire();for(let i=0;i<3;i++){assert.equal(s.p,'q');assert(!sees('p1'),'photo gone');const r=s.Q[i].o.indexOf(s.Q[i].ok);e.act('p1',k(),'sure');e.act('p1',k(),'ans',r);e.act('p2',k(),'sure');e.act('p2',k(),'ans',(r+1)%4);assert(!JSON.stringify(e.view('p3')).includes('"ok"'));e.act('p3',k(),'ans',r);assert(s.pts.p1>=200&&s.pts.p2===-100&&s.pts.p3>=100,JSON.stringify(s.pts));fire()}
 assert.equal(s.p,'sus');assert(!JSON.stringify(e.view('p1')).includes('"z"'));e.act('p1',k(),'sus',s.tk);e.act('p2',k(),'sus',(s.tk+1)%6);fire();assert.equal(s.p,'sr');assert.equal(s.pts.p1,300);fire();assert.equal(s.p,'ch');e.act('p1',k(),'ch',s.key);e.act('p2',k(),'ch','p0');e.act('p3',k(),'ch',s.key);assert.equal(s.p,'res');
 let g=0;while(!e.R.fin&&g++<900)e.R.st?.p==='res'?all(e,'!ready'):fire();assert(e.R.fin);console.log('SCENE OK')}
// ٢٥. البنك المسروق. أول سرقة خمس أبواب مثل غيرها، بس بدون قدرات ولا طمّاع
const skipR=e=>{let g=0;while(e.R.rn===1&&g++<200)e.R.st?.p==='res'?all(e,'!ready'):fire()};
{const e=mk(['أ','ب','ج','د','ه']);startG(e,'bank');const s=e.R.st,k=()=>e.R.k,B=(p,n)=>e.view(p).b.find(b=>b[0]===n);assert.equal(s.p,'role');
 assert(!B('p1','idcard')[2]);all(e,'ok');assert.equal(s.ds.length,5);fire();for(const p of s.ps){assert(!B(p,'power'),'no powers');e.act(p,k(),'pow');e.act(p,k(),'swap','p1')}assert(!s.sw&&!Object.keys(s.u).length);s.rl.p1='key';for(const p of s.ps)e.act(p,k(),'try',p==='p1'?null:s.L[p].a);
 const by=s.L.p1.by,n=i=>e.R.ps.find(p=>p.id===i).n;assert.equal(s.p,'chk');assert.equal(s.al,1);
 assert(B('p1','mine6')[3].includes(n(by[1])+' أو '+n(by[2])));assert.equal(B('p2','mine6')[1],1);assert(B('p2','mine6')[3].includes('غيرك'));fire();assert.equal(s.p,'meet');fire();fire();fire();fire();assert.equal(s.p,'chk');assert(B('p1','mine6')[2].includes('الوقت'));{let g=0;while(s.p!=='res'&&g++<60)fire()}assert.equal(s.p,'res');
 all(e,'!ready');assert.equal(e.R.st.p,'role','second heist');console.log('FIRST HEIST OK')}
{const X=vm.runInContext('({LOCK6,KIND6,path6})',ctx);
 const sol=(k,l,c)=>k==='wire'?c[0].filter(x=>c[1].includes(x))[0]:k==='cam'?c.flat():k==='badge'?l.q.findIndex(f=>f.slice(0,2).join()===c[0].slice(1).join()&&f.slice(2).join()===c[1].slice(1).join()):k==='run'?X.path6([...c[0][1],...c[1][1]]):c.flat().sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 for(const k in X.LOCK6)for(let i=0;i<150;i++){const L=X.LOCK6[k],l=L.make(i%3);assert(L.ok(l,sol(k,l,l.c)),'solvable '+k);for(const z of[0,1])assert.notDeepEqual(JSON.stringify(L.fake(l,z)),JSON.stringify(l.c[z]))}
 const e=mk(['أ','ب','ج','د','ه']);startG(e,'bank');skipR(e);const base={...sc(e)},s=e.R.st,k=()=>e.R.k;assert.equal(e.R.rt,3);assert.equal(s.cops.length,1);const cop=s.cops[0],cr=s.ps.filter(i=>i!==cop),blk=(i,n)=>e.view(i).b.find(b=>b[0]===n);
 assert(blk(cop,'idcard')[5]===1&&cr.every(i=>blk(i,'idcard')[5]===0));e.join('tktv','',true);assert(!JSON.stringify(e.view('p6')).includes('idcard'));all(e,'ok');assert.equal(s.p,'door');fire();
 const ans=p=>s.ds[s.dr]==='run'?X.path6(s.L[p].a):s.L[p].a,good=(skip)=>{for(const p in s.L)if(p!==skip&&s.p==='play')e.act(p,k(),'try',ans(p));if(s.p==='play'&&skip){const l=s.L[skip];for(let t=0;t<2&&s.p==='play';t++)e.act(skip,k(),'try',null)}};
 // القفل ما يطلع حله لصاحبه، والمعلومتين عند غيره، والتلفزيون ما يشوف شي
 s.gr=s.gt=''; // بدون طمّاع هنا، لأن مكافأته تخلي نقاط الفريق مختلفة (له اختبار لحاله)
 s.rl[cr[0]]='bag';s.rl[cr[1]]='key';s.rl[cop]='hack';s.rl[cr[2]]='eye';s.rl[cr[3]]='drive';for(const p of s.ps){const l=s.L[p];assert.equal(new Set(l.by).size,3);assert(!blk(p,'asks6')[1].some(x=>x[1]),'clues hidden');const t=blk(p,'tells')[2];assert.equal(t.length,2)}
 for(const n of['lock','tells','asks6','power'])assert(!blk('p6',n),'tv '+n);assert(!blk(cr[0],'power')[6]&&blk(cop,'power')[6],'trick is secret');
 e.act(cr[2],k(),'pow',cr[0]);assert(blk(cr[2],'peek6'));e.act(cr[0],k(),'pow');assert.equal(s.b2,1);const t0=s.end;e.act(cr[3],k(),'pow');assert(s.end>t0);e.act(cr[3],k(),'pow');assert.equal(s.end,t0+15000,'once');
 e.act(cr[0],k(),'swap',cr[1]);assert(!s.sw,'only the cop');e.act(cop,k(),'swap',cr[1]);assert.deepEqual([...s.sw],[cop,cr[1]]);
 e.act(cr[1],k(),'try',null);assert.equal(s.L[cr[1]].st,0,'light hand');assert(!JSON.stringify(e.view(cr[0])).includes('غلط!'));
 good();assert.equal(s.p,'chk');assert.equal(s.al,0);assert.equal(s.cash,150);fire();assert.equal(s.p,'door','no meeting without a mistake');fire();
 // الورقة المبدلة: واحد من أوراق cr[1] صار غلط
 let bad=0;for(const p in s.L){const l=s.L[p];l.by.slice(1).forEach((x,i)=>{if(JSON.stringify(l.h[i])!==JSON.stringify(l.c[i])){bad++;assert.equal(x,cr[1])}})}assert.equal(bad,1);
 const by=[...s.L[cr[0]].by];good(cr[0]);assert.equal(s.al,1);assert.deepEqual([...s.log[0][1]],by);fire();assert.equal(s.p,'meet');assert(!JSON.stringify(e.view(cr[0]).b.find(b=>b[0]==='power')).includes(',[0,'),'no trick shown');
 e.act(cr[0],k(),'acc',cr[0]);assert(!(cr[0]in s.v),'not self');for(const p of s.ps)e.act(p,k(),'acc',p===cr[1]?'skip':cr[1]);assert.equal(s.p,'vd');assert.equal(s.kn[cr[1]],'ok');assert.equal(s.al,2);fire();fire();
 good(cr[0]);fire();assert(!blk(cr[0],'evid')[2].some(x=>x[3]===cr[1]),'cleared player is safe');for(const p of s.ps)e.act(p,k(),'acc',p===cop?'skip':cop);assert.equal(s.kn[cop],'cop');fire();fire();
 assert(!s.L[cop]&&!Object.values(s.L).some(l=>l.by.includes(cop)),'caught cop has no paper');e.act(cop,k(),'fog',cr[0]);assert(blk(cr[0],'fog6'));e.act(cop,k(),'fog',cr[1]);assert.equal(s.fog[cop],cr[0]);good();fire();assert.equal(s.p,'door','no more meetings');fire();
 // اللي ينقطع: ورقته تطلع لصاحب القفل، وقفله ما ينحسب
 const x=cr[0],o=Object.keys(s.L).find(p=>s.L[p].by.slice(1).includes(x));e.online(x,false);assert(blk(o,'asks6')[1].some(a=>a[1]));good(x);if(s.p==='play'){for(const p in s.L)if(!s.L[p].st)e.act(p,k(),'try',ans(p))}e.online(x,true);fire();
 const S=Object.fromEntries(Object.entries(sc(e)).map(([i,x])=>[i,x-(base[i]||0)]));assert.equal(s.p,'res');assert(S[cr[0]]>=80&&S[cr[0]]===S[cr[2]]+0,'team shares');assert.equal(S[cop],0,'caught and lost');
 all(e,'!ready');const s2=e.R.st;assert(!s2.cops.includes(cop),'new cop');fire();let g=0;while(!e.R.fin&&g++<200)e.R.st?.p==='res'?all(e,'!ready'):fire();assert(e.R.fin);
 const f=mk(['أ','ب','ج','د','ه']);startG(f,'bank');fire();fire();const c2=f.R.st.cops[0],r=f.R.st;f.drop(c2);assert.equal(r.p,'res','cop leaves');console.log('BANK OK',JSON.stringify(e.R.fin.rows))}
{const F=n=>{const e=mk(Array.from({length:n},(_,i)=>'ل'+i));startG(e,'bank');skipR(e);return e};assert(!F(4).R.st.gr,'greedy needs five');let won=0,no=0;
 for(let t=0;t<60&&!(won&&no);t++){const e=F(t%2?6:9),s=e.R.st,g=s.gr,tg=s.gt,k=()=>e.R.k,B=(p,n)=>e.view(p).b.find(b=>b[0]===n);assert(g&&tg&&g!==tg&&!s.cops.includes(g)&&!s.cops.includes(tg));for(const p of s.ps)assert.equal(!!B(p,'idcard')[7],p===g);const base={...sc(e)},brk=!won;all(e,'ok');let held=0,z=0;
  while(s.p!=='res'&&z++<60){if(s.p==='play'){assert(B(g,'power')[7]&&s.ps.every(p=>p===g||!B(p,'power')?.[7]),'secret goal');const m=s.L[tg]?.by.includes(g);held||=m;for(const p in s.L)if(s.p==='play'){const bad=brk&&p===tg&&m&&!s.gd;for(let i=0;i<2&&s.p==='play'&&!s.L[p].st;i++)e.act(p,k(),'try',bad?null:s.ds[s.dr]==='run'?vm.runInContext('path6',ctx)(s.L[p].a):s.L[p].a)}}else fire()}
  assert(held,'greedy always gets the paper');assert.equal(s.res[0][1],'هربتوا!');const S=sc(e),d=p=>S[p]-base[p],mate=s.ps.find(p=>p!==g&&!s.cops.includes(p));assert.equal(!!s.gd,brk);assert.equal(d(g)-d(mate),s.gd?150:0);brk?won=1:no=1}assert(won&&no);console.log('GREEDY OK')}
// ٢٦. المزور
{const X=vm.runInContext('({pack6,unpack6})',ctx),ln=(n,o=0)=>[{c:'#cc2d1c',w:.012,p:Array.from({length:n},(_,i)=>(Math.sin(i/9+o)+1)/2)}];const u=X.unpack6(X.pack6(ln(60)))[0];assert(Math.abs(u.p[7]-ln(60)[0].p[7])<.001&&u.c==='#cc2d1c'&&Math.abs(u.w-.012)<.0002);assert(X.pack6(ln(3900)).length<3200);
 const e=mk(['أ','ب','ج','د']);startG(e,'forge');const s=e.R.st,k=()=>e.R.k;assert.equal(e.R.rt,12);assert.equal(new Set(Object.values(s.w)).size,4);s.ps.forEach((p,i)=>e.act(p,k(),'sub',ln(60,i)));assert.equal(s.p,'look');const a=s.o.by,o=s.ps.filter(i=>i!==a);fire();assert(!JSON.stringify(e.view(o[0])).includes(s.o.d),'hidden while copying');s.ps.forEach((p,i)=>e.act(p,k(),'sub',ln(60,i+5)));assert.equal(s.p,'vote');assert.equal(s.g6.length,4);
 assert(e.view(o[0]).b.find(b=>b[0]==='gal')[1].every(x=>['','نسختك'].includes(x[1])&&!x[2]&&!x[3].length),'names hidden');const I=(p,r)=>s.g6.findIndex(x=>x[0]===p&&x[2]===r);e.act(a,k(),'gal',0);assert(!(a in s.v));e.act(o[0],k(),'gal',I(o[0],0));assert(!(o[0]in s.v),'not own');assert(!s.g6.some(x=>x[1]===s.o.d)&&!JSON.stringify(e.view(o[0])).includes(s.o.d),'original never comes back');e.act(o[0],k(),'gal',I(a,1));e.act(o[1],k(),'gal',I(o[0],0));e.act(o[2],k(),'gal',I(a,1));assert.equal(s.p,'res');assert.deepEqual([a,...o].map(p=>sc(e)[p]),[2,2,0,1]);assert(e.view(o[0]).b.find(b=>b[0]==='frame')[1]===s.o.d,'shown at the end');
 {const f=mk(['أ','ب','ج','د']);startG(f,'forge');const z=()=>f.R.st,dr=(q)=>z().ps.forEach((p,i)=>p!==q&&f.act(p,f.R.k,'sub',ln(60,i)));dr();fire();dr();const t=z(),b=t.o.by,q=t.ps.filter(i=>i!==b),J=p=>t.g6.findIndex(x=>x[0]===p);f.act(q[0],f.R.k,'gal',J(q[1]));f.act(q[1],f.R.k,'gal',J(q[0]));f.act(q[2],f.R.k,'gal',J(q[0]));assert.deepEqual([b,...q].map(p=>sc(f)[p]),[-1,2,1,0],'nobody found it');
  all(f,'!ready');fire();const t2=z(),b2=t2.o.by,w=sc(f)[b2];dr(b2);fire();assert.equal(t2.p,'res');assert.equal(sc(f)[b2],w-1,'no second drawing')}
 const by=[a];let g=0;while(!e.R.fin&&g++<300){const s=e.R.st;if(s.p==='org'||s.p==='copy')s.ps.forEach((p,i)=>e.act(p,k(),'sub',ln(60,i)));else if(s.p==='res'){by.push(s.o.by);all(e,'!ready')}else fire()}assert(e.R.fin);for(const p of['p1','p2','p3','p4'])assert.equal(by.slice(1).filter(x=>x===p).length,3,'fair');const f=mk(['أ','ب','ج']);startG(f,'forge');g=0;while(!f.R.fin&&g++<300)f.R.st?.p==='res'?all(f,'!ready'):fire();assert(f.R.fin,'idle ends');console.log('FORGE OK')}
// ٢٤. حجم نسخة النائب معقول
{for(const g of['war','spy','market','same','scene','bank','forge']){const e=mk([...'ابتثجحخدذرزسشصضطظعغف']);startG(e,g);let m=0;for(let i=0;i<40;i++){if(g==='forge'&&['org','copy'].includes(e.R.st?.p))for(const p of e.R.st.ps)e.act(p,e.R.k,'sub',Array.from({length:30},(_,j)=>({c:'#cc2d1c',w:.012,p:Array.from({length:120},(_,x)=>(Math.sin(x/9+j)+1)/2)})));m=Math.max(m,JSON.stringify({...e.R,st:e.R.st}).length,...Object.values(e.V).map(v=>JSON.stringify(v).length));fire()}console.log('size',g,m);assert(m<60000)}}
// ٢٥. الغرفة العشوائية: تبدأ لحالها، وما فيها اختيار ولا رسايل ولا كلام مضاف، وتتقفل عند ٨
{const e=mk(['أ']);e.R.pub='same';const k=()=>e.R.k,L=()=>e.view('p1').lob;assert.equal(L().need,3);e.join('t2','ب');assert.equal(e.R.te,0,'waits');e.join('t3','ج');assert(e.R.te>0,'countdown');
 for(const p of e.R.ps)e.act(p.id,k(),'!pick','bank');assert.equal(e.R.g,null);e.act('p1',k(),'!msg','هلا');assert.equal(e.R.msg,null);e.act('p1',k(),'!cus',{g:'same',t:'سؤال'});assert(!e.R.cus.same);
 e.drop('p3');assert.equal(e.R.te,0,'stops when short');e.join('t4','د');fire();assert.equal(e.R.g,'same');fire();assert(e.R.st);
 for(let i=5;i<14;i++)e.join('t'+i,'ل'+i);assert.equal(e.R.ps.length,8);for(let i=0;i<400&&(e.R.g||e.R.fin);i++)fire();assert.equal(e.R.g,null);assert(e.R.te>0,'plays again');assert.equal(e.view('p1').pub,'same');console.log('RANDOM ROOM OK')}
// ٢٦. القطع: ما تتكرر، والمختارة تثبت، وما تتغير لوحدة مأخوذة
{const e=mk([]);e.join('a','أ',false,7);e.join('b','ب',false,7);e.join('c','ج');const f=()=>e.R.ps.map(p=>p.f);assert.equal(f()[0],7);assert.equal(new Set(f()).size,3);e.act('p2',0,'!me',{f:7});assert.notEqual(f()[1],7);e.act('p2',0,'!me',{f:12,n:'نجد'});assert.equal(f()[1],12);assert.equal(e.R.ps[1].n,'نجد');e.act('p2',0,'!me',{f:99,n:'أ'});assert.equal(f()[1],12);assert.notEqual(e.R.ps[1].n,'أ');for(let i=0;i<20;i++)e.join('z'+i,'س'+i);assert.equal(new Set(f()).size,20);console.log('PIECES OK')}
// الأسئلة اللي طلعت ما تتكرر في غرفة جديدة على نفس الجوال
{q=[];const u={},go=()=>{q=[];const e=Engine({code:'1',used:u,send(){},save(){},kick(){}});['أ','ب','ج'].forEach(n=>e.join('tk'+n,n));startG(e,'koora');for(let i=0;i<900&&!e.R.fin;i++)e.R.st?.p==='res'?all(e,'!ready'):fire();assert(e.R.fin);return e.R.used};const a=JSON.parse(JSON.stringify(go())),k=Object.keys(a)[0],b=go()[k];assert(a[k].length>=25&&b.length===a[k].length*2&&new Set(b).size===b.length,'no repeats in a new room');console.log('MEMORY OK')}
Promise.all(KIDS).then(l=>{if(l.every(x=>!x))console.log('ALL OK')});
