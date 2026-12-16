"""Autojugador: juega todas las misiones construidas, en el orden del viaje (Playwright).
Uso: python3 test/auto.py [ids...] [--render] [--shots]
Comprueba además: guardado/importación, rechazo de archivos manipulados y migración de partidas antiguas."""
import sys, json, time
import os as _os; _os.makedirs('shots', exist_ok=True)
from playwright.sync_api import sync_playwright

URL = (__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()
ONLY = [int(a) for a in sys.argv[1:] if a.isdigit()]
RENDER = '--render' in sys.argv
SHOTS = '--shots' in sys.argv

def run():
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = b.new_page(viewport={'width': 640, 'height': 380})
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.goto(URL); pg.wait_for_timeout(800)
        pg.fill('#nm', 'Prueba Automática'); pg.click('#nmGo'); pg.click('#kOk')
        pg.evaluate(f"window.__fast=true; window.__test=true; window.__norender={'false' if RENDER else 'true'}; window.G=__game; 0")
        J = lambda js: pg.evaluate(js)
        ids = J("G.BUILT")
        report, ok = {}, True
        for mid in ids:
            if ONLY and mid not in ONLY: continue
            t0 = time.time()
            try:
                r = pg.evaluate(f"G.autoplay({mid})")
                pg.wait_for_selector('#rMenu, #eMenu', timeout=10000)
                if SHOTS: pg.screenshot(path=f'shots/auto_{mid}.png')
                report[mid] = r
                if r['stars'] != 3 or r['leftover']: ok = False
            except Exception as ex:
                ok = False
                st = J("G.cur ? [G.cur.si, G.cur.steps[G.cur.si] && G.cur.steps[G.cur.si].t, G.mode] : null")
                report[mid] = {'FALLO': str(ex).split('\n')[0][:200], 'estado': st}
                pg.screenshot(path=f'shots/fail_{mid}.png')
            J("G.showMenu(); 0")
            print(mid, report[mid], round(time.time() - t0, 1), 's', flush=True)

        # --- guardado ---
        chk = {}
        code = J("G.exportCode()")
        chk['import_ok'] = J(f"!!G.importCode({json.dumps(code)})")
        bad = code[:-3] + ('0' if code[-3] != '0' else '1') + code[-2:]
        chk['tamper_rejected'] = J(f"!G.importCode({json.dumps(bad)})")
        chk['seen'] = J("G.save.seen.length")
        # partida antigua (sin 'seen'): la migración deduce los conceptos y conserva las misiones
        chk['migrate'] = J("(()=>{const s=G.migrate({v:2,name:'Antigua Alumna',seed:5,missions:{21:{done:true,stars:3},0:{done:true,stars:2}},ach:[]});return s.seen.includes('polimetro')&&s.seen.includes('cuadro')&&s.missions[0].stars===2&&!!s.cfg})()")
        chk['menu_chapters'] = J("document.querySelectorAll('#menu .lvl').length")
        print('CHECKS', chk)
        for k in ['import_ok', 'tamper_rejected', 'migrate']:
            if not chk[k]: ok = False
        b.close()
        return report, errs, ok

if __name__ == '__main__':
    rep, errs, ok = run()
    print('ERRORS:', errs[:10])
    print('RESULTADO:', 'OK' if ok and not errs else 'FALLOS')
