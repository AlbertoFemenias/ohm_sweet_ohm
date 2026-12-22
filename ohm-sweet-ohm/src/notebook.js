// El cuaderno del electricista: índice, páginas que se pasan y una página por concepto.
import { parseNums } from './answer.js';
import { NB_PAGES } from './nb_pages.js';
const numOf = t => +String(t).trim().replace(/\./g, '').replace(',', '.'); // las soluciones de las páginas, escritas a la española
import { NB_DRAW } from './nb_draw.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// orden de las páginas: capítulo a capítulo, en el orden en que se enseñan los conceptos
export function notebookOrder(CHAPTERS, PLAN) {
  const out = [];
  for (const C of CHAPTERS) for (const m of C.missions) for (const c of (PLAN[m] ? PLAN[m].teaches : [])) out.push({ c, ch: C, m });
  return out;
}

// texto plano de una página (para comprobar el currículo)
export function pageText(c) {
  const P = NB_PAGES[c] || {};
  const parts = [...(P.b || []), ...(P.f || []), P.ojo || '', P.ex ? P.ex.q : '', ...(P.ex ? P.ex.a : []), ...((P.tb || []).flat()), P.d ? NB_DRAW[P.d] : '', P.ej ? P.ej.q : '', ...(P.ej ? P.ej.l.map(l => l.replace(/[{}*|]/g, ' ')) : [])];
  return parts.join(' \n ').replace(/<[^>]+>/g, ' ');
}

// ---- ejercicios del cuaderno: huecos {número} o {opción buena*|otra|otra} ----

// «a ÷ b» → fracción de verdad (en la letra del cuaderno el ÷ se ve pequeño y parece un +).
// El numerador va desde el último «=», «≈», «:», «→» o «(» hasta el ÷; el denominador, hasta el siguiente.
export function fracs(line) {
  let out = String(line).replace(/(^|[\s(=])(\d+)\/(R\d?|\d+)(?=[\s),.]|$)/g, (m, pre, a, b) => `${pre}<span class="fr"><span>${a}</span><span>${b}</span></span>`), guard = 0; // 1/R, 4/600
  while (out.includes('÷') && guard++ < 8) {
    const i = out.indexOf('÷');
    const left = out.slice(0, i).replace(/\s+$/, ''), right = out.slice(i + 1).replace(/^\s+/, '');
    // numerador
    let ls = 0, depth = 0;
    if (left.endsWith(')')) { // grupo entre paréntesis
      for (let k = left.length - 1; k >= 0; k--) { if (left[k] === ')') depth++; else if (left[k] === '(') { depth--; if (!depth) { ls = k; break; } } }
      // si antes del paréntesis hay un producto («2 × (…)»), también va arriba
    }
    if (!left.endsWith(')') || ls === 0) {
      const cands = ['= ', '≈ ', ': ', '→ ', '('].map(d => { const k = left.lastIndexOf(d); return k < 0 ? -1 : k + d.length; });
      ls = Math.max(0, ...cands);
    } else {
      const pre = left.slice(0, ls), cands = ['= ', '≈ ', ': ', '→ ', '('].map(d => { const k = pre.lastIndexOf(d); return k < 0 ? -1 : k + d.length; });
      const st = Math.max(0, ...cands); if (/×\s*$/.test(pre.slice(st))) ls = st;
    }
    let num = left.slice(ls).trim();
    // denominador
    let re = 0;
    if (right.startsWith('(')) { depth = 0; for (let k = 0; k < right.length; k++) { if (right[k] === '(') depth++; else if (right[k] === ')') { depth--; if (!depth) { re = k + 1; break; } } } }
    else { const m = right.match(/^[^=≈→;)(]*?(?=\s*(?:=|≈|→|,\s|;|\)|\s\(|$))/); re = m ? m[0].length : right.length; }
    let den = right.slice(0, re).trim();
    if (!num || !den) { out = out.slice(0, i) + '/' + out.slice(i + 1); continue; }
    const strip = t => (/^\(.*\)$/.test(t) && !/\)\s*[×(]/.test(t.slice(1, -1)) ? t.slice(1, -1) : t);
    const html = `<span class="fr"><span>${strip(num)}</span><span>${strip(den)}</span></span>`;
    out = left.slice(0, ls) + html + right.slice(re);
  }
  return out;
}
export function ejBlanks(c) { const P = NB_PAGES[c]; if (!P || !P.ej) return []; const out = []; for (const l of P.ej.l) for (const m of l.matchAll(/\{([^}]+)\}/g)) { const t = m[1]; if (t.includes('|')) { const opts = t.split('|'); out.push({ kind: 'choice', opts: opts.map(o => o.replace('*', '')), answer: opts.findIndex(o => o.endsWith('*')) }); } else out.push({ kind: 'num', answer: numOf(t), shown: t }); } return out; }
export function ejCheck(c, values) { return ejBlanks(c).map((b, i) => { const v = values[i]; if (b.kind === 'choice') return +v === b.answer; if (String(v == null ? '' : v).trim() === '') return false; return parseNums(v).some(x => Math.abs(x - b.answer) <= Math.max(Math.abs(b.answer) * 0.02, 1e-9)); }); } // «4.5» y «4,5» valen igual
export const ejOf = c => (NB_PAGES[c] && NB_PAGES[c].ej) || null;
function ejHTML(c, st) {
  const P = NB_PAGES[c]; if (!P || !P.ej || !st) return '';
  const done = st.done.has(c), assigned = st.assigned.has(c); if (!done && !assigned) return '';
  let k = 0; const bl = ejBlanks(c), prev = st.vals[c] || [], bad = st.bad[c] || [];
  const line = l => l.replace(/\{([^}]+)\}/g, () => { const i = k++, b = bl[i];
    if (done) return `<b class="nbInk">${esc(b.kind === 'choice' ? b.opts[b.answer] : b.shown)}</b>`;
    const cls = bad[i] ? ' bad' : '';
    if (b.kind === 'choice') return `<select class="nbSel${cls}" data-b="${i}"><option value="">…</option>${b.opts.map((o, j) => `<option value="${j}" ${String(prev[i]) === String(j) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    return `<input class="nbIn${cls}" data-b="${i}" inputmode="decimal" autocomplete="off" size="${Math.max(3, b.shown.length + 1)}" value="${esc(prev[i] || '')}" aria-label="hueco ${i + 1}">`; });
  return `<div class="nbEj ${done ? 'done' : ''}"><div class="nbEjH">✎ ${done ? 'Ejercicio hecho ✔' : 'Te toca: completa el ejercicio'}</div><div>${esc(P.ej.q)}</div>${P.ej.l.map(l => `<div class="nbEjL">${line(fracs(l))}</div>`).join('')}
    ${done ? '' : `<div class="nbEjB"><button class="nbChk" data-c="${c}">Comprobar ✓</button><span class="nbEjMsg">${st.msg[c] ? esc(st.msg[c]) : 'Usa la fórmula y el ejemplo de esta página.'}</span></div>`}</div>`;
}
function body(c, K) {
  const P = NB_PAGES[c] || { b: [K.x] };
  let h = (P.b || []).map(p => `<p>${fracs(p)}</p>`).join('');
  if (P.d && NB_DRAW[P.d]) h += `<div class="nbD">${NB_DRAW[P.d]}</div>`;
  if (P.tb) h += `<table class="nbT">${P.tb.map((r, i) => `<tr>${r.map(x => i ? `<td>${x}</td>` : `<th>${x}</th>`).join('')}</tr>`).join('')}</table>`;
  if (P.f) h += `<div class="nbFs">${P.f.map(f => `<span class="nbF">${fracs(f)}</span>`).join('')}</div>`;
  if (P.ex) h += `<div class="nbEx"><b>Ejemplo.</b> ${P.ex.q}<ol>${P.ex.a.map(a => `<li>${fracs(a)}</li>`).join('')}</ol></div>`;
  if (P.ojo) h += `<p class="nbOjo">✎ ${fracs(P.ojo)}</p>`;
  return h + ejHTML(c, EJ_STATE);
}

/**
 * Abre el cuaderno dentro de la tarjeta.
 * o: { card, order, CONCEPTS, seen:Set, fresh:Set, name, codeOf(m), titleOf(m), onClose, page }
 */
let EJ_STATE = null;
export function openNotebook(o) {
  EJ_STATE = o.ej ? { assigned: o.ej.assigned, done: o.ej.done, vals: {}, bad: {}, msg: {} } : null;
  const { card, order, CONCEPTS, seen, fresh } = o;
  const N = order.length, TOTAL = N + 2;
  const pgNum = i => i + 1; // número impreso en la esquina
  // índice repartido en dos páginas
  const entries = [];
  let lastCh = null;
  order.forEach((it, k) => {
    if (it.ch !== lastCh) { entries.push({ h: `${it.ch.label} · ${it.ch.name}` }); lastCh = it.ch; }
    entries.push({ k, it });
  });
  let half = Math.ceil(entries.length * 0.42); while (half < entries.length && !entries[half].h) half++; // la portada ocupa sitio: algo menos a la izquierda, sin partir un capítulo
  const idxHTML = list => list.map((e, i) => e.h ? `${i ? '</div>' : ''}<div class="nbIg"><div class="nbIh">${esc(e.h)}</div>`
    : seen.has(e.it.c) ? `<a class="nbIe${fresh.has(e.it.c) ? ' new' : ''}" data-go="${e.k + 2}"><span>${esc(CONCEPTS[e.it.c].t)}</span><i></i><span>${pgNum(e.k + 2)}</span></a>`
      : `<div class="nbIe lock"><span>🔒 misión ${esc(o.codeOf(e.it.m))}</span><i></i><span>${pgNum(e.k + 2)}</span></div>`).join('') + (list.length && list.some(e => e.h) ? '</div>' : '');
  const nSeen = order.filter(it => seen.has(it.c)).length;
  const page = i => {
    if (i === 0) return `<div class="nbCover"><div class="nbT1">Cuaderno del electricista</div><div class="nbName">${esc(o.name || '')}</div><div class="nbCnt">${nSeen} de ${N} páginas escritas</div></div><div class="nbIdx">${idxHTML(entries.slice(0, half))}</div>`;
    if (i === 1) return `<div class="nbIdx">${idxHTML(entries.slice(half))}</div>`;
    if (i >= TOTAL) return '<div class="nbEnd">Fin del cuaderno</div>';
    const it = order[i - 2], K = CONCEPTS[it.c];
    if (!seen.has(it.c)) return `<div class="nbChap">${esc(it.ch.label)} · ${esc(it.ch.name)}</div><div class="nbBlank">🔒<p>Esta página aún está en blanco.</p><p>La escribirás en la misión <b>${esc(o.codeOf(it.m))}</b> · «${esc(o.titleOf(it.m))}».</p></div>`;
    return `<div class="nbChap">${esc(it.ch.label)} · ${esc(it.ch.name)}</div><h3>${esc(K.t)}${fresh.has(it.c) ? '<span class="nbNew">NUEVO</span>' : ''}</h3>${body(it.c, K)}`;
  };
  let cur = Math.max(0, Math.min(TOTAL - 1, o.page || 0));
  const wide = () => Math.min(innerWidth, (card.parentElement || card).clientWidth || innerWidth) >= 860; // con la calculadora al lado queda menos sitio
  card.classList.add('wide');
  card.innerHTML = `<div class="nbWrap"><div class="nb" id="nbBook"><div class="nbPg" id="nbL"></div><div class="nbPg" id="nbR"></div></div>
    <div class="row nbNav"><button class="sec" id="nbPrev" aria-label="Página anterior">◀</button><button class="sec" id="nbIdx">📑 Índice</button><span id="nbAt"></span><button class="sec" id="nbNext" aria-label="Página siguiente">▶</button><button class="sec" id="nbCalc" title="Calculadora (C)">🧮 <small>C</small></button><span style="flex:1"></span><small class="nbHelp">← → pasar página · Esc cerrar</small><button id="nbClose">Cerrar el cuaderno</button></div></div>`;
  const L = card.querySelector('#nbL'), Rr = card.querySelector('#nbR'), book = card.querySelector('#nbBook');
  const draw = (dir) => {
    const two = wide();
    book.classList.toggle('one', !two);
    const a = two ? cur - (cur % 2) : cur;
    L.innerHTML = page(a) + `<div class="nbNum">${pgNum(a)}</div>`; L.scrollTop = 0;
    if (two) { Rr.innerHTML = a + 1 < TOTAL ? page(a + 1) + `<div class="nbNum">${pgNum(a + 1)}</div>` : page(TOTAL); Rr.scrollTop = 0; }
    for (const pgEl of [L, Rr]) { const upd = () => pgEl.classList.toggle('more', pgEl.scrollHeight - pgEl.scrollTop - pgEl.clientHeight > 12); pgEl.onscroll = upd; setTimeout(upd, 30); }
    card.querySelector('#nbAt').textContent = two ? `págs. ${pgNum(a)}–${Math.min(pgNum(a + 1), TOTAL)} de ${TOTAL}` : `pág. ${pgNum(a)} de ${TOTAL}`;
    card.querySelector('#nbPrev').disabled = a === 0;
    card.querySelector('#nbNext').disabled = a + (two ? 2 : 1) >= TOTAL;
    if (dir) { book.classList.remove('flipL', 'flipR'); void book.offsetWidth; book.classList.add(dir > 0 ? 'flipR' : 'flipL'); if (o.onFlip) o.onFlip(); }
    card.querySelectorAll('[data-go]').forEach(el => el.onclick = () => { const t = +el.dataset.go; const d = t > cur ? 1 : -1; cur = t; draw(d); });
    card.querySelectorAll('.nbChk').forEach(btn => btn.onclick = () => checkEj(btn.dataset.c, btn.closest('.nbEj')));
  };
  const checkEj = (c, box) => {
    const vals = []; box.querySelectorAll('[data-b]').forEach(el => vals[+el.dataset.b] = el.value);
    const res = ejCheck(c, vals), ok = res.every(Boolean);
    EJ_STATE.vals[c] = vals; EJ_STATE.bad[c] = res.map(r => !r);
    if (ok) { EJ_STATE.done.add(c); EJ_STATE.msg[c] = ''; }
    else EJ_STATE.msg[c] = `${res.filter(r => !r).length} hueco${res.filter(r => !r).length === 1 ? '' : 's'} en rojo. Repasa la fórmula y el ejemplo de esta página.`;
    if (o.ej.onCheck) o.ej.onCheck(c, ok);
    draw(0);
    // tras redibujar, volver al ejercicio (si no, la página salta arriba y no se ve si has acertado)
    const nb = card.querySelector(`.nbChk[data-c="${c}"]`), again = nb ? nb.closest('.nbEj') : card.querySelector('.nbEj.done');
    if (again) {
      again.scrollIntoView({ block: 'center' });
      const bad = again.querySelector('.bad[data-b], [data-b].bad') || again.querySelector('[data-b]');
      if (!ok && bad) bad.focus({ preventScroll: true });
    }
  };
  const step = d => { const n = wide() ? 2 : 1; const a = wide() ? cur - (cur % 2) : cur; const t = a + d * n; if (t < 0 || t >= TOTAL) return; cur = t; draw(d); };
  card.querySelector('#nbPrev').onclick = () => step(-1);
  card.querySelector('#nbNext').onclick = () => step(1);
  card.querySelector('#nbIdx').onclick = () => { if (cur > 1) { cur = 0; draw(-1); } };
  const close = () => { removeEventListener('keydown', onKey, true); removeEventListener('resize', onRs); card.classList.remove('wide'); o.onClose && o.onClose(); };
  card.querySelector('#nbClose').onclick = close;
  // calculadora: se abre al lado y «Usar resultado» escribe en el hueco donde estabas
  const blankNow = () => { const f = document.activeElement; if (f && f.classList && f.classList.contains('nbIn') && card.contains(f)) return f;
    return [...card.querySelectorAll('.nbEj:not(.done) .nbIn')].find(i => !i.value.trim()) || card.querySelector('.nbEj:not(.done) .nbIn'); };
  const calcBtn = card.querySelector('#nbCalc'); if (calcBtn) calcBtn.onclick = () => o.onCalc && o.onCalc(blankNow(), true);
  card.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('nbIn') && o.onBlank) o.onBlank(e.target); });
  card.addEventListener('input', e => { const el = e.target, box = el.closest && el.closest('.nbEj'); if (!box || !EJ_STATE) return; // lo escrito no se pierde al pasar de página
    const c = box.querySelector('.nbChk') && box.querySelector('.nbChk').dataset.c; if (!c) return; (EJ_STATE.vals[c] = EJ_STATE.vals[c] || [])[+el.dataset.b] = el.value; });
  o.blankNow = blankNow;
  const onKey = e => {
    if (!card.querySelector('#nbBook')) { removeEventListener('keydown', onKey, true); return; }
    const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'SELECT')) {
      if (e.code === 'Enter') { const box = tg.closest('.nbEj'); if (box) { e.preventDefault(); checkEj(box.querySelector('.nbChk').dataset.c, box); } }
      else if (e.code === 'Escape') { tg.blur(); e.preventDefault(); }
      e.stopPropagation(); return; // se escribe en el hueco; el juego no reacciona a estas teclas
    }
    if (e.code === 'ArrowRight' || e.code === 'PageDown') { step(1); e.preventDefault(); e.stopPropagation(); }
    else if (e.code === 'ArrowLeft' || e.code === 'PageUp') { step(-1); e.preventDefault(); e.stopPropagation(); }
    else if (e.code === 'Escape' || e.code === 'KeyN') { close(); e.preventDefault(); e.stopPropagation(); }
    else if (e.code === 'KeyC') { if (o.onCalc) o.onCalc(blankNow(), false); e.preventDefault(); e.stopPropagation(); }
  };
  addEventListener('keydown', onKey, true);
  const onRs = () => { if (card.querySelector('#nbBook')) draw(0); else removeEventListener('resize', onRs); }; addEventListener('resize', onRs);
  draw(0);
  setTimeout(() => {
    const box = card.querySelector('.nbEj:not(.done)'); // si hay un ejercicio pendiente a la vista, se baja hasta él y se empieza a escribir
    if (box) { box.scrollIntoView({ block: 'center' }); const inp = box.querySelector('[data-b]'); if (inp) inp.focus({ preventScroll: true }); }
    else card.querySelector('#nbClose').focus({ preventScroll: true });
  }, 60);
  return { go: i => { cur = i; draw(1); } };
}
