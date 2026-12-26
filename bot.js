'use strict';
// للتجربة demo.html فقط: سارة وفهد يلعبون لحالهم. إذا لمست شاشة واحد منهم تصير أنت اللي يلعب بداله
{
const C=(x,y,r,c='#2a1210',w=.014,a=0,b=1)=>{const p=[];for(let i=0;i<=30;i++){const t=(a+(b-a)*i/30)*Math.PI*2;p.push(x+Math.cos(t)*r,y+Math.sin(t)*r)}return{c,w,p}},
 K='#2a1210',R='#cc2d1c',U='#1763c6',N='#2b8a3e',Y='#ffc42b',O='#8a4b22',l=(c,...p)=>({c,w:.016,p});
const PIC={
'بيت':[l(K,.25,.85,.25,.45,.75,.45,.75,.85,.25,.85),l(R,.2,.47,.5,.2,.8,.47),l(O,.44,.85,.44,.63,.58,.63,.58,.85),l(U,.31,.53,.4,.53,.4,.62,.31,.62,.31,.53)],
'شمس':[C(.5,.5,.18,Y,.03),...[0,1,2,3,4,5,6,7].map(i=>{const t=i*Math.PI/4;return l(Y,.5+Math.cos(t)*.24,.5+Math.sin(t)*.24,.5+Math.cos(t)*.38,.5+Math.sin(t)*.38)})],
'سمكة':[C(.45,.5,.2,U),l(U,.64,.5,.84,.34,.84,.66,.64,.5),C(.36,.45,.02),l(U,.46,.42,.52,.5,.46,.58)],
'نخلة':[l(O,.48,.9,.5,.7,.52,.42),l(O,.55,.9,.56,.7,.55,.42),l(N,.53,.42,.38,.3,.2,.42),l(N,.53,.42,.68,.28,.86,.42),l(N,.53,.42,.44,.22,.3,.18),l(N,.53,.42,.62,.2,.76,.18),l(N,.53,.42,.53,.15),C(.48,.47,.025,O),C(.58,.47,.025,O)],
'سيارة':[l(R,.12,.65,.12,.5,.3,.48,.4,.33,.65,.33,.75,.48,.88,.52,.88,.65,.12,.65),C(.3,.68,.08),C(.7,.68,.08),l(U,.36,.47,.43,.37,.51,.37,.51,.47,.36,.47)],
'قطة':[C(.5,.52,.23),l(K,.31,.4,.3,.18,.44,.3),l(K,.69,.4,.7,.18,.56,.3),C(.42,.48,.025,N,.02),C(.58,.48,.025,N,.02),l(R,.47,.57,.53,.57,.5,.61,.47,.57),l(K,.3,.57,.12,.53),l(K,.3,.61,.12,.64),l(K,.7,.57,.88,.53),l(K,.7,.61,.88,.64)],
'آيسكريم':[l(O,.34,.48,.5,.88,.66,.48,.34,.48),C(.5,.35,.17,R,.02),l(O,.41,.48,.56,.73),l(O,.59,.48,.44,.73)],
'خيمة':[l(O,.12,.8,.5,.22,.88,.8,.12,.8),l(K,.5,.22,.42,.8),l(K,.5,.22,.6,.8),l(R,.5,.22,.5,.1,.62,.15,.5,.19)],
'مظلة':[C(.5,.45,.3,U,.018,.5,1),l(U,.2,.45,.8,.45),l(K,.5,.15,.5,.8,.46,.86,.4,.82)],
'ساعة':[C(.5,.5,.32),l(K,.5,.5,.5,.28),l(R,.5,.5,.66,.58),l(K,.5,.2,.5,.23),l(K,.5,.77,.5,.8),l(K,.2,.5,.23,.5),l(K,.77,.5,.8,.5)]};
L.draw=L.draw.filter(x=>PIC[x.q]);
if(DEMO[2]){ // نورة ما لها لاعب آلي، بس نفس كلمات الرسم
const A=demoApi,me=DEMO[1],pick=a=>a[rnd(a.length)],sec=(a,b)=>Date.now()+(a+Math.random()*(b-a))*1000;
let hand=false,key='',at=0,pen=0,said=[];
addEventListener('pointerdown',()=>{if(!hand){hand=true;parent.postMessage({demo:'hand'},'*')}},true);
const block=t=>A.view().b?.find(b=>b[0]===t);
const src=(g,q)=>L[g].find(x=>x.q===q);
function plan(){ // [مفتاح، تأخير من، إلى، فعل، يتكرر؟]
 const v=A.view();if(!v)return;
 if(v.lob){const top=Object.entries(v.lob.votes).sort((a,b)=>b[1]-a[1])[0];return top&&!v.lob.my?['v'+top[0],1.2,2.6,()=>A.act('vote',top[0])]:null}
 const q=(block('row')||block('h')||[])[1],btn=block('btn'),pk=block('pick'),pad=block('pad'),say=block('say');
 if(pad){const d=PIC[q];return d&&pen<d.length?['pad',.5,1.1,()=>A.stroke(d[pen++]),1]:null}
 if(say){
  if(src('top10',q)){const open=src('top10',q).r.filter((_,i)=>!block('slots')[1][i]);return['t10',6,13,()=>A.act('say',Math.random()<.75&&open.length?pick(open).split('~')[0]:pick(['اليونان','السويد','قطر','كينيا','حفر الباطن'])),1]}
  if(src('feud',q)){const open=src('feud',q).r.filter((_,i)=>!block('slots')[1][i]);return['fd'+v.k,4,8,()=>A.act('say',Math.random()<.65&&open.length?pick(open).split('~')[0]:pick(['ما أدري','كتاب','بلكونة']))]}
  if(src('gass',q)){const o=src('gass',q).r;return['gs'+q,4,9,()=>A.act('say',o[me==='سارة'?1:2]||'سر')]}
  if(block('watch')){const o=L.draw.map(x=>x.q).filter(x=>!said.includes(x));return['gw',8,15,()=>{const w=pick(o.length?o:['شي']);said.push(w);A.act('say',w)},1]}
  return}
 if(pk&&pk[3]==null){
  if(pk[1]==='again'){const f=pk[2].find(o=>o[1].includes('('));return f?['ag'+v.k,1,2,()=>A.act('again',f[0])]:null}
  if(pk[1]==='ans'){const g=src('koora',q)||src('gass',q),i=g?pk[2].find(o=>o[1]===g.r[0].split('~')[0]):null;return['an'+q,2.5,7,()=>A.act('ans',(i&&Math.random()<.5?i:pick(pk[2]))[0])]}
  return['pk'+pk[1]+v.k,2,5,()=>A.act(pk[1],pick(pk[2])[0])]}
 if(btn){pen=0;said=[];return btn[1]==='ready'&&block('peek')?['bt'+v.k,20,30,()=>A.act('ready')]:['bt'+btn[1]+v.k,1.5,3.5,()=>A.act(btn[1])]}}
setInterval(()=>{if(hand)return;const p=plan();if(!p){key='';return}if(p[0]!==key){key=p[0];at=sec(p[1],p[2]);return}if(Date.now()>=at){at=p[4]?sec(p[1],p[2]):Infinity;p[3]()}},250);
}
}
