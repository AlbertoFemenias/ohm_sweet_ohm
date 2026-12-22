// Vista 3D del banco: dibuja lo que hay en Bench y convierte los gestos del jugador en acciones.
import * as THREE from 'three';
import { M, free, mat, box, cyl, sphere, torus, group, label, canvasTex, tube } from './kit3d.js';
import { BUILD, tag, smokeFx } from './parts3d.js';
import { DEFS } from './parts.js';
import { COLORS, split } from './bench.js';
import { trazar, shape3d } from './route.js';
import { clamp, lerp } from './util.js';

const BORNE = mat('#d9a441', 0.62, 0.7); // mate: con brillo de espejo, el foco encendía un borne al azar y parecía una pista
const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
const TERM_TXT = { L2: 'L', N2: 'N', '~1': '~', '~2': '~' };
const NO_LABEL = new Set(['bombilla', 'resistencia', 'interruptor', 'objeto', 'muestra', 'bobinado', 'bobina', 'regleta', 'pwm', 'piezapc']);

/** Lo que hay que apartar la etiqueta de atrás para que la pieza, que es alta, no la tape. */
const ALTO = { red: 0.75, central: 1.5, lampara: 1.15, condensador: 1.05, alterna: 0.95 };

/** Curva que pasa por una lista de puntos, recorrida a velocidad constante. */
class Poly extends THREE.Curve {
  constructor(P) { super(); this.P = P.map(p => new V3(...p)); this.L = [0]; for (let i = 1; i < P.length; i++) this.L.push(this.L[i - 1] + this.P[i].distanceTo(this.P[i - 1])); }
  getLength() { return this.L.at(-1); }
  getPoint(t, out = new V3()) { const L = this.L, d = clamp(t) * L.at(-1); let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= d) a = m; else b = m; } return out.copy(this.P[a]).lerp(this.P[b], (d - L[a]) / (L[b] - L[a] || 1)); }
  getPointAt(t, o) { return this.getPoint(t, o); }
  getTangentAt(t, o = new V3()) { const e = 0.002; return o.copy(this.getPoint(t + e)).sub(this.getPoint(t - e)).normalize(); }
}

const BOARDS = {
  tapete: { bg: ['#1a2436', '#0b0f18'], key: '#ffdcae', draw(x, W, H) { x.fillStyle = '#1f5c55'; x.fillRect(0, 0, W, H); grid(x, W, H, 'rgba(210,240,225,.13)', 'rgba(210,240,225,.3)'); x.strokeStyle = 'rgba(230,245,235,.55)'; x.lineWidth = 5; x.strokeRect(26, 26, W - 52, H - 52); x.fillStyle = 'rgba(230,245,235,.5)'; x.font = '600 34px "Barlow Condensed"'; x.fillText('TALLER AMPARO · Nº 1', 60, H - 52); } },
  panel: { bg: ['#28303c', '#0d1017'], key: '#fff0d8', draw(x, W, H) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9a7b57'); g.addColorStop(1, '#86684a'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${Math.random() < 0.5 ? '60,38,20' : '215,180,135'},${Math.random() * 0.12})`; x.lineWidth = 1 + Math.random() * 3; const y = Math.random() * H; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(W * 0.3, y + Math.random() * 24 - 12, W * 0.6, y + Math.random() * 24 - 12, W, y); x.stroke(); } x.fillStyle = 'rgba(35,22,12,.65)'; x.font = '700 34px "Barlow Condensed"'; x.fillText('PANEL DE PRÁCTICAS · 230 V · CORTA ANTES DE TOCAR', 60, H - 48); } },
  placa: { bg: ['#1c1f33', '#090a12'], key: '#e8f0ff', draw(x, W, H) { x.fillStyle = '#15324a'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(120,190,220,.14)'; x.lineWidth = 7; for (let i = 0; i < 60; i++) { let a = Math.random() * W, b = Math.random() * H; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 4; k++) { const s = (40 + Math.random() * 160) * (Math.random() < 0.5 ? 1 : -1), d = Math.floor(Math.random() * 3); if (d !== 1) a += s; if (d !== 0) b += s; x.lineTo(a, b); } x.stroke(); x.beginPath(); x.arc(a, b, 9, 0, 7); x.stroke(); } x.strokeStyle = 'rgba(235,245,250,.5)'; x.lineWidth = 4; x.strokeRect(24, 24, W - 48, H - 48); x.fillStyle = 'rgba(235,245,250,.55)'; x.font = '600 32px "Barlow Condensed"'; x.fillText('MAQUETA DE FUENTE CONMUTADA · REV. 7', 56, H - 48); } },
};
function grid(x, W, H, a, b) { for (let i = 0; i * 32 < W; i++) { x.strokeStyle = i % 5 ? a : b; x.lineWidth = i % 5 ? 1.5 : 2.5; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, H); x.stroke(); } for (let i = 0; i * 32 < H; i++) { x.strokeStyle = i % 5 ? a : b; x.lineWidth = i % 5 ? 1.5 : 2.5; x.beginPath(); x.moveTo(0, i * 32); x.lineTo(W, i * 32); x.stroke(); } }

export class BenchView {
  constructor(env, dom, cb) {
    this.dom = dom; this.cb = cb; this.scene = new THREE.Scene(); this.scene.environment = env; this.scene.environmentIntensity = 0.32;
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120); this.color = 'rojo'; this.zoom = 1; this.pan = new V3(); this.vision = false; this.time = 0; this.shake = 0;
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.scene.add(new THREE.HemisphereLight('#b9cdf5', '#2a1c12', 0.55));
    const key = this.key = new THREE.SpotLight('#ffdcae', 560, 60, 0.6, 0.8, 2); key.position.set(-5.5, 17, -3.5); key.target.position.set(0.5, 0, 0.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 6; key.shadow.camera.far = 34; key.shadow.radius = 5;
    const rim = new THREE.DirectionalLight('#7fa6ff', 0.7); rim.position.set(8, 6, 7); this.scene.add(key, key.target, rim);
    this.lamps = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ffb061', 0, 9, 1.8); this.scene.add(l); return l; });
    this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.056, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.32, 1.0, 1.75), toneMapped: false }), 1800); this.dots.frustumCulled = false; this.scene.add(this.dots);
    this.sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, 0.7), toneMapped: false }), 80); this.sparks.frustumCulled = false; this.sp = []; this.scene.add(this.sparks);
    this.table(); this.bind();
  }
  table() {
    const g = this.tableG = new THREE.Group();
    const w = canvasTex(1024, 1024, (x, W, H) => { for (let i = 0; i < 6; i++) { const y = i * H / 6; x.fillStyle = `hsl(24,${32 + i % 3 * 4}%,${13 + (i * 7) % 5}%)`; x.fillRect(0, y, W, H / 6); for (let k = 0; k < 70; k++) { x.strokeStyle = `rgba(${k % 2 ? '10,5,2' : '150,100,60'},.09)`; x.lineWidth = 1 + Math.random() * 2; const q = y + Math.random() * H / 6; x.beginPath(); x.moveTo(0, q); x.bezierCurveTo(W / 3, q + 8, W * 0.66, q - 8, W, q); x.stroke(); } x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, y, W, 4); } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); w.repeat.set(3, 3);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshStandardMaterial({ map: w, roughness: 0.62 })); t.rotation.x = -Math.PI / 2; t.position.y = -0.26; t.receiveShadow = true; g.add(t);
    // atrezo del taller, fuera de la zona de juego
    const mug = group(cyl(0.5, 0.45, 1, M.red), cyl(0.43, 0.43, 0.02, mat('#2a1509', 0.2), 0, 0.93), torus(0.28, 0.07, M.red, 0.55, 0.5, 0, false)); mug.position.set(-9.4, -0.25, -4.4);
    const sd = (c, x, z, r) => { const s = group(cyl(0.17, 0.2, 1.2, c, 0, 0, 0, 12), cyl(0.05, 0.05, 1.6, M.steel, 0, 1.2, 0, 10), box(0.16, 0.18, 0.03, M.steel, 0, 2.75, 0, 0)); s.rotation.set(Math.PI / 2, 0, r); s.position.set(x, -0.05, z); return s; };
    const tape = group(torus(0.55, 0.2, M.black, 0, 0.2, 0)); tape.position.set(9.6, -0.25, -3.8); const tape2 = group(torus(0.42, 0.16, M.blue, 0, 0.16, 0)); tape2.position.set(8.9, -0.25, -5); const roll = group([0, 1, 2, 3].map(i => torus(0.9, 0.09, i % 2 ? M.yellow : M.green, 0, 0.1 + i * 0.13, 0))); roll.position.set(-9.8, -0.25, 1);
    g.add(mug, sd(M.yellow, -8.9, 3.4, 0.35), sd(M.red, 9.2, 0.8, -0.4), tape, tape2, roll); this.scene.add(g);
  }

  load(bench) {
    this.clear(); this.B = bench; const L = bench.level, S = this.style = BOARDS[L.board] || BOARDS.tapete;
    this.key.color.set(S.key); this.scene.background = new THREE.Color(S.bg[1]); this.scene.fog = new THREE.Fog(S.bg[1], 24, 46);
    const W = this.W = L.wide ? 15.4 : 14, H = this.H = 9; const tex = canvasTex(W * 128, H * 128, S.draw); const m = new THREE.MeshStandardMaterial({ map: tex, roughness: L.board === 'placa' ? 0.45 : 0.8 });
    const slab = box(W + 0.12, 0.22, H + 0.12, L.board === 'panel' ? M.woodDark : M.dark, 0, -0.24, 0, 0.09), top = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m); top.rotation.x = -Math.PI / 2; top.position.y = -0.012; top.receiveShadow = true; this.board = group(slab, top); this.root.add(this.board);
    this.pv = new Map(); this.wv = new Map(); this.colors = L.colors || ['rojo', 'negro']; this.color = this.colors[0];
    if (bench.meter.on) this.makeProbes();
    this.pan.set(0, 0, 0); this.zoom = 1; this.sync(); this.fit(true);
  }
  clear() { free(this.root); this.earthTex = null; this.root.clear(); this.pv = new Map(); this.wv = new Map(); this.probes = null; this.sel = null; this.plan = null; this.sig = ''; this.ghostG = null; this.dots.count = 0; }

  // ───── sincronía con el modelo ─────
  sync() {
    const B = this.B;
    for (const p of B.parts) if (!this.pv.has(p.id)) this.addPart(p);
    for (const [id, v] of this.pv) if (!B.map.has(id) || B.map.get(id) !== v.p) { free(v.g); free(v.tag); this.root.remove(v.g, v.tag); this.pv.delete(id); if (B.map.has(id)) this.addPart(B.map.get(id)); }
    let ch = false; for (const p of B.parts) if (p.x !== this.pv.get(p.id).g.position.x || p.z !== this.pv.get(p.id).g.position.z) this.place1(this.pv.get(p.id));
    const N = this.pv.size + ':' + B.parts.map(p => p.id).join(); if (N !== this.sig) { this.sig = N; ch = true; }
    const was = this.wv.size; for (const w of B.wires) if (!this.wv.has(w.id)) this.addWire(w); if (was !== this.wv.size) ch = true;
    for (const [id, v] of this.wv) if (!B.wires.some(w => w.id === id)) { ch = true; this.root.remove(v.g); v.mesh.geometry.dispose(); v.mesh.material.dispose(); this.wv.delete(id); }
    if (ch) this.tidy();
  }
  place1(v) { v.g.position.set(v.p.x, 0, v.p.z); this.rotulo(v); this.sig = ''; }
  addPart(p) {
    const D = DEFS[p.type], g = new THREE.Group(), body = BUILD[p.type](p); g.add(body); g.position.set(p.x, 0, p.z); g.rotation.y = -p.rot * Math.PI / 2;
    const v = { p, g, body, terms: {}, pop: 0 };
    const [w, d] = D.size; v.hit = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, d), new THREE.MeshBasicMaterial({ visible: false })); v.hit.position.y = 0.75; v.hit.userData.part = p.id; g.add(v.hit);
    for (const [k, [x, z]] of Object.entries(D.terms)) {
      const col = k === '+' || k === 'L' || k === 'L2' ? '#d8433b' : k === '−' || k === 'N' || k === 'N2' || k === 'GND' ? '#2f6fbf' : k === 'T' ? '#6fb53a' : '#d9a441';
      const ring = torus(0.155, 0.045, mat(col, 0.4), x, 0.05, z), post = cyl(0.1, 0.12, 0.16, BORNE, x, 0, z, 18); g.add(ring, post); v.terms[k] = { ring, x, z };
      if (!NO_LABEL.has(p.type)) { const n = Math.hypot(x, z) || 1, txt = TERM_TXT[k] || k, long = txt.length > 2 || p.type === 'atx'; const l = label(txt, { size: long ? 0.19 : 0.27, w: long ? 0.8 : 0.5, weight: 700, color: '#fff4dc' }); const vert = Math.abs(z) > Math.abs(x) * 0.6 || (D.terms.T && Math.abs(z) > 0.8); const o = 0.33; l.position.set(x + (vert ? 0 : Math.sign(x) * o), 0.012, z + (vert ? Math.sign(z) * o : 0)); if (!vert || p.rot) l.rotation.set(-Math.PI / 2, 0, p.rot * Math.PI / 2); g.add(l); }
    }
    const t = tag(p); v.tag = label(t, { size: 0.3, w: 3.6, bg: 'rgba(16,20,28,.78)', color: '#ffe9c4' });
    const hasFront = Object.values(D.terms).some(([, z]) => (p.rot === 2 ? -z : z) > 0.6), side = p.rot % 2 ? w / 2 + 0.1 : d / 2; v.tag.position.set(p.x, 0.014, p.z + (hasFront ? side + 0.85 : side + 0.3)); if (D.terms.L2) v.tag.position.z = Math.max(-4.22, p.z - 2.2); if (hasFront && !D.terms.L2 && p.z < -0.5) v.tag.position.z = p.z - d / 2 - (ALTO[p.type] ?? 0.3); else if (p.type === 'candado' || p.type === 'pueblo') v.tag.position.z += 0.55; if (p.type === 'caja') { v.tag.position.set(p.x, 0.62, p.z); v.tag.scale.setScalar(0.8); } v.tag.visible = !!t; this.root.add(v.tag); v.tagOff = v.tag.position.clone().sub(g.position); this.rotulo(v);
    if (body.lamp) v.lamp = body.lamp;
    v.smoke = null; this.root.add(g); this.pv.set(p.id, v); g.scale.setScalar(0.01); return v;
  }
  tpos(term, out = new V3()) { const [id, k] = split(term), v = this.pv.get(id); if (!v) return out.set(0, 0, 0); const [x, z] = DEFS[v.p.type].terms[k]; const a = -v.p.rot * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return out.set(v.g.position.x + x * c + z * s, 0.17, v.g.position.z - x * s + z * c); }
  curve(a, b, w) {
    const d = a.distanceTo(b), h = (w?.fixed ? 0.18 + d * 0.05 : 0.45 + d * 0.13) + ((w?.id || 0) % 4) * 0.07, dir = b.clone().sub(a), sideways = new V3(-dir.z, 0, dir.x).normalize().multiplyScalar((((w?.id || 0) % 3) - 1) * Math.min(0.28, d * 0.05));
    return new THREE.CubicBezierCurve3(a.clone(), a.clone().addScaledVector(dir, 0.12).addScaledVector(UP, h * 1.33).add(sideways), b.clone().addScaledVector(dir, -0.12).addScaledVector(UP, h * 1.33).add(sideways), b.clone());
  }
  addWire(w) {
    const m = new THREE.MeshStandardMaterial({ color: COLORS[w.color] || w.color, roughness: 0.42 }); if (w.touch) { m.transparent = true; m.opacity = 0.35; }
    if (w.color === 'tierra') { m.map = this.earthTex ||= canvasTex(64, 64, x => { x.fillStyle = '#3f9e45'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#ffe14a'; x.fillRect(0, 0, 64, 26); }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); m.color.set('#fff'); }
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); mesh.castShadow = true; const p1 = cyl(0.075, 0.1, 0.2, m), p2 = cyl(0.075, 0.1, 0.2, m); const g = group(mesh, p1, p2); const v = { w, g, mesh, p1, p2, off: Math.random() * 0.3, col: m.color.clone(), grow: w.fixed ? 1 : 0 }; this.wv.set(w.id, v); this.root.add(g); return v;
  }
  /** Lo que ocupan ahora las piezas, sus bornes y sus etiquetas. */
  plano() {
    const boxes = [], posts = []; for (const [id, v] of this.pv) { const [w, d] = DEFS[v.p.type].size, q = v.p.rot % 2; boxes.push({ x: v.p.x, z: v.p.z, hw: (q ? d : w) / 2 + 0.05, hd: (q ? w : d) / 2 + 0.05 }); for (const k in v.terms) { const t = this.tpos(id + '.' + k); posts.push([t.x, t.z]); } if (v.tag.visible && v.p.type !== 'caja') boxes.push({ x: v.tag.position.x, z: v.tag.position.z, hw: 0.3 + v.tag.text.length * 0.065, hd: 0.3, c: 16 }); }
    const wires = [...this.wv.values()].filter(v => !v.w.touch).map(v => { const a = this.tpos(v.w.a), b = this.tpos(v.w.b); return { id: v.w.id, a: [a.x, a.z], b: [b.x, b.z], ta: v.w.a, tb: v.w.b, color: v.w.color }; }); return { W: this.W, H: this.H, boxes, posts, wires };
  }
  /** La etiqueta acompaña a la pieza sin salirse del tablero. */
  rotulo(v) { const t = v.tag.position.copy(v.g.position).add(v.tagOff), h = this.H / 2 - 0.28; t.z = clamp(t.z, -h, h); }
  /** Sitio libre más cercano: al soltar una pieza encima de otra, se aparta sola. */
  libre(v) {
    const caja = (p, x, z) => { const T = Object.values(DEFS[p.type].terms), [w, d] = DEFS[p.type].size; let a = -w / 2, b = w / 2, c = -d / 2, e = d / 2; for (const [i, k] of T) { a = Math.min(a, i - 0.16); b = Math.max(b, i + 0.16); c = Math.min(c, k - 0.16); e = Math.max(e, k + 0.16); } for (let r = 0; r < p.rot; r++) [a, b, c, e] = [-e, -c, a, b]; return [x + a, x + b, z + c, z + e]; };
    const O = [...this.pv.values()].filter(o => o !== v).map(o => caja(o.p, o.p.x, o.p.z)), X = this.W / 2 - 0.9, Z = this.H / 2 - 0.8, choca = (x, z) => { const [a, b, c, e] = caja(v.p, x, z); return O.some(q => a < q[1] + 0.12 && b > q[0] - 0.12 && c < q[3] + 0.6 && e > q[2] - 0.6); };
    const { x, z } = v.p; if (!choca(x, z)) return; let best = null, bd = 1e9; for (let i = -Math.floor(X * 5); i <= X * 5; i++) for (let k = -Math.floor(Z * 5); k <= Z * 5; k++) { const d = Math.hypot(i / 5 - x, k / 5 - z); if (d < bd && !choca(i / 5, k / 5)) { bd = d; best = [i / 5, k / 5]; } } if (best) this.move(v, ...best);
  }
  cruces() { return this.plan?.cruces ?? 0; }
  /** Vuelve a trazar todos los cables. */
  tidy(rapido) { const p = this.plano(); this.plan = trazar(rapido ? { ...p, vueltas: 0 } : p); for (const v of this.wv.values()) this.shape(v); }
  shape(v) {
    const key = JSON.stringify(this.plan?.rutas.get(v.w.id) || [v.w.id, this.tpos(v.w.a).x, this.tpos(v.w.b).x, this.tpos(v.w.a).z, this.tpos(v.w.b).z]); if (key === v.key) return; v.key = key;
    const a = this.tpos(v.w.a), b = this.tpos(v.w.b); v.c = v.w.touch ? this.curve(a, b, v.w) : new Poly(shape3d(this.plan?.rutas.get(v.w.id) || [[a.x, a.z], [b.x, b.z]], 0.17)); v.len = v.c.getLength(); v.pts = v.c.getSpacedPoints(Math.max(8, Math.ceil(v.len * 5)));
    v.mesh.geometry.dispose(); v.mesh.geometry = new THREE.TubeGeometry(v.c, Math.max(12, Math.ceil(v.len * 11)), v.w.touch ? 0.03 : 0.056, 8); if (v.mesh.material.map) { const uv = v.mesh.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i) * v.len * 2.2); }
    v.p1.position.copy(a).y = 0.17; v.p2.position.copy(b).y = 0.17;
  }

  // ───── puntas del polímetro y pinza ─────
  makeProbes() {
    this.probes = {}; for (const [k, m, x] of [['red', M.red, 5], ['black', M.black, 5.7]]) {
      const pen = group(cyl(0.012, 0.03, 0.42, M.steel, 0, 0, 0, 12), cyl(0.085, 0.06, 0.18, m, 0, 0.36, 0, 16), cyl(0.12, 0.12, 0.05, m, 0, 0.54, 0, 16), cyl(0.09, 0.1, 0.95, m, 0, 0.58, 0, 16)); pen.rotation.set(-0.3, 0, k === 'red' ? 0.3 : -0.3);
      const g = group(pen), line = new THREE.Mesh(new THREE.BufferGeometry(), m); line.castShadow = true; const rest = new V3(x, 0.02, this.H / 2 - 0.75); g.position.copy(rest); this.root.add(g, line); this.probes[k] = { g, pen, line, rest, pos: rest.clone(), last: new V3(99, 0, 0) };
    }
  }
  tickProbes(dt) {
    if (!this.probes) return; for (const k of ['red', 'black']) {
      const P = this.probes[k], t = this.B.meter[k]; if (this.drag?.probe !== k) { if (t && this.B.hasTerm(t)) { this.tpos(t, P.pos); } else P.pos.copy(P.rest); }
      P.g.position.lerp(P.pos, 1 - Math.exp(-dt * 18)); if (P.g.position.distanceToSquared(P.last) > 1e-5) { P.last.copy(P.g.position); const a = P.pen.localToWorld(new V3(0, 1.5, 0)); const e = this.ground(this.dom.clientWidth - 90, this.dom.clientHeight - 60 + (k === 'red' ? 0 : 14)); P.line.geometry.dispose(); P.line.geometry = new THREE.TubeGeometry(new THREE.CubicBezierCurve3(a, a.clone().add(new V3(0.2, 0.9, 0.7)), e.clone().add(new V3(-1.2, 0.3, -0.5)), e), 28, 0.04, 7); }
    }
  }
  tickClamp() {
    const id = this.B.clampOn, v = id && this.wv.get(id); if (!v) { if (this.clampG) this.clampG.visible = false; return; }
    if (!this.clampG || !this.clampG.parent) { this.clampG = group(torus(0.24, 0.07, M.yellow, 0, 0, 0, false), box(0.3, 0.7, 0.2, M.dark, 0, 0.26, 0, 0.05), box(0.34, 0.3, 0.24, M.yellow, 0, 0.4, 0, 0.05)); this.root.add(this.clampG); }
    this.clampG.visible = true; const p = v.c.getPointAt(0.5), t = v.c.getTangentAt(0.5); this.clampG.position.copy(p); this.clampG.lookAt(p.clone().add(t));
  }

  // ───── encuadre ─────
  setSafe(s) { this.safe = s; this.fit(); }
  fit(now) {
    const w = this.dom.clientWidth, h = this.dom.clientHeight; if (!w || !this.B) return; const c = this.camera; c.aspect = w / h; c.clearViewOffset(); c.updateProjectionMatrix();
    const s = this.safe || { l: 0, r: 0, t: 0, b: 0 }; let x0 = 99, x1 = -99, z0 = 99, z1 = -99; for (const p of this.B.parts) { const [a, b] = DEFS[p.type].size, q = p.rot % 2; const hw = (q ? b : a) / 2 + 0.5, hd = (q ? a : b) / 2 + 0.75; x0 = Math.min(x0, p.x - hw); x1 = Math.max(x1, p.x + hw); z0 = Math.min(z0, p.z - hd - 0.8); z1 = Math.max(z1, p.z + hd + 0.5); }
    if (this.B.level.free) { x0 = -6.4; x1 = 6.4; z0 = -3.9; z1 = 4; }
    if (x1 - x0 < 8) { const m = (x0 + x1) / 2; x0 = m - 4; x1 = m + 4; } const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dir = new V3(0, 0.86, 0.52).normalize(); const sw = (w - s.l - s.r) / w, sh = (h - s.t - s.b) / h, q = new V3(); let D = 5; 
    for (; D < 70; D += 0.25) { c.position.set(cx, 0, cz).addScaledVector(dir, D); c.lookAt(cx, 0, cz); c.updateMatrixWorld(); let ok = true; for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { q.set(x, 0.5, z).project(c); if (Math.abs(q.x) > sw * 0.97 || Math.abs(q.y) > sh * 0.97) { ok = false; break; } } if (ok) break; }
    if (this.scene.fog) { this.scene.fog.near = D + 6; this.scene.fog.far = D + 34; } this.home = new V3(cx, 0, cz); this.dist = D; this.dir = dir; c.setViewOffset(w, h, (s.r - s.l) / 2, (s.b - s.t) / 2, w, h); this.place(true);
    if (this.probes) { const m = w < 760 ? 176 : 226; for (const [k, o] of [['red', 120], ['black', 62]]) { const P = this.probes[k]; P.rest.copy(h > w ? this.ground(w * (k === 'red' ? 0.36 : 0.52), h - 165) : this.ground(w - m - 14 - o, h - 34)); if (now) P.g.position.copy(P.rest); } }
  }
  place() { const c = this.camera, t = this.home.clone().add(this.pan); c.position.copy(t).addScaledVector(this.dir, this.dist / this.zoom); if (this.shake > 0.002) c.position.add(new V3(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(this.shake)); c.lookAt(t); c.updateMatrixWorld(); }
  screen(v) { const p = v.clone().project(this.camera); return { x: (p.x + 1) / 2 * this.dom.clientWidth, y: (1 - p.y) / 2 * this.dom.clientHeight }; }
  ground(x, y, h = 0) { const r = this.ray(x, y); const t = (h - r.ray.origin.y) / r.ray.direction.y; return r.ray.origin.clone().addScaledVector(r.ray.direction, t); }
  ray(x, y) { const r = this._r ||= new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(x / this.dom.clientWidth * 2 - 1, 1 - y / this.dom.clientHeight * 2), this.camera); return r; }

  // ───── gestos ─────
  nearTerm(x, y, max = 26) { let best = null, bd = max; for (const [id, v] of this.pv) for (const k in v.terms) { const s = this.screen(this.tpos(id + '.' + k)), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = id + '.' + k; } } return best; }
  nearWire(x, y, max = 11) { let best = null, bd = max; for (const v of this.wv.values()) { if (v.w.touch) continue; let pr = null; for (const p of v.pts) { const s = this.screen(p); if (pr) { const dx = s.x - pr.x, dy = s.y - pr.y, t = clamp(((x - pr.x) * dx + (y - pr.y) * dy) / (dx * dx + dy * dy || 1)); const d = Math.hypot(pr.x + dx * t - x, pr.y + dy * t - y); if (d < bd) { bd = d; best = v; } } pr = s; } } return best && { v: best, d: bd }; }
  hitPart(x, y) { const h = this.ray(x, y).intersectObjects([...this.pv.values()].map(v => v.hit), false)[0]; return h ? h.object.userData.part : null; }
  nearProbe(x, y) { if (!this.probes) return null; let best = null, bd = 30; for (const k of ['red', 'black']) { const P = this.probes[k]; for (const h of [0.1, 0.6, 1.2]) { const s = this.screen(P.pen.localToWorld(new V3(0, h, 0))), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = k; } } } return best; }
  pick(x, y, touch) {
    const pr = this.nearProbe(x, y), t = this.nearTerm(x, y, touch ? 34 : 22); if (t && !(pr && this.B.meter[pr] !== t && this.B.meter[pr])) { if (!pr) return { term: t }; }
    if (pr) return { probe: pr }; const w = this.nearWire(x, y, touch ? 18 : 11), p = this.hitPart(x, y); if (w && p) { const s = this.screen(this.pv.get(p).g.position.clone().setY(0.3)); if (Math.hypot(s.x - x, s.y - y) < 13) return { part: p }; } if (w && (!p || w.d < 6)) return { wire: w.v.w.id }; if (p) return { part: p }; return {};
  }
  bind() {
    const el = this.dom, pts = new Map(); this.off = []; const on = (e, f, o) => { el.addEventListener(e, f, o); };
    const xy = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    on('pointerdown', e => {
      if (!this.active) return; const [x, y] = xy(e); pts.set(e.pointerId, [x, y]); try { el.setPointerCapture(e.pointerId); } catch { }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; this.endDrag(); this.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: this.zoom }; return; }
      const h = e.button === 2 || e.button === 1 ? {} : this.pick(x, y, e.pointerType === 'touch'); this.cb.down?.(); this.drag = { ...h, x0: x, y0: y, x, y, moved: false, pan0: this.pan.clone() };
      if (h.part) { const v = this.pv.get(h.part), g = this.ground(x, y); this.drag.off = v.g.position.clone().sub(g); }
    });
    on('pointermove', e => {
      if (!this.active) return; const [x, y] = xy(e); if (pts.has(e.pointerId)) pts.set(e.pointerId, [x, y]);
      if (this.pinch && pts.size === 2) { const [a, b] = [...pts.values()]; this.zoom = clamp(this.pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / this.pinch.d, 0.8, 2.6); return; }
      const d = this.drag; if (!d) { this.hover = this.pick(x, y); this.cb.hover?.(this.hover, x, y); el.style.cursor = this.hover.term ? 'crosshair' : this.hover.probe ? 'grab' : this.hover.wire || this.hover.part ? 'pointer' : 'default'; return; }
      d.x = x; d.y = y; if (!d.moved && Math.hypot(x - d.x0, y - d.y0) > 6) { d.moved = true; this.cb.hover?.({}); } if (!d.moved) return;
      if (d.term) { d.to = this.nearTerm(x, y, 38); if (d.to === d.term) d.to = null; this.preview(d.term, d.to, x, y); }
      else if (d.probe) { const t = this.nearTerm(x, y, 38), P = this.probes[d.probe]; d.to = t; if (t) this.tpos(t, P.pos); else P.pos.copy(this.ground(x, y, 0.25)); }
      else if (d.part) { const v = this.pv.get(d.part), g = this.ground(x, y).add(d.off); this.move(v, clamp(Math.round(g.x * 5) / 5, -this.W / 2 + 0.9, this.W / 2 - 0.9), clamp(Math.round(g.z * 5) / 5, -this.H / 2 + 0.8, this.H / 2 - 0.8)); }
      else if (!d.wire) { const a = this.ground(d.x0, d.y0), b = this.ground(x, y); const k = this.dist / this.zoom / this.dom.clientHeight * 0.6; this.pan.set(clamp(d.pan0.x - (x - d.x0) * k, -5, 5), 0, clamp(d.pan0.z - (y - d.y0) * k, -4, 4)); }
    });
    const up = e => { pts.delete(e.pointerId); if (this.pinch) { if (pts.size < 2) this.pinch = null; return; } const d = this.drag; if (!d || !this.active) { this.drag = null; return; } this.drag = null; this.preview(); if (d.moved && d.part) { this.libre(this.pv.get(d.part)); this.tidy(); } if (d.moved) { if (d.term && d.to) this.cb.wire(d.term, d.to, this.color); else if (d.probe) { this.B.probe(d.probe, d.to || null); if (d.to) this.cb.probe?.(); } } else if (e.type !== 'pointercancel') { if (d.part) this.cb.part(d.part); else if (d.wire) this.cb.wireClick(d.wire); else if (d.term) this.cb.term?.(d.term); else this.cb.empty?.(); } };
    on('pointerup', up); on('pointercancel', up); on('contextmenu', e => e.preventDefault()); on('wheel', e => { if (!this.active) return; e.preventDefault(); this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * 0.001), 0.8, 2.6); }, { passive: false });
  }
  endDrag() { this.drag = null; this.preview(); }
  move(v, x, z) { if (v.p.x === x && v.p.z === z) return; v.p.x = x; v.p.z = z; v.g.position.set(x, 0, z); this.rotulo(v); this.tidy(true); }
  preview(a, b, x, y) {
    if (!a) { if (this.prev) this.prev.visible = false; return; } if (!this.prev || !this.prev.parent) { this.prev = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ roughness: 0.4 })); this.root.add(this.prev); }
    const A = this.tpos(a), B2 = b ? this.tpos(b) : this.ground(x, y, 0.5); this.prev.material.color.set(this.color === 'tierra' ? '#8ccf3f' : COLORS[this.color]); this.prev.material.emissive.set(b ? '#40301a' : '#000'); this.prev.geometry.dispose(); this.prev.geometry = new THREE.TubeGeometry(this.curve(A, B2), 26, 0.06, 8); this.prev.visible = true;
  }
  /** Marca con un cable fantasma el siguiente paso de la solución. */
  ghost(a, b) {
    if (this.ghostG) { free(this.ghostG); this.root.remove(this.ghostG); } this.ghostG = null; if (!a) return; const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.4), transparent: true, opacity: 0.7, toneMapped: false });
    if (b) g.add(new THREE.Mesh(new THREE.TubeGeometry(this.curve(this.tpos(a), this.tpos(b)), 40, 0.045, 8), m), torus(0.28, 0.04, m, ...this.tpos(a).toArray()), torus(0.28, 0.04, m, ...this.tpos(b).toArray())); else { const v = this.pv.get(a); if (!v) return; const r = Math.max(...DEFS[v.p.type].size) * 0.62; g.add(torus(r, 0.05, m, v.g.position.x, 0.1, v.g.position.z)); } g.userData.m = m; this.ghostG = g; this.root.add(g);
  }
  spark(id, n = 26) { const v = this.pv.get(id); if (!v) return; for (let i = 0; i < n; i++) this.sp.push({ p: v.g.position.clone().setY(0.8), v: new V3(Math.random() - 0.5, Math.random() * 0.9 + 0.2, Math.random() - 0.5).multiplyScalar(9), l: 0.5 + Math.random() * 0.5 }); this.shake = 0.12; }
  smoke(id) { const v = this.pv.get(id); if (!v) return; v.smoke ||= smokeFx(10); v.smoke.position.y = 0.6; if (!v.smoke.parent) v.g.add(v.smoke); v.smokeT = 3; }

  update(dt) {
    const B = this.B; if (!B) return; const t = this.time += dt; this.sync(); this.shake *= Math.exp(-dt * 7); this.place();
    const lamps = []; for (const v of this.pv.values()) {
      v.pop = Math.min(1, v.pop + dt * 3.2); const k = v.pop, e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); if (k < 1 || v.g.scale.x !== 1) v.g.scale.setScalar(k >= 1 ? 1 : Math.max(0.01, e));
      v.body.tick?.(v.p, t, dt, B); v.tag.set(tag(v.p)); if (v.smoke) { v.smokeT -= dt; v.smoke.run(clamp(v.smokeT), t); }
      if (v.lamp && v.p.lum > 0.02) lamps.push(v); const hot = this.drag?.moved && (this.drag.term || this.drag.probe); for (const k in v.terms) { const T = v.terms[k], on = (this.drag?.to === v.p.id + '.' + k) || this.hover?.term === v.p.id + '.' + k; const s = lerp(T.ring.scale.x, on ? 1.7 : hot ? 1.25 : 1, 0.3); T.ring.scale.set(s, s, s); }
    }
    lamps.sort((a, b) => b.p.lum - a.p.lum); this.lamps.forEach((l, i) => { const v = lamps[i]; if (v) { l.position.copy(v.g.position); l.position.y = v.lamp.y; l.color.set(v.lamp.color); } l.intensity = lerp(l.intensity, v ? v.lamp.k * Math.min(1.5, Math.pow(v.p.lum, 0.6)) : 0, 0.3); });
    this.tickWires(t, dt); this.tickProbes(dt); this.tickClamp(); if (this.ghostG) this.ghostG.userData.m.opacity = 0.45 + 0.4 * Math.sin(t * 5);
    const m4 = new THREE.Matrix4(); this.sp = this.sp.filter(s => (s.l -= dt) > 0); this.sp.forEach((s, i) => { if (i >= 80) return; s.v.y -= 16 * dt; s.p.addScaledVector(s.v, dt); if (s.p.y < 0.05) { s.p.y = 0.05; s.v.y *= -0.4; } m4.makeScale(1, 1, 1).scale(new V3().setScalar(s.l * 1.4)).setPosition(s.p); this.sparks.setMatrixAt(i, m4); }); this.sparks.count = Math.min(80, this.sp.length); this.sparks.instanceMatrix.needsUpdate = true;
  }
  tickWires(t, dt) {
    let n = 0; const m = new THREE.Matrix4(), p = new V3(), gap = 0.36, ac = this.B.mode === 'ac'; let lo = 0, hi = 1; if (this.vision) { lo = Infinity; hi = -Infinity; for (const v of this.wv.values()) { const u = this.B.v(v.w.a); lo = Math.min(lo, u); hi = Math.max(hi, u); } if (hi - lo < 0.5) hi = lo + 0.5; }
    for (const v of this.wv.values()) {
      const i = v.w.i, a = Math.abs(i); if (this.vision) { const u = clamp((this.B.v(v.w.a) - lo) / (hi - lo)); v.mesh.material.color.setHSL(lerp(0.6, 0.0, u), 0.85, 0.5); v.mesh.material.emissive.setHSL(lerp(0.6, 0, u), 0.9, 0.25); } else if (v.was) { v.mesh.material.color.copy(v.col); v.mesh.material.emissive.set('#000'); } v.was = this.vision;
      const sel = this.sel === v.w.id || this.hover?.wire === v.w.id; if (!this.vision) v.mesh.material.emissive.setScalar(sel ? 0.16 : 0); if (v.grow < 1) { v.grow = Math.min(1, v.grow + dt * 4); v.mesh.geometry.setDrawRange(0, Math.floor(v.mesh.geometry.index.count * v.grow / 48) * 48); if (v.grow >= 1) v.mesh.geometry.setDrawRange(0, Infinity); }
      const sp = a < 2e-4 ? 0 : 1.5 * Math.pow(a, 0.32); let o; if (ac) o = v.off + (sp ? Math.sin(t * 9) * Math.min(0.17, 0.07 * sp) : 0); else { v.off -= Math.sign(i) * Math.min(3.4, sp) * dt; o = v.off; }
      const k = Math.floor(v.len / gap), base = ((o / gap) % 1 + 1) % 1, sc = sp ? 1 : 0.62; for (let q = 0; q < k && n < 1800; q++) { const u = (q + base) / k; v.c.getPoint(clamp(u), p); p.y += 0.055; m.makeScale(sc, sc, sc).setPosition(p); this.dots.setMatrixAt(n++, m); }
    }
    this.dots.count = n; this.dots.instanceMatrix.needsUpdate = true;
  }
}
