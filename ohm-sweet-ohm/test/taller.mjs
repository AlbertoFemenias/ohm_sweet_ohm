// Comprobación de los puzzles del taller con 200 semillas: lo medido cuadra con lo que se pregunta
import { MISSIONS } from '../src/missions.js';
import { PUZZLES } from '../src/bench.js';
import { meterRead } from '../src/circuit.js';
import { mulberry32, checkNum } from '../src/util.js';
let f = 0;
for (let k = 0; k < 200; k++) {
  const seed = (Math.random() * 2 ** 31) >>> 0;
  const g = id => { const v = MISSIONS[id].gen(mulberry32((seed ^ (id * 7919 + 13)) >>> 0)); v._price = 0.15; return v; };
  // T2: I = V/R calculada con lo medido frente a la medida en serie
  { const v = g(22), st = { sw: false }; const b = PUZZLES.ohm.build(v, st);
    const Vm = meterRead(b.elems, 'VDC', 'V', b.node('b+'), b.node('b-')).val, Rm = meterRead(b.elems, 'OHM', 'V', b.node('ra'), b.node('rb')).val;
    const Im = meterRead(b.elems, 'ADC', 'A', b.node('s1'), b.node('s2')).val * 1000;
    const ask = MISSIONS[22].steps(v).find(s => s.t === 'ask');
    if (!checkNum(Vm / Rm * 1000, ask.answer, 'rel2') || !checkNum(Im, ask.answer, 'rel2')) { f++; console.log('T2', Vm, Rm, Im, ask.answer); } }
  // T3
  { const v = g(23); const asks = MISSIONS[23].steps(v).filter(s => s.t === 'ask');
    const ser = PUZZLES.serpar.build(v, { cfg: 'serie' }), par = PUZZLES.serpar.build(v, { cfg: 'paralelo' });
    const Rs = meterRead(ser.elems, 'OHM', 'V', ser.node('1a'), ser.node('2b')).val, Rp = meterRead(par.elems, 'OHM', 'V', par.node('1a'), par.node('1b')).val;
    if (!checkNum(Rs, asks[0].answer, 'rel2') || !checkNum(Rp, asks[1].answer, 'rel2')) { f++; console.log('T3', Rs, Rp, asks[0].answer, asks[1].answer); } }
  // T4
  { const v = g(24); const p = PUZZLES.pilas;
    const vs = meterRead(p.build(v, { cfg: 'serie' }).elems, 'VDC', 'V', 'o+', 'o-').val, vp = meterRead(p.build(v, { cfg: 'paralelo' }).elems, 'VDC', 'V', 'o+', 'o-').val, vi = meterRead(p.build(v, { cfg: 'serie', flip: true }).elems, 'VDC', 'V', 'o+', 'o-').val;
    const ask = MISSIONS[24].steps(v).find(s => s.t === 'ask');
    if (vs < 2.5 || !checkNum(vp, ask.answer, 'rel2') || Math.abs(vi) > 0.05 || !p.build(v, { cfg: 'paralelo', flip: true }).shorted) { f++; console.log('T4', vs, vp, vi); } }
}
console.log('Taller: 200 semillas · fallos', f);
