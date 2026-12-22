import * as THREE from 'three';
import { Sim, CIRCUITS, CIRCUIT_IDS, CATALOG, V } from './sim.js';
import { World, ROOMS, roomAt } from './world.js';
import { MISSIONS, PEOPLE, DRAW, avatar } from './missions.js';
import { SPOTS, START_SPOT, NB_ASSIGN, START_HOUR, GAME, PLAN, CHAPTERS, ORDER, REVIEWS, SCENES, chapterOf, isChapterEnd, missionLabel, missionCode } from './story.js';
import { CONCEPTS } from './concepts.js';
import { openNotebook, notebookOrder, ejOf, ejBlanks } from './notebook.js';
import { parseNums } from './answer.js';
import { guideFor, mapSVG } from './guide.js';
import { autoplay } from './auto.js';
import { gradeOf } from './missions_final.js';
import { initAudio, sfx, setSfx, setMusic, getSfx, getMusic, setSfxVol, setMusicVol, getVols } from './audio.js';
import { mulberry32, cyrb53, fmt, fmtN, parseNum, checkNum, esc, utf8ToB64, b64ToUtf8 } from './util.js';
import { Calc } from './calc.js';
import { Bench } from './bench.js';
import { fmtOhm } from './circuit.js';
import { lc, art } from './mlib.js';

const $ = id => document.getElementById(id);
const KEY = 'luzcasa3d_v1';
const SALT = 'ohm-sweet-ohm-luz3d';
const SALT_OLD = String.fromCharCode(77,80,48,50,50,49,45,85,68,51,45,108,117,122,51,100); // códigos de progreso exportados con versiones anteriores
const TEACH_HASH = '052e7f0891edf8';
const DEFAULT_CFG = { price: 0.15, pricePower: 0.10, contracted: 3.45, sun: 3.5 };
const fast = () => !!window.__fast;
// multímetro dorado del epílogo (también en el diploma)
const GOLD_SVG = `<svg class="goldm" viewBox="0 0 120 170"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".4" stop-color="#fcc419"/><stop offset=".75" stop-color="#e8a200"/><stop offset="1" stop-color="#fff3bf"/></linearGradient></defs><rect x="8" y="8" width="104" height="154" rx="16" fill="url(#gg)" stroke="#5c4300" stroke-width="4"/><rect x="20" y="20" width="80" height="34" rx="5" fill="#3f4a3a"/><rect x="24" y="24" width="72" height="26" rx="3" fill="#b8d8a0"/><text x="92" y="44" text-anchor="end" font-family="monospace" font-weight="700" font-size="18" fill="#1b2616">230,0</text><circle cx="60" cy="98" r="24" fill="#212529" stroke="#5c4300" stroke-width="3"/><line x1="60" y1="98" x2="74" y2="82" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="146" r="7" fill="#111"/><circle cx="60" cy="146" r="7" fill="#c92a2a"/><circle cx="86" cy="146" r="7" fill="#c92a2a"/></svg>`;
// misiones ya construidas, en el orden del viaje
// ---- versión de clase: solo los primeros capítulos (node build.mjs crea las dos versiones) ----
// __OSO_CLASS__ = nº de capítulos jugables contando el prólogo (4 = prólogo + capítulos 1 a 3); 0 = juego completo
const CLASS_CHAPTERS = typeof __OSO_CLASS__ !== 'undefined' ? __OSO_CLASS__ : 0;
const TITLES = Object.fromEntries(Object.entries(MISSIONS).map(([k, M]) => [k, { title: M.title, who: M.who }]));
const CLASS_LOCKED = new Set(CLASS_CHAPTERS ? CHAPTERS.slice(CLASS_CHAPTERS).flatMap(C => C.missions) : []);
for (const id of CLASS_LOCKED) delete MISSIONS[id]; // las misiones bloqueadas ni se pueden lanzar
const LAST_CLASS_CH = CLASS_CHAPTERS ? CHAPTERS[CLASS_CHAPTERS - 1] : null;
const BUILT = ORDER.filter(id => MISSIONS[id]);
// pasos de una misión, con el repaso de Lola si cierra capítulo
// En estas misiones Lola pide completar un ejercicio en el cuaderno (después de la primera pregunta tras el apunte)
export function stepsFor(id, v) {
  const steps = MISSIONS[id].steps(v);
  const nbc = NB_ASSIGN[id];
  if (nbc && ejOf(nbc)) {
    const ci = steps.findIndex(s => s.t === 'card'); let at = steps.findIndex((s, i) => i > ci && s.t === 'ask');
    at = at < 0 ? steps.length : at + 1;
    steps.splice(at, 0, { t: 'nb', c: nbc, text: `Completa en tu cuaderno (N) el ejercicio de «${CONCEPTS[nbc].t}»` });
  }
  const ch = chapterOf(id);
  if (ch && ch.review && isChapterEnd(id) && REVIEWS[ch.review]) {
    const R = REVIEWS[ch.review];
    steps.push({ t: 'msg', who: 'lola', text: R.intro }, ...R.asks.map(a => ({ t: 'ask', ...a, review: true })), { t: 'msg', who: 'lola', text: R.hook });
  }
  return steps;
}

// ============ guardado ============
function newSave(name) {
  return { v: 2, name, seed: (Math.random() * 2 ** 31) >>> 0, created: new Date().toISOString(), missions: {}, ach: [], seen: [], cfg: { ...DEFAULT_CFG } };
}
let save = null;
try { save = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { save = null; }
// partidas antiguas: deducir los conceptos ya vistos a partir de las misiones hechas
function migrate(s) {
  // un guardado roto (editado a mano, de otra versión…) no puede dejar el juego en blanco: se arregla o se descarta
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!obj(s) || typeof s.name !== 'string' || !s.name.trim()) return null;
  if (!obj(s.cfg)) s.cfg = { ...DEFAULT_CFG }; else s.cfg = { ...DEFAULT_CFG, ...s.cfg };
  if (!obj(s.missions)) s.missions = {};
  for (const [id, r] of Object.entries(s.missions)) {
    if (!obj(r) || !TITLES[id]) { delete s.missions[id]; continue; } // TITLES: también las bloqueadas en la versión de clase
    r.stars = Math.max(0, Math.min(3, Math.round(+r.stars) || 0)); r.errors = Math.max(0, Math.round(+r.errors) || 0);
  }
  for (const k of ['ach', 'seen', 'nbDone', 'nbNew']) if (!Array.isArray(s[k])) s[k] = k === 'nbDone' || k === 'nbNew' ? (s[k] === undefined ? undefined : []) : [];
  if (!Number.isFinite(s.seed)) s.seed = (Math.random() * 2 ** 31) >>> 0;
  for (const id of Object.keys(s.missions)) { const P = PLAN[id]; if (P) for (const c of P.teaches) if (!s.seen.includes(c)) s.seen.push(c); }
  return s;
}
save = migrate(save);
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } }
function exportCode() { const b = utf8ToB64(JSON.stringify(save)); return 'LUZ3D1:' + b + '.' + cyrb53(b + SALT); }
function importCode(txt) {
  const m = String(txt).trim().match(/^LUZ3D1:([A-Za-z0-9+/=]+)\.([0-9a-f]+)$/);
  if (!m || (cyrb53(m[1] + SALT) !== m[2] && cyrb53(m[1] + SALT_OLD) !== m[2])) return null;
  try { const s = JSON.parse(b64ToUtf8(m[1])); if (!s.name || typeof s.seed !== 'number') return null; return s; } catch (e) { return null; }
}
function cfg() { return save ? save.cfg : DEFAULT_CFG; }

// ============ motor 3D ============
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const world = new World();
const sim = new Sim();
const cam = world.camera;
const raycaster = new THREE.Raycaster();
function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const player = { x: 7.5, z: 2.2, yaw: Math.PI / 2, pitch: 0, bob: 0, stepAcc: 0 };
const START = { x: 7.5, z: 2.2, yaw: Math.PI / 2 };
const START_BENCH = { x: 14.4, z: 10.05, yaw: -Math.PI / 2 };
let mode = 'menu'; // menu | play | phone | card | bench | panel | averia
let prevMode = 'play';
let locked = false, dragLook = false, teacher = false;
let labelsOn = false, flashOn = false, autoFlash = true, shake = 0;
let cur = null, panelView = null;
const mouseNDC = { x: 0, y: 0 };
const keys = {};

// ============ utilidades de interfaz ============
let toastT = null;
function toast(t, k = '') {
  const el = $('toast'); el.textContent = t; el.className = 'p ' + k; el.classList.remove('hidden');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hidden'), 4200);
}
function hideLayers() { for (const id of ['cardL', 'menu', 'clickPlay']) $(id).classList.add('hidden'); }
function openCard(html, onReady) {
  $('cardL').classList.remove('hidden');
  const c = $('card'); c.classList.remove('wide'); c.innerHTML = html; c.scrollTop = 0;
  if (onReady) onReady(c);
  const f = c.querySelector('input,button'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
}
function darkPulse() { $('dark').style.opacity = 1; setTimeout(() => $('dark').style.opacity = 0, 900); }
function flashScreen() { const f = $('flashScr'); f.style.transition = 'none'; f.style.opacity = 0.85; requestAnimationFrame(() => { f.style.transition = 'opacity .5s'; f.style.opacity = 0; }); }

// ============ contexto de misión ============
function makeCtx() {
  return {
    sim, world, state: { bench: {} }, trips: [], events: [], flags: {}, slots: {}, sv: {}, locked: new Set(), goalTag: null, multiDone: 0,
    toast: (t, k) => toast(t, k), sfx,
    mistake(t) { cur.rec.errors++; sfx('bad'); toast('✖ ' + t, 'bad'); },
    averia: (title, text, pos, retry) => showAveria(title, text, pos, retry),
    openBench: () => openBench(),
    fill: (k, val) => fillSlot(k, val),
    get errors() { return cur ? cur.rec.errors : 0; },
  };
}

// ============ móvil (WhatsApp) ============
const phone = { msgs: [], unread: 0 };
function contact() { const P = PEOPLE[cur ? cur.M.who : 'lola']; return cur && cur.M.group ? { ...P, ...cur.M.group } : P; }
function post(who, text, extra = {}) {
  if (cur && who === 'lola' && cur.M.who === 'lola') who = 'them';
  const m = { who, text, time: sim.clock(), ...extra };
  phone.msgs.push(m);
  const visible = mode === 'card' && !$('phone').classList.contains('hidden'); // también con la guía o el apunte abiertos encima del móvil
  if (mode === 'phone' || visible) renderPhone(true);
  else if (who !== 'me') { phone.unread++; notify(m); }
  updateBadge();
}
function updateBadge() { const b = $('phBadge'); b.textContent = phone.unread; b.classList.toggle('hidden', !phone.unread); }
let notifT = null;
function notify(m) {
  sfx('msg');
  const P = m.who === 'lola' ? PEOPLE.lola : PEOPLE[m.who] || contact();
  const n = $('notif');
  const txt = m.card ? '📘 Te ha mandado un apunte' : m.draw ? '📷 Foto' : String(m.text);
  n.innerHTML = `<div class="av">${avatar(P.av)}</div><div><b>${esc(P.name)}</b>${esc(txt.length > 90 ? txt.slice(0, 88) + '…' : txt)}<br><small>Pulsa T para abrir el móvil</small></div>`;
  n.classList.remove('hidden'); clearTimeout(notifT); notifT = setTimeout(() => n.classList.add('hidden'), 5000);
}
$('notif').onclick = () => openPhone();
// el cuaderno desde el móvil: se cierra el móvil, se ve el cuaderno y se vuelve al móvil
$('phEnc').onclick = () => {
  if (!save || mode !== 'phone') return;
  const back = prevMode;
  $('phone').classList.add('hidden'); mode = 'card';
  showEncyclopedia(() => { $('cardL').classList.add('hidden'); mode = back; openPhone(); });
};
function renderPhone(scroll) {
  const P = contact();
  $('phAv').innerHTML = avatar(P.av); $('phName').textContent = P.name; $('phTag').textContent = P.tag + ' · en línea';
  $('phMsgs').innerHTML = phone.msgs.map((m, i) => {
    if (m.draw) return `<div class="bb img">${DRAW[m.draw]}</div>`;
    if (m.card) return `<div class="bb cardb${needsCard() ? ' must' : ''}" data-card="1">📘 Apunte${needsCard() ? ' nuevo' : ''}: ${esc(m.text)}<br><small>${needsCard() ? 'Ábrelo antes de cerrar el móvil: toca aquí (o pulsa H)' : 'Toca para abrirlo (o pulsa H)'}</small></div>`;
    if (m.who === 'lola') return `<div class="bb lola"><b>💡 Lola:</b> ${esc(m.text)}</div>`;
    if (m.who === 'sys') return `<div class="bb sys">${esc(m.text)}</div>`;
    if (PEOPLE[m.who]) return `<div class="bb who ${m.q ? 'q' : ''}"><span class="wa">${avatar(PEOPLE[m.who].av)}</span><b>${esc(PEOPLE[m.who].name)}</b> ${esc(m.text)}<span class="tm">${m.time || ''}</span></div>`;
    return `<div class="bb ${m.who === 'me' ? 'me' : ''} ${m.q ? 'q' : ''}">${esc(m.text)}<span class="tm">${m.time || ''}${m.who === 'me' ? ' <b>✓✓</b>' : ''}</span></div>`;
  }).join('') + (typingNow() ? '<div class="typing2" aria-label="escribiendo"><span></span><span></span><span></span></div>' : '');
  $('phTag').textContent = typingNow() ? 'escribiendo…' : P.tag + ' · en línea';
  $('phMsgs').querySelectorAll('[data-card]').forEach(b => b.onclick = () => showApunte());
  renderComposer();
  if (scroll !== false) scrollPhone();
}
function typingNow() { if (!cur || !cur.busy) return false; const s = cur.steps[cur.si]; return !!s && s.t === 'msg'; }
// al último mensaje (también después de que el navegador haya colocado imágenes y respuestas)
function scrollPhone() { const m = $('phMsgs'); m.scrollTop = m.scrollHeight; requestAnimationFrame(() => { m.scrollTop = m.scrollHeight; }); setTimeout(() => { m.scrollTop = m.scrollHeight; }, 120); }
function openPhone() {
  if (!cur || mode === 'phone' || mode === 'menu' || mode === 'averia' || mode === 'card') return;
  prevMode = mode; mode = 'phone'; unlock();
  phone.unread = 0; updateBadge(); $('notif').classList.add('hidden');
  $('phone').classList.remove('hidden'); $('clickPlay').classList.add('hidden');
  renderPhone(true);
  const f = $('phComp').querySelector('input,button'); if (f) setTimeout(() => f.focus(), 30);
}
// Apunte nuevo (concepto de la misión): hasta abrirlo una vez, el móvil no se cierra. Al repetir una misión ya superada, no.
function needsCard() {
  if (!cur || !cur.M.card || cur.cardOpened || cur.pendingComplete || (save.missions && save.missions[cur.id])) return false;
  const k = cur.steps.findIndex(x => x.t === 'card'); return k >= 0 && k < cur.si;
}
function closePhone() {
  if (mode !== 'phone') return;
  if (needsCard()) {
    toast('📘 Antes de cerrar el móvil, abre el apunte nuevo de Lola (tócalo en el chat o pulsa H).', 'bad'); sfx('bad');
    const b = $('phMsgs').querySelector('.cardb'); if (b) { b.scrollIntoView({ block: 'center' }); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    return;
  }
  $('phone').classList.add('hidden'); calc.close();
  mode = prevMode;
  if (cur && cur.pendingComplete && !cur.completed) { completeMission(false); return; }
  if (mode === 'play') lock();
}
$('phX').onclick = closePhone;
$('phoneBtn').onclick = () => openPhone();

function slotLabel(id) { const d = cur.slotsDef[id]; return d ? d.label : id; }
function askAnswer(s) { return typeof s.answer === 'function' ? s.answer(cur.ctx) : s.answer; }
function askShow(s) {
  if (s.kind === 'choice') return s.options[s.correct];
  if (s.kind === 'order') return s.show;
  if (s.show) return s.show;
  const a = askAnswer(s); return fmtN(a, 3) + ' ' + (s.unit || '');
}
function renderComposer() {
  const el = $('phComp'), s = cur && cur.pendingAsk;
  scrollPhone(); // el hueco de la respuesta cambia de tamaño: que el último mensaje siga a la vista
  if (cur && cur.pendingComplete) { el.innerHTML = '<div class="need"><button id="phDone">✅ Ver el resultado</button></div>'; el.querySelector('#phDone').onclick = closePhone; return; }
  if (!s) { el.innerHTML = '<div class="need">Sigue jugando: cuando haya algo que contestar, aparecerá aquí.</div>'; scrollPhone(); return; }
  const missing = (s.needs || []).filter(id => cur.ctx.slots[id] == null);
  const sol = teacher ? `<div class="sol">Solución: ${esc(askShow(s))}</div><button class="sec" id="cSkip">Saltar (profesor)</button>` : '';
  if (missing.length) {
    el.innerHTML = `<div class="need">📝 Antes de contestar, consigue estos datos para la pizarra: ${missing.map(id => `<b>${esc(slotLabel(id))}</b>`).join(', ')}.</div>${sol}`;
  } else if (s.kind === 'num') {
    el.innerHTML = `<div class="row"><input type="text" id="cIn" inputmode="decimal" autocomplete="off" aria-label="Tu respuesta" placeholder="Tu respuesta"><b>${esc(s.unit || '')}</b><button class="sec" id="cCalc" aria-label="Calculadora">🧮</button><button id="cSend">Enviar ➤</button></div>${sol}`;
    const inp = el.querySelector('#cIn');
    inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') submitAsk(inp.value); if (e.key === 'Escape') closePhone(); });
    inp.addEventListener('focus', () => calc.target = inp); calc.target = inp;
    el.querySelector('#cCalc').onclick = () => calc.open(inp);
    el.querySelector('#cSend').onclick = () => submitAsk(inp.value);
  } else if (s.kind === 'choice') {
    // orden de las opciones barajado (fijo para cada pregunta): la buena no está siempre en el mismo sitio
    let h = 2166136261; for (const ch of s.q) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const ord = s.options.map((_, i) => i);
    for (let i = ord.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    el.innerHTML = `<div class="chips">${ord.map(i => `<button data-i="${i}">${esc(s.options[i])}</button>`).join('')}</div>${sol}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => submitAsk(+b.dataset.i));
  } else if (s.kind === 'order') {
    const st = cur.askState;
    const draw = () => {
      el.innerHTML = `<ol class="ord">${st.order.map((id, i) => `<li><span class="n">${i + 1}</span><span class="t">${esc(s.items.find(x => x.id === id).label)}</span><button class="sec" data-u="${i}" aria-label="Subir">↑</button><button class="sec" data-d="${i}" aria-label="Bajar">↓</button></li>`).join('')}</ol><div class="row"><button id="cSend">Enviar ➤</button></div>${sol}`;
      el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const i = +b.dataset.u; if (i > 0) { [st.order[i - 1], st.order[i]] = [st.order[i], st.order[i - 1]]; draw(); sfx('blip'); } });
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const i = +b.dataset.d; if (i < st.order.length - 1) { [st.order[i + 1], st.order[i]] = [st.order[i], st.order[i + 1]]; draw(); sfx('blip'); } });
      el.querySelector('#cSend').onclick = () => submitAsk(st.order.slice());
      if (teacher) el.querySelector('#cSkip').onclick = skipAsk;
    };
    draw(); return;
  }
  if (teacher && el.querySelector('#cSkip')) el.querySelector('#cSkip').onclick = skipAsk;
}
const CONFUSED = ['Mmm… eso no me cuadra 🤔', '¿Seguro? Repásalo, anda.', 'Eso no puede ser… 😅', 'Hmm, no sé yo…'];
function submitAsk(given) {
  const s = cur && cur.pendingAsk; if (!s) return;
  if ((s.needs || []).some(id => cur.ctx.slots[id] == null)) return;
  const st = cur.askState;
  let ok = false, shown = '';
  if (s.kind === 'num') {
    const xs = parseNums(given);
    if (!xs.length) { toast('Escribe un número (vale coma o punto, y también una cuenta como 230 × 5).', 'bad'); return; }
    ok = xs.some(x => checkNum(x, askAnswer(s), s.tol));
    const g = String(given).trim(); shown = /[a-zA-ZΩ€%°²]/.test(g) || !s.unit ? g : g + ' ' + s.unit; // si ya ha escrito la unidad, no se repite
  } else if (s.kind === 'choice') { ok = given === s.correct; shown = s.options[given]; }
  else { ok = given.join() === s.answer.join(); shown = given.map(id => s.items.find(x => x.id === id).label).join(' > '); }
  st.attempts++;
  sfx('send'); post('me', shown);
  if (ok) {
    sfx('ok');
    cur.rec.asks.push({ q: s.q, a: shown, n: st.attempts, final: !!s.final });
    cur.pendingAsk = null; renderComposer();
    later(() => { if (s.ok) post('them', s.ok); cur.si++; later(advance, 500); }, 600);
  } else {
    sfx('bad'); cur.rec.errors++;
    const slip = s.kind === 'num' ? parseNums(given).map(x => unitSlip(x, askAnswer(s), s.tol, s.unit, s.q)).find(Boolean) || null : null;
    later(() => {
      post('them', CONFUSED[st.attempts % CONFUSED.length]);
      if (slip) post('lola', 'Pista: ' + slip); // el número está bien, pero en otra unidad: lo decimos tal cual
      else if (st.hints < (s.hints || []).length) { post('lola', 'Pista: ' + s.hints[st.hints]); st.hints++; cur.rec.hints++; }
      else if (!st.revealed && cur.id !== 90 && st.attempts >= (s.hints || []).length + 3) {
        // nadie se queda atascado para siempre (salvo en el examen): Lola da la respuesta y hay que escribirla
        st.revealed = true; cur.rec.hints++;
        post('lola', `Vamos a desatascarlo: la respuesta es «${askShow(s)}». Repasa con las pistas y el apunte (H) de dónde sale, y escríbela para seguir.`);
      }
    }, 500);
  }
  renderComposer();
}
// ¿La cuenta está bien pero en otra unidad (×1.000, ×60, ×100…)? Devuelve una pista concreta, o null.
function unitSlip(x, ans, tol, unit = '', q = '') {
  if (!isFinite(x) || !isFinite(ans) || ans === 0 || checkNum(x, ans, tol)) return null;
  const u = unit ? ` Te lo piden en ${unit}.` : '';
  if (checkNum(-x, ans, tol)) return 'El número está bien, pero te sobra (o te falta) el signo menos. Aquí sale positivo.';
  const is = k => checkNum(x, ans * k, tol) || checkNum(x, ans * k, 'rel2');
  if (is(1000) || is(0.001)) return `La cuenta está bien, pero en otra unidad: te has dejado un paso de mil (kilo o mili, × o ÷ 1.000).${u}`;
  if ((is(60) || is(1 / 60)) && /\bmin|hora|\bh\b|tiempo|aguanta/i.test(q + ' ' + unit)) return `La cuenta está bien, pero ¿horas o minutos? Recuerda: 1 h = 60 min.${u}`;
  if (is(100) || is(0.01)) return /%|rendimiento|margen/i.test(q) ? `Casi: revisa los porcentajes. Un 85 % en una cuenta se escribe 0,85 (y 5 % de algo es × 5 ÷ 100).${u}` : 'Casi: te sale 100 veces más grande o más pequeño. Revisa dónde va la coma.';
  if (is(1e6) || is(1e-6)) return `La cuenta está bien, pero te has pasado dos saltos de mil: revisa kilo, mili y las unidades.${u}`;
  if (is(10) || is(0.1)) return 'Casi: revisa la coma decimal, te sale diez veces más grande o más pequeño.';
  return null;
}
function skipAsk() {
  const s = cur && cur.pendingAsk; if (!s) return;
  cur.rec.asks.push({ q: s.q, a: '(saltado · modo profesor)', n: 0, final: !!s.final });
  cur.pendingAsk = null; cur.si++; advance();
}
function later(fn, ms) { const tk = cur && cur.token; setTimeout(() => { if (cur && cur.token === tk) fn(); }, fast() ? 5 : ms); }

// ============ apuntes ============
function showApunte() {
  if (!cur || !cur.M.card) return;
  if (!cur.cardOpened) { cur.cardOpened = true; if (mode === 'phone') renderPhone(false); renderLibreta(); }
  const back = mode;
  if (mode === 'play') unlock();
  if (mode !== 'card') prevCardMode = mode;
  mode = 'card';
  const k = cur.M.card(cur.v);
  openCard(`<div class="qn">Apunte · ${missionLabel(cur.id)}</div><h2>💡 ${esc(k.title)}</h2>${k.html}<p class="nbHint">📓 Lola: «Apúntalo en tu cuaderno». Ya lo tienes con más detalle, dibujos y ejemplos: tecla <b>N</b>.</p><div class="row"><button id="cOk">Volver</button></div>`, c => {
    c.querySelector('#cOk').onclick = closeApunte;
  });
}
// Si llevas 2 minutos (de verdad) en el mismo objetivo sin avanzar, se recuerda la guía una vez
let stuckSi = -1, stuckAt = 0, stuckTok = null;
setInterval(() => {
  if (!cur || mode !== 'play' || window.__test) return;
  if (cur.si !== stuckSi || cur.token !== stuckTok) { stuckSi = cur.si; stuckTok = cur.token; stuckAt = performance.now(); return; }
  const s = stepNow();
  if (s && ['goal', 'multi', 'bench'].includes(s.t) && performance.now() - stuckAt > 120000) { stuckAt = Infinity; toast('🧭 ¿Atascado? Pulsa G y la guía te dice adónde ir y qué hacer.'); }
}, 5000);
// Guía paso a paso (G): dónde ir y qué hacer ahora, con plano. Sin soluciones.
function showGuide() {
  if (!cur) return;
  if (!save.usedGuide) { save.usedGuide = true; persist(); }
  if (mode === 'play') unlock();
  if (mode !== 'card') prevCardMode = mode;
  mode = 'card';
  renderLibreta();
  const s = stepNow(), here = roomAt(player.x, player.z) || 'pasillo';
  // primero el móvil: mensajes sin leer, Lola escribiendo o un apunte nuevo sin abrir
  const reading = cur.busy || (s && ['msg', 'img', 'card'].includes(s.t));
  if (phone.unread || reading || needsCard()) {
    const who = (contact() || {}).name || 'tu contacto';
    const st = [];
    if (phone.unread || reading) st.push(prevCardMode === 'phone' ? `Sigue leyendo el chat de <b>${esc(who)}</b>${cur.busy ? ': todavía están llegando mensajes' : ''}. Cuando llegue una pregunta, la contestas abajo.` : `Tienes mensajes sin leer de <b>${esc(who)}</b>. Abre el móvil con <b>T</b> (o el botón del móvil, abajo a la derecha) y léelos: ahí está lo que hay que hacer.`);
    if (needsCard()) st.push('Lola te ha dejado un <b>apunte nuevo</b> (📘 en el chat). Ábrelo tocándolo o con <b>H</b>: explica lo que vas a necesitar. Hasta que lo abras, el móvil no se cierra.');
    st.push('Después de leerlo, vuelve a pulsar <b>G</b> y te diré adónde ir.');
    openCard(`<div class="qn">Guía · ${missionLabel(cur.id)} · ${esc(cur.M.title)}</div><h2>🧭 ¿Qué hago ahora?</h2>
    <p class="gNow">▶ Primero, lee el móvil (T)</p><ol class="gSteps">${st.map(t => `<li>${t}</li>`).join('')}</ol>
    <div class="row"><button id="cOk">Entendido</button></div>`, c => { c.querySelector('#cOk').onclick = closeApunte; });
    return;
  }
  const miss = s && s.t === 'ask' ? (s.needs || []).filter(id => cur.ctx.slots[id] == null).map(id => ({ label: slotLabel(id), src: (cur.slotsDef[id] || {}).src })) : [];
  const G = guideFor({ step: s, items: s && s.t === 'multi' ? s.items.map(it => ({ text: objText(it.text), done: !!it._done })) : [], goalText: s ? objText(s.text || '') : '',
    slotsMissing: miss, sim, world, roomAt, here, ROOMS, carrying: cur.ctx.state.carrying && cur.ctx.state.carrying.id });
  const pendM = s && s.t === 'multi' ? s.items.filter(it => !it._done) : [];
  const now = pendM.length ? `Reto ${s.items.length - pendM.length + 1} de ${s.items.length}: ${objText(pendM[0].text)}` : $('oList').textContent.trim();
  const left = cur.steps.slice(cur.si).filter(x => ['goal', 'multi', 'ask', 'bench', 'nb'].includes(x.t)).length;
  openCard(`<div class="qn">Guía · ${missionLabel(cur.id)} · ${esc(cur.M.title)}</div><h2>🧭 ¿Qué hago ahora?</h2>
    <p class="gNow">▶ ${esc(now)}</p>
    <div class="gGrid">${mapSVG({ ROOMS, player, here, targets: G.targets })}
      <ol class="gSteps">${G.steps.map(t => `<li>${t}</li>`).join('')}</ol></div>
    <p class="gFoot">🔵 Tú (la rayita indica hacia dónde miras) · 🟡 adónde ir. La <b>mira</b> es el puntito del centro de la pantalla: si la cámara no se mueve, haz clic en la pantalla. Si está oscuro, <b>F</b> enciende la linterna.${left > 1 ? ` Después de esto quedan ${left - 1} paso${left - 1 === 1 ? '' : 's'} en esta misión.` : ''}</p>
    <div class="row"><button id="cOk">Entendido</button></div>`, c => { c.querySelector('#cOk').onclick = closeApunte; });
}
let prevCardMode = 'play';
function closeApunte() { $('cardL').classList.add('hidden'); mode = prevCardMode; if (mode === 'play') lock(); }

// ============ misiones: motor de pasos ============
// escena de historia al empezar el primer aviso de un capítulo
function playMission(id) {
  if (!MISSIONS[id]) return; // bloqueada en la versión de clase
  const ch = chapterOf(id), first = ch && ch.missions.find(m => MISSIONS[m]);
  if (!ch || first !== id || !SCENES[ch.id]) return startMission(id);
  showScene(ch, () => startMission(id));
}
function showScene(ch, then) {
  initAudio(); mode = 'card'; unlock();
  const lines = SCENES[ch.id];
  const row = ([w, t]) => w === 'narr' ? `<p class="scN">${esc(t)}</p>`
    : w === 'me' ? `<div class="scL me"><div class="scB"><b>Tú</b>${esc(t)}</div></div>`
    : `<div class="scL"><span class="scA">${avatar(PEOPLE[w].av)}</span><div class="scB"><b>${esc(PEOPLE[w].name)}</b>${esc(t)}</div></div>`;
  let shown = 0;
  openCard(`<div class="qn">${esc(ch.label)} · ${esc(ch.hero)}</div><h2>${esc(ch.name)}</h2><div class="scene" id="scBox"></div><div class="row"><button id="scNext">Siguiente ➤</button><button class="sec" id="scSkip">Saltar escena</button></div>`, c => {
    const box = c.querySelector('#scBox'), nx = c.querySelector('#scNext');
    const step = () => {
      box.insertAdjacentHTML('beforeend', row(lines[shown++])); sfx('msg');
      box.lastElementChild.scrollIntoView({ block: 'nearest' });
      nx.textContent = shown >= lines.length ? '▶ Empezar' : 'Siguiente ➤';
      nx.focus({ preventScroll: true }); // Espacio / Intro avanzan la escena
    };
    let gone = false; const go = () => { if (!gone) { gone = true; then(); } };
    nx.onclick = () => (shown >= lines.length ? go() : step()); c.querySelector('#scSkip').onclick = go; step();
  });
}
function startMission(id) {
  if (!MISSIONS[id]) return; // bloqueada en la versión de clase
  endMission();
  const M = MISSIONS[id];
  const rng = mulberry32((save.seed ^ (id * 7919 + 13)) >>> 0);
  const v = M.gen(rng); v._price = cfg().price; v._pp = cfg().pricePower; v._sun = cfg().sun ?? 3.5;
  sim.reset({ contracted: M.contracted || cfg().contracted, price: cfg().price, pricePower: cfg().pricePower, startMin: Math.round((START_HOUR[id] ?? 18) * 60) });
  sim.kWh = 10000 + Math.floor(rng() * 20000) + Math.round(rng() * 1000) / 1000;
  const ctx = makeCtx();
  calc.reset();
  cur = { id, token: Math.random(), M, v, ctx, steps: stepsFor(id, v), si: 0, slotsDef: M.slots ? M.slots(v) : {}, rec: { asks: [], errors: 0, hints: 0 }, pendingAsk: null, askState: null };
  ctx.locked = new Set(M.locked || []);
  world.clearBoxes(); world.setRegistroVisible(false); world.setPIALabel('C2', 16);
  M.setup(v, sim, ctx);
  sim.step(0);
  Object.assign(player, SPOTS[START_SPOT[id]] || (M.start === 'bench' ? START_BENCH : START), { pitch: 0 });
  phone.msgs = []; phone.unread = 0; updateBadge();
  hideLayers(); $('hud').classList.remove('hidden');
  // en el prólogo aún no se sabe qué son los kW ni los amperios: sin medidores en pantalla
  $('hud').classList.toggle('bare', !!M.bareHud);
  mode = 'play'; sim.paused = false;
  renderLibreta(); updatePizarra();
  if (!save.usedGuide) later(() => toast('🧭 ¿No sabes adónde ir? Pulsa G: la guía te lo explica paso a paso, con un plano del piso.'), 9000);
  const fresh = (PLAN[id] ? PLAN[id].teaches : []).filter(c => CONCEPTS[c] && !save.seen.includes(c));
  if (fresh.length) { save.seen.push(...fresh); save.nbNew = [...new Set([...(save.nbNew || []), ...fresh])]; persist(); later(() => toast('📓 Nueva página en tu cuaderno: ' + fresh.map(c => CONCEPTS[c].t).join(', ') + ' (tecla N)', 'good'), 3200); }
  advance();
  // presentación del aviso y, después, el móvil
  showIntro();
}
function showIntro() {
  const P = PEOPLE[cur.M.who], tk = cur.token, el = $('intro');
  el.innerHTML = `<div class="band"><div class="av">${avatar(P.av)}</div><div><div class="k">${[(chapterOf(cur.id) || {}).label, cur.M.level === 'T' ? 'TALLER' : 'AVISO', missionCode(cur.id)].filter((x, i, l) => x && l.indexOf(x) === i).map(esc).join(' · ')}</div><div class="t">${esc(cur.M.title)}</div><div class="w">${esc(P.name)} · ${esc(P.tag)}</div><span class="c">${esc(cur.M.concept)}</span></div></div><div class="skip">Clic o cualquier tecla para continuar</div>`;
  el.classList.remove('hidden'); sfx('intro');
  const go = () => { if (el.classList.contains('hidden')) return; el.classList.add('hidden'); removeEventListener('keydown', go, true); if (cur && cur.token === tk && mode === 'play') openPhone(); };
  el.onclick = go; setTimeout(() => addEventListener('keydown', go, true), 300);
  setTimeout(go, fast() ? 0 : 2600);
}
function endMission() {
  $('intro').classList.add('hidden');
  if (cur && cur.M.cleanup) cur.M.cleanup(cur.v, cur.ctx);
  if (cur && cur.ctx.state.carrying) world.removeBox(cur.ctx.state.carrying);
  if (bench.isOpen) bench.el.classList.add('hidden');
  $('phone').classList.add('hidden'); $('averia').classList.add('hidden'); document.body.classList.remove('gray');
  panelView = null; $('panelBar').classList.add('hidden'); $('cross').classList.remove('hidden'); document.body.classList.remove('pmode');
  cur = null;
}
function stepNow() { return cur && cur.steps[cur.si]; }
const lcFirst = t => t ? lc(t) : t; // «Lee…» → «lee…», pero «PC…» y «SAI…» se quedan igual
// Aviso cuando intentas encender algo que aún no toca: dice lo que falta de verdad según el paso actual
function lockedHint(id) {
  const s = stepNow(), nm = art(id);
  let say, tip;
  if (s && s.t === 'ask') { say = cur.M.lockMsg || `Espera, no enciendas ${nm} todavía: primero contéstame en el móvil.`; tip = 'contesta antes en el móvil (T)'; }
  else if (s && s.t === 'goal' && /Lee las etiquetas/.test(objText(s.text))) {
    const cnt = (objText(s.text).match(/· (\d+)\/(\d+)/) || []);
    say = `Espera, no enciendas ${nm} todavía: primero lee todas las etiquetas (Q) que pide el objetivo${cnt[2] ? ` (llevas ${cnt[1]} de ${cnt[2]})` : ''}. Sin los datos, no sabemos qué va a pasar.`; tip = 'primero lee las etiquetas (Q)';
  } else if (s && (s.t === 'goal' || s.t === 'bench' || s.t === 'multi')) { say = `Todavía no enciendas ${nm}. Ahora toca: ${objText(s.text || '')}`; tip = 'haz antes lo que pide el objetivo'; }
  else { say = `Espera, no enciendas ${nm} todavía: mira primero el móvil.`; tip = 'mira antes el móvil (T)'; }
  post(s && s.t === 'ask' && cur.M.lockMsg ? 'them' : 'lola', say); toast('🔒 Todavía no: ' + tip + '.', 'bad');
}
function objText(t) { return typeof t === 'function' ? t(cur.ctx) : t; }
function stepDone(s) {
  if (s._forced) return true;
  if (s.t === 'goal') return !!s.done(cur.ctx);
  if (s.t === 'bench') return s.tasks.every(t => t.done);
  if (s.t === 'multi') return s.items.every(it => it._done);
  if (s.t === 'nb') return (save.nbDone || []).includes(s.c);
  return false;
}
function advance() {
  if (!cur || cur.busy) return;
  const ctx = cur.ctx;
  while (cur.si < cur.steps.length) {
    const s = cur.steps[cur.si];
    if (s.t === 'msg' || s.t === 'img' || s.t === 'card') {
      if (s.t === 'msg') post(s.who, typeof s.text === 'function' ? s.text(ctx) : s.text);
      else if (s.t === 'img') post('them', '', { draw: s.draw });
      else post('them', cur.M.card(cur.v).title, { card: true });
      cur.si++; cur.busy = true; if (mode === 'phone') renderPhone(true);
      later(() => { cur.busy = false; advance(); }, s.t === 'img' ? 300 : 1100);
      return;
    }
    if (s.t === 'fill') { const d = cur.slotsDef[s.slot]; fillSlot(s.slot, d.given); cur.si++; continue; }
    if (s.t === 'do') { s.fn(ctx); cur.si++; continue; }
    if (s.t === 'nb') {
      if (!s._started) {
        s._started = true; save.nbAssigned = [...new Set([...(save.nbAssigned || []), s.c])]; persist();
        if (!stepDone(s)) { post('lola', `📓 Apúntalo en tu cuaderno: en la página «${CONCEPTS[s.c].t}» te he dejado un ejercicio con huecos. Complétalo con tus cuentas y luego seguimos (tecla N, o el botón 📓 del móvil).`); toast('▶ ' + s.text); }
      }
      if (stepDone(s)) { s._done = true; cur.si++; continue; }
      renderLibreta(); return;
    }
    if (s.t === 'goal' || s.t === 'bench' || s.t === 'multi') {
      if (!s._started) { s._started = true; ctx.goalTag = s.tag || (s.t === 'bench' ? 'bench' : null); if (s.t !== 'multi') toast('▶ ' + objText(s.text)); }
      if (stepDone(s)) { s._done = true; ctx.goalTag = null; cur.si++; sfx('ok'); continue; }
      renderLibreta(); return;
    }
    if (s.t === 'ask') {
      if (!s._posted) { s._posted = true; post(s.who || 'them', s.q, { q: true }); cur.pendingAsk = s; cur.askState = { attempts: 0, hints: 0, order: s.kind === 'order' ? s.items.map(i => i.id) : null }; }
      renderLibreta(); renderComposer(); return;
    }
    cur.si++;
  }
  // con el móvil abierto, primero se deja leer el último mensaje: la tarjeta sale al cerrarlo
  if (mode === 'phone' && !cur.pendingComplete) {
    cur.pendingComplete = true; post('sys', '✅ ¡Misión superada! Cuando termines de leer, cierra el móvil (T) para ver el resultado.');
    renderComposer(); return;
  }
  if (mode === 'phone') return;
  completeMission(false);
}
function tickSteps() {
  const s = stepNow(); if (!s || cur.busy) return;
  if (s.t === 'multi') {
    s.items.forEach(it => { if (!it._done && it.done(cur.ctx)) { it._done = true; sfx('ok'); toast('✔ Reto superado: ' + it.text, 'good'); if (it.tip) post('lola', it.tip); } });
    cur.ctx.multiDone = s.items.filter(i => i._done).length;
  }
  if ((s.t === 'goal' || s.t === 'multi' || s.t === 'nb') && stepDone(s)) advance();
}

// ============ pizarra y libreta ============
function slotRows() {
  return Object.entries(cur.slotsDef).map(([id, d]) => ({ id, label: d.label, value: cur.ctx.slots[id] }));
}
function fmtSlot(d, x) {
  if (d.text) return String(x);
  if (d.unit === 'Ω') return fmtOhm(x);
  return fmt(x, d.d ?? 2) + ' ' + (d.unit || '');
}
function fillSlot(id, val) {
  const d = cur.slotsDef[id]; if (!d || cur.ctx.slots[id] != null) return false;
  let num = val;
  if (typeof val === 'number' && !d.text) { const k = Math.pow(10, d.d ?? 2); num = Math.round(val * k) / k; }
  cur.ctx.sv[id] = num; cur.ctx.slots[id] = fmtSlot(d, num);
  sfx('pick'); toast('📝 Apuntado en la pizarra: ' + d.label + ' = ' + cur.ctx.slots[id], 'good');
  cur.flashSlot = id; updatePizarra(); renderLibreta(); cur.flashSlot = null; if (mode === 'phone') renderComposer();
  return true;
}
function updatePizarra() {
  if (!cur) { world.drawPizarra('Pizarra', [], ''); return; }
  world.drawPizarra(missionLabel(cur.id) + ' · ' + cur.M.title, slotRows(), '');
}
function renderLibreta() {
  if (!cur) return;
  $('oTitle').textContent = `${missionLabel(cur.id)} · ${cur.M.title}`;
  const s = stepNow(); let html = '';
  $('bNb').classList.toggle('due', !!(s && s.t === 'nb' && !stepDone(s))); // el cuaderno «llama» cuando toca un ejercicio
  if (s && s.t === 'multi') html = s.items.map(it => `<li class="${it._done ? 'done' : 'cur'}">${esc(it.text)}</li>`).join('');
  else if (s && (s.t === 'goal' || s.t === 'bench' || s.t === 'nb')) html = `<li class="cur">${esc(objText(s.text))}</li>`;
  else if (s && s.t === 'ask') {
    const miss = (s.needs || []).filter(id => cur.ctx.slots[id] == null);
    html = miss.length ? `<li class="cur">Consigue los datos que faltan para contestar en el móvil</li>` : `<li class="cur">Contesta en el móvil (T)</li>`;
  } else html = '<li class="cur">Mira el móvil (T)</li>';
  if (needsCard()) html = '<li class="cur">📘 Abre el apunte nuevo de Lola (H)</li>' + html.replace(/class="cur"/g, 'class="next"'); // primero el concepto
  if ($('oList').dataset.h !== html) { $('oList').innerHTML = html; $('oList').dataset.h = html; }
  // en la vista del cuadro, solo una línea: el reto pendiente (o cuántos quedan), para no tapar las palancas
  { let t = '';
    if (s && s.t === 'multi') { const left = s.items.filter(it => !it._done); t = left.length ? `Retos: ${s.items.length - left.length} de ${s.items.length} · ahora: ${left[0].text}` : 'Retos completados'; }
    else t = $('oList').textContent;
    $('panelObj').textContent = t; $('panelObj').title = $('oList').textContent; }
  const rows = slotRows();
  $('slotsBox').classList.toggle('hidden', !rows.length);
  const sh = rows.map(r => r.id + '=' + r.value).join('|') + (cur.flashSlot || '');
  if ($('sList').dataset.h === sh) return; $('sList').dataset.h = sh;
  $('sList').innerHTML = rows.map(r => `<li class="${r.value != null ? 'ok' : 'no'}${cur.flashSlot === r.id ? ' flash' : ''}">${esc(r.label)}: ${r.value != null ? `<b>${esc(r.value)}</b>` : '—'}</li>`).join('');
}

// ============ resultado ============
function starsFor(rec) { const e = rec.errors; return e === 0 ? 3 : e <= 2 ? 2 : 1; }
// logros: d = qué hay que hacer · where = misión donde se consigue (o texto)
const doneM = id => !!(save.missions[id] && save.missions[id].done && !save.missions[id].skipped);
const chapDone = n => { const C = CHAPTERS.find(c => c.id === n); return !!C && C.missions.every(doneM); };
const ACH = [
  { id: 'primera', name: '🔌 Primer aviso', d: 'Resuelve tu primer aviso.', where: 50, test: () => true },
  { id: 'perfecta', name: '⭐ A la primera', d: 'Termina una misión sin ningún fallo (3 estrellas).', where: 'Cualquier misión', test: (id, r) => r.stars === 3 },
  { id: 'polimetro', name: '🔧 Carné de polímetro', d: 'Aprende a medir tensión, resistencia y corriente con el polímetro.', where: 21, test: id => id === 21 },
  { id: 'ohm', name: 'Ω Amigo de Ohm', d: 'Calcula y mide la corriente con la ley de Ohm.', where: 22, test: id => id === 22 },
  { id: 'estreno', name: '🏠 Conozco mi cuadro', d: 'Conoce la instalación de tu casa nueva: el cuadro y el contador.', where: 0, test: id => id === 0 },
  { id: 'ahorrador', name: '💶 Ahorrador', d: 'Descubre por qué la factura es tan alta, con 2 estrellas o más.', where: 2, test: (id, r) => id === 2 && r.stars >= 2 },
  { id: 'pc', name: '🖥 Manitas del PC', d: 'Termina todo el capítulo de la fuente de alimentación.', where: 'Capítulo 5', test: () => chapDone('5') },
  { id: 'mudanza', name: '📦 Mudanzas Express', d: 'Reparte los aparatos de la mudanza por los circuitos sin ningún fallo.', where: 9, test: (id, r) => id === 9 && !r.errors },
  { id: 'chispa', name: '⚡ Sobreviviste al chispazo', d: 'Encuentra el cortocircuito de la lámpara vieja midiendo continuidad.', where: 11, test: id => id === 11 },
  { id: 'cable', name: '🌡 El cable te lo agradece', d: 'Convence al vecino de que el PIA tiene que ir con el cable.', where: 12, test: id => id === 12 },
  { id: 'seguro', name: '🦺 Corta, comprueba y llama', d: 'Cambia la lámpara del pasillo siguiendo los pasos de seguridad.', where: 16, test: id => id === 16 },
  { id: 'sai', name: '🔋 Sin cortes', d: 'Termina todo el capítulo del SAI.', where: 'Capítulo 8', test: () => chapDone('8') },
  { id: 'sol', name: '☀ Energía del sol', d: 'Calcula la instalación solar del tejado.', where: 17, test: id => id === 17 },
  { id: 'capperf', name: '🎯 Capítulo perfecto', d: 'Termina todas las misiones de un capítulo con 3 estrellas.', where: 'Cualquier capítulo', test: () => CHAPTERS.some(C => C.missions.length && C.missions.every(i => save.missions[i] && !save.missions[i].skipped && save.missions[i].stars === 3)) },
  { id: 'sobre', name: '🎓 Sobresaliente', d: 'Saca Sobresaliente (0 fallos) en el examen de Lola.', where: 90, test: (id, r) => id === 90 && !r.errors },
  { id: 'cuaderno', name: '📓 Cuaderno completo', d: 'Escribe las 54 páginas del cuaderno del electricista.', where: 'Toda la aventura', test: () => Object.keys(CONCEPTS).every(c => save.seen.includes(c)) },
  { id: 'oro', name: '🏅 Polímetro de oro', d: 'Sobrevive a la noche de la tormenta.', where: 91, test: id => id === 91 },
  { id: 'demo', name: '🏆 Todo completado', d: 'Termina todas las misiones del juego.', where: 'Toda la aventura', test: () => !CLASS_CHAPTERS && BUILT.every(doneM) },
  { id: 'todos', name: '👑 Coleccionista', d: 'Consigue todos los demás logros.', where: 'Toda la aventura', test: () => ACH.filter(achAvail).every(a => a.id === 'todos' || save.ach.includes(a.id)) },
];
const achAvail = a => !CLASS_CHAPTERS || (a.id !== 'demo' && a.id !== 'cuaderno' && (a.id === 'todos' || a.id === 'perfecta' || a.id === 'capperf' || (typeof a.where === 'number' && BUILT.includes(a.where))));
function showAchievements(back) {
  const AL = ACH.filter(achAvail), n = AL.filter(a => save.ach.includes(a.id)).length;
  const where = w => typeof w === 'number' ? `${missionCode(w).includes('.') ? 'Misión ' : ''}${missionCode(w)} · «${esc(MISSIONS[w] ? MISSIONS[w].title : TITLES[w] ? TITLES[w].title : PLAN[w].title)}»` : esc(w);
  openCard(`<h2>🏅 Logros</h2><p>Llevas <b>${n} de ${AL.length}</b>.${CLASS_CHAPTERS ? ' Los demás logros están en la versión completa.' : ''}</p><div class="prog encP"><div style="width:${n / AL.length * 100}%"></div></div>
    <div class="achG">${AL.map(a => { const on = save.ach.includes(a.id); const [ic, ...nm] = a.name.split(' ');
      return `<div class="achC ${on ? 'on' : ''}"><span class="ai">${on ? ic : '🔒'}</span><div><b>${esc(nm.join(' '))}</b><span>${esc(a.d)}</span><small>📍 ${where(a.where)}</small></div>${on ? '<i>✓</i>' : ''}</div>`; }).join('')}</div>
    <div class="row"><button id="aOk">Volver</button></div>`, c => { c.querySelector('#aOk').onclick = back; });
}
function completeMission(skipped) {
  if (!cur) return;
  const id = cur.id, rec = cur.rec, M = cur.M;
  cur.completed = true;
  const stars = skipped ? 0 : starsFor(rec);
  const prev = save.missions[id];
  const entry = { done: true, stars, skipped, date: new Date().toISOString(), qs: rec.asks, hints: rec.hints, errors: rec.errors };
  if (!(prev && prev.done && !prev.skipped && (skipped || prev.stars > stars))) save.missions[id] = entry;
  const newAch = [];
  if (!skipped) for (let pass = 0; pass < 2; pass++) for (const a of ACH) if (!save.ach.includes(a.id) && a.test(id, { ...entry, stars })) { save.ach.push(a.id); newAch.push(a.name); }
  persist();
  const nextId = nextMission(id);
  $('phone').classList.add('hidden'); if (bench.isOpen) bench.el.classList.add('hidden');
  if (id === 91) { save.gold = true; persist(); world.setGold(true); mode = 'card'; unlock(); sfx('win'); confetti(3); showEpilogue(); return; }
  mode = 'card'; unlock();
  sfx(skipped ? 'blip' : 'win'); if (!skipped) confetti(stars);
  openCard(`<div class="qn">${missionLabel(id)} superada</div><h2>${skipped ? '⏭ Misión saltada (modo profesor)' : '🎉 ¡Aviso resuelto!'}</h2>
    <div class="stars">${[0, 1, 2].map(i => `<span style="animation-delay:${i * .25}s">${i < stars ? '⭐' : '☆'}</span>`).join('')}</div>
    <p style="text-align:center">${skipped ? '' : `Fallos: <b>${rec.errors}</b> · Pistas: <b>${rec.hints}</b>`}</p>
    ${id === 90 && !skipped ? `<p style="text-align:center;font-size:22px">Nota del examen: <b>${gradeOf(rec.errors)}</b></p>` : ''}
    ${newAch.length ? `<p class="achNewRow">${newAch.map(n => `<span class="achNew">Logro nuevo · ${esc(n)}</span>`).join('')}</p>` : ''}
    <p class="real"><b>🦺 En la vida real:</b> ${esc(M.real)}</p>
    ${CLASS_CHAPTERS && nextId == null && LAST_CLASS_CH && LAST_CLASS_CH.missions.every(i => save.missions[i] && save.missions[i].done) ? `<div class="classEnd"><b>🏫 ¡Has terminado la versión de clase!</b><br>Lola: «Lo de hoy, de diez. Lo que viene, el cuadro a fondo, el PC, la seguridad y la noche de la tormenta, lo hacemos juntos en clase». Tu progreso queda guardado en este navegador y sigue en la versión completa.</div>` : ''}
    <div class="row">${nextId != null ? `<button id="rNext">Siguiente misión →</button>` : ''}<button class="sec" id="rMenu">🏠 Menú</button><button class="sec" id="rAgain">↻ Repetir</button></div>`, c => {
    if (!skipped) [0, 1, 2].forEach(i => i < stars && setTimeout(() => sfx('star'), 300 + i * 250));
    if (nextId != null) c.querySelector('#rNext').onclick = () => playMission(nextId);
    c.querySelector('#rMenu').onclick = () => { endMission(); showMenu(); };
    c.querySelector('#rAgain').onclick = () => startMission(id);
  });
}
// ============ epílogo: fiesta del bloque, multímetro dorado y diploma ============
function showEpilogue() {
  const ex = save.missions[90], grade = ex && !ex.skipped ? gradeOf(ex.errors || 0) : '—';
  const thanks = [['abuela', '¡Croquetas para ti toda la vida!'], ['mama', 'Esa factura ya no nos engaña.'], ['carmen', 'Las cámaras no se han perdido ni un minuto.'], ['iker', 'Fuente nueva y PC volando 🚀'], ['pili', 'Mi lavadora y mi terraza te lo agradecen.'], ['raul', 'Nada de puentes, prometido 😅'], ['noa', 'Aprobado… así que el bocadillo lo pagas tú 🥪😜']];
  openCard(`<div class="qn">Epílogo</div><h2>🎉 Fiesta del bloque</h2>
    <p>Al día siguiente, el bloque entero se junta en el portal. Hay croquetas, música y una pancarta con tu nombre.</p>
    <div class="epi">${thanks.map(([w, t]) => `<div><span class="av">${avatar(PEOPLE[w].av)}</span><span><b>${esc(PEOPLE[w].name)}</b><br>${esc(t)}</span></div>`).join('')}</div>
    <div class="epiGold">${GOLD_SVG}<div><p><b>Lola:</b> «Cuando llegaste no sabías ni lo que era un electrón. Este es para ti: el multímetro dorado. Lo vas a ver en el banco del taller.»</p>
    <p>Nota del examen: <b>${grade}</b></p></div></div>
    <div class="row"><button id="eDip">🖨 Exportar diploma (PDF)</button><button class="sec" id="eMenu">🏠 Menú</button></div>
    <p class="real"><b>📄 Tu diploma:</b> pulsa «Exportar diploma» y guárdalo como PDF. Súbelo a Moodle o envíaselo a tu profe como prueba de que has completado el juego.</p>`, c => {
    c.querySelector('#eDip').onclick = exportPDF;
    c.querySelector('#eMenu').onclick = () => { endMission(); showMenu(); };
  });
}
function confetti(n) {
  const box = $('confetti'); box.innerHTML = '';
  const cols = ['#FFD43B', '#ff6b6b', '#51cf66', '#4dabf7', '#b197fc', '#ff922b'];
  for (let i = 0; i < 30 + n * 25; i++) { const c = document.createElement('i'); c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length]; c.style.animationDuration = (1.8 + Math.random() * 1.8) + 's'; c.style.animationDelay = Math.random() * 0.6 + 's'; box.appendChild(c); }
  setTimeout(() => box.innerHTML = '', 4500);
}
function nextMission(id) { const i = BUILT.indexOf(id); const n = BUILT[i + 1]; return n != null && unlocked(n) ? n : null; }
// se desbloquea si es la primera, si la anterior (en el orden del viaje) está hecha o si ya la habías jugado
function unlocked(id) {
  if (teacher) return true;
  const i = BUILT.indexOf(id);
  if (i <= 0 || save.missions[id]) return true;
  return !!(save.missions[BUILT[i - 1]] && save.missions[BUILT[i - 1]].done);
}

// ============ eventos de la simulación ============
sim.on((ev, d) => {
  if (mode === 'menu') return;
  if (ev === 'trip') {
    const e = { what: d.what, kind: d.kind, t: sim.minutes };
    if (cur && cur.M.onTrip) cur.M.onTrip(cur.v, cur.ctx, e);
    if (cur) cur.ctx.trips.push(e);
    sfx('clac');
    if (d.kind === 'magnetic') {
      const a = Object.values(sim.appl).find(a => a.fault === 'short' && a.on && a.c === d.what);
      const pos = a && world.appl[a.id] ? world.appl[a.id].center.clone().setY(0.3) : new THREE.Vector3(player.x, 1, player.z);
      world.sparks(pos); sfx('spark'); shake = 0.35; flashScreen();
      toast(`⚡ ¡CHISPAZO! Ha saltado el ${d.what} al instante (parte magnética: cortocircuito)`, 'bad');
    } else if (d.kind === 'thermal') { shake = 0.12; toast(`🌡 ¡Clac! Ha saltado el ${d.what} (parte térmica: sobrecarga)`, 'bad'); }
    else if (d.what === 'ID') { shake = 0.15; toast(d.kind === 'test' ? '🔘 Botón T: el diferencial ha saltado. ¡Funciona!' : `💧 Ha saltado el diferencial: fuga de ${fmt(d.leak, 1)} mA`, 'bad'); }
    if (['IGA', 'ID', 'C1'].includes(d.what)) { sfx('down'); darkPulse(); }
  } else if (ev === 'cut') {
    if (cur) cur.ctx.events.push('cut');
    sfx('down'); shake = 0.2; darkPulse();
    toast('🔌 El contador ha cortado: te has pasado de la potencia contratada más de 5 minutos. Quita carga.', 'bad');
  } else if (ev === 'restore') { if (cur) cur.ctx.events.push('restore'); sfx('up'); toast('El contador se ha rearmado.', 'good'); }
  else if (ev.startsWith('ups')) {
    if (cur) cur.ctx.events.push(ev);
    if (ev === 'upsBatt') { sfx('alarm'); toast('🔋 El SAI funciona con su batería: pita para avisar.', 'bad'); }
    if (ev === 'upsBack') { sfx('up'); toast('🔌 Ha vuelto la red: el SAI recarga su batería.', 'good'); }
    if (ev === 'upsEmpty') { sfx('down'); toast('🪫 La batería del SAI se ha agotado.', 'bad'); }
    if (ev === 'upsOver') { sfx('alarm'); shake = 0.15; toast('⚠ ¡SOBRECARGA en el SAI! Pita y corta su salida.', 'bad'); }
  }
});

// ============ interacción ============
let aim = null;
function describe(data) {
  const ctx = cur && cur.ctx;
  const special = cur && cur.M.actionLabel && cur.M.actionLabel(cur.v, ctx, data);
  if (data.type === 'appl') {
    const a = sim.appl[data.id];
    return { act: special || (a.on ? 'Apagar ' : 'Encender ') + lc(a.name), sub: `Q: leer la etiqueta · ${a.c}${sim.isLive(a.c) ? '' : ' (sin corriente)'}` };
  }
  if (data.type === 'switch') { const a = sim.appl['luz_' + data.room]; return { act: (a.on ? 'Apagar' : 'Encender') + ' la luz', sub: `Interruptor · ${ROOMS[data.room].name} · C1` }; }
  if (data.type === 'lever') {
    const id = data.id;
    if (special) return { act: special, sub: 'Cuadro eléctrico' };
    if (id === 'IGA') return { act: sim.iga.on ? 'Bajar el IGA (corta toda la casa)' : 'Subir el IGA', sub: 'Interruptor general · 40 A' };
    if (id === 'ID') return { act: sim.id.on ? 'Bajar el diferencial' : 'Rearmar el diferencial', sub: 'Diferencial · 30 mA' };
    const c = sim.circ[id];
    return { act: c.on ? `Bajar el ${id}` : `Subir el ${id} (rearmar)`, sub: `${CIRCUITS[id].name} · PIA ${c.In} A` };
  }
  if (data.type === 'meter') return { act: `Apuntar la lectura del ${data.id}`, sub: 'Pantalla de amperímetros del cuadro' };
  if (data.type === 'test') return { act: 'Pulsar el botón T (prueba del diferencial)', sub: 'Simula una fuga: el ID tiene que saltar' };
  if (data.type === 'panel') return { act: 'Acercarte al cuadro', sub: 'Lo verás de frente y usarás las palancas con el ratón' };
  if (data.type === 'contador') return { act: 'Leer el contador', sub: 'Contador inteligente' };
  if (data.type === 'bench') return { act: 'Usar el banco de trabajo', sub: 'Taller: polímetro, pilas y resistencias' };
  if (data.type === 'socket') {
    const s = data.socket, nm = `${s.special ? 'Portalámparas' : 'Enchufe'} del ${s.circuit} · ${CIRCUITS[s.circuit].name.split('· ')[1]}`;
    if (ctx && ctx.state.carrying) return { act: (s.special ? 'Poner aquí: ' : 'Enchufar aquí: ') + CATALOG[ctx.state.carrying.id].name, sub: nm };
    return { act: 'Ver qué circuito es', sub: nm };
  }
  if (data.type === 'box') return { act: 'Coger la caja: ' + CATALOG[data.box.id].name, sub: 'Va a: ' + ROOMS[CATALOG[data.box.id].room].name };
  return { act: '', sub: '' };
}
function interact() {
  if ((mode !== 'play' && mode !== 'panel') || !aim || !cur) return;
  const data = aim.data, ctx = cur.ctx;
  if (cur.M.interact && cur.M.interact(cur.v, ctx, data)) return afterAction();
  if (data.type === 'appl') {
    const a = sim.appl[data.id]; if (!a.present) return;
    if (!a.on && ctx.locked.has(data.id)) { lockedHint(data.id); return; }
    a.on = !a.on; sfx('switch'); sim.step(0);
  } else if (data.type === 'switch') { const a = sim.appl['luz_' + data.room]; a.on = !a.on; sfx('switch'); sim.step(0); }
  else if (data.type === 'lever') { const up = data.id === 'IGA' ? sim.iga.on : data.id === 'ID' ? sim.id.on : sim.circ[data.id].on; sfx('lever'); sim.setLever(data.id, !up); }
  else if (data.type === 'test') { sfx('lever'); sim.testID(); }
  else if (data.type === 'panel') { if (mode === 'play') enterPanel(); }
  else if (data.type === 'meter') readMeter(data.id);
  else if (data.type === 'contador') readContador();
  else if (data.type === 'bench') { const s = stepNow(); if (s && s.t === 'bench' && s.puzzle !== 'lampara') openBench(); else toast('Ahora no hay nada que medir en el taller.'); }
  else if (data.type === 'socket') {
    const s = data.socket, C = CIRCUITS[s.circuit], c = sim.circ[s.circuit];
    const here = Object.values(sim.appl).filter(a => a.present && a.c === s.circuit && a.room === s.room && a.kind !== 'light').map(a => a.name);
    sfx('blip');
    toast(`🔌 ${s.special ? 'Portalámparas' : 'Enchufe'} del ${s.circuit} (${C.name.split('· ')[1]}) · PIA ${c.In} A · cable ${String(C.cable).replace('.', ',')} mm²` + (here.length ? ` · aquí: ${here.join(', ')}` : ''));
  }
  afterAction();
}
function afterAction() { if (cur) { tickSteps(); renderLibreta(); } }
function readLabel(id) {
  if (!cur) return;
  const a = sim.appl[id]; if (!a || !a.present) return;
  const filled = fillSlot('W_' + id, a.W);
  const el = $('plate');
  el.innerHTML = `<div class="pn">${esc(a.name.toUpperCase())}</div><div class="ps">${esc(a.plate || '230 V~ · 50 Hz')}</div><div class="pw">${fmtN(a.W)} W</div>${filled ? '<div class="ok">📝 Apuntado en la pizarra</div>' : ''}`;
  el.classList.remove('hidden'); clearTimeout(readLabel.t); readLabel.t = setTimeout(() => el.classList.add('hidden'), 3000);
  sfx('blip'); afterAction();
}
function readMeter(id) {
  const I = id === 'IGA' ? sim.iga.I : id === 'ID' ? null : sim.circ[id].I;
  if (id === 'ID') {
    const e = Object.entries(cur.slotsDef).find(([k, d]) => d.src && d.src.meter === 'ID' && cur.ctx.slots[k] == null);
    if (e && (!e[1].src.when || e[1].src.when(cur.ctx))) { fillSlot(e[0], sim.id.leak); return; }
    toast(`ID: va ${fmt(sim.id.va, 2)} A · vuelve ${fmt(sim.id.vuelve, 2)} A · fuga ${fmt(sim.id.leak, 1)} mA`); return;
  }
  const entry = Object.entries(cur.slotsDef).find(([k, d]) => d.src && d.src.meter === id && cur.ctx.slots[k] == null);
  if (entry) {
    const [k, d] = entry;
    if (!d.src.when || d.src.when(cur.ctx)) { fillSlot(k, I); return; }
    const st = stepNow(); toast(`El ${id} marca ${fmt(I, 2)} A. Aún no es el dato de la pizarra: ${st && st.text ? 'primero ' + lcFirst(objText(st.text)) : 'haz antes lo que pide el objetivo'}.`); return;
  }
  toast(`El ${id} marca ${fmt(I, 2)} A`);
}
function readContador() {
  const list = Object.entries(cur.slotsDef).filter(([k, d]) => d.src && d.src.contador && cur.ctx.slots[k] == null).sort((a, b) => a[1].src.contador - b[1].src.contador);
  cur.ctx.flags.contador = true; afterAction();
  const txt = `Contador: ${fmt(sim.kWh, 3)} kWh · ahora ${fmt(sim.P / 1000, 2)} kW`;
  if (list.length) {
    const [k, d] = list[0];
    if (!d.src.when || d.src.when(cur.ctx)) { fillSlot(k, d.src.kW ? sim.P / 1000 : sim.kWh); return; }
    const st = stepNow(); toast(txt + ` · aún no toca apuntarlo: ${st && st.text ? 'primero ' + lcFirst(objText(st.text)) : 'haz antes lo que pide el objetivo'}`); return;
  }
  toast(txt);
}

// ============ banco de trabajo ============
const bench = new Bench({
  sfx,
  gold: () => !!(save && save.gold),
  onTask(t, r) { const val = t.val ? t.val(r) : r.out.val; fillSlot(t.slot, val); t.shown = cur.ctx.slots[t.slot]; },
  onAllDone() { bench.close(); },
  onWrong(t) { cur.rec.errors++; sfx('bad'); },
  onClose() { if (mode === 'bench') { mode = 'play'; lock(); } afterAction(); advance(); },
  onBlown(kind) {
    cur.rec.errors++; sfx('spark'); shake = 0.2;
    const msg = kind === 'fuse' ? '💥 ¡Has fundido el fusible del polímetro! Con la punta roja en el borne A, el polímetro es casi un cable: lo has puesto sobre algo con tensión y has hecho un cortocircuito. Te dejo otro polímetro.' : '💥 ¡Cortocircuito entre las pilas! En paralelo, una pila al revés hace que se descarguen una contra otra y se calientan. La he vuelto a girar.';
    bench.alert = msg; clearTimeout(bench.alertT); bench.alertT = setTimeout(() => { bench.alert = null; if (bench.isOpen) bench.render(); }, 6000);
    post('lola', msg.replace('💥 ', ''));
  },
  onPhone() { openPhone(); },
});
function openBench() {
  const s = stepNow(); if (!s || s.t !== 'bench') return;
  if (mode === 'play') unlock();
  mode = 'bench';
  const st = cur.ctx.state.bench[s.puzzle] || (cur.ctx.state.bench[s.puzzle] = {});
  bench.open(s.puzzle, cur.v, st, s.tasks, objText(s.text));
}

// ============ vista de cerca del cuadro ============
function enterPanel() {
  if (mode !== 'play') return;
  mode = 'panel'; panelView = { k: 0 }; unlock(); sfx('blip'); world.setPanelOpen(true);
  if (cur) cur.ctx.flags.panel = true;
  $('panelBar').classList.remove('hidden'); $('cross').classList.add('hidden'); document.body.classList.add('pmode');
  toast('Haz clic en una palanca para subirla o bajarla, o en la pantalla para apuntar una lectura. Esc para volver.');
  afterAction();
}
function exitPanel() {
  if (mode !== 'panel') return;
  panelView = null; mode = 'play'; world.hover = null; canvas.style.cursor = ''; world.setPanelOpen(false);
  $('panelBar').classList.add('hidden'); $('cross').classList.remove('hidden'); document.body.classList.remove('pmode');
  lock();
}
$('panelBack').onclick = exitPanel;

// ============ avería ============
function showAveria(title, text, pos, retry) {
  cur.rec.errors++;
  mode = 'averia'; unlock();
  if (pos) world.sparks(pos.clone ? pos.clone() : new THREE.Vector3(pos.x, pos.y, pos.z));
  sfx('spark'); sfx('down'); shake = 0.4; flashScreen();
  document.body.classList.add('gray');
  $('avT').textContent = title; $('avM').textContent = text;
  $('averia').classList.remove('hidden');
  $('avB').onclick = () => { $('averia').classList.add('hidden'); document.body.classList.remove('gray'); retry(); mode = 'play'; lock(); afterAction(); };
  setTimeout(() => { const b = $('avB'); if (b) b.focus(); }, 50);
}

// ============ controles ============
function lock() {
  if (mode !== 'play') return;
  $('clickPlay').classList.add('hidden');
  try { const p = canvas.requestPointerLock && canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { dragLook = true; locked = true; }); }
  catch (e) { dragLook = true; locked = true; }
  if (!canvas.requestPointerLock) { dragLook = true; locked = true; }
  canvas.focus();
}
function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
let lastUnlock = 0, pauseAt = 0;
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  if (!locked) lastUnlock = performance.now();
  if (locked) { dragLook = false; skipMoves = 3; }
  if (!locked && mode === 'play' && !dragLook && !window.__test) showPause();
});
document.addEventListener('pointerlockerror', () => {
  // justo después de soltar el ratón, el navegador no deja volver a capturarlo: basta con un clic
  if (performance.now() - lastUnlock < 2500) { toast('Haz clic en la pantalla para volver a mirar con el ratón.'); return; }
  dragLook = true; locked = true; toast('Modo ratón: arrastra con el botón pulsado para mirar.'); });
// controles de sonido (pausa y menú principal)
function soundControls(el) {
  const v = getVols();
  el.innerHTML = `<button class="sec ${getMusic() ? '' : 'off'}" data-t="m">🎵 Música</button><input type="range" min="0" max="100" value="${Math.round(v.music * 100)}" data-v="m" aria-label="Volumen de la música">
    <button class="sec ${getSfx() ? '' : 'off'}" data-t="s">🔊 Efectos</button><input type="range" min="0" max="100" value="${Math.round(v.sfx * 100)}" data-v="s" aria-label="Volumen de los efectos">`;
  el.querySelector('[data-t=m]').onclick = () => { initAudio(); setMusic(!getMusic()); soundControls(el); syncSoundButtons(); };
  el.querySelector('[data-t=s]').onclick = () => { initAudio(); setSfx(!getSfx()); soundControls(el); syncSoundButtons(); sfx('blip'); };
  el.querySelector('[data-v=m]').oninput = e => { initAudio(); setMusicVol(e.target.value / 100); if (!getMusic()) { setMusic(true); soundControls(el); } };
  el.querySelector('[data-v=s]').onchange = e => { initAudio(); setSfxVol(e.target.value / 100); sfx('blip'); };
}
function syncSoundButtons() { $('bMus').style.opacity = getMusic() ? 1 : .5; $('bSnd').textContent = getSfx() ? '🔊' : '🔈'; $('bSnd').style.opacity = getSfx() ? 1 : .5; }
let pausedBefore = false;
function showPause() {
  if (mode !== 'play' && mode !== 'panel') return;
  if (mode === 'panel') exitPanel();
  pausedBefore = sim.paused; sim.paused = true; mode = 'pause'; pauseAt = performance.now(); unlock();
  soundControls($('pSnd'));
  $('clickPlay').classList.remove('hidden');
}
function hidePause() { $('clickPlay').classList.add('hidden'); if (mode === 'pause') mode = 'play'; sim.paused = pausedBefore; }
$('bResume').onclick = () => { hidePause(); lock(); };
$('bMenu').onclick = () => { hidePause(); endMission(); showMenu(); };
$('pWhy').onclick = () => { hidePause(); showApunte(); };
$('pCalc').onclick = () => { hidePause(); calc.open(null); unlock(); };
$('pEnc').onclick = () => { hidePause(); showEncyclopedia(() => { $('cardL').classList.add('hidden'); mode = 'play'; showPause(); }); };
$('bKeys').onclick = () => showKeys(() => { $('cardL').classList.add('hidden'); mode = 'play'; showPause(); });

let dragging = false, lastX = 0, lastY = 0, moved = false, skipMoves = 0;
canvas.addEventListener('mousedown', e => {
  initAudio();
  if (mode === 'panel') { if (e.button === 0 && aim) interact(); return; }
  if (mode !== 'play') return;
  if (!locked) { lock(); return; }
  if (dragLook) { dragging = true; lastX = e.clientX; lastY = e.clientY; moved = false; if (e.button === 0) setTimeout(() => { if (!moved) interact(); }, 0); return; }
  if (e.button === 0) interact();
});
addEventListener('mouseup', () => dragging = false);
addEventListener('mousemove', e => {
  const cr = canvas.getBoundingClientRect(); // relativo al lienzo, no a la ventana
  mouseNDC.x = ((e.clientX - cr.left) / cr.width) * 2 - 1; mouseNDC.y = -((e.clientY - cr.top) / cr.height) * 2 + 1;
  if (mode !== 'play') return;
  let dx = 0, dy = 0;
  if (document.pointerLockElement === canvas) {
    dx = e.movementX; dy = e.movementY;
    // Chrome manda a veces saltos enormes justo al bloquear el ratón: se ignoran
    if (skipMoves > 0) { skipMoves--; if (Math.abs(dx) + Math.abs(dy) > 40) return; }
    if (Math.abs(dx) > 250 || Math.abs(dy) > 250) return;
  }
  else if (dragLook && dragging) { dx = e.clientX - lastX; dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; if (Math.abs(dx) + Math.abs(dy) > 2) moved = true; }
  else return;
  player.yaw -= dx * 0.0022; player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy * 0.0022));
});

let typed = '';
addEventListener('keydown', e => {
  initAudio();
  if (e.key && e.key.length === 1) {
    typed = (typed + e.key.toLowerCase()).slice(-24);
    for (let n = 6; n <= 16; n++) if (typed.length >= n && cyrb53(typed.slice(-n), 40417) === TEACH_HASH) { typed = ''; toggleTeacher(); break; }
  }
  if (e.target && e.target.tagName === 'INPUT') return;
  keys[e.code] = true;
  if (e.code === 'Tab' && mode !== 'menu') e.preventDefault();
  if (mode === 'phone') { if (['KeyT', 'Tab', 'Escape'].includes(e.code)) closePhone(); else if (e.code === 'KeyN') $('phEnc').click(); else if (e.code === 'KeyH') showApunte(); else if (e.code === 'KeyG') showGuide(); return; }
  if (mode === 'card' && e.code === 'Escape' && cur && !$('cardL').classList.contains('hidden') && $('card').querySelector('#cOk')) { closeApunte(); return; }
  if (mode === 'bench') { if (e.code === 'Escape') bench.close(); else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !$('bDone').classList.contains('hidden')) $('bCont').click(); else if (e.code === 'KeyT' || e.code === 'Tab') openPhone(); return; }
  if (mode === 'panel') {
    if (['Escape', 'KeyE', 'KeyQ', 'Backspace'].includes(e.code)) { exitPanel(); e.preventDefault(); return; }
    if (e.code === 'KeyT' || e.code === 'Tab') openPhone();
    if (e.code === 'KeyP') showPause();
    if (e.code === 'KeyH') showApunte();
    if (e.code === 'KeyG') { closePhone(); showGuide(); }
    return;
  }
  if (mode === 'pause') { if (['Escape', 'KeyP'].includes(e.code) && performance.now() - pauseAt > 400) { hidePause(); lock(); } return; }
  if (mode === 'play') {
    if (e.code === 'KeyE' || e.code === 'Enter') interact();
    else if (e.code === 'KeyQ') { if (aim && aim.data.type === 'appl') readLabel(aim.data.id); else toast('Apunta a un aparato para leer su etiqueta.'); }
    else if (e.code === 'KeyT' || e.code === 'Tab') openPhone();
    else if (e.code === 'KeyF') { flashOn = !flashOn; autoFlash = false; sfx('switch'); }
    else if (e.code === 'KeyV') { labelsOn = !labelsOn; sfx('blip'); toast(labelsOn ? '👁 Visión eléctrica: ves el circuito de cada aparato' : 'Visión eléctrica desactivada'); }
    else if (e.code === 'KeyH') showApunte();
    else if (e.code === 'KeyG') showGuide();
    else if (e.code === 'KeyC') { calc.open(null); unlock(); }
    else if (e.code === 'KeyP' || e.code === 'Escape') showPause();
    else if (e.code === 'KeyM') toggleMusic();
    else if (e.code === 'KeyN') showEncyclopedia(null);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function toggleMusic() { initAudio(); setMusic(!getMusic()); syncSoundButtons(); toast(getMusic() ? '🎵 Música activada' : '🎵 Música desactivada'); }
$('bMus').onclick = toggleMusic;
$('bSnd').onclick = () => { initAudio(); setSfx(!getSfx()); syncSoundButtons(); };
syncSoundButtons();
$('bWhy').onclick = () => showApunte();
$('bNb').onclick = () => { if (mode === 'play') showEncyclopedia(null); };
$('bGuide').onclick = () => { if (mode === 'play') showGuide(); };
$('oGuide').onclick = () => { if (mode === 'play') showGuide(); };
$('bCalc').onclick = () => { calc.open(null); unlock(); };
$('bVis').onclick = () => { labelsOn = !labelsOn; };
$('bLamp').onclick = () => { flashOn = !flashOn; autoFlash = false; };
$('bPause').onclick = showPause;

let nbOpen = null; // el cuaderno abierto (para mandarle resultados de la calculadora)
const calc = new Calc({
  onUse: (val, target) => {
    const t = target && document.body.contains(target) ? target : nbOpen && nbOpen.blankNow ? nbOpen.blankNow() : null;
    if (t) { t.value = fmtN(val, 4).replace(/\./g, ''); t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); sfx('blip'); }
    else toast('Resultado: ' + fmtN(val, 4));
  },
  onToggle: () => { if (nbOpen) dispatchEvent(new Event('resize')); }, // el cuaderno se recoloca para dejarle sitio
});

// ============ modo profesor ============
function toggleTeacher() {
  teacher = !teacher;
  $('teachBadge').classList.toggle('hidden', !teacher);
  sfx(teacher ? 'alarm' : 'blip');
  toast(teacher ? '🎓 Modo profesor activado' : 'Modo profesor desactivado');
  if (mode === 'menu') showMenu();
  if (mode === 'phone') renderComposer();
}
$('tSkip').onclick = () => { if (cur && mode !== 'menu') completeMission(true); };
$('tObj').onclick = () => {
  const s = stepNow(); if (!s) return;
  if (s.t === 'ask') skipAsk();
  else { s._forced = true; if (s.t === 'multi') s.items.forEach(i => i._done = true); if (s.t === 'bench') s.tasks.forEach(t => t.done = true); if (mode === 'bench') bench.close(); advance(); }
};
function teacherPanel() {
  const c = cfg();
  mode = 'card';
  openCard(`<div class="qn">Modo profesor</div><h2>⚙ Configuración y soluciones</h2>
   <p>Precios de ejemplo (se aplican al empezar una misión):</p>
   <div class="row"><label>€/kWh <input type="text" id="cfP" value="${fmt(c.price, 3)}"></label><label>€ por kW y día <input type="text" id="cfK" value="${fmt(c.pricePower, 3)}"></label><label>Potencia contratada por defecto (kW) <input type="text" id="cfC" value="${fmt(c.contracted, 2)}"></label><label>Horas de sol al día (placas) <input type="text" id="cfS" value="${fmt(c.sun ?? 3.5, 1)}"></label></div>
   <h3>Soluciones para ${esc(save.name)} (semilla ${save.seed})</h3>${solutionsHTML()}
   <div class="row"><button id="cfSave">Guardar</button><button class="sec" id="cfX">Cerrar</button></div>`, el => {
    el.querySelector('#cfSave').onclick = () => {
      const p = parseNum(el.querySelector('#cfP').value), k = parseNum(el.querySelector('#cfK').value), ct = parseNum(el.querySelector('#cfC').value), sn = parseNum(el.querySelector('#cfS').value);
      if (isFinite(sn) && sn > 0 && sn < 12) save.cfg.sun = sn;
      if (isFinite(p) && p > 0) save.cfg.price = p; if (isFinite(k) && k >= 0) save.cfg.pricePower = k; if (isFinite(ct) && ct > 0) save.cfg.contracted = ct;
      persist(); toast('Configuración guardada'); showMenu();
    };
    el.querySelector('#cfX').onclick = showMenu;
  });
}
export function solutionsFor(seed, price) {
  return BUILT.map(id => {
    const M = MISSIONS[id];
    const v = M.gen(mulberry32((seed ^ (id * 7919 + 13)) >>> 0)); v._price = price; v._pp = cfg().pricePower; v._sun = cfg().sun ?? 3.5;
    const asks = stepsFor(id, v).filter(s => s.t === 'ask').map(s => ({ q: s.q, kind: s.kind, a: s.kind === 'choice' ? s.options[s.correct] : s.kind === 'order' ? s.show : typeof s.answer === 'function' ? 'Según las lecturas del juego' : (s.show || fmtN(s.answer, 3) + ' ' + (s.unit || '')), answer: typeof s.answer === 'function' ? null : s.answer, correct: s.correct }));
    return { id, title: M.title, asks };
  });
}
function solutionsHTML() {
  return '<table class="ctab"><tr><th>Misión</th><th>Pregunta</th><th>Solución</th></tr>' + solutionsFor(save.seed, cfg().price).map(m =>
    m.asks.map((q, i) => `<tr><td>${i === 0 ? esc(missionCode(m.id)) + ' · ' + esc(m.title) : ''}</td><td>${esc(q.q)}</td><td><b>${esc(q.a)}</b></td></tr>`).join('')).join('') + '</table>';
}

// ============ menú ============
function showMenu() {
  endMission();
  mode = 'menu'; unlock(); hideLayers(); $('hud').classList.add('hidden'); $('phone').classList.add('hidden'); calc.close(); $('notif').classList.add('hidden');
  sim.reset({ contracted: 5.75, startMin: 17 * 60 });
  for (const id of ['router', 'tele', 'pc', 'monitor', 'nevera']) { sim.appl[id].present = true; sim.appl[id].on = true; }
  for (const r of ['salon', 'cocina', 'pasillo', 'dormitorio', 'bano', 'lavadero']) sim.appl['luz_' + r].on = true;
  for (const id of ['estufa', 'horno', 'vitro', 'lavadora', 'termo', 'microondas', 'hervidor', 'secador', 'cargador']) sim.appl[id].present = true;
  world.setRegistroVisible(false); world.clearBoxes(); updatePizarra(); world.setStorm(false); world.setGold(!!(save && save.gold));
  const m = $('menu'); m.classList.remove('hidden');
  if (!save) {
    m.innerHTML = `<div class="logo">OHM SWEET<br>OHM</div><div class="sub">${esc(GAME.sub)}</div>
    <div class="card" style="width:min(520px,100%);margin-top:16px"><h2>👷 ¿Quién eres?</h2><p>Escribe tu nombre y apellidos. Este ordenador te recordará.</p>
    <div class="row"><input type="text" id="nm" style="width:100%" autocomplete="off" aria-label="Nombre y apellidos" placeholder="Nombre y apellidos"></div>
    <div class="row"><button id="nmGo">Empezar →</button><button class="sec" id="nmLoad">📂 Abrir archivo de progreso</button></div></div>`;
    const go = () => { const n = m.querySelector('#nm').value.trim(); if (n.length < 3) { toast('Escribe tu nombre y apellidos'); return; } save = newSave(n); persist(); showKeys(showMenu); };
    m.querySelector('#nmGo').onclick = go; m.querySelector('#nm').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    m.querySelector('#nmLoad').onclick = () => $('fileIn').click();
    setTimeout(() => { const n = m.querySelector('#nm'); if (n) n.focus(); }, 50);
    return;
  }
  const total = BUILT.reduce((s, i) => s + (save.missions[i] && !save.missions[i].skipped ? save.missions[i].stars : 0), 0);
  const lvHTML = CHAPTERS.map(C => {
    const built = C.missions.filter(id => MISSIONS[id]);
    const lockLvl = !built.some(id => unlocked(id));
    const lst = built.reduce((a, id) => a + (save.missions[id] && !save.missions[id].skipped ? save.missions[id].stars : 0), 0);
    const doneAll = built.length === C.missions.length && built.every(id => save.missions[id] && save.missions[id].done);
    return `<div class="lvl ${lockLvl ? 'lock' : ''} ${doneAll ? 'done' : ''}"><div class="chk">${esc(C.label)} · <i>${esc(C.hero)}</i></div><h3>${esc(C.name)}${built.length ? ` <small>⭐ ${lst}/${built.length * 3}</small>` : C.missions.some(i => CLASS_LOCKED.has(i)) ? ' <small>· 🔒 en clase</small>' : ' <small>· próximamente</small>'}</h3>${built.length ? `<div class="prog"><div style="width:${lst / (built.length * 3) * 100}%"></div></div>` : ''}` +
      C.missions.map(id => {
        const M = MISSIONS[id], P = PLAN[id];
        if (!M) { const T = TITLES[id] || P; return `<button class="mis soon" disabled><span class="mav">${avatar(PEOPLE[T.who].av)}</span><span class="tt">«${esc(T.title)}»<br><small>${CLASS_LOCKED.has(id) ? 'Se juega en clase, con la versión completa' : 'Próximamente'}</small></span><span class="st">🔒</span></button>`; }
        const r = save.missions[id], ul = unlocked(id);
        const st = r ? (r.skipped ? '⏭' : '⭐'.repeat(r.stars) + '☆'.repeat(3 - r.stars)) : ul ? '▶' : '🔒';
        return `<button class="mis" data-m="${id}" ${ul ? '' : 'disabled'}><span class="mav">${avatar(PEOPLE[M.who].av)}</span><span class="tt"><b class="mc">${missionCode(id)}</b> «${esc(M.title)}»<br><small>${esc(M.concept)}</small></span><span class="st">${st}</span></button>`;
      }).join('') + '</div>';
  }).join('');
  const nSeen = save.seen.filter(c => CONCEPTS[c]).length, nAll = Object.keys(CONCEPTS).length;
  m.innerHTML = `<div class="logo">OHM SWEET<br>OHM</div><div class="sub">${esc(GAME.sub)}</div>
   <div class="who">👷 ${esc(save.name)} · ⭐ ${total} / ${BUILT.length * 3}</div>
   ${CLASS_CHAPTERS ? `<div class="classBanner">🏫 Versión de clase: ${esc(CHAPTERS[0].label)} y capítulos 1 a ${CLASS_CHAPTERS - 1}. El resto se juega en clase, con tu profe.</div>` : ''}
   <div class="levels">${lvHTML}</div>
   <div class="mbar"><button class="dark" id="mEnc">📓 Cuaderno <small>${nSeen}/${nAll}</small></button><button class="dark" id="mAch">🏅 Logros <small>${ACH.filter(a => achAvail(a) && save.ach.includes(a.id)).length}/${ACH.filter(achAvail).length}</small></button><button class="dark" id="mKeys">⌨ Controles</button><button class="dark" id="mSnd">🔊 Sonido</button><button class="dark" id="mSave">💾 Guardar progreso</button><button class="dark" id="mLoad">📂 Abrir archivo de progreso</button><button class="dark" id="mPdf">🖨 Exportar PDF</button>${teacher ? '<button class="dark" id="mTeach">⚙ Profesor</button>' : ''}<button class="dark" id="mReset">🗑 Empezar de cero</button></div><div class="foot">${esc(GAME.name)} · Precios de ejemplo</div>`;
  m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { initAudio(); playMission(+b.dataset.m); });
  m.querySelector('#mKeys').onclick = () => showKeys(showMenu);
  m.querySelector('#mEnc').onclick = () => showEncyclopedia(showMenu);
  m.querySelector('#mAch').onclick = () => showAchievements(showMenu);
  m.querySelector('#mSnd').onclick = () => openCard(`<h2>🔊 Sonido</h2><p>Música tranquila y efectos del juego. También puedes cambiarlo durante la partida con Esc.</p><div class="snd" id="mSndBox"></div><div class="row"><button id="sOk">Volver</button></div>`, c => { soundControls(c.querySelector('#mSndBox')); c.querySelector('#sOk').onclick = showMenu; });
  m.querySelector('#mSave').onclick = downloadSave;
  m.querySelector('#mLoad').onclick = () => $('fileIn').click();
  m.querySelector('#mPdf').onclick = exportPDF;
  m.querySelector('#mReset').onclick = () => {
    openCard(`<h2>🗑 ¿Empezar de cero?</h2><p>Se borrará el progreso de <b>${esc(save.name)}</b> en este ordenador. Si quieres conservarlo, guarda antes tu progreso en un archivo.</p><div class="row"><button id="rY" style="background:#ff6b6b">Sí, borrar todo</button><button class="sec" id="rN">Cancelar</button></div>`, c => {
      c.querySelector('#rY').onclick = () => { localStorage.removeItem(KEY); save = null; showMenu(); };
      c.querySelector('#rN').onclick = showMenu;
    });
  };
  if (teacher) m.querySelector('#mTeach').onclick = teacherPanel;
}
// ============ cuaderno del electricista ============
// onClose: qué hacer al cerrarlo (volver al menú, a la pausa, al móvil o al juego)
function showEncyclopedia(onClose) {
  if (mode === 'play') unlock();
  if (mode !== 'menu') mode = 'card';
  $('cardL').classList.remove('hidden');
  const order = notebookOrder(CHAPTERS, PLAN), seen = new Set(save.seen), fresh = new Set(save.nbNew || []);
  const firstNew = order.findIndex(it => fresh.has(it.c)), sNow = stepNow(), pend = sNow && sNow.t === 'nb' && !stepDone(sNow) ? order.findIndex(it => it.c === sNow.c) : -1;
  const ejDone = new Set(save.nbDone || []), ejAssigned = new Set(save.nbAssigned || []);
  const nbo = { card: $('card'), order, CONCEPTS, seen, fresh, name: save.name, page: pend >= 0 ? pend + 2 : firstNew >= 0 ? firstNew + 2 : 0,
    onCalc: (t, keep) => { if (calc.isOpen && !keep) calc.close(); else calc.open(t, keep); }, onBlank: el => { calc.target = el; },
    ej: { done: ejDone, assigned: ejAssigned, onCheck: (c, ok) => {
      if (ok) { save.nbDone = [...ejDone]; persist(); sfx('ok'); toast('📓 ¡Ejercicio completado! Cierra el cuaderno (Esc) para seguir.', 'good'); afterAction(); }
      else { sfx('bad'); const st = stepNow(); if (st && st.t === 'nb' && st.c === c && cur) cur.rec.errors++; }
    } },
    codeOf: m => missionCode(m), titleOf: m => (MISSIONS[m] ? MISSIONS[m].title : TITLES[m] ? TITLES[m].title : PLAN[m].title),
    onFlip: () => sfx('blip'),
    onClose: () => { nbOpen = null; calc.close(); calc.target = null; if (save.nbNew && save.nbNew.length) { save.nbNew = []; persist(); } if (onClose) onClose(); else { $('cardL').classList.add('hidden'); if (mode === 'card') { mode = 'play'; lock(); } } } };
  openNotebook(nbo); nbOpen = nbo;
  // con un ejercicio pendiente, la calculadora se abre al lado (sin quitar el foco del hueco)
  if (pend >= 0 && nbo.blankNow) setTimeout(() => { if (nbOpen === nbo) calc.open(nbo.blankNow(), true); }, 60);
}
function showKeys(back) {
  mode = mode === 'menu' ? 'menu' : 'card';
  openCard(`<h2>⌨ Controles</h2><div class="keys">
   <kbd>W A S D</kbd><span>Moverte (o ↑ ↓ para andar y ← → para girar)</span>
   <kbd>Ratón</kbd><span>Mirar. Haz clic en la pantalla para controlar la cámara</span>
   <kbd>E</kbd><span>Usar lo que apuntas con la mira: encender, apagar, palancas, cajas, contador, banco de trabajo… (también con clic)</span>
   <kbd>Q</kbd><span>Leer la etiqueta de un aparato (sus vatios se apuntan en la pizarra)</span>
   <kbd>T</kbd><span>Abrir y cerrar el móvil: ahí te escriben los vecinos y ahí contestas</span>
   <kbd>H</kbd><span>Apunte de la misión (la mini-explicación)</span>
   <kbd>G</kbd><span>Guía: qué hacer ahora y adónde ir, paso a paso y con un plano del piso (sin soluciones)</span>
   <kbd>N</kbd><span>Tu cuaderno del electricista: todo lo que has aprendido, con dibujos y ejemplos</span>
   <kbd>C</kbd><span>Calculadora CATIO (acepta paréntesis: 5)×5 = 25)</span>
   <kbd>F</kbd><span>Linterna (se enciende sola si se va la luz)</span>
   <kbd>V</kbd><span>Visión eléctrica: ves el circuito de cada aparato</span>
   <kbd>R</kbd><span>Mantén pulsada para que el tiempo vaya 5 veces más rápido</span>
   <kbd>Mayús</kbd><span>Correr · <b>P</b> pausa el tiempo · <b>Esc</b> suelta el ratón</span>
  </div><p class="small">1 segundo real = 1 minuto en la casa.</p><div class="row"><button id="kOk">¡Entendido!</button></div>`, c => c.querySelector('#kOk').onclick = back);
}
function downloadSave() {
  const blob = new Blob([exportCode() + '\n'], { type: 'text/plain' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'progreso_' + GAME.file + '_' + save.name.replace(/[^\wáéíóúñü]+/gi, '_') + '.txt'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('💾 Progreso guardado en un archivo .txt');
}
$('fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  const s = importCode(await f.text()); e.target.value = '';
  const ok = s && migrate(s);
  if (!ok) { sfx('bad'); toast('✖ Ese archivo no es válido o ha sido modificado.', 'bad'); return; }
  save = ok;
  persist(); sfx('ok'); toast('📂 Progreso de ' + save.name + ' cargado'); showMenu();
});

// ============ PDF ============
function exportPDF() {
  const total = BUILT.reduce((s, i) => s + (save.missions[i] && !save.missions[i].skipped ? save.missions[i].stars : 0), 0);
  const allDone = BUILT.every(i => save.missions[i] && save.missions[i].done);
  const date = new Date().toLocaleDateString('es-ES');
  const ex = save.missions[90], grade = ex && ex.done && !ex.skipped ? gradeOf(ex.errors || 0) : null;
  const code = cyrb53(save.name + '|' + save.seed + '|' + total + '|' + date + '|' + (grade || '') + '|' + (save.gold ? 'oro' : '') + '|' + SALT).slice(-8).toUpperCase();
  let h = `<h1>${esc(GAME.name)}</h1><p><b>Alumno/a:</b> ${esc(save.name)} · <b>Fecha:</b> ${date} · <b>Estrellas:</b> ${total}/${BUILT.length * 3} · <b>Código:</b> ${code}</p>`;
  for (const id of BUILT) {
    const M = MISSIONS[id], r = save.missions[id];
    h += `<div class="pm"><h3>${missionLabel(id)} · «${esc(M.title)}» ${r ? (r.skipped ? '(saltado · modo profesor)' : '⭐'.repeat(r.stars)) : '— sin hacer'}</h3>`;
    if (r) {
      const qs = r.qs || [];
      h += qs.length ? `<table><tr><th>Pregunta</th><th>Respuesta correcta dada</th><th>Intentos</th></tr>` + qs.map(q => `<tr><td>${esc(q.q)}</td><td>${esc(q.a)}</td><td>${q.n}</td></tr>`).join('') + '</table>' : '';
      h += `<p style="margin:6px 0 0;font-size:13px">Pistas usadas: ${r.hints || 0} · Fallos: ${r.errors || 0}${r.skipped ? ' · (saltado · modo profesor)' : ''}</p>`;
    }
    h += '</div>';
  }
  h += `<div class="dip">${save.gold ? GOLD_SVG : '<div style="font-size:60px">⚡</div>'}<h1>Electricista de confianza del bloque</h1><p style="font-size:18px">${esc(GAME.name)}</p><p style="font-size:20px">Se certifica que</p><div class="nm">${esc(save.name)}</div>
    <p style="font-size:20px">${allDone ? 'ha completado las ' + BUILT.length + ' misiones, del prólogo a la noche de la tormenta,' : 'ha completado ' + BUILT.filter(i => save.missions[i] && save.missions[i].done).length + ' de ' + BUILT.length + ' misiones'} de «${esc(GAME.name)}».</p>
    ${grade ? `<p style="font-size:24px">Examen práctico de Lola: <b>${grade}</b></p>` : '<p style="font-size:18px">Examen práctico: sin hacer</p>'}
    <p style="font-size:22px">⭐ ${total} de ${BUILT.length * 3} estrellas · ${date}</p>${save.gold ? '<p style="font-size:18px">🏆 Ganador/a del multímetro dorado</p>' : ''}<p style="margin-top:30px;font-family:monospace">Código de verificación: ${code}</p></div>`;
  $('print').innerHTML = h;
  setTimeout(() => window.print(), 100);
}

// ============ bucle ============
const clock = new THREE.Clock();
function collide(nx, nz) {
  const r = 0.28;
  for (const c of world.colliders) {
    if (c.ref && !sim.appl[c.ref].present) continue;
    if (nx > c.x0 - r && nx < c.x1 + r && nz > c.z0 - r && nz < c.z1 + r) return true;
  }
  return false;
}
let hudT = 0, lastRoom = '';
// Calidad automática: en ordenadores lentos (los del aula), si el juego va a menos de ~28 imágenes por segundo
// durante un rato, se baja la resolución interna; si luego va sobrado, se sube poco a poco.
const PR_MAX = Math.min(window.devicePixelRatio || 1, 1.5);
let prNow = PR_MAX, slowT = 0, fastT = 0;
function adaptQuality(raw) {
  if (window.__test || document.hidden || (mode !== 'play' && mode !== 'panel') || raw > 0.5) return;
  if (raw > 1 / 28) { slowT += raw; fastT = 0; } else { slowT = Math.max(0, slowT - raw * 0.5); if (raw < 1 / 55) fastT += raw; }
  if (slowT > 2.5 && prNow > 0.6) { prNow = Math.max(0.6, prNow - 0.25); slowT = 0; renderer.setPixelRatio(prNow); resize(); }
  else if (fastT > 10 && prNow < PR_MAX) { prNow = Math.min(PR_MAX, prNow + 0.25); fastT = 0; renderer.setPixelRatio(prNow); resize(); }
}
function loop() {
  requestAnimationFrame(loop);
  const raw = clock.getDelta(), dt = Math.min(0.05, raw);
  adaptQuality(raw);
  if (mode !== 'menu') {
    if (mode === 'play' && (locked || window.__test) && !sim.paused) {
      const sp = (keys.ShiftLeft || keys.ShiftRight ? 5 : 3) * dt;
      let mx = 0, mz = 0;
      if (keys.KeyW || keys.ArrowUp) mz += 1; if (keys.KeyS || keys.ArrowDown) mz -= 1;
      if (keys.KeyA) mx -= 1; if (keys.KeyD) mx += 1;
      if (keys.ArrowLeft) player.yaw += 2.2 * dt; if (keys.ArrowRight) player.yaw -= 2.2 * dt;
      if (mx || mz) {
        const l = Math.hypot(mx, mz); mx /= l; mz /= l;
        const sx = -Math.sin(player.yaw), sz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
        const dx = (sx * mz + rx * mx) * sp, dz = (sz * mz + rz * mx) * sp;
        if (!collide(player.x + dx, player.z)) player.x += dx;
        if (!collide(player.x, player.z + dz)) player.z += dz;
        player.bob += dt * 9; player.stepAcc += Math.hypot(dx, dz);
        if (player.stepAcc > 0.55) { player.stepAcc = 0; const rr = roomAt(player.x, player.z); sfx(['cocina', 'bano', 'lavadero', 'terraza'].includes(rr) ? 'stepTile' : 'step'); }
      }
    }
    const running = mode === 'play' || mode === 'panel';
    const ff = keys.KeyR && running ? 5 : 1;
    $('ff').classList.toggle('hidden', ff === 1);
    if (!sim.paused && running && cur) {
      sim.step(dt * ff);
      if (cur.M.tick) cur.M.tick(cur.v, cur.ctx, dt * ff);
      tickSteps();
    }
    const running2 = mode === 'play' && (keys.ShiftLeft || keys.ShiftRight) && (keys.KeyW || keys.ArrowUp);
    const fovT = running2 ? 78 : 72; if (Math.abs(cam.fov - fovT) > 0.05) { cam.fov += (fovT - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix(); }
    cam.rotation.order = 'YXZ';
    cam.position.set(player.x, 1.62 + Math.sin(player.bob) * 0.025, player.z);
    cam.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
    if (panelView) {
      panelView.k = Math.min(1, panelView.k + dt * 3.5);
      const e = panelView.k * panelView.k * (3 - 2 * panelView.k);
      const q0 = cam.quaternion.clone(), p0 = cam.position.clone();
      cam.position.copy(world.panelCam.pos); cam.lookAt(world.panelCam.target); const q1 = cam.quaternion.clone();
      cam.position.lerpVectors(p0, world.panelCam.pos, e); cam.quaternion.slerpQuaternions(q0, q1, e);
    }
    if (shake > 0) { cam.position.x += (Math.random() - 0.5) * shake * 0.3; cam.position.y += (Math.random() - 0.5) * shake * 0.3; cam.rotation.z += (Math.random() - 0.5) * shake * 0.1; shake = Math.max(0, shake - dt * 0.8); }
    cam.updateMatrixWorld(); // el rayo sale de la cámara de ESTE fotograma, no del anterior
    aim = mode === 'play' ? world.pick(raycaster) : mode === 'panel' && panelView.k >= 1 ? world.pick(raycaster, 3, mouseNDC) : null;
    if (aim && aim.data.type === 'panel' && mode === 'panel') aim = null;
    world.hover = aim ? aim.obj : null;
    if (mode === 'panel') canvas.style.cursor = aim ? 'pointer' : 'default';
    const pr = $('prompt');
    if (aim) {
      const d = describe(aim.data);
      pr.innerHTML = `<span class="k">${mode === 'panel' ? 'Clic' : 'E'}</span>${esc(d.act)}<span class="s">${esc(d.sub)}</span>`; pr.classList.remove('hidden'); $('cross').classList.add('hot');
    } else { pr.classList.add('hidden'); $('cross').classList.remove('hot'); }
    const room = roomAt(player.x, player.z) || 'pasillo';
    const dark = room !== 'terraza' && !sim.working('luz_' + room) && world.daylight < 0.4; // de día, sin luz se ve igual
    world.flash.intensity = (flashOn || (autoFlash && dark)) && !panelView ? 9 : 0;
    if (room !== lastRoom) { lastRoom = room; $('room').textContent = '📍 ' + ROOMS[room].name; }
    hudT += dt; if (hudT > 0.1) { hudT = 0; updateHUD(); }
  } else {
    // cámara del menú: vuelta muy lenta por el pasillo
    const t = performance.now() / 1000;
    sim.step(dt * 0.2);
    cam.position.set(7.5, 1.6, 6 + Math.sin(t * 0.03) * 2.5);
    cam.rotation.order = 'YXZ'; cam.rotation.set(-0.05, t * 0.035, 0, 'YXZ');
    world.flash.intensity = 0;
  }
  world.update(sim, dt, { labels: labelsOn && mode === 'play' });
  if (!window.__norender) renderer.render(world.scene, cam);
}
function updateHUD() {
  const P = sim.P / 1000, C = sim.cont.contracted;
  $('hP').textContent = `${fmt(P, 2)} kW / ${fmt(C, 2)} kW`;
  const pb = $('pbar').firstElementChild; const r = P / C;
  pb.style.width = Math.min(100, r * 100) + '%'; pb.style.background = r < 0.8 ? 'var(--ok)' : r <= 1 ? 'var(--warn)' : 'var(--bad)';
  $('hE').textContent = fmt(sim.kWh, 3) + ' kWh';
  $('hT').textContent = sim.clock() + (sim.paused ? ' ⏸' : '');
  $('hC').textContent = fmt(sim.cost, 2) + ' €';
  const row = (id, I, In, on) => {
    const rr = I / In, col = rr < 0.8 ? 'var(--ok)' : rr <= 1 ? 'var(--warn)' : 'var(--bad)';
    const ic = !on ? '▼' : rr > 1 ? '🔥' : rr >= 0.8 ? '⚠' : '✓';
    return `<div class="crow ${on ? '' : 'off'}"><span class="nm" ${CIRCUITS[id] ? `style="color:${CIRCUITS[id].color}"` : ''}>${id}</span><span aria-hidden="true">${ic}</span><div class="cbar"><div style="width:${Math.min(100, rr / 1.25 * 100)}%;background:${col}"></div></div><span class="num">${on ? fmt(I, 1) : 'OFF'} / ${In} A</span></div>`;
  };
  $('cRows').innerHTML = row('IGA', sim.iga.I, sim.iga.In, sim.iga.on) + CIRCUIT_IDS.map(id => row(id, sim.circ[id].I, sim.circ[id].In, sim.circ[id].on)).join('');
  $('idrow').innerHTML = `ID 30 mA ${sim.id.on ? '✓' : '▼ OFF'} · va ${fmt(sim.id.va, 2)} A · vuelve ${fmt(sim.id.vuelve, 2)} A · fuga <b>${fmt(sim.id.leak, 1)} mA</b>`;
  const heating = CIRCUIT_IDS.filter(id => sim.circ[id].heat > 0.01 && sim.circ[id].on);
  $('heatInfo').textContent = heating.map(id => `🌡 ${id} calentándose: ${Math.round(sim.circ[id].heat * 100)} %`).join(' · ') + (sim.cont.overMin > 0 && !sim.cont.cut ? ` ⚠ Contador: te pasas (${fmt(sim.cont.overMin, 1)} de 5 min)` : '') + (sim.cont.cut ? ' 🔌 CONTADOR CORTADO' : '');
  $('cWarn').textContent = sim.supplyOK() ? '' : '⚠ SIN LUZ';
  const th = $('thermo'); th.classList.toggle('hidden', !world.registro.visible);
  if (world.registro.visible) {
    const T = sim.circ.C2.temp; $('thB').style.width = Math.min(100, T / 130 * 100) + '%';
    $('thB').style.background = T > 70 ? 'var(--bad)' : T > 55 ? 'var(--warn)' : 'var(--ok)';
    $('thT').textContent = Math.round(T) + ' °C ' + (T > 70 ? '🔥 por encima de 70 °C: el aislante se estropea' : '✓ por debajo de 70 °C');
  }
  if (cur) renderLibreta();
}

// ============ API de pruebas (Playwright) ============
window.__game = {
  sim, world, player, bench, renderer, get cur() { return cur; }, get aim() { return aim; }, get mode() { return mode; }, get save() { return save; }, get phone() { return phone; },
  autoplay: (id, o) => autoplay(window.__game, id, o), playMission, showScene, stepsFor, BUILT, migrate,
  MISSIONS, solutionsFor, exportCode, importCode, startMission, completeMission, toggleTeacher, exportPDF, showMenu,
  interactWith(data) { aim = { data }; interact(); }, needsCard: () => needsCard(), showApunte, closeApunte, readLabel, readMeter, readContador, openBench, openPhone, closePhone, enterPanel, exitPanel,
  answer(v) { submitAsk(v); }, describe: d => describe(d), showGuide: () => showGuide(), spotCollides: k => collide(SPOTS[k].x, SPOTS[k].z), nbComplete(c) { save.nbDone = [...new Set([...(save.nbDone || []), c])]; persist(); afterAction(); }, advance: () => advance(), expected() { const s = cur && cur.pendingAsk; if (!s) return null; return { kind: s.kind, answer: s.kind === 'num' ? askAnswer(s) : s.kind === 'choice' ? s.correct : s.answer, needs: s.needs || [] }; },
  step(min, chunk = 0.5) { for (let t = 0; t < min; t += chunk) { sim.step(chunk); if (cur && cur.M.tick) cur.M.tick(cur.v, cur.ctx, chunk); if (cur) tickSteps(); } },
  setMouse(x, y) { mouseNDC.x = x; mouseNDC.y = y; }, view(x, z, yaw, pitch = 0) { Object.assign(player, { x, z, yaw, pitch }); }, setLabels(v) { labelsOn = v; },
  setSave(s) { save = s; persist(); showMenu(); }, collide,
  pickInfo() {
    raycaster.setFromCamera({ x: 0, y: 0 }, cam); raycaster.far = 2.8;
    const h = raycaster.intersectObjects(world.interactables, false)[0];
    const o = raycaster.intersectObjects(world.occluders, false)[0];
    const desc = x => x ? { d: +x.distance.toFixed(2), type: x.object.userData.interact ? [x.object.userData.interact.type, x.object.userData.interact.id || (x.object.userData.interact.socket && x.object.userData.interact.socket.idx)].join(':') : x.object.geometry.type + (x.object.name ? ':' + x.object.name : ''), pos: x.point.toArray().map(v => +v.toFixed(2)) } : null;
    return { cam: cam.position.toArray().map(v => +v.toFixed(2)), hit: desc(h), occ: desc(o) };
  },
};

world.onThunder = () => sfx('thunder');
if (save && save.gold) world.setGold(true);
showMenu();
loop();
