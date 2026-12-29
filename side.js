'use strict';
// القائمة الجانبية (على اليسار): الحساب، الاشتراك، الإعدادات، قوائم الألعاب، وخيارات الغرفة. x يعطيها app.js
function SIDE(x){
 const{esc,store}=x,n=v=>num(v);let d=null,page='main';
 const row=(k,t,i,sub='',c='',at='')=>`<button type="button" class="mi ${c}" data-m="${k}" ${at}>${i}<span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
 const nav=(k,t,i,sub)=>row(k,t,ic(i),sub).replace('</button>',ic('fwd','go')+'</button>');
 const head=(t,back)=>`<header>${back?`<button type="button" data-m="main" aria-label="رجوع">${ic('fwd')}</button>`:logo()}<h2>${t}</h2><button type="button" data-m="x" aria-label="سكّر القائمة">${ic('kick')}</button></header>`;
 const sw=(k,t,i,on,sub)=>`<button type="button" class="mi" role="switch" aria-checked="${on}" data-m="${k}">${ic(i)}<span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><i class="sw"></i></button>`;
 const list=far=>G.filter(g=>!!g.far===far).map(g=>`<details class="gl"><summary>${art(g.id)}<span><b>${g.h}</b><small>${g.t}</small></span></summary><ol>${(RULE[g.id]||g.r).map(r=>`<li>${esc(r)}</li>`).join('')}</ol>${far&&!x.st().role?`<button type="button" class="btn" data-m="rand" data-x="${g.id}">${ic(x.plus()?'world':'lock')}العب مع ناس عشوائي</button>`:''}</details>`).join('');
 const PG={
 main(){const s=x.st(),v=s.V||{},room=!!s.role&&!!s.V,play=s.role==='play',o=(v.ps||[]).filter(p=>p.id!==v.me&&p.on),pub=!!v.pub;
  return head('<span class="brand">لمّة</span>')+row('me',esc(store('lammah-name')||'حسابك'),avatar(x.face()),'الحساب','who')
  +nav('plus','الاشتراك','plan',x.plus()?'مفتوح لك في التجربة':'غرف عشوائية')+nav('set','الإعدادات','set')
  +`<h3>الألعاب</h3>`+nav('near','ألعاب الجمعات','near','وأنتم مع بعض، أو في مكالمة')+nav('far','كل واحد ببيته','far','وتنفع للجمعات بعد')
  +(room?`<h3>الغرفة <bdi>${esc(s.code)}</bdi></h3>${DEMO&&!DEMO[2]&&v.lob?`<div class="stepx"><p>عدد اللاعبين</p>${x.step()}</div>`:''}${DEMO?'':row('share','أرسل رابط الدخول',ic('share'))}${play&&v.t&&!v.out?row('out','اطلع من اللعبة',ic('out')):''}${play&&v.sk?row('skip',v.sk[2]?'تراجع عن التخطي':'أبي نتخطى الجولة',ic('skip')):''}${play&&!pub?row('cus','أضف كلامك للألعاب',ic('cus'))+row('msg','رسالة للكل',ic('msg')):''}${play&&o.length>1?row('who','إخراج لاعب',ic('who')):''}${row('leave','اطلع من الغرفة كلها',ic('leave'),'','bad')}`:'')},
 me(){const f=x.face(),s=store('lammah-stats')||{g:0,w:0},v=x.st().V,took=(v?.ps||[]).filter(p=>p.id!==v.me).map(p=>p.f);
  return head('الحساب',1)+`<label for="snm">اسمك<input class="field" id="snm" maxlength="14" autocomplete="nickname" value="${esc(store('lammah-name')||'')}" placeholder="نورة"></label><h3>قطعتك</h3><div class="pcs" role="group" aria-label="قطعتك">${PIECE.map((_,i)=>`<button type="button" data-m="face" data-x="${i}" aria-label="قطعة ${n(i+1)}" aria-pressed="${i===f}" ${took.includes(i)?'disabled':''}>${avatar(i)}</button>`).join('')}</div><h3>لعبك على هالجوال</h3><dl class="stat"><div><dt>ألعاب</dt><dd>${n(s.g)}</dd></div><div><dt>كؤوس</dt><dd>${n(s.w)}</dd></div></dl><p class="note">حسابك محفوظ في هالجوال بس، وما يحتاج تسجيل. تسجيل الدخول بيجي مع الاشتراك.</p>`},
 plus(){return head('الاشتراك',1)+`<div class="plus6">${ic('plan')}<h2>اشتراك لمّة</h2><ul><li>${ic('ok')}غرف عشوائية: تلعب مع ناس ما تعرفهم، متى ما تبي.</li><li>${ic('ok')}${n(G.filter(g=>g.far).length)} ألعاب تنلعب من بيتك.</li></ul></div><p class="note">${DEMO?'هذي تجربة، فالغرف العشوائية مفتوحة لك، واللي تلعب معهم كمبيوتر.':'الاشتراك ما بدأ للحين، والسعر ما تحدد. اللعب مع ربعك بالكود شغال بدونه.'}</p>${x.plus()&&!x.st().role?`<button type="button" class="btn" data-m="rand">${ic('world')}جرّب غرفة عشوائية</button>`:`<button type="button" class="btn alt" data-m="far">شوف ألعابها</button>`}`},
 set(){const c=x.cfg();return head('الإعدادات',1)+sw('mute','الصوت',c.mute?'off':'on',!c.mute)+(navigator.vibrate?sw('vib','الاهتزاز','phone',!c.novib):'')+sw('awake','خل الشاشة شغالة','eye',!c.nowake,'ما تنطفي وأنتم تلعبون')+sw('calm','تقليل الحركة','thin',!!c.calm)+`<h3>أكثر</h3><a class="mi" style="text-decoration:none" href="one.html">${ic('phone')}<span><b>جوال واحد يدور بينكم</b><small>إذا ما عندكم إلا جوال</small></span></a>${x.st().role?'':row('wipe','امسح بياناتي من هالجوال',ic('trash'),'الاسم والقطعة والكؤوس','bad')}`},
 near(){return head('ألعاب الجمعات',1)+`<p class="note">أحلى شي وأنتم في مكان واحد أو في مكالمة: فيها كلام، أو فرق، أو أسئلة عن بعض.</p>`+list(false)},
 far(){return head('كل واحد ببيته',1)+`<p class="note">تنفع في الجمعة وأنتم مع بعض، وتنفع إذا كل واحد في بيته. كل شي فيها ينكتب أو ينرسم.</p>`+(x.st().role?'':row('rand','غرفة عشوائية',ic(x.plus()?'world':'lock'),x.plus()?'ندخلك مع ناس يلعبون الحين':'للمشتركين','who'))+list(true)},
 who(){const v=x.st().V||{};return head('إخراج لاعب',1)+`<p class="note">ما يطلع إلا إذا وافق أغلب الموجودين.</p>`+(v.ps||[]).filter(p=>p.id!==v.me&&p.on).map(p=>row('kick',esc(p.n),avatar(x.pf(p)),'','',`data-x="${p.id}"`)).join('')}};
 const draw=(p=page)=>{page=p;d.innerHTML=PG[p]();d.scrollTop=0;const f=d.querySelector('#snm');if(f)f.onchange=()=>x.rename(f.value)};
 return{refresh(){if(d&&page==='main')draw()},open(p='main'){if(d)return;d=document.createElement('dialog');d.className='side menu';d.setAttribute('aria-label','القائمة');
  d.onclick=e=>{if(e.target===d)return d.close();const b=e.target.closest('[data-m]');if(!b||b.disabled)return;const k=b.dataset.m,v=b.dataset.x;
   if(k==='me'||k==='plus'||k==='set'||k==='near'||k==='far'||k==='who'||k==='main')return draw(k);
   if(k==='face'){x.setFace(+v);return draw('me')}
   if(['mute','vib','awake','calm'].includes(k)){x.toggle(k);return draw('set')}
   if(k==='step'){x.addPlayer(+v);return}
   d.close();if(k==='rand')x.random(v||null);else if(k==='wipe')x.wipe();else if(k==='skip')x.act('!skip');else if(k==='kick')x.act('!kick',v);else if(k!=='x')x.DO[k]()};
  d.onclose=()=>{const f=d.querySelector('#snm');if(f)x.rename(f.value);d.remove();d=null;page='main'};document.body.append(d);d.showModal();draw(p)}}}
