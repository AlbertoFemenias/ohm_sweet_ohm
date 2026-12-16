# Versión de clase: solo prólogo y capítulos 1-3; lo demás no se puede jugar (ni desde la consola).
import os as _os; _os.makedirs('shots', exist_ok=True)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width':1280,'height':800}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm_clase.html').as_uri()); pg.wait_for_timeout(800)
    pg.fill('#nm','Ana'); pg.click('#nmGo'); pg.click('#kOk'); pg.wait_for_timeout(400)
    print('título:', pg.title())
    print('misiones jugables:', pg.evaluate("[...document.querySelectorAll('[data-m]')].length"), '· bloqueadas «en clase»:', pg.evaluate("[...document.querySelectorAll('.mis.soon')].filter(b=>b.textContent.includes('en clase')).length"))
    pg.screenshot(path='shots/clase_menu.png', full_page=True)
    pg.evaluate("__game.startMission(90); __game.startMission(1); 0"); pg.wait_for_timeout(500)
    print('tras intentar lanzar 90 y 1 desde la consola, modo:', pg.evaluate("__game.mode"), '· misión:', pg.evaluate("__game.cur ? __game.cur.id : null"))
    # terminar el capítulo 3 de golpe y ver el aviso de fin
    pg.evaluate("""(()=>{const s=__game.save; for(const id of [50,51,21,22,23,24,3,4,5]) s.missions[id]={done:true,stars:3,errors:0}; })()""")
    pg.evaluate("window.__fast=true; 0")
    pg.evaluate("window.__test=true; window.__norender=true; window.G=__game; 0")
    print('autoplay 3.4:', pg.evaluate("G.autoplay(0)"))
    pg.wait_for_selector('#rMenu', timeout=15000); pg.evaluate("window.__norender=false; 0"); pg.wait_for_timeout(400)
    print('aviso de fin de la versión de clase:', pg.evaluate("!!document.querySelector('.classEnd')"), '· botón siguiente:', pg.evaluate("!!document.querySelector('#rNext')"))
    pg.screenshot(path='shots/clase_fin.png')
    print('errores', errs); b.close()
