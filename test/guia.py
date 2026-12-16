"""Genera la guía (G) de cada paso de cada misión y comprueba que siempre dice algo concreto y sin «undefined».
Uso: python3 test/guia.py [ids…]  (deja el texto en /tmp/guia.txt)"""
import sys
from playwright.sync_api import sync_playwright
ONLY = [int(a) for a in sys.argv[1:]]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(600)
    pg.fill('#nm','Ana'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__test=true; window.__fast=true; window.__norender=true; window.G=__game; 0")
    out = open('/tmp/guia.txt','w'); bad = []; generic = []
    for mid in pg.evaluate("G.BUILT"):
        if ONLY and mid not in ONLY: continue
        pg.evaluate(f"G.startMission({mid}); 0"); pg.wait_for_timeout(150)
        n = pg.evaluate("G.cur.steps.length")
        out.write(f"\n===== {mid} {pg.evaluate('G.cur.M.title')}\n")
        for i in range(n):
            t = pg.evaluate(f"G.cur.steps[{i}].t")
            if t not in ('goal','multi','ask','bench','nb'): continue
            pg.evaluate(f"(()=>{{const c=G.cur; c.si={i}; c.busy=false; G.closePhone(); G.showGuide(); }})()")
            txt = pg.evaluate("document.getElementById('card').innerText")
            if 'undefined' in txt or 'NaN' in txt: bad.append(f'{mid} paso {i}: undefined/NaN')
            if t in ('goal', 'multi') and 'Lee el objetivo con calma' in txt: generic.append(f'{mid} paso {i}: ' + pg.evaluate("document.querySelector('.gNow').textContent")[:90])
            out.write(f"--- paso {i} [{t}]\n" + '\n'.join(l for l in txt.split('\n') if l.strip() and not l.startswith('🔵') and l.strip() not in ('Entendido',)) + "\n")
            pg.evaluate("document.getElementById('cOk') && document.getElementById('cOk').click(); 0")
    out.close()
    print('errores:', errs); print('fallos:', bad)
    print('objetivos sin pista concreta:', len(generic)); [print('   ', g) for g in generic]
    b.close()
