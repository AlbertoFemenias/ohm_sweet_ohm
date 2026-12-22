// Autojugador: resuelve todas las misiones con las mismas acciones que tiene el jugador
// y comprueba que ninguna etapa se da por buena antes de hacer nada.
import { Bench } from '../src/bench.js';
import { LEVELS, planEval } from '../src/levels.js';
import { JOBS } from '../src/jobs.js';
import { DEFS } from '../src/parts.js';
globalThis.CDW_STRICT = true;
const only = process.argv[2]; let bad = 0;
const err = (l, m) => { bad++; console.log(`  MAL ${l.id} ${l.title}: ${m}`); };
const run = (b, s) => { for (let t = 0; t < s; t += 1 / 60) b.step(1 / 60); };
export function play(l, onStage) {
  const b = new Bench(l); l.start?.(b); l.stages[0].setup?.(b);
  for (let i = 0; i < l.stages.length; i++) {
    const s = l.stages[i];
    if (b.stage !== i) { err(l, `etapa ${i + 1} esperada y está en la ${b.stage + 1}`); return b; }
    if (s.predict) b.predict(s.predict.good);
    b.hold = 0; run(b, s.ask ? 0.3 : (s.hold ?? 0.5) + 0.4);
    if (b.stage !== i) { err(l, `la etapa ${i + 1} se supera sola`); return b; }
    s.hud?.(b); s.tip?.(b);
    for (const a of s.sol) { if (b.stage !== i) break; if (a[0] === 'wait') run(b, a[1]); else { const r = b.act(a); if (a[0] === 'w' && !r) err(l, 'cable rechazado ' + a.join(' ')); if (a[0] === 'x' && !r) err(l, 'no se puede cortar ' + a.join(' ')); if ((a[0] === 'a') && !r) err(l, 'respuesta rechazada ' + a[1]); run(b, 0.05); } b.cur?.hud?.(b); b.cur?.tip?.(b); }
    if (b.stage === i) run(b, 3);
    if (b.stage === i) { err(l, `la etapa ${i + 1} no se completa con su solución: «${s.goal}»`); if (process.env.V) for (const p of b.parts) console.log('    ', p.id, DEFS[p.type].info(p), JSON.stringify(p.st, (k, v) => k === 'buf' ? undefined : v)); return b; }
  }
  if (!b.done) err(l, 'no termina');
  const sh = b.hist.filter(h => h.type === 'shock').length; if (sh) err(l, `la solución toca cables con tensión (${sh})`);
  return b;
}
for (const l of [...LEVELS, ...JOBS]) {
  if (only && l.id !== only) continue;
  const t0 = Date.now();
  if (l.kind === 'plan') { const a = planEval(l.plan, Object.fromEntries(l.plan.tasks.map(t => [t.id, t.at]))), z = planEval(l.plan, l.plan.sol); if (a.ok) err(l, 'ya resuelto'); if (!z.ok) err(l, 'solución no vale ' + JSON.stringify(z)); console.log(`${l.id} ${l.title}: ${a.cost.toFixed(2)} → ${z.cost.toFixed(2)}`); continue; }
  for (const s of l.stages) if (!s.hints?.length || !s.sol || !s.say) err(l, 'falta pista, solución o diálogo');
  const b = play(l); console.log(`${b.done ? 'ok ' : '-- '} ${l.id} ${l.title} · ${l.stages.length} etapas · ${Date.now() - t0} ms · fallos ${b.fails}`);
}
console.log(bad ? `\n${bad} problemas` : '\nTodas las misiones se pueden ganar'); process.exit(bad ? 1 : 0);
