import os
from playwright.sync_api import sync_playwright as P
u='http://localhost:8123/?net=local'
with P() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME"));c=b.new_context(viewport={'width':390,'height':780});er=[]
    # «المندس» موقوفة في الموقع. نشغلها هنا بس لأنها أقصر طريق يختبر الغرفة: السر، التصويت، التخطي، الطلوع، الإخراج
    c.route('**/data.js',lambda r:r.fulfill(content_type='text/javascript',body=open(os.path.dirname(os.path.abspath(__file__))+'/../data.js',encoding='utf-8').read().replace("'sound','dakheel'];","'sound'];").replace("g.far=['fake',","g.far=['dakheel','fake',")))
    def page(n):
        g=c.new_page();g.set_default_timeout(5000);g.add_init_script("for(const m of['getItem','setItem','removeItem']){const o=Storage.prototype[m];Storage.prototype[m]=function(k,v){return o.call(this,'%s:'+k,v)}}"%n);g.on('pageerror',lambda e:er.append((n,e.stack[:300])));return g
    a=page('a');a.goto(u);a.fill('#nm','نورة');a.click('[data-do=open]');a.wait_for_selector('#lob');code=a.inner_text('.tick .code5');pg=[a]
    print('alone:',a.inner_text('.pickhead h2'),a.locator('.poster:not([disabled])').count())
    for n in['سارة','فهد','خالد']:
        g=page(n);g.goto(u+'#'+code);g.fill('#nm',n);g.click('#jf .btn');g.wait_for_selector('#lob');pg.append(g)
    tv=page('tv');tv.goto(u+'#'+code);tv.click('[data-do=tv]');tv.wait_for_selector('.code5');W=lambda t=250:a.wait_for_timeout(t);W()
    print([x.inner_text('.pickhead h2') for x in pg],'enabled',[x.locator('.poster:not([disabled])').count() for x in pg])
    def menu(x,k):x.click('[data-do=menu]');x.click(f'.menu [data-m={k}]');W()
    a.click('.tabs [data-v=far]');a.click(".poster:has(h2:text-is('المندس'))");W();[ (x.click('[data-a="!ready"]'),W(120)) for x in pg];W()
    words=[x.inner_text('.ft') for x in pg];print('one impostor',words.count('أنت المندس'),'same word',len(set(words)))
    [(x.click('[data-a=ok]'),W(120)) for x in pg];W()
    for q in range(8):
        if not a.locator('.say input').count():break
        for i,x in enumerate(pg):
            x.fill('.say input','سر'+chr(0x628+q)+'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'[(q*4+i)%28]*2);x.click('.say .btn');W(250)
            if i<3:print('leak' if any('سر'+chr(0x628+q)+'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'[(q*4+i)%28]*2 in y.inner_text('#stage') for y in pg if y is not x) else 'hidden',end=' ')
        W(300);print('revealed',[y.locator('.hints li').count() for y in pg]);[(x.click('[data-a=ok]'),W(120)) for x in pg];W()
    imp=words.index('أنت المندس');nm=['نورة','سارة','فهد','خالد']
    pg[0].click('[data-peek]');print('peek',pg[0].inner_text('[data-peek]')==words[0])
    for i,x in enumerate(pg):x.click(f'[data-a=accuse]:has-text("{nm[imp] if i!=imp else nm[(imp+1)%4]}")');W(150)
    W();print('guess screen',pg[imp].locator('[data-a=guess]').count(),'tv',tv.inner_text('#stage').replace('\n',' ')[:50]);pg[imp].locator('[data-a=guess]').first.click();W(300);print('scores',pg[0].inner_text('.score').replace('\n',' '))
    # تخطي بالأغلبية
    [(x.click('[data-a="!ready"]'),W(120)) for x in pg];W();menu(pg[1],'skip');print('others see',[x.locator('#hb').inner_text().replace('\n',' ') for x in pg[:1]]);pg[0].click('#hb button');W();pg[2].click('#hb button');W(300);print('skipped',pg[3].inner_text('#stage')[:14])
    # الطلوع من اللعبة والرجوع لها يشتغلون (انكسر مرة لأن DO.out انحذف)
    menu(pg[3],'out');W(400);assert pg[3].locator('[data-a="!in"]').count()==1,'leave game';pg[3].click('[data-a="!in"]');W(400);assert pg[3].locator('[data-a="!in"]').count()==0,'back in game';print('leave game and back OK')
    # اللي فتح الغرفة يطلع
    menu(a,'leave');a.click('dialog [value=y]');W(1500);r=pg[1:];print('creator left',a.locator('#jf').count(),'others alive',[x.locator('#stage .blk').count()>0 for x in r],tv.locator('#stage .blk').count()>0)
    [(x.click('[data-a="!ready"]'),W(120)) for x in r if x.locator('[data-a="!ready"]').count()];W(300);print('round 3',r[2].inner_text('#ttl'),'|',[x.locator('[data-a=ok]').count() for x in r])
    r[1].reload();W(900);r[0].on('dialog',lambda d:d.accept());r[0].reload();W(4000);print('reload both',[x.locator('#stage .blk').count()>0 for x in r])
    # إخراج: اثنين ضد واحد
    menu(r[0],'who') if False else None
    r[0].click('[data-do=menu]');r[0].click('.menu [data-m=who]');r[0].click('.menu [data-m=kick]:has-text("خالد")');W(300);print('kick prompt',r[1].inner_text('#hb').replace('\n',' '),'target sees',r[2].locator('#hb').count());r[1].click('#hb button');W(900);print('kicked',r[2].locator('#jf').count())
    r[0].click('[data-do=menu]');r[0].click('.menu [data-m=x]')
    menu(r[1],'msg');r[1].fill('dialog textarea','العشا جاهز');r[1].click('dialog [value=y]');W(1200);print('msg',r[0].locator('#msg').count(),tv.locator('#msg').count());print('w',[x.evaluate('document.documentElement.scrollWidth') for x in r[:2]],'ERR',er)
    # الغرف العشوائية: أول واحد يفتح غرفة، والثاني يدخل عنده، وتبدأ لحالها
    c2=b.new_context(viewport={'width':390,'height':780})
    def seek(n,g):
        x=c2.new_page();x.set_default_timeout(6000);x.on('pageerror',lambda e:er.append((n,e.stack[:300])));x.add_init_script("for(const m of['getItem','setItem','removeItem']){const o=Storage.prototype[m];Storage.prototype[m]=function(k,v){return o.call(this,'%s:'+k,v)}}"%n);x.goto(u);x.fill('#nm',n);x.click('.tabs [data-v=far]');x.click(f'.poster[data-v={g}]');x.click('[data-g=rand]');return x
    s1=seek('هند','koora');s1.wait_for_selector('.pubw',timeout=9000);s2=seek('ليان','koora');s2.wait_for_selector('.pubw',timeout=9000);s1.wait_for_timeout(500)
    print('random',[x.locator('.people li').count() for x in(s1,s2)],s1.inner_text('.pubw').replace('\n',' '),'code shown',s1.locator('.code5').count())
    s1.click('[data-do=menu]');print('no msg/cus',s1.locator('.menu [data-m=msg],.menu [data-m=cus]').count());s1.click('.menu [data-m=x]')
    # اثنين يدورون بنفس اللحظة: لازم يلقون بعض
    s3=seek('جود','draw');s4=seek('تالا','draw');[x.wait_for_selector('.pubw',timeout=9000) for x in(s3,s4)]
    for _ in range(40):
        if all(x.locator('.people li').count()==2 for x in(s3,s4)):break
        s3.wait_for_timeout(400)
    print('same moment',[x.locator('.people li').count() for x in(s3,s4)])
    s1.wait_for_selector('#stage',timeout=20000);print('auto start',s1.inner_text('#ttl'),s2.locator('#stage').count());print('ERR',er)
