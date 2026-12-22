// El banco de trabajo, sin dibujo: componentes, cables, instrumentos y progreso de la misión.
// La vista 3D y el autojugador de las pruebas usan exactamente las mismas acciones.
import { Net, R_WIRE } from './net.js';
import { DEFS } from './parts.js';
import { readNum } from './util.js';

export const COLORS = {
  rojo: '#d8433b', negro: '#3a3f4a', marron: '#8a5530', azul: '#3b8fe0', tierra: '#8ccf3f', gris: '#9aa3ad', amarillo: '#f0b92e', verde: '#2f9e62', naranja: '#ee7a2b', morado: '#9a63d6',
};

export class Bench {
  constructor(level) {
    this.level = level; this.mode = level.mode || 'dc'; this.hv = !!level.hv;
    this.parts = []; this.map = new Map(); this.wires = []; this.nextW = 1;
    this.t = 0; this.stage = 0; this.hold = 0; this.done = false; this.ready = true;
    this.meter = { on: !!level.meter, mode: level.meter === 'ohm' ? 'ohm' : 'v', red: null, black: null, val: null, stable: 0 };
    this.clampOn = null;
    this.listeners = []; this.hist = []; this.meas = []; this.clamps = []; this.fails = 0; this.hints = 0; this.answers = {};
    for (const [id, type, x, z, rot, props] of level.parts || []) this.addPart(id, type, x, z, rot, props);
    for (const w of level.wires || []) this.wire(w[0], w[1], w[2] || 'gris', { fixed: true, ...(w[3] || {}) });
    this.solve(1 / 60, 1 / 60);
  }
  on(fn) { this.listeners.push(fn); }
  emit(type, data = {}) {
    if (this.ghost) return;
    this.hist.push({ type, id: data.part?.id, t: this.t });
    if ((type === 'blow' || type === 'burn' || type === 'shock') && this.cur?.expect !== type) this.fails++;
    for (const f of this.listeners) f(type, data);
  }

  // ───── construcción ─────
  addPart(id, type, x, z, rot = 0, props = {}) {
    const def = DEFS[type]; if (!def) throw new Error('Componente desconocido: ' + type);
    const p = { id, type, x, z, rot, name: def.name, ...props, st: {} };
    if (def.slider && p[def.slider.key] === undefined) p[def.slider.key] = def.slider.min;
    def.init?.(p);
    this.parts.push(p); this.map.set(id, p); this.net = null;
    return p;
  }
  removePart(id) {
    this.wires = this.wires.filter(w => !w.a.startsWith(id + '.') && !w.b.startsWith(id + '.'));
    this.parts = this.parts.filter(p => p.id !== id); this.map.delete(id); this.net = null;
    for (const k of ['red', 'black']) if (this.meter[k]?.startsWith(id + '.')) this.meter[k] = null;
  }
  part(id) { return this.map.get(id); }
  hasTerm(t) { const [p, k] = split(t); return !!this.map.get(p) && k in DEFS[this.map.get(p).type].terms; }

  // ───── acciones del jugador ─────
  /** Une dos bornes. Devuelve el cable o null si no se puede. */
  wire(a, b, color = 'rojo', extra = {}) {
    if (a === b || !this.hasTerm(a) || !this.hasTerm(b)) return null;
    if (this.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) return null;
    if (!extra.fixed) {
      if (this.liveEdit(a, b)) return null;
      const ka = this.kind(a), kb = this.kind(b);
      if (ka || kb) {
        if (ka !== kb) { this.emit('msg', { text: 'Ese conector no encaja ahí: fíjate en la forma. Forzarlo rompe la placa.' }); this.emit('misfit'); return null; }
        if (this.wires.some(w => [w.a, w.b].includes(b) || [w.a, w.b].includes(a))) return null;
      }
    }
    const w = { id: this.nextW++, a, b, color, i: 0, ...extra };
    this.wires.push(w); this.net = null;
    if (!extra.fixed) this.emit('wire', { wire: w });
    return w;
  }
  kind(t) { const [id, k] = split(t), p = this.map.get(id), d = DEFS[p.type]; return d.kinds?.[k] || d.kindOf?.(p) || null; }
  cut(id) {
    const w = this.wires.find(w => w.id === id);
    if (!w || (w.fixed && !w.cuttable) || this.liveEdit(w.a, w.b)) return false;
    this.wires = this.wires.filter(q => q !== w); this.net = null;
    if (this.clampOn === id) this.clampOn = null;
    this.emit('cut', { wire: w });
    return true;
  }
  /** A 230 V no se toca ningún cable con corriente. */
  liveEdit(...terms) {
    if (!this.hv || this.ghost) return false;
    for (const t of terms) { const [id, k] = split(t), p = this.map.get(id), T = DEFS[p.type].terms;
      // En lo que tiene entrada y salida (PIA, diferencial…) cada lado cuenta por separado: con la palanca bajada, abajo no hay tensión.
      const side = T.L2 ? (k.endsWith('2') ? ['L2', 'N2'] : ['L', 'N']) : Object.keys(T);
      if (side.some(q => Math.abs(this.v(id + '.' + q)) > 50)) { this.emit('shock', { part: p, edit: true }); return true; } }
    return false;
  }
  isLive(p) { return Object.keys(DEFS[p.type].terms).some(k => Math.abs(this.v(p.id + '.' + k)) > 50); }
  click(id) { const p = this.map.get(id); if (p) DEFS[p.type].click?.(p, this); }
  /** Cambia una propiedad ajustable (calibre de un PIA, sección de un cable, mando de una fuente…). */
  set(id, key, val) {
    const p = this.map.get(id); if (!p) return;
    if (this.hv && DEFS[p.type].opts?.includes(key) && this.isLive(p)) { this.emit('shock', { part: p, edit: true }); return; }
    p[key] = val; this.emit('set', { part: p });
  }
  probe(which, term) { this.meter[which] = term; this.meter.stable = 0; }
  setMeter(mode) { this.meter.mode = mode; this.meter.stable = 0; }
  clampTo(id) { this.clampOn = id; const w = this.wires.find(w => w.id === id); if (w) this.clamps.push(w); }

  // ───── cálculo ─────
  build() {
    const N = this.net = new Net();
    for (const p of this.parts) { p._n = {}; for (const k in DEFS[p.type].terms) p._n[k] = N.node(p.id + '.' + k); p._nf = k => p._n[k]; }
    N.alloc();
    this.nl = this.parts.some(p => DEFS[p.type].nl);
  }
  assemble(N, E) {
    N.clear();
    for (const p of this.parts) DEFS[p.type].stamp?.(N, p, p._nf, E);
    for (const w of this.wires) N.G(N.idx.get(w.a), N.idx.get(w.b), 1 / R_WIRE);
  }
  solve(dt, real) {
    if (!this.net) { const old = this.net; this.build(); }
    const N = this.net, E = this.env = { dt, real, t: this.t, wave: this.mode === 'wave', what: this.ghost, first: true };
    for (let it = 0; it < 40; it++) {
      N.dirty = false; this.assemble(N, E); E.first = false;
      if (it && !N.dirty) break;
      N.solve();
      if (!this.nl) break;
    }
    for (const w of this.wires) w.i = (N.x[N.idx.get(w.a)] - N.x[N.idx.get(w.b)]) / R_WIRE;
    for (const p of this.parts) DEFS[p.type].post?.(p, k => N.x[p._n[k]], this, E);
  }
  v(term) { const i = this.net?.idx.get(term); return i === undefined ? 0 : this.net.x[i]; }

  step(real) {
    real = Math.min(real, 0.05);
    if (this.mode === 'wave') {
      const { dt, speed } = this.level.wave; this.acc = (this.acc || 0) + real * speed;
      const n = Math.min(12, Math.floor(this.acc / dt)); this.acc -= n * dt;
      if (this.acc > dt * 12) this.acc = 0;
      for (let k = 0; k < n; k++) { this.t += dt; this.solve(dt, real / n); }
    } else { this.t += real; this.solve(real, real); }
    this.readMeter(real);
    this.check(real);
  }

  /** Resistencia entre dos nudos: mete 1 mA y mira cuánto sube la tensión. Un camino roto da millones (OL), aunque quede «flotando» algún voltio. */
  ohms(a, b, v) { const N = this.net, keep = N.x.slice(); this.assemble(N, { ...this.env, first: false }); N.I(a, b, 1e-3); N.solve(); const r = Math.abs((N.x[a] - N.x[b] - v) / 1e-3); N.x.set(keep); return r; }

  readMeter(real) {
    const m = this.meter;
    if (!m.on || !m.red || !m.black) { m.val = null; m.stable = 0; return; }
    const N = this.net, a = N.idx.get(m.red), b = N.idx.get(m.black), v = N.x[a] - N.x[b];
    if (m.mode === 'v') { m.err = false; m.val = v; }
    else if (Math.abs(v) > 0.05 && this.ohms(a, b, v) < 2e6) { m.err = true; m.val = null; if (!m.told) { m.told = true; this.emit('msg', { text: 'Para medir ohmios, el circuito tiene que estar SIN tensión.' }); } return; }
    else {
      m.err = false; m.told = false;
      m.val = this.ohms(a, b, v);
    }
    m.stable += real;
    if (m.stable > 0.35 && !m.logged?.has(m.red + m.black + m.mode + this.stage)) {
      (m.logged ||= new Set()).add(m.red + m.black + m.mode + this.stage);
      this.meas.push({ a: m.red, b: m.black, mode: m.mode, val: m.val, stage: this.stage, n: this.hist.length });
      this.emit('measure');
    }
  }

  /** ¿Están unidos por cables estos dos bornes? */
  same(a, b) {
    const seen = new Set([a]), q = [a];
    while (q.length) {
      const t = q.pop(); if (t === b) return true;
      for (const w of this.wires) for (const [x, y] of [[w.a, w.b], [w.b, w.a]]) if (x === t && !seen.has(y)) { seen.add(y); q.push(y); }
      const [id] = split(t); if (this.map.get(id)?.type === 'regleta') for (const k of [1, 2, 3]) { const y = id + '.' + k; if (!seen.has(y)) { seen.add(y); q.push(y); } }
    }
    return false;
  }
  /** ¿Se ha medido entre estos dos puntos (o puntos unidos a ellos)? */
  measured(a, b, mode = 'v') { return this.meas.find(m => m.mode === mode && ((this.same(m.a, a) && this.same(m.b, b)) || (this.same(m.a, b) && this.same(m.b, a)))); }
  /** ¿Se ha puesto la pinza en un cable unido a este componente? */
  clamped(id) { return this.clamps.some(w => w.a.startsWith(id + '.') || w.b.startsWith(id + '.')); }

  /** «¿Qué pasaría si…?»: copia el circuito, lo cambia y lo resuelve sin tocar el de verdad. */
  what(change, fn, steps = 1) {
    const g = Object.create(Bench.prototype);
    Object.assign(g, this, { ghost: true, net: null, listeners: [], hist: [], meas: [], clamps: [], meter: { on: false } });
    g.parts = this.parts.map(p => ({ ...p, st: { ...p.st, buf: undefined } })); g.map = new Map(g.parts.map(p => [p.id, p])); g.wires = this.wires.map(w => ({ ...w }));
    if (typeof change === 'function') change(g); else for (const id in change) Object.assign(g.part(id), change[id]);
    const dt = this.mode === 'wave' ? this.level.wave.dt : 1 / 60;
    for (let i = 0; i < steps; i++) { g.t += dt; g.solve(dt, 1 / 60); }
    return fn(g);
  }

  // ───── progreso ─────
  get cur() { return this.level.stages?.[this.stage]; }
  check(real) {
    const s = this.cur; if (!s || this.done || !this.ready) return;
    if (s.predict && this.answers['p' + this.stage] === undefined) return;
    let ok = false;
    if (s.ask) ok = this.answers['a' + this.stage] === true;
    else try { ok = !!s.test(this); } catch (e) { if (globalThis.CDW_STRICT) throw e; }
    this.hold = ok ? this.hold + real : 0;
    if (ok && this.hold >= (s.ask ? 0 : s.hold ?? 0.5)) this.advance();
  }
  advance() {
    const s = this.cur; this.hold = 0; this.stage++;
    const last = this.stage >= this.level.stages.length;
    if (last) this.done = true; else this.level.stages[this.stage].setup?.(this);
    this.emit('stage', { done: s, last });
  }
  predict(i) { this.answers['p' + this.stage] = i; }
  /** Responde a la pregunta numérica o de opciones. Devuelve true/false. */
  answer(x) {
    const q = this.cur?.ask; if (!q) return false;
    let ok;
    if (q.options) ok = x === q.good;
    else { const n = typeof x === 'number' ? x : readNum(x), g = typeof q.value === 'function' ? q.value(this) : q.value; ok = Math.abs(n - g) <= Math.abs(g) * (q.tol ?? 0.04) + 1e-9; }
    if (ok) this.answers['a' + this.stage] = true; else { this.fails++; this.emit('wrong'); }
    return ok;
  }
  stars() { return 1 + (this.fails === 0 ? 1 : 0) + (this.hints === 0 ? 1 : 0); }

  /** Ejecuta una acción escrita como lista: la usan las pruebas y la pista «Enséñame». */
  act(a) {
    switch (a[0]) {
      case 'w': return this.wire(a[1], a[2], a[3]);
      case 'x': { const w = this.wires.find(w => (w.a === a[1] && w.b === a[2]) || (w.a === a[2] && w.b === a[1])); return w && this.cut(w.id); }
      case 'c': return this.click(a[1]);
      case 'set': return this.set(a[1], a[2], a[3]);
      case 'm': this.setMeter(a[3] || 'v'); this.probe('red', a[1]); return this.probe('black', a[2]);
      case 'clamp': { const w = this.wires.find(w => (w.a === a[1] && w.b === a[2]) || (w.a === a[2] && w.b === a[1])); return w && this.clampTo(w.id); }
      case 'p': return this.predict(a[1]);
      case 'a': return this.answer(typeof a[1] === 'function' ? a[1](this) : a[1]);
      case 'plan': return;
    }
  }
}
export function split(t) { const i = t.indexOf('.'); return [t.slice(0, i), t.slice(i + 1)]; }
