// Componentes: bornes, comportamiento eléctrico y qué pasa al pulsarlos.
// Aquí no hay nada de dibujo (eso está en parts3d.js), así las pruebas corren sin navegador.
import { eng, fmt, clamp } from './util.js';

const two = (d = 0.9) => ({ 1: [-d, 0], 2: [d, 0] });
const four = (x = 0.4, z = 1.15) => ({ L: [-x, -z], N: [x, -z], L2: [-x, z], N2: [x, z] });

/** Resistencia de una carga de w vatios a v voltios. */
const rOf = p => p.v * p.v / p.w;

/** Corriente que un cable de cobre bajo tubo aguanta sin calentarse de más (orden de magnitud de la ITC-BT-19). */
export const IZ = { 1.5: 15, 2.5: 21, 4: 27, 6: 36 };

export const MATS = {
  moneda: { name: 'una moneda', r: 0.01 }, llave: { name: 'una llave', r: 0.01 }, goma: { name: 'una goma de borrar', r: 1e10 },
  palillo: { name: 'un palillo de madera', r: 1e9 }, tapon: { name: 'un tapón de plástico', r: 1e10 }, lapiz: { name: 'la mina de un lápiz', r: 6 },
};

/** Etapa de potencia de un diodo lineal a trozos. */
function stampDiode(N, a, k, p, vf, ron) {
  const v = N.x[a] - N.x[k];
  const on = p.st.on ? v > vf - 1e-6 : v > vf + 1e-6;
  if (on !== !!p.st.on) { p.st.on = on; N.dirty = true; }
  if (on) N.V(a, k, vf, ron); else N.G(a, k, 1e-7);
}

/** Protección térmica y magnética de un magnetotérmico. El calor va acelerado: segundos en vez de minutos. */
function breakerHeat(p, i, B, dt) {
  const r = Math.abs(i) / p.a;
  if (r > 7) { trip(p, B, 'corto'); return; }
  p.st.heat = clamp((p.st.heat || 0) + (r > 1.13 ? (r * r - 1.2) * 0.42 : -0.35) * dt, 0, 1);
  if (p.st.heat >= 1) trip(p, B, 'sobrecarga');
}
function trip(p, B, why) {
  if (!p.st.on) return;
  p.st.on = false; p.st.trip = why; p.st.heat = 0; p.st.count = (p.st.count || 0) + 1;
  B.emit('trip', { part: p, why });
}

export const DEFS = {
  // ───────── Fuentes ─────────
  pila: {
    name: 'Pila', size: [2.2, 0.8], terms: { '+': [1.05, 0], '−': [-1.05, 0] },
    stamp(N, p, n) { N.V(n('+'), n('−'), p.v, p.r ?? 0.15); },
    post(p, v) { p.i = (p.v - (v('+') - v('−'))) / (p.r ?? 0.15); },
    flip: true,
    info: p => p.hide ? 'Pila sin etiqueta' : `Pila de ${fmt(Math.abs(p.v), 1)} V${p.v < 0 ? ' · puesta del revés' : ''}`,
  },
  bateria: {
    name: 'Batería', size: [2, 1.5], terms: { '+': [0.6, -0.95], '−': [-0.6, -0.95] },
    stamp(N, p, n) { N.V(n('+'), n('−'), p.v, p.r ?? 0.01); },
    post(p, v) { p.i = (p.v - (v('+') - v('−'))) / (p.r ?? 0.01); },
    info: p => `Batería de ${fmt(p.v, 0)} V${p.ah ? ` · ${p.ah} Ah` : ''}`,
    opts: ['ah'],
  },
  regulable: {
    name: 'Fuente regulable de continua', size: [2.4, 1.6], terms: { '+': [0.7, -1], '−': [-0.7, -1] },
    slider: { key: 'v', min: 0, max: 400, step: 5, unit: 'V', label: 'Tensión' },
    stamp(N, p, n) { N.V(n('+'), n('−'), p.v, 1); },
    info: p => `Fuente de continua a ${fmt(p.v, 0)} V`,
  },
  alterna: {
    name: 'Fuente de alterna', size: [2.4, 1.6], terms: { A: [0.7, 1], B: [-0.7, 1] },
    stamp(N, p, n, E) { p.e = p.vp * Math.sin(2 * Math.PI * p.f * E.t); N.V(n('A'), n('B'), p.on === false ? 0 : p.e, p.on === false ? 1e8 : (p.r ?? 0.1)); },
    click(p, B) { if (p.sw) { p.on = p.on === false; B.emit('switch', { part: p }); } },
    info: p => `Alterna: ${fmt(p.vp, 0)} V de pico, ${p.f} Hz`,
  },
  dinamo: {
    name: 'Alternador de manivela', size: [2.6, 2], terms: { A: [0.7, 1.25], B: [-0.7, 1.25] },
    slider: { key: 'f', min: 0, max: 80, step: 1, unit: 'vueltas/s', label: 'Velocidad de giro' },
    init(p) { p.st.ph = 0; },
    stamp(N, p, n, E) { if (E.first) p.st.ph += 2 * Math.PI * p.f * E.dt; p.e = p.k * p.f * Math.sin(p.st.ph); N.V(n('A'), n('B'), p.e, 0.5); },
    info: p => `Alternador a ${p.f} vueltas por segundo`,
  },
  red: {
    name: 'Red de 230 V', size: [2, 1.8], terms: { N: [1.15, -0.55], L: [1.15, 0], T: [1.15, 0.55] },
    // El neutro está puesto a tierra en el transformador; la tierra de la casa llega por su pica.
    stamp(N, p, n) {
      if (p.on !== false) N.V(n('L'), n('N'), 230, 0.15); else N.G(n('L'), n('N'), 1e-7);
      N.G(n('N'), 0, 1 / 2); N.G(n('T'), 0, 1 / (p.rt ?? 15));
    },
    click(p, B) { if (!p.sw) return; p.on = p.on === false; B.emit('switch', { part: p }); },
    info: p => p.sw ? (p.on === false ? 'Interruptor general: corriente cortada' : 'Interruptor general: HAY corriente') : 'Llegada de la calle: 230 V',
  },
  central: {
    name: 'Central', size: [2.4, 1.8], terms: { B: [-0.5, 1.1], A: [0.5, 1.1] },
    stamp(N, p, n) { N.V(n('A'), n('B'), p.v, 0.05); },
    post(p, v) { p.i = (p.v - (v('A') - v('B'))) / 0.05; p.w = p.i * p.v; },
    info: p => `Central: ${fmt(p.v, 0)} V`,
  },
  // ───────── Cargas ─────────
  bombilla: {
    name: 'Bombilla', size: [1.5, 1.5], terms: two(0.85),
    stamp(N, p, n) { if (!p.st.blown) N.G(n('1'), n('2'), 1 / rOf(p)); },
    post(p, v, B, E) {
      p.u = v('1') - v('2'); p.i = p.st.blown ? 0 : p.u / rOf(p); p.w1 = p.u * p.i;
      const f = p.w1 / p.w;
      p.st.avg = E.wave ? (p.st.avg ?? 0) + (f - (p.st.avg ?? 0)) * Math.min(1, E.dt * (p.lag ?? 25)) : f;
      p.lum = clamp(Math.pow(Math.max(0, p.st.avg), 0.8), 0, 2.2);
      if (p.st.avg > 2.1 && !p.st.blown) { p.st.hot = (p.st.hot || 0) + E.real; if (p.st.hot > 0.35) { p.st.blown = true; p.lum = 0; B.emit('blow', { part: p, why: `Le tocan ${eng(Math.abs(p.u), 'V')} y es de ${fmt(p.v, 1)} V` }); } } else p.st.hot = 0;
    },
    click(p, B) { if (p.st.blown) { p.st.blown = false; p.st.hot = 0; p.st.avg = 0; B.emit('replace', { part: p }); } },
    info: p => p.st.blown ? 'Bombilla fundida · pulsa para cambiarla' : `Bombilla de ${fmt(p.v, p.v % 1 ? 1 : 0)} V · ${fmt(p.w, p.w % 1 ? 1 : 0)} W`,
  },
  led: {
    name: 'LED', size: [1.3, 1], terms: { '+': [-0.8, 0], '−': [0.8, 0] }, nl: true,
    stamp(N, p, n) { if (!p.st.blown) stampDiode(N, n('+'), n('−'), p, 1.95, 4); },
    post(p, v, B, E) {
      p.u = v('+') - v('−'); p.i = p.st.on && !p.st.blown ? (p.u - 1.95) / 4 : 0;
      p.lum = clamp(p.i / 0.02, 0, 1.8);
      if (p.i > 0.045) { p.st.hot = (p.st.hot || 0) + E.real; if (p.st.hot > 0.25) { p.st.blown = true; p.lum = 0; B.emit('blow', { part: p, why: `Han pasado ${eng(p.i, 'A')} y aguanta unos 20 mA` }); } } else p.st.hot = 0;
    },
    click(p, B) { if (p.st.blown) { p.st.blown = false; p.st.hot = 0; B.emit('replace', { part: p }); } },
    info: p => p.st.blown ? 'LED quemado · pulsa para cambiarlo' : 'LED rojo · 2 V · 20 mA máximo',
  },
  resistencia: {
    name: 'Resistencia', size: [2, 0.6], terms: two(1),
    stamp(N, p, n) { N.G(n('1'), n('2'), 1 / p.r); },
    post(p, v) { p.u = v('1') - v('2'); p.i = p.u / p.r; p.w1 = p.u * p.i; },
    opts: ['r'],
    info: p => p.hide ? 'Resistencia sin marcar' : `Resistencia de ${eng(p.r, 'Ω')}`,
  },
  aparato: {
    name: 'Aparato', size: [2, 1.8], terms: { T: [-1.15, 0.1], L: [-0.4, -1.1], N: [0.4, -1.1] },
    stamp(N, p, n) {
      if (p.on) N.G(n('L'), n('N'), p.w / (230 * 230));
      else N.G(n('L'), n('N'), 1e-12);
      if (p.fault) N.G(n('L'), n('T'), 1 / p.fault);
      if (p.short) N.G(n('L'), n('N'), 1 / 0.3);
    },
    post(p, v) { p.u = v('L') - v('N'); p.i = p.on ? p.u * p.w / (230 * 230) : 0; p.w1 = p.u * p.i; p.vc = Math.abs(v('T')); p.run = p.on && Math.abs(p.u) > 180; },
    click(p, B) { if (p.lock) return; p.on = !p.on; B.emit('switch', { part: p }); },
    info: p => `${p.name}${p.hide ? '' : ` · ${eng(p.w, 'W')}`} · ${p.on ? 'encendido' : 'apagado'}`,
  },
  lampara: {
    name: 'Lámpara', size: [1.6, 1.6], terms: { N: [-0.55, 1], L: [0, 1], T: [0.55, 1] },
    stamp(N, p, n) {
      if (p.short) N.G(n('L'), n('N'), 1 / 0.3); else if (!p.st.blown) N.G(n('L'), n('N'), p.w / 52900);
      if (p.fault) N.G(n('L'), n('T'), 1 / p.fault);
    },
    post(p, v) { p.u = v('L') - v('N'); p.i = p.st.blown ? 0 : p.u * p.w / 52900; p.lum = p.short || p.st.blown ? 0 : clamp(Math.pow(Math.abs(p.u) / 230, 2), 0, 1.5); },
    click(p, B) { if (p.st.blown) { if (B.isLive(p)) { B.emit('shock', { part: p }); return; } p.st.blown = false; B.emit('replace', { part: p }); } },
    info: p => p.st.blown ? `${p.name || 'Lámpara'} fundida · pulsa para cambiar la bombilla` : `${p.name || 'Lámpara'} · 230 V · ${p.w} W`,
  },
  motor: {
    name: 'Motor', size: [2.2, 1.8], terms: two(1.15),
    stamp(N, p, n) { N.G(n('1'), n('2'), 1 / p.r); },
    post(p, v) { p.u = v('1') - v('2'); p.i = p.u / p.r; p.w1 = p.u * p.i; p.spin = clamp(p.u / p.v, -1.3, 1.3); },
    info: p => `${p.name} · ${Math.abs(p.spin || 0) < 0.05 ? 'parado' : p.spin > 0 ? 'gira a la derecha' : 'gira a la izquierda'}`,
  },
  fusible: {
    name: 'Fusible', size: [2, 0.8], terms: two(1),
    stamp(N, p, n) { N.G(n('1'), n('2'), p.st.blown ? 1e-12 : 50); },
    post(p, v, B, E) { p.i = p.st.blown ? 0 : (v('1') - v('2')) * 50; if (!E.what && Math.abs(p.i) > p.a) { p.st.blown = true; B.emit('blow', { part: p, why: `Han pasado más de ${p.a} A` }); } },
    click(p, B) { if (p.st.blown) { p.st.blown = false; B.emit('replace', { part: p }); } },
    info: p => `${p.name} de ${p.a} A · pulsa para cambiarlo`,
  },
  bobinado: { // carga genérica en etapas de fuente (lo que pide el PC)
    name: 'Carga', size: [1.8, 1.2], terms: two(0.95),
    stamp(N, p, n) { N.G(n('1'), n('2'), 1 / p.r); },
    post(p, v, B, E) { p.u = v('1') - v('2'); p.i = p.u / p.r; p.w1 = p.u * p.i; p.st.avg = (p.st.avg ?? 0) + (p.u - (p.st.avg ?? 0)) * Math.min(1, E.dt * (p.lag ?? 10)); p.run = p.st.avg > (p.vn ?? 12) * 0.93 && p.st.avg < (p.vn ?? 12) * 1.07; },
    opts: ['r'],
    info: p => `${p.name || 'Carga'} · ${eng(p.r, 'Ω')}`,
  },
  // ───────── Mandos ─────────
  interruptor: {
    name: 'Interruptor', size: [1.6, 1], terms: two(0.8),
    stamp(N, p, n) { N.G(n('1'), n('2'), p.on ? 1 / 0.003 : 1e-12); },
    post(p, v) { p.i = p.on ? (v('1') - v('2')) / 0.003 : 0; },
    click(p, B) { p.on = !p.on; B.emit('switch', { part: p }); },
    info: p => `${p.name || 'Interruptor'} ${p.on ? 'cerrado: deja pasar' : 'abierto: no deja pasar'}`,
  },
  conmutador: {
    name: 'Conmutador', size: [1.6, 1.4], terms: { C: [-0.85, 0], 1: [0.85, -0.45], 2: [0.85, 0.45] },
    stamp(N, p, n) { N.G(n('C'), n('1'), p.on ? 1e-12 : 1 / 0.003); N.G(n('C'), n('2'), p.on ? 1 / 0.003 : 1e-12); },
    click(p, B) { p.on = !p.on; B.emit('switch', { part: p }); },
    info: p => `${p.name || 'Conmutador'}: une C con ${p.on ? 2 : 1}`,
  },
  objeto: {
    name: 'Objeto', size: [1.7, 0.8], terms: two(0.85),
    stamp(N, p, n) { N.G(n('1'), n('2'), 1 / p.r); },
    post(p, v) { p.i = (v('1') - v('2')) / p.r; },
    info: p => p.name,
  },
  muestra: {
    name: 'Hueco de prueba', size: [2.2, 1], terms: two(1.1),
    stamp(N, p, n) { N.G(n('1'), n('2'), 1 / MATS[p.mat].r); },
    post(p, v) { p.i = (v('1') - v('2')) / MATS[p.mat].r; },
    opts: ['mat'], info: p => `Hueco de prueba: ${MATS[p.mat].name}`,
  },
  pueblo: {
    name: 'Pueblo', size: [2.4, 1.8], terms: { B: [-0.5, -1.1], A: [0.5, -1.1] },
    stamp(N, p, n) { N.G(n('A'), n('B'), 1 / p.r); },
    post(p, v) { p.u = v('A') - v('B'); p.i = p.u / p.r; p.lum = clamp(Math.pow(p.u / 230, 2), 0, 1.6); },
    info: p => `Pueblo · le llegan ${eng(p.u || 0, 'V')}`,
  },
  puente: {
    name: 'Puente de diodos', size: [1.8, 1.6], terms: { '~1': [-0.95, -0.45], '~2': [-0.95, 0.45], '+': [0.95, -0.45], '−': [0.95, 0.45] }, nl: true,
    init(p) { p.st.d = [{ st: {} }, { st: {} }, { st: {} }, { st: {} }]; },
    stamp(N, p, n) { const d = p.st.d, a = n('~1'), b = n('~2'), P = n('+'), M = n('−'); stampDiode(N, a, P, d[0], 0.7, 0.05); stampDiode(N, b, P, d[1], 0.7, 0.05); stampDiode(N, M, a, d[2], 0.7, 0.05); stampDiode(N, M, b, d[3], 0.7, 0.05); },
    info: () => 'Puente rectificador: cuatro diodos en una pieza',
  },
  regleta: {
    name: 'Regleta', size: [1.9, 0.7], terms: { 1: [-0.6, 0], 2: [0, 0], 3: [0.6, 0] },
    stamp(N, p, n) { N.G(n('1'), n('2'), 1000); N.G(n('2'), n('3'), 1000); },
    info: p => `${p.name || 'Regleta'}: sus bornes están unidos por dentro`,
  },
  // ───────── Cuadro ─────────
  pia: {
    name: 'Magnetotérmico', size: [1.3, 2], terms: four(0.32), hvEdit: true,
    init(p) { p.st.on = p.on !== false; },
    stamp(N, p, n) { const g = p.st.on ? 1 / 0.004 : 1e-12; N.G(n('L'), n('L2'), g); N.G(n('N'), n('N2'), g); },
    post(p, v, B, E) { p.i = p.st.on ? (v('L') - v('L2')) / 0.004 : 0; if (!E.what) breakerHeat(p, p.i, B, E.real); },
    click(p, B) {
      if (p.st.lock) { B.emit('msg', { text: 'Tiene el candado puesto: nadie puede subirlo por error.' }); return; }
      p.st.on = !p.st.on; if (p.st.on) p.st.trip = null; p.st.heat = 0; B.emit('switch', { part: p });
    },
    opts: ['a'],
    info: p => `${p.name || 'PIA'} de ${p.a} A · ${p.st.on ? 'subido' : p.st.trip ? 'HA SALTADO: ' + (p.st.trip === 'corto' ? 'cortocircuito' : 'sobrecarga') : 'bajado'}`,
  },
  diferencial: {
    name: 'Diferencial', size: [1.6, 2], terms: four(0.42), hvEdit: true,
    init(p) { p.st.on = p.on !== false; },
    stamp(N, p, n) { const g = p.st.on ? 1 / 0.004 : 1e-12; N.G(n('L'), n('L2'), g); N.G(n('N'), n('N2'), g); },
    post(p, v, B, E) {
      p.i = p.st.on ? (v('L') - v('L2')) / 0.004 : 0; p.back = p.st.on ? (v('N2') - v('N')) / 0.004 : 0;
      p.leak = Math.abs(p.i - p.back);
      if (!E.what && p.leak > p.ma / 1000 && p.st.on) trip(p, B, 'fuga');
    },
    click(p, B) { p.st.on = !p.st.on; if (p.st.on) p.st.trip = null; B.emit('switch', { part: p }); },
    info: p => `Diferencial de ${p.ma} mA · ${p.st.on ? `va ${eng(p.i || 0, 'A')}, vuelve ${eng(p.back || 0, 'A')}` : p.st.trip ? 'HA SALTADO: fuga a tierra' : 'bajado'}`,
  },
  cable: {
    name: 'Tramo de cable', size: [3.6, 0.9], terms: { N: [-1.8, -0.2], L: [-1.8, 0.2], N2: [1.8, -0.2], L2: [1.8, 0.2] },
    stamp(N, p, n) { const g = p.st.burn ? 1e-12 : p.mm / 0.45; N.G(n('L'), n('L2'), g); N.G(n('N'), n('N2'), g); },
    post(p, v, B, E) {
      p.i = p.st.burn ? 0 : (v('L') - v('L2')) * p.mm / 0.45;
      const want = 25 + 45 * Math.pow(p.i / IZ[p.mm], 2);
      if (E.what) return;
      p.st.temp = (p.st.temp ?? 25) + (Math.min(want, 260) - (p.st.temp ?? 25)) * Math.min(1, E.real * 0.5);
      if (p.st.temp > 105 && !p.st.burn) { p.st.burn = true; B.emit('burn', { part: p }); }
    },
    click(p, B) { if (p.st.burn) { p.st.burn = false; p.st.temp = 25; B.emit('replace', { part: p }); } },
    opts: ['mm'],
    info: p => p.st.burn ? 'Cable quemado · pulsa para cambiarlo' : `Cable de ${fmt(p.mm, 1)} mm² · aguanta ${IZ[p.mm]} A · ${fmt(p.st.temp ?? 25, 0)} °C`,
  },
  contador: {
    name: 'Contador', size: [2, 2], terms: four(0.45, 1.15),
    init(p) { p.st.on = true; p.st.kwh = p.kwh || 0; },
    stamp(N, p, n) { const g = p.st.on ? 1 / 0.003 : 1e-12; N.G(n('L'), n('L2'), g); N.G(n('N'), n('N2'), g); },
    post(p, v, B, E) {
      p.i = p.st.on ? (v('L') - v('L2')) / 0.003 : 0; p.w1 = Math.max(0, p.i * (v('L2') - v('N2')));
      if (E.what) return;
      p.st.kwh += p.w1 / 1000 * E.real / 60;
      p.st.over = clamp((p.st.over || 0) + (p.w1 > p.kw * 1000 ? 0.5 : -1) * E.real, 0, 1);
      if (p.st.over >= 1) { p.st.over = 0; trip(p, B, 'potencia'); }
    },
    click(p, B) { if (!p.st.on) { p.st.on = true; p.st.trip = null; B.emit('switch', { part: p }); } },
    info: p => p.st.on ? `Contador · ahora ${eng(p.w1 || 0, 'W')} de ${fmt(p.kw, 2)} kW contratados` : 'Contador: cortó por pasarte de la potencia contratada · pulsa para rearmar',
  },
  candado: {
    name: 'Candado', size: [0.9, 0.9], terms: {},
    click(p, B) {
      const q = B.part(p.of);
      if (!p.st.on && q.st.on) { B.emit('msg', { text: 'Primero hay que bajar el magnetotérmico.' }); return; }
      p.st.on = !p.st.on; q.st.lock = p.st.on; B.emit('switch', { part: p });
    },
    info: p => p.st.on ? 'Candado y cartel puestos' : 'Candado con cartel «No conectar: trabajando»',
  },
  // ───────── Seguridad ─────────
  paco: {
    name: 'Paco, el maniquí', size: [1.6, 1.6], terms: { mano: [-0.7, -0.5], otra: [0.7, -0.5] },
    stamp(N, p, n) { N.G(n('mano'), n('otra'), 1 / 1000); if (!p.stool) N.G(n('mano'), 0, 1 / 1000); },
    post(p, v) { p.i = Math.max(Math.abs(v('mano') - v('otra')) / 1000, p.stool ? 0 : Math.abs(v('mano')) / 1000); },
    click(p, B) { if (p.canStool) { p.stool = !p.stool; B.emit('switch', { part: p }); } },
    info: p => `Paco ${p.stool ? 'sobre un taburete aislante' : 'descalzo en el suelo'} · le pasan ${eng(p.i || 0, 'A')}`,
  },
  // ───────── Electrónica ─────────
  diodo: {
    name: 'Diodo', size: [1.6, 0.6], terms: { A: [-0.8, 0], K: [0.8, 0] }, nl: true,
    stamp(N, p, n) { stampDiode(N, n('A'), n('K'), p, 0.7, 0.05); },
    post(p, v) { p.i = p.st.on ? (v('A') - v('K') - 0.7) / 0.05 : 0; },
    info: () => 'Diodo: solo deja pasar corriente hacia la raya',
  },
  condensador: {
    name: 'Condensador', size: [1.2, 1.2], terms: { '+': [-0.45, 0.75], '−': [0.45, 0.75] },
    init(p) { p.st.v = 0; },
    stamp(N, p, n, E) { const g = p.uf * 1e-6 / E.dt; N.G(n('+'), n('−'), g); N.I(n('+'), n('−'), g * p.st.v); },
    post(p, v, B, E) { const u = v('+') - v('−'); p.i = p.uf * 1e-6 * (u - p.st.v) / E.dt; p.st.v = u; p.u = u; if (u < -2 && !E.what && !p.st.pop) { p.st.pop = true; B.emit('blow', { part: p, why: 'Los condensadores electrolíticos tienen + y −: del revés revientan' }); } else if (u > -0.5) p.st.pop = false; },
    opts: ['uf'],
    info: p => `Condensador de ${fmt(p.uf, 0)} µF · guarda ${fmt(p.st.v || 0, 1)} V`,
  },
  bobina: {
    name: 'Bobina', size: [1.6, 1.2], terms: two(0.85),
    init(p) { p.st.i = 0; },
    stamp(N, p, n, E) { const g = E.dt / p.h; N.G(n('1'), n('2'), g); N.I(n('2'), n('1'), p.st.i); },
    post(p, v, B, E) { p.st.i += E.dt / p.h * (v('1') - v('2')); p.i = p.st.i; },
    info: () => 'Bobina: no le gustan los cambios bruscos de corriente',
  },
  pwm: {
    name: 'Interruptor electrónico', size: [1.8, 1.6], terms: two(1),
    slider: { key: 'duty', min: 0, max: 100, step: 1, unit: '%', label: 'Tiempo encendido' },
    init(p) { p.st.int = 0; },
    stamp(N, p, n, E) {
      const ph = (E.t * p.f) % 1; p.st.on = ph < p.duty / 100;
      N.G(n('1'), n('2'), p.st.on ? 1 / 0.02 : 1e-7);
    },
    post(p, v, B, E) {
      p.i = p.st.on ? (v('1') - v('2')) / 0.02 : 0;
      if (p.auto && p.watch) { // regulador: mira la salida y corrige
        const o = B.part(p.watch), err = 12 - (o.st.avg ?? 0);
        p.duty = clamp(p.duty + err * 90 * E.dt, 2, 95);
      }
    },
    click(p, B) { if (p.canAuto) { p.auto = !p.auto; B.emit('switch', { part: p }); } },
    info: p => `Interruptor electrónico · encendido el ${fmt(p.duty, 0)} % del tiempo${p.canAuto ? p.auto ? ' · regulador ACTIVADO' : ' · regulador apagado (pulsa)' : ''}`,
  },
  trafo: {
    name: 'Transformador', size: [2, 1.8], terms: { A: [-0.95, -0.5], B: [-0.95, 0.5], C: [0.95, -0.5], D: [0.95, 0.5] },
    stamp(N, p, n) { N.T(n('A'), n('B'), n('C'), n('D'), p.k, p.k > 1 ? 0.5 : 0.01); },
    post(p, v) { p.u1 = v('A') - v('B'); p.u2 = v('C') - v('D'); },
    info: p => p.k > 1 ? `Transformador elevador: × ${p.k}` : `Transformador reductor: ÷ ${Math.round(1 / p.k)}`,
  },
  linea: {
    name: 'Línea larga', size: [4.2, 1.6], terms: { A: [-2.1, -0.4], B: [-2.1, 0.4], C: [2.1, -0.4], D: [2.1, 0.4] },
    stamp(N, p, n) { N.G(n('A'), n('C'), 2 / p.r); N.G(n('B'), n('D'), 2 / p.r); },
    post(p, v) { p.i = (v('A') - v('C')) * 2 / p.r; p.loss = p.i * p.i * p.r; },
    info: p => `5 km de línea · ${p.r} Ω en total · pierde ${eng(p.loss || 0, 'W')}`,
  },
  osciloscopio: {
    name: 'Osciloscopio', size: [3, 1.8], terms: { señal: [-0.6, 1.15], masa: [0.6, 1.15] },
    init(p) { p.st.buf = []; },
    stamp(N, p, n) { N.G(n('señal'), n('masa'), 1e-7); },
    post(p, v, B, E) { if (E.what) return; p.u = v('señal') - v('masa'); p.st.buf.push(p.u); const m = p.len ?? 400; if (p.st.buf.length > m) p.st.buf.splice(0, p.st.buf.length - m); },
    info: () => 'Osciloscopio: dibuja la tensión a lo largo del tiempo',
  },
  // ───────── Fuente ATX ─────────
  atx: {
    name: 'Fuente ATX', size: [4.8, 2.6], terms: {
      '12V': [-2.1, 1.6], '5V': [-1.4, 1.6], '3V3': [-0.7, 1.6], '5VSB': [0, 1.6], PS_ON: [0.7, 1.6], PWR_OK: [1.4, 1.6], GND: [2.1, 1.6],
    },
    init(p) { p.st.run = false; },
    stamp(N, p, n) {
      const g = n('GND'), plug = p.on !== false;
      if (plug) N.V(n('5VSB'), g, 5.04, 0.05); else N.G(n('5VSB'), g, 1e-3);
      N.G(n('5VSB'), n('PS_ON'), 1 / 10000);
      const rail = (t, v, r) => { if (p.st.run && plug) N.V(n(t), g, v, r); else N.G(n(t), g, 1e-3); };
      rail('12V', p.bad ? 11.7 : 12.1, p.bad ? 0.11 : 0.01); rail('5V', 5.05, 0.01); rail('3V3', 3.32, 0.01); rail('PWR_OK', 5, 100);
    },
    post(p, v, B, E) {
      const run = p.on !== false && v('PS_ON') - v('GND') < 0.8 && v('5VSB') - v('GND') > 4;
      if (run !== p.st.run) { p.st.run = run; if (!E.what) B.emit(run ? 'psuOn' : 'psuOff', { part: p }); }
      p.rail = v('12V') - v('GND');
    },
    click(p, B) { if (p.sw) { p.on = p.on === false; B.emit('switch', { part: p }); } },
    info: p => `${p.name || 'Fuente ATX'} · ${p.on === false ? 'desenchufada' : p.st.run ? 'en marcha' : 'en reposo: solo vive la línea de 5VSB'}`,
  },
  // Montaje del PC: solo importa qué conector va en qué sitio y cuántos vatios suman.
  fuentepc: {
    name: 'Fuente nueva', size: [3.4, 2.6], terms: { ATX24: [-1.35, 1.6], EPS8: [-0.45, 1.6], PCIe: [0.45, 1.6], SATA: [1.35, 1.6] },
    kinds: { ATX24: 'atx', EPS8: 'eps', PCIe: 'pcie', SATA: 'sata' },
    stamp() {}, opts: ['wmax'], info: p => `Fuente de ${p.wmax} W · 80 PLUS Gold`,
  },
  piezapc: {
    name: 'Pieza', size: [2.2, 1.8], terms: { in: [0, -1.1] }, stamp() {},
    kindOf: p => p.kind, info: p => `${p.name} · ${p.w} W`,
  },
  placa: {
    name: 'Placa solar', size: [2.6, 1.8], terms: { '+': [0.5, 1.1], '−': [-0.5, 1.1] },
    stamp(N, p, n) { N.G(n('+'), n('−'), 1e-6); }, info: p => `Placa solar de ${p.w} W`,
  },
  caja: { // caja de registro: une dos bornes y puede tener una fuga a tierra
    name: 'Caja de registro', size: [1.7, 1.5], terms: { L: [-0.6, -0.9], N: [0.6, -0.9], L2: [-0.6, 0.9], N2: [0.6, 0.9] },
    stamp(N, p, n) { const g = p.st.open ? 1e-12 : 500; N.G(n('L'), n('L2'), g); N.G(n('N'), n('N2'), g); if (p.leak && !p.st.fixed) N.G(n('L'), 0, 1 / p.leak); },
    click(p, B) {
      if (B.isLive(p)) { B.emit('shock', { part: p }); return; }
      if (p.leak && B.part(p.id).st.seen && !p.st.fixed) { p.st.fixed = true; p.st.open = false; B.emit('fixed', { part: p }); return; }
      p.st.open = !p.st.open; B.emit('switch', { part: p });
    },
    info: p => `${p.name} · ${p.st.fixed ? 'reparada, seca y sellada' : p.st.open ? 'puente ABIERTO: lo de después queda separado' : 'puente cerrado'}`,
  },
};
/** Conmutador visto en el espejo, con la C a la derecha: así dos conmutadores enfrentados se cablean sin cruzarse. */
DEFS.conmutadorb = { ...DEFS.conmutador, terms: { C: [0.85, 0], 1: [-0.85, -0.45], 2: [-0.85, 0.45] } };
