"""Capturas para revisar a ojo. Uso: python3 test/shot.py salida nombre 'js' [nombre 'js' …]
Dentro del js: G es window.__cdw. Tras cada bloque se avanzan unos fotogramas y se guarda la imagen."""
import sys, os, pathlib, asyncio
from playwright.async_api import async_playwright
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); steps = list(zip(sys.argv[2::2], sys.argv[3::2]))
W, H = map(int, os.environ.get('SIZE', '1280x720').split('x'))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}, has_touch='TOUCH' in os.environ, is_mobile='TOUCH' in os.environ); pg.on('pageerror', lambda e: print('ERROR', e)); pg.on('console', lambda m: print('consola', m.text) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
        await pg.add_init_script('window.__hold=true;window.__cdwtest=true'); await pg.goto('file://' + str(pathlib.Path(__file__).parent.parent / 'dist/index.html')); await pg.wait_for_selector('body[data-ready]', timeout=90000)
        await pg.add_style_tag(content='#fade{transition:none!important}')
        for name, js in steps:
            r = await pg.evaluate('async()=>{const G=window.__cdw,sleep=ms=>new Promise(r=>setTimeout(r,ms)),adv=(s)=>{for(let i=0;i<s*30;i++)G.tick(1/30)};' + js + ';adv(1);G.draw()}'); await pg.wait_for_timeout(120); await pg.evaluate('window.__cdw.draw()'); await pg.screenshot(path=str(out / (name + '.jpg')), type='jpeg', quality=85); print('foto', name)
        await b.close()
asyncio.run(main())
