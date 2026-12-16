// Vuelca toda la historia (diálogos, preguntas, pistas, apuntes) a texto, para leerla de un tirón.
// Uso: node tools/historia.mjs > historia.txt   (SEED=7 cambia los números aleatorios)
import { MISSIONS, PEOPLE } from '../src/missions.js';
import { ORDER, SCENES, CHAPTERS, chapterOf, missionCode, REVIEWS, isChapterEnd, START_HOUR, START_SPOT } from '../src/story.js';
import { mulberry32 } from '../src/util.js';
const stub = { slots: {}, sv: new Proxy({}, { get: () => 1 }), sim: { working: () => false, circ: {}, appl: {} }, state: {}, flags: {}, trips: [], events: [], multiDone: 0 };
const val = x => { try { return typeof x === 'function' ? x(stub) : x; } catch (e) { return '?'; } };
let out = [];
for (const C of CHAPTERS) {
  out.push(`\n######## ${C.label} · ${C.name} (${C.hero})`);
  if (SCENES[C.id]) for (const [w, t] of SCENES[C.id]) out.push(`  [${w}] ${t}`);
  for (const id of C.missions) {
    const M = MISSIONS[id]; if (!M) continue;
    const v = M.gen(mulberry32(+(process.env.SEED || 7))); v._price = 0.15; v._pp = 0.1; v._sun = 3.5;
    out.push(`\n== ${missionCode(id)} (${id}) «${M.title}» who=${M.who} hora=${START_HOUR[id]} sitio=${START_SPOT[id]}${M.group ? ' group=' + JSON.stringify(M.group.name) : ''}`);
    for (const s of M.steps(v)) {
      if (s.t === 'msg') out.push(`  ${s.who || ''}> ${val(s.text)}`);
      else if (s.t === 'goal' || s.t === 'bench') out.push(`  [${s.t}] ${val(s.text)}`);
      else if (s.t === 'ask') { out.push(`  [ask ${s.kind}] ${val(s.q)}` + (s.options ? '\n     opciones: ' + s.options.map(val).join(' | ') + ' (buena ' + s.correct + ')' : '') + (s.unit ? ' [' + s.unit + ']' : '')); (s.hints || []).forEach(h => out.push('     pista: ' + val(h))); if (s.ok) out.push('     ok: ' + val(s.ok)); if (s.why) out.push('     why: ' + val(s.why)); }
      else if (s.t === 'card') { const k = M.card ? M.card(v) : {}; out.push(`  [card] ${k.title} :: ${(k.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')}`); }
      else if (s.t === 'img') out.push(`  [img ${s.k || s.draw || ''}]`);
    }
    out.push(`  real: ${M.real}`);
  }
}
console.log(out.join('\n'));
