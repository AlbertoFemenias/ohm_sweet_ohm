// De cero a héroe: comprueba que ningún concepto se usa antes de explicarse.
// 1) Datos declarados (story.js): cada misión solo necesita conceptos enseñados antes, y cada concepto se enseña una vez.
// 2) Texto real de las misiones construidas: busca palabras clave de conceptos aún no enseñados.
// Uso: node test/curriculum.mjs   (sale con código 1 si hay fallos)
import { MISSIONS } from '../src/missions.js';
import { PLAN, CHAPTERS, ORDER, REVIEWS, SCENES, isChapterEnd, chapterOf } from '../src/story.js';
import { CONCEPTS } from '../src/concepts.js';
import { AUTO } from '../src/auto.js';
import { mulberry32 } from '../src/util.js';
import { NB_PAGES } from '../src/nb_pages.js';
import { NB_ASSIGN } from '../src/story.js';
import { ejBlanks } from '../src/notebook.js';
import { pageText } from '../src/notebook.js';

const fails = [], warns = [];
const F = m => fails.push(m), W = m => warns.push(m);

// ---------- 1. datos declarados ----------
const taughtBy = {};
for (const id of ORDER) {
  const P = PLAN[id];
  if (!P) { F(`La misión ${id} está en un capítulo pero no en PLAN`); continue; }
  if (!MISSIONS[id] && !P.title) F(`La misión planificada ${id} no tiene título`);
  for (const c of [...P.teaches, ...P.requires, ...(P.mentions || [])]) if (!CONCEPTS[c]) F(`Misión ${id}: el concepto «${c}» no existe en concepts.js`);
  for (const c of P.requires) if (!(c in taughtBy)) F(`Misión ${id} necesita «${c}», que aún no se ha enseñado`);
  for (const c of P.teaches) { if (c in taughtBy) F(`«${c}» se enseña dos veces (${taughtBy[c]} y ${id})`); taughtBy[c] = id; }
}
for (const c of Object.keys(CONCEPTS)) if (!(c in taughtBy)) F(`El concepto «${c}» no lo enseña ninguna misión`);
for (const id of Object.keys(MISSIONS)) if (!ORDER.includes(+id)) F(`La misión ${id} existe pero no está en ningún capítulo`);
for (const id of Object.keys(PLAN)) if (!ORDER.includes(+id)) F(`PLAN tiene la misión ${id} pero ningún capítulo la incluye`);
for (const id of Object.keys(MISSIONS)) if (!AUTO[id]) F(`La misión ${id} no tiene guion en el autojugador (src/auto.js)`);
for (const C of CHAPTERS) if (C.review && !REVIEWS[C.review]) F(`El capítulo ${C.id} pide un repaso «${C.review}» que no existe`);

// ---------- 2. texto real ----------
// palabra clave → conceptos (vale con que se haya enseñado cualquiera de ellos)
const KEYS = [
  [/electr[oó]n/i, ['electron']],
  [/\btensi[oó]n|\bvoltio/i, ['tension']],
  [/\bamperio|\bcorriente/i, ['corriente']],
  [/\bresistencia|\bohmio/i, ['resistencia']],
  [/\bpotencia|\bvatio|\d\s?k?W\b/i, ['potencia']],
  [/\b(mA|kW)\b|\bmili|\bkilo/, ['prefijos']],
  [/pol[ií]metro|mult[ií]metro/i, ['polimetro']],
  [/ley de ohm/i, ['ohm']],
  [/\ben serie\b/i, ['serie']],
  [/\ben paralelo\b/i, ['paralelo']],
  [/cortocircuito/i, ['cortocircuito']],
  [/\balterna\b/i, ['alterna']],
  [/\bcontinua\b/i, ['continua']],
  [/\bhercio|\bHz\b|frecuencia/i, ['frecuencia']],
  [/\beficaz|325 ?V/i, ['eficaz']],
  [/\bcuadro\b|\bPIA\b|\bIGA\b|magnetot[eé]rmico/i, ['cuadro']],
  [/diferencial|\bID\b/, ['cuadro', 'diferencial']],
  [/contratad/i, ['contratada']],
  [/\benerg[ií]a\b|kWh/i, ['energia']],
  [/\bfactura\b/i, ['factura']],
  [/\bcontador\b/i, ['contratada', 'contador']],
  [/\bfuente (ATX|de alimentaci)/i, ['fuente']],
  [/\bra[ií]l(es)?\b/i, ['railes']],
  [/\bSAI\b/, ['sai']],
  [/\binversor\b/i, ['inversor']],
  [/toma de tierra|cable de tierra/i, ['tierra']],
  [/placas? solar|paneles? solar|\bkWp\b/i, ['solar']],
  [/magn[eé]tic/i, ['magnetica', 'cuadro']],
  [/sobrecarga|parte t[eé]rmica/i, ['sobrecarga', 'cuadro']],
  [/continuidad/i, ['continuidad']],
  [/\bfase\b|\bneutro\b/i, ['red', 'colores', 'trampa']],
  [/buscapolos/i, ['seguridad']],
];
const strip = h => String(h).replace(/<[^>]+>/g, ' ');
const stubCtx = { slots: {}, sv: new Proxy({}, { get: () => 1 }), sim: { working: () => false, circ: {}, appl: {} }, state: {}, flags: {}, trips: [], events: [], multiDone: 0 };
const val = x => { try { return typeof x === 'function' ? x(stubCtx) : x; } catch (e) { return ''; } };
function textsOf(id) {
  const M = MISSIONS[id], v = M.gen(mulberry32(7)); v._price = 0.15; v._pp = 0.10; v._sun = 3.5;
  const out = [M.title, M.concept, M.real];
  if (M.card) out.push(strip(M.card(v).html), M.card(v).title);
  if (M.slots) for (const d of Object.values(M.slots(v))) out.push(d.label);
  const steps = M.steps(v);
  const ch = chapterOf(id);
  // la escena que abre el capítulo cuenta como texto de su primera misión
  if (ch && SCENES[ch.id] && ch.missions.find(m => MISSIONS[m]) === id) out.push(...SCENES[ch.id].map(l => l[1]));
  if (ch && ch.review && isChapterEnd(id)) { const R = REVIEWS[ch.review]; steps.push({ t: 'msg', text: R.intro }, ...R.asks.map(a => ({ t: 'ask', ...a }))); }
  for (const s of steps) {
    if (s.t === 'msg') out.push(val(s.text));
    if (s.t === 'goal' || s.t === 'bench') out.push(val(s.text));
    if (s.t === 'bench') for (const t of s.tasks) out.push(t.text);
    if (s.t === 'multi') for (const it of s.items) out.push(it.text, it.tip || '');
    if (s.t === 'ask') out.push(s.q, ...(s.options || []), ...(s.hints || []), s.ok || '', ...((s.items || []).map(i => i.label)));
  }
  return out.filter(Boolean).map(String);
}
const known = new Set();
for (const id of ORDER) {
  const P = PLAN[id];
  for (const c of P.teaches) known.add(c);   // lo que enseña la propia misión cuenta como visto
  if (!MISSIONS[id]) continue;
  const allowed = new Set([...known, ...(P.mentions || [])]);
  const hits = {};
  for (const t of textsOf(id)) for (const [re, cs] of KEYS) {
    if (!re.test(t)) continue;
    if (cs.some(c => allowed.has(c))) continue;
    const k = cs.join('|'); (hits[k] = hits[k] || []).push(t.match(re)[0]);
  }
  for (const [k, ws] of Object.entries(hits)) F(`Misión ${id} («${MISSIONS[id].title}») usa «${[...new Set(ws)].join('», «')}» antes de enseñar ${k}`);
}

// ---------- 3. cuaderno: cada página solo usa lo ya explicado en su misión o antes ----------
const known2 = new Set();
for (const id of ORDER) {
  for (const c of PLAN[id].teaches) known2.add(c);
  for (const c of PLAN[id].teaches) {
    if (!NB_PAGES[c]) { F(`El concepto «${c}» no tiene página en el cuaderno (src/nb_pages.js)`); continue; }
    const t = pageText(c), ws = [];
    for (const [re, cs] of KEYS) if (re.test(t) && !cs.some(k => known2.has(k))) ws.push(t.match(re)[0]);
    if (ws.length) F(`Cuaderno · «${c}» (misión ${id}) usa «${[...new Set(ws)].join('», «')}» antes de explicarse`);
  }
}
for (const c of Object.keys(NB_PAGES)) if (!CONCEPTS[c]) F(`El cuaderno tiene la página «${c}», que no es un concepto`);

// ---------- 4. ejercicios del cuaderno: el concepto ya se ha enseñado y el ejercicio tiene huecos ----------
{ const known3 = new Set();
  for (const id of ORDER) { for (const c of PLAN[id].teaches) known3.add(c);
    const c = NB_ASSIGN[id]; if (c == null) continue;
    if (!known3.has(c)) F(`El ejercicio del cuaderno «${c}» se pide en la misión ${id} antes de enseñarse`);
    if (!ejBlanks(c).length) F(`La página «${c}» no tiene ejercicio con huecos`); } }

// ---------- informe ----------
const built = ORDER.filter(id => MISSIONS[id]).length;
console.log(`Capítulos: ${CHAPTERS.length} · Misiones: ${ORDER.length} (${built} hechas) · Conceptos: ${Object.keys(CONCEPTS).length}`);
for (const w of warns) console.log('AVISO', w);
for (const f of fails) console.log('FALLO', f);
console.log(fails.length ? `✖ ${fails.length} fallos` : '✔ Currículo en orden: nada se usa antes de explicarse');
process.exit(fails.length ? 1 : 0);
