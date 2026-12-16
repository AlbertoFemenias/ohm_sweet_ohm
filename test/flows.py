import os as _os; _os.makedirs('shots', exist_ok=True)
from playwright.sync_api import sync_playwright
import os
PW = os.environ.get('OSO_TEACHER_PW')
if not PW: raise SystemExit('Define OSO_TEACHER_PW con la contraseña del profesor (no se guarda en el repo).')
import json, os
url = (__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    ctx = b.new_context(viewport={'width':640,'height':400}, accept_downloads=True)
    pg = ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(600)
    pg.fill('#nm','Ana López Rey'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("__game.save.missions[1]={done:true,stars:2,qs:[{q:'q',a:'8,26 A',n:2}],final:'x',finalQ:'fq',finalN:1,hints:1,errors:1}; 0")
    # volver a entrar: recuerda al alumno
    pg.evaluate("localStorage.setItem('luzcasa3d_v1', JSON.stringify(__game.save)); 0")
    pg.reload(); pg.wait_for_timeout(600)
    out['recuerda'] = 'Ana López Rey' in pg.inner_text('#menu')
    # guardar
    with pg.expect_download() as d: pg.click('#mSave')
    path = d.value.path(); code = open(path).read().strip()
    out['codigo'] = code[:20]
    # importar válido
    pg.evaluate("G0 = __game; G0.save.name = 'Otro Nombre'; 0")
    pg.set_input_files('#fileIn', files=[{'name':'p.txt','mimeType':'text/plain','buffer':code.encode()}]); pg.wait_for_timeout(1500)
    out['import_ok'] = 'cargado' in pg.inner_text('#toast') and pg.evaluate("__game.save.name") == 'Ana López Rey'
    # manipulado
    import base64, re
    pre, rest = code.split(':',1); b64, h = rest.split('.')
    data = json.loads(base64.b64decode(b64).decode()); data['missions']['1']['stars']=3
    bad = pre+':'+base64.b64encode(json.dumps(data).encode()).decode()+'.'+h
    pg.set_input_files('#fileIn', files=[{'name':'p.txt','mimeType':'text/plain','buffer':bad.encode()}]); pg.wait_for_timeout(1500)
    out['import_manipulado_rechazado'] = 'no es válido' in pg.inner_text('#toast')
    # modo profesor
    pg.keyboard.type(PW); pg.wait_for_timeout(300)
    out['profesor_on'] = pg.is_visible('#teachBadge') and pg.is_visible('#mTeach')
    out['profesor_desbloquea'] = pg.evaluate("[...document.querySelectorAll('.mis[data-m]')].every(b=>!b.disabled)")
    pg.click('#mTeach'); pg.wait_for_timeout(300); pg.screenshot(path='shots/f_teacher.png')
    pg.click('#cfX')
    # saltar misión 2 en modo profesor
    pg.evaluate("window.__fast=true; __game.startMission(2); 0"); pg.wait_for_timeout(500)
    pg.click('#tSkip'); pg.wait_for_timeout(300)
    out['saltada'] = pg.evaluate("__game.save.missions[2].skipped")
    pg.click('#rMenu')
    pg.keyboard.type(PW); pg.wait_for_timeout(300)
    out['profesor_off'] = not pg.is_visible('#teachBadge')
    # PDF
    pg.evaluate("window.print=()=>{}; __game.exportPDF(); 0"); pg.wait_for_timeout(300)
    pg.emulate_media(media='print')
    pg.pdf(path='shots/informe.pdf', format='A4', print_background=True)
    pg.emulate_media(media='screen')
    out['pdf_tiene_saltado'] = '(saltado · modo profesor)' in pg.inner_html('#print')
    out['pdf_diploma'] = 'Electricista de confianza del bloque' in pg.inner_html('#print')
    # empezar de cero
    pg.click('#mReset'); pg.click('#rY'); pg.wait_for_timeout(300)
    out['reset'] = pg.is_visible('#nm')
    out['errs'] = errs
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=1))
