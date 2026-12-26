'use strict';
{
const app=document.getElementById('app'),$=q=>document.querySelector(q);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mem={},store=(k,v)=>{if(DEMO){if(v===undefined)return mem[k]??null;mem[k]=v;return}try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const uid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
const art=id=>`<svg viewBox="0 0 400 360" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ART[id]||''}</svg>`;
let role=null,code='',me='',lobby=null,mine=null,E=null,V=null,clockEnd=0,hostTab='games',seqSeen=0,lastHeard=0,timers=[],mute=!!store('lammah-mute');
const peers={};
const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3200)};
const every=(ms,f)=>timers.push(setInterval(f,ms));
// ———— الصوت
let quiet=!!DEMO&&!!DEMO[2];if(DEMO)addEventListener('message',e=>{if(e.source===parent&&e.data?.demo==='active')quiet=!e.data.on});
let ac;const audio=()=>{try{ac??=new AudioContext();ac.resume()}catch{}};
const beep=(f,d,v=.2,type='square')=>{if(quiet||mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};
const blast=()=>{if(quiet)return;try{navigator.vibrate?.(600)}catch{}if(mute||!ac)return;const l=ac.sampleRate*1.2,b=ac.createBuffer(1,l,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<l;i++)a[i]=(Math.random()*2-1)*(1-i/l)**3;const s=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=900;s.buffer=b;s.connect(f).connect(ac.destination);s.start();beep(60,.9,.5,'sine')};
addEventListener('pointerdown',audio);
let tickN=0;setInterval(()=>{if($('.bomb')&&++tickN)beep(tickN%2?900:700,.06)},420);
let lock;const wake=()=>navigator.wakeLock?.request('screen').then(l=>lock=l,()=>{});
// ———— الرسم. كل خط: لون، عرض، ونقاط من ٠ إلى ١
let ink={k:-1,d:[]},pen=['#2a1210',.012],cur=null,sent=0;
const paint=(c,d)=>{if(!c)return;const x=c.getContext('2d'),W=c.width;x.fillStyle='#fff';x.fillRect(0,0,W,W);x.lineCap=x.lineJoin='round';for(const k of d){if(!k)continue;x.strokeStyle=k.c;x.lineWidth=k.w*W;x.beginPath();x.moveTo(k.p[0]*W,k.p[1]*W);if(k.p.length<3)x.lineTo(k.p[0]*W+.1,k.p[1]*W);for(let i=2;i<k.p.length;i+=2)x.lineTo(k.p[i]*W,k.p[i+1]*W);x.stroke()}};
const livePad=()=>$('.pad[data-k]:not([data-k="0"])');
const repaint=()=>paint($(`.watch[data-k="${ink.k}"] canvas`),ink.d);
function onInk(m){ // رسايل الرسم المباشر من جوال الرسام
 if(m.op==='req'){if(livePad()&&+livePad().dataset.k===m.k)lobby.send({e:'ink',op:'all',k:m.k,d:ink.d});return}
 if(m.k!==ink.k||livePad())return;
 if(m.op==='all')ink.d=cleanInk(m.d);
 else if(m.op==='s'&&m.i>=0&&m.i<400){const c=cleanInk([m.s])[0];if(!c)return;if(m.i>ink.d.length)askInk();ink.d[m.i]=c}
 repaint()}
let asked=0;const askInk=()=>{if(Date.now()-asked<1200)return;asked=Date.now();lobby.send({e:'ink',op:'req',k:ink.k})};
const sendStroke=()=>{const k=+livePad()?.dataset.k;if(k&&cur)lobby.send({e:'ink',op:'s',k,i:ink.d.indexOf(cur),s:{c:cur.c,w:cur.w,p:cur.p}})};
const spot=e=>{const r=e.target.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(v=>+Math.min(1,Math.max(0,v)).toFixed(3))};
app.addEventListener('pointerdown',e=>{if(!e.target.matches('.pad canvas')||cur)return;e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}cur={id:e.pointerId,c:pen[0],w:pen[0]==='#ffffff'?.06:pen[1],p:spot(e)};ink.d.push(cur);sent=0;paint(e.target,ink.d)});
app.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==cur.id||!e.target.matches('.pad canvas'))return;const p=spot(e),l=cur.p.length;if(l>3000||Math.hypot(p[0]-cur.p[l-2],p[1]-cur.p[l-1])<.005)return;const c=e.target,x=c.getContext('2d'),W=c.width;x.lineCap='round';x.strokeStyle=cur.c;x.lineWidth=cur.w*W;x.beginPath();x.moveTo(cur.p[l-2]*W,cur.p[l-1]*W);x.lineTo(p[0]*W,p[1]*W);x.stroke();cur.p.push(...p);if(Date.now()-sent>160){sent=Date.now();sendStroke()}});
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{if(cur){sendStroke();cur=null}});
// ———— رسم البلوكات. كل نص يمر على esc
const bars=(rows)=>{const m=Math.max(1,...rows.map(r=>r[1]));return`<ul class="score">${rows.map(([t,v,d])=>`<li><span>${esc(t)}</span><i style="width:${Math.max(0,v)/m*100}%"></i><b>${num(v)}${d?` (${d>0?'+':''}${num(d)})`:''}</b></li>`).join('')}</ul>`};
const B={
 p:t=>`<p>${esc(t)}</p>`,h:t=>`<h2>${esc(t)}</h2>`,big:t=>`<h2 class="big pop">${esc(t)}</h2>`,row:t=>`<div class="row"><h2>${esc(t)}</h2><div class="clk" role="timer"></div></div>`,clk:()=>'<div class="clk" role="timer"></div>',
 art:id=>`<div class="art">${art(id)}</div>`,bomb:()=>`<div class="bomb">${art('bomb')}</div>`,boom:()=>'<h2 class="big pop">بوووم!</h2>',
 btn:(a,t,c)=>`<button class="btn ${c==='alt'?'alt':''}" data-a="${esc(a)}">${esc(t)}</button>`,
 two:(...l)=>`<div class="pick">${l.map(([a,t,v])=>`<button class="btn" data-a="${esc(a)}" data-v="${esc(JSON.stringify(v??null))}">${esc(t)}</button>`).join('')}</div>`,
 pick:(a,o,s)=>`<div class="pick">${o.map(([v,t])=>`<button class="btn" data-a="${esc(a)}" data-v="${esc(JSON.stringify(v))}" aria-pressed="${v===s}">${esc(t)}</button>`).join('')}</div>`,
 opts:o=>`<div class="opts2">${o.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`,ban:o=>`<div class="ban">${o.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`,tiles:o=>`<div class="tiles">${o.map(t=>`<b>${esc(t)}</b>`).join('')}</div>`,
 say:(t,k)=>`<form class="say" data-a="say"><input class="field" aria-label="${esc(t)}" placeholder="${esc(t)}" maxlength="40" autocomplete="off" autocorrect="off" enterkeyhint="send" ${k==='num'?'inputmode="decimal"':''}><button class="btn">أرسل</button></form>`,
 fb:t=>`<p class="fb pop">${esc(t)}</p>`,feed:l=>`<div class="feed">${l.map(([a,t,ok])=>`<p class="${ok?'ok':''}"><span>${esc(a)}:</span> ${esc(t)}</p>`).join('')}</div>`,
 draft:t=>`<form class="say" data-a="sub" data-draft="1"><input class="field" aria-label="النص" placeholder="${esc(t)}" maxlength="60" autocomplete="off" enterkeyhint="send"><button class="btn">أرسل</button></form>`,
 pad:k=>`<div class="pad" data-k="${+k}"><canvas width="900" height="900" aria-label="لوحة الرسم"></canvas><div class="tools">${[['#2a1210','أسود'],['#cc2d1c','أحمر'],['#1763c6','أزرق'],['#2b8a3e','أخضر'],['#ffc42b','أصفر'],['#8a4b22','بني'],['#ffffff','ممحاة']].map(([c,t])=>`<button data-pen="${c}" aria-label="${t}" title="${t}" aria-pressed="${pen[0]===c}"><i style="background:${c}"></i></button>`).join('')}<button class="t" data-pen="w">${pen[1]>.02?'خط رفيع':'خط عريض'}</button><button class="t" data-pen="u">تراجع</button><button class="t" data-pen="x">مسح الكل</button></div>${+k?'':'<button class="btn" data-a="sub" data-ink="1">خلصت الرسمة</button>'}</div>`,
 watch:k=>`<div class="watch" data-k="${+k}"><canvas width="900" height="900" aria-label="الرسمة"></canvas></div>`,still:()=>'<div class="watch"><canvas width="900" height="900" aria-label="الرسمة"></canvas></div>',
 peek:t=>`<div class="peek"><button class="btn alt" data-peek="${esc(t)}">اضغط مطوّل تشوف كلمتك</button></div>`,score:bars,code:c=>`<div class="tvin"><div class="qr">${qr()}</div><div class="code5">${esc(c)}</div></div>`,
 people:(l,tm)=>`<ul class="people">${l.map(p=>`<li class="${p.on?'':'off'}">${esc(p.n)}${tm?`<small>${TEAMS[p.t]}</small>`:''}</li>`).join('')}</ul>`};
function mount(el,b){const[t,x]=b;
 if(t==='still')paint(el.querySelector('canvas'),cleanInk(x));
 if(t==='pad'){if(ink.k!==+x||!+x)ink={k:+x,d:[]};cur=null;paint(el.querySelector('canvas'),ink.d);if(+x)lobby.send({e:'ink',op:'req',k:+x})}
 if(t==='watch'){if(ink.k!==+x)ink={k:+x,d:[]};if(!ink.d.length)askInk();repaint()}
 if(t==='boom')blast();if(t==='score')beep(880,.25,.15,'triangle');if(t==='fb')beep(260,.15,.1)}
const LIVE=['say','draft','pad','pick','btn','two']; // تتجدد مع كل مرحلة، وتبقى مكانها لو تغير غيرها
function stage(v){let st=$('#stage');if(!st){app.innerHTML=bar()+'<div class="stage" id="stage"></div>'+(role==='host'?'<div class="hostbar" id="hb"></div>':'');st=$('#stage')}
 app.className=v.c+(role==='screen'?' screen':'');document.body.style.background=getComputedStyle(app).backgroundColor;document.querySelector('meta[name=theme-color]').content=getComputedStyle(app).getPropertyValue('--b');
 const keep=v.b.map(b=>JSON.stringify(b)+(LIVE.includes(b[0])&&!(b[0]==='pad'&&+b[1])?'#'+v.k:''));
 for(const c of[...st.children])if(!keep.includes(c._k))c.remove();
 v.b.forEach((b,i)=>{if(st.children[i]?._k===keep[i])return;const el=document.createElement('div');el.className='blk';el._k=keep[i];if(b[0]==='draft')el._sug=b[1];el.innerHTML=B[b[0]]?B[b[0]](...b.slice(1)):'';st.insertBefore(el,st.children[i]||null);mount(el,b)});
 while(st.children.length>v.b.length)st.lastChild.remove();
 tick()}
let lastSec=-1;
function tick(){const e=document.querySelectorAll('.clk');if(!e.length)return;const l=clockEnd?Math.max(0,Math.ceil((clockEnd-Date.now())/1000)):0,t=!clockEnd?'':l>59?`${num(Math.floor(l/60))}:${num(l%60).padStart(2,'٠')}`:num(l);e.forEach(x=>{if(x.textContent!==t)x.textContent=t});
 if(l!==lastSec){lastSec=l;if(l&&l<=5)beep(700,.07,.12);if(!l&&clockEnd){beep(330,.5);if(role!=='screen'){const d=$('[data-draft]'),p=$('.pad[data-k="0"]');if(d&&!d.done){d.done=1;act('sub',d.querySelector('input').value)}if(p&&!p.done){p.done=1;act('sub',ink.d)}}}}}
setInterval(tick,200);
function show(v,rem){V=v;clockEnd=v.end?Date.now()+rem:0;if(role==='host'&&!E.R.st)hostLobby();else{if(role==='host'&&$('#hosty'))app.innerHTML='';stage(v);if(role==='host')hostBar()}message(v.msg);if(DEMO)parent.postMessage({demo:'turn',on:!!v.b&&!(role==='host'&&!E.R.st)&&v.b.some(b=>['btn','two','say','draft','pad'].includes(b[0])||(b[0]==='pick'&&b[1]!=='team'&&b[3]==null))},'*')}
let seenMsg='';function message(m){const o=$('#msg');if(!m){o?.remove();seenMsg='';return}if(m===seenMsg)return;o?.remove();seenMsg=m;const d=document.createElement('div');d.id='msg';d.className='sun'+(m.length>40?' long':'');d.innerHTML=`<span></span><button class="btn">${role==='host'?'شيلها من عند الكل':'سكّر'}</button>`;d.firstChild.textContent=m;d.lastChild.onclick=()=>{if(role==='host')E.set(R=>R.msg='');else d.remove()};document.body.append(d);beep(660,.3,.15,'triangle')}
const ICON={on:'<path d="M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6M20 6q4 6 0 12"/>',off:'<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'};
const bar=()=>`<div class="bar"><b>الغرفة <bdi>${esc(code)}</bdi></b><button data-do="mute" aria-label="الصوت"><svg viewBox="0 0 24 24">${mute?ICON.off:ICON.on}</svg></button><button data-do="leave">${role==='host'?'إنهاء':'خروج'}</button></div>`;
// ———— الأفعال
let actN=0;const waiting={};
function act(a,v){if(!V)return;const m={e:'act',i:++actN,k:V.k,a,v};if(role==='host'){E.act(me,m.k,a,v);return}mine.send(m);waiting[m.i]={m,n:0}}
app.addEventListener('click',e=>{
 const q=e.target.closest('[data-pen]');if(q){const v=q.dataset.pen,k=+q.closest('.pad').dataset.k;if(v==='u')ink.d.pop();else if(v==='x')ink.d.length=0;else if(v==='w'){pen[1]=pen[1]>.02?.012:.035;q.textContent=pen[1]>.02?'خط رفيع':'خط عريض'}else{pen[0]=v;document.querySelectorAll('[data-pen^="#"]').forEach(b=>b.setAttribute('aria-pressed',b===q))}if(v==='u'||v==='x'){paint($('.pad canvas'),ink.d);if(k)lobby.send({e:'ink',op:'all',k,d:ink.d})}return}
 const d=e.target.closest('[data-do]');if(d){DO[d.dataset.do]?.(d.dataset.v,d);return}
 const t=e.target.closest('button[data-a]');if(!t||t.busy)return;t.busy=1;setTimeout(()=>t.busy=0,500);
 if(t.dataset.ink){t.closest('.pad').done=1;act('sub',ink.d);return}
 if(t.hasAttribute('aria-pressed'))t.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));
 act(t.dataset.a,t.dataset.v?JSON.parse(t.dataset.v):undefined)});
app.addEventListener('submit',e=>{const f=e.target;if(!f.matches('.say'))return;e.preventDefault();const i=f.querySelector('input'),v=i.value.trim();if(f.dataset.draft){if(!f.done){f.done=1;act('sub',v)}return}if(!v)return;act('say',v);i.value='';i.focus()});
for(const[t,x]of[['pointerdown',1],['pointerup',0],['pointercancel',0]])addEventListener(t,e=>{if(x){const b=e.target.closest?.('[data-peek]');if(b)b.textContent=b.dataset.peek}else document.querySelectorAll('[data-peek]').forEach(b=>b.textContent='اضغط مطوّل تشوف كلمتك')});
app.addEventListener('contextmenu',e=>e.target.closest('[data-peek]')&&e.preventDefault());
// ———— الدخول
const reset=()=>{timers.forEach(clearInterval);timers=[];lobby?.close();mine?.close();Object.values(peers).forEach(p=>p.ch.close());for(const k in peers)delete peers[k];for(const k in waiting)delete waiting[k];E?.stop();lobby=mine=E=V=null;role=null;seqSeen=0;clockEnd=0;message('');lock?.release?.()};
function home(err){reset();store('lammah-me',null);app.className='';document.body.style.background='';const h=location.hash.slice(1).replace(/\D/g,'');
 app.innerHTML=`<section class="join sun"><div><h1>لمّة</h1><p style="margin:4px 0 16px">١٠ ألعاب جمعات، وكل واحد يلعب من جواله.</p>
 <form id="jf"><label for="nm">اسمك<input class="field" id="nm" maxlength="14" autocomplete="nickname" value="${esc(store('lammah-name')||'')}" placeholder="نورة"></label>
 <label for="cd">كود الغرفة<input class="field code" id="cd" inputmode="numeric" maxlength="5" autocomplete="off" value="${esc(h)}" placeholder="12345"></label>
 <button class="btn">ادخل الغرفة</button><button type="button" class="btn alt" data-do="open">افتح غرفة جديدة</button></form>
 <button class="link" data-do="tv">هذا الجهاز شاشة عرض بس، مثل التلفزيون</button></div>${art('dakheel')}</section>
 <h2 class="head">الألعاب</h2><div id="posters">${G.map(g=>`<div class="poster ${g.c}"><h2>${g.h}</h2><p>${g.t}</p>${art(g.id)}</div>`).join('')}</div>
 <p style="padding:20px">ما عندكم إلا جوال واحد؟ <a class="link" href="one.html">العبوا بالدور على نفس الجوال</a></p>`;
 if(err)toast(err);$('#jf').onsubmit=e=>{e.preventDefault();enter(false)}}
function enter(scr){const nm=$('#nm').value.trim(),c=latin($('#cd').value).replace(/\D/g,'');if(!scr&&!nm){toast('اكتب اسمك أول.');$('#nm').focus();return}if(c.length!==5){toast('الكود خمسة أرقام. تلقاه في جوال المضيف.');$('#cd').focus();return}if(nm)store('lammah-name',nm);join(c,uid(),nm,scr)}
function join(c,tk,name,scr){reset();code=c;me=tk;role=scr?'screen':'guest';location.hash=c;store('lammah-me',{code:c,tk,name,scr,at:Date.now()});wake();
 app.className='milk';app.innerHTML=`<div class="stage"><h2>ندخلك الغرفة…</h2><button class="btn alt" data-do="leave">إلغاء</button></div>`;
 const t0=Date.now();let inn=false;
 const hello=()=>lobby.send({e:'join',tk,name,scr:!!scr});
 mine=channel(`lammah:${c}:${tk}`,m=>{if(!m)return;lastHeard=Date.now();$('#lost')?.remove();
  if(m.e==='v'&&m.s>=seqSeen){if(!inn){inn=true;app.innerHTML=''}seqSeen=m.s;show(m.v,m.r)}
  else if(m.e==='ack')delete waiting[m.i];
  else if(m.e==='kick')home('المضيف طلعك من الغرفة.')},ok=>{if(ok)hello()});
 lobby=channel(`lammah:${c}`,m=>{if(m?.e==='ink')onInk(m);if(m?.e==='end')home('المضيف أنهى الغرفة. تنورونا!');if(m?.e==='back'){seqSeen=0;hello()}});
 every(2000,()=>{if(!inn){if(Date.now()-t0>12000)home('ما لقينا غرفة بهالكود. تأكدوا من الرقم، وأن المضيف فاتح الصفحة.');else hello()}});
 const ping=()=>inn&&mine.send({e:'ping',s:seqSeen});every(8000,ping);
 every(2500,()=>{for(const i in waiting){const w=waiting[i];if(++w.n>4)delete waiting[i];else mine.send(w.m)}if(inn&&Date.now()-lastHeard>26000&&!$('#lost')){const d=document.createElement('p');d.id='lost';d.style.cssText='padding:8px 20px;text-align:center;font-weight:600';d.textContent='انقطع الاتصال بالمضيف. نحاول نرجعه…';app.prepend(d)}if(inn&&Date.now()-lastHeard>26000)hello()});
 join.ping=()=>{ping();if(inn)hello()}}
// ———— المضيف
function host(saved){const go=c=>{reset();role='host';code=c;me='h';location.hash=c;wake();
  E=Engine({code:c,save:R=>store('lammah-host',{R,at:Date.now()}),send:(id,v,s)=>{const r=v.end?Math.max(0,v.end-Date.now()):0;if(id==='h')queueMicrotask(()=>role==='host'&&show(E.view('h'),r));else peers[id]?.ch.send({e:'v',v,s,r})},changed:()=>{if(E&&!E.R.st)queueMicrotask(()=>role==='host'&&!E.R.st&&hostLobby())}},saved);
  lobby=channel(`lammah:${c}`,m=>{if(!m)return;if(m.e==='who')lobby.send({e:'host'});else if(m.e==='ink')onInk(m);else if(m.e==='join'&&/^[0-9a-f]{24}$/.test(m.tk))seat(m)});
  if(saved){for(const p of saved.ps)if(p.id!=='h')link(p.id);E.resume();E.resend('h');lobby.send({e:'back'})}else{if(DEMO)parent.postMessage({demo:'code',code:c},'*');E.R.cus=store('lammah-cus')||{};E.add('h',store('lammah-name'));countRoom()}
  every(5000,()=>{for(const id in peers)if(Date.now()-peers[id].seen>22000)E.online(id,false)})};
 if(saved)return go(saved.code);
 app.innerHTML='<div class="stage"><h2>نجهز الغرفة…</h2></div>';let n=0;
 const find=()=>{const c=String(10000+rnd(90000));let busy=false;const t=channel(`lammah:${c}`,m=>{if(m?.e==='host')busy=true},(ok,s)=>{if(ok&&!t2){t.send({e:'who'});t2=setTimeout(()=>{t.close();busy&&++n<5?find():setTimeout(()=>go(c),250)},1100)}else if(!ok&&s!=='CLOSED'&&!t2){t2=1;home('ما قدرنا نفتح الغرفة. تأكد من النت وجرب مرة ثانية.')}});let t2=0};find()}
function link(id){if(peers[id])return peers[id];const p=peers[id]={seen:Date.now(),done:new Set()};p.ch=channel(`lammah:${code}:${id}`,m=>{if(!m||!E)return;p.seen=Date.now();E.online(id,true);
  if(m.e==='ping'){if(m.s<E.seq(id))E.resend(id);else p.ch.send({e:'pong'})}
  else if(m.e==='act'){p.ch.send({e:'ack',i:m.i});if(p.done.has(m.i))return;p.done.add(m.i);E.act(id,m.k,String(m.a),m.v)}
  else if(m.e==='bye')kick(id,true)});return p}
function seat(m){const known=E.R.ps.some(p=>p.id===m.tk);if(!known&&E.R.ps.length>=20)return;link(m.tk).seen=Date.now();if(known)E.resend(m.tk);E.add(m.tk,m.name,m.scr);if(!known&&!m.scr)beep(660,.15,.12,'triangle')}
function kick(id,quiet){if(!quiet)peers[id]?.ch.send({e:'kick'});const c=peers[id]?.ch;delete peers[id];setTimeout(()=>c?.close(),600);E.drop(id)}
const url=()=>location.origin+location.pathname+location.search+'#'+code;
function qr(){if(DEMO)return'';const q=qrcode(0,'M');q.addData(url());q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})}
function hostLobby(){const R=E.R,f=document.activeElement?.id;
 if(R.g){if($('#hosty')?.dataset.g===R.g){countLine();return}return hostSetup()}
 const y=scrollY;app.className='milk';document.body.style.background='';clockEnd=0;
 const pl=E.players(),scr=R.ps.filter(p=>p.scr).length;
 app.innerHTML=bar()+`<div id="hosty"><div class="lobby"><div class="inv"><div class="qr" role="img" aria-label="باركود الدخول">${qr()}</div><div><p>${DEMO?'كود الغرفة، والبقية داخلين:':'صوّروا الباركود، أو ادخلوا بالكود:'}</p><div class="code5">${esc(code)}</div>${DEMO?'':'<button class="link" data-do="share">أرسل رابط الدخول</button>'}</div></div>
 <div><p><b>اللاعبين (${num(pl.length)})</b>${scr?`، ومعهم ${scr>1?num(scr)+' شاشات':'شاشة'} عرض`:''}</p><ul class="people" style="margin-top:8px">${pl.map(p=>`<li class="${p.on?'':'off'}">${esc(p.n)}${R.teams?`<button data-do="flip" data-v="${p.id}" style="width:auto;font-size:14px" aria-label="تغيير فريق ${esc(p.n)}">${TEAMS[p.t]}</button>`:''}${p.id==='h'?'':`<button data-do="kick" data-v="${p.id}" aria-label="إخراج ${esc(p.n)}">×</button>`}</li>`).join('')}</ul></div>
 <div class="opts"><button data-do="teams" data-v="1" aria-pressed="${!R.teams}">كل واحد لحاله</button>${[2,3,4].map(k=>`<button data-do="teams" data-v="${k}" aria-pressed="${R.teams&&R.tc===k}">${['','','فريقين','٣ فرق','٤ فرق'][k]}</button>`).join('')}${R.teams?'<button data-do="shuffle">وزّعهم عشوائي</button>':''}</div>
 ${pl.some(p=>p.s)?`<div>${bars(E.board().map(r=>r.slice(0,2)))}<button class="link" data-do="zero">تصفير النقاط</button></div>`:''}
 <div class="opts"><button data-do="msg">اكتب كلام على شاشات الكل</button><button data-do="rand">اختار لنا لعبة</button></div></div>
 <h2 class="head">وش نلعب؟</h2><div id="posters">${G.map(g=>`<button class="poster ${g.c}" data-do="game" data-v="${g.id}"><h2>${g.h}</h2><p>${E.minOf(g.id)>2?'من ٣ لاعبين. ':''}${g.t}</p>${art(g.id)}</button>`).join('')}</div></div>`;scrollTo(0,y)}
const RULE={ // قواعد نسخة الغرفة لما تختلف عن الجوال الواحد
 bomb:['القنبلة تطلع في جوال واحد منكم، ومعها فئة.','يقول كلمة ويضغط «مررها»، فتنتقل لجوال غيره.','اللي تنفجر عنده يخسر، والباقين لهم نقطة.'],
 draw:['الرسام يختار كلمة ويرسمها في جواله.','الرسمة تطلع عند الكل مباشرة، وكل واحد يكتب تخمينه.','الأسرع له ٣ نقاط، والرسام له نقطة عن كل واحد عرفها.'],
 charades:['الكلمة تطلع في جوال الممثل بس.','يمثلها بدون صوت، والباقين يخمنون.','الممثل يضغط اسم اللي عرفها، ولهم نقطة لكل واحد.'],
 sound:['الصوت المطلوب يطلع في جوال واحد بس.','يقلده بدون كلام ولا حركة.','يضغط اسم اللي عرفه، ولهم نقطة لكل واحد.'],
 taboo:['واحد يشرح الكلمة بدون الكلمات المشطوبة.','واحد غيره حكم، يشوف الممنوع ويضغط لو غلط.','كل كلمة تنعرف نقطة، وكل غلطة تنقص نقطة.'],
 head:['الكلمة تطلع عند الكل إلا واحد.','يشرحون له، وهو يخمن.','كل كلمة يعرفها له نقطة.'],
 kharban:['كل واحد يكتب جملة غريبة في جواله.','الجملة تروح لغيره يرسمها، والرسمة تروح لغيره يكتب وش فهم.','في النهاية تشوفون وش صار بكل جملة.'],
 dakheel:['كل واحد تطلع له الكلمة في جواله، إلا الدخيل.','اسألوا بعض، ثم كل واحد يصوت بالسر.','إذا كشفتوه وما عرف الكلمة: نقطة لكم. إذا عرفها: نقطة له. وإذا ما كشفتوه: نقطتين له.'],
 trivia:['السؤال يطلع عند الكل، وكل واحد يجاوب من جواله.','الجواب الصح نقطتين، والأسرع ٣.'],mathal:['يطلع أول المثل ومعه أربع نهايات.','الصح نقطتين، والأسرع ٣.'],
 city:['التلميحات تطلع وحدة وحدة، من الصعب للسهل.','لك محاولة وحدة مع كل تلميح.','كل ما بكّرت زادت نقاطك.'],scramble:['تطلع الحروف ملخبطة عند الكل.','اكتب الكلمة: الأول ٣ نقاط، ثم ٢، ثم نقطة.'],
 kam:['كل واحد يكتب توقعه بالسر.','الأقرب له نقطتين، واللي يجيبها بالضبط ٣.'],khayrok:['واحد يختار بالسر من جواله.','الباقين يتوقعون وش اختار.','كل توقع صح نقطة.'],
 kathab:['الجوال يعطي واحد منكم موضوع، ويقول له: اصدق أو اكذب.','يحكي السالفة، والباقين يصوتون.','اللي يكشفه له نقطة، وكل واحد ينخدع يعطيه نقطة.']};
function countLine(){const g=G.find(x=>x.id===E.R.g),n=E.players().filter(p=>p.on).length,need=E.minOf(g.id),b=$('#go');b.disabled=n<need;$('#few').textContent=n<need?`تحتاجون ${num(need)} لاعبين على الأقل، وموجود ${num(n)}.`:`جاهزين: ${num(n)} لاعبين.`}
const cnt=g=>{const t=(E.R.cus[g.id]||'').split('\n').filter(s=>s.trim()).length;return t?`جاهز للعب: ${num(E.mine(g.id).length)} من ${num(t)}.`:'ينحفظ على جوالك أنت.'};
function hostSetup(){const g=G.find(x=>x.id===E.R.g),R=E.R;app.className=g.c;document.body.style.background=getComputedStyle(app).backgroundColor;
 app.innerHTML=bar()+`<div class="setup" id="hosty" data-g="${g.id}">${art(g.id)}<div><h2>${g.h}</h2><ol>${(RULE[g.id]||g.r).map(r=>`<li>${r}</li>`).join('')}</ol>
 <details><summary>أضيفوا كلامكم</summary><div><label for="cus">${g.id==='trivia'?'كل سطر: السؤال = الجواب الصح / خيار غلط / خيار غلط':g.f}</label><textarea id="cus" placeholder="${esc(g.x)}">${esc(R.cus[g.id]||'')}</textarea><p id="cnt">${cnt(g)}</p><div class="opts">${[['both','مخلوط'],['mine','كلامنا بس'],['site','كلام الموقع بس']].map(([v,t])=>`<button data-do="src" data-v="${v}" aria-pressed="${(R.src[g.id]||'both')===v}">${t}</button>`).join('')}</div></div></details>
 <p id="few"></p><button class="btn" id="go" data-do="go">ابدؤوا</button><button class="btn alt" data-do="games">لعبة ثانية</button></div></div>`;countLine();scrollTo(0,0);
 $('#cus').oninput=e=>{R.cus[g.id]=e.target.value;store('lammah-cus',R.cus);$('#cnt').textContent=cnt(g)}}
function hostBar(){const r=E.R.st.p==='res',h=$('#hb');if(!h)return;const x=r?'الجولة الجاية':'تخطي الجولة';if(h.dataset.x===x)return;h.dataset.x=x;h.innerHTML=`<button class="btn ${r?'':'alt'}" data-do="next">${x}</button><button class="btn alt" data-do="games">الألعاب</button><button class="btn alt" data-do="msg">رسالة</button>`}
function ask(title,body,yes,f){const d=document.createElement('dialog');d.innerHTML=`<form method="dialog"><h2>${title}</h2>${body}<button class="btn milk" style="background:#2a1210;color:#fff6e6" value="y">${yes}</button><button class="btn alt" value="n">إلغاء</button></form>`;d.onclose=()=>{if(d.returnValue==='y')f(d);d.remove()};document.body.append(d);d.showModal()}
const DO={
 open(){const nm=$('#nm').value.trim();if(!nm){toast('اكتب اسمك أول.');$('#nm').focus();return}store('lammah-name',nm);audio();host()},tv(){enter(true)},
 mute(_,b){mute=!mute;store('lammah-mute',mute);b.innerHTML=`<svg viewBox="0 0 24 24">${mute?ICON.off:ICON.on}</svg>`},
 leave(){if(role==='host')ask('ننهي الغرفة؟','<p>بيطلع الكل، وتنمسح النقاط.</p>','إنهاء الغرفة',()=>{lobby.send({e:'end'});store('lammah-host',null);setTimeout(()=>{history.replaceState(null,'',location.pathname+location.search);home()},400)});else{mine?.send({e:'bye'});setTimeout(()=>{history.replaceState(null,'',location.pathname+location.search);home()},200)}},
 async share(){const t={title:'لمّة',text:`ادخلوا غرفتنا في لمّة، الكود ${code}`,url:url()};try{if(navigator.share)await navigator.share(t);else{await navigator.clipboard.writeText(t.url);toast('انتسخ الرابط.')}}catch{}},
 teams(v){E.set(R=>{R.teams=+v>1;if(R.teams){R.tc=+v;R.ts=[0,0,0,0];R.tp={};E.players().forEach((p,i)=>p.t=i%R.tc)}})},shuffle(){E.shuffle()},flip(id){E.set(R=>{const p=R.ps.find(p=>p.id===id);p.t=(p.t+1)%R.tc})},kick(id){kick(id)},zero(){E.zero()},
 msg(){ask('كلام على شاشات الكل','<textarea maxlength="200" aria-label="الكلام" placeholder="العشا جاهز!" style="min-height:90px"></textarea>','اعرضه',d=>{const t=d.querySelector('textarea').value.trim();if(t)E.set(R=>R.msg=t)})},
 rand(){const l=G.filter(g=>E.players().filter(p=>p.on).length>=E.minOf(g.id));DO.game(l[rnd(l.length)].id)},game(id){E.choose(id)},games(){E.home();scrollTo(0,0)},
 src(v){const g=E.R.g;E.R.src[g]=v;E.push();document.querySelectorAll('[data-do=src]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))},
 go(){audio();if(!E.start())toast('العدد ما يكفي.')},next(){E.next()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden||!role)return;wake();if(role==='host')E.push();else join.ping?.()});
addEventListener('beforeunload',e=>{if(!DEMO&&role==='host'&&E.players().length>1)e.preventDefault()});
addEventListener('hashchange',()=>{if(!role)home()});
// رجوع بعد تحديث الصفحة
const H=store('lammah-host'),M=store('lammah-me'),hc=location.hash.slice(1),fresh=x=>x&&Date.now()-x.at<3*36e5;
if(DEMO){store('lammah-name',DEMO[1]);if(DEMO[2])join(DEMO[2],uid(),DEMO[1]==='tv'?'':DEMO[1],DEMO[1]==='tv');else host()}
else if(fresh(H)&&H.R.code===hc)host(H.R);else if(fresh(M)&&M.code===hc)join(M.code,M.tk,M.name,M.scr);else home();
}
