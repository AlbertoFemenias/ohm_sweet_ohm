// Uso: node tools/historia.mjs > /tmp/h.txt && node tools/cuentas.mjs /tmp/h.txt
// Busca cuentas escritas («a × b = c») en textos y comprueba que cuadran
import fs from 'fs';
import { NB_PAGES } from '../src/nb_pages.js';
import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const src = { story: process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : '', cuaderno: JSON.stringify(NB_PAGES, null, 1).replace(/\\n/g, '\n') };
for (const f of ['src/missions.js','src/missions_energy.js','src/missions_final.js','src/story.js']) { try { src[f] = fs.readFileSync(ROOT + f, 'utf8'); } catch {} }
const num = t => { t = t.trim(); if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, ''); return parseFloat(t.replace(',', '.')); };
const U = String.raw`(?:\s*(?:k?W(?:h|p)?|mA|A|V|Ω|kΩ|mm²|h|min|s|€|%|Ah|Wh)(?:\/\w+)?)?`;
const N = String.raw`\d[\d.]*(?:,\d+)?`;
const re = new RegExp(String.raw`((?:${N}${U}\s*[×÷+−\-]\s*\(?\s*)+${N}${U}\)?)\s*(=|≈)\s*(${N})`, 'g');
let n = 0, bad = 0;
for (const [name, txt] of Object.entries(src)) {
  for (const m of txt.matchAll(re)) {
    const lhs = m[1]; if (/\$\{/.test(txt.slice(m.index - 30, m.index + m[0].length + 5))) continue; // plantillas con variables: se comprueban jugando
    const expr = lhs.replace(new RegExp(U.replace('(?:\\s*', '(?:\\s+'), 'g'), ' ');
    let e = lhs.replace(/(k?W(?:h|p)?|mA|A|V|Ω|kΩ|mm²|h|min|s|€|%|Ah|Wh)(\/\w+)?/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    e = e.replace(new RegExp(N, 'g'), x => String(num(x)));
    let v; try { v = Function('return (' + e + ')')(); } catch { continue; }
    if (/^\s*[×÷]/.test(txt.slice(m.index + m[0].length, m.index + m[0].length + 3))) continue; // «= 40.000 ÷ 400…»: sigue la cuenta
    const r = num(m[3]); n++;
    const tol = m[2] === '≈' ? 0.04 : 0.012;
    if (!isFinite(v) || Math.abs(v - r) > Math.max(Math.abs(r) * tol, 0.006)) { bad++; console.log(`✘ [${name}] ${m[0].trim()}   → da ${+v.toFixed(4)}`); }
  }
}
console.log(`cuentas revisadas: ${n} · no cuadran: ${bad}`);
