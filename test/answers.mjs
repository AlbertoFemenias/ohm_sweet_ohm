// Comprueba que las preguntas tipo test no se acierten «por la longitud»:
// la respuesta buena no puede ser claramente la más larga, y en conjunto no debe ser la más larga casi siempre.
import { MISSIONS } from '../src/missions.js';
import { ORDER, missionCode } from '../src/story.js';
import { mulberry32 } from '../src/util.js';
const verbose = process.argv.includes('-v');
let total = 0, longest = 0, shortest = 0, bad = [];
const stub = { slots: {}, sv: new Proxy({}, { get: () => 1 }), flags: {} };
for (const id of ORDER) {
  const M = MISSIONS[id]; if (!M) continue;
  for (let seed = 1; seed <= 3; seed++) {
    const v = M.gen(mulberry32(seed)); v._price = 0.15; v._pp = 0.1; v._sun = 3.5;
    const steps = M.steps(v), asks = [];
    for (const s of steps) { if (s.t === 'ask') asks.push(s); if (s.t === 'multi') for (const it of s.items || []) if (it.ask) asks.push(it.ask); }
    for (const s of asks) {
      if (s.kind !== 'choice' || !Array.isArray(s.options)) continue;
      const opts = s.options.map(o => typeof o === 'function' ? o(stub) : String(o));
      if (opts.every(o => /^[\d.,\s]+[A-Za-zΩ%€·/ ]*$/.test(o) && o.length < 14)) continue; // opciones numéricas: no aplica
      if (seed > 1) continue; // los textos no dependen de la semilla
      total++;
      const L = opts.map(o => o.length), c = s.correct, others = L.filter((_, i) => i !== c);
      if (L[c] > Math.max(...others)) longest++;
      if (L[c] < Math.min(...others)) shortest++;
      const ratio = L[c] / Math.max(...others);
      if (ratio > 1.3) bad.push(`${missionCode(id)} «${s.q.slice(0, 60)}» buena ${L[c]} car. vs ${Math.max(...others)}`);
      if (verbose) console.log(`${missionCode(id)}\t${ratio.toFixed(2)}\t${s.q.slice(0, 70)}\n   ${opts.map((o, i) => (i === c ? '✔ ' : '  ') + o).join('\n   ')}`);
    }
  }
}
console.log(`Preguntas tipo test: ${total} · la buena es la más larga en ${longest} (${Math.round(longest / total * 100)} %) · la más corta en ${shortest}`);
if (bad.length) { console.log('✘ La buena destaca por larga (>30 % más que cualquier otra):\n  ' + bad.join('\n  ')); }
const okShare = longest / total <= 0.4;
if (!okShare) console.log('✘ La buena es la más larga en demasiadas preguntas (máximo 40 %)');
process.exit(bad.length || !okShare ? 1 : 0);
