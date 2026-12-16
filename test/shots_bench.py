"""Capturas de los puzzles del banco y del menú (revisión visual). El cuaderno: test/shots_nb.py.
Uso: python3 test/shots_bench.py"""
import json
import os as _os; _os.makedirs('shots', exist_ok=True)
from playwright.sync_api import sync_playwright
URL = (__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()
# (misión, puzzle, acciones)
CASES = [(21, 'poli1', []), (22, 'ohm', []), (23, 'serpar', ['c:serie']), (23, 'serpar', ['c:paralelo']), (24, 'pilas', []), (11, 'lampara', []), (50, 'linterna', ['pila', 'cable', 'sw']), (50, 'materiales', ['m:clip', 'm:goma']), (3, 'clasifica', ['i:pila', 'b:dc', 'i:pared']), (4, 'eficaz', ['d:50']), (5, 'red', ['v:0']), (5, 'red', ['v:3']), (6, 'railes', ['i:cpu', 'b:12', 'i:usb']), (62, 'atx', ['on']), (63, 'conectores', ['c:c24', 's:atx24', 'c:ceps']), (13, 'tierra', ['col:tierra', 'touch']), (15, 'trampa', ['fn']), (17, 'solar', ['n+', 'n+', 'ok', 'h-']), (21, 'cables', [])]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.goto(URL); pg.wait_for_timeout(800)
    pg.fill('#nm', 'Ana Pérez Souto'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__fast=true; window.__test=true; window.G=__game; 0")
    pg.wait_for_timeout(1500); pg.screenshot(path='shots/menu.png')
    for mid, pz, acts in CASES:
        pg.evaluate(f"G.startMission({mid}); 0"); pg.wait_for_timeout(200); pg.evaluate("G.closePhone(); 0")
        pg.evaluate(f"(()=>{{const st={{}}; G.bench.open('{pz}', G.cur.v, st, [], 'Prueba'); for (const a of {json.dumps(acts)}) G.bench.act(a); }})(); 0")
        pg.wait_for_timeout(300); pg.screenshot(path=f'shots/bench_{pz}' + ('_' + acts[-1].replace(':', '') if pz in ('serpar', 'red') else '') + '.png')
        pg.evaluate("G.bench.el.classList.add('hidden'); G.showMenu(); 0")
    pg.evaluate("G.startMission(50); 0"); pg.wait_for_timeout(3500); pg.screenshot(path='shots/m50_intro.png')
    b.close()
