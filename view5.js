'use strict';
// رسم بلوكات الألعاب الخمس. كل نص يمر على esc. ترجع بلوكات تنضاف إلى B في app.js
function VIEW5({app,esc,face,ic,act,beep,end}){
 document.body.insertAdjacentHTML('beforeend',WIT.DEFS); // طبقات الضو والظل اللي تستعملها صور «الشاهد»
 const J=v=>esc(JSON.stringify(v??null)),F=l=>l?.length?`<em>${l.slice(0,5).map(n=>face(n)).join('')}${l.length>5?`<i>+${num(l.length-5)}</i>`:''}</em>`:'';
 const map=x=>{const own=k=>x.o[k]??'n',can=k=>x.can.includes(k);
  return`<svg class="map" viewBox="-6 -6 742 616" role="group" aria-label="خريطة المناطق"><g class="sh">${REGS.map(k=>`<path d="${MAP[k][1]}"/>`).join('')}</g>${REGS.map(k=>`<path d="${MAP[k][1]}" class="r o${own(k)} ${can(k)?'can':''} ${x.me===k?'sel':''} ${x.hot.includes(k)?'last':''}" ${can(k)?`data-a="v" data-v="${J(k)}"`:''}/>`).join('')}<path d="M150 494L224 466M160 572L262 566" class="ln"/>${REGS.map(k=>{const[a,b]=LB[k],m=(x.c.includes(k)?'<tspan class="cap">★</tspan> ':'')+(x.q.includes(k)?'؟ ':''),n=x.v[k]?.length;
   return`<g class="lb"><text x="${a}" y="${b}">${m}${k==='northern-borders'?'الشمالية':MAP[k][0]}</text><g transform="translate(${a-VAL[k]*8+8} ${b+15})">${Array.from({length:VAL[k]},(_,i)=>`<circle cx="${i*16}" r="5.500"/>`).join('')}</g>${x.f.includes(k)?`<path class="wall" transform="translate(${a-20} ${b-54})" d="M0 26V4H8V10H16V4H24V10H32V4H40V26Z"/>`:''}${n?`<g class="vt" transform="translate(${a+46} ${b-30})"><circle r="17"/><text y="9">${num(n)}</text></g>`:''}</g>`}).join('')}</svg>`};
 const step5=x=>x<100?5:x<500?10:x<2000?50:100,amt=f=>parseInt(latin(f.querySelector('.field').value).replace(/\D/g,''),10)||0;
 const at5=(f,x)=>{const a=+f.dataset.lo,b=+f.dataset.hi;return b>a?Math.round(1000*Math.sqrt(Math.max(0,Math.min(1,(x-a)/(b-a))))):1000};
 // كل ما تغيّر الرقم أو تغيّر السعر من السيرفر: نرفع اللي أقل من المطلوب، ونحدّث الزر
 const soom=(f,x,from)=>{const lo=+f.dataset.lo,hi=+f.dataset.hi,me=f.dataset.me==='1',i=f.querySelector('.field'),r=f.querySelector('[type=range]'),b=f.querySelector('.btn'),typing=from==='type'||(from==='sync'&&document.activeElement===i);x??=amt(f);
  if(!typing){x=Math.max(Math.min(lo,hi),Math.min(hi,x));i.value=num(x)}if(from!=='drag')r.value=at5(f,x);r.style.setProperty('--p',r.value/10+'%');
  const poor=hi<lo,ok=!me&&!poor&&x>=lo&&x<=hi;r.disabled=poor;b.disabled=!ok;const t=poor?'فلوسك ما تكفي':me?'السعر عليك، انتظر':x<lo?`أقل شي ${num(lo)}`:x>hi?`معك ${num(hi)} بس`:x===hi?`كل فلوسي! ${num(x)} ريال`:f.dataset.a5==='env'?`حط ${num(x)} في الظرف`:`أزايد بـ${num(x)} ريال`;if(b.textContent!==t)b.textContent=t;
  const s=f.querySelectorAll('p span');s[0].textContent=poor?'':`أقل شي ${num(lo)}`;s[1].textContent=`معك ${num(hi)}`};
 app.addEventListener('sync',e=>{if(e.target.matches('.soom5'))soom(e.target,null,'sync')});
 app.addEventListener('input',e=>{const f=e.target.closest('.soom5');if(!f)return;if(e.target.type==='range'){const a=+f.dataset.lo,b=+f.dataset.hi,q=(e.target.value/1000)**2,x=a+(b-a)*q,s=step5(x);soom(f,+e.target.value>=1000?b:+e.target.value<=0?a:Math.round(x/s)*s,'drag')}else{const i=e.target,c=i.selectionStart,v=i.value.replace(/[0-9]/g,d=>num(+d));if(v!==i.value){i.value=v;i.setSelectionRange(c,c)}soom(f,null,'type')}});
 app.addEventListener('focusin',e=>{if(e.target.matches('.soom5 .field'))e.target.select()});
 // الكيبورد إذا تسكّر وقت الضغطة تتحرك الشاشة وتضيع الضغطة، فالأزرار ما تاخذ التركيز
 app.addEventListener('mousedown',e=>{if(e.target.closest('.soom5 button'))e.preventDefault()});
 app.addEventListener('focusout',e=>{const f=e.target.closest('.soom5');if(f&&e.target.matches('.field'))setTimeout(()=>f.isConnected&&soom(f),150)});
 // «السعر ينزل»: كل جوال يحسب السعر من الوقت الباقي، والمحرك يحسم وقت الضغطة
 let was=0;setInterval(()=>{const e=app.querySelector('.drop5');if(!e){was=0;return}const x=drop5(+e.dataset.top,(end()-Date.now())/+e.dataset.t),b=e.querySelector('.price5 b'),t=num(x),m=e.querySelector('.btn');if(b.textContent!==t){b.textContent=t;if(was&&x<was)beep(300+x/12%500,.03,.05)}was=x;if(m){const no=+e.dataset.cash<x;if(m.disabled!==no)m.disabled=no;const l=no?'غالي عليك':'لي!';if(m.textContent!==l)m.textContent=l}},100);
 const KN=['الأحمر','الأزرق','عادية','القنبلة'],call=['تري!','دوي','أونا'];
 // «أونا، دوي، تري» والشريط تحت السعر، من ساعة الجوال نفسه
 let said=-1;setInterval(()=>{const e=app.querySelector('.call');if(!e)return;const l=end()-Date.now(),i=e.dataset.on==='1'?l<700?0:l<1700?1:l<2700?2:-1:-1,t=i>=0?call[i]:e.dataset.on==='1'?'مين يزيد؟':'مين يفتح؟';if(e.firstChild.textContent!==t)e.firstChild.textContent=t;e.classList.toggle('last',i===0);if(i!==said){said=i;if(i>=0)beep([330,620,520][i],i?.08:.3,.15)}},120);
 app.addEventListener('click',e=>{
  const k=e.target.closest('.find [data-k]');if(k){const b=k.closest('.find');if(b._d)return;b._d=1;k.classList.add('me');act('ch',k.dataset.k);return}
  const u=e.target.closest('[data-nud]');if(u){const g=u.closest('form'),x=amt(g);soom(g,x+u.dataset.nud*step5(x-(u.dataset.nud<0?1:0)));return}
  const s=e.target.closest('[data-step]'),f=s?.closest('form');if(s){f._man=1;setN(f,+f.dataset.n+ +s.dataset.step);return}
  const w=e.target.closest('.wb [data-own]');if(w){const f=app.querySelector('.clue5');if(!f)return;w.classList.toggle('aim');if(!f._man)setN(f,app.querySelectorAll('.wb .aim').length||1)}});
 const setN=(f,n)=>{n=Math.max(1,Math.min(+f.dataset.max,n));f.dataset.n=n;f.querySelector('output').textContent=num(n)};
 app.addEventListener('submit',e=>{const f=e.target;if(!f.matches('.soom5'))return;e.preventDefault();const x=amt(f);if(f.busy||f.querySelector('.btn').disabled)return;f.busy=1;setTimeout(()=>f.busy=0,500);f.querySelector('.field').blur();act(f.dataset.a5,x)});
 app.addEventListener('submit',e=>{const f=e.target;if(!f.matches('.clue5'))return;e.preventDefault();const i=f.querySelector('input'),v=i.value.trim();if(!v){i.focus();return}act('clue',[v,+f.dataset.n])});
 return{
  q:t=>`<div class="q5">${esc(t)}</div>`,map,
  duel:(l,w)=>`<div class="duel5">${l.map(([n,t],i)=>`<b class="t${i}">${num(n)}<small>${esc(t)}</small></b>`).join('')}<i style="--w:${w}%"></i></div>`,
  idc:(t,h,s)=>`<div class="idc5 t${t}"><b>${esc(h)}</b>${s?`<span>${esc(s)}</span>`:''}</div>`,
  asks:(a,l,me)=>`<div class="asks">${l.map(([v,t,st,f])=>`<button class="btn ${st}" ${a?`data-a="${esc(a)}" data-v="${J(v)}"`:''} aria-pressed="${me===v}" ${!a||['no','off'].includes(st)?'disabled':''}><span>${esc(t)}</span>${F(f)}</button>`).join('')}</div>`,
  chips:(a,l,me)=>`<div class="chips5">${l.map(([v,t,s,o,f])=>`<button class="${o>=0?'t'+ +o:''}" data-a="${esc(a)}" data-v="${J(v)}" aria-pressed="${me===v}">${esc(t)}${s?`<small>${esc(s)}</small>`:''}${F(f)}</button>`).join('')}</div>`,
  cards:(a,l,me)=>`<div class="cards5">${l.map(([v,t,s,ok,f])=>`<button data-a="${esc(a)}" data-v="${J(v)}" aria-pressed="${me===v}" ${ok?'':'disabled'}><b>${esc(t)}</b>${esc(s)}${F(f)}</button>`).join('')}</div>`,
  near:([V,r])=>{const l=[...V.filter(x=>x!=null),r],a=Math.min(...l),b=Math.max(...l),x=v=>12+76*(b-a?(v-a)/(b-a):.5);return`<div class="near5">${V.map((v,i)=>v==null?'':`<i class="t${i}" style="--x:${x(v)}%"><b>${num(v)}</b>${TEAMS[i]}</i>`).join('')}<i class="an" style="--x:${x(r)}%"><b>${num(r)}</b>الجواب</i></div>`},
  wb:(l,a,me,hot,own)=>`<div class="wb">${l.map(([w,t,u,f],i)=>`<button class="${t>=0?'k'+ +t:''} ${u?'up':''} ${i===hot?'hot':''}" ${a&&!u?`data-a="${esc(a)}" data-v="${i}"`:own&&!u?'data-own':'disabled'} aria-pressed="${me===i}" aria-label="${esc(w)}${t>=0?'، '+KN[t]:''}"><span>${esc(w)}</span>${F(f)}</button>`).join('')}</div>`,
  lg:()=>`<p class="lg5">${KN.map((t,i)=>`<i class="k${i}"></i>${t}`).join('')}</p>`,
  clue:(t,w,n,who)=>`<div class="clue t${t}">${face(who)}<p><small>تلميح ${esc(who)}</small><b>${esc(w)}</b></p><strong>${num(n)}</strong></div>`,
  cluein:m=>`<form class="clue5" data-n="1" data-max="${+m}"><p>كلمة وحدة تجمع كلماتكم. اضغط اللي تقصده وينحسب العدد.</p><div><input class="field" maxlength="18" autocomplete="off" autocorrect="off" enterkeyhint="send" placeholder="تلميحك" aria-label="التلميح"><span class="stp"><button type="button" data-step="1" aria-label="زيد">+</button><output aria-label="كم كلمة">١</output><button type="button" data-step="-1" aria-label="نقّص">−</button></span></div><button class="btn">عطهم التلميح</button></form>`,
  team5:(t,l)=>`<div class="team5"><h3>رأي فريقك ${TEAMS[t]}</h3><div>${l.map(([n,w])=>`<p>${face(n)}<span><small>${esc(n)}</small><b>${w?esc(w):'يفكر…'}</b></span></p>`).join('')}</div></div>`,
  logs:l=>`<ul class="log5">${l.map(([t,c,n])=>`<li class="t${t}">${esc(c)} ${num(n)}</li>`).join('')}</ul>`,
  lot:(k,n,c)=>`<div class="lot ${esc(c||'')}"><svg viewBox="0 0 140 110" role="img" aria-label="${esc(n)}"><ellipse cx="70" cy="98" rx="56" ry="8" fill="#0002"/>${LOT[k]||''}</svg>${c==='s'?'':`<h2>${esc(n)}</h2>`}</div>`,
  tip:(t,l)=>`<div class="tip5"><small>${esc(t)}</small>${l.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`,
  val:(v,up,s)=>`<div class="val5 ${up?'up':'dn'}"><b>${num(v)} ريال</b><p>${esc(s)}</p></div>`,
  price:(p,w,me)=>`<div class="price5 ${me?'me':''}"><small>${face(w)}${esc(w)}</small><b>${num(p)}</b><span>ريال</span></div>`,
  call:on=>`<div class="call" data-on="${+on}"><b>${on?'مين يزيد؟':'مين يفتح؟'}</b></div>`,
  way:(k,t,s)=>`<div class="way5 w${esc(k)}"><b>${esc(t)}</b><span>${esc(s)}</span></div>`,
  // السوم: يسحب المؤشر أو يكتب الرقم أو زايد وناقص. الرقم عنده لين يضغط، وما يضيع إذا تغيّر السعر
  soom:(a,lo,hi,me)=>`<form class="soom5" data-keep data-a5="${esc(a)}" data-lo="${+lo}" data-hi="${+hi}" data-me="${+me}"><div class="amt5"><button type="button" data-nud="1" aria-label="زيد">+</button><label><input class="field" inputmode="numeric" maxlength="8" autocomplete="off" enterkeyhint="send" aria-label="سعرك"><span>ريال</span></label><button type="button" data-nud="-1" aria-label="نقّص">−</button></div><input type="range" min="0" max="1000" step="1" value="0" aria-label="اسحب لسعرك"><p><span></span><span></span></p><button class="btn"></button></form>`,
  drop:(top,T,cash)=>`<div class="drop5" data-keep data-top="${+top}" data-t="${+T}" data-cash="${+cash}"><div class="price5"><small>السعر الحين</small><b></b><span>ريال</span></div>${cash>=0?'<button class="btn" data-a="mine">لي!</button>':''}</div>`,
  talk:l=>`<div class="talk5">${l.map(([a,t,ok])=>`<button data-a="${esc(a)}" ${ok?'':'disabled'}>${esc(t)}</button>`).join('')}</div>`,
  seats:l=>`<ul class="seats5 ${l.length>8?'many':''}">${l.map(([n,m,hi,out,say,sl])=>`<li class="${hi?'hi':''} ${out?'out':''}">${face(n)}<span>${esc(n)}${sl?' (البايع)':''}</span><b>${esc(m)}</b>${say?`<q>${esc(say)}</q>`:''}</li>`).join('')}</ul>`,
  stack:(a,l)=>`<div class="stack5">${l.map(([v,t])=>`<button class="btn alt" data-a="${esc(a)}" data-v="${J(v)}">${esc(t)}</button>`).join('')}</div>`,
  joker:(a,t,on)=>`<button class="joker5" data-a="${esc(a)}" aria-pressed="${!!on}">${esc(t)}</button>`,
  grps:l=>`<div class="grps5">${l.map(([t,by,me],i)=>`<div class="${me?'me':''}" style="--i:${l.length-1-i}"><b>${esc(t)}</b><span>${by.slice(0,8).map(n=>face(n)).join('')}</span><small>${by.length>1?num(by.length):esc(by[0])}</small></div>`).join('')||'<p>محد كتب شي!</p>'}</div>`,
  scene:(n,S,mode,hit)=>`<div class="photo5 ${mode===1?'find':''} " data-hit="${mode?'':esc(hit||'')}">${WIT.list[n].draw(S)}</div>`,
  line:(l,a,me,ok)=>`<div class="line5">${l.map((x,i)=>`<button ${a?`data-a="sus" data-v="${i}"`:'disabled'} class="${ok>=0?i===ok?'ok':i===me?'no':'':i===me?'me':''}" aria-label="${esc(x.h)}، لبس ${esc(x.c)}"><svg viewBox="-29 -153 58 159">${WIT.man(0,0,x)}</svg><b>${num(i+1)}</b></button>`).join('')}</div>`,
  logq:l=>`<ul class="logq">${l.map(([q,a,n])=>`<li><span>${esc(q)}</span><b>${esc(a)}</b><small>${n?`${num(n)} صح`:'محد'}</small></li>`).join('')}</ul>`}}
// يحدّث البلوك مكانه بدون ما يبدّل الأزرار، عشان ما تضيع الضغطة إذا تغيّر شي بنفس اللحظة
const MORPH5=['map','asks','chips','cards','wb','team5','price','call','soom','drop','talk','seats','joker','duel'];
const morph5=(a,b)=>{if(a.nodeName!==b.nodeName){a.replaceWith(b);return}if(a.nodeType!==1){if(a.data!==b.data)a.data=b.data;return}for(const{name}of[...a.attributes])if(!b.hasAttribute(name))a.removeAttribute(name);for(const{name,value}of[...b.attributes])if(a.getAttribute(name)!==value)a.setAttribute(name,value);if('keep'in a.dataset){a.dispatchEvent(new Event('sync',{bubbles:true}));return}const A=[...a.childNodes];[...b.childNodes].forEach((n,i)=>A[i]?morph5(A[i],n):a.append(n));A.slice(b.childNodes.length).forEach(n=>n.remove())};
