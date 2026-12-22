// Autojugador para las pruebas: juega cualquier misión como lo haría un alumno que no falla.
// Los pasos de mensaje y las preguntas son genéricos (respuesta correcta del propio paso).
// Para los objetivos (goal, bench, multi) cada misión tiene aquí su guion de acciones, en orden.
// Si un objetivo sigue sin cumplirse tras su guion, el autojugador deja pasar el tiempo simulado.

import { redLoss, VOPTS } from './bench.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms = 8000, what = 'condición') {
  const t0 = performance.now();
  while (!fn()) { if (performance.now() - t0 > ms) throw new Error('Tiempo agotado esperando: ' + what); await sleep(5); }
}

// Operaciones del banco: ['mode','VDC'] · ['jack','A'] · ['probe',rojo,negro] · ['act','c:serie']
async function benchOps(G, ops, { open = true } = {}) {
  if (open) G.openBench();
  await waitFor(() => G.mode === 'bench', 4000, 'abrir el banco');
  for (const [k, a, b] of ops) {
    if (k === 'mode') G.bench.setMode(a);
    else if (k === 'jack') G.bench.setJack(a);
    else if (k === 'probe') { G.bench.probe('red', a); G.bench.probe('black', b); }
    else if (k === 'act') G.bench.act(a);
    await sleep(5);
  }
  await waitFor(() => G.mode !== 'bench', 20000, 'que se cierre el banco');
}

function helpers(G) {
  return {
    on: id => G.interactWith({ type: 'appl', id }),
    lever: id => G.interactWith({ type: 'lever', id }),
    sw: room => G.interactWith({ type: 'switch', room }),
    test: () => G.interactWith({ type: 'test' }),
    label: id => G.readLabel(id),
    meter: c => G.readMeter(c),
    contador: () => G.readContador(),
    panel: () => { G.enterPanel(); G.exitPanel(); },
    step: min => G.step(min),
    bench: (ops, o) => benchOps(G, ops, o),
    waitMode: m => waitFor(() => G.mode === m, 8000, 'modo ' + m),
    G,
  };
}

const LIGHTS = ['salon', 'cocina', 'pasillo', 'dormitorio', 'bano', 'lavadero'];

export const AUTO = {
  90: [
    a => a.bench([['mode', 'OHM'], ['probe', 'ra', 'rb'], ['mode', 'VDC'], ['probe', 'b+', 'b-']]),
    a => a.bench([['mode', 'VDC'], ['act', 'on'], ['probe', 'p10', 'p3'], ['probe', 'p4', 'p3'], ['probe', 'p1', 'p3']]),
  ],
  91: [
    a => a.on('tele'),
    a => a.bench([['mode', 'VDC'], ['probe', 'p9', 'p3'], ['act', 'on'], ['probe', 'p10', 'p3']]),
    null, // esperar a que vuelva la luz
    a => { ['C1', 'C2', 'C3', 'C4', 'C5'].forEach(a.lever); a.lever('ID'); },
    a => { a.lever('C1'); a.lever('C2'); },
    a => a.on('foco'),
    a => { a.lever('ID'); ['C3', 'C4', 'C5'].forEach(a.lever); },
  ],
  81: [a => a.lever('C2'), a => a.lever('C2'), a => a.lever('C2'), a => a.lever('C2')],
  82: [a => ['router', 'nas', 'tele'].forEach(a.label), a => a.lever('C2'), a => a.lever('C2')],
  83: [a => a.on('radiador'), a => a.on('radiador')],
  17: [a => a.bench([['act', 'n+'], ['act', 'n+'], ['act', 'ok'], ...Array(9).fill(['act', 'h-'])])],
  13: [
    a => a.lever('C4'),
    a => a.bench([['act', 'col:tierra'], ['act', 'touch'], ['act', 'wire']]),
    a => a.lever('C4'),
    a => { a.on('lavadora'); a.lever('ID'); },
  ],
  14: [
    a => { ['tele', 'pc', 'lavadora'].forEach(a.on); a.meter('ID'); },
    a => { a.on('calefactor'); if (a.G.cur.v.trip) { a.on('calefactor'); a.lever('ID'); } },
  ],
  15: [a => a.bench([['act', 'ft'], ['act', 'fn']]), a => { a.test(); a.lever('ID'); }],
  16: [a => a.lever('C1'), a => a.sw('pasillo'), a => a.lever('C1')],
  6: [
    a => a.bench([['cpu', '12'], ['gpu', '12'], ['vent', '12'], ['hdd', '12'], ['usb', '5'], ['ssd', '33']].flatMap(([i, b]) => [['act', 'i:' + i], ['act', 'b:' + b]])),
    a => { a.on('pc'); a.meter('C2'); },
    a => a.on('pc'),
  ],
  62: [a => a.bench([['mode', 'VDC'], ['probe', 'p9', 'p3'], ['probe', 'p10', 'p3'], ['act', 'on'], ['probe', 'p10', 'p3'], ['probe', 'p4', 'p3'], ['probe', 'p1', 'p3']])],
  63: [a => a.bench([['c24', 'atx24'], ['ceps', 'eps'], ['cpcie', 'pcie'], ['csata', 'sata']].flatMap(([c, s]) => [['act', 'c:' + c], ['act', 's:' + s]]))],
  64: [a => { a.on('pc'); a.meter('C2'); }, a => a.on('pc')],
  50: [
    a => a.sw('salon'),
    a => a.bench([['act', 'pila'], ['act', 'cable'], ['act', 'sw']]),
    a => a.bench(['clip', 'moneda', 'aluminio', 'goma', 'regla', 'madera'].map(m => ['act', 'm:' + m])),
  ],
  51: [a => ['router', 'tele', 'hervidor'].forEach(a.label), a => { a.on('hervidor'); a.meter('C5'); }, a => a.on('hervidor')],
  3: [
    a => a.bench([['pila', 'dc'], ['movil', 'dc'], ['usb', 'dc'], ['pared', 'ac'], ['fsal', 'dc'], ['fent', 'ac'], ['placa', 'dc'], ['lavadora', 'ac']].flatMap(([i, b]) => [['act', 'i:' + i], ['act', 'b:' + b]])),
    a => a.label('cargador'),
  ],
  4: [
    a => a.label('tele'),
    a => { let d = 230 - a.G.cur.v.v0; const ops = []; while (d >= 50) { ops.push(['act', 'd:50']); d -= 50; } while (d <= -50) { ops.push(['act', 'd:-50']); d += 50; } while (d >= 10) { ops.push(['act', 'd:10']); d -= 10; } while (d <= -10) { ops.push(['act', 'd:-10']); d += 10; } return a.bench(ops); },
  ],
  5: [
    a => { const v = a.G.cur.v; const i = VOPTS.findIndex((_, k) => redLoss(v, k) < v.X); return a.bench([['act', 'v:' + i]]); },
    a => { a.contador(); a.panel(); },
  ],
  7: [a => a.contador(), a => { a.on('hervidor'); a.contador(); }, a => a.on('hervidor')],
  8: [a => ['lavadora', 'horno'].forEach(a.label), a => { a.on('lavadora'); a.on('horno'); }, a => a.on('horno')],
  0: [a => {
    LIGHTS.forEach(a.sw); a.panel(); a.test(); a.lever('ID');
    ['horno', 'vitro', 'lavadora'].forEach(a.on); a.step(6);
    ['horno', 'vitro', 'lavadora'].forEach(a.on); a.step(2);
    ['estufa', 'radiador', 'pc', 'tele', 'monitor'].forEach(a.on); a.step(35);
    a.on('radiador'); a.lever('C2'); a.step(1);
  }],
  1: [a => a.label('secador'), a => { a.on('secador'); a.meter('C5'); }, a => a.on('secador')],
  2: [
    a => ['nevera', 'hervidor', 'tele', 'router', 'estufa'].forEach(a.label),
    a => a.contador(),
    a => { a.on('estufa'); a.step(62); },
    a => a.contador(),
    a => a.on('estufa'),
  ],
  21: [a => a.bench([['act', 'auto'], ['act', 'next'], ['act', 'auto']]), a => a.bench([['mode', 'VDC'], ['probe', 'p+', 'p-'], ['probe', '9+', '9-'], ['mode', 'OHM'], ['probe', 'r1a', 'r1b']])],
  22: [
    a => a.bench([['mode', 'VDC'], ['probe', 'b+', 'b-'], ['mode', 'OHM'], ['probe', 'ra', 'rb']]),
    a => a.bench([['probe', 's1', 's2'], ['mode', 'ADC'], ['jack', 'A']]),
  ],
  23: [
    a => a.bench([['mode', 'OHM'], ['probe', '1a', '1b'], ['probe', '2a', '2b']]),
    a => a.bench([['act', 'c:serie'], ['probe', '1a', '2b']]),
    a => a.bench([['act', 'c:paralelo'], ['probe', '1a', '1b']]),
  ],
  24: [
    a => a.bench([['mode', 'VDC'], ['probe', 'o+', 'o-']]),
    a => a.bench([['act', 'c:paralelo'], ['probe', 'o+', 'o-'], ['act', 'c:serie'], ['act', 'flip']]),
  ],
  9: [
    a => {
      const w = a.G.world, sim = a.G.sim;
      for (const b of [...w.boxes]) {
        a.G.interactWith({ type: 'box', box: b });
        const ap = sim.appl[b.id];
        a.G.interactWith({ type: 'socket', socket: w.sockets.find(s => s.circuit === ap.c && s.room === ap.room) });
      }
    },
    a => { a.on('horno'); a.on('vitro'); a.step(1); },
    a => { a.on('horno'); a.on('vitro'); },
  ],
  10: [
    a => ['pc', 'monitor', 'estufa', 'radiador', 'tele', 'router'].forEach(a.label),
    a => ['pc', 'monitor', 'estufa', 'radiador', 'tele'].forEach(a.on),
    null, // esperar a que salte (el autojugador deja pasar el tiempo)
    a => a.on('radiador'),
    a => { a.lever('C2'); a.step(6); },
  ],
  11: [
    async a => { a.on('lampara'); await a.waitMode('bench'); await a.bench([['mode', 'CONT'], ['probe', 'F', 'N']], { open: false }); },
    a => { a.on('lampara'); a.lever('C2'); },
    a => a.on('lampara'),
    a => a.lever('C2'),
  ],
  12: [
    a => ['estufa', 'radiador', 'calefactor', 'pc', 'monitor', 'tele', 'router'].forEach(a.label),
    a => ['estufa', 'calefactor', 'pc', 'radiador', 'tele'].forEach(a.on),
    null,
    a => a.lever('IGA'),
    a => a.lever('C2'),
    a => { a.lever('IGA'); a.step(12); },
  ],
};

export async function autoplay(G, id, { maxMs = 180000, maxSimMin = 400 } = {}) {
  const t0 = performance.now();
  G.startMission(id);
  await sleep(20); G.closePhone();
  const token = G.cur.token, scripts = (AUTO[id] || []).slice(), A = helpers(G);
  let lastSi = -1, ran = false, simMin = 0, actions = 0;
  const trace = [];
  for (;;) {
    const c = G.cur;
    if (!c || c.token !== token) throw new Error('La misión se ha interrumpido');
    if (c.completed) break;
    if (c.pendingComplete) { G.closePhone(); await sleep(10); continue; }
    if (performance.now() - t0 > maxMs) throw new Error(`Tiempo agotado en el paso ${c.si} (${c.steps[c.si].t})`);
    const s = c.steps[c.si];
    if (G.needsCard && G.needsCard()) { const wasPhone = G.mode === 'phone'; G.showApunte(); await sleep(5); G.closeApunte(); if (!wasPhone && G.mode === 'phone') G.closePhone(); continue; } // como un alumno: abre el apunte nuevo
    if (c.pendingAsk && !c.busy) {
      const e = G.expected(), q = c.pendingAsk;
      const miss = e.needs.filter(n => c.ctx.slots[n] == null);
      if (miss.length) throw new Error(`Pregunta sin datos (${miss.join(', ')}): ${q.q}`);
      G.answer(e.answer);
      await waitFor(() => !G.cur || G.cur.pendingAsk !== q, 4000, 'respuesta aceptada: ' + q.q);
      continue;
    }
    if (s && s.t === 'nb' && s._started && !c.busy) { G.nbComplete(s.c); await sleep(10); continue; }
    if (s && ['goal', 'bench', 'multi'].includes(s.t) && s._started && !c.busy) {
      if (c.si !== lastSi) { lastSi = c.si; ran = false; }
      if (G.mode === 'phone') { G.closePhone(); await sleep(5); } // para actuar en el piso, con el móvil cerrado
      if (!ran) { ran = true; actions++; trace.push(c.si); const fn = scripts.shift(); if (fn) await fn(A); await sleep(10); continue; }
      G.step(1); simMin++;
      if (simMin > maxSimMin) throw new Error('Objetivo atascado: ' + (typeof s.text === 'function' ? s.text(c.ctx) : s.text));
      await sleep(1); continue;
    }
    await sleep(5);
  }
  const r = G.save.missions[id];
  return { id, stars: r && r.stars, errors: r && r.errors, actions, leftover: scripts.length, trace, ms: Math.round(performance.now() - t0) };
}
