'use strict';
{
const app=document.getElementById('app'),$=q=>document.querySelector(q);
// فيديو الشرح بدل القواعد المكتوبة. إذا ما اشتغل الفيديو نحمّله كامل (بعض الاستضافات ما تقطّعه للآيفون)، وإذا ما نفع ترجع القواعد مكتوبة. وملاحظات المصدر لازم تبقى ظاهرة
const FNOTE={war:'الألوان والحدود للعبة بس، ومالها علاقة بالواقع. رسم الخريطة: MapSVG (رخصة CC BY 4.0).',feud:'ترتيب الإجابات من توقعنا، مو من استبيان.'};
const rulesOf=id=>`<ol>${(RULE[id]||G.find(g=>g.id===id)?.r||[]).map(r=>`<li>${esc(r)}</li>`).join('')}</ol>`,film=id=>`<div class="film"><video src="vid/${id}.mp4" poster="vid/${id}.jpg" data-film="${id}" width="720" height="1040" controls playsinline preload="none" aria-label="فيديو يشرح اللعبة"></video>${FNOTE[id]?`<small>${FNOTE[id]}</small>`:''}</div>`;
document.addEventListener('error',e=>{const v=e.target,id=v.dataset?.film;if(!id)return;const text=()=>{if(v.isConnected)v.parentNode.outerHTML=rulesOf(id)};if(v.blob)return text();v.blob=1;fetch(`vid/${id}.mp4`).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{v.src=URL.createObjectURL(b);v.load();v.play().catch(()=>{})}).catch(text)},true);
document.addEventListener('play',e=>document.querySelectorAll('video').forEach(v=>v!==e.target&&v.pause()),true);
document.addEventListener('toggle',e=>{if(!e.target.open)e.target.querySelectorAll?.('video').forEach(v=>v.pause())},true);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mem={},store=(k,v)=>{if(DEMO){if(v===undefined)return mem[k]??null;mem[k]=v;return}try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const uid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
const pf=p=>p.f??parseInt(p.id.slice(1))-1; // قطعة اللاعب
const GN=h=>G.find(g=>g.h===h)?.id,face=(n,c)=>{const p=V?.ps?.find(x=>x.n===n);return p?avatar(pf(p),c):''};
let role=null,code='',me='',lobby=null,mine=null,E=null,V=null,clockEnd=0,hostTab='games',seqSeen=0,lastHeard=0,timers=[],mute=!!store('lammah-mute');
const peers={};
let epoch=0,bk=null; // رقم نسخة المشغّل: يزيد كل ما انتقلت الغرفة، والأقدم ينتجاهل. bk = نسخة الغرفة عند النائب
const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3200)};
const fresh=x=>x&&Date.now()-x.at<3*36e5;
const every=(ms,f)=>timers.push(setInterval(f,ms));
// ———— الصوت
let quiet=!!DEMO&&!!DEMO[2];if(DEMO)addEventListener('message',e=>{if(e.source===parent&&e.data?.demo==='active')quiet=!e.data.on;if(e.source===parent&&e.data?.demo==='wait')document.documentElement.classList.toggle('wt',e.data.on)});
let ac;const audio=()=>{try{ac??=new AudioContext();ac.resume()}catch{}};
const beep=(f,d,v=.2,type='square')=>{if(quiet||mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};
const blast=()=>{if(quiet)return;try{if(!store('lammah-novib'))navigator.vibrate?.(600)}catch{}if(mute||!ac)return;const l=ac.sampleRate*1.2,b=ac.createBuffer(1,l,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<l;i++)a[i]=(Math.random()*2-1)*(1-i/l)**3;const s=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=900;s.buffer=b;s.connect(f).connect(ac.destination);s.start();beep(60,.9,.5,'sine')};
addEventListener('pointerdown',audio);
let tickN=0;setInterval(()=>{if($('.bomb')&&++tickN)beep(tickN%2?900:700,.06)},420);
const cfg=()=>({mute,novib:store('lammah-novib'),nowake:store('lammah-nowake'),calm:store('lammah-calm')});document.documentElement.classList.toggle('calm',!!store('lammah-calm'));
let lock;const wake=()=>{if(!store('lammah-nowake'))navigator.wakeLock?.request('screen').then(l=>lock=l,()=>{})};
// ———— الرسم. كل خط: لون، عرض، ونقاط من ٠ إلى ١
let ink={k:-1,d:[]},base=[],one=null,pen=['#2a1210',.012],cur=null,sent=0;
const paint=(c,d)=>{if(!c)return;const x=c.getContext('2d'),W=c.width;x.fillStyle='#fff';x.fillRect(0,0,W,W);x.lineCap=x.lineJoin='round';for(const k of d){if(!k)continue;x.strokeStyle=k.c;x.lineWidth=k.w*W;x.beginPath();x.moveTo(k.p[0]*W,k.p[1]*W);if(k.p.length<3)x.lineTo(k.p[0]*W+.1,k.p[1]*W);for(let i=2;i<k.p.length;i+=2)x.lineTo(k.p[i]*W,k.p[i+1]*W);x.stroke()}};
const livePad=()=>$('.pad[data-k]:not([data-k="0"])');
// base = خطوط الجولات اللي قبل في «الرسام المندس»، وone = لون الرسام إذا له خط واحد بس
const repaint=()=>paint($(`.watch[data-k="${ink.k}"] canvas`),[...base,...ink.d]);
function onInk(m){ // رسايل الرسم المباشر من جوال الرسام
 if(m.op==='req'){if(livePad()&&+livePad().dataset.k===m.k)lobby.send({e:'ink',op:'all',k:m.k,d:ink.d});return}
 if(m.k!==ink.k||livePad())return;
 if(m.op==='all')ink.d=cleanInk(m.d);
 else if(m.op==='s'&&m.i>=0&&m.i<400){const c=cleanInk([m.s])[0];if(!c)return;if(m.i>ink.d.length)askInk();ink.d[m.i]=c}
 repaint()}
let asked=0;const askInk=()=>{if(Date.now()-asked<1200)return;asked=Date.now();lobby.send({e:'ink',op:'req',k:ink.k})};
const sendStroke=()=>{const k=+livePad()?.dataset.k;if(k&&cur)lobby.send({e:'ink',op:'s',k,i:ink.d.indexOf(cur),s:{c:cur.c,w:cur.w,p:cur.p}})};
const spot=e=>{const r=e.target.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(v=>+Math.min(1,Math.max(0,v)).toFixed(3))};
app.addEventListener('pointerdown',e=>{if(!e.target.matches('.pad canvas')||cur||(one&&ink.d.length))return;e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}cur={id:e.pointerId,c:one||pen[0],w:one?.014:pen[0]==='#ffffff'?.06:pen[1],p:spot(e)};ink.d.push(cur);sent=0;paint(e.target,[...base,...ink.d])});
app.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==cur.id||!e.target.matches('.pad canvas'))return;const p=spot(e),l=cur.p.length;if(l>3000||Math.hypot(p[0]-cur.p[l-2],p[1]-cur.p[l-1])<.005)return;const c=e.target,x=c.getContext('2d'),W=c.width;x.lineCap='round';x.strokeStyle=cur.c;x.lineWidth=cur.w*W;x.beginPath();x.moveTo(cur.p[l-2]*W,cur.p[l-1]*W);x.lineTo(p[0]*W,p[1]*W);x.stroke();cur.p.push(...p);if(Date.now()-sent>160){sent=Date.now();sendStroke()}});
// تنحفظ عند الرسام عشان ما تضيع لو حدّث الصفحة
const keepInk=()=>{if(livePad())store('lammah-ink',{c:code,k:ink.k,d:ink.d})};
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{if(cur){sendStroke();cur=null;keepInk();const o=$('.pad.one');if(o)o.querySelectorAll('.two2 button').forEach(b=>b.disabled=!ink.d.length)}});
// ———— رسم البلوكات. كل نص يمر على esc
const bars=(rows)=>{const m=Math.max(1,...rows.map(r=>r[1]));return`<ul class="score">${rows.map(([t,v,d])=>`<li><span>${face(t)}${esc(t)}</span><i class="t${TEAMS.findIndex(x=>t==='الفريق '+x)}" style="--w:${Math.max(0,v)/m*100}%"></i><b>${num(v)}${d?` (${d>0?'+':''}${num(d)})`:''}</b></li>`).join('')}</ul>`};
const B={
 p:t=>`<p>${esc(t)}</p>`,h:t=>`<h2>${esc(t)}</h2>`,big:t=>`${face(t,'xl pop')}<h2 class="big pop">${esc(t)}</h2>`,row:t=>`<div class="row"><h2>${esc(t)}</h2><div class="clk" role="timer"></div></div>`,secret:(t,imp)=>`<button class="flip ${imp?'imp':''}" data-flip aria-label="اقلب كرتك"><span class="fc bk">${ic('eye')}<b>اضغط واقلب كرتك</b></span><span class="fc ft" aria-hidden="true">${imp?art(V.t?.[0]===G.find(g=>g.id==='fake').h?'fake':'dakheel'):''}<b>${esc(t)}</b></span></button>`,clk:()=>'<div class="clk" role="timer"></div>',
 art:id=>`<div class="art">${art(id)}</div>`,bomb:()=>`<div class="bomb">${art('bomb')}</div>`,boom:()=>'<h2 class="big pop">بوووم!</h2>',
 leave:()=>`<button class="btn alt" data-do="leave">اطلع من الغرفة كلها</button>`,
 btn:(a,t,c)=>`<button class="btn ${c==='alt'?'alt':''}" data-a="${esc(a)}">${esc(t)}</button>`,
 two:(...l)=>`<div class="pick">${l.map(([a,t,v])=>`<button class="btn" data-a="${esc(a)}" data-v="${esc(JSON.stringify(v??null))}">${esc(t)}</button>`).join('')}</div>`,
 pick:(a,o,s)=>`<div class="pick">${o.map(([v,t])=>`<button class="btn" data-a="${esc(a)}" data-v="${esc(JSON.stringify(v))}" aria-pressed="${v===s}">${face(t)}${esc(t)}</button>`).join('')}</div>`,
 opts:o=>`<div class="opts2">${o.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`,ban:o=>`<div class="ban">${o.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`,tiles:o=>`<div class="tiles">${o.map(t=>`<b>${esc(t)}</b>`).join('')}</div>`,
 say:(t,k)=>`<form class="say" data-a="say"><input class="field" aria-label="${esc(t)}" placeholder="${esc(t)}" maxlength="40" autocomplete="off" autocorrect="off" enterkeyhint="send" ${k==='num'?'inputmode="decimal"':''}><button class="btn send" aria-label="أرسل">${ic('send')}</button></form>`,
 slots:l=>`<ol class="slots" style="--n:${Math.ceil(l.length/2)}">${l.map((x,i)=>`<li class="${x?(x[1]?'got':'miss'):''}"><b>${num(i+1)}</b><span>${x?esc(x[0]):''}${x&&x[1]?`<small>${esc(x[1])}</small>`:''}</span></li>`).join('')}</ol>`,
 lies:l=>`<ul class="lies">${l.map(([t,by,w,ok])=>`<li class="${ok?'ok':''}"><b>${esc(t)}</b><span>${face(by)}${ok?ic('ok'):''}${esc(by)}</span>${w?`<small>${ok?'اختاروها':'صدّقوها'}: ${esc(w)}</small>`:''}</li>`).join('')}</ul>`,
 xs:(n,m=3)=>`<div class="xs" role="img" aria-label="${num(n)} أخطاء من ${num(m)}">${Array.from({length:m},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<n?'on':''}"><path d="M5 5l14 14M19 5L5 19"/></svg>`).join('')}</div>`,
 sides:l=>`<div class="sides">${l.slice().sort((x,y)=>x[0]-y[0]).map(([t,n,ps,act,pts])=>`<div class="t${t} ${act?'act':''}"><p><b>${esc(n)}</b><b>${num(pts)}</b></p><p>${ps.map(([x,c])=>`<span class="${c?'cur':''}">${face(x)}${esc(x)}</span>`).join('')}</p></div>`).join('')}</div>`,
 how:(id,open)=>`<details class="how" ${open?'open':''}><summary>${ic('help')}كيف نلعبها؟</summary>${film(id)}</details>`,
 teams:(l,me,by,play)=>`<div class="teams">${l.map(([t,ps],i)=>`<button class="t${i}" data-a="!team" data-v="${i}" aria-pressed="${i===me}"><b>${esc(t)}</b><span class="mem">${ps.map(x=>`<i>${face(x)}${esc(x)}</i>`).join('')||'فاضي'}</span></button>`).join('')}</div>${play?`<p class="hintp">اضغط الفريق اللي تبيه.${by?` <button class="link" data-a="!mix">${ic('mix')}وزّعنا عشوائي</button>`:''}</p>`:''}`,
 sets:(l,by)=>`<div class="sets">${l.filter(o=>o[2].length>1).map(([k,t,o,c])=>`<div role="group" aria-label="${esc(t)}"><p>${esc(t)}</p><div class="opts">${by?o.map(([v,n,off])=>`<button data-a="!set" data-v="${esc(JSON.stringify([k,v]))}" aria-pressed="${v===c}" ${off?'disabled':''}>${esc(n)}</button>`).join(''):`<b>${esc(o.find(z=>z[0]===c)?.[1]??'')}</b>`}</div></div>`).join('')}</div>`,
 rules:l=>`<ol class="rules">${l.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`,
 fb:t=>`<p class="fb pop">${esc(t)}</p>`,feed:l=>`<div class="feed">${l.map(([a,t,ok])=>`<p class="${ok?'ok':''}"><span>${esc(a)}:</span> ${esc(t)}</p>`).join('')}</div>`,
 draft:t=>`<form class="say" data-a="sub" data-draft="1"><input class="field" aria-label="النص" placeholder="${esc(t)}" maxlength="60" autocomplete="off" enterkeyhint="send"><button class="btn">أرسل</button></form>`,
 pad:k=>`<div class="pad" data-k="${+k}"><canvas width="900" height="900" aria-label="لوحة الرسم"></canvas><div class="tools">${[['#2a1210','أسود'],['#cc2d1c','أحمر'],['#1763c6','أزرق'],['#2b8a3e','أخضر'],['#ffc42b','أصفر'],['#8a4b22','بني'],['#ffffff','ممحاة']].map(([c,t])=>`<button data-pen="${c}" aria-label="${t}" title="${t}" aria-pressed="${pen[0]===c}">${c==='#ffffff'?ic('rub'):`<i style="background:${c}"></i>`}</button>`).join('')}<button data-pen="w" aria-label="سماكة الخط" title="سماكة الخط">${ic(pen[1]>.02?'thick':'thin')}</button><button data-pen="u" aria-label="تراجع" title="تراجع">${ic('undo')}</button><button data-pen="x" aria-label="مسح الكل" title="مسح الكل">${ic('wipe')}</button></div>${+k?'':'<button class="btn" data-a="sub" data-ink="1">خلصت الرسمة</button>'}</div>`,
 one:(k,d,c)=>`<div class="pad one" data-k="${+k}"><canvas width="900" height="900" aria-label="ارسم خط واحد"></canvas><div class="two2"><button class="btn" data-a="sub" data-ink="1" disabled>اعتمد الخط</button><button class="btn alt" data-pen="x" disabled>امسح</button></div></div>`,
 pic:k=>`<div class="watch" data-k="${+k}"><canvas width="900" height="900" aria-label="الرسمة"></canvas></div>`,
 order:l=>`<ul class="order">${l.map(([n,c,on])=>`<li class="${on?'on':''}" style="--c:${/^#[0-9a-f]{6}$/.test(c)?c:'#000'}">${face(n)}<span>${esc(n)}</span></li>`).join('')}</ul>`,
 let:l=>`<div class="let"><b class="pop">${esc(l)}</b><p>كلمات تبدأ بحرف «${esc(l)}»</p><div class="clk" role="timer"></div></div>`,
 five:l=>`<form class="five" data-five>${l.map((t,i)=>`<label><span>${esc(t)}</span><input class="field" maxlength="24" autocomplete="off" autocorrect="off" enterkeyhint="${i<l.length-1?'next':'done'}"></label>`).join('')}<button class="btn">خلصت، وقف!</button></form>`,
 quote:(t,n)=>`<p class="qn">${esc(n)}</p><blockquote class="pop">${esc(t)}</blockquote>`,
 words:l=>`<div class="words">${l.map(([c,g])=>`<section><h3>${esc(c)}</h3><div>${g.map(([t,by,pt,no,id,me])=>`<${id?'button':'span'} class="w ${pt?'':'x'}" ${id?`data-a="no" data-v="${esc(JSON.stringify(id))}" aria-pressed="${me}"`:''}><b>${esc(t)}</b><i>${num(pt)}</i><small>${by.map(n=>face(n)).join('')}${by.length<3?esc(by.join('، ')):''}</small>${no?`<em>${num(no)} ${no>1&&no<11?'اعتراضات':'اعتراض'}</em>`:''}</${id?'button':'span'}>`).join('')||'<p>محد كتب شي</p>'}</div></section>`).join('')}</div>`,
 watch:k=>`<div class="watch" data-k="${+k}"><canvas width="900" height="900" aria-label="الرسمة"></canvas></div>`,still:()=>'<div class="watch"><canvas width="900" height="900" aria-label="الرسمة"></canvas></div>',
 peek:(t,c)=>`<div class="peek"><button data-peek="${esc(t)}">${ic('eye')}<span>اعرض كلمتي</span></button>${c?`<span class="cat">${esc(c)}</span>`:''}</div>`,
 ans:([q,l])=>`<section class="ans"><h3>${esc(q)}</h3><ul>${l.map(([n,t])=>`<li>${face(n)}<span><small>${esc(n)}</small><b>${esc(t)}</b></span></li>`).join('')}</ul></section>`,
 hints:l=>`<ul class="hints">${l.map(([n,h,cur])=>`<li class="${cur?'cur':''}"><b>${face(n)}${esc(n)}</b><span>${h.length?h.map(esc).join('، '):cur?'يكتب…':''}</span></li>`).join('')}</ul>`,
 len:t=>`<p class="fb">${esc(t)}</p>`,cup:()=>`<div class="cup">${art('cup')}</div>`,score:bars,code:c=>`<div class="tvin"><div class="qr">${qr()}</div><div class="code5">${esc(c)}</div></div>`,
 people:l=>`<ul class="people">${l.map(p=>`<li class="${p.on?'':'off'}">${face(p.n)}<span>${esc(p.n)}</span></li>`).join('')}</ul>`};
Object.assign(B,VIEW5({app,esc,face,ic,act:(a,v)=>act(a,v),beep:(...x)=>beep(...x),end:()=>clockEnd}));
const V6=VIEW6({app,esc,face,ic,act:(a,v)=>act(a,v),beep:(...x)=>beep(...x),end:()=>clockEnd,paint:(c,d)=>paint(c,d)});Object.assign(B,V6.B);MORPH5.push(...V6.morph);
let slotsSeen=[];
const party=()=>{const d=document.createElement('div');d.className='party';d.innerHTML=Array.from({length:44},(_,i)=>`<i style="--x:${rnd(100)};--d:${rnd(90)/100}s;--t:${2.2+rnd(18)/10}s;--r:${rnd(720)-360}deg;background:${AVC[i%8]}"></i>`).join('');document.body.append(d);setTimeout(()=>d.remove(),5200)};
function mount(el,b){const[t,x]=b;V6.mount(el,b);if(t==='soom')el.firstChild.dispatchEvent(new Event('sync',{bubbles:true}));
 if(t==='still')paint(el.querySelector('canvas'),cleanInk(x));
 if(t==='pad'||t==='one'){base=t==='one'?cleanInk(b[2]):[];one=t==='one'?b[3]:null;if(ink.k!==+x||!+x){const o=+x&&store('lammah-ink');ink={k:+x,d:o&&o.c===code&&o.k===+x?cleanInk(o.d):[]};if(ink.d.length)lobby.send({e:'ink',op:'all',k:+x,d:ink.d})}cur=null;paint(el.querySelector('canvas'),[...base,...ink.d]);if(+x)lobby.send({e:'ink',op:'req',k:+x})}
 if(t==='watch'||t==='pic'){base=t==='pic'?cleanInk(b[2]):[];one=null;if(t==='pic'&&!+x){paint(el.querySelector('canvas'),base);return}if(ink.k!==+x)ink={k:+x,d:[]};if(!ink.d.length)askInk();repaint()}
 if(t==='scene'&&el.firstChild.dataset.hit)el.querySelectorAll(`[data-k="${el.firstChild.dataset.hit}"]`).forEach(x=>x.classList.add('hit'));if(t==='wb'&&b[4]>=0)beep(b[1][b[4]][1]===3?110:560,.3,.2,'triangle');if(t==='scene'&&b[4]&&b[3]===2)el.querySelectorAll(`[data-k="${CSS.escape(b[4])}"]`).forEach(x=>x.classList.add('me'));
 if(t==='boom')blast();if(t==='xs'&&x)beep(150,.5,.25);if(t==='score')beep(880,.25,.15,'triangle');if(t==='cup')party();
 if(t==='slots'){el.querySelectorAll('li').forEach((l,i)=>{if(x[i]&&!slotsSeen[i])l.classList.add('new')});slotsSeen=x.map(Boolean)}if(t==='fb')beep(260,.15,.1)}
// شاشة العرض: محد ينزل فيها، فالمحتوى يكبر لين يعبيها ويصغر لين تكفيه. وفي نفس المرحلة يصغر بس، عشان ما يتنطط
let fitK=null,fitZ=1;function fit(all){const st=$('#stage');if(role!=='screen'||!st)return;const over=z=>{st.style.zoom=z;return st.scrollHeight>st.clientHeight+1||st.scrollWidth>st.clientWidth+1};
 const max=all||fitK!==V.k?Math.max(1,Math.min(innerHeight/620,innerWidth/1000)):fitZ;fitK=V.k;fitZ=max;if(!over(max))return;let a=.3,b=max;for(let i=0;i<8;i++){const m=(a+b)/2;over(m)?b=m:a=m}fitZ=a;st.style.zoom=a}
addEventListener('resize',()=>V&&fit(1));document.fonts?.ready.then(()=>V&&fit(1));
const LIVE=['lock','cluein','line','scene','stack','one','five','say','draft','pad','pick','btn','two']; // تتجدد مع كل مرحلة، وتبقى مكانها لو تغير غيرها
function stage(v){let st=$('#stage');if(!st){app.innerHTML=bar()+'<div class="card" id="card"><span class="fuse"></span><div class="stage" id="stage"></div></div>';st=$('#stage');slotsSeen=[]}
 const cd=$('#card');if(cd.dataset.k!==String(v.k)){if(cd.dataset.k&&!cur){cd.classList.remove('deal');void cd.offsetWidth;cd.classList.add('deal')}if(cd.dataset.k&&!cur&&scrollY)scrollTo(0,0);cd.dataset.k=v.k}
 app.className=v.c+(role==='screen'?' screen':'');document.body.style.background=getComputedStyle(app).backgroundColor;document.querySelector('meta[name=theme-color]').content=getComputedStyle(app).getPropertyValue('--b');
 const keep=v.b.map(b=>MORPH5.includes(b[0])?b[0]+'#'+v.k:JSON.stringify(b)+(LIVE.includes(b[0])&&!(b[0]==='pad'&&+b[1])?'#'+v.k:''));
 for(const c of[...st.children])if(!keep.includes(c._k))c.remove();
 v.b.forEach((b,i)=>{const o=st.children[i];if(o?._k===keep[i]){if(MORPH5.includes(b[0])){const j=JSON.stringify(b);if(o._j!==j){o._j=j;const n=document.createElement('div');n.innerHTML=B[b[0]](...b.slice(1));if(b[0]==='price'){n.firstChild.classList.add('jump');o.replaceChildren(n.firstChild);beep(660,.06,.1)}else morph5(o.firstChild,n.firstChild)}}return}const el=document.createElement('div');el.className='blk';el._k=keep[i];el._j=JSON.stringify(b);if(b[0]==='draft')el._sug=b[1];el.innerHTML=B[b[0]]?B[b[0]](...b.slice(1)):'';st.insertBefore(el,st.children[i]||null);mount(el,b)});
 while(st.children.length>v.b.length)st.lastChild.remove();
 tick()}
const five=f=>[...f.querySelectorAll('input')].map(i=>i.value);
let lastSec=-1,clockAll=1;
const fuse=()=>{const f=$('.fuse');if(f)f.style.setProperty('--l',clockEnd?Math.max(0,Math.min(1,(clockEnd-Date.now())/(clockAll||1))).toFixed(3):0)};
function tick(){const e=document.querySelectorAll('.clk');if(!e.length)return;const l=clockEnd?Math.max(0,Math.ceil((clockEnd-Date.now())/1000)):0,t=!clockEnd?'':l>59?`${num(Math.floor(l/60))}:${num(l%60).padStart(2,'٠')}`:num(l);e.forEach(x=>{if(x.textContent!==t)x.textContent=t});
 if(l!==lastSec){lastSec=l;app.classList.toggle('hot',!!l&&l<=5);if(l&&l<=5)beep(700,.07,.12);if(!l&&clockEnd){beep(330,.5);if(role!=='screen'){const d=$('[data-draft]'),p=$('.pad[data-k="0"],.pad.one'),f=$('[data-five]');if(f&&!f.done){f.done=1;act('sub',five(f))}if(d&&!d.done){d.done=1;act('sub',d.querySelector('input').value)}if(p&&!p.done&&(ink.d.length||!one)){p.done=1;cur=null;act('sub',ink.d)}}}}}
setInterval(()=>{tick();fuse()},200);
function show(v,rem){const fresh=!V;V=v;const ce=v.end?Date.now()+rem:0;if(Math.abs(ce-clockEnd)>1500||!ce)clockAll=rem;clockEnd=ce;
 if(v.lob)lobbyView(v);else{if($('#lob'))app.innerHTML='';stage(v);fit()}
 foot(v);message(v.msg);tally(v);menuSide.refresh();
 if(fresh&&role==='play'){const c=store('lammah-cus')||{};for(const g in c)if(c[g])act('!cus',{g,t:c[g]})}
 if(DEMO)parent.postMessage({demo:'turn',me:v.me,f:v.ps.find(p=>p.id===v.me)?.f,n:v.ps.find(p=>p.id===v.me)?.n,team:v.team??-1,lob:!!v.lob,on:v.lob?v.lob.mine:v.b.some(b=>['btn','two','say','draft','pad','one','five','cluein'].includes(b[0])||(b[0]==='soom'&&!b[4]&&b[3]>=b[2])||(b[0]==='drop'&&b[3]>=0)||(['asks','chips','wb'].includes(b[0])&&b[b[0]==='wb'?2:1]&&b[3]==null)||(['line','scene'].includes(b[0])&&b[b[0]==='line'?2:3]===1)||(b[0]==='pick'&&b[3]==null)||b[0]==='lock'||(b[0]==='evid'&&b[3]&&b[4]==null)||(b[0]==='gal'&&b[2]&&b[3]==null)||(b[0]==='isl'&&b[1].can.length&&!b[1].mv))},'*')}
let myW=null,finK='';const tally=v=>{if(role!=='play')return;const w=v.ps.find(p=>p.id===v.me)?.w||0,st=store('lammah-stats')||{g:0,w:0};let ch=0;if(v.b?.[0]?.[0]==='cup'&&finK!==code+v.k){if(myW!==null){st.g++;ch=1}finK=code+v.k}if(myW!==null&&w>myW){st.w++;ch=1}myW=w;if(ch)store('lammah-stats',st)};
let seenMsg=0;function message(m){if(!m||m.i===seenMsg)return;seenMsg=m.i;$('#msg')?.remove();const d=document.createElement('div');d.id='msg';d.className='night'+(m.t.length>40?' long':'');d.innerHTML='<p></p><span></span><button class="btn">سكّر</button>';d.children[0].textContent=m.n+':';d.children[1].textContent=m.t;d.lastChild.onclick=()=>d.remove();setTimeout(()=>d.remove(),8000);document.body.append(d);beep(660,.3,.15,'triangle')}
// قطعة اللاعب فوق: في التجربة بس، تبدّل بين اللاعبين بدون ما تاخذ مكان من الشاشة
const swb=()=>DEMO&&role?`<button data-do="sw" class="swb" aria-label="بدّل بين اللاعبين">${avatar(myFace())}${ic('fwd')}</button>`:'';
const bar=()=>`<div class="bar"><b id="ttl">${logo()}<span>الغرفة <bdi>${esc(code)}</bdi></span></b>${swb()}<button data-do="menu" aria-label="القائمة">${ic('menu')}</button></div>`;
function foot(v){ // يطلع بس إذا فيه تصويت شغال
 const t=$('#ttl');if(t){const x=v.t?v.t.join('|'):'';if(x&&t._t!==x){t._t=x;t.innerHTML=`${GN(v.t[0])?art(GN(v.t[0])):''}<span>${esc(v.t[0])}</span>${v.t[1]?`<small>${esc(v.t[1])}</small>`:''}`}
 if(t&&!x&&t._t){t._t='';t.innerHTML=`${logo()}<span>الغرفة <bdi>${esc(code)}</bdi></span>`}}
 const l=[];if(v.sk?.[0])l.push([`${v.sk[3]}: نتخطى الجولة؟ (${num(v.sk[0])} من ${num(v.sk[1])})`,'!skip',null,v.sk[2]]);if(v.kk)l.push([`تصويت لإخراج ${v.kk[1]} (${num(v.kk[2])} من ${num(v.kk[3])})`,'!kick',v.kk[0],v.kk[4]]);
 let h=$('#hb');const j=JSON.stringify(l);if(!l.length){h?.remove();return}if(!h){h=document.createElement('div');h.id='hb';app.append(h)}if(h._t===j)return;h._t=j;
 h.innerHTML=l.map(([x,ac,val,me])=>`<div><span>${esc(x)}</span><button data-a="${ac}" data-v="${esc(JSON.stringify(val))}">${me?'تراجع':'موافق'}</button></div>`).join('')}
// ———— الأفعال
let actN=Date.now(); // يبدأ من الوقت عشان ما تتكرر الأرقام بعد تحديث الصفحة، وإلا ينبلع الضغط
const waiting={};
function act(a,v){if(!V)return;const m={e:'act',i:++actN,k:V.k,a,v};if(E){E.act(me,m.k,a,v);return}mine.send(m);waiting[m.i]={m,n:0}}
app.addEventListener('click',e=>{
 const q=e.target.closest('[data-pen]');if(q){const v=q.dataset.pen,k=+q.closest('.pad').dataset.k;if(v==='u')ink.d.pop();else if(v==='x')ink.d.length=0;else if(v==='w'){pen[1]=pen[1]>.02?.012:.035;q.innerHTML=ic(pen[1]>.02?'thick':'thin')}else{pen[0]=v;document.querySelectorAll('[data-pen^="#"]').forEach(b=>b.setAttribute('aria-pressed',b===q))}if(v==='u'||v==='x'){paint($('.pad canvas'),[...base,...ink.d]);if(one)document.querySelectorAll('.two2 button').forEach(b=>b.disabled=true);if(k)lobby.send({e:'ink',op:'all',k,d:ink.d});keepInk()}return}
 const d=e.target.closest('[data-do]');if(d){DO[d.dataset.do]?.(d.dataset.v,d);return}
 const t=e.target.closest('button[data-a],path[data-a]');if(!t||t.busy)return;t.busy=1;setTimeout(()=>t.busy=0,500);
 if(t.dataset.ink){t.closest('.pad').done=1;act('sub',ink.d);return}
 if(t.hasAttribute('aria-pressed'))(t.parentNode.classList.contains('pick')||t.parentNode.classList.contains('asks'))&&t.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));
 act(t.dataset.a,t.dataset.v?JSON.parse(t.dataset.v):undefined)});
app.addEventListener('click',e=>{const f=e.target.closest('[data-flip]');if(!f)return;const o=f.classList.toggle('on');f.querySelector('.ft').setAttribute('aria-hidden',!o);f.querySelector('.bk').setAttribute('aria-hidden',o);beep(o?520:340,.12,.12,'triangle')});
app.addEventListener('keydown',e=>{const f=e.target.closest?.('[data-five]');if(!f||e.key!=='Enter')return;const l=[...f.querySelectorAll('input')],i=l.indexOf(e.target);if(i>=0&&i<l.length-1){e.preventDefault();l[i+1].focus()}});
app.addEventListener('submit',e=>{const f=e.target;if(f.matches('[data-five]')){e.preventDefault();const v=five(f),i=v.findIndex(x=>!x.trim());if(i>=0){toast('عبّ الخانات كلها أول.');f.querySelectorAll('input')[i].focus();return}act('stop',v);return}if(!f.matches('.say'))return;e.preventDefault();const i=f.querySelector('input'),v=i.value.trim();if(f.dataset.draft){if(!f.done){f.done=1;act('sub',v)}return}if(!v)return;act('say',v);i.value='';i.focus()});
app.addEventListener('click',e=>{const b=e.target.closest('[data-peek]');if(!b)return;const s=b.querySelector('span'),hid=s.textContent!==b.dataset.peek;s.textContent=hid?b.dataset.peek:'اعرض كلمتي';clearTimeout(b._h);if(hid)b._h=setTimeout(()=>s.textContent='اعرض كلمتي',4000)});
// ———— كروت الألعاب: في قائمتين، «ألعاب الجمعات» و«كل واحد ببيته»
const pcard=(g,t)=>`${art(g.id)}<h2>${g.h}</h2><p>${t}</p>`;
let tab=store('lammah-tab')==='far'?'far':'near';
const TABN={near:'فيها كلام أو فرق أو أسئلة عن بعض، فالأحلى تكونون مع بعض أو في مكالمة.',far:'تنفع في الجمعة وأنتم مع بعض، وتنفع إذا كل واحد في بيته. كل شي فيها ينكتب أو ينرسم.'},TABH={near:'ألعاب الجمعات',far:'كل واحد ببيته',plan:'الاشتراك'};
const plus=()=>LOCAL; // المشتركين. ما فيه دفع ولا تسجيل للحين، فالغرف العشوائية مفتوحة في التجربة بس
const planBox=()=>`<div class="plus6" role="tabpanel">${ic('plan')}<h2 id="lst">اشتراك لمّة</h2><ul><li>${ic('ok')}غرف عشوائية: تلعب مع ناس ما تعرفهم، متى ما تبي.</li><li>${ic('ok')}${num(G.filter(g=>g.far).length)} ألعاب تنلعب من بيتك.</li></ul>${!role&&plus()?`<button class="btn" data-do="rand">${ic('world')}جرّب غرفة عشوائية</button>`:`<button class="btn" data-do="tab" data-v="far">شوف ألعابها</button>`}<p>${DEMO?'هذي تجربة، فالغرف العشوائية مفتوحة لك، واللي تلعب معهم كمبيوتر.':'الاشتراك ما بدأ للحين، والسعر ما تحدد. اللعب مع ربعك بالكود شغال بدونه.'}</p></div>`;
const shelf=(card,rnd)=>`<nav class="tabs" aria-label="قوائم الألعاب"><div role="tablist">${Object.entries(TABH).map(([k,h])=>`<button role="tab" data-do="tab" data-v="${k}" aria-selected="${k===tab}">${ic(k)}<span>${h}</span></button>`).join('')}</div></nav>${tab==='plan'?planBox():`<h2 class="tabh" id="lst">${tab==='far'?'كل واحد ببيته أو في الجمعة':TABH.near}</h2><p class="tabn">${TABN[tab]}</p>${rnd&&tab==='far'?`<button class="rand" data-do="rand">${ic(plus()?'world':'lock')}<span><b>غرفة عشوائية</b><small>${plus()?'ندخلك مع ناس يلعبون الحين.':'تلعب مع ناس ما تعرفهم. للمشتركين.'}</small></span>${ic('fwd','go')}</button>`:''}<div id="posters" role="tabpanel" class="${role&&!V?.lob?.mine?'dim':''}">${G.filter(g=>!!g.far===(tab==='far')).map(card).join('')}</div>`}`;
// ———— الدخول
let pubCh=null;
const reset=()=>{timers.forEach(clearInterval);timers=[];lobby?.close();mine?.close();Object.values(peers).forEach(p=>p.ch.close());for(const k in peers)delete peers[k];for(const k in waiting)delete waiting[k];E?.stop();lobby=mine=E=V=null;role=null;seqSeen=0;epoch=0;bk=null;pubCh?.close();pubCh=null;myW=null;clearTimeout(backup.t);backup.to=null;backup.t=0;clockEnd=0;join.ping=null;$('#msg')?.remove();lock?.release?.()};
function home(err){reset();if(DEMO&&!DEMO[2])parent.postMessage({demo:'home'},'*');ink={k:-1,d:[]};store('lammah-me',null);document.body.style.background='';const h=location.hash.slice(1).replace(/\D/g,'');
 app.className='milk';const top=()=>`<div class="bar"><b id="ttl" class="brand">لمّة</b><button data-do="menu" aria-label="القائمة">${ic('menu')}</button></div>`,games=()=>shelf(g=>`<button class="poster ${g.c}" data-do="game" data-v="${g.id}">${pcard(g,g.t)}</button>`,1);
 app.innerHTML=top()+`<section class="join"><div class="hero"><h1>لمّة</h1>${logo()}<p>ألعاب جمعات، وكل واحد يلعب من جواله.</p></div>
 <div class="card in"><form id="jf"><label for="nm">اسمك<input class="field" id="nm" maxlength="14" autocomplete="nickname" value="${esc(store('lammah-name')||'')}" placeholder="نورة"></label>
 <label for="cd">كود الغرفة</label><div class="say"><input class="field code" id="cd" inputmode="numeric" maxlength="5" autocomplete="off" value="${esc(h)}" placeholder="12345"><button class="btn ${h?'':'alt'}">ادخل</button></div>
 <p class="or">أو</p><button type="button" class="btn ${h?'alt':''}" data-do="open">افتح غرفة جديدة</button></form>
 <button class="link" data-do="tv">${ic('tv')}هذا الجهاز شاشة عرض بس</button></div></section>
 <div id="shelf">${games()}</div>
 <p class="tail">ما عندكم إلا جوال واحد؟ <a class="link" href="one.html">العبوا بالدور عليه</a></p>`;
 home.draw=()=>$('#shelf').innerHTML=games();
 if(err)toast(err);$('#jf').onsubmit=e=>{e.preventDefault();enter(false)}}
function enter(scr){if(DEMO){toast('في التجربة اضغط «افتح غرفة جديدة»، والبقية يدخلون لحالهم.');return}const nm=$('#nm').value.trim(),c=latin($('#cd').value).replace(/\D/g,'');if(!scr&&!nm){toast('اكتب اسمك أول.');$('#nm').focus();return}if(c.length!==5){toast('الكود خمسة أرقام. تلقاه عند أي واحد داخل الغرفة.');$('#cd').focus();return}if(nm)store('lammah-name',nm);
 const h=store('lammah-run');if(!scr&&fresh(h)&&h.R.code===c)return run(h.R,h.tk);
 const o=store('lammah-tk');join(c,o?.c===c&&!o.scr===!scr?o.tk:uid(),nm,scr)} // نفس الجوال ونفس الغرفة = نفس اللاعب
function join(c,tk,name,scr,fail){reset();code=c;role=scr?'screen':'play';location.hash=c;store('lammah-tk',{c,tk,scr:!!scr});const keep=()=>store('lammah-me',{code:c,tk,name,scr,at:Date.now()});keep();wake();
 app.className='milk';app.innerHTML=`<div class="card wait">${logo()}<h2>ندخلك الغرفة…</h2><button class="btn alt" data-do="leave">إلغاء</button></div>`;
 const t0=Date.now();let inn=false;
 const hello=()=>lobby.send({e:'join',tk,name,scr:!!scr,f:store('lammah-face')??undefined});
 mine=channel(`lammah:${c}:${tk}`,m=>{if(!m||m.ep<epoch)return;if(m.ep>epoch){epoch=m.ep;seqSeen=0}lastHeard=Date.now();$('#lost')?.remove();
  if(m.e==='v'&&m.s>=seqSeen){if(!inn){inn=true;app.innerHTML=''}seqSeen=m.s;show(m.v,m.r)}
  else if(m.e==='ack')delete waiting[m.i];
  else if(m.e==='bk'&&m.R?.ps&&!scr)bk={R:m.R,d:Date.now()-m.t,h:m.h};else if(m.e==='nobk')bk=null;
  else if(m.e==='run'&&m.R?.ps&&!scr)take(m.R,tk,Date.now()-m.t,m.h); // المشغّل طلع، وهذا الجوال يكمل بداله
  else if(m.e==='kick')home('الأغلبية صوّتوا لإخراجك من الغرفة.')},ok=>{if(ok)hello()});
 lobby=channel(`lammah:${c}`,m=>{if(m?.e==='ink')onInk(m);if(m?.e==='end')home('الغرفة تسكرت. تنورونا!');if(m?.e==='back'&&!(m.ep<epoch)){seqSeen=0;hello()}if(m?.e==='host'&&!(m.ep<epoch))lastHeard=Date.now();
  if(m?.e==='no'&&!inn&&m.h===tk.slice(0,8))fail?fail():home(m.w==='ban'?'الأغلبية أخرجوك من هالغرفة.':scr?'فيه أربع شاشات عرض، وهذا أقصى شي.':'الغرفة مليانة.')});
 watch(tk,()=>inn);
 every(2000,()=>{if(!inn){if(Date.now()-t0>(fail?6000:12000))fail?fail():home('ما لقينا غرفة بهالكود. تأكدوا من الرقم.');else hello()}});
 const ping=()=>inn&&mine.send({e:'ping',s:seqSeen,ep:epoch});every(8000,ping);every(6e5,keep);
 every(2500,()=>{for(const i in waiting){const w=waiting[i];if(++w.n>16)delete waiting[i];else mine.send(w.m)}if(inn&&Date.now()-lastHeard>26000){hello();if(!$('#lost')){const d=document.createElement('p');d.id='lost';d.style.cssText='padding:8px 20px;text-align:center;font-weight:600';d.textContent='انقطع الاتصال. نحاول نرجعه…';app.prepend(d)}}});
 join.ping=()=>{ping();if(inn)hello()}}
// ———— النائب: أول لاعب متصل عنده نسخة من الغرفة، وإذا اختفى المشغّل يكمل بداله
function watch(tk,inn){const ch=mine;let beat=Date.now(),woke=beat,busy=false;
 every(1500,()=>{const n=Date.now(),quiet=()=>Date.now()-Math.max(lastHeard,woke)>15000;if(n-beat>6000)woke=n;beat=n; // جوالنا كان نايم: نعطي المشغّل مهلة
  if(busy||!bk||!inn()||!quiet())return;busy=true;const ask=()=>mine===ch&&lobby.send({e:'who'});ask();
  // قبل ما نستلم نتأكد إن نتنا شغال: قناة جديدة ما تفتح إلا إذا رد السيرفر
  let t,t2=0;const end=()=>{clearTimeout(t);p.close();busy=false},p=channel(`lammah:${code}:${uid()}`,()=>{},ok=>{if(!ok||t2)return;t2=setTimeout(()=>{end();if(mine===ch&&bk&&quiet())take(bk.R,tk,bk.d+Date.now()-lastHeard,bk.h)},3000);setTimeout(ask,1200)});t=setTimeout(end,12000)})}
// d = فرق ساعة الجوالين والوقت اللي وقفت فيه الغرفة، عشان المؤقتات تكمل من مكانها
function take(R,tk,d,old){const w=Object.values(waiting).map(x=>x.m),s=R.st,up=(o,k)=>{if(o?.[k])o[k]+=d};up(R,'te');up(R.msg,'i');for(const k of['end','mark','boom'])up(s,k);for(const p of R.ps)up(p,'mt');
 R.ep=(R.ep||1)+100;run(R,tk,true);for(const m of w)E?.act(me,m.k,m.a,m.v);if(old&&old!==me)E?.online(old,false)}
const tell=(id,m)=>peers[id]?.ch.send({...m,ep:E.R.ep});
function backup(R){if(DEMO||!E)return;const p=R.ps.find(p=>p.id===backup.to&&p.on)||R.ps.find(p=>p.id!==me&&p.on&&!p.scr);
 if(p?.id!==backup.to){if(backup.to)tell(backup.to,{e:'nobk'});backup.to=p?.id;backup.k=-1}if(!p)return;
 const go=()=>{clearTimeout(backup.t);backup.t=0;if(!E||!backup.to)return;backup.k=E.R.k;tell(backup.to,{e:'bk',R:E.R,t:Date.now(),h:me})};
 if(R.k!==backup.k)go();else backup.t||=setTimeout(go,1000)}
// ———— المشغّل: جوال واحد يشغّل المحرك بالخلفية. صاحبه لاعب عادي بنفس الشاشة والأزرار
function run(saved,tk,sure,pub){
 const yields=m=>{if(m.ep>E.R.ep||(m.ep===E.R.ep&&m.me<me)){const n=E.R.ps.find(p=>p.id===me)?.n;store('lammah-run',null);join(code,tk,n||store('lammah-name'),false)}}; // الغرفة انتقلت لجوال ثاني وإحنا غايبين
 const go=c=>{reset();role='play';code=c;location.hash=c;wake();
  E=Engine({code:c,pub,slow:1,used:store('lammah-used')||{},save:R=>{store('lammah-run',{R,tk,at:Date.now()});store('lammah-used',R.used);backup(R)},kick:id=>{if(id===me)setTimeout(()=>handOver('الأغلبية صوّتوا لإخراجك من الغرفة.'));else{tell(id,{e:'kick'});unlink(id)}},
   send:(id,v,q)=>{const r=v.end?Math.max(0,v.end-Date.now()):0;if(id===me)queueMicrotask(()=>E&&show(v,r));else tell(id,{e:'v',v,s:q,r})}},saved);if(saved&&!sure)E.R.ep=(E.R.ep||1)+1;E.R.ep??=1;
  lobby=channel(`lammah:${c}`,m=>{if(!m||!E)return;if(m.e==='who')iam();else if(m.e==='host')yields(m);else if(m.e==='ink')onInk(m);else if(m.e==='join'&&/^[0-9a-f]{24}$/.test(m.tk)&&m.tk!==tk)seat(m)});
  if(saved){me=Object.keys(saved.tk).find(i=>saved.tk[i]===tk);for(const p of saved.ps)if(p.id!==me)link(p.id);E.resume();E.resend(me);lobby.send({e:'back',ep:E.R.ep})}
  else{if(DEMO)parent.postMessage({demo:'code',code:c},'*');me='p1';E.join(tk,store('lammah-name'),false,store('lammah-face')??undefined);countRoom()}
  if(E.R.pub&&!DEMO)openPub(tk);
  if(!DEMO){iam();every(15000,iam)}
  let chk=Date.now();if(!DEMO)every(5000,()=>{const n=Date.now(),slept=n-chk>9000;chk=n;if(slept)lobby.send({e:'who'}); // الجوال كان نايم أو بالخلفية: لا نحسب البقية طالعين
   for(const id in peers){if(slept)peers[id].seen=n;else if(n-peers[id].seen>26000)E.online(id,false)}})};
 if(saved&&sure)return go(saved.code);
 app.innerHTML=`<div class="card wait">${logo()}<h2>${saved?'نرجعك الغرفة…':'نجهز الغرفة…'}</h2></div>`;
 if(saved){let host=false,t=0;const c=saved.code,c0=channel(`lammah:${c}`,m=>{if(m?.e==='host')host=true},ok=>{if(!ok||t>1)return;t=2;c0.send({e:'who'});setTimeout(()=>c0.send({e:'who'}),700);setTimeout(fin,1800)}),fin=()=>{if(t===3)return;t=3;c0.close();if(host){store('lammah-run',null);join(c,tk,saved.ps.find(p=>saved.tk[p.id]===tk)?.n||store('lammah-name'),false)}else go(c)};setTimeout(fin,9000);return}
 let n=0;
 const find=()=>{const c=String(10000+rnd(90000));let busy=false,t2=0;const t=channel(`lammah:${c}`,m=>{if(m?.e==='host')busy=true},(ok,q)=>{if(ok&&!t2){t.send({e:'who'});t2=setTimeout(()=>{t.close();busy&&++n<5?find():setTimeout(()=>go(c),250)},1100)}else if(!ok&&q!=='CLOSED'&&!t2){t2=1;home('ما قدرنا نفتح الغرفة. تأكد من النت وجرب مرة ثانية.')}})};find()}
const iam=()=>E&&lobby.send({e:'host',ep:E.R.ep,me});
function link(id){if(peers[id])return peers[id];const p=peers[id]={seen:Date.now(),done:new Set()};p.ch=channel(`lammah:${code}:${E.R.tk[id]}`,m=>{if(!m||!E)return;p.seen=Date.now();E.online(id,true);
  if(m.e==='ping'){if(m.s<E.seq(id)||m.ep!==E.R.ep)E.resend(id);else tell(id,{e:'pong'})}
  else if(m.e==='act'){tell(id,{e:'ack',i:m.i});if(p.done.has(m.i))return;p.done.add(m.i);E.act(id,m.k,String(m.a),m.v)}
  else if(m.e==='bye'){unlink(id);E.drop(id)}});return p}
function unlink(id){const c=peers[id]?.ch;delete peers[id];setTimeout(()=>c?.close(),600)}
function seat(m){const id=Object.keys(E.R.tk).find(i=>E.R.tk[i]===m.tk);if(id){link(id).seen=Date.now();if(id===backup.to)backup.k=-1;E.online(id,true);E.resend(id);return}const p=E.join(m.tk,m.name,m.scr,m.f);if(p){link(p.id);E.resend(p.id);if(!m.scr)beep(660,.15,.12,'triangle')}else lobby.send({e:'no',h:m.tk.slice(0,8),w:E.R.ban.includes(m.tk)?'ban':'full'})}
// ———— الغرف العشوائية: قناة وحدة للكل. اللي يدور يسأل، وكل غرفة عشوائية فيها مكان ترد بكودها. بدون قاعدة بيانات
const PUB='lammah:rand',okRoom=(m,g)=>m?.e==='room'&&/^\d{5}$/.test(m.c)&&G.some(x=>x.id===m.g&&x.far)&&(!g||m.g===g)&&m.n>0&&m.n<8;
function openPub(tk){const n=()=>E.players().filter(p=>p.on).length;
 pubCh=channel(PUB,m=>{if(!E)return;if(m?.e==='seek'&&(!m.g||m.g===E.R.pub)&&E.players().length<8)pubCh.send({e:'room',c:code,g:E.R.pub,n:n()});
  // غرفتين ينتظر في كل وحدة شخص واحد: صاحب الكود الأكبر يروح للثاني
  else if(okRoom(m,E.R.pub)&&m.c!==code&&n()===1&&!E.R.g&&(m.n>1||m.c<code)){const g=E.R.pub;store('lammah-run',null);E.stop();join(m.c,tk,store('lammah-name'),false,()=>run(null,uid(),false,g))}});
 const seek=()=>{if(E&&n()===1&&!E.R.g)pubCh?.send({e:'seek',g:E.R.pub})};timers.push(setTimeout(seek,400+rnd(900)));every(5000+rnd(3000),seek)}
function random(g){if(!plus()){DO.tab('plan');return}if(role)return;const nm=$('#nm')?.value.trim()||store('lammah-name');if(!nm){toast('اكتب اسمك أول.');scrollTo(0,0);$('#nm')?.focus();return}
 store('lammah-name',nm);audio();reset();role='seek';const list=G.filter(x=>x.far),own=()=>run(null,uid(),false,g||list[rnd(list.length)].id),G0=G.find(x=>x.id===g);
 app.innerHTML=`<div class="card wait">${G0?art(g):logo()}<h2>${G0?`ندور ناس يلعبون ${G0.h}…`:'ندور لك غرفة…'}</h2><button class="btn alt" data-do="stop">إلغاء</button></div>`;scrollTo(0,0);
 if(DEMO){timers.push(setTimeout(()=>role==='seek'&&own(),1600));return}
 const found={},ch=pubCh=channel(PUB,m=>{if(okRoom(m,g))found[m.c]=m},ok=>{if(!ok||ch._t)return;ch._t=1;const ask=()=>role==='seek'&&pubCh===ch&&ch.send({e:'seek',g});setTimeout(ask);setTimeout(ask,900);setTimeout(()=>{if(role!=='seek'||pubCh!==ch)return;
  const l=Object.values(found).sort((a,b)=>b.n-a.n),next=()=>{const r=l.shift();r?join(r.c,uid(),nm,false,next):own()};next()},2300)});
 timers.push(setTimeout(()=>role==='seek'&&home('ما قدرنا نتصل. تأكد من النت وجرب مرة ثانية.'),9000))}
function handOver(why){ // طلع المشغّل: نسلّم الغرفة لأول لاعب متصل
 const R=E.R,next=R.ps.find(p=>p.id!==me&&p.on&&!p.scr);E.drop(me);E.stop();store('lammah-run',null);
 if(next)tell(next.id,{e:'run',R:E.R,t:Date.now()});else lobby.send({e:'end'});
 E=null;app.innerHTML='';setTimeout(()=>{history.replaceState(null,'',location.pathname+location.search);home(why)},500)}
const url=()=>location.origin+location.pathname+location.search+'#'+code;
function qr(){if(DEMO)return'';const q=qrcode(0,'M');q.addData(url());q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})}
function lobbyView(v){const l=v.lob,y=$('#lob')?scrollY:0;app.className='milk';document.body.style.background='';document.querySelector('meta[name=theme-color]').content='#4a0d25';
 const n=v.ps.filter(p=>p.on).length;
 const pg=v.pub&&G.find(g=>g.id===v.pub),own=l.mine&&n>1;
 app.innerHTML=bar().replace(/<b id.*?<\/b>/,'<b id="ttl" class="brand">لمّة</b>')+`<div id="lob"><div class="lobby">${pg?`<div class="pubw">${art(pg.id)}<h2>${pg.h}</h2><p>غرفة عشوائية. ${n<l.need?`ننتظر ${num(l.need-n)===num(1)?'لاعب واحد':num(l.need-n)+' لاعبين'} ونبدأ.`:'اكتمل العدد، ونبدأ بعد:'}</p>${v.end?'<span class="clk" role="timer"></span>':''}</div>`:`<div class="tick">${DEMO?'':`<div class="qr" role="img" aria-label="باركود الدخول">${qr()}</div>`}<div><p>كود الغرفة</p><div class="code5">${esc(code)}</div>${DEMO?'':`<button class="link" data-do="share">${ic('share')}أرسل رابط الدخول</button>`}</div></div>`}
 <div><div class="subh"><h2>اللاعبين <span>${num(n)}</span></h2></div><ul class="people">${v.ps.map(p=>`<li class="${p.on?'':'off'}">${face(p.n)}<span>${esc(p.n)}</span>${p.w?`<small class="w" aria-label="فاز ${num(p.w)}">${ic('crown')}${num(p.w)}</small>`:''}</li>`).join('')}</ul></div></div>
 ${pg?'':`<div class="pickhead ${own?'mine':''}"><h2>${n<2?'ننتظر البقية':l.mine?'دورك، اختار اللعبة':`${face(l.ch)}<span>اختيار اللعبة عند ${esc(l.ch)}</span>`}</h2>${v.end?'<span class="clk" role="timer"></span>':''}<p>${n<2?'أرسل لهم الكود، وإذا دخلوا تبدؤون.':l.mine?'اضغط اللعبة اللي تبيها.':'كل مرة واحد منكم يختار، بالدور.'}</p></div>
 ${shelf(g=>{const few=n<(MIN[g.id]||1);return`<button class="poster ${g.c}" data-a="!pick" data-v="${esc(JSON.stringify(g.id))}" ${few||!l.mine?'disabled':''}>${pcard(g,few&&n>1?`تحتاج ${num(MIN[g.id])} لاعبين.`:g.t)}</button>`})}`}</div>`;$('#posters')?.classList.toggle('dim',!own);scrollTo(0,y);tick()}
function ask(title,body,yes,f){const d=document.createElement('dialog');d.innerHTML=`<form method="dialog"><h2>${title}</h2>${body}<button class="btn" value="y">${yes}</button><button class="btn alt" value="n">إلغاء</button></form>`;d.onclose=()=>{if(d.returnValue==='y')f(d);d.remove()};document.body.append(d);d.showModal();return d}
const DO={
 open(){if(DEMO&&DEMO[2])return join(DEMO[2],uid(),DEMO[1],false);const nm=$('#nm').value.trim();if(!nm){toast('اكتب اسمك أول.');$('#nm').focus();return}store('lammah-name',nm);audio();run(null,uid())},tv(){enter(true)},
 menu(){menuSide.open()},sw(){parent.postMessage({demo:'sw'},'*')},out(){act('!out')},rand(){random(null)},stop(){home()},
 tab(k){tab=k;store('lammah-tab',k);if(role)V?.lob&&lobbyView(V);else home.draw();$(`.tabs [data-v=${k}]`)?.focus({preventScroll:true});$('#lst')?.scrollIntoView()},
 game(id){const g=G.find(x=>x.id===id),d=document.createElement('dialog');d.className='ginfo';d.setAttribute('aria-label',g.h);d.innerHTML=`${art(id)}<div><h2>${g.h}</h2>${film(id)}<button class="btn" data-g="open">افتح غرفة جديدة</button>${g.far?`<button class="btn alt" data-g="rand">${ic(plus()?'world':'lock')}العب مع ناس عشوائي</button>`:''}<button class="btn alt" data-g="x">رجوع</button></div>`;
  d.onclick=e=>{const k=e.target===d?'x':e.target.closest('[data-g]')?.dataset.g;if(!k)return;d.close();if(k==='open'){if(!$('#nm').value.trim())scrollTo(0,0);DO.open()}else if(k==='rand')random(id)};d.onclose=()=>d.remove();document.body.append(d);d.showModal();d.scrollTop=0},
 leave(){ask('تطلع من الغرفة؟','<p>البقية يكملون بدونك.</p>','اطلع',()=>{if(E)return handOver();mine?.send({e:'bye'});setTimeout(()=>{history.replaceState(null,'',location.pathname+location.search);home()},250)})},
 async share(){const t={title:'لمّة',text:`ادخلوا غرفتنا في لمّة، الكود ${code}`,url:url()};try{if(navigator.share)await navigator.share(t);else{await navigator.clipboard.writeText(t.url);toast('انتسخ الرابط.')}}catch{}},
 msg(){ask('رسالة للكل','<textarea maxlength="120" aria-label="الرسالة" placeholder="العشا جاهز!" style="min-height:90px"></textarea><p>تطلع باسمك على كل الشاشات.</p>','أرسل',d=>{const t=d.querySelector('textarea').value.trim();if(t)act('!msg',t)})},
 cus(){const mem0=store('lammah-cus')||{},d=ask('أضف كلامك للألعاب',`<select class="field" aria-label="اللعبة">${G.filter(g=>!g.nc).map(g=>`<option value="${g.id}">${g.h}</option>`).join('')}</select><p class="fmt"></p><textarea aria-label="كلامك"></textarea><p class="ct"></p>`,'احفظ',()=>{store('lammah-cus',mem0);act('!cus',{g:sel.value,t:mem0[sel.value]||''});toast('انضاف. بيطلع مع كلام اللعبة.')}),sel=d.querySelector('select'),t=d.querySelector('textarea');
  const upd=()=>{const g=G.find(x=>x.id===sel.value),all=t.value.split('\n').filter(x=>x.trim()).length;d.querySelector('.fmt').textContent=g.f;t.placeholder=g.x;d.querySelector('.ct').textContent=all?`جاهز للعب: ${num(parseMine(g,t.value).length)} من ${num(all)}.`:''};
  const load=()=>{t.value=mem0[sel.value]||'';upd()};sel.onchange=load;t.oninput=()=>{mem0[sel.value]=t.value;upd()};load()}};
const myFace=()=>{const p=V?.ps?.find(p=>p.id===V.me);return p?pf(p):store('lammah-face')??0};
const menuSide=SIDE({esc,store,act,DO,pf,plus,cfg,random,face:myFace,st:()=>({V,role,code}),
 setFace(i){store('lammah-face',i);if(V&&role==='play'){const p=V.ps.find(p=>p.id===V.me);if(p)p.f=i;act('!me',{f:i})}},
 rename(n){n=n.trim().slice(0,14);if(!n||n===store('lammah-name'))return;store('lammah-name',n);const i=$('#nm');if(i)i.value=n;if(V&&role==='play'){act('!me',{n});toast(V.lob?'تغيّر اسمك.':'بيتغيّر اسمك من الغرفة الجاية.')}},
 toggle(k){if(k==='mute'){mute=!mute;store('lammah-mute',mute);if(!mute){audio();beep(660,.12,.15,'triangle')}}else{const key={vib:'lammah-novib',awake:'lammah-nowake',calm:'lammah-calm'}[k],v=!store(key);store(key,v);if(k==='calm')document.documentElement.classList.toggle('calm',v);if(k==='awake')v?lock?.release?.():role&&wake()}},
 wipe(){ask('نمسح بياناتك؟','<p>يروح اسمك وقطعتك وكؤوسك وكلامك المضاف من هالجوال، وما ترجع.</p>','امسح',()=>{for(const k of['name','face','stats','cus','mute','novib','nowake','calm','tab','tk','me','run','ink','used'])store('lammah-'+k,null);document.documentElement.classList.remove('calm');mute=false;home('انمسحت بياناتك.')})}});
// لوحة المفاتيح مفتوحة: الشاشة تنحصر في الجزء الباين، وتصغر الرسمة عشان ما تغطيها خانة الجواب
const vv=window.visualViewport,kb=()=>{const h=vv?.height||innerHeight,on=!!document.activeElement?.matches?.('#stage .say .field,#stage .five .field,#stage .soom5 .field')&&h<520;document.documentElement.classList.toggle('kb',on);if(on){app.style.setProperty('--vh',h+'px');app.style.setProperty('--vt',(vv?.offsetTop||0)+'px')}};
vv?.addEventListener('resize',kb);vv?.addEventListener('scroll',kb);addEventListener('focusin',kb);addEventListener('focusout',()=>setTimeout(kb,60));
document.addEventListener('visibilitychange',()=>{if(document.hidden||!role||role==='seek')return;wake();if(E){lobby.send({e:'who'});E.push()}else join.ping?.()});
// صاحب المشغّل قفل الصفحة أو حدّثها: نسلّم الغرفة للنائب على طول، وإذا رجع يدخل لاعب عادي
addEventListener('pagehide',()=>{if(DEMO||!E)return;const n=E.R.ps.find(p=>p.id===backup.to&&p.on);if(n)tell(n.id,{e:'run',R:E.R,t:Date.now(),h:me})});
addEventListener('beforeunload',e=>{if(!DEMO&&E&&E.players().length>1)e.preventDefault()});
addEventListener('hashchange',()=>{if(!role)home()});
// رجوع بعد تحديث الصفحة
const H=store('lammah-run'),M=store('lammah-me'),hc=location.hash.slice(1);
if(DEMO){addEventListener('message',e=>{if(e.source===parent&&e.data?.demo==='bye')mine?.send({e:'bye'})});window.demoApi={view:()=>V,act,stroke:s=>{const k=+livePad()?.dataset.k;if(!k)return;ink.d.push(s);paint($('.pad canvas'),[...base,...ink.d]);lobby.send({e:'ink',op:'s',k,i:ink.d.length-1,s})}};if(DEMO[1]!=='tv'){const b=document.createElement('script');b.src='bot.js';document.head.append(b)}
 store('lammah-name',DEMO[1]);if(DEMO[2])join(DEMO[2],uid(),DEMO[1]==='tv'?'':DEMO[1],DEMO[1]==='tv');else home()}
else if(fresh(H)&&H.R.code===hc)run(H.R,H.tk);else if(fresh(M)&&M.code===hc)join(M.code,M.tk,M.name,M.scr);else home();
}
