# Recorre los montajes del banco al azar y busca textos que se pisan o se salen del tablero.
# Uso: RES=1280x720 STEPS=30 python3 test/solapes.py [montaje ...]   (sin argumentos: todos)
import json, random, sys
import os as _os
from playwright.sync_api import sync_playwright
CASES = [(21,'poli1'),(22,'ohm'),(23,'serpar'),(24,'pilas'),(11,'lampara'),(50,'linterna'),(50,'materiales'),(3,'clasifica'),(4,'eficaz'),(5,'red'),(6,'railes'),(62,'atx'),(63,'conectores'),(13,'tierra'),(15,'trampa'),(17,'solar'),(21,'cables'),(10,'estufa')]
only = sys.argv[1:]
CHECK = r"""(() => {
  const root = G.bench.el; const svgs = [...root.querySelectorAll('svg')]; const out = [];
  for (const svg of svgs) {
    const R = svg.getBoundingClientRect(); if (R.width < 50) continue;
    const T = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && t.getBoundingClientRect().width > 0 && getComputedStyle(t).visibility !== 'hidden' && getComputedStyle(t).opacity !== '0');
    const box = t => { const r = t.getBoundingClientRect(); return { x0: r.left, x1: r.right, y0: r.top + r.height * 0.18, y1: r.bottom - r.height * 0.18, t: t.textContent.trim().slice(0, 40) }; };
    const B = T.map(box);
    for (const b of B) if (b.x0 < R.left - 1 || b.x1 > R.right + 1 || b.y0 < R.top - 1 || b.y1 > R.bottom + 1) out.push('FUERA: «' + b.t + '»');
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (w > 2 && h > 2) { const ar = w * h, sm = Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)); if (ar > sm * 0.08) out.push('PISA: «' + a.t + '» / «' + b.t + '»'); }
    }
  }
  // también los textos HTML del panel del banco que se salen de su caja
  root.querySelectorAll('button, .chip, p, b, span').forEach(e => { if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible' && e.clientWidth > 0) out.push('CORTADO: «' + e.textContent.trim().slice(0, 40) + '»'); });
  return out;
})()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    W, H = map(int, __import__('os').environ.get('RES', '1280x720').split('x'))
    for mid, pz in CASES:
        if only and pz not in only: continue
        pg = b.new_page(viewport={'width': W, 'height': H}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(500)
        pg.fill('#nm', 'Ana'); pg.click('#nmGo'); pg.click('#kOk')
        pg.evaluate("window.__fast=true; window.__test=true; window.__norender=true; window.G=__game; 0")
        rnd = random.Random(sum(map(ord, pz)))
        pg.evaluate(f"G.startMission({mid}); 0"); pg.wait_for_timeout(150); pg.evaluate("G.closePhone(); 0")
        pg.evaluate(f"(()=>{{const st={{}}; G.bench.open('{pz}', G.cur.v, st, [], 'Prueba'); }})(); 0")
        seen = []; shot = 0
        for step in range(int(__import__('os').environ.get('STEPS', '25'))):
            pg.wait_for_timeout(40)
            for issue in pg.evaluate(CHECK):
                if issue not in seen:
                    seen.append(issue)
                    if shot < 3: _os.makedirs('shots/solapes', exist_ok=True); pg.screenshot(path=f'shots/solapes/{pz}_{W}_{shot}.png'); shot += 1
            acts = pg.evaluate("[...new Set([...G.bench.el.querySelectorAll('[data-a]')].map(e=>e.dataset.a))]")
            if not acts: break
            a = rnd.choice(acts)
            try: pg.evaluate(f"G.bench.act({json.dumps(a)}); 0")
            except Exception as e: errs.append(f'{a}: {e}')
        print(pz, W, 'problemas', len(seen), ('ERRORES ' + str(errs[:3])) if errs else '', flush=True)
        for x in seen[:14]: print('   ', x, flush=True)
        pg.close()
    b.close()
