"""Bloque A: banco con «Continuar», menú de pausa y tarjeta de misión al cerrar el móvil."""
import os as _os; _os.makedirs('shots', exist_ok=True)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(800)
    pg.fill('#nm', 'Ana Pérez Souto'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__test=true; window.__norender=true; window.G=__game; 0")
    r = {}
    # banco: al terminar no se cierra solo
    pg.evaluate("G.startMission(21); 0"); pg.wait_for_timeout(300); pg.evaluate("G.closePhone(); 0")
    pg.evaluate("(()=>{const c=G.cur; while(!(c.steps[c.si].t==='bench' && c.steps[c.si].puzzle==='poli1')) c.si++; c.steps[c.si]._started=true; G.openBench(); G.bench.setMode('VDC'); G.bench.probe('red','p+'); G.bench.probe('black','p-'); G.bench.probe('red','9+'); G.bench.probe('black','9-'); G.bench.setMode('OHM'); G.bench.probe('red','r1a'); G.bench.probe('black','r1b');})(); 0")
    pg.wait_for_timeout(1800)
    r['banco_sigue_abierto'] = pg.evaluate("G.mode") == 'bench'
    r['boton_continuar'] = pg.is_visible('#bCont')
    pg.screenshot(path='shots/a_bench_done.png')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(400)
    r['enter_cierra'] = pg.evaluate("G.mode") != 'bench'
    # lectura negativa
    pg.evaluate("(()=>{const st={}; G.bench.open('poli1', G.cur.v, st, [], 'x'); G.bench.setMode('VDC'); G.bench.probe('red','p-'); G.bench.probe('black','p+');})(); 0"); pg.wait_for_timeout(200)
    r['aviso_negativo'] = 'NEGATIVO' in pg.inner_text('#bTip')
    pg.evaluate("G.bench.el.classList.add('hidden'); 0")
    # pausa
    pg.evaluate("G.showMenu(); G.startMission(22); 0"); pg.wait_for_timeout(300); pg.evaluate("G.closePhone(); G.setMode && G.setMode('play'); 0")
    pg.wait_for_timeout(2500); pg.evaluate("if (G.needsCard()) { G.showApunte(); G.closeApunte(); } G.closePhone(); 0"); r['modo_antes'] = pg.evaluate("G.mode")
    pg.keyboard.press('KeyP'); pg.wait_for_timeout(300)
    r['pausa_visible'] = pg.is_visible('#clickPlay') and pg.is_visible('#pSnd [data-v=m]')
    pg.screenshot(path='shots/a_pausa.png')
    pg.wait_for_timeout(500); pg.keyboard.press('KeyP'); pg.wait_for_timeout(200)
    r['pausa_cierra'] = not pg.is_visible('#clickPlay')
    # móvil: la tarjeta espera a que se cierre
    pg.evaluate("G.showMenu(); 0")
    pg.evaluate("window.__fast=true; G.autoplay(51).then(()=>0)"); pg.wait_for_timeout(200)
    b.close()
    print(r, errs)
