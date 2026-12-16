"""Capturas del final: tormenta, chat del grupo, epílogo y diploma (revisión visual).
Uso: python3 test/shots_final.py"""
import os as _os; _os.makedirs('shots', exist_ok=True)
from playwright.sync_api import sync_playwright
URL = (__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.goto(URL); pg.wait_for_timeout(800)
    pg.fill('#nm', 'Ana Pérez Souto'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__fast=true; window.__test=true; window.G=__game; window.print=()=>{}; 0")
    pg.evaluate("G.autoplay(90).then(()=>0)"); pg.wait_for_selector('#rMenu'); pg.wait_for_timeout(400); pg.screenshot(path='shots/f_examen_fin.png')
    pg.evaluate("G.startMission(91); 0"); pg.wait_for_timeout(300); pg.evaluate("G.closePhone(); G.view(-1.5, 3.5, Math.PI/2, 0.15); 0")
    pg.wait_for_timeout(2500); pg.screenshot(path='shots/f_tormenta.png')
    pg.evaluate("G.openPhone(); 0"); pg.wait_for_timeout(600); pg.screenshot(path='shots/f_grupo.png')
    pg.evaluate("G.showMenu(); 0")
    pg.evaluate("G.autoplay(91).then(()=>0)"); pg.wait_for_selector('#eMenu'); pg.wait_for_timeout(800); pg.screenshot(path='shots/f_epilogo.png')
    pg.click('#eDip'); pg.wait_for_timeout(500); pg.emulate_media(media='print')
    pg.screenshot(path='shots/f_diploma.png', full_page=True)
    b.close()
