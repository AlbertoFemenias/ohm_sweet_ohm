"""Fotos del piso 3D desde puntos concretos.
Uso: M=<id de misión> python3 tools/foto.py prefijo hora "nombre x z yaw pitch" ...
  yaw: 0 mira a −z, π/2 a −x, −π/2 a +x, π a +z. pitch > 0 mira arriba.
  Variables: ALL=1 (todos los aparatos encendidos), GOLD=1 (multímetro dorado), EVAL='código JS antes de las fotos'.
  Deja las fotos en shots/<prefijo>_<nombre>.png"""
import sys
from playwright.sync_api import sync_playwright
pre = sys.argv[1]; hour = float(sys.argv[2]); V = [a.split() for a in sys.argv[3:]]
import os; os.makedirs('shots', exist_ok=True); mission = int(os.environ.get('M', 21))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width':1100,'height':620}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(800)
    pg.fill('#nm','Ana'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate(f"window.__test=true; window.G=__game; G.startMission({mission}); 0"); pg.wait_for_timeout(600)
    pg.keyboard.press('Space'); pg.wait_for_timeout(300); pg.evaluate("G.closePhone(); 0")
    if os.environ.get('GOLD'): pg.evaluate("G.world.setGold(true); 0")
    if os.environ.get('ALL'): pg.evaluate("Object.values(G.sim.appl).forEach(a=>{a.present=true; a.on=true;}); 0")
    if os.environ.get("EVAL"): pg.evaluate(os.environ["EVAL"] + "; 0")
    pg.add_style_tag(content="#hud,#notif,.toast,#banner,.banner,#hint,#tip{display:none!important}")
    for n,x,z,yaw,pit in V:
        pg.evaluate(f"G.closePhone(); G.sim.minutes={hour*60}; G.view({x},{z},{yaw},{pit}); 0"); pg.wait_for_timeout(1300)
        pg.screenshot(path=f'shots/{pre}_{n}.png')
    print(errs); b.close()
