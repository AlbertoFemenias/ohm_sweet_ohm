"""Mudanza (misión 9): lleva cada caja a su enchufe apuntando de verdad, como un jugador."""
import sys
import math, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width':900,'height':500}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(600)
    pg.fill('#nm','Ana'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__test=true; window.__norender=true; window.G=__game; G.startMission(9); 0"); pg.wait_for_timeout(400)
    for k in range(30):
        if pg.evaluate("G.cur.steps[G.cur.si] && G.cur.steps[G.cur.si].t") == 'ask' and pg.evaluate('G.mode') != 'phone': pg.evaluate("G.openPhone(); 0"); pg.wait_for_timeout(300)
        e = pg.evaluate("G.expected()")
        if e: pg.evaluate(f"G.answer({json.dumps(e['answer'])}); 0"); pg.wait_for_timeout(150); continue
        if pg.evaluate("G.cur.steps[G.cur.si] && G.cur.steps[G.cur.si].t==='goal'") : break
        pg.evaluate("G.advance(); 0"); pg.wait_for_timeout(500)
    print('paso:', pg.evaluate("G.cur.steps[G.cur.si] && G.cur.steps[G.cur.si].t"), pg.evaluate("G.mode"))
    pg.evaluate("if (G.needsCard()) { G.showApunte(); G.closeApunte(); } G.closePhone(); 0")
    fails = []
    boxes = pg.evaluate("G.world.boxes.map(b=>({id:b.id, x:b.group.position.x, z:b.group.position.z}))")
    print(len(boxes), [x['id'] for x in boxes])
    # antes de colocar nada: apuntar a cada sitio de aparato ausente no debe ofrecer nada del aparato
    for bx in boxes:
        info = pg.evaluate(f"(()=>{{const b=G.world.boxes.find(b=>b.id==='{bx['id']}'); const it=G.world.interactables.find(m=>m.userData.interact&&m.userData.interact.box===b); const d=it.userData.interact; return {{cat: G.sim.appl[b.id].c, room: G.sim.appl[b.id].room}};}})()")
        pg.evaluate(f"(()=>{{const b=G.world.boxes.find(b=>b.id==='{bx['id']}'); const it=G.world.interactables.find(m=>m.userData.interact&&m.userData.interact.box===b); G.interactWith(it.userData.interact);}})()")
        socks = pg.evaluate(f"G.world.sockets.map((s,i)=>({{i, c:s.circuit, room:s.room, x:s.pos.x, y:s.pos.y, z:s.pos.z, nx:s.group.matrixWorld.elements[8], nz:s.group.matrixWorld.elements[10]}})).filter(s=>s.c==='{info['cat']}' && s.room==='{info['room']}')")
        ok=False
        for s in socks:
            px, pz = s['x'] + s['nx']*0.9, s['z'] + s['nz']*0.9
            yaw = math.atan2(s['nx'], s['nz'])  # mirar hacia -normal
            pitch = math.atan2(s['y'] - 1.62, 0.9)
            if pg.evaluate('G.mode') != 'play':
                print('   MODO', pg.evaluate('G.mode'), '·', pg.evaluate("(document.querySelector('#phone')||{}).innerText||''")[-300:].replace('\n',' | ')); pg.evaluate("if (G.needsCard()) { G.showApunte(); G.closeApunte(); } G.closePhone(); 0"); pg.wait_for_timeout(200)
            pg.evaluate(f"G.view({px},{pz},{yaw},{pitch}); 0"); pg.wait_for_timeout(250)
            a = pg.evaluate("G.aim ? {t:G.aim.data.type, id:G.aim.data.id, idx: G.aim.data.socket && G.aim.data.socket.idx, act: G.describe(G.aim.data).act} : null")
            if a and a['t']=='socket' and a['idx']==s['i']:
                pg.evaluate("G.interactWith(G.aim.data); 0"); ok=True; print('OK ', bx['id'].ljust(11), s['c'], s['room'], '·', a['act']); break
            else: print('   ', bx['id'], 'en', s['i'], '→', a, pg.evaluate('G.pickInfo()'), pg.evaluate('G.mode'), pg.evaluate('[G.player.x,G.player.z]'))
        if not ok: print('FALLO', bx['id'], info); fails.append(bx['id'])
    print('colocados', pg.evaluate("G.cur.ctx.state.placed"), pg.evaluate("document.querySelector('#goal') && document.querySelector('#goal').textContent"))
    print(errs); b.close()
    print('mudanza:', 'OK' if not fails and not errs else 'MAL'); sys.exit(1 if fails or errs else 0)
