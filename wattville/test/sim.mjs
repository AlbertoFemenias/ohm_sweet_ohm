// Pruebas del simulador contra cuentas hechas a mano.
import { Bench } from '../src/bench.js';
globalThis.CDW_STRICT = true;
let bad = 0;
const near = (name, got, want, tol = 0.02) => { const ok = Math.abs(got - want) <= Math.abs(want) * tol + 1e-3; if (!ok) bad++; console.log(ok ? '  ok ' : ' MAL ', name, got.toFixed(4), 'esperado', want); };
const run = (b, s, dt = 1 / 60) => { for (let t = 0; t < s; t += dt) b.step(dt); };
const mk = (parts, wires, o = {}) => new Bench({ parts, wires, ...o });

{ // Ohm
  const b = mk([['b', 'bateria', 0, 0, 0, { v: 12 }], ['r', 'resistencia', 0, 0, 0, { r: 24 }]], [['b.+', 'r.1'], ['r.2', 'b.−']]);
  run(b, 0.1); near('I = 12/24', b.part('r').i, 0.5); near('corriente en el cable', b.wires[0].i, 0.5);
}
{ // serie y paralelo
  const b = mk([['b', 'bateria', 0, 0, 0, { v: 12 }], ['r', 'resistencia', 0, 0, 0, { r: 100 }], ['s', 'resistencia', 0, 0, 0, { r: 50 }]], [['b.+', 'r.1'], ['r.2', 's.1'], ['s.2', 'b.−']]);
  run(b, 0.1); near('serie', b.part('r').i, 0.08);
  b.meter.on = true; b.setMeter('ohm'); 
  const c = mk([['r', 'resistencia', 0, 0, 0, { r: 100 }], ['s', 'resistencia', 0, 0, 0, { r: 50 }]], [['r.1', 's.1'], ['r.2', 's.2']], { meter: 'ohm' });
  c.probe('red', 'r.1'); c.probe('black', 'r.2'); run(c, 0.1); near('óhmetro en paralelo', c.meter.val, 33.33);
}
{ // LED con 330 Ω a 9 V
  const b = mk([['b', 'bateria', 0, 0, 0, { v: 9 }], ['r', 'resistencia', 0, 0, 0, { r: 330 }], ['d', 'led', 0, 0]], [['b.+', 'r.1'], ['r.2', 'd.+'], ['d.−', 'b.−']]);
  run(b, 0.1); near('LED', b.part('d').i, 0.0211);
}
{ // diferencial y tierra
  const parts = [['g', 'red', 0, 0], ['id', 'diferencial', 0, 0, 0, { ma: 30 }], ['ap', 'aparato', 0, 0, 0, { w: 2000, on: true, fault: 100 }], ['p', 'paco', 0, 0]];
  const base = [['g.L', 'ap.L'], ['g.N', 'ap.N'], ['p.mano', 'ap.T']];
  const b = mk(parts, base); run(b, 0.1); near('corriente por Paco', b.part('p').i, 230 / 1100, 0.03);
  const c = mk(parts, [...base, ['g.T', 'ap.T']]); run(c, 0.1); near('Paco con tierra', c.part('p').i, 230 * 15 / 117 / 1000, 0.05);
  const d = mk(parts, [['g.L', 'id.L'], ['g.N', 'id.N'], ['id.L2', 'ap.L'], ['id.N2', 'ap.N'], ['g.T', 'ap.T']]); run(d, 0.1); near('salta el diferencial', d.part('id').st.on ? 1 : 0, 0);
  const e = mk(parts.map(p => p[0] === 'ap' ? ['ap', 'aparato', 0, 0, 0, { w: 2000, on: true }] : p), [['g.L', 'id.L'], ['g.N', 'id.N'], ['id.L2', 'ap.L'], ['id.N2', 'ap.N'], ['g.T', 'ap.T']]); run(e, 1); near('sin fuga no salta', e.part('id').st.on ? 1 : 0, 1);
}
{ // PIA: 16 A aguanta 16, salta con 20, y al instante con un corto
  const mkp = w => mk([['g', 'red', 0, 0], ['q', 'pia', 0, 0, 0, { a: 16 }], ['ap', 'aparato', 0, 0, 0, w]], [['g.L', 'q.L'], ['g.N', 'q.N'], ['q.L2', 'ap.L'], ['q.N2', 'ap.N']]);
  let b = mkp({ w: 3600, on: true }); run(b, 20); near('16 A aguanta', +b.part('q').st.on, 1);
  b = mkp({ w: 5000, on: true }); run(b, 8); near('22 A salta', +b.part('q').st.on, 0); console.log('     por', b.part('q').st.trip);
  b = mkp({ w: 100, short: true }); run(b, 0.05); near('corto', +b.part('q').st.on, 0); console.log('     por', b.part('q').st.trip);
}
const wave = { dt: 0.0002, speed: 0.04 };
{ // puente rectificador con y sin condensador
  const P = [['g', 'alterna', 0, 0, 0, { vp: 17, f: 50 }], ...[1, 2, 3, 4].map(i => ['d' + i, 'diodo', 0, 0]), ['r', 'bobinado', 0, 0, 0, { r: 20 }], ['o', 'osciloscopio', 0, 0]];
  const W = [['g.A', 'd1.A'], ['g.B', 'd2.A'], ['d1.K', 'r.1'], ['d2.K', 'r.1'], ['d3.A', 'r.2'], ['d4.A', 'r.2'], ['d3.K', 'g.A'], ['d4.K', 'g.B'], ['o.señal', 'r.1'], ['o.masa', 'r.2']];
  let b = mk(P, W, { mode: 'wave', wave }); run(b, 4); const m = b.part('o').st.buf.slice(-200);
  near('pico rectificado', Math.max(...m), 15.6, 0.03); near('mínimo ≈ 0', Math.min(...m), 0, 0); near('media', m.reduce((a, x) => a + x) / m.length, 9.6, 0.08);
  b = mk([...P, ['c', 'condensador', 0, 0, 0, { uf: 4700 }]], [...W, ['c.+', 'r.1'], ['c.−', 'r.2']], { mode: 'wave', wave }); run(b, 6);
  const q = b.part('o').st.buf.slice(-200); near('rizado con 4700 µF', Math.max(...q) - Math.min(...q), 1.2, 0.35);
}
{ // conversor reductor: Vsal ≈ D · Vent
  const b = mk([['g', 'bateria', 0, 0, 0, { v: 24 }], ['q', 'pwm', 0, 0, 0, { duty: 50, f: 1000 }], ['d', 'diodo', 0, 0], ['l', 'bobina', 0, 0, 0, { h: 0.01 }], ['c', 'condensador', 0, 0, 0, { uf: 470 }], ['r', 'bobinado', 0, 0, 0, { r: 6 , lag: 200}]],
    [['g.+', 'q.1'], ['q.2', 'l.1'], ['d.K', 'l.1'], ['d.A', 'g.−'], ['l.2', 'c.+'], ['c.−', 'g.−'], ['r.1', 'l.2'], ['r.2', 'g.−']], { mode: 'wave', wave: { dt: 0.00005, speed: 0.02 } });
  run(b, 8); near('buck al 50 %', b.part('r').st.avg, 11.65, 0.05);
}
{ // transporte con transformadores
  const b = mk([['g', 'central', 0, 0, 0, { v: 230 }], ['u', 'trafo', 0, 0, 0, { k: 20 }], ['l', 'linea', 0, 0, 0, { r: 8 }], ['d', 'trafo', 0, 0, 0, { k: 1 / 20 }], ['r', 'resistencia', 0, 0, 0, { r: 10 }]],
    [['g.A', 'u.A'], ['g.B', 'u.B'], ['u.C', 'l.A'], ['u.D', 'l.B'], ['l.C', 'd.A'], ['l.D', 'd.B'], ['d.C', 'r.1'], ['d.D', 'r.2']]);
  run(b, 0.1); near('tensión al final', b.part('r').u, 229, 0.02); near('pérdida', b.part('l').loss, 10.6, 0.1);
}
{ const b = mk([['f', 'atx', 0, 0], ['s', 'interruptor', 0, 0]], [['f.PS_ON', 's.1'], ['s.2', 'f.GND']]); run(b, 0.2); near('5VSB en reposo', b.v('f.5VSB') - b.v('f.GND'), 5.04); near('12 V en reposo', b.part('f').rail, 0); b.click('s'); run(b, 0.2); near('12 V en marcha', b.part('f').rail, 12.1); }
console.log(bad ? `\n${bad} fallos` : '\nSimulador: todo cuadra'); process.exit(bad ? 1 : 0);
