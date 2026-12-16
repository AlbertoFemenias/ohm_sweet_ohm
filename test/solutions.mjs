// Genera docs/soluciones_profesor.md a partir de las propias misiones (orden del viaje).
// Uso: node test/solutions.mjs   — se vuelve a ejecutar cada vez que cambie una misión.
import { ejOf, ejBlanks } from '../src/notebook.js';
import fs from 'fs';
import { MISSIONS, PEOPLE } from '../src/missions.js';
import { CHAPTERS, PLAN, REVIEWS, isChapterEnd, chapterOf, GAME, NB_ASSIGN } from '../src/story.js';
import { CONCEPTS } from '../src/concepts.js';
import { mulberry32, fmt } from '../src/util.js';

const SEED = 12345, price = 0.15, pp = 0.10, sun = 3.5;
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const cell = s => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
const TOL = { rel2: '±2 %', round3: '±3 %', eur: '±0,01 €', exact: 'exacta' };

function answerOf(a) {
  if (a.kind === 'choice') return a.options[a.correct];
  if (a.kind === 'order') return a.show || a.answer.join(' > ');
  if (typeof a.answer === 'function') return 'Depende de lo que mida el alumno · ' + (a.hints || []).join(' ');
  return (a.show || fmt(a.answer, 3) + ' ' + (a.unit || '')) + (a.tol ? ` (${TOL[a.tol] || a.tol})` : '');
}

let md = `# ${GAME.name} · Soluciones para el profesor

Este archivo se genera con \`node test/solutions.mjs\` a partir de las misiones. Los números son **de ejemplo** (semilla ${SEED}): cada alumno tiene los suyos. Para ver las soluciones exactas de un alumno, abre el juego en su ordenador, entra en el modo profesor (la contraseña no está en el repo) y mira el móvil: la solución sale debajo de cada pregunta. En el modo profesor también puedes saltar misiones y completar objetivos.

Precios de ejemplo por defecto: ${fmt(price, 2)} €/kWh y ${fmt(pp, 2)} € por kW y día. Horas de sol: ${fmt(sun, 1)}. Todo se cambia en el modo profesor.

**Cómo funciona cada misión.** El vecino escribe por WhatsApp (T). El alumno reúne los datos jugando (etiquetas con Q, pantalla del cuadro, contador, banco del taller) y se apuntan en la pizarra. Hasta tenerlos, no puede contestar, y los aparatos implicados están bloqueados hasta que predice. Cada fallo da una pista (salvo en el examen) y cuenta: 0 fallos, 3 estrellas; 1 o 2, 2 estrellas; más, 1.

**Examen final.** Sin pistas. Nota: 0 fallos, Sobresaliente; 1 o 2, Notable; 3 o 4, Bien; 5 o más, Aprobado.

`;
for (const C of CHAPTERS) {
  md += `\n## ${C.label} · ${C.name}\n\n_${C.hero}_\n`;
  for (const id of C.missions) {
    const M = MISSIONS[id]; if (!M) { md += `\n### ${id} · ${PLAN[id].title} (sin construir)\n`; continue; }
    const v = M.gen(mulberry32((SEED ^ (id * 7919 + 13)) >>> 0)); v._price = price; v._pp = pp; v._sun = sun;
    const steps = M.steps(v);
    if (isChapterEnd(id) && C.review) { const R = REVIEWS[C.review]; steps.push(...R.asks.map(a => ({ t: 'ask', ...a }))); }
    const teaches = (PLAN[id].teaches || []).map(c => CONCEPTS[c].t).join(', ');
    md += `\n### ${id} · ${M.title}\n\n**Quién:** ${PEOPLE[M.who].name}${M.group ? ' (grupo del bloque)' : ''} · **Enseña:** ${teaches || '— (práctica y repaso)'}\n\n`;
    if (M.card) md += `**Apunte «${M.card(v).title}»:** ${strip(M.card(v).html)}\n\n`;
    if (M.slots) { const S = Object.values(M.slots(v)).map(d => d.label); if (S.length) md += `**Datos de la pizarra:** ${S.join(' · ')}\n\n`; }
    const acts = steps.filter(s => s.t === 'goal' || s.t === 'bench' || s.t === 'multi');
    if (acts.length) md += `**En el juego:** ${acts.map(s => typeof s.text === 'function' ? '(objetivo variable)' : s.text).join(' → ')}\n\n`;
    const nbc = NB_ASSIGN[id];
    if (nbc && ejOf(nbc)) { const bl = ejBlanks(nbc); md += `**Ejercicio del cuaderno («${cell(CONCEPTS[nbc].t)}»):** ${cell(ejOf(nbc).q)} → huecos: ${bl.map(b => b.kind === 'choice' ? b.opts[b.answer] : b.shown).join(' · ')}\n\n`; }
    const asks = steps.filter(s => s.t === 'ask');
    if (asks.length) md += `| Pregunta | Respuesta (ejemplo) |\n|---|---|\n` + asks.map(a => `| ${cell(a.q)} | ${cell(answerOf(a))} |`).join('\n') + '\n\n';
    if (M.real) md += `🦺 **En la vida real:** ${M.real}\n`;
  }
}
fs.writeFileSync('docs/soluciones_profesor.md', md);
console.log('docs/soluciones_profesor.md ·', md.length, 'caracteres');
