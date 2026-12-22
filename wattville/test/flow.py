"""Partida con ratón y teclado reales: portada, diálogos, cablear, cortar, medir, planificador, libreta, móvil y diploma."""
import asyncio, os, pathlib, sys
from playwright.async_api import async_playwright
root = pathlib.Path(__file__).parent.parent; out = root / 'shots'; out.mkdir(exist_ok=True); W, H = map(int, os.environ.get('SIZE', '1280x720').split('x')); T = os.environ.get('TAG', 'f'); errs = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script('window.__hold=true;window.__cdwtest=true'); await pg.goto('file://' + str(root / 'dist/index.html')); await pg.wait_for_selector('body[data-ready]', timeout=90000)
        async def adv(s=1.0): await pg.evaluate('s=>{for(let i=0;i<s*60;i++)__cdw.tick(1/60)}', s)
        async def shot(n): await pg.evaluate('__cdw.draw()'); await pg.wait_for_timeout(60); await pg.evaluate('__cdw.draw()'); await pg.screenshot(path=str(out / f'{T}_{n}.jpg'), type='jpeg', quality=86)
        async def talk(limit=45):
            for _ in range(limit):
                await adv(0.1); await pg.wait_for_timeout(120)
                if await pg.query_selector('#dlg'): await pg.click('#dlg', force=True)
                elif await pg.query_selector('#pred') or await pg.evaluate('!!(__cdw.B&&__cdw.B.ready)') or await pg.query_selector('#res') or await pg.query_selector('#plan') or await pg.query_selector('#dip'): return
            errs.append('diálogo sin fin')
        async def pos(js): return await pg.evaluate(f'(()=>{{const v=__cdw.view;v.place();const s=v.screen({js});return [s.x,s.y]}})()')
        async def drag(a, c):
            await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, steps=3); await pg.mouse.move(*c, steps=4); await pg.mouse.up(); await adv(0.6)
        term = lambda t: pos(f"v.tpos('{t}')")
        await pg.fill('#name', 'Alba'); await shot('1portada'); await pg.click('.go'); await pg.wait_for_selector('.cinema .sk'); await pg.wait_for_timeout(1500); await adv(4); await shot('1llegada'); await pg.click('.cinema .sk'); await pg.wait_for_timeout(1300); await adv(1); await shot('2intro'); await talk()
        await adv(1); assert await pg.evaluate("__cdw.B.level.id") == '0.1'
        await drag(await term('p.+'), await term('b.1')); await drag(await term('b.2'), await term('p.−')); await adv(1); await pg.wait_for_timeout(700); await shot('3luce'); await talk()
        print('apuesta:', await pg.evaluate("!!document.querySelector('#pred')")); await shot('4apuesta'); await pg.click('#pred .opt:nth-child(2)'); await adv(.3)
        w = await pos("[...v.wv.values()][0].c.getPointAt(.45)"); await pg.mouse.click(*w); await adv(.2); await shot('5cable'); await pg.click('#pop .ct'); await adv(1); await pg.wait_for_timeout(700); await talk(); await adv(1)
        print('etapa', await pg.evaluate('__cdw.B.stage')); 
        n = 0
        for _ in range(3): await pg.keyboard.press('h'); await pg.wait_for_timeout(80)
        await adv(.3); await shot('6pista')
        while await pg.evaluate("__cdw.B&&__cdw.B.stage<3") and n < 4:
            for a, c in (('p.+', 's.1'), ('s.2', 'b.1'), ('b.2', 'p.−')):
                if not await pg.evaluate(f"__cdw.B.same('{a}','{c}')"): await drag(await term(a), await term(c))
            q = await pos("__cdw.view.pv.get('s').g.position.clone().setY(.3)"); await pg.mouse.click(*q); await adv(1.2); n += 1
        await pg.wait_for_timeout(700); await talk(); await pg.wait_for_selector('#res', timeout=5000); await shot('7resultado')
        assert await pg.is_disabled('#res .go'), 'se puede seguir sin apuntar'
        await pg.click('.ex .opt >> text=se abre'); await shot('8sellada'); await pg.click('#res .go'); await pg.wait_for_timeout(700); await adv(.5); await shot('9calle')
        # caminar hasta el cuadro con el teclado
        a = await pg.evaluate('[__cdw.world.me.x,__cdw.world.me.z]'); await pg.keyboard.down('w'); await adv(1.2); await shot('10andar'); await pg.keyboard.up('w'); c = await pg.evaluate('[__cdw.world.me.x,__cdw.world.me.z]'); print('andado', round(((a[0]-c[0])**2+(a[1]-c[1])**2)**.5, 1)); await pg.evaluate("__cdw.world.goto('cuadro',[])"); 
        await pg.evaluate("__cdw.world.me.use=null;for(let i=0;i<400;i++)__cdw.tick(1/30)"); await shot('11cuadro'); print('boton', await pg.inner_text('#use'))
        await pg.evaluate("__cdw.setSave({done:Object.fromEntries(__cdw.LEVELS.slice(0,7).map(l=>[l.id,3])),seals:Object.fromEntries(__cdw.LEVELS.slice(0,7).map(l=>[l.id,1])),chats:{}});__cdw.hub('cuadro')"); await adv(2); await shot('12mensaje'); await pg.keyboard.press('t'); await pg.wait_for_timeout(100); await pg.click('[data-w=walter]'); await pg.click('.rep .opt >> text=fundieron'); await pg.wait_for_timeout(800); await pg.click('.rep .opt >> text=cuadro de la plaza'); await pg.wait_for_timeout(900); await shot('13chat'); await pg.click('.ok2'); await adv(1); await pg.keyboard.press('v'); await adv(1); await shot('14cables'); await pg.keyboard.press('v')
        await pg.evaluate("__cdw.setSave({done:Object.fromEntries(__cdw.LEVELS.slice(0,17).map(l=>[l.id,3])),seals:Object.fromEntries(__cdw.LEVELS.slice(0,17).map(l=>[l.id,1]))});__cdw.hub('farah')"); await adv(1.5); await shot('15farah'); await pg.keyboard.press('n'); await pg.click('[data-l=caso]'); await shot('16caso'); await pg.click('.modal .x'); await pg.keyboard.press('b'); await pg.keyboard.down('w'); await adv(2.2); await shot('16bici'); await pg.keyboard.up('w'); await pg.keyboard.press('m'); await shot('16mapa'); await pg.click('.dot.job'); await pg.click('.go2 .a'); await adv(.5); await pg.keyboard.press('q'); await shot('16tareas'); await pg.keyboard.press('q')
        # polímetro con el ratón
        await pg.evaluate("__cdw.fast(true);void __cdw.play('1.2')"); await pg.wait_for_timeout(900); await talk(); await pg.evaluate('__cdw.fast(false)'); await adv(1.5)
        for k, t in (('red', 'p1.+'), ('black', 'p1.−')): await drag(await pos(f"v.probes.{k}.pen.localToWorld(v.probes.{k}.pen.position.clone().set(0,.8,0))"), await term(t))
        await adv(1); print('lcd', await pg.inner_text('#lcd b'), n1 := await pg.evaluate('__cdw.B.meas.length')); n1 == 1 or errs.append('no mide'); await shot('17medir'); await pg.click('.vi'); await adv(.3); await shot('18tension'); await pg.click('.vi')
        # 230 V: tocar con corriente
        await pg.evaluate("__cdw.fast(true);void __cdw.play('2.3')"); await pg.wait_for_timeout(900); await talk(); await pg.evaluate("document.querySelector('#pred .opt')?.click();__cdw.fast(false)"); await adv(1); await drag(await term('q2.L2'), await term('h.L')); await shot('19calambre'); print('sustos', await pg.evaluate("__cdw.B.hist.filter(h=>h.type==='shock').length"))
        # planificador
        await pg.evaluate("__cdw.fast(true);void __cdw.play('3.2')"); await pg.wait_for_selector('#plan', timeout=8000); await pg.evaluate('__cdw.fast(false)'); await adv(.5); await shot('20plan'); sol = await pg.evaluate("__cdw.level('3.2').plan.sol")
        for k, v in sol.items():
            await pg.focus(f'[data-t={k}]')
            for _ in range(24): await pg.keyboard.press('ArrowLeft')
            for _ in range(v): await pg.keyboard.press('ArrowRight')
        await shot('21plan'); print('plan', await pg.inner_text('#plan .big'), await pg.is_enabled('#plan .ok'))
        await pg.evaluate("__cdw.setSave({done:Object.fromEntries(__cdw.LEVELS.map(l=>[l.id,3])),seals:Object.fromEntries(__cdw.LEVELS.slice(0,19).map(l=>[l.id,1]))});__cdw.hub('cartel');__cdw.diploma()"); await adv(2); await shot('22diploma'); await pg.click('.modal .x'); await adv(1); await shot('23final')
        await pg.evaluate("__cdw.sandbox()"); await pg.wait_for_timeout(800); await adv(.5); 
        for i in (2, 4, 5, 3): await pg.click(f'#pal [data-i="{i}"]')
        await adv(.5); await pg.evaluate("['g.+ f3.1','f3.2 f2.1','f2.2 f4.+','f4.− g.−'].forEach(t=>__cdw.B.wire(...t.split(' ')))"); await pg.click('.or'); await adv(1); await shot('24libre'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(700); await b.close()
    print('ERRORES', errs) if errs else print('Partida completa sin errores')
asyncio.run(main()); sys.exit(1 if errs else 0)
