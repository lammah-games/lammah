'use strict';
// القنوات: Supabase Realtime Broadcast. المفتاح العام مصمم ينحط في المتصفح، وما يفتح أي جدول.
const SB_URL='https://msfofyjvnxybfyfxoebe.supabase.co',SB_KEY='sb_publishable_SeVWcEo7fuTRI6CFdpbcOw_LdYQQmZq';
// صفحة التجربة demo.html تفتح عدة شاشات في صفحة وحدة، واسم الإطار demo:الاسم:الكود
const DEMO=window.name.startsWith('demo:')?window.name.split(':'):null;
// المتصفح يبطّئ مؤقتات الإطارات المخفية، فالتجربة تاخذ الوقت من الصفحة الأم
if(DEMO){let n=0;const T=new Map(),add=(f,t,every)=>{T.set(++n,{f,at:Date.now()+(+t||0),every:every&&Math.max(50,+t||0)});return n};
 window.setTimeout=(f,t,...a)=>add(()=>f(...a),t);window.setInterval=(f,t,...a)=>add(()=>f(...a),t,true);window.clearTimeout=window.clearInterval=i=>{T.delete(i)};
 addEventListener('message',e=>{if(e.source!==parent||e.data?.demo!=='tick')return;const now=Date.now();for(const[i,x]of[...T])if(T.has(i)&&x.at<=now){if(x.every)x.at=now+x.every;else T.delete(i);x.f()}})}
const LOCAL=!!DEMO||location.search.includes('net=local'); // للتجربة بين تبويبات نفس المتصفح بدون سيرفر
const sb=LOCAL?null:supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const gone={}; // قنوات تتقفل. المكتبة ترجّع القناة القديمة لو انطلب نفس الاسم قبل ما يكتمل القفل
function channel(topic,on,status=()=>{}){
 if(DEMO){const h=e=>{if(e.source===parent&&e.data?.t===topic)on(e.data.m)};addEventListener('message',h);setTimeout(()=>status(true));return{send:m=>parent.postMessage({t:topic,m:JSON.parse(JSON.stringify(m))},'*'),close:()=>removeEventListener('message',h)}}
 if(LOCAL){const c=new BroadcastChannel(topic);c.onmessage=e=>on(e.data);setTimeout(()=>status(true));return{send:m=>c.postMessage(JSON.parse(JSON.stringify(m))),close:()=>c.close()}}
 let ok=false,q=[],closed=false,c=null;
 const put=m=>c.send({type:'broadcast',event:'m',payload:m});
 const open=()=>{if(closed)return;c=sb.channel(topic,{config:{broadcast:{self:false}}});c.on('broadcast',{event:'m'},m=>{if(!closed)on(m.payload)}).subscribe(s=>{if(closed)return;ok=s==='SUBSCRIBED';status(ok,s);if(ok){q.forEach(put);q=[]}})};
 gone[topic]?gone[topic].then(open):open();
 return{send:m=>{if(ok)put(m);else{q.push(m);q=q.slice(-30)}},close:()=>{if(closed)return;closed=true;if(!c)return;const x=gone[topic]=sb.removeChannel(c).catch(()=>{}).then(()=>{if(gone[topic]===x)delete gone[topic]})}}}
const countRoom=()=>{if(!LOCAL)sb.rpc('room_opened').then(()=>{},()=>{})};
