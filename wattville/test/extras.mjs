// Libreta y móvil: cada misión tiene su ejercicio y todas las respuestas son coherentes con 300 semillas.
import { LEVELS, CAST } from '../src/levels.js';
import { EXERCISES, CHATS, rng } from '../src/extras.js';
import { fmt, readNum } from '../src/util.js';
let bad = 0; const err = m => { bad++; console.log('  MAL', m); };
const check = (id, e) => { if (/undefined|NaN/.test(JSON.stringify(e))) err(id + ' texto roto ' + JSON.stringify(e)); if (e.options) { if (!(e.good in e.options)) err(id + ' opción'); } else if (!(e.value > 0)) err(id + ' valor'); else { const shown = fmt(e.value, 2); if (Math.abs(readNum(shown) - e.value) > e.value * e.tol) err(`${id} «${shown}» no se aceptaría (${e.value})`); } };
for (const l of LEVELS) { if (!EXERCISES[l.id]) err('sin ejercicio ' + l.id); else for (let s = 0; s < 300; s++) check(l.id, EXERCISES[l.id](rng(s))); if (!l.learn || !l.real) err('sin apunte ' + l.id); }
for (const l of LEVELS) if (!l.why || !l.at || !l.intro) err('sin trama ' + l.id);
if (LEVELS.filter(l => l.clue).length < 10) err('pocas pistas');
for (const c of CHATS) { if (!LEVELS.some(l => l.id === c.before) || !CAST[c.who]) err('chat ' + c.id); check(c.id, c.gen(rng(1))); }
for (const [s, v] of [['2,5', 2.5], ['1.150 W', 1150], ['0.75', 0.75], ['8,7 A', 8.7], ['1.413', 1413], ['3000', 3000], ['0.500', 0.5]]) if (Math.abs(readNum(s) - v) > 1e-9) err(`readNum ${s} → ${readNum(s)}`);
console.log(bad ? bad + ' problemas' : `Libreta (${LEVELS.length} páginas) y móvil (${CHATS.length} mensajes): bien`); process.exit(bad ? 1 : 0);
