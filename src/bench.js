// Banco de trabajo 2D: polímetro con puntas arrastrables y circuitos de continua
import { meterRead, fmtOhm } from './circuit.js';
import { esc } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
const MODES = [['OFF', 'OFF', -105], ['VDC', 'V⎓', -63], ['VAC', 'V~', -21], ['OHM', 'Ω', 21], ['CONT', '🔊', 63], ['ADC', 'A⎓', 105]];
const DIAL = { x: 1020, y: 300, r: 78 };
const JACK = { COM: [945, 452], V: [1020, 452], A: [1095, 452] };
const HOME = { red: [1060, 615], black: [905, 615] };

// ---------- dibujo de componentes ----------
// Punto de medida: borne de latón donde se apoyan las puntas (sin signos, para no confundirlo con el + de una pila).
// La polaridad, si la hay, va en una placa de color al lado: roja (+) o negra (−).
const badge = (x, y, lab) => lab === '+' ? `<circle cx="${x}" cy="${y}" r="12" fill="#c92a2a" stroke="#111" stroke-width="2"/><text x="${x}" y="${y + 7}" class="bdg">+</text>`
  : lab === '−' ? `<circle cx="${x}" cy="${y}" r="12" fill="#212529" stroke="#111" stroke-width="2"/><text x="${x}" y="${y + 7}" class="bdg">−</text>`
  : `<text x="${x}" y="${y + 6}" class="tl">${lab}</text>`;
const term = (id, x, y, lab, dx = 0, dy = -28) => `<g class="term" data-t="${id}"><circle class="tp" cx="${x}" cy="${y}" r="14" fill="#e9c46a" stroke="#7a5c12" stroke-width="3"/><circle cx="${x}" cy="${y}" r="5.5" fill="#4a3a10"/><circle cx="${x - 5}" cy="${y - 5}" r="3" fill="#fff6d6" opacity=".8"/>${lab ? badge(x + dx, y + dy, lab) : ''}</g>`;
const wire = (pts, col = '#c92a2a') => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#111" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
function pilaH(x, y, flip, lab, volt = '1,5 V') {
  // pila horizontal de x a x+190; el + a la derecha (o a la izquierda si flip)
  const pos = flip ? x : x + 190;
  return `<g><rect x="${x}" y="${y - 28}" width="190" height="56" rx="10" fill="#212529" stroke="#111" stroke-width="3"/>
  <rect x="${flip ? x + 40 : x}" y="${y - 28}" width="150" height="56" rx="10" fill="#e8590c" opacity=".95"/>
  <rect x="${flip ? x - 10 : x + 190}" y="${y - 10}" width="10" height="20" fill="#adb5bd" stroke="#111" stroke-width="2"/>
  <text x="${x + 95}" y="${y + 8}" class="cl" fill="#fff">${lab} · ${volt}</text>
  <text x="${flip ? x + 14 : x + 176}" y="${y + 10}" class="pmb">+</text><text x="${flip ? x + 176 : x + 14}" y="${y + 10}" class="pmb">−</text></g>`;
}
// pila vertical (para el portapilas): el + arriba (o abajo si flip). Devuelve también dónde quedan sus extremos.
function pilaV(cx, top, flip, lab, volt) {
  const h = 220, w = 64, bot = top + h;
  const orange = flip ? [top + 50, h - 50] : [top, h - 50];
  return `<g><rect x="${cx - w / 2}" y="${top}" width="${w}" height="${h}" rx="12" fill="#212529" stroke="#111" stroke-width="3"/>
  <rect x="${cx - w / 2}" y="${orange[0]}" width="${w}" height="${orange[1]}" rx="12" fill="#e8590c"/>
  <rect x="${cx - 11}" y="${flip ? bot : top - 10}" width="22" height="10" fill="#adb5bd" stroke="#111" stroke-width="2"/>
  <text x="${cx}" y="${flip ? bot - 14 : top + 32}" class="pmb">+</text><text x="${cx}" y="${flip ? top + 32 : bot - 14}" class="pmb">−</text>
  <text x="${cx}" y="${top + h / 2 - 4}" class="cl" fill="#fff">${lab}</text><text x="${cx}" y="${top + h / 2 + 20}" class="jl" fill="#fff">${volt}</text></g>`;
}
function resH(x, y, lab, bands) {
  // resistencia horizontal centrada en x (cuerpo de 120)
  return `<g><line x1="${x - 110}" y1="${y}" x2="${x + 110}" y2="${y}" stroke="#868e96" stroke-width="5"/>
  <rect x="${x - 60}" y="${y - 20}" width="120" height="40" rx="18" fill="#e9d8a6" stroke="#111" stroke-width="3"/>
  ${bands.map((c, i) => `<rect x="${x - 42 + i * 22}" y="${y - 20}" width="9" height="40" fill="${c}"/>`).join('')}
  <text x="${x}" y="${y + 52}" class="cl">${lab}</text></g>`;
}
// flechitas amarillas que recorren un cable en el sentido de la corriente (del + al −)
const flow = (path, n, dur) => Array.from({ length: n }, (_, i) => `<path d="M-9 -7 L9 0 L-9 7 Z" fill="#ffd43b" stroke="#111" stroke-width="2"><animateMotion dur="${dur}s" repeatCount="indefinite" rotate="auto" begin="-${(dur * i / n).toFixed(2)}s" path="${path}"/></path>`).join('');
const BANDS = { 100: ['#7b4a1e', '#111', '#7b4a1e'], 150: ['#7b4a1e', '#2f9e44', '#7b4a1e'], 220: ['#e03131', '#e03131', '#7b4a1e'], 330: ['#f76707', '#f76707', '#7b4a1e'], 470: ['#fab005', '#7048e8', '#7b4a1e'], 680: ['#1c7ed6', '#868e96', '#7b4a1e'], 1000: ['#7b4a1e', '#111', '#e03131'], 1500: ['#7b4a1e', '#2f9e44', '#e03131'], 2200: ['#e03131', '#e03131', '#e03131'], 3300: ['#f76707', '#f76707', '#e03131'], 4700: ['#fab005', '#7048e8', '#e03131'] };
const bands = R => BANDS[R] || ['#888', '#888', '#888'];
const chip = (act, lab, on, x, y, w = 150) => `<g class="act" data-a="${act}"><rect x="${x}" y="${y}" width="${w}" height="46" rx="10" fill="${on ? '#ffd43b' : '#fff'}" stroke="#111" stroke-width="3"/><text x="${x + w / 2}" y="${y + 30}" class="ch">${lab}</text></g>`;

// ---------- puzzles ----------
export const PUZZLES = {
  // T1: conocer el polímetro
  poli1: {
    title: 'Banco de trabajo · El polímetro',
    build(v, st) {
      const svg = `<text x="40" y="60" class="bt">Pila, batería y resistencia sueltas</text>
        ${pilaH(110, 210, false, 'AA')}${term('p-', 85, 210, '−', 0, 32)}${term('p+', 325, 210, '+', 0, 32)}
        <rect x="470" y="150" width="130" height="170" rx="10" fill="#343a40" stroke="#111" stroke-width="3"/><rect x="470" y="220" width="130" height="60" fill="#1c7ed6"/><text x="535" y="258" class="cl" fill="#fff">Batería 9 V</text>
        <rect x="490" y="128" width="30" height="22" fill="#adb5bd" stroke="#111" stroke-width="2"/><rect x="550" y="128" width="30" height="22" fill="#adb5bd" stroke="#111" stroke-width="2"/>
        ${term('9+', 505, 112, '+', -32, 0)}${term('9-', 565, 112, '−', 32, 0)}
        ${resH(330, 450, 'R1 = ¿?', bands(v.R1))}${term('r1a', 200, 450, '')}${term('r1b', 460, 450, '')}`;
      const elems = [{ t: 'V', p: 'p+', n: 'p-', v: v.Vp, rint: 0.2 }, { t: 'V', p: '9+', n: '9-', v: v.V9, rint: 1 }, { t: 'R', a: 'r1a', b: 'r1b', r: v.R1 }];
      return { svg, elems, node: t => t };
    },
  },
  // T2: ley de Ohm
  ohm: {
    title: 'Banco de trabajo · Ley de Ohm',
    build(v, st) {
      const closed = !!st.sw;
      const svg = `<text x="40" y="60" class="bt">Batería, interruptor y resistencia</text>
        ${wire([[150, 170], [150, 130], [330, 130]])}${wire([[470, 130], [620, 130], [620, 250]])}${wire([[620, 470], [620, 560], [150, 560], [150, 470]])}
        <rect x="90" y="190" width="120" height="260" rx="12" fill="#343a40" stroke="#111" stroke-width="3"/><rect x="90" y="270" width="120" height="90" fill="#e03131"/><text x="150" y="325" class="cl" fill="#fff">BATERÍA</text>
        <text x="150" y="420" class="cl" fill="#fff">${(v.Vb + '').replace('.', ',')} V</text>
        ${term('b+', 150, 170, '+', -34, 6)}${term('b-', 150, 470, '−', -34, 6)}
        <g class="act" data-a="sw"><rect x="320" y="85" width="160" height="90" fill="transparent"/>
          <line x1="340" y1="130" x2="${closed ? 460 : 445}" y2="${closed ? 130 : 82}" stroke="#111" stroke-width="10" stroke-linecap="round"/>
          <line x1="340" y1="130" x2="${closed ? 460 : 445}" y2="${closed ? 130 : 82}" stroke="#fab005" stroke-width="5" stroke-linecap="round"/>
          <text x="400" y="200" class="cl">Interruptor: ${closed ? 'CERRADO' : 'ABIERTO'} (clic)</text></g>
        ${term('s1', 330, 130, '')}${term('s2', 470, 130, '')}
        <g transform="rotate(90 620 360)">${resH(620, 360, '', bands(v.R))}</g><text x="700" y="365" class="cl">R = ¿?</text>
        ${term('ra', 620, 250, '', 40, 6)}${term('rb', 620, 470, '', 40, 6)}`;
      const map = { 'b+': 'n1', s1: 'n1', s2: 'n2', ra: 'n2', rb: 'n0', 'b-': 'n0' };
      const elems = [{ t: 'V', p: 'n1', n: 'n0', v: v.Vb, rint: 0.5 }, { t: 'R', a: 'n2', b: 'n0', r: v.R }];
      // ¿circula corriente? con el interruptor cerrado, o con el polímetro en A haciendo de puente en el hueco
      const M = st.meter, bridge = M && M.mode === 'ADC' && M.jack === 'A' && M.red.t && M.black.t && new Set([map[M.red.t], map[M.black.t]]).size === 2 && [map[M.red.t], map[M.black.t]].every(n => n === 'n1' || n === 'n2');
      const flowing = closed || bridge;
      if (closed) elems.push({ t: 'R', a: 'n1', b: 'n2', r: 0.001 });
      const anim = flowing ? flow('M150 160 L150 130 L620 130 L620 560 L150 560 L150 480', 9, 6) + `<text x="385" y="545" class="cl" fill="#5c3d00">corriente: del + al −, por todo el circuito</text>` : `<text x="385" y="545" class="cl" fill="#5c3d00">circuito abierto: no circula corriente</text>`;
      return { svg: svg + anim, elems, node: t => map[t] };
    },
    act(a, st) { if (a === 'sw') st.sw = !st.sw; },
  },
  // T3: resistencias en serie y en paralelo
  serpar: {
    title: 'Banco de trabajo · Serie y paralelo',
    build(v, st) {
      const cfg = st.cfg || 'sueltas';
      let wires = '';
      if (cfg === 'serie') wires = wire([[460, 250], [560, 250], [560, 350], [110, 350], [110, 450], [200, 450]], '#1c7ed6');
      if (cfg === 'paralelo') wires = wire([[200, 250], [130, 250], [130, 450], [200, 450]], '#1c7ed6') + wire([[460, 250], [540, 250], [540, 450], [460, 450]], '#1c7ed6');
      const svg = `<text x="40" y="60" class="bt">Dos resistencias y unos puentes</text>
        ${chip('c:sueltas', 'Sueltas', cfg === 'sueltas', 40, 90)}${chip('c:serie', 'En serie', cfg === 'serie', 210, 90)}${chip('c:paralelo', 'En paralelo', cfg === 'paralelo', 380, 90)}
        ${wires}
        ${resH(330, 250, 'R1 = ¿?', bands(v.R1))}${term('1a', 200, 250, '')}${term('1b', 460, 250, '')}
        ${resH(330, 450, 'R2 = ¿?', bands(v.R2))}${term('2a', 200, 450, '')}${term('2b', 460, 450, '')}`;
      const maps = {
        sueltas: { '1a': 'a1', '1b': 'b1', '2a': 'a2', '2b': 'b2' },
        serie: { '1a': 'A', '1b': 'M', '2a': 'M', '2b': 'B' },
        paralelo: { '1a': 'A', '1b': 'B', '2a': 'A', '2b': 'B' },
      };
      const m = maps[cfg];
      const elems = [{ t: 'R', a: m['1a'], b: m['1b'], r: v.R1 }, { t: 'R', a: m['2a'], b: m['2b'], r: v.R2 }];
      return { svg, elems, node: t => m[t] };
    },
    act(a, st) { if (a.startsWith('c:')) st.cfg = a.slice(2); },
  },
  // T4: pilas en serie y en paralelo
  pilas: {
    title: 'Banco de trabajo · Pilas en serie y en paralelo',
    build(v, st) {
      const cfg = st.cfg || 'serie', flip = !!st.flip;
      // portapilas: A y B de pie, con el + arriba (B puede estar girada). Conector del mando abajo.
      const AX = 170, BX = 300, TOP = 200, BOT = 420, vlt = v.Vp.toFixed(2).replace('.', ',') + ' V';
      const bTop = flip ? 'B−' : 'B+', bBot = flip ? 'B+' : 'B−';
      let wires, note;
      if (cfg === 'serie') {
        // A+ (arriba) con el extremo de abajo de B; salen A− (abajo) y el de arriba de B
        wires = wire([[AX, TOP - 10], [AX, 168], [380, 168], [380, 450], [BX, 450], [BX, BOT + 10]], '#868e96')
          + wire([[AX, BOT + 10], [AX, 560], [215, 560]], '#111')
          + wire([[BX, TOP - 10], [BX, 145], [440, 145], [440, 560], [355, 560]], '#c92a2a');
        note = `En serie: el + de A va al ${bBot.slice(1)} de B (cable gris). Salen el − de A y el ${bTop.slice(1)} de B.`;
      } else {
        // las dos con el + al mismo cable rojo y el − al mismo cable negro
        wires = wire([[AX, TOP - 10], [AX, 150], [BX, 150], [BX, TOP - 10]], '#c92a2a') + wire([[BX, 150], [440, 150], [440, 560], [355, 560]], '#c92a2a')
          + wire([[AX, BOT + 10], [AX, 470], [BX, 470], [BX, BOT + 10]], '#111') + wire([[AX, 470], [AX, 560], [215, 560]], '#111');
        note = 'En paralelo: los dos + al cable rojo y los dos − al cable negro.';
      }
      const svg = `<text x="40" y="60" class="bt">Portapilas del mando a distancia</text>
        ${chip('c:serie', 'En serie', cfg === 'serie', 40, 76)}${chip('c:paralelo', 'En paralelo', cfg === 'paralelo', 210, 76)}${chip('flip', 'Girar pila B', flip, 380, 76, 170)}
        <rect x="110" y="170" width="250" height="280" rx="16" fill="#495057" opacity=".35" stroke="#111" stroke-width="2"/>
        ${wires}
        ${pilaV(AX, TOP, false, 'A', vlt)}
        <g class="act" data-a="flip">${pilaV(BX, TOP, flip, 'B', vlt)}</g>
        <rect x="180" y="530" width="210" height="60" rx="10" fill="#343a40" stroke="#111" stroke-width="3"/><text x="285" y="618" class="cl">Conector del mando</text>
        ${term('o-', 215, 560, '−', 0, -36)}${term('o+', 355, 560, '+', 0, -36)}
        <text x="40" y="650" class="sm">${note}</text>
        <g transform="translate(520 220)"><rect x="0" y="0" width="110" height="290" rx="40" fill="#343a40" stroke="#111" stroke-width="3"/><circle cx="55" cy="55" r="20" fill="#e03131"/>
          ${cfg === 'serie' && !flip ? `<circle cx="55" cy="-10" r="9" fill="#ff8787"><animate attributeName="opacity" values="1;.2;1" dur=".8s" repeatCount="indefinite"/></circle>${[24, 40, 56].map((r, i) => `<path d="M${55 - r * 0.7} ${-18 - r * 0.6} Q55 ${-20 - r * 1.1} ${55 + r * 0.7} ${-18 - r * 0.6}" fill="none" stroke="#ffd43b" stroke-width="4" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="${i * 0.25}s" repeatCount="indefinite"/></path>`).join('')}<text x="55" y="350" class="cl" fill="#2b8a3e">¡Funciona! (3 V)</text>` : `<text x="55" y="350" class="cl" fill="#c92a2a">${cfg === 'paralelo' ? 'no funciona: solo 1,5 V' : flip ? 'no funciona: B al revés' : ''}</text>`}${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${32 + (i % 2) * 46}" cy="${110 + Math.floor(i / 2) * 48}" r="13" fill="#868e96"/>`).join('')}<text x="55" y="320" class="cl">Mando (pide 3 V)</text></g>`;
      const V = v.Vp, r = 0.2;
      let elems;
      if (cfg === 'serie') elems = [{ t: 'V', p: 'm', n: 'o-', v: V, rint: r }, flip ? { t: 'V', p: 'm', n: 'o+', v: V, rint: r } : { t: 'V', p: 'o+', n: 'm', v: V, rint: r }];
      else elems = [{ t: 'V', p: 'o+', n: 'o-', v: V, rint: r }, flip ? { t: 'V', p: 'o-', n: 'o+', v: V, rint: r } : { t: 'V', p: 'o+', n: 'o-', v: V, rint: r }];
      return { svg, elems, node: t => t, shorted: cfg === 'paralelo' && flip };
    },
    act(a, st) { if (a.startsWith('c:')) st.cfg = a.slice(2); if (a === 'flip') st.flip = !st.flip; },
  },
  // M11: enchufe de la lámpara vieja (desenchufada)
  lampara: {
    title: 'Banco de trabajo · La lámpara vieja (desenchufada)',
    build(v, st) {
      const svg = `<text x="40" y="60" class="bt">Enchufe de la lámpara, desenchufado de la pared</text>
        <path d="M470 330 C 560 330 600 420 700 430" stroke="#111" stroke-width="16" fill="none"/><path d="M470 330 C 560 330 600 420 700 430" stroke="#8d5524" stroke-width="10" fill="none"/>
        <g transform="translate(560 368)"><circle r="20" fill="#ffd8a8" stroke="#d9480f" stroke-width="3"/>${[0, 1, 2, 3, 4].map(i => `<line x1="0" y1="0" x2="${Math.cos(i * 1.3) * 24}" y2="${Math.sin(i * 1.3) * 24}" stroke="#e8590c" stroke-width="3"/>`).join('')}</g>
        <text x="560" y="320" class="cl" fill="#c92a2a">cable pelado</text>
        <rect x="270" y="250" width="200" height="160" rx="40" fill="#f1f3f5" stroke="#111" stroke-width="4"/>
        <rect x="350" y="250" width="40" height="14" fill="#adb5bd"/><rect x="350" y="396" width="40" height="14" fill="#adb5bd"/>
        <rect x="160" y="290" width="110" height="20" rx="8" fill="#adb5bd" stroke="#111" stroke-width="3"/><rect x="160" y="350" width="110" height="20" rx="8" fill="#adb5bd" stroke="#111" stroke-width="3"/>
        ${term('F', 165, 300, 'patilla 1', 20, -22)}${term('N', 165, 360, 'patilla 2', 20, 42)}
        <g transform="translate(700 150)"><path d="M10 0 L70 0 L90 70 L-10 70Z" fill="#e8d5b0" stroke="#111" stroke-width="3"/><rect x="36" y="70" width="8" height="200" fill="#8d6e63"/><rect x="0" y="270" width="80" height="14" fill="#212529"/></g>`;
      const elems = [{ t: 'R', a: 'F', b: 'N', r: 0.1 }];
      return { svg, elems, node: t => t };
    },
  },
};

// ---------- interfaz ----------
export class Bench {
  constructor(opts) {
    this.o = opts;
    this.el = document.getElementById('bench');
    this.svg = document.getElementById('bSvg');
    this.svg.addEventListener('pointerdown', e => this.down(e));
    this.svg.addEventListener('pointermove', e => this.move(e));
    this.svg.addEventListener('pointerup', e => this.up(e));
    this.svg.addEventListener('pointercancel', e => this.up(e));
    document.getElementById('bClose').onclick = () => this.close();
    document.getElementById('bCont').onclick = () => { if (this.tasks.every(t => t.done)) this.o.onAllDone && this.o.onAllDone(); };
    document.getElementById('bPhone').onclick = () => this.o.onPhone && this.o.onPhone();
  }
  get isOpen() { return !this.el.classList.contains('hidden'); }
  open(pid, v, st, tasks, intro) {
    this.pid = pid; this.P = PUZZLES[pid]; this.v = v; this.st = st; this.tasks = tasks;
    if (!st.meter) st.meter = { mode: 'OFF', jack: 'V', red: { x: HOME.red[0], y: HOME.red[1], t: null }, black: { x: HOME.black[0], y: HOME.black[1], t: null } };
    document.getElementById('bTitle').textContent = this.P.title;
    document.getElementById('bIntro').textContent = intro || '';
    document.getElementById('bHelp').textContent = this.P.noMeter ? 'Haz clic en las piezas, las tarjetas y los botones del banco.' : 'Arrastra las puntas (roja y negra) hasta los tornillos. Haz clic en el selector y en los bornes del polímetro.';
    this.el.classList.remove('hidden');
    this.render();
  }
  close() { if (!this.isOpen) return; this.el.classList.add('hidden'); this.o.onClose && this.o.onClose(); }
  setTasks(tasks) { this.tasks = tasks; if (this.isOpen) this.render(); }

  pt(e) { const p = this.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const r = p.matrixTransform(this.svg.getScreenCTM().inverse()); return { x: r.x, y: r.y }; }
  down(e) {
    const tip = e.target.closest('[data-tip]');
    if (tip) { this.drag = tip.dataset.tip; this.svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    const m = e.target.closest('[data-mode]'); if (m) { this.st.meter.mode = m.dataset.mode; this.o.sfx && this.o.sfx('blip'); this.render(); return; }
    const j = e.target.closest('[data-jack]'); if (j && j.dataset.jack !== 'COM') { this.st.meter.jack = j.dataset.jack; this.o.sfx && this.o.sfx('pick'); this.render(); return; }
    const a = e.target.closest('[data-a]'); if (a && this.P.act) { this.doAct(a.dataset.a); return; }
  }
  move(e) {
    if (!this.drag) return;
    const p = this.pt(e), m = this.st.meter[this.drag];
    m.x = Math.max(10, Math.min(1190, p.x)); m.y = Math.max(10, Math.min(670, p.y)); m.t = null;
    this.drawLeads();
  }
  up(e) {
    if (!this.drag) return;
    const m = this.st.meter[this.drag];
    let best = null, bd = 42;
    for (const t of this.terms) { const d = Math.hypot(t.x - m.x, t.y - m.y); if (d < bd) { bd = d; best = t; } }
    if (best) { m.x = best.x; m.y = best.y; m.t = best.id; this.o.sfx && this.o.sfx('place'); }
    else if (m.x < 830 && m.y < 660) { /* suelta en el banco */ }
    this.drag = null; this.render();
  }
  // para pruebas automáticas
  probe(which, termId) { const t = this.terms.find(t => t.id === termId); const m = this.st.meter[which]; if (t) { m.x = t.x; m.y = t.y; m.t = t.id; } else { m.x = HOME[which][0]; m.y = HOME[which][1]; m.t = null; } this.render(); }
  setMode(mode) { this.st.meter.mode = mode; this.render(); }
  setJack(j) { this.st.meter.jack = j; this.render(); }
  act(a) { this.doAct(a); }
  doAct(a) {
    const res = this.P.act(a, this.st, this.v);
    if (res && res.error) { this.o.onWrong && this.o.onWrong(res.error); this.alertLocal = res.error; clearTimeout(this._alt); this._alt = setTimeout(() => { this.alertLocal = null; if (this.isOpen) this.render(); }, 5000); }
    else if (res && res.ok) { this.alertLocal = res.ok; clearTimeout(this._alt); this._alt = setTimeout(() => { this.alertLocal = null; if (this.isOpen) this.render(); }, 4000); this.o.sfx && this.o.sfx('ok'); }
    else this.o.sfx && this.o.sfx('lever');
    this.render();
  }

  leadPath(j, m) { const [jx, jy] = JACK[j]; const hx = m.x, hy = m.y + 95; return `M${jx} ${jy + 18} C ${jx} ${jy + 140}, ${hx} ${hy + 120}, ${hx} ${hy}`; }
  drawLeads() {
    const M = this.st.meter;
    const set = (id, d) => { const e = this.svg.querySelector('#' + id); if (e) e.setAttribute('d', d); };
    set('leadB', this.leadPath('COM', M.black)); set('leadR', this.leadPath(M.jack, M.red));
    const tr = (id, m) => { const e = this.svg.querySelector('#' + id); if (e) e.setAttribute('transform', `translate(${m.x} ${m.y})`); };
    tr('tipB', M.black); tr('tipR', M.red);
  }
  reading() {
    const b = this.P.build(this.v, this.st), M = this.st.meter;
    if (this.P.noMeter) return { st: this.st, out: {}, noMeter: true };
    const n = t => t ? b.node(t) : null;
    const out = meterRead(b.elems, M.mode, M.jack, n(M.red.t), n(M.black.t));
    return { mode: M.mode, jack: M.jack, red: M.red.t, black: M.black.t, out, st: this.st, shorted: b.shorted };
  }
  render() {
    const b = this.P.build(this.v, this.st), M = this.st.meter;
    // bornes: los sacamos del propio SVG
    const tmp = document.createElementNS(NS, 'g'); tmp.innerHTML = b.svg;
    this.terms = [...tmp.querySelectorAll('.term')].map(g => { const c = g.querySelector('circle'); return { id: g.dataset.t, x: +c.getAttribute('cx'), y: +c.getAttribute('cy') }; });
    // si una punta estaba en un borne que ya no existe, se suelta
    for (const w of ['red', 'black']) if (M[w].t && !this.terms.find(t => t.id === M[w].t)) M[w].t = null;
    let r = this.reading();
    if (!r.noMeter && (r.out.blown || r.shorted)) {
      if (r.out.blown) { this.o.onBlown && this.o.onBlown('fuse'); M.mode = 'OFF'; M.jack = 'V'; for (const w of ['red', 'black']) { M[w].x = HOME[w][0]; M[w].y = HOME[w][1]; M[w].t = null; } }
      if (r.shorted) { this.o.onBlown && this.o.onBlown('pilas'); this.st.flip = false; }
      return this.render();
    }
    const ang = MODES.find(m => m[0] === M.mode)[2] * Math.PI / 180;
    if (this.P.noMeter) r.out = {};
    const lcd = r.out.text || '';
    const meter = `<g>
      <rect x="860" y="30" width="320" height="470" rx="34" fill="${this.o.gold && this.o.gold() ? 'url(#goldG)' : '#ffd43b'}" stroke="#111" stroke-width="5"/>
      <defs><linearGradient id="goldG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".35" stop-color="#fcc419"/><stop offset=".7" stop-color="#e8a200"/><stop offset="1" stop-color="#fff3bf"/></linearGradient></defs>
      <rect x="885" y="55" width="270" height="110" rx="12" fill="#3f4a3a" stroke="#111" stroke-width="4"/>
      <rect x="895" y="65" width="250" height="90" rx="6" fill="${M.mode === 'OFF' ? '#55634f' : '#b8d8a0'}"/>
      <text x="1135" y="135" class="lcd" text-anchor="end">${esc(lcd)}</text>
      ${r.out.beep ? '<text x="905" y="95" class="lcds">🔊</text>' : ''}
      <text x="1020" y="492" class="brand">POLÍMETRO</text>
      <circle cx="${DIAL.x}" cy="${DIAL.y}" r="${DIAL.r}" fill="#212529" stroke="#111" stroke-width="4"/>
      <line x1="${DIAL.x}" y1="${DIAL.y}" x2="${DIAL.x + Math.sin(ang) * 70}" y2="${DIAL.y - Math.cos(ang) * 70}" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
      ${MODES.map(([id, lab, a]) => { const rr = a * Math.PI / 180, x = DIAL.x + Math.sin(rr) * 112, y = DIAL.y - Math.cos(rr) * 112 + 10; return `<g class="act" data-mode="${id}"><circle cx="${x}" cy="${y - 9}" r="24" fill="${M.mode === id ? '#111' : 'rgba(255,255,255,.55)'}" stroke="#111" stroke-width="2"/><text x="${x}" y="${y}" class="dl" fill="${M.mode === id ? '#ffd43b' : '#111'}">${lab}</text></g>`; }).join('')}
      ${Object.entries(JACK).map(([k, [x, y]]) => `<g class="act" data-jack="${k}"><circle cx="${x}" cy="${y}" r="20" fill="${k === 'COM' ? '#111' : '#c92a2a'}" stroke="#111" stroke-width="3"/><circle cx="${x}" cy="${y}" r="8" fill="#555"/><text x="${x}" y="${y - 28}" class="jl">${k === 'V' ? 'VΩ' : k === 'A' ? 'A (2 A)' : 'COM'}</text></g>`).join('')}
    </g>`;
    const probe = (id, col) => `<g id="${id}" class="act" data-tip="${id === 'tipR' ? 'red' : 'black'}" transform="translate(${M[id === 'tipR' ? 'red' : 'black'].x} ${M[id === 'tipR' ? 'red' : 'black'].y})"><line x1="0" y1="0" x2="0" y2="32" stroke="#ced4da" stroke-width="5"/><rect x="-11" y="30" width="22" height="66" rx="8" fill="${col}" stroke="#111" stroke-width="3"/><rect x="-26" y="-26" width="52" height="128" fill="transparent"/></g>`;
    this.svg.innerHTML = `<style>
      .tl{font:700 22px "Space Grotesk",Inter,sans-serif;text-anchor:middle}.cl{font:700 20px "Space Grotesk",Inter,sans-serif}
      .pm{font:700 30px "Space Grotesk",Inter,sans-serif;text-anchor:middle}.bt{font:700 30px "Space Grotesk",Inter,sans-serif;fill:#3b2a1a}
      .ch{font:700 20px "Space Grotesk",Inter,sans-serif;text-anchor:middle}.lcd{font:700 52px "Space Grotesk",monospace;fill:#1b2616}.lcds{font:24px sans-serif}
      .dl{font:700 22px "Space Grotesk",Inter,sans-serif;text-anchor:middle}.jl{font:700 16px "Space Grotesk",Inter,sans-serif}.cl:not([text-anchor]),.jl:not([text-anchor]){text-anchor:middle}.bdg{font:900 20px Inter,sans-serif;text-anchor:middle;fill:#fff}.pmb{font:900 26px Inter,sans-serif;text-anchor:middle;fill:#fff}.brand{font:800 15px "Space Grotesk",Inter,sans-serif;text-anchor:middle;letter-spacing:.2em;fill:#5c4300}
      .act{cursor:pointer}.term{cursor:pointer}.term .tp{transition:fill .1s}.term:hover .tp{fill:#ffe066;stroke:#e8590c}.big{font:700 34px "Space Grotesk",Inter,sans-serif;text-anchor:middle}.sm{font:600 17px Inter,sans-serif}.card:hover>rect{stroke:#e8590c}</style>
      <rect x="15" y="15" width="${this.P.noMeter ? 1170 : 820}" height="650" rx="18" fill="#c8a27a" stroke="#6b4a2e" stroke-width="6"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="15" y1="${100 + i * 85}" x2="${this.P.noMeter ? 1185 : 835}" y2="${100 + i * 85}" stroke="#b08a62" stroke-width="3"/>`).join('')}
      ${b.svg}${this.P.noMeter ? '' : meter}
      ${this.P.noMeter ? '' : `<path id="leadB" d="" stroke="#111" stroke-width="9" fill="none"/><path id="leadR" d="" stroke="#c92a2a" stroke-width="9" fill="none"/>${probe('tipB', '#212529')}${probe('tipR', '#c92a2a')}`}`;
    if (!this.P.noMeter) this.drawLeads();
    // tareas
    let tip = '';
    const o = r.out || {};
    if (o.warn === 'powered') tip = '⚠ Hay tensión entre las puntas. La resistencia se mide SIN tensión: abre el circuito o quita la pila.';
    else if (o.warn === 'jackA') tip = '⚠ La punta roja está en el borne A: así el polímetro es un cable. Para medir V u Ω, ponla en VΩ.';
    else if (o.warn === 'jackV') tip = 'Para medir corriente, la punta roja va al borne A.';
    else if (o.warn === 'vac') tip = 'Esto es continua (pilas y baterías): usa V⎓, no V~.';
    else if ((M.mode === 'VDC' || M.mode === 'ADC') && o.val < -0.005) tip = M.mode === 'VDC' ? '⚠ Sale en NEGATIVO: tienes las puntas al revés. La roja va al + y la negra al −. Así la tarea no cuenta.' : '⚠ Sale en NEGATIVO: la corriente entra por la punta negra. Da la vuelta a las puntas (la roja, hacia el + de la pila). Así la tarea no cuenta.';
    else if (M.mode === 'OFF' && (M.red.t || M.black.t)) tip = 'El polímetro está apagado: gira el selector.';
    if (this.alertLocal) tip = this.alertLocal;
    if (this.alert) tip = this.alert;
    if (b.tip && !tip) tip = b.tip;
    for (const t of this.tasks) {
      if (!t.done && t.test(r)) { t.done = true; this.o.onTask && this.o.onTask(t, r); }
    }
    document.getElementById('bTasks').innerHTML = this.tasks.map(t => `<li class="${t.done ? 'done' : ''}"><span class="bx" aria-hidden="true">${t.done ? '✓' : ''}</span><span>${t.done ? '<span class="sr">Hecho: </span>' : '<span class="sr">Por hacer: </span>'}${esc(t.text)}${t.done && t.shown ? ` <b>${esc(t.shown)}</b>` : ''}</span></li>`).join('');
    document.getElementById('bTip').textContent = tip;
    document.getElementById('bTip').classList.toggle('hidden', !tip);
    // al terminar: no se cierra solo (salvo en las pruebas automáticas); el alumno repasa y pulsa Continuar
    const all = this.tasks.length && this.tasks.every(t => t.done);
    document.getElementById('bDone').classList.toggle('hidden', !all || !!window.__fast);
    if (all && !this._doneT && window.__fast) this._doneT = setTimeout(() => { this._doneT = null; if (this.tasks.every(t => t.done)) this.o.onAllDone && this.o.onAllDone(); }, 50);
    if (all && !this._doneSfx) { this._doneSfx = true; this.o.sfx && this.o.sfx('star'); setTimeout(() => { const b = document.getElementById('bCont'); if (b && this.isOpen) b.focus({ preventScroll: true }); }, 50); }
    if (!all) this._doneSfx = false;
  }
}
export { fmtOhm };

// =====================================================================
// Puzzles del viaje completo
// =====================================================================
const wrap2 = (t, max) => { if (t.length <= max || !t.includes(' ')) return [t]; const w = t.split(' '); let best = [t], bd = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.max(a.length, b.length); if (d < bd) { bd = d; best = [a, b]; } } return best; };
const card = (act, x, y, w, h, lab, { sel = false, done = false, sub = '' } = {}) => { const L = wrap2(lab, Math.floor(w / 11)), cy = y + h / 2 + (sub ? -6 : 0) - (L.length - 1) * 11; return `<g class="act card" data-a="${act}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${done ? '#d3f9d8' : sel ? '#ffd43b' : '#fff8e7'}" stroke="${sel ? '#e8590c' : '#111'}" stroke-width="${sel ? 5 : 3}"/>${L.map((l, i) => `<text x="${x + w / 2}" y="${cy + 7 + i * 22}" class="ch" style="font-size:${L.length > 1 ? 18 : 20}px">${l}</text>`).join('')}${sub ? `<text x="${x + w / 2}" y="${y + h - 12}" class="jl">${sub}</text>` : ''}</g>`; };
const bulb = (x, y, lit, r = 46) => `<g>${lit ? `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="#fff3bf" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="#ffe066" opacity=".6"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="${lit ? '#fff3bf' : '#e9ecef'}" stroke="#111" stroke-width="4"/><path d="M${x - 14} ${y + 10} q7 -26 14 0 q7 -26 14 0" stroke="${lit ? '#e8590c' : '#868e96'}" stroke-width="4" fill="none"/><rect x="${x - 22}" y="${y + r - 4}" width="44" height="30" rx="4" fill="#adb5bd" stroke="#111" stroke-width="3"/></g>`;
const electrons = (path, n, dur) => Array.from({ length: n }, (_, i) => `<circle r="7" fill="#22e4ff" stroke="#0b7285" stroke-width="2"><animateMotion dur="${dur}s" repeatCount="indefinite" begin="-${(dur * i / n).toFixed(2)}s" path="${path}"/></circle>`).join('');
const fmtv = (x, d = 2) => Number(x).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });

PUZZLES.linterna = {
  title: 'Banco de trabajo · La linterna vieja', noMeter: true,
  build(v, st) {
    const lit = st.pila && st.cable && st.sw;
    const loop = 'M200 400 L900 400 L900 200 L200 200';
    const svg = `<text x="40" y="60" class="bt">Una linterna por dentro: pila, interruptor, bombilla y cables</text>
      ${wire([[200, 200], [540, 200]])}${wire([[660, 200], [900, 200], [900, 250]])}${wire([[900, 350], [900, 400], [560, 400]])}
      ${st.cable ? wire([[560, 400], [200, 400]]) : wire([[200, 400], [470, 400]]) + `<g class="act" data-a="cable"><circle cx="520" cy="455" r="40" fill="#ffd43b" opacity=".35"/>${wire([[560, 400], [520, 455]])}<text x="520" y="530" class="cl" fill="#c92a2a">cable suelto (clic)</text></g>`}
      <rect x="160" y="210" width="80" height="180" rx="10" fill="#495057" stroke="#111" stroke-width="3"/><text x="200" y="440" class="cl">portapilas</text>
      ${st.pila ? `<rect x="172" y="222" width="56" height="156" rx="10" fill="#e8590c" stroke="#111" stroke-width="3"/><rect x="186" y="212" width="28" height="12" fill="#adb5bd"/><text x="200" y="305" class="cl" fill="#fff">1,5 V</text><text x="200" y="250" class="pmb">+</text><text x="200" y="370" class="pmb">−</text>` : `<g class="act" data-a="pila"><rect x="40" y="560" width="320" height="56" rx="10" fill="#e8590c" stroke="#111" stroke-width="3"/><text x="200" y="596" class="cl" fill="#fff">🔋 PILA · clic para ponerla</text></g>`}
      <g class="act" data-a="sw"><rect x="520" y="140" width="160" height="130" fill="transparent"/><rect x="530" y="205" width="140" height="26" rx="6" fill="#343a40" stroke="#111" stroke-width="3"/><circle cx="550" cy="200" r="9" fill="#e9c46a" stroke="#7a5c12" stroke-width="3"/><circle cx="650" cy="200" r="9" fill="#e9c46a" stroke="#7a5c12" stroke-width="3"/><line x1="550" y1="200" x2="${st.sw ? 650 : 630}" y2="${st.sw ? 200 : 150}" stroke="#111" stroke-width="11" stroke-linecap="round"/><line x1="550" y1="200" x2="${st.sw ? 650 : 630}" y2="${st.sw ? 200 : 150}" stroke="#fab005" stroke-width="6" stroke-linecap="round"/><text x="600" y="262" class="jl">INTERRUPTOR</text><text x="600" y="292" class="cl" fill="${st.sw ? '#2b8a3e' : '#c92a2a'}">${st.sw ? 'encendido' : 'apagado'} · clic</text></g>
      ${bulb(900, 300, lit)}
      ${lit ? electrons(loop, 14, 6) + `<text x="560" y="450" class="cl" fill="#0b7285">● electrones: salen del − y vuelven al +</text>` : ''}
      <rect x="980" y="110" width="190" height="110" rx="14" fill="${lit ? '#d3f9d8' : '#ffe3e3'}" stroke="#111" stroke-width="3"/><text x="1075" y="155" class="ch">Circuito</text><text x="1075" y="195" class="big" style="font-size:26px">${lit ? 'CERRADO' : 'ABIERTO'}</text>`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) { if (a === 'pila') st.pila = true; if (a === 'cable') st.cable = true; if (a === 'sw') st.sw = !st.sw; },
};

const MATS = [['clip', 'Clip de metal', 1], ['moneda', 'Moneda', 1], ['aluminio', 'Papel de aluminio', 1], ['goma', 'Goma de borrar', 0], ['regla', 'Regla de plástico', 0], ['madera', 'Palito de madera', 0]];
PUZZLES.materiales = {
  title: 'Banco de trabajo · ¿Qué deja pasar la electricidad?', noMeter: true,
  build(v, st) {
    st.tested = st.tested || {};
    const m = MATS.find(x => x[0] === st.mat), lit = !!(m && m[2]);
    const svg = `<text x="40" y="60" class="bt">Pon cada material en el hueco y mira si se enciende la bombilla</text>
      ${wire([[200, 220], [200, 160], [420, 160]])}${wire([[620, 160], [800, 160], [800, 220]])}${wire([[800, 320], [800, 380], [200, 380], [200, 300]])}
      <rect x="172" y="210" width="56" height="100" rx="10" fill="#212529" stroke="#111" stroke-width="3"/><rect x="172" y="210" width="56" height="78" rx="10" fill="#e8590c"/><rect x="189" y="202" width="22" height="9" fill="#adb5bd" stroke="#111" stroke-width="2"/><text x="200" y="236" class="pmb">+</text><text x="200" y="304" class="pmb" style="font-size:20px">−</text><text x="200" y="268" class="jl" fill="#fff">1,5 V</text><text x="130" y="265" class="cl">Pila</text>
      <path d="M420 160 l30 -18 l0 36z" fill="#868e96" stroke="#111" stroke-width="2"/><path d="M620 160 l-30 -18 l0 36z" fill="#868e96" stroke="#111" stroke-width="2"/>
      ${m ? `<rect x="452" y="140" width="136" height="40" rx="8" fill="${m[2] ? '#ced4da' : m[0] === 'goma' ? '#f783ac' : m[0] === 'madera' ? '#d9b07a' : '#74c0fc'}" stroke="#111" stroke-width="3"/><text x="520" y="128" class="cl">${m[1]}</text>` : '<text x="520" y="128" class="cl">hueco vacío</text>'}
      ${bulb(800, 270, lit, 40)}
      ${lit ? electrons('M200 300 L200 380 L800 380 L800 160 L200 160', 10, 5) : ''}
      ${MATS.map((x, i) => card('m:' + x[0], 40 + i * 190, 470, 175, 80, x[1], { sel: st.mat === x[0], done: st.tested[x[0]] !== undefined, sub: st.tested[x[0]] === undefined ? '' : st.tested[x[0]] ? 'enciende ✓' : 'no enciende ✗' })).join('')}`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) { if (a.startsWith('m:')) { st.mat = a.slice(2); st.tested = st.tested || {}; st.tested[st.mat] = !!MATS.find(x => x[0] === st.mat)[2]; } },
};

const DCAC = [['pila', 'Pila AA', 'dc', 'Una pila siempre empuja en el mismo sentido: continua.'], ['movil', 'Batería del móvil', 'dc', 'Las baterías dan continua.'], ['usb', 'Puerto USB', 'dc', 'El USB da 5 V de continua.'], ['pared', 'Enchufe de la pared', 'ac', 'El enchufe da alterna de 230 V y 50 Hz.'],
  ['fsal', 'Salida de la fuente del PC', 'dc', 'La fuente del PC da continua: 12, 5 y 3,3 V.'], ['fent', 'Entrada de la fuente del PC', 'ac', 'La fuente se enchufa a la pared: le entra alterna.'], ['placa', 'Placa solar', 'dc', 'Las placas solares dan continua.'], ['lavadora', 'Enchufe de la lavadora', 'ac', 'Es un enchufe de la casa: alterna.']];
PUZZLES.clasifica = {
  title: 'Banco de trabajo · ¿Continua o alterna?', noMeter: true,
  build(v, st) {
    st.placed = st.placed || {};
    const left = DCAC.filter(x => !st.placed[x[0]]);
    const inBin = b => DCAC.filter(x => st.placed[x[0]] === b);
    const sine = Array.from({ length: 61 }, (_, i) => `${640 + i * 8},${520 - Math.sin(i / 60 * Math.PI * 4) * 60}`).join(' ');
    const svg = `<text x="40" y="60" class="bt">Elige una tarjeta y luego su caja</text>
      ${left.map((x, i) => card('i:' + x[0], 40 + (i % 4) * 285, 85 + Math.floor(i / 4) * 85, 270, 70, x[1], { sel: st.sel === x[0] })).join('')}
      <g class="act" data-a="b:dc"><rect x="40" y="270" width="545" height="380" rx="16" fill="#e7f5ff" stroke="#1c7ed6" stroke-width="5"/><text x="312" y="310" class="big">Continua ⎓</text>
        <line x1="70" y1="520" x2="555" y2="520" stroke="#1c7ed6" stroke-width="6"/><text x="312" y="500" class="sm" text-anchor="middle">siempre en el mismo sentido</text>
        ${electrons('M70 545 L555 545', 6, 6)}
        ${inBin('dc').map((x, i) => `<text x="${70 + (i % 2) * 260}" y="${355 + Math.floor(i / 2) * 34}" class="sm">✔ ${x[1]}</text>`).join('')}</g>
      <g class="act" data-a="b:ac"><rect x="610" y="270" width="545" height="380" rx="16" fill="#fff4e6" stroke="#e8590c" stroke-width="5"/><text x="882" y="310" class="big">Alterna ~</text>
        <polyline points="${sine}" fill="none" stroke="#e8590c" stroke-width="5"/><text x="882" y="610" class="sm" text-anchor="middle">50 Hz a cámara lenta: los electrones van y vienen</text>
        ${[0, 1, 2, 3, 4].map(i => `<circle cx="${700 + i * 95}" cy="580" r="7" fill="#22e4ff" stroke="#0b7285" stroke-width="2"><animate attributeName="cx" values="${700 + i * 95 - 25};${700 + i * 95 + 25};${700 + i * 95 - 25}" dur="2s" repeatCount="indefinite"/></circle>`).join('')}
        ${inBin('ac').map((x, i) => `<text x="${640 + (i % 2) * 260}" y="${355 + Math.floor(i / 2) * 34}" class="sm">✔ ${x[1]}</text>`).join('')}</g>`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) {
    st.placed = st.placed || {};
    if (a.startsWith('i:')) { st.sel = a.slice(2); return; }
    if (a.startsWith('b:') && st.sel) {
      const it = DCAC.find(x => x[0] === st.sel), b = a.slice(2);
      if (it[2] === b) { st.placed[it[0]] = b; st.sel = null; return { ok: '✔ ' + it[3] }; }
      st.sel = null; return { error: '✖ No: ' + it[3] };
    }
  },
};

PUZZLES.estufa = {
  title: 'Banco de trabajo · La resistencia de la estufa (desenchufada)',
  build(v, st) {
    const svg = `<text x="40" y="60" class="bt">Resistencia de la estufa, desenchufada</text>
      <rect x="150" y="160" width="520" height="300" rx="20" fill="#dee2e6" stroke="#111" stroke-width="4"/>
      <path d="M210 310 ${Array.from({ length: 12 }, (_, i) => `l17 -60 l17 120 l0 0`).join(' ')}" stroke="#e8590c" stroke-width="7" fill="none" stroke-linejoin="round"/>
      ${wire([[110, 310], [210, 310]], '#7b4a1e')}${wire([[618, 310], [720, 310]], '#1c7ed6')}
      ${term('e1', 110, 310, 'borne 1', 0, -26)}${term('e2', 720, 310, 'borne 2', 0, -26)}
      <text x="410" y="510" class="cl">Placa: «230 V~» · la potencia no se lee: está borrada</text>`;
    return { svg, elems: [{ t: 'R', a: 'e1', b: 'e2', r: v.R }], node: t => t };
  },
};

const VOPTS = [230, 1000, 5000, 20000, 66000];
PUZZLES.red = {
  title: 'Banco de trabajo · La guerra de las corrientes', noMeter: true,
  build(v, st) {
    const vi = st.vi || 0, Vt = VOPTS[vi], I = v.P / Vt, Pl = I * I * v.Rl, ok = Pl < v.X;
    const Pdel = Math.max(0, v.P - Pl), frac = Pdel / v.P;
    const k = Math.min(1, Math.log10(Pl + 1) / Math.log10(v.P * 2)); // 0 = frío, 1 = al rojo
    const hot = `rgb(${Math.round(73 + 182 * k)},${Math.round(80 - 30 * k)},${Math.round(87 - 50 * k)})`;
    const trafo = (x, y, lab1, lab2) => `<g><rect x="${x - 55}" y="${y - 45}" width="110" height="90" rx="10" fill="#dee2e6" stroke="#111" stroke-width="3"/>
      <circle cx="${x - 14}" cy="${y}" r="26" fill="none" stroke="#e8590c" stroke-width="6"/><circle cx="${x + 14}" cy="${y}" r="26" fill="none" stroke="#1c7ed6" stroke-width="6"/>
      <text x="${x}" y="${y + 72}" class="cl">${lab1}</text><text x="${x}" y="${y + 96}" class="jl">${lab2}</text></g>`;
    const tower = x => `<g stroke="#495057" stroke-width="4" fill="none"><path d="M${x - 30} 330 L${x} 150 L${x + 30} 330 M${x - 22} 280 h44 M${x - 14} 230 h28 M${x - 40} 175 h80 M${x - 25} 280 L${x + 15} 230 M${x + 25} 280 L${x - 15} 230"/></g>`;
    const house = (x, i) => { const on = frac > 0.97 ? 1 : frac > 0.5 ? 0.5 : 0; return `<g><path d="M${x} 300 l35 -40 l35 40z" fill="#e8590c" stroke="#111" stroke-width="3"/><rect x="${x + 6}" y="300" width="58" height="48" fill="#fff8e7" stroke="#111" stroke-width="3"/><rect x="${x + 16}" y="310" width="16" height="16" fill="${on ? '#ffd43b' : '#495057'}" opacity="${on ? 0.5 + on / 2 : 1}" stroke="#111" stroke-width="2"/><rect x="${x + 38}" y="310" width="16" height="16" fill="${on ? '#ffd43b' : '#495057'}" opacity="${on ? 0.5 + on / 2 : 1}" stroke="#111" stroke-width="2"/></g>`; };
    const cable = `M300 230 L420 168 Q525 205 640 168 L790 230`;
    const svg = `<text x="40" y="60" class="bt">Lleva ${fmtv(v.P / 1000, 0)} kW al pueblo por una línea de ${fmtv(v.Rl, 0)} Ω</text>
      <g><rect x="40" y="200" width="130" height="130" rx="8" fill="#868e96" stroke="#111" stroke-width="3"/><rect x="60" y="120" width="34" height="80" fill="#495057" stroke="#111" stroke-width="3"/><circle cx="77" cy="100" r="14" fill="#dee2e6" opacity=".8"/><circle cx="95" cy="80" r="18" fill="#dee2e6" opacity=".6"/><text x="105" y="275" class="cl" fill="#fff">⚡</text><text x="105" y="360" class="cl">Central</text></g>
      ${wire([[170, 260], [245, 260]], '#868e96')}
      ${vi ? trafo(300, 250, 'Transformador', `sube de 230 V a ${fmtv(Vt, 0)} V`) : `<text x="300" y="320" class="jl">(sin transformador)</text>`}
      ${tower(420)}${tower(640)}
      <path d="${cable}" fill="none" stroke="${hot}" stroke-width="${8 + k * 10}" stroke-linecap="round" opacity="${0.35 + k * 0.3}"/>
      <path d="${cable}" fill="none" stroke="${hot}" stroke-width="5" stroke-linecap="round"/>
      ${vi ? '' : wire([[245, 260], [300, 260], [300, 232]], '#868e96') + wire([[790, 232], [790, 260], [845, 260]], '#868e96')}
      ${k > 0.45 && Pl >= v.X ? [470, 530, 590].map((x, i) => `<text x="${x}" y="${150 - (i % 2) * 14}" class="cl">${k > 0.75 ? '🔥' : '♨'}</text>`).join('') : ''}
      ${vi ? trafo(790, 250, 'Transformador', `baja de ${fmtv(Vt, 0)} V a 230 V`) : ''}
      ${wire([[845, 260], [915, 260]], '#868e96')}
      ${[0, 1, 2].map(i => house(915 + i * 82, i)).join('')}<text x="1037" y="375" class="cl">Pueblo</text>
      <text x="40" y="430" class="cl" text-anchor="start">Tensión de transporte:</text>
      ${VOPTS.map((x, i) => chip('v:' + i, fmtv(x, 0) + ' V', i === vi, 40 + i * 175, 445, 160)).join('')}
      <rect x="40" y="520" width="1110" height="130" rx="14" fill="${ok ? '#d3f9d8' : '#ffe3e3'}" stroke="#111" stroke-width="3"/>
      <text x="70" y="560" class="sm" style="font-size:22px">Se pierden en la línea, calentando el cable: <tspan font-weight="800">${fmtv(Pl, 0)} W</tspan></text>
      <text x="70" y="596" class="sm" style="font-size:22px">Llegan al pueblo: ${Pdel <= 0 ? 'nada: ¡se pierde todo por el camino!' : fmtv(Pdel / 1000, 1) + ' kW de ' + fmtv(v.P / 1000, 0) + ' kW'}</text>
      <text x="70" y="632" class="sm" style="font-size:22px">Objetivo: perder menos de ${fmtv(v.X, 0)} W  →  ${ok ? '✔ conseguido' : '✖ todavía no'}</text>`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) { if (a.startsWith('v:')) st.vi = +a.slice(2); },
};
export const redLoss = (v, vi) => { const I = v.P / VOPTS[vi]; return I * I * v.Rl; };
export { VOPTS };

const RAILS = [['cpu', 'Procesador (CPU)', '12', 'La CPU se alimenta de 12 V (la placa la baja luego a ~1 V).'], ['gpu', 'Tarjeta gráfica', '12', 'La gráfica tira de 12 V: es lo que más consume.'], ['vent', 'Ventilador', '12', 'Los ventiladores van a 12 V.'], ['hdd', 'Motor del disco duro', '12', 'Los motores van a 12 V.'], ['usb', 'Puertos USB', '5', 'El USB es de 5 V.'], ['ssd', 'SSD M.2', '33', 'El SSD M.2 va a 3,3 V.']];
PUZZLES.railes = {
  title: 'Banco de trabajo · ¿Qué come cada componente?', noMeter: true,
  build(v, st) {
    st.placed = st.placed || {};
    const left = RAILS.filter(x => !st.placed[x[0]]);
    const R = [['12', '12 V', '#fab005'], ['5', '5 V', '#e03131'], ['33', '3,3 V', '#f76707']];
    const svg = `<text x="40" y="60" class="bt">La fuente da 3 tensiones de continua. Lleva cada componente a la suya</text>
      ${left.map((x, i) => card('i:' + x[0], 40 + (i % 3) * 375, 85 + Math.floor(i / 3) * 85, 355, 70, x[1], { sel: st.sel === x[0] })).join('')}
      ${R.map(([k, lab, col], i) => `<g class="act" data-a="b:${k}"><rect x="${40 + i * 375}" y="270" width="355" height="380" rx="16" fill="#fff8e7" stroke="${col}" stroke-width="8"/><rect x="${40 + i * 375}" y="270" width="355" height="60" rx="14" fill="${col}"/><text x="${217 + i * 375}" y="312" class="big" fill="#111">${lab}</text>
        ${RAILS.filter(x => st.placed[x[0]] === k).map((x, j) => `<text x="${60 + i * 375}" y="${370 + j * 36}" class="sm">✔ ${x[1]}</text>`).join('')}</g>`).join('')}`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) {
    st.placed = st.placed || {};
    if (a.startsWith('i:')) { st.sel = a.slice(2); return; }
    if (a.startsWith('b:') && st.sel) { const it = RAILS.find(x => x[0] === st.sel); st.sel = null; if (it[2] === a.slice(2)) { st.placed[it[0]] = it[2]; return { ok: '✔ ' + it[3] }; } return { error: '✖ No: ' + it[3] }; }
  },
};

// Conector ATX de 24 pines (estándar). Fila 1: pines 1-12; fila 2: 13-24
export const ATX_PINS = { 1: '33', 2: '33', 3: 'gnd', 4: '5', 5: 'gnd', 6: '5', 7: 'gnd', 8: 'pwrok', 9: 'sb', 10: '12', 11: '12', 12: '33', 13: '33', 14: 'm12', 15: 'gnd', 16: 'pson', 17: 'gnd', 18: 'gnd', 19: 'gnd', 20: 'nc', 21: '5', 22: '5', 23: '5', 24: 'gnd' };
const PINCOL = { '33': '#f76707', gnd: '#212529', '5': '#e03131', pwrok: '#adb5bd', sb: '#9c36b5', '12': '#fab005', m12: '#1c7ed6', pson: '#2f9e44', nc: '#f8f9fa' };
PUZZLES.atx = {
  title: 'Banco de trabajo · Probador de fuentes ATX',
  build(v, st) {
    const f = v.fuentes[st.f || 'A'], on = !!st.on;
    const pins = Object.entries(ATX_PINS).map(([n, fn]) => { n = +n; const row = n <= 12 ? 0 : 1, col = row ? n - 13 : n - 1; return { n, fn, x: 140 + col * 52, y: 300 + row * 90 }; });
    const svg = `<text x="40" y="60" class="bt">Conector de 24 pines de la fuente, en el probador</text>
      ${Object.keys(v.fuentes).map((k, i) => chip('f:' + k, v.fuentes[k].name, (st.f || 'A') === k, 40 + i * 260, 90, 245)).join('')}
      ${chip('on', on ? 'Probador: ENCENDIDO' : 'Probador: APAGADO', on, 330, 90, 280)}
      <text x="40" y="200" class="sm">El probador une el cable verde (PS_ON) con masa, como hace la placa al pulsar el botón.</text>
      <g transform="translate(754 250)"><rect x="0" y="0" width="72" height="190" rx="10" fill="#212529" stroke="#111" stroke-width="3"/><text x="36" y="-10" class="jl">luces</text>
        ${[['+12', on && f['12'] > 1], ['+5', on && f['5'] > 1], ['+3,3', on && f['33'] > 1], ['5VSB', f.sb > 1], ['PG', on && f['12'] > 1 && f['5'] > 1]].map(([l, lit], i) => `<circle cx="18" cy="${24 + i * 34}" r="9" fill="${lit ? '#51cf66' : '#495057'}" stroke="#111" stroke-width="2"/>${lit ? `<circle cx="18" cy="${24 + i * 34}" r="15" fill="#51cf66" opacity=".35"/>` : ''}<text x="32" y="${29 + i * 34}" class="jl" text-anchor="start" fill="#fff" style="font-size:13px">${l}</text>`).join('')}</g>
      <rect x="105" y="250" width="640" height="190" rx="14" fill="#f1f3f5" stroke="#111" stroke-width="4"/><text x="425" y="470" class="cl">Pin 1 arriba a la izquierda · pin 13 abajo a la izquierda</text>
      ${pins.map(p => `<rect x="${p.x - 20}" y="${p.y - 20}" width="40" height="40" rx="6" fill="${PINCOL[p.fn]}" stroke="#111" stroke-width="2"/>${term('p' + p.n, p.x, p.y, '')}<text x="${p.x}" y="${p.n <= 12 ? p.y - 27 : p.y + 37}" class="jl">${p.n}</text>`).join('')}
      <g transform="translate(40 520)"><text x="0" y="0" class="sm">Colores:</text>${[['12', '12 V'], ['5', '5 V'], ['33', '3,3 V'], ['sb', '5VSB'], ['m12', '−12 V'], ['pson', 'PS_ON'], ['pwrok', 'PWR_OK'], ['gnd', 'masa (COM)'], ['nc', 'sin uso']].map(([k, l], i) => `<rect x="${(i % 5) * 150}" y="${18 + Math.floor(i / 5) * 40}" width="24" height="24" fill="${PINCOL[k]}" stroke="#111" stroke-width="2"/><text x="${(i % 5) * 150 + 32}" y="${37 + Math.floor(i / 5) * 40}" class="sm">${l}</text>`).join('')}</g>`;
    const elems = [{ t: 'V', p: 'sb', n: 'gnd', v: f.sb, rint: 0.05 }];
    if (on) { elems.push({ t: 'V', p: 'n12', n: 'gnd', v: f['12'], rint: 0.01 }, { t: 'V', p: 'n5', n: 'gnd', v: f['5'], rint: 0.01 }, { t: 'V', p: 'n33', n: 'gnd', v: f['33'], rint: 0.01 }, { t: 'V', p: 'gnd', n: 'm12', v: 12 * (f['12'] > 1 ? 1 : 0), rint: 0.1 }, { t: 'V', p: 'pwrok', n: 'gnd', v: f.ok ? 5 : 0, rint: 1000 }, { t: 'R', a: 'pson', b: 'gnd', r: 0.01 }); }
    else elems.push({ t: 'V', p: 'pson', n: 'gnd', v: 5, rint: 1000 });
    const map = { '12': 'n12', '5': 'n5', '33': 'n33', gnd: 'gnd', sb: 'sb', m12: 'm12', pson: 'pson', pwrok: 'pwrok', nc: 'nc' };
    return { svg, elems, node: t => t && t[0] === 'p' ? map[ATX_PINS[+t.slice(1)]] : null };
  },
  act(a, st) { if (a.startsWith('f:')) { st.f = a.slice(2); st.on = false; } if (a === 'on') st.on = !st.on; },
};

const CONS = [['c24', '24 pines (20+4)', 'atx24'], ['ceps', 'EPS 4+4 pines', 'eps'], ['cpcie', 'PCIe 6+2 pines', 'pcie'], ['csata', 'SATA (plano, en L)', 'sata'], ['cmolex', 'Molex 4 pines', null]];
PUZZLES.conectores = {
  title: 'Banco de trabajo · Cada cable a su sitio', noMeter: true,
  build(v, st) {
    st.done = st.done || {};
    const sock = (id, x, y, w, h, lab) => { const ok = Object.values(st.done).includes(id); return `<g class="act" data-a="s:${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${ok ? '#51cf66' : '#212529'}" stroke="${ok ? '#2b8a3e' : '#ffd43b'}" stroke-width="4"/><text x="${x + w / 2}" y="${y + h + 26}" class="cl" fill="#fff">${lab}${ok ? ' ✔' : ''}</text></g>`; };
    const svg = `<text x="40" y="60" class="bt">Elige un conector de la fuente y luego su hueco</text>
      ${CONS.filter(c => !st.done[c[0]]).map((c, i) => card('c:' + c[0], 40, 90 + i * 100, 300, 80, c[1], { sel: st.sel === c[0] })).join('')}
      <rect x="380" y="90" width="500" height="560" rx="16" fill="#2b8a3e" stroke="#111" stroke-width="4"/><text x="630" y="635" class="cl" fill="#fff">Placa base</text>
      ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${400 + i * 8} 640 V${560 - i * 10} H${545 - i * 6} V${300 + i * 6}" fill="none" stroke="#69db7c" stroke-width="2" opacity=".6"/>`).join('')}
      ${[0, 1, 2, 3].map(i => `<rect x="${728 + i * 16}" y="150" width="9" height="250" rx="2" fill="#212529"/><rect x="${726 + i * 16}" y="146" width="13" height="10" fill="#f8f9fa"/><rect x="${726 + i * 16}" y="394" width="13" height="10" fill="#f8f9fa"/>`).join('')}<text x="752" y="425" class="jl" fill="#fff">RAM</text>
      ${[[540, 320], [560, 320], [580, 320], [700, 320], [720, 330], [450, 300], [470, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#868e96" stroke="#111" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="3" fill="#ced4da"/>`).join('')}
      <rect x="440" y="580" width="60" height="40" rx="4" fill="#212529"/><rect x="520" y="585" width="40" height="30" rx="4" fill="#343a40"/>
      <rect x="560" y="150" width="140" height="140" fill="#adb5bd" stroke="#111" stroke-width="3"/><rect x="575" y="165" width="110" height="110" fill="#ced4da" stroke="#868e96" stroke-width="2"/><text x="630" y="225" class="cl">CPU</text>
      ${sock('eps', 410, 110, 110, 46, 'CPU 8 pines')}${sock('atx24', 800, 180, 50, 260, '24 pines')}
      <rect x="420" y="480" width="400" height="60" fill="#343a40" stroke="#111" stroke-width="3"/><text x="620" y="518" class="cl" fill="#fff">ranura de la gráfica</text>
      <rect x="910" y="330" width="260" height="140" rx="10" fill="#212529" stroke="#111" stroke-width="3"/><text x="1040" y="370" class="cl" fill="#fff">Tarjeta gráfica</text>${sock('pcie', 960, 390, 120, 40, 'PCIe')}
      <rect x="910" y="110" width="260" height="150" rx="10" fill="#495057" stroke="#111" stroke-width="3"/><text x="1040" y="150" class="cl" fill="#fff">SSD SATA</text>${sock('sata', 980, 175, 120, 30, 'SATA')}`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) {
    st.done = st.done || {};
    if (a.startsWith('c:')) { st.sel = a.slice(2); return; }
    if (a.startsWith('s:') && st.sel) {
      const c = CONS.find(x => x[0] === st.sel), s = a.slice(2); st.sel = null;
      if (c[2] === s) { st.done[c[0]] = s; return { ok: '✔ ' + c[1] + ' conectado. Entra sin forzar: así se sabe que es el suyo.' }; }
      if (!c[2]) return { error: '✖ El Molex es un conector antiguo (ventiladores y periféricos viejos): no va en ninguno de estos.' };
      if ((c[0] === 'ceps' && s === 'pcie') || (c[0] === 'cpcie' && s === 'eps')) return { error: '✖ ¡Cuidado! El EPS de la CPU y el PCIe de la gráfica se parecen, pero no son iguales: forzarlo puede quemar la placa o la gráfica.' };
      return { error: '✖ Ese no encaja: fíjate en la forma y en el número de pines. Nunca se fuerza un conector.' };
    }
  },
};

PUZZLES.tierra = {
  title: 'Banco de trabajo · La lavadora que da calambre (simulación)', noMeter: true,
  build(v, st) {
    const Ib = 230 / 1000, Ie = 230 / v.Rt;
    let info = 'Elige una prueba.';
    if (st.res === 'body') info = `Sin tierra, la corriente pasa por el maniquí: 230 ÷ 1.000 Ω = ${fmtv(Ib * 1000, 0)} mA. El ID salta (≥ 30 mA) en milésimas: susto, pero protegido.`;
    if (st.res === 'earth') info = `Con tierra, la corriente se va por el cable verde-amarillo: 230 ÷ ${v.Rt} Ω = ${fmtv(Ie, 1)} A. El ID salta al instante, antes de que nadie toque.`;
    const svg = `<text x="40" y="60" class="bt">Avería: la fase toca la carcasa metálica de la lavadora</text>
      <rect x="120" y="150" width="260" height="300" rx="16" fill="#f1f3f5" stroke="#111" stroke-width="4"/><circle cx="250" cy="300" r="80" fill="#a5d8ff" stroke="#868e96" stroke-width="12"/><text x="250" y="190" class="big" fill="#e03131">⚡</text>
      <text x="250" y="480" class="cl">carcasa con tensión</text>
      <g transform="translate(520 150)"><rect x="0" y="0" width="180" height="120" rx="14" fill="#fff" stroke="#111" stroke-width="4"/><text x="90" y="-12" class="cl">Enchufe de la lavadora</text>
        ${[['marron', '#7b4a1e', 'fase'], ['azul', '#1c7ed6', 'neutro'], ['tierra', '#9ccc32', 'tierra']].map(([k, c, l], i) => `<g class="act" data-a="col:${k}"><rect x="${20 + i * 55}" y="40" width="34" height="60" rx="6" fill="${c}" stroke="#111" stroke-width="3" ${k === 'tierra' ? 'stroke-dasharray="6 3"' : ''}/>${k === 'tierra' && st.colOk ? `<text x="${37 + i * 55}" y="146" class="jl">tierra</text>` : ''}</g>`).join('')}</g>
      ${st.wire ? wire([[380, 380], [610, 380], [610, 560]], '#9ccc32') + wire([[610, 380], [667, 380], [667, 270]], '#9ccc32') : wire([[380, 380], [405, 400], [418, 440]], '#9ccc32') + `<circle cx="418" cy="442" r="6" fill="#c92a2a"/><path d="M528 520 L426 450" stroke="#c92a2a" stroke-width="2" stroke-dasharray="5 4" fill="none"/><text x="610" y="535" class="cl" fill="#c92a2a">cable de tierra suelto</text>`}
      <g><path d="M590 560 l20 60 l20 -60z" fill="#868e96" stroke="#111" stroke-width="3"/><text x="610" y="645" class="cl">pica de tierra (${v.Rt} Ω)</text></g>
      <g transform="translate(${st.res === 'body' ? 450 : 860} 230)"><circle cx="60" cy="20" r="22" fill="#ffd8a8" stroke="#111" stroke-width="3"/><rect x="38" y="44" width="44" height="90" rx="12" fill="#ffd43b" stroke="#111" stroke-width="3"/><line x1="38" y1="70" x2="${st.res === 'body' ? -70 : 0}" y2="70" stroke="#ffd8a8" stroke-width="12" stroke-linecap="round"/><line x1="48" y1="134" x2="40" y2="210" stroke="#111" stroke-width="10"/><line x1="72" y1="134" x2="80" y2="210" stroke="#111" stroke-width="10"/>${st.res === 'body' ? '<text x="100" y="170" class="cl" text-anchor="start">maniquí de pruebas</text><text x="100" y="195" class="jl" text-anchor="start">(suelo mojado: 1.000 Ω)</text>' : '<text x="60" y="240" class="cl">maniquí de pruebas</text><text x="60" y="265" class="jl">(suelo mojado: 1.000 Ω)</text>'}</g>
      ${chip('touch', 'Que el maniquí toque la carcasa', st.res === 'body', 790, 520, 380)}
      ${chip('wire', st.wire ? 'Tierra conectada ✔' : 'Conectar el cable de tierra', st.wire, 790, 580, 380)}
      <rect x="40" y="520" width="420" height="130" rx="14" fill="#fff8e7" stroke="#111" stroke-width="3"/>
      <foreignObject x="55" y="530" width="395" height="115"><div xmlns="http://www.w3.org/1999/xhtml" style="font:600 16px Inter,sans-serif;color:#111">${info}</div></foreignObject>`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) {
    if (a.startsWith('col:')) { if (a === 'col:tierra') { st.colOk = true; return { ok: '✔ Verde y amarillo: la tierra.' }; } return { error: a === 'col:marron' ? '✖ El marrón es la fase.' : '✖ El azul es el neutro.' }; }
    if (a === 'touch') { if (st.wire) return { error: 'Con la tierra conectada, el ID ya ha saltado: no queda tensión que tocar.' }; st.res = 'body'; st.bodyDone = true; }
    if (a === 'wire') { if (!st.colOk) return { error: 'Primero identifica cuál es el cable de tierra en el enchufe.' }; st.wire = true; st.res = 'earth'; st.earthDone = true; }
  },
};

PUZZLES.trampa = {
  title: 'Banco de trabajo · La trampa (simulación con maniquí)', noMeter: true,
  build(v, st) {
    const c = st.caso;
    const va = c ? 230 : 0, vuelve = c === 'fn' ? 230 : 0, fuga = va - vuelve;
    const svg = `<text x="40" y="60" class="bt">Maniquí de pruebas subido a un taburete de plástico (aislado del suelo)</text>
      <rect x="120" y="150" width="200" height="120" rx="12" fill="#fff" stroke="#111" stroke-width="4"/><text x="220" y="140" class="cl">portalámparas sin bombilla</text>
      <circle cx="180" cy="210" r="18" fill="#7b4a1e" stroke="#111" stroke-width="3"/><text x="180" y="300" class="cl">fase</text>
      <circle cx="260" cy="210" r="18" fill="#1c7ed6" stroke="#111" stroke-width="3"/><text x="260" y="300" class="cl">neutro</text>
      <rect x="120" y="380" width="40" height="270" fill="#adb5bd" stroke="#111" stroke-width="3"/><text x="140" y="370" class="cl">tubería (tierra)</text>
      <g transform="translate(420 200)"><circle cx="80" cy="20" r="24" fill="#ffd8a8" stroke="#111" stroke-width="3"/><rect x="56" y="46" width="48" height="110" rx="12" fill="#ffd43b" stroke="#111" stroke-width="3"/>
        <line x1="56" y1="70" x2="${c ? -230 : 0}" y2="${c ? 10 : 70}" stroke="#ffd8a8" stroke-width="12" stroke-linecap="round"/>
        <line x1="104" y1="70" x2="${c === 'fn' ? -150 : c === 'ft' ? -280 : 140}" y2="${c === 'fn' ? 10 : c === 'ft' ? 260 : 70}" stroke="#ffd8a8" stroke-width="12" stroke-linecap="round"/>
        <line x1="66" y1="156" x2="60" y2="250" stroke="#111" stroke-width="10"/><line x1="94" y1="156" x2="100" y2="250" stroke="#111" stroke-width="10"/><rect x="30" y="250" width="100" height="20" fill="#e64980"/><rect x="45" y="270" width="12" height="90" fill="#e64980"/><rect x="103" y="270" width="12" height="90" fill="#e64980"/></g>
      ${chip('ft', 'Tocar fase y tubería', c === 'ft', 760, 150, 380)}${chip('fn', 'Tocar fase y neutro', c === 'fn', 760, 210, 380)}
      <rect x="760" y="300" width="380" height="250" rx="14" fill="#212529" stroke="#111" stroke-width="3"/>
      <text x="950" y="345" class="big" fill="#74c0fc" style="font-size:28px">Diferencial</text>
      <text x="790" y="395" class="sm" fill="#fff" style="fill:#fff;font-size:21px">Va: ${va} mA · Vuelve: ${vuelve} mA</text>
      <text x="790" y="435" class="sm" style="fill:#fff;font-size:21px">Fuga = va − vuelve = ${fuga} mA</text>
      <text x="790" y="485" class="sm" style="fill:${!c ? '#adb5bd' : fuga >= 30 ? '#51cf66' : '#ff6b6b'};font-size:22px;font-weight:700">${!c ? '—' : fuga >= 30 ? '✔ SALTA: protegido' : '✖ NO SALTA: ¡peligro!'}</text>
      <text x="790" y="525" class="sm" style="fill:#adb5bd;font-size:16px">Por el maniquí: ${c ? '230 mA' : '0'} · PIA: no salta</text>`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) { if (a === 'ft' || a === 'fn') { st.caso = a; st['did_' + a] = true; } },
};

PUZZLES.solar = {
  title: 'Banco de trabajo · Placas en el tejado', noMeter: true,
  build(v, st) {
    const n = st.n || 4, h = st.hour ?? 12, kWp = n * v.Wp / 1000, A = kWp * v.sol / 7.64;
    const prod = x => (x >= 8 && x <= 20) ? A * Math.sin(Math.PI * (x - 8) / 12) : 0;
    const g2 = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));
    const cons = x => 0.25 + 0.9 * g2(x, 8.5, 1.2) + 1.4 * g2(x, 21, 1.6) + 0.5 * g2(x, 14, 1.0);
    const X = x => 492 + x * 27, Y = y => 600 - y * 100;
    const line = f => Array.from({ length: 97 }, (_, i) => `${X(i / 4)},${Y(f(i / 4))}`).join(' ');
    const svg = `<text x="40" y="60" class="bt">Tejado del bloque · placas de ${v.Wp} Wp · ${v.zona}: ${fmtv(v.sol, 1)} h de sol al día</text>
      ${Array.from({ length: n }, (_, i) => `<rect x="${40 + (i % 5) * 78}" y="${100 + Math.floor(i / 5) * 110}" width="70" height="100" fill="#1d3557" stroke="#a8dadc" stroke-width="3"/>`).join('')}
      ${chip('n-', '− placa', false, 40, 340, 120)}${chip('n+', '+ placa', false, 170, 340, 120)}${chip('ok', st.confirmed ? `✔ ${n} placas` : 'Confirmar', !!st.confirmed, 300, 340, 150)}
      <text x="40" y="420" class="sm">En serie: unos ${n * 30} V de continua</text><text x="40" y="445" class="sm">→ inversor → 230 V~</text>
      <text x="40" y="480" class="sm" style="font-size:22px;font-weight:700">${n} placas</text>
      <rect x="460" y="90" width="710" height="530" rx="12" fill="#fff8e7" stroke="#111" stroke-width="3"/>
      ${[0, 6, 12, 18, 24].map(x => `<text x="${X(x)}" y="640" class="jl">${x} h</text><line x1="${X(x)}" y1="140" x2="${X(x)}" y2="600" stroke="#dee2e6"/>`).join('')}
      ${[0, 1, 2, 3, 4].map(k => `<text x="${X(0) - 4}" y="${Y(k) + 5}" class="jl" text-anchor="end">${k}</text><line x1="${X(0)}" y1="${Y(k)}" x2="${X(24)}" y2="${Y(k)}" stroke="#eee"/>`).join('')}<text x="${X(0) - 4}" y="${Y(4.6)}" class="jl" text-anchor="end">kW</text>
      <polygon points="${X(0)},${Y(0)} ${line(prod)} ${X(24)},${Y(0)}" fill="#ffd43b" opacity=".35"/>
      <polyline points="${line(prod)}" fill="none" stroke="#f59f00" stroke-width="5"/><polyline points="${line(cons)}" fill="none" stroke="#1c7ed6" stroke-width="4" stroke-dasharray="10 6"/>
      <text x="530" y="125" class="sm" fill="#f59f00" style="fill:#e67700;font-weight:700">— producción</text><text x="720" y="125" class="sm" style="fill:#1c7ed6;font-weight:700">- - consumo de la casa</text>
      <line x1="${X(h)}" y1="140" x2="${X(h)}" y2="600" stroke="#e03131" stroke-width="3"/>
      ${chip('h-', '◀ hora', false, 40, 520, 120)}${chip('h+', 'hora ▶', false, 170, 520, 120)}
      <text x="40" y="610" class="sm" style="font-size:20px">${String(h).padStart(2, '0')}:00 · producen ${fmtv(prod(h), 2)} kW ${prod(h) === 0 ? '(¡no hay sol!)' : ''}</text>`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) {
    const n = st.n || 4;
    if (a === 'n-' && !st.confirmed) st.n = Math.max(4, n - 1);
    if (a === 'n+' && !st.confirmed) st.n = Math.min(10, n + 1);
    if (a === 'ok') { st.n = n; st.confirmed = true; }
    if (a === 'h-') st.hour = ((st.hour ?? 12) + 23) % 24;
    if (a === 'h+') st.hour = ((st.hour ?? 12) + 1) % 24;
  },
};

// Valor eficaz: ¿con cuántos voltios de continua calienta igual una estufa que con el enchufe?
PUZZLES.eficaz = {
  title: 'Banco de trabajo · 325 V o 230 V (simulación)', noMeter: true,
  build(v, st) {
    if (st.vdc == null) st.vdc = v.v0;
    const R = 230 * 230 / v.P0, Pac = v.P0, Pdc = st.vdc * st.vdc / R;
    const glow = p => Math.max(0, Math.min(1, p / (Pac * 1.6)));
    const heater = (x, p, lab, sub) => { const k = glow(p); return `<g><rect x="${x}" y="300" width="300" height="190" rx="18" fill="#495057" stroke="#111" stroke-width="4"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${x + 30}" y="${325 + i * 40}" width="240" height="16" rx="8" fill="rgb(${Math.round(90 + 165 * k)},${Math.round(60 + 80 * k * k)},${Math.round(50 * (1 - k))})"/>`).join('')}
      ${k > 0.3 ? `<rect x="${x - 10}" y="290" width="320" height="210" rx="24" fill="#ff922b" opacity="${(k - 0.3) * 0.5}"/>` : ''}
      <text x="${x + 150}" y="530" class="cl">${lab}</text><text x="${x + 150}" y="560" class="sm" text-anchor="middle">${sub}</text>
      <text x="${x + 150}" y="600" class="big" style="font-size:28px">${fmtv(p, 0)} W</text></g>`; };
    const sine = Array.from({ length: 81 }, (_, i) => `${80 + i * 5},${180 - Math.sin(i / 80 * Math.PI * 4) * 75}`).join(' ');
    const yE = 180 - 75 * 230 / 325;
    const svg = `<text x="40" y="60" class="bt">Dos estufas iguales. Haz que la B caliente lo mismo que la A</text>
      <polyline points="${sine}" fill="none" stroke="#e8590c" stroke-width="5"/>
      <line x1="80" y1="105" x2="480" y2="105" stroke="#c92a2a" stroke-width="2" stroke-dasharray="8 6"/><text x="490" y="111" class="sm" fill="#c92a2a">pico: 325 V (solo un instante)</text>
      <line x1="80" y1="${yE}" x2="480" y2="${yE}" stroke="#2f9e44" stroke-width="3"/><text x="490" y="${yE + 6}" class="sm" fill="#2f9e44">¿eficaz?</text>
      <line x1="660" y1="${180 - 75 * st.vdc / 325}" x2="1060" y2="${180 - 75 * st.vdc / 325}" stroke="#1c7ed6" stroke-width="5"/><text x="860" y="${170 - 75 * st.vdc / 325}" class="cl" fill="#1c7ed6">${fmtv(st.vdc, 0)} V de continua</text>
      <line x1="660" y1="180" x2="1060" y2="180" stroke="#adb5bd" stroke-width="2"/><line x1="80" y1="180" x2="480" y2="180" stroke="#adb5bd" stroke-width="2"/>
      ${heater(130, Pac, 'Estufa A', 'enchufe: alterna, 230 V~')}${heater(720, Pdc, 'Estufa B', 'continua: ' + fmtv(st.vdc, 0) + ' V⎓')}
      ${[['-50', '−50 V'], ['-10', '−10 V'], ['10', '+10 V'], ['50', '+50 V']].map(([d, l], i) => chip('d:' + d, l, false, 640 + i * 135, 220, 125)).join('')}
      ${(() => { // termómetro de calor: la barra de B frente a la marca de A
        const H = 200, top = 300, hA = H * Math.min(1, Pac / (Pac * 1.6)), hB = H * Math.min(1, Pdc / (Pac * 1.6)), same = Math.abs(Pdc - Pac) / Pac < 0.03;
        return `<g><text x="${590}" y="${top - 10}" class="jl">calor</text><rect x="570" y="${top}" width="40" height="${H}" rx="10" fill="#fff" stroke="#111" stroke-width="3"/>
          <rect x="574" y="${top + H - hB}" width="32" height="${hB}" rx="6" fill="${same ? '#2f9e44' : Pdc > Pac ? '#e03131' : '#ff922b'}"/>
          <line x1="562" y1="${top + H - hA}" x2="618" y2="${top + H - hA}" stroke="#111" stroke-width="3" stroke-dasharray="6 4"/><text x="556" y="${top + H - hA + 5}" class="jl" text-anchor="end">A</text>
          <text x="590" y="${top + H + 26}" class="jl" fill="${same ? '#2b8a3e' : '#c92a2a'}">${same ? '✔ igual' : Pdc > Pac ? 'B calienta más' : 'B calienta menos'}</text></g>`; })()}`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) { if (a.startsWith('d:')) st.vdc = Math.max(0, Math.min(400, st.vdc + +a.slice(2))); },
};


// =====================================================================
// Minijuego: «Cierra el circuito». Placa de prácticas con trozos de cable: gíralos (clic) hasta que la
// corriente salga del + de la pila, pase por la bombilla y vuelva al −.
// =====================================================================
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N, E, S, O
const CAB_LEVELS = [
  { W: 4, H: 3, path: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [2, 2], [1, 2], [0, 2]], bulb: 4 },
  { W: 5, H: 4, path: [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3], [3, 3], [2, 3], [2, 2], [1, 2], [0, 2], [0, 3]], bulb: 8 },
];
const dirTo = (a, b) => DIRS.findIndex(([dx, dy]) => a[0] + dx === b[0] && a[1] + dy === b[1]);
const conns = (kind, rot) => (kind === 'I' ? [0, 2] : [0, 1]).map(d => (d + rot) % 4);
function cabLevel(i) {
  const L = CAB_LEVELS[i], tiles = {};
  let seed = 7 + i * 31; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  L.path.forEach((c, k) => {
    const a = k === 0 ? 3 : dirTo(c, L.path[k - 1]), b = k === L.path.length - 1 ? 3 : dirTo(c, L.path[k + 1]);
    const kind = (a + 2) % 4 === b ? 'I' : 'L';
    let sol = 0; for (let r = 0; r < 4; r++) { const s = conns(kind, r); if (s.includes(a) && s.includes(b)) { sol = r; break; } }
    tiles[c.join(',')] = { kind, sol, rot: kind === 'I' ? (sol + 1) % 4 : (sol + 1 + Math.floor(rnd() * 3)) % 4, bulb: k === L.bulb };
  });
  for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) if (!tiles[x + ',' + y]) tiles[x + ',' + y] = { kind: rnd() < 0.5 ? 'I' : 'L', rot: Math.floor(rnd() * 4), decoy: true };
  return tiles;
}
function cabTrace(L, tiles) {
  let cell = [0, 0], inDir = 3; const seen = [];
  for (let n = 0; n < 60; n++) {
    const t = tiles[cell.join(',')]; if (!t) break;
    const c = conns(t.kind, t.rot); if (!c.includes(inDir)) break;
    seen.push(cell.join(','));
    const out = c.find(d => d !== inDir), nx = [cell[0] + DIRS[out][0], cell[1] + DIRS[out][1]];
    if (nx[0] < 0 || nx[1] < 0 || nx[0] >= L.W || nx[1] >= L.H) {
      const ok = cell[0] === 0 && cell[1] === L.H - 1 && out === 3 && seen.includes(L.path[L.bulb].join(','));
      return { seen, ok };
    }
    cell = nx; inDir = (out + 2) % 4;
  }
  return { seen, ok: false };
}
PUZZLES.cables = {
  title: 'Banco de trabajo · Cierra el circuito (placa de prácticas)', noMeter: true,
  build(v, st) {
    st.lvl = st.lvl || 0; st.solved = st.solved || [];
    if (!st.tiles || st.tilesLvl !== st.lvl) { st.tiles = cabLevel(st.lvl); st.tilesLvl = st.lvl; }
    const L = CAB_LEVELS[st.lvl], S = 116, x0 = 330, y0 = 100 + (4 - L.H) * 40, tr = cabTrace(L, st.tiles), ok = tr.ok;
    if (ok) st.solved[st.lvl] = true;
    const cx = (x, y) => [x0 + x * S + S / 2, y0 + y * S + S / 2];
    let tilesSvg = '';
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
      const t = st.tiles[x + ',' + y], [px, py] = cx(x, y), on = tr.seen.includes(x + ',' + y), col = on ? (ok ? '#e8590c' : '#f08c00') : '#868e96';
      const segs = conns(t.kind, t.rot).map(d => `M${px} ${py} L${px + DIRS[d][0] * S / 2} ${py + DIRS[d][1] * S / 2}`).join(' ');
      tilesSvg += `<g class="act cab" data-a="r:${x},${y}"><rect x="${px - S / 2 + 4}" y="${py - S / 2 + 4}" width="${S - 8}" height="${S - 8}" rx="12" fill="#2b2f36" stroke="${on ? '#f08c00' : '#111'}" stroke-width="3"/>
        <path d="${segs}" stroke="#111" stroke-width="20" stroke-linecap="butt" fill="none"/><path d="${segs}" stroke="${col}" stroke-width="12" stroke-linecap="butt" fill="none"/>
        ${t.bulb ? bulb(px, py - 6, ok, 24) : `<circle cx="${px}" cy="${py}" r="9" fill="#adb5bd" stroke="#111" stroke-width="2"/>`}</g>`;
    }
    // pila a la izquierda: el + entra por la fila de arriba y el − por la de abajo
    const [ax, ay] = cx(0, 0), [bx, by] = cx(0, L.H - 1), px = 175;
    const pathD = `M${px} ${ay} L${ax} ${ay} ` + L.path.map(c => cx(...c).join(' ')).map(p => 'L' + p).join(' ') + ` L${px} ${by}`;
    const svg = `<text x="40" y="60" class="bt">Placa ${st.lvl + 1} de ${CAB_LEVELS.length}: gira los cables (clic) para cerrar el circuito</text>
      ${wire([[px, ay], [ax - S / 2, ay]])}${wire([[px, by], [bx - S / 2, by]], '#111')}
      <rect x="${px - 45}" y="${ay - 10}" width="90" height="${by - ay + 20}" rx="14" fill="#212529" stroke="#111" stroke-width="3"/><rect x="${px - 45}" y="${ay - 10}" width="90" height="${(by - ay + 20) * 0.7}" rx="14" fill="#e8590c"/>
      <text x="${px}" y="${ay + 22}" class="pmb">+</text><text x="${px}" y="${by + 2}" class="pmb">−</text><text x="${px}" y="${(ay + by) / 2 + 6}" class="cl" fill="#fff">4,5 V</text>
      ${tilesSvg}
      ${ok ? flow(pathD, 14, 7) : ''}
      <text x="40" y="${y0 + L.H * S + 40}" class="sm">${ok ? '✔ ¡Circuito cerrado! La corriente sale del +, pasa por la bombilla y vuelve al −.' : `Recorrido desde el +: ${tr.seen.length} trozo${tr.seen.length === 1 ? '' : 's'} conectado${tr.seen.length === 1 ? '' : 's'} (en naranja). Ojo: sobran trozos.`}</text>
      ${ok && st.lvl < CAB_LEVELS.length - 1 ? chip('next', 'Siguiente placa ▶', false, 860, 300, 260) : ''}
      ${ok && st.lvl === CAB_LEVELS.length - 1 ? `<text x="990" y="320" class="cl" fill="#2b8a3e">¡Las dos placas, hechas!</text>` : ''}`;
    return { svg, elems: [], node: t => t };
  },
  act(a, st) {
    if (a.startsWith('r:')) { const t = st.tiles[a.slice(2)]; if (t && !st.solved[st.lvl]) t.rot = (t.rot + 1) % 4; }
    if (a === 'next' && st.solved[st.lvl] && st.lvl < CAB_LEVELS.length - 1) { st.lvl++; st.tiles = null; }
    if (a === 'auto') for (const t of Object.values(st.tiles)) if (!t.decoy) t.rot = t.sol; // solo para las pruebas automáticas
  },
};
