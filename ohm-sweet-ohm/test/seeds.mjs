// Comprueba 200 semillas: valores lejos de los límites y disparos según la tabla
import { MISSIONS } from '../src/missions.js';
import { ORDER } from '../src/story.js';
const DEMO_IDS = ORDER.filter(id => MISSIONS[id]);
import { Sim, tripTimeMin } from '../src/sim.js';
import { mulberry32, checkNum } from '../src/util.js';
const ctxStub = sim => ({ sim, state: {}, world: { setPIALabel() {}, setRegistroVisible() {}, spawnBox() {}, clearBoxes() {}, setStorm() {} } });
let fails = 0; const F = m => { fails++; if (fails < 20) console.log('FALLO', m); };
const stats = { m10t: [], m12t16: [] };
for (let k = 0; k < 200; k++) {
  const seed = (Math.random() * 2 ** 31) >>> 0;
  for (const id of DEMO_IDS) {
    const M = MISSIONS[id];
    const v = M.gen(mulberry32((seed ^ (id * 7919 + 13)) >>> 0)); v._price = 0.15; v._pp = 0.10; v._sun = 3.5;
    const qs = M.steps(v).filter(s => s.t === 'ask' && typeof s.answer === 'number').map(s => ({ ...s, type: s.kind }));
    if (id === 2) { const vals = M.items(v).map(i => i.kWh).sort((a, b) => a - b); for (let i = 1; i < vals.length; i++) if (vals[i] - vals[i - 1] < 0.05) F('m2 orden demasiado ajustado'); }
    for (const q of qs) {
      if (q.type === 'num') {
        // la respuesta redondeada a 2 decimales tiene que entrar en la tolerancia
        const r2 = Math.round(q.answer * 100) / 100;
        if (!checkNum(r2, q.answer, q.tol)) F(`m${id} redondeo ${q.answer}`);
        if (q.tol === 'rel2' && !checkNum(Math.round(q.answer * 10) / 10, q.answer, 'rel2') && q.answer > 5) F(`m${id} 1 decimal no entra ${q.answer}`);
      }
    }
    // simulación
    const sim = new Sim(); sim.reset({ contracted: M.contracted || 3.45 });
    M.setup(v, sim, ctxStub(sim));
    const trips = []; sim.on((e, d) => trips.push([e, d.what, d.kind, sim.minutes]));
    const t0 = sim.minutes;
    if (id === 10) {
      for (const a of ['pc', 'monitor', 'estufa', 'radiador', 'tele']) sim.appl[a].on = true;
      const r = sim.demandI('C2') / 16; if (r < 1.2 || r > 1.4) F('m10 ratio ' + r);
      for (let t = 0; t < 40; t += 0.05) sim.step(0.05);
      const tr = trips.find(t => t[1] === 'C2'); if (!tr) F('m10 no salta'); else { const dt = tr[3] - t0; stats.m10t.push(dt); if (dt < 20 || dt > 30.1) F('m10 tiempo ' + dt); }
      if (trips.some(t => t[0] === 'cut' || t[1] === 'IGA')) F('m10 corta contador/IGA');
    }
    if (id === 12) {
      for (const a of ['estufa', 'calefactor', 'pc', 'radiador', 'tele']) sim.appl[a].on = true;
      const I = sim.demandI('C2'); if (I / 25 > 1.0 || I / 25 < 0.9) F('m12 ratio25 ' + I / 25);
      for (let t = 0; t < 180; t += 0.1) sim.step(0.1);
      if (trips.length) F('m12 con 25 A ha saltado algo ' + JSON.stringify(trips));
      if (sim.circ.C2.temp < 75) F('m12 cable no se calienta ' + sim.circ.C2.temp);
      sim.circ.C2.In = 16; sim.circ.C2.heat = 0; const t1 = sim.minutes;
      for (let t = 0; t < 30; t += 0.05) sim.step(0.05);
      const tr = trips.find(t => t[1] === 'C2'); if (!tr) F('m12 16A no salta'); else { const dt = tr[3] - t1; stats.m12t16.push(dt); if (dt < 1 || dt > 10.1 || tr[2] !== 'thermal') F('m12 tiempo16 ' + dt); }
    }
    if (id === 9) {
      for (const a of ['bombilla', 'router', 'tele', 'estufa', 'nevera', 'microondas', 'horno', 'vitro', 'lavadora', 'termo']) sim.appl[a].present = true;
      sim.appl.nevera.on = sim.appl.router.on = sim.appl.bombilla.on = true; sim.appl.horno.on = sim.appl.vitro.on = true;
      for (let t = 0; t < 30; t += 0.1) sim.step(0.1);
      if (trips.length) F('m9 salta algo ' + JSON.stringify(trips));
    }
    if (id === 11) {
      sim.appl.lampara.unplugged = false; sim.appl.lampara.on = true; sim.setLever('C2', true);
      if (!(trips[0] && trips[0][1] === 'C2' && trips[0][2] === 'magnetic' && trips[0][3] === t0)) F('m11 no magnética al instante');
    }
    if (id === 1 || id === 2) {
      const ap = id === 1 ? 'secador' : 'estufa'; sim.appl[ap].on = true;
      for (let t = 0; t < 70; t += 0.1) sim.step(0.1);
      if (trips.length) F(`m${id} salta ` + JSON.stringify(trips));
    }
  }
}
// reglas de disparo de la tabla
const chk = (r, lo, hi) => { const t = tripTimeMin(r); if (!(t >= lo && t <= hi)) F(`curva ${r} → ${t}`); };
chk(1.0, Infinity, Infinity); chk(1.13, Infinity, Infinity); chk(1.2, 20, 30); chk(1.45, 20, 30); chk(1.5, 1, 10); chk(3, 1, 10); chk(9, 1, 1);
const s = new Sim(); s.reset(); s.appl.lavadora.present = true; s.appl.lavadora.on = true; s.appl.lavadora.faultLeak = 40; let ev = []; s.on((e, d) => ev.push(d.what)); s.step(0); if (!ev.includes('ID')) F('ID no salta con 40 mA');
const s2 = new Sim(); s2.reset(); s2.appl.lavadora.present = true; s2.appl.lavadora.on = true; s2.appl.lavadora.faultLeak = 15; ev = []; s2.on((e, d) => ev.push(d.what)); for (let i = 0; i < 100; i++) s2.step(0.5); if (ev.length) F('ID salta con 15 mA');
const s3 = new Sim(); s3.reset({ contracted: 3.45 }); for (const a of ['horno', 'vitro']) { s3.appl[a].present = true; s3.appl[a].on = true; } ev = []; s3.on((e) => ev.push(e)); for (let i = 0; i < 4.9 / 0.1; i++) s3.step(0.1); const before = ev.includes('cut'); for (let i = 0; i < 3; i++) s3.step(0.1); if (before || !ev.includes('cut')) F('contador no corta a los 5 min');
// --- capítulos 1 a 4: comprobaciones propias de cada misión, 200 semillas ---
import { redLoss, VOPTS } from '../src/bench.js';
const BASEW = 200 + 10 + 6 * 9; // nevera + router + 6 luces
for (let k = 0; k < 200; k++) {
  const r = mulberry32(k * 7919 + 1);
  const v5 = MISSIONS[5].gen(r);
  if (redLoss(v5, 0) < v5.X) F('m5: con 230 V ya se cumple el objetivo');
  if (!VOPTS.some((_, i) => redLoss(v5, i) < v5.X)) F('m5: ninguna tensión cumple el objetivo');
  const v8 = MISSIONS[8].gen(r);
  if (v8.Wl + v8.Wh + BASEW <= 3450 * 1.05) F('m8: lavadora + horno no pasan claramente de 3,45 kW');
  if (v8.Wl + BASEW >= 3450) F('m8: la lavadora sola ya pasa de 3,45 kW');
  const v7 = MISSIONS[7].gen(r);
  if (!(v7.Cest - v7.Creal >= 50 && v7.Creal > 100 && v7.b > v7.a)) F('m7: lecturas incoherentes');
  const v4 = MISSIONS[4].gen(r);
  if ((v4.v0 - 230) % 10 !== 0) F('m4: desde la tensión inicial no se llega a 230 V con saltos de 10');
}
// capítulo 7: las fugas de las preguntas de sí o no quedan lejos de 30 mA (≤ 15 o ≥ 40)
for (let k = 0; k < 200; k++) {
  const v = MISSIONS[14].gen(mulberry32(k * 31 + 5)), tot = 4 + v.f;
  if (!(tot <= 15 || tot >= 40)) F('m14: fuga total en zona dudosa ' + tot);
  if (v.a + v.b < 40) F('m14: suma de fugas en zona dudosa ' + (v.a + v.b));
}
{ const s = new Sim(); s.reset(); s.appl.lavadora.present = true; s.appl.lavadora.fault = 'chassis'; s.earth.ok = false; let e = []; s.on((x, d) => e.push(d.what)); s.step(0.5); if (e.includes('ID')) F('m13: salta sin tierra');
  s.earth.ok = true; s.step(0.1); if (!e.includes('ID')) F('m13: no salta con tierra'); }
// capítulo 8: la autonomía medida en la simulación cuadra con la calculada (±2 %)
let maxErrAut = 0;
for (let k = 0; k < 200; k++) {
  const v = MISSIONS[82].gen(mulberry32(k * 131 + 9));
  const s = new Sim(); s.reset(); MISSIONS[82].setup(v, s, ctxStub(s)); s.step(0);
  s.setLever('C2', false); for (let i = 0; i < 400 && s.ups.Wh > 0; i++) s.step(0.5 + (i % 3) * 0.37); // pasos irregulares, como el bucle real
  if (s.ups.tEmpty == null) { F('m82: el SAI no se agota'); continue; }
  const err = Math.abs((s.ups.tEmpty - s.ups.tBatt) - v.aut) / v.aut; maxErrAut = Math.max(maxErrAut, err);
  if (err > 0.02) F('m82: autonomía medida ' + (s.ups.tEmpty - s.ups.tBatt).toFixed(2) + ' frente a ' + v.aut.toFixed(2));
  if (v.aut2 < 45) F('m82: sin la tele no llega a 45 min');
}
{ const s = new Sim(); s.reset(); MISSIONS[83].setup({}, s, ctxStub(s)); s.appl.radiador.on = true; let e = []; s.on(x => e.push(x)); s.step(0); if (!e.includes('upsOver') || s.working('router')) F('m83: el radiador no sobrecarga el SAI'); s.appl.radiador.on = false; s.step(0); if (!s.working('router')) F('m83: no se recupera'); }
// final: en el examen, las preguntas de sí o no quedan lejos de los límites
for (let k = 0; k < 200; k++) {
  const v = MISSIONS[90].gen(mulberry32(k * 17 + 3)), r = (v.c2[0] + v.c2[1]) / 230 / 16, f = v.fug[0] + v.fug[1];
  if (r > 0.85 && r < 1.2) F('m90: C2 en zona dudosa ' + r.toFixed(2));
  if (f > 15 && f < 40) F('m90: fuga en zona dudosa ' + f);
  const w = MISSIONS[91].gen(mulberry32(k * 19 + 1)), aut = w.Wh * 0.85 / (w.W.router + w.W.nas + w.W.tele) * 60, aut2 = w.Wh * 0.85 / (w.W.router + w.W.nas) * 60;
  if (!(aut < 45 && aut2 > 45)) F('m91: la historia del SAI no cuadra ' + aut.toFixed(1) + ' / ' + aut2.toFixed(1));
}
// la lavadora sola no hace cortar el contador, y con el horno sí
{ const s = new Sim(); s.reset({ contracted: 3.45 }); for (const a of ['nevera', 'router', 'lavadora', 'horno']) { s.appl[a].present = true; s.appl[a].on = true; } s.appl.lavadora.W = 1800; s.appl.horno.W = 2000; let e = []; s.on(x => e.push(x)); for (let i = 0; i < 80; i++) s.step(0.1); if (!e.includes('cut')) F('m8: no corta con lavadora y horno');
  s.appl.horno.on = false; for (let i = 0; i < 40; i++) s.step(0.1); if (!e.includes('restore') || !s.supplyOK()) F('m8: no se rearma al apagar el horno'); }
const mm = a => a.length ? [Math.min(...a).toFixed(1), Math.max(...a).toFixed(1)] : null;
console.log(`200 semillas · fallos: ${fails} · error máx. autonomía SAI ${(maxErrAut * 100).toFixed(3)} % · M10 salta entre ${mm(stats.m10t)} min · M12 con 16 A salta entre ${mm(stats.m12t16)} min`);
process.exit(fails ? 1 : 0);
