"""Juega todas las misiones (autojugador) vigilando el texto que aparece en pantalla.
Avisa de: undefined/NaN/null/[object…], números en formato inglés (4.5) o con demasiados decimales,
avisos de consola y paneles del HUD que se salen de la pantalla. Uso: python3 test/vigila.py [ids...]"""
import sys, re, time
from playwright.sync_api import sync_playwright
URL = (__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()
ONLY = [int(a) for a in sys.argv[1:] if a.isdigit()]
OBS = r"""(() => {
  window.__seen = window.__seen || [];
  const bad = /\b(undefined|NaN|null|Infinity)\b|\[object|\$\{|(?<![\d.,])\d+\.\d{1,2}\s?(?:V|A|W|kW|kWh|Wh|Ah|mA|Ω|h|min|€|%)(?![\w])|\d+,\d{4,}|\d+\.\d{4,}/;
  const look = (t, where) => { if (t && bad.test(t)) window.__seen.push(where + ' :: ' + t.trim().slice(0, 160)); };
  const scan = n => { if (n.nodeType === 3) look(n.textContent, (n.parentElement && (n.parentElement.closest('[id]') || {}).id) || '?'); else if (n.nodeType === 1) { if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return; n.childNodes.forEach(scan); } };
  new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') scan(m.target); m.addedNodes.forEach(scan); })).observe(document.body, { subtree: true, childList: true, characterData: true });
})()"""
HUD = r"""(() => { const out = []; const W = innerWidth, H = innerHeight;
  for (const id of ['hud', 'obj', 'objP', 'goalP', 'mission', 'board', 'cuadroP', 'toast', 'notif', 'phone', 'bench', 'card']) {
    const e = document.getElementById(id); if (!e || e.classList.contains('hidden') || !e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
    e.querySelectorAll('*').forEach(c => { const r = c.getBoundingClientRect(); if (r.width && r.height && (r.right > W + 1 || r.bottom > H + 1 || r.left < -1) && getComputedStyle(c).position !== 'fixed' && !c.closest('.hidden') && !c.closest('[style*="overflow"]')) out.push(id + ' se sale: <' + c.tagName.toLowerCase() + '> «' + (c.textContent || '').trim().slice(0, 50) + '»'); });
  } return out; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 1024, 'height': 600})
    logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERR ' + str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    pg.evaluate(OBS)
    pg.fill('#nm', 'Prueba Vigilante'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__fast=true; window.__test=true; window.__norender=true; window.G=__game; 0")
    hud = set()
    for mid in pg.evaluate("G.BUILT"):
        if ONLY and mid not in ONLY: continue
        pg.evaluate("window.__seen = []; 0")
        h = pg.evaluate_handle(f"G.autoplay({mid})")
        t0 = time.time()
        while time.time() - t0 < 120:
            done = pg.evaluate("!!document.querySelector('#rMenu, #eMenu')")
            for x in pg.evaluate(HUD): hud.add(f'{mid}: {x}')
            if done: break
            pg.wait_for_timeout(400)
        seen = pg.evaluate("[...new Set(window.__seen)]")
        print(mid, 'textos raros:', len(seen), flush=True)
        for x in seen[:10]: print('   ', x, flush=True)
        pg.evaluate("G.showMenu(); 0")
    print('HUD:', len(hud)); [print('   ', x) for x in sorted(hud)[:40]]
    print('CONSOLA:', len(logs)); [print('   ', x[:200]) for x in logs[:30]]
    b.close()
