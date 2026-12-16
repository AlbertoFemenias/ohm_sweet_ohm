"""Aporrea teclas al azar en distintas misiones y comprueba que el juego no se queda en un estado imposible:
sin errores, sin capas abiertas que no corresponden al modo, y que con Esc siempre se vuelve a jugar.
Uso: python3 test/teclas_azar.py [pulsaciones]"""
import sys, random
from playwright.sync_api import sync_playwright
N = int(sys.argv[1]) if len(sys.argv) > 1 else 250
KEYS = ['KeyT', 'KeyN', 'KeyC', 'KeyH', 'Escape', 'KeyP', 'KeyQ', 'KeyE', 'KeyV', 'KeyF', 'Tab', 'KeyW', 'KeyS', 'Enter', 'Space', 'ArrowRight', 'ArrowLeft', 'Digit5', 'Backspace', 'KeyM']
STATE = r"""(() => { const vis = id => { const e = document.getElementById(id); return !!e && !e.classList.contains('hidden'); };
  return { mode: G.mode, phone: vis('phone'), card: vis('cardL'), bench: vis('bench'), calc: vis('calc'), pause: [...document.querySelectorAll('.layer')].filter(e => !e.classList.contains('hidden')).map(e => e.id) }; })()"""
def bad_state(s):
    m = s['mode']; probs = []
    if m == 'play' and (s['card'] or s['bench'] or s['phone']): probs.append('modo play con capa abierta')
    if m == 'phone' and not s['phone']: probs.append('modo phone sin móvil')
    if m == 'bench' and not s['bench']: probs.append('modo bench sin banco')
    if m == 'card' and not s['card']: probs.append('modo card sin tarjeta')
    return probs
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 1024, 'height': 600}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(600)
    pg.fill('#nm', 'Ana'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__test=true; window.__norender=true; window.G=__game; 0")
    probs = set()
    for mid in [51, 21, 22, 9, 14, 91]:
        rnd = random.Random(mid)
        pg.evaluate(f"G.startMission({mid}); 0"); pg.wait_for_timeout(300)
        for i in range(N):
            k = rnd.choice(KEYS); pg.keyboard.press(k)
            if i % 5 == 0: pg.wait_for_timeout(30)
            if i % 10 == 0:
                st = pg.evaluate(STATE)
                for x in bad_state(st): probs.add(f'{mid}: {x} (tras {k}) {st}')
        # salir: Esc varias veces y cerrar el móvil
        for _ in range(6):
            st = pg.evaluate(STATE)
            if st['mode'] in ('play', 'pause'): break
            pg.keyboard.press('Escape'); pg.wait_for_timeout(120)
        st = pg.evaluate(STATE)
        if st['mode'] not in ('play', 'pause', 'menu', 'card', 'panel'): probs.add(f'{mid}: no se puede volver a jugar con Esc: {st}')
        pg.evaluate("G.showMenu(); 0"); pg.wait_for_timeout(200)
    print('problemas:', len(probs)); [print('  ', x) for x in sorted(probs)[:30]]
    print('errores:', errs[:10]); b.close()
