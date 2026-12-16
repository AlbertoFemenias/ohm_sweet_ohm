# Capturas del cuaderno: índice, páginas con dibujos, página bloqueada y vista estrecha.
import os as _os; _os.makedirs('shots', exist_ok=True)
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    import sys
    VW, VH = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (1280, 760)
    pg = b.new_page(viewport={'width':VW,'height':VH})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(800)
    pg.fill('#nm','Ana Pérez Souto'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__test=true; window.G=__game; window.__norender=true; const all=['electricidad','electron','circuito','conductor','tension','corriente','resistencia','potencia','prefijos','sentido','polimetro','ohm','amperimetro','serie','paralelo','pilas','cortocircuito','continua','alterna','frecuencia','eficaz','transporte','red','cuadro','contratada','energia','wh','factura','contador','fuente','railes','pson','tolerancia','conectores','eficiencia']; G.save.seen=Object.keys(__game.MISSIONS).length ? all.concat(['circuitos','sobrecarga','magnetica','continuidad','piacable','tierra','cuerpo','colores','diferencial','trampa','seguridad','sai','inversor','bateriawh','autonomia','tiposai','usosai','solar','kwp']) : all; G.save.nbNew=['eficiencia','conectores']; G.showMenu(); 0")
    pg.click('#mEnc'); pg.wait_for_timeout(500); pg.screenshot(path='shots/nb_new.png')
    pg.click('#nbIdx'); pg.wait_for_timeout(400); pg.screenshot(path='shots/nb_idx.png')
    n = 0
    for i in range(40):
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(350)
        pg.screenshot(path=f'shots/nb_{i:02d}.png')
        if pg.evaluate("document.getElementById('nbNext').disabled"): break
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    print('menu tras Esc:', pg.evaluate("!document.getElementById('cardL').classList.contains('hidden')"), pg.evaluate("G.mode"))
    pg.set_viewport_size({'width':700,'height':800}); pg.click('#mEnc'); pg.wait_for_timeout(400)
    pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(500)
    pg.screenshot(path='shots/nb_narrow.png')
    print('errores', errs)
    b.close()
