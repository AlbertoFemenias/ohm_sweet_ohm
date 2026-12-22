// La calculadora CATIO: paréntesis tolerantes como una calculadora de verdad
import { evaluate } from '../src/calc.js';
const C = [['5)×5', 25], ['2(3+1', 8], ['(2+3)(4)', 20], ['230÷46', 5], ['2,5×4', 10], ['−3+5', 2], ['(1+2)3', 9], ['10÷(4−2', 5], ['((1+1', 2], ['1150÷230', 5]];
let bad = 0;
for (const [e, r] of C) { let v; try { v = evaluate(e); } catch { v = NaN; } if (Math.abs(v - r) > 1e-9) { bad++; console.log('✘', e, '→', v, 'esperaba', r); } }
for (const e of ['5+', '×3', '()']) { let ok = false; try { const v = evaluate(e); ok = !isFinite(v); } catch { ok = true; } if (!ok) { bad++; console.log('✘ debería dar error:', e); } }
console.log(`Calculadora CATIO: ${C.length + 3} casos · fallos ${bad}`);
if (bad) process.exit(1);

// Respuestas escritas como las escribe un alumno
import { parseNums } from '../src/answer.js';
const A = [['1.150', 1150], ['1.150', 1.15], ['1150 W', 1150], ['0,5A', 0.5], ['4.5', 4.5], ['2,5 mm²', 2.5], ['230 × 5', 1150], ['230x5', 1150], ['−3', -3], ['0.045', 0.045], ['1.234,5', 1234.5], ['1 150', 1150], ['45 mA', 45], ['4,5/100*1000', 45], ['50.000 ÷ 230', 50000 / 230]];
let badA = 0;
for (const [s, v] of A) if (!parseNums(s).some(x => Math.abs(x - v) < 1e-9)) { badA++; console.log('✘ respuesta', JSON.stringify(s), '→', parseNums(s), 'esperaba', v); }
for (const s of ['abc', '1.2.3', '1,2,3', '']) if (parseNums(s).length) { badA++; console.log('✘ debería no leerse:', JSON.stringify(s)); }
console.log(`Respuestas escritas: ${A.length + 4} casos · fallos ${badA}`);
if (badA) process.exit(1);

// Los huecos del cuaderno aceptan lo mismo que el móvil («4.5», «4,5», «45 mA», «4.600»)
import { ejCheck } from '../src/notebook.js';
const E = [['ohm', ['4.5', '100', '0.045', '45']], ['ohm', ['4,5', '100', '0,045', '45 mA']], ['contratada', ['4.600', '20']]];
const badE = E.filter(([c, v]) => !ejCheck(c, v).every(Boolean));
console.log(`Huecos del cuaderno: ${E.length} casos · fallos ${badE.length}`);
if (badE.length) { console.log(badE); process.exit(1); }
