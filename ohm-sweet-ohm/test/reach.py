# Comprueba que se puede llegar andando a todo lo importante
from playwright.sync_api import sync_playwright
url = (__import__('pathlib').Path(__file__).resolve().parents[1] / 'dist' / 'ohm_sweet_ohm.html').as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width':600,'height':400})
    pg.goto(url); pg.wait_for_timeout(500)
    pg.fill('#nm','Ruta'); pg.click('#nmGo'); pg.click('#kOk')
    res = pg.evaluate("""(() => {
      const G = __game; G.startMission(10);
      for (const id of Object.keys(G.sim.appl)) G.sim.appl[id].present = true;
      const st = 0.1, X0 = -3, Z0 = 0, NX = 190, NZ = 120, ok = new Uint8Array(NX * NZ), q = [];
      const idx = (i, j) => j * NX + i;
      const si = Math.round((7.5 - X0) / st), sj = Math.round((2.2 - Z0) / st);
      ok[idx(si, sj)] = 1; q.push([si, sj]);
      while (q.length) { const [i, j] = q.pop(); for (const [di, dj] of [[1,0],[-1,0],[0,1],[0,-1]]) { const a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= NX || c >= NZ || ok[idx(a, c)]) continue; if (G.collide(X0 + a * st, Z0 + c * st)) continue; ok[idx(a, c)] = 1; q.push([a, c]); } }
      const near = (x, z, r) => { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (ok[idx(i, j)] && Math.hypot(X0 + i * st - x, Z0 + j * st - z) <= r) return true; return false; };
      const W = G.world, out = {};
      for (const [id, A] of Object.entries(W.appl)) out[id] = near(A.center.x, A.center.z, 1.6);
      W.sockets.forEach((s, k) => out['enchufe_' + k + '_' + s.room + '_' + s.circuit] = near(s.pos.x, s.pos.z, 1.6));
      Object.assign(out, { cuadro: near(6.1, 1.15, 1.3), contador: near(6.5, 0.1, 1.3), banco: near(15.6, 10.05, 1.3), registro: near(12.6, 5.9, 1.5), terraza: near(-1.5, 2.5, 0.5) });
      for (const r of ['salon','cocina','dormitorio','bano','lavadero']) { const sw = W.switches[r]; }
      return out;
    })()""")
    bad = [k for k, v in res.items() if not v]
    print('inalcanzables:', bad if bad else 'ninguno', '· comprobados:', len(res))
    b.close()
