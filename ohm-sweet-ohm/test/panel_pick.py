# Comprueba que en la vista del cuadro el ratón selecciona la palanca que tiene debajo (uso: python3 test/panel_pick.py 1210 670 2)
from playwright.sync_api import sync_playwright
import sys
W,H = int(sys.argv[1]), int(sys.argv[2])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width':W,'height':H}, device_scale_factor=float(sys.argv[3]) if len(sys.argv)>3 else 1); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(800)
    pg.fill('#nm','Ana'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.G=__game; G.startMission(0); 0"); pg.wait_for_timeout(2500); pg.evaluate("G.closePhone&&G.closePhone(); 0"); pg.wait_for_timeout(300)
    stable = 0
    for _ in range(80):
        if pg.evaluate("G.mode") == 'play': stable += 1
        else: stable = 0; pg.evaluate("G.closePhone&&G.closePhone(); 0")
        if stable >= 8: break
        pg.wait_for_timeout(500)
    pg.evaluate("G.enterPanel(); 0"); pg.wait_for_timeout(5000)
    print('mode', pg.evaluate("G.mode"))
    pg.evaluate('''(()=>{const w=__game.world; const o=w.pick.bind(w); w.pick=(rc,d,ndc)=>{const r=o(rc,d,ndc); if(ndc&&ndc.x!==0) window.__dbg={ndc:[ndc.x,ndc.y], org:rc.ray.origin.toArray().map(v=>+v.toFixed(3)), dir:rc.ray.direction.toArray().map(v=>+v.toFixed(3)), hit:r&&r.data.id, pt:r&&r.point.toArray().map(v=>+v.toFixed(3))}; return r;}; })()''')
    print('stale?', pg.evaluate('''(()=>{const w=__game.world, cam=w.camera; const L=w.interactables.filter(m=>m.userData.interact.type==='lever');
      const e=m=>[12,13,14].map(i=>+m.matrixWorld.elements[i].toFixed(3));
      const before=L.map(m=>[m.userData.interact.id, e(m), m.matrixAutoUpdate, m.parent && m.parent.matrixAutoUpdate]); const cb=e(cam); const cq=cam.matrixWorld.elements.slice(0,3).map(v=>+v.toFixed(3));
      L.forEach(m=>m.updateWorldMatrix(true,false)); cam.updateMatrixWorld(); const after=L.map(m=>e(m)); return {before, after, cb, ca:e(cam), cq, cqa:cam.matrixWorld.elements.slice(0,3).map(v=>+v.toFixed(3))};})()'''))
    res = pg.evaluate("""(()=>{const w=__game.world, cam=w.camera, out=[]; cam.updateMatrixWorld();
      const r=document.querySelector('canvas').getBoundingClientRect();
      for(const m of w.interactables){ const d=m.userData.interact; if(d.type!=='lever') continue; const v=m.getWorldPosition(m.position.clone()); v.project(cam);
        out.push([d.id, Math.round((v.x+1)/2*r.width + r.left), Math.round((1-v.y)/2*r.height + r.top)]); } return [out, [r.left,r.top,r.width,r.height, innerWidth, innerHeight, devicePixelRatio]];})()""")
    print(res[1])
    for id_, x, y in res[0]:
        pg.mouse.move(x, y); pg.wait_for_timeout(250)
        h = pg.evaluate("(()=>{const h=__game.world.hover; return h? (h.userData.interact.id||h.userData.interact.type) : null})()")
        print(id_, (x,y), '->', h)
        if id_ in ('ID','C3'): pg.screenshot(path=f'/tmp/hover_{id_}.png')
    print(pg.evaluate('''(()=>{const w=__game.world, cam=w.camera; const out=[];
      const levers=w.interactables.filter(m=>m.userData.interact.type==='lever');
      const r=document.querySelector('canvas').getBoundingClientRect();
      const ID=levers[1]; const c=ID.getWorldPosition(ID.position.clone()); const pr=c.clone().project(cam);
      const a=pr.clone(); a.z=-1; a.unproject(cam); const b2=pr.clone(); b2.z=1; b2.unproject(cam);
      for(const m of levers){ const g=m.geometry; if(!g.boundingBox) g.computeBoundingBox(); const bb=g.boundingBox.clone().applyMatrix4(m.matrixWorld);
        let hit=null; for(let t=0;t<=1;t+=0.0005){ const p=a.clone().lerp(b2,t); if(bb.containsPoint(p)){hit=t;break;} }
        out.push([m.userData.interact.id, hit, bb.min.toArray().map(v=>+v.toFixed(2)), bb.max.toArray().map(v=>+v.toFixed(2))]); }
      return {ndc:[pr.x,pr.y], pc:__game.world.panelCam.pos.toArray().map(v=>+v.toFixed(2)), cam:cam.position.toArray().map(v=>+v.toFixed(2)), out};})()'''))
    pg.mouse.move(10,10); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/panel.png')
    print(errs); b.close()
