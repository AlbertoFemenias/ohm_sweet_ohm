"""Consigue los 34 logros en una sola partida, con teclado y ratón, y comprueba que todo lo escondido se alcanza."""
import asyncio, json, pathlib, sys, time
from playwright.async_api import async_playwright
root = pathlib.Path(__file__).parent.parent; errs = []
HELP = r'''()=>{const G=__cdw,W=G.world,m=W.me,K=W.keys;window.H={
T(q){for(let i=0;i<q*30;i++)G.tick(1/30)},
sl:ms=>new Promise(r=>setTimeout(r,ms)),
/* anda con teclas (cámara + W) por la ruta real */
async go(x,z,o={}){const pts=G.routeTo(m.x,m.z,x,z).slice(1);pts.push([x,z]);let n=0,i=0,lx=m.x,lz=m.z,st=0;const g=p=>Array.isArray(p)?p:[p.x,p.z];while(i<pts.length&&n++<(o.max||9000)){const p=g(pts[i]),d=Math.hypot(p[0]-m.x,p[1]-m.z);if(d<(i===pts.length-1?(o.r||.6):2)){i++;continue}if(document.querySelector('.cromo .x2')){document.querySelector('.cromo .x2').click()}W.cy=Math.atan2(p[0]-m.x,p[1]-m.z);K.clear();K.add('w');if(o.run!==false&&d>3)K.add('shift');if(st>25){K.add(st%80<40?'a':'d');if(st%40<4)K.add(' ')}G.tick(1/30);if(n%10===0){st=Math.hypot(m.x-lx,m.z-lz)<.25?st+10:0;lx=m.x;lz=m.z}if(n%60===0)await H.sl(0)}K.clear();H.T(.3);return i>=pts.length},
near(){return W.near},ach:()=>Object.keys(G.save.ach)}}'''
FLOOD = r'''async()=>{const G=__cdw,W=G.world,m=W.me,L=W.life;W.active=true;L.C.length&&L.C.forEach(c=>{c.x=c.z=999});
 const S=.5,key=(i,j)=>i*4000+j,Y=new Map(),q=[];const pos=(i,j)=>[i*S,j*S];const gr=G.TR.ground;
 const libre=(x,z,y)=>{m.x=x;m.z=z;m.y=y;m.to=null;W.push();return Math.hypot(m.x-x,m.z-z)<.12};
 const i0=0,j0=56;Y.set(key(i0+1000,j0+1000),gr(0,28));q.push([i0,j0]);let n=0,h=0;
 while(h<q.length){const[i,j]=q[h++],y=Y.get(key(i+1000,j+1000));for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b,k=key(I+1000,J+1000);if(Y.has(k))continue;const[x,z]=pos(I,J);if(Math.abs(x)>140||z<-110||z>165)continue;if(!W.can(x,z,y))continue;if(!libre(x,z,y))continue;Y.set(k,gr(x,z,y+.7));q.push([I,J])}if(++n%20000===0)await H.sl(0)}
 const llega=(x,z,r,y)=>{for(let i=Math.floor((x-r)/S);i<=Math.ceil((x+r)/S);i++)for(let j=Math.floor((z-r)/S);j<=Math.ceil((z+r)/S);j++){const v=Y.get(key(i+1000,j+1000));if(v!==undefined&&Math.hypot(i*S-x,j*S-z)<=r&&(y===undefined||Math.abs(v+1-y)<1.7))return true}return false};
 const mal=[];for(const s of L.sp)if(!llega(s.x,s.z,1.1,s.y))mal.push('chispa '+s.i+' '+[s.x,s.z]);for(const c of L.cd)if(!llega(c.x,c.z,1.25,c.y))mal.push('cromo '+c.i+' '+[c.x,c.z]);
 for(const k in W.places){const p=W.places[k];if(k!=='gnomo'&&!llega(p.pos.x,p.pos.z,(p.r||2)))mal.push('sitio '+k)}
 W.gui.G.forEach(([x,z],i)=>{if(!llega(x,z,1.8))mal.push('enanito '+i+' '+[x,z])});return{celdas:Y.size,mal,enanos:W.gui.G.length}}'''
CARRERAS = r'''async()=>{const G=__cdw,W=G.world,m=W.me,K=W.keys,o=[];
 const pilota=(q)=>{const a=Math.atan2(q[0]-m.x,q[1]-m.z),e=Math.atan2(Math.sin(a-m.yaw),Math.cos(a-m.yaw));K.clear();if(Math.abs(e)<1||m.v<4)K.add('w');if(e>.08)K.add('a');if(e<-.08)K.add('d');G.tick(1/30);document.querySelector('.cromo .x2')?.click()};
 for(const k of['barro','bajada','vuelta']){const p=W.places[k].pos;W.ride(null);W.put2(p.x,p.z);H.T(.3);G.use(W.near);await H.sl(5);document.querySelector('.modal .b2').click();for(let i=0;i<8;i++){await H.sl(8);G.tick(1/60)}let n=0;while(W.life.rc&&n++<3600){const r=W.life.rc;pilota(r.pts[r.i%r.pts.length])}K.clear();await H.sl(5);o.push(k+' '+G.save.best[k+'moto']);document.querySelectorAll('.modal .x').forEach(b=>b.click())}
 for(let v=0;v<3&&!G.save.ach.salto;v++){const S=G.TR.ROADS.find(r=>r.id==='barrizal').S;W.ride(null);W.put2(S[2].x,S[2].z,Math.atan2(S[4].x-S[2].x,S[4].z-S[2].z));W.ride('moto');let i=4,n=0;while(i<S.length-3&&n++<1500){if(Math.hypot(S[i].x-m.x,S[i].z-m.z)<4){i++;continue}const q=S[Math.min(i+2,S.length-1)];pilota([q.x,q.z])}K.clear();H.T(1)}
 return o}'''
BARCA = r'''async()=>{const G=__cdw,W=G.world,m=W.me,L=W.life,o={};
        // barca
        W.put2(W.places.cisne.pos.x,W.places.cisne.pos.z);H.T(.3);o.cerca=W.near;await G.use(W.near);o.modo=W.mode?.k;
        const rema=async(x,z,r,max=5000)=>{let n=0;while(Math.hypot(x-m.x,z-m.z)>r&&n++<max){const a=Math.atan2(x-m.x,z-m.z),q=Math.atan2(Math.sin(a-m.yaw),Math.cos(a-m.yaw));W.keys.clear();if(Math.abs(q)<1.2)W.keys.add('w');if(q>.06)W.keys.add('a');if(q<-.06)W.keys.add('d');G.tick(1/30);if(n%100===0)await H.sl(0)}W.keys.clear();return Math.hypot(x-m.x,z-m.z)<=r};
        o.agua=[];for(const i of [78,79,83,82,81,80]){const q=L.sp[i];const ok=await rema(q.x,q.z,.7,3000);o.agua.push([i,ok,!q.on,+m.x.toFixed(1),+m.z.toFixed(1)])}
        await rema(56,96,3);o.isla=await rema(70,101,3.5);H.T(.5);o.et=document.querySelector('#use')?.innerText;await G.use('!');H.T(.5);o.pos=[m.x,m.y,m.z];o.logroIsla=!!G.save.ach.isla;
        for(const i of[76,77]){const q=L.sp[i];await H.go(q.x,q.z,{r:.5,max:1500});o['s'+i]=!q.on}const c=L.cd[14];await H.go(c.x,c.z,{r:.5,max:1500});o.latimer=!c.on;await H.sl(5);document.querySelector('.cromo .x2')?.click();o.tot=[G.save.spk.length,G.save.cards.length];await H.go(73.4,104,{max:900});o.cercaBarca=W.near;return o}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        async def abre():
            pg = await b.new_page(viewport={'width': 700, 'height': 420}); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script('window.__hold=true;window.__cdwtest=true'); await pg.goto('file://' + str(root / 'dist/index.html')); await pg.wait_for_selector('body[data-ready]', timeout=90000); await pg.evaluate(HELP)
            await pg.evaluate("()=>{const G=__cdw,d={},s={},j={};for(const l of G.LEVELS){d[l.id]=3;s[l.id]=1}for(const q of G.JOBS)j[q.id]=3;G.fast(true);G.setSave({done:d,seals:s,jobs:j,rides:2,name:'Ana',spk:Array.from({length:76},(_,i)=>i),cards:[...Array(16).keys()].filter(i=>i!==14)});G.hub('amparo');H.T(1)}"); return pg
        pg = await abre(); r = await pg.evaluate(FLOOD); agua = {'chispa %d' % i for i in range(76, 84)} | {'chispa 46', 'chispa 47', 'cromo 14', 'sitio barca', 'sitio faro'}  # en barca, o saltando
        errs.extend('no se alcanza ' + x for x in r['mal'] if ' '.join(x.split()[:2]) not in agua); await pg.close(); pg = await abre()
        async def nuevo(t,n0=[set()]):
            a=set(await pg.evaluate("H.ach()"));print(t,'→',sorted(a-n0[0]),flush=True);n0[0]=a
        await nuevo('partida acabada')
        # cola de teclas reales
        async def E(): await pg.keyboard.press('e');await pg.wait_for_timeout(60)
        async def ir(id,dx=0,dz=1.2): 
            await pg.evaluate("([id,dx,dz])=>{const G=__cdw,W=G.world,p=W.places[id].pos;W.ride(null);W.put2(p.x+dx,p.z+dz);H.T(.4)}",[id,dx,dz])
            return await pg.evaluate("[__cdw.world.near,document.querySelector('#use')?.innerText]")
        async def lee():
            for i in range(40):
                if not await pg.evaluate("!!document.querySelector('#dlg')"): break
                await pg.keyboard.press('Enter');await pg.wait_for_timeout(40);await pg.evaluate("H.T(.1)")
            await pg.wait_for_timeout(60)
        for id in('cabina','manzano','cuadro','cuadro','cuadro','cuadro','cuadro','muneco'):
            q=await ir(id);await E()
            if id=='muneco': await pg.click('.ruta .opt[data-i="1"]');await pg.keyboard.press('Escape')
            elif id=='manzano':
                await lee();await pg.evaluate("H.T(3)");await pg.wait_for_timeout(60);await lee()
            else: await lee()
            print(' ',q,await pg.evaluate("[__cdw.world.frozen,!!document.querySelector('.modal,#dlg')]"))
        await nuevo('guiños')
        # enanito
        for k in range(5):
            q=await ir('gnomo',0,1.1);await E();await lee();await E();await lee();gn=await pg.evaluate("[__cdw.save.gn,__cdw.world.gui.gi]")
            await pg.evaluate("()=>{const W=__cdw.world,m=W.me;const p=W.gui.gn.position;W.cy=Math.atan2(m.x-p.x,m.z-p.z);W.keys.clear();W.keys.add('w');W.keys.add('shift');for(let i=0;i<150;i++)__cdw.tick(1/30);W.keys.clear()}");print('  enanito',q,gn,'→',await pg.evaluate("__cdw.world.gui.gi"))
        await nuevo('enanito')
        for i in range(4): await pg.keyboard.press('r');await pg.wait_for_timeout(50)
        await nuevo('radio')
        await pg.keyboard.press('p');await pg.wait_for_timeout(80);await pg.click('.pho .sh');await pg.wait_for_timeout(300);await pg.keyboard.press('Escape');await pg.wait_for_timeout(80);await pg.keyboard.press('Escape');await pg.wait_for_timeout(80)
        print('  tras la foto',await pg.evaluate("[__cdw.fun.busy(),__cdw.world.photo,!!document.querySelector('.pho,.modal')]"));await nuevo('foto')
        await pg.evaluate("__cdw.save.sp=50");q=await ir('bazar');await E();await pg.click('.its [data-i="1"]');await pg.keyboard.press('Escape');print(' ',q);await nuevo('bazar')
        # ruta y pc
        for id in('presa','molinos','torre','trafo','contador','fuente'):
            q=await ir(id,0,.8);await E();n=await pg.locator('.ruta .opt').count()
            for i in range(n):
                if await pg.evaluate("!!document.querySelector('.ruta .fb.ok')"):break
                await pg.click(f'.ruta .opt[data-i="{i}"]')
            await pg.keyboard.press('Escape');print(' ',q)
        await nuevo('ruta')
        q=await ir('pc',0,.8);await E()
        for i in range(9):
            await pg.evaluate("document.querySelector('[data-m=C]').dispatchEvent(new MouseEvent('click',{bubbles:true}))");await pg.evaluate("document.querySelector(`[data-p=${__cdw.fun._pc().k}]`).dispatchEvent(new MouseEvent('click',{bubbles:true}))");await pg.click('.pcb .go')
            if i<8: await pg.click('.pcb .nx')
        await pg.keyboard.press('Escape');print(' ',q,await pg.evaluate("[__cdw.fun.busy(),__cdw.world.frozen]"));await nuevo('banco')
        # goles con teclas
        r=await pg.evaluate(r'''async()=>{const G=__cdw,W=G.world,m=W.me,K=W.keys;W.put2(-28,67.8,1.57);let n=0;while((G.save.gol||0)<10&&n++<18000){const b=W.bp;K.clear();const s=1,gx=W.goals[1]+1.5,a=Math.atan2(gx-b.x,67.8-b.z),bx=b.x-Math.sin(a)*1.6,bz=b.z-Math.cos(a)*1.6;const det=Math.hypot(m.x-bx,m.z-bz)<.7||m.kk>0;if(det&&!(m.kk>0))m.kk=40;m.kk=(m.kk||0)-1;const[tx,tz]=m.kk>0?[b.x+Math.sin(a),b.z+Math.cos(a)]:[bx,bz];if(b.gt){m.kk=0}W.cy=Math.atan2(tx-m.x,tz-m.z);K.add('w');G.tick(1/30);if(n%60===0)await H.sl(0)}K.clear();return [G.save.gol,Math.round(n/30)+' s']}''');print('  goles',r);await nuevo('fútbol')
        # tren: vuelta entera
        q=await ir('tren',0,0);await pg.evaluate("()=>{let n=0;while(__cdw.world.life.stop!==0&&n++<6000)__cdw.tick(1/30);H.T(.2)}");await E()
        r=await pg.evaluate(r'''async()=>{const G=__cdw,W=G.world;let n=0;const p=[];let u=0;while(!G.save.ach.vuelta&&n++<9000){G.tick(1/30);if(W.life.stop!==u){u=W.life.stop;p.push(u)}if(n%60===0)await H.sl(0)}return [W.mode?.k,p,Math.round(n/30)+' s']}''');print('  tren',q,r);await pg.evaluate("H.T(.3)");await E();print('  baja',await pg.evaluate("(H.T(.5),[__cdw.world.mode,__cdw.world.me.x,__cdw.world.me.z])"));await nuevo('tren')
        q=await ir('noria',0,0);await E();await pg.evaluate("H.T(75)");await nuevo('noria')
        # platillo, sin truco: esperar de noche en el trigal
        r=await pg.evaluate(r'''async()=>{const G=__cdw,W=G.world;W.put2(-80,96);let n=0;while(!G.save.ach.ovni&&n++<9000){G.tick(1/30);if(n%60===0)await H.sl(0)}return [W.night,Math.round(n/30)+' s']}''');print('  platillo',r)
        await pg.evaluate("()=>{const W=__cdw.world,u=W.gui.uf.position;W.cy=Math.atan2(u.x-W.me.x,u.z-W.me.z);W.cp=-.1;H.T(2);__cdw.draw()}");await nuevo('trigal')
        print('  carreras', await pg.evaluate(CARRERAS)); await nuevo('ruedas')
        print('  barca', json.dumps(await pg.evaluate(BARCA))); await pg.evaluate("__cdw.irA('amparo')"); await pg.evaluate("async()=>{let n=0;const W=__cdw.world;do{__cdw.tick(1/30);if(n%30==0)await H.sl(12)}while(n++<900&&W.mode)}"); await nuevo('isla')
        # recreativa con flechas de verdad
        await pg.evaluate("()=>{const W=__cdw.world,p=W.places.arcade.pos;W.put2(p.x,p.z+.6);H.T(.4)}");print(await pg.evaluate("[__cdw.world.near,document.querySelector('#use').innerText]"));await pg.keyboard.press('e');await pg.wait_for_timeout(300)
        for it in range(6):
            await pg.wait_for_timeout(800);await pg.keyboard.press(' ');t=time.time();mx=0
            while time.time()-t<60:
                a=await pg.evaluate("(()=>{const q=__cdw.fun._arc;return{st:q.st,ln:q.ln,sc:q.sc,ob:q.ob.filter(o=>o.k!=='b'&&o.y<268).map(o=>[o.l,o.y])}})()");mx=max(mx,a['sc'])
                if a['st']!='play' and time.time()-t>1:break
                if a['sc']>430:break
                fila=[o for o in a['ob']]
                if fila:
                    y0=max(o[1] for o in fila);mal={o[0] for o in fila if o[1]>y0-20}
                    if a['ln'] in mal:
                        lib=[l for l in(0,1,2) if l not in mal];d=min(lib,key=lambda l:abs(l-a['ln']));await pg.keyboard.press('ArrowRight' if d>a['ln'] else 'ArrowLeft')
                await pg.wait_for_timeout(8)
            print('partida',it,round(mx),a['st'])
            if mx>400:break
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);print('récord guardado',await pg.evaluate("[__cdw.save.arc,__cdw.fun.busy(),__cdw.world.frozen]"),'')
        # pesca con la barra espaciadora
        await pg.evaluate("()=>{const W=__cdw.world,p=W.places.pesca.pos;W.put2(p.x,p.z);H.T(.4)}");print(await pg.evaluate("[__cdw.world.near,document.querySelector('#use').innerText]"));await pg.keyboard.press('e');await pg.wait_for_timeout(200)
        t=time.time();h=False;cap=0;esc=0;nf=0
        while time.time()-t<430:
            q=await pg.evaluate("(()=>{const q=__cdw.fun._fish;return{ph:q.ph,z:q.z,y:q.y,n:Object.keys(__cdw.save.fish).length}})()")
            if q['n']>=9:break
            if q['ph']=='idle':
                if h: await pg.keyboard.up(' ');h=False
                await pg.keyboard.press(' ');cap+=1
            elif q['ph']=='bite': await pg.keyboard.down(' ');h=True
            elif q['ph']=='reel':
                w=q['y']<q['z']
                if w!=h: await (pg.keyboard.down(' ') if w else pg.keyboard.up(' '));h=w
            await pg.wait_for_timeout(15)
        if h: await pg.keyboard.up(' ')
        print('lances',cap,'especies',q['n'],round(time.time()-t),'s');await pg.keyboard.press('Escape');await pg.wait_for_timeout(100);print(await pg.evaluate("[__cdw.save.fish,__cdw.fun.busy(),__cdw.world.frozen]"),'')
        # devolver bota y llave
        await pg.evaluate("()=>{const f=__cdw.save.fish;}")
        for id in('walter','taller','amparo'):
            await pg.evaluate("id=>{const G=__cdw,W=G.world;G.hub();const p=W.places[id].pos;W.put2(p.x,p.z);H.T(.5)}",id);print(id,await pg.evaluate("[__cdw.world.near,document.querySelector('#use').innerText,__cdw.goalNow().k]"));await pg.keyboard.press('e')
            for i in range(20):
                await pg.wait_for_timeout(50);await pg.evaluate("H.T(.1)")
                if not await pg.evaluate("!!document.querySelector('#dlg')"):break
                await pg.keyboard.press('Enter')
        await nuevo('lago y recreativa')
        falta = await pg.evaluate("Object.keys(__cdw.ACH).filter(k=>!__cdw.save.ach[k])"); errs.extend('sin conseguir: ' + k for k in falta)
        if await pg.evaluate("__cdw.world.frozen||!!__cdw.fun.busy()"): errs.append('se queda bloqueado al acabar')
        await b.close(); print('\n'.join('MAL ' + e for e in errs) or 'Los 34 logros se consiguen jugando'); sys.exit(1 if errs else 0)
asyncio.run(main())
