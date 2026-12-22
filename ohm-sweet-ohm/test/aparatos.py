# Comprueba en cada misión que los aparatos presentes se ven y que a los ausentes no se les puede apuntar.
import sys
from playwright.sync_api import sync_playwright
JS = r"""(() => { const G=window.__game, out=[], bad=[];
for (const id of G.BUILT) {
  G.startMission(id); const c=G.cur; if(!c) { out.push(id+': no cur'); continue; }
  const steps=c.steps||[]; let txt='';
  for (const s of steps) { for (const k of ['text','q']) { let t=s[k]; if (typeof t==='function') { try { t=t(c.ctx); } catch(e) { t=''; } } if (t) txt+=' '+t; } }
  txt=txt.toLowerCase();
  const names={estufa:['estufa'],radiador:['radiador'],secador:['secador'],hervidor:['hervidor'],horno:['horno'],vitro:['vitro'],lavadora:['lavadora'],termo:['termo'],microondas:['microondas'],tele:['tele '],router:['router'],nevera:['nevera'],lampara:['lámpara'],pc:[' pc '],monitor:['monitor'],cargador:['cargador'],bombilla:['bombilla'],foco:['foco']};
  const miss=[];
  for (const [a,ws] of Object.entries(names)) { if (!G.sim.appl[a]) continue; if (ws.some(w=>txt.includes(w)) && !G.sim.appl[a].present) miss.push(a); }
  G.world.update(G.sim, 0.016, {}); const pres=Object.keys(G.sim.appl).filter(a=>G.sim.appl[a].present && G.world.appl[a] && !G.world.appl[a].group.visible);
  const ghost=Object.keys(G.world.appl).filter(a=>G.sim.appl[a] && !G.sim.appl[a].present && (!G.world.appl[a].hit.userData.owner || G.world.appl[a].hit.userData.owner.visible));
  if (ghost.length) bad.push(id+': se puede apuntar a aparatos que no están: '+ghost);
  if (pres.length) bad.push(id+': aparatos presentes invisibles: '+pres);
  out.push(id+' '+(c.M.title||'')+' | absent but named: '+miss.join(',')+(pres.length?' | INVISIBLE: '+pres:''));
}
return {out: out.join('\n'), bad}; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width':900,'height':500}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()); pg.wait_for_timeout(600)
    pg.fill('#nm','Ana'); pg.click('#nmGo'); pg.click('#kOk')
    pg.evaluate("window.__test=true; window.__norender=true; 0")
    r = pg.evaluate(JS); b.close()
    import os
    if os.environ.get('V'): print(r['out'])
    for x in r['bad'] + errs: print('FALLO', x)
    print('aparatos:', 'OK' if not r['bad'] and not errs else 'MAL'); sys.exit(1 if r['bad'] or errs else 0)
