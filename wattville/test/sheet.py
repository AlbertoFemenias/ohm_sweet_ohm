"""Hoja de contactos con todas las misiones: arriba al empezar cada una, abajo resuelta. Uso: python3 test/sheet.py [ids…]"""
import sys, os, pathlib, asyncio, io
from playwright.async_api import async_playwright
from PIL import Image
root = pathlib.Path(__file__).parent.parent; out = root / 'shots'; out.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: print('ERROR', e)); pg.on('console', lambda m: print('consola', m.text) if m.type == 'error' else None)
        await pg.add_init_script('window.__hold=true;window.__cdwtest=true'); await pg.goto('file://' + str(root / 'dist/index.html')); await pg.wait_for_selector('body[data-ready]', timeout=90000); await pg.add_style_tag(content='#fade{display:none}')
        ids = sys.argv[1:] or await pg.evaluate("__cdw.LEVELS.filter(l=>!l.kind).map(l=>l.id)"); ims = []
        for i in ids:
            for fin in (0, 1):
                r = await pg.evaluate('''async([id,fin])=>{const G=__cdw,adv=s=>{for(let i=0;i<s*30;i++)G.tick(1/30)};if(!fin){G.fast(true);G.clearUi();const l=G.level(id);G.startBench(l);G.stage(0).catch(()=>{});document.querySelector('#pred')?.remove();adv(1);G.draw();return}
                const l=G.level(id),B=G.B;B.listeners=[];for(let i=B.stage;i<l.stages.length;i++){const s=l.stages[i];if(s.predict)B.predict(s.predict.good);B.ready=true;for(const a of s.sol){if(B.stage!==i)break;if(a[0]==='wait')for(let t=0;t<a[1]&&B.stage===i;t+=1/60)B.step(1/60);else B.act(a);B.step(1/60)}for(let t=0;t<4&&B.stage===i;t+=1/60)B.step(1/60);if(B.stage===i)return id+' atascada en '+i}adv(1.5);G.draw()}''', [i, fin])
                if r: print(r)
                await pg.evaluate('__cdw.draw()'); d = await pg.screenshot(type='jpeg', quality=88); im = Image.open(io.BytesIO(d)); im.save(out / f'n{i}_{fin}.jpg'); ims.append(im.resize((800, 450)))
        for k in range(0, len(ims), 6):
            S = Image.new('RGB', (1600, 1350)); [S.paste(m, (800 * (j % 2), 450 * (j // 2))) for j, m in enumerate(ims[k:k + 6])]; S.save(out / f'hoja{k // 6}.jpg', quality=85)
        print(len(ims) // 2, 'misiones', (len(ims) + 5) // 6, 'hojas'); await b.close()
asyncio.run(main())
