import * as THREE from 'three';
import { CIRCUITS, CIRCUIT_IDS, CATALOG } from './sim.js';
import { fmtN } from './util.js';
import { buildDecor, getShadowTex } from './decor.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const H = 2.7, T = 0.12;

export const ROOMS = {
  salon: { name: 'Salón', x0: 0, x1: 6, z0: 0, z1: 6, wall: 0xf1e2c6, floor: 'wood', ceil: 0xf6f1e8 },
  cocina: { name: 'Cocina', x0: 0, x1: 6, z0: 6, z1: 12, wall: 0xe4ecd6, floor: 'tile', ceil: 0xf6f6f2 },
  pasillo: { name: 'Pasillo', x0: 6, x1: 9, z0: 0, z1: 12, wall: 0xeee6d8, floor: 'wood2', ceil: 0xf6f1e8 },
  dormitorio: { name: 'Dormitorio gamer', x0: 9, x1: 16, z0: 0, z1: 6, wall: 0x5b4f9e, floor: 'dark', ceil: 0x8a80c4 },
  bano: { name: 'Baño', x0: 9, x1: 16, z0: 6, z1: 9, wall: 0xeef6fb, floor: 'tile2', ceil: 0xf4f8fb },
  lavadero: { name: 'Lavadero', x0: 9, x1: 16, z0: 9, z1: 12, wall: 0xe6e6e6, floor: 'tile', ceil: 0xf4f4f4 },
  terraza: { name: 'Terraza', x0: -3, x1: 0, z0: 0, z1: 6, wall: 0xb9a58c, floor: 'terrace', ceil: null },
};
export function roomAt(x, z) {
  for (const [id, r] of Object.entries(ROOMS)) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return id;
  return null;
}

// ---------- texturas procedurales ----------
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
function woodTex(a, b) {
  return canvasTex(256, 256, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * 32, w, 32);
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; g.strokeRect(((i * 97) % 256) - 256, i * 32, 512, 32);
      for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(0,0,0,.04)'; g.beginPath(); const y = i * 32 + 6 + k * 9; g.moveTo(0, y); g.bezierCurveTo(80, y + 3, 170, y - 3, 256, y + 1); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect((i * 83) % 256, i * 32, 2, 32);
    }
  }, [3, 3]);
}
function tileTex(a, b, n = 4) {
  return canvasTex(256, 256, (g, w) => {
    const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, [3, 3]);
}
function cityTex() {
  return canvasTex(1024, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0a26'); gr.addColorStop(1, '#2a1f4f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + Math.random() * 0.7) + ')'; g.fillRect(Math.random() * w, Math.random() * h * 0.5, 1.5, 1.5); }
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(820, 50, 22, 0, 7); g.fill();
    let x = 0;
    while (x < w) {
      const bw = 30 + Math.random() * 70, bh = 60 + Math.random() * 150;
      g.fillStyle = ['#151233', '#1b1740', '#100e28'][Math.floor(Math.random() * 3)];
      g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 8; yy < h - 6; yy += 12) for (let xx = x + 5; xx < x + bw - 6; xx += 10)
        if (Math.random() < 0.35) { g.fillStyle = Math.random() < 0.8 ? '#ffd76a' : '#7fd8ff'; g.fillRect(xx, yy, 5, 6); }
      x += bw + 2;
    }
  });
}
function posterTex(kind) {
  return canvasTex(256, 360, (g, w, h) => {
    if (kind === 0) {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff4fd8'); gr.addColorStop(1, '#3b1c7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(128, 150, 70, 0, 7); g.fill();
      g.fillStyle = '#3b1c7a'; for (let i = 0; i < 6; i++) g.fillRect(40, 140 + i * 14, 176, 5);
      g.strokeStyle = '#2ff3ff'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, 250 + i * 14); g.lineTo(w, 250 + i * 14); g.stroke(); }
      g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('VOLTIO', 128, 60); g.font = '18px sans-serif'; g.fillText('GAME CUP 2026', 128, 340);
    } else {
      g.fillStyle = '#111'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffd43b'; g.lineWidth = 10; g.beginPath(); g.moveTo(150, 30); g.lineTo(80, 190); g.lineTo(140, 190); g.lineTo(100, 330); g.lineTo(190, 150); g.lineTo(130, 150); g.lineTo(170, 30); g.closePath(); g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('230 V · 50 Hz', 128, 350);
    }
  });
}
export function labelTex(lines, opts = {}) {
  const w = opts.w || 512, h = opts.h || 128;
  return canvasTex(w, h, (g) => {
    g.fillStyle = opts.bg || 'rgba(13,11,24,.88)';
    roundRect(g, 4, 4, w - 8, h - 8, 18); g.fill();
    if (opts.stripe) { g.fillStyle = opts.stripe; g.fillRect(4, 4, 14, h - 8); }
    g.strokeStyle = opts.border || '#ffd43b'; g.lineWidth = 5; roundRect(g, 4, 4, w - 8, h - 8, 18); g.stroke();
    g.fillStyle = opts.fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((l, i) => {
      g.font = (i === 0 ? 'bold ' : '') + (opts.size || 44) * (i === 0 ? 1 : 0.8) + 'px "Space Grotesk", Inter, sans-serif';
      g.fillText(l, w / 2 + (opts.stripe ? 6 : 0), h * (i + 0.5) / n + (n > 1 ? (i === 0 ? 4 : -4) : 0));
    });
  });
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }


function splitSegs(segs, cuts) {
  const out = [];
  for (const [a, b, t] of segs) {
    if (t !== 'full') { out.push([a, b, t]); continue; }
    let s = a;
    for (const c of cuts) if (c > s + 0.01 && c < b - 0.01) { out.push([s, c, t]); s = c; }
    out.push([s, b, t]);
  }
  return out;
}

// ---------- materiales ----------
const matCache = new Map();
function M(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!opts.unique && matCache.has(key)) return matCache.get(key);
  const { unique, ...rest } = opts; // «unique» es nuestro, no de three.js (si se le pasa, avisa por consola)
  const m = new THREE.MeshLambertMaterial({ color, ...rest });
  if (!opts.unique) matCache.set(key, m);
  return m;
}
function glowMat(color) { return new THREE.MeshLambertMaterial({ color: 0x222222, emissive: color, emissiveIntensity: 0 }); }

export class World {
  constructor() {
    this.scene = new THREE.Scene();
    this.daylight = 0;
    this.scene.background = new THREE.Color(0x07061a);
    this.scene.fog = new THREE.Fog(0x07061a, 30, 70);
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.05, 120);
    this.colliders = [];
    this.interactables = [];
    this.appl = {};      // id -> {group, glow:[mats], update(fn)}
    this.lights = {};    // room -> {lights:[PointLight], lamp mats}
    this.sockets = [];
    this.switches = {};
    this.levers = {};
    this.labels = [];
    this.particles = [];
    this.boxes = [];
    this.occluders = [];
    this.t = 0;
    this.build();
    this.mergeStatic();
    const hitSet = new Set(this.interactables);
    this.occluders = [];
    this.scene.traverse(o => {
      if (!o.isMesh || hitSet.has(o) || !o.material || o.material.visible === false || o.userData.noOcc) return;
      let p = o; while (p) { if (p === this.camera) return; p = p.parent; }
      this.occluders.push(o);
    });
  }

  addCollider(x0, x1, z0, z1, ref) { this.colliders.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), ref }); }

  box(w, h, d, mat, x, y, z, parent = this.scene, collide = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y + h / 2, z);
    parent.add(m);
    if (collide) this.addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    return m;
  }
  rbox(w, h, d, r, mat, x, y, z, parent = this.scene) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat);
    m.position.set(x, y + h / 2, z); parent.add(m); return m;
  }
  cyl(r, h, mat, x, y, z, parent = this.scene, seg = 20) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
    m.position.set(x, y + h / 2, z); parent.add(m); return m;
  }

  wallMat(room) {
    const r = ROOMS[room];
    if (!r) return M(0x8a7a66);
    if (false) {
      if (!this['wt_' + room]) {
        const t = room === 'bano' ? tileTex('#cfe9f6', '#e8f6fd', 6) : tileTex('#e2f3ea', '#f5fbf7', 6);
        t.repeat.set(2, 1.4);
        this['wt_' + room] = new THREE.MeshLambertMaterial({ map: t });
      }
      return this['wt_' + room];
    }
    return M(r.wall);
  }
  // pared a lo largo de Z en x fija
  wallX(x, z0, z1, gaps = [], h = H, collide = true) {
    const segs = []; let s = z0;
    for (const [a, b, w] of gaps) { segs.push([s, a, 'full']); segs.push([a, b, w || 'lintel']); s = b; }
    segs.push([s, z1, 'full']);
    for (const [a, b, type] of splitSegs(segs, [6, 9])) {
      if (b - a < 0.01) continue;
      const zm = (a + b) / 2;
      const right = roomAt(x + 0.2, zm), left = roomAt(x - 0.2, zm);
      const mats = [this.wallMat(right), this.wallMat(left), M(0xdddddd), M(0xdddddd), M(0xcccccc), M(0xcccccc)];
      if (typeof type === 'object' && type.win) { // hueco de ventana: antepecho abajo y dintel arriba
        const [y0, y1] = type.win;
        const lo = new THREE.Mesh(new THREE.BoxGeometry(T, y0, b - a), mats); lo.position.set(x, y0 / 2, zm); this.scene.add(lo); this.occluders.push(lo);
        const up = new THREE.Mesh(new THREE.BoxGeometry(T, H - y1, b - a), mats); up.position.set(x, y1 + (H - y1) / 2, zm); this.scene.add(up); this.occluders.push(up);
        if (collide) this.addCollider(x - T / 2, x + T / 2, a, b);
        this.box(T + 0.03, 0.09, b - a, M(0xf8f9fa), x, 0, zm); this.box(T + 0.05, 0.05, b - a, M(0xffffff), x, H - 0.05, zm);
        continue;
      }
      if (type === 'full') {
        const m = new THREE.Mesh(new THREE.BoxGeometry(T, h, b - a), mats); m.position.set(x, h / 2, zm); this.scene.add(m); this.occluders.push(m);
        if (collide) this.addCollider(x - T / 2, x + T / 2, a, b);
        if (h === H) { this.box(T + 0.03, 0.09, b - a, M(0xf8f9fa), x, 0, zm); this.box(T + 0.05, 0.05, b - a, M(0xffffff), x, H - 0.05, zm); }
      } else if (h > 2.2) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(T, h - 2.15, b - a), mats); m.position.set(x, 2.15 + (h - 2.15) / 2, zm); this.scene.add(m);
        this.box(T + 0.05, 0.05, b - a, M(0xffffff), x, H - 0.05, zm); // moldura del techo, seguida sobre la puerta
        // marco de puerta
        const fm = M(0xffffff);
        this.box(T + 0.04, 0.06, b - a, fm, x, 2.1, zm);
        this.box(T + 0.04, 2.15, 0.06, fm, x, 0, a); this.box(T + 0.04, 2.15, 0.06, fm, x, 0, b);
        this.box(T + 0.08, 0.012, b - a - 0.06, M(0xc8ad84), x, 0, zm); // umbral: tapa la junta entre los dos suelos
      }
    }
  }
  wallZ(z, x0, x1, gaps = [], h = H, collide = true) {
    const segs = []; let s = x0;
    for (const [a, b, w] of gaps) { segs.push([s, a, 'full']); segs.push([a, b, w || 'lintel']); s = b; }
    segs.push([s, x1, 'full']);
    for (const [a, b, type] of splitSegs(segs, [0, 6, 9])) {
      if (b - a < 0.01) continue;
      const xm = (a + b) / 2;
      const front = roomAt(xm, z + 0.2), back = roomAt(xm, z - 0.2);
      const mats = [M(0xcccccc), M(0xcccccc), M(0xdddddd), M(0xdddddd), this.wallMat(front), this.wallMat(back)];
      if (typeof type === 'object' && type.win) {
        const [y0, y1] = type.win;
        const lo = new THREE.Mesh(new THREE.BoxGeometry(b - a, y0, T), mats); lo.position.set(xm, y0 / 2, z); this.scene.add(lo); this.occluders.push(lo);
        const up = new THREE.Mesh(new THREE.BoxGeometry(b - a, H - y1, T), mats); up.position.set(xm, y1 + (H - y1) / 2, z); this.scene.add(up); this.occluders.push(up);
        if (collide) this.addCollider(a, b, z - T / 2, z + T / 2);
        this.box(b - a, 0.09, T + 0.03, M(0xf8f9fa), xm, 0, z); this.box(b - a, 0.05, T + 0.05, M(0xffffff), xm, H - 0.05, z);
        continue;
      }
      if (type === 'full') {
        const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, h, T), mats); m.position.set(xm, h / 2, z); this.scene.add(m); this.occluders.push(m);
        if (collide) this.addCollider(a, b, z - T / 2, z + T / 2);
        if (h === H) { this.box(b - a, 0.09, T + 0.03, M(0xf8f9fa), xm, 0, z); this.box(b - a, 0.05, T + 0.05, M(0xffffff), xm, H - 0.05, z); }
      } else if (h > 2.2) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, h - 2.15, T), mats); m.position.set(xm, 2.15 + (h - 2.15) / 2, z); this.scene.add(m);
        this.box(b - a, 0.05, T + 0.05, M(0xffffff), xm, H - 0.05, z); // moldura seguida sobre la puerta
      }
    }
  }

  // plano en pared: face = '+x','-x','+z','-z' indica hacia dónde mira
  wallPlane(w, h, mat, x, y, z, face) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.y = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[face];
    this.scene.add(m); return m;
  }
  faceGroup(x, y, z, face) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    g.rotation.y = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[face];
    this.scene.add(g); return g;
  }

  register(mesh, data) {
    mesh.userData.interact = data;
    this.interactables.push(mesh);
  }

  build() {
    const S = this.scene;
    // luces generales
    this.hemi = new THREE.HemisphereLight(0xe4e0f2, 0x8a8278, 0.45);
    S.add(this.hemi);
    const moon = new THREE.DirectionalLight(0x9db4ff, 0.35); moon.position.set(-20, 30, 10); S.add(moon); this.sun = moon; // luna de noche, sol de día

    // suelo exterior y cielo
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M(0x0d0c1c)); this.groundMat = ground.material;
    ground.rotation.x = -Math.PI / 2; ground.position.y = -6; S.add(ground);
    this.buildSkyline();
    const stars = new THREE.BufferGeometry(); const sp = [];
    for (let i = 0; i < 500; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2 + 0.15, r = 80; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
    stars.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, fog: false, transparent: true }); S.add(new THREE.Points(stars, this.starMat));

    // suelos y techos
    const floorTex = {
      wood: woodTex('#b9814f', '#a8703f'), wood2: woodTex('#c79a63', '#b88a55'), dark: woodTex('#6b5a7e', '#614f73'),
      tile: tileTex('#e9e4da', '#d8d1c3'), tile2: tileTex('#bfe3f2', '#e9f6fb'), terrace: tileTex('#9c6b4e', '#8a5c41'),
    };
    for (const [id, r] of Object.entries(ROOMS)) {
      const w = r.x1 - r.x0, d = r.z1 - r.z0;
      const t = floorTex[r.floor].clone(); t.needsUpdate = true; t.repeat.set(w / 2, d / 2);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: t }));
      f.rotation.x = -Math.PI / 2; f.position.set((r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2); S.add(f);
      if (r.ceil != null) {
        const cm = new THREE.MeshLambertMaterial({ color: r.ceil, emissive: r.ceil, emissiveIntensity: 0 }); (this.ceilMats = this.ceilMats || {})[id] = cm;
        const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), cm);
        c.rotation.x = Math.PI / 2; c.position.set((r.x0 + r.x1) / 2, H, (r.z0 + r.z1) / 2); S.add(c);
      }
    }
    // forjado / losa exterior bajo la casa
    this.box(19.4, 0.3, 12.4, M(0x6d6256), 6.5, -0.34, 6);

    // paredes exteriores
    const WIN = { win: [0.9, 2.1] };
    this.wallZ(0, -0.06, 16.06, [[4.2, 5.4, WIN]]);
    this.wallZ(12, -0.06, 16.06, []);
    this.wallX(0, 0, 12, [[2, 3.2], [8.3, 9.7, WIN]]);
    this.wallX(16, 0, 12, [[1.1, 2.5, WIN], [7.1, 7.9, { win: [1.2, 1.8] }]]);
    // interiores
    this.wallX(6, 0, 12, [[2, 4.2], [8, 9.2]]);
    this.wallX(9, 0, 12, [[2.5, 3.7], [7, 8.1], [10, 11.1]]);
    this.wallZ(6, 0, 6, []);
    this.wallZ(6, 9, 16, []);
    this.wallZ(9, 9, 16, []);
    // barandilla terraza
    const rail = new THREE.MeshLambertMaterial({ color: 0x9fd3ff, transparent: true, opacity: 0.22, depthWrite: false });
    this.box(3, 0.95, 0.02, rail, -1.5, 0.05, 0.04, S, true);
    this.box(3, 0.95, 0.02, rail, -1.5, 0.05, 5.96, S, true);
    this.box(0.02, 0.95, 6, rail, -2.96, 0.05, 3, S, true);
    this.box(3, 0.05, 0.06, M(0x495057), -1.5, 0.0, 0.04); this.box(3, 0.05, 0.06, M(0x495057), -1.5, 0.0, 5.96); this.box(0.06, 0.05, 6, M(0x495057), -2.96, 0.0, 3);
    this.box(3, 0.04, 0.08, M(0x868e96), -1.5, 1.0, 0.04); this.box(3, 0.04, 0.08, M(0x868e96), -1.5, 1.0, 5.96);
    for (let z = 0; z <= 6; z += 1) this.box(0.04, 1.0, 0.04, M(0x868e96), -2.96, 0, z);
    for (let x = -2; x < 0; x += 1) { this.box(0.04, 1.0, 0.04, M(0x868e96), x, 0, 0.04); this.box(0.04, 1.0, 0.04, M(0x868e96), x, 0, 5.96); }
    this.box(0.12, 0.06, 6, M(0x222230), -2.96, 1.0, 3);
    // fachada exterior baja (para que no se vea "hueco")
    this.box(16.2, 0.42, 0.1, M(0x8c7a64), 8, -0.4, -0.12); // solo el canto del forjado: las ventanas quedan libres

    // puerta de entrada (decorativa) y puerta terraza abierta
    const door = this.wallPlane(1.0, 2.1, M(0x6b4a2e), 7.5, 1.05, 0.065, '+z');
    const mirilla = this.cyl(0.02, 0.02, M(0x111111), 7.5, 1.55, 0.075); mirilla.rotation.x = Math.PI / 2;

    // ventanas con ciudad nocturna
    const winMat = new THREE.MeshBasicMaterial({ color: 0x9fc5e8, transparent: true, opacity: 0.1, depthWrite: false });
    const mkWin = (x, z, face, w = 1.4, h = 1.2) => {
      const p = this.wallPlane(w, h, winMat, x, 1.5, z, face); p.userData.noOcc = true;
      { const g2 = this.faceGroup(x, 1.5, z, face); this.box(w + 0.16, 0.05, 0.2, M(0xf1f3f5), 0, -h / 2 - 0.08, 0.04, g2); } // alféizar
      (this.windowSpots = this.windowSpots || []).push({ x, z, face, w, h });
      const fm = M(0xffffff);
      const g = this.faceGroup(x, 1.5, z, face);
      this.box(w + 0.1, 0.06, 0.04, fm, 0, h / 2, 0, g); this.box(w + 0.1, 0.06, 0.04, fm, 0, -h / 2 - 0.06, 0, g);
      this.box(0.05, h, 0.04, fm, -w / 2, -h / 2, 0, g); this.box(0.05, h, 0.04, fm, w / 2, -h / 2, 0, g); this.box(0.04, h, 0.04, fm, 0, -h / 2, 0, g);
      return p;
    };
    mkWin(15.935, 1.8, '-x');
    mkWin(0.065, 9, '+x');
    mkWin(15.935, 7.5, '-x', 0.8, 0.6);
    mkWin(4.8, 0.065, '+z', 1.2);

    this.buildFurniture();
    this.buildLights();
    this.buildAppliances();
    this.buildSockets();
    this.buildSwitches();
    this.buildPanel();
    this.buildRegistro();
    this.buildPizarra();
    this.buildContador();
    this.buildBench();

    // linterna
    this.flash = new THREE.SpotLight(0xfff1d0, 0, 14, 0.5, 0.65, 1.6);
    this.flash.position.set(0.15, -0.1, 0);
    this.flash.target.position.set(0, -0.15, -1);
    this.camera.add(this.flash); this.camera.add(this.flash.target);
    // destello de chispazo
    this.flashLight = new THREE.PointLight(0xbfe3ff, 0, 8, 2); S.add(this.flashLight);
    S.add(this.camera);
  }

  buildFurniture() {
    const S = this.scene;
    // --- cocina: encimera y armarios ---
    const enc = M(0xf8f9fa), top = M(0x495057);
    this.box(4.5, 0.86, 0.62, enc, 3.15, 0, 11.69, S, true);
    this.box(4.52, 0.04, 0.66, top, 3.15, 0.86, 11.68);
    for (let x = 1.2; x < 5.4; x += 0.6) this.box(0.008, 0.7, 0.01, M(0xced4da), x, 0.08, 11.375);
    this.box(4.5, 0.7, 0.35, M(0xe9ecef), 3.15, 1.6, 11.82);
    for (let x = 1.2; x < 5.4; x += 0.6) this.box(0.008, 0.66, 0.01, M(0xced4da), x, 1.62, 11.64);
    // --- mueble TV (colisión) ---
    this.addCollider(2.1, 3.9, 0.075, 0.525);
    // --- dormitorio: escritorio ---
    this.box(1.7, 0.05, 0.75, M(0x111111), 12.5, 0.74, 0.45, S, true);
    this.box(0.05, 0.74, 0.7, M(0x222222), 11.7, 0, 0.45); this.box(0.05, 0.74, 0.7, M(0x222222), 13.3, 0, 0.45);
    const neon = new THREE.MeshBasicMaterial({ color: 0xff3df2 });
    this.box(1.7, 0.015, 0.02, neon, 12.5, 0.74, 0.83);
    this.c2Glow = [{ m: neon, base: 0xff3df2 }];
    const ledA = new THREE.MeshBasicMaterial({ color: 0x22e4ff }), ledB = new THREE.MeshBasicMaterial({ color: 0xff3df2 });
    this.box(6.8, 0.03, 0.03, ledA, 12.5, 2.62, 0.1); this.box(6.8, 0.03, 0.03, ledB, 12.5, 2.62, 5.9);
    this.ledStrips = [ledA, ledB];
    this.wallPlane(0.75, 1.05, new THREE.MeshLambertMaterial({ map: posterTex(0) }), 10.3, 1.6, 0.066, '+z');
    this.wallPlane(0.75, 1.05, new THREE.MeshLambertMaterial({ map: posterTex(1) }), 14.8, 1.6, 0.066, '+z');
    // --- baño: espejo y azulejos hasta 1,2 m ---
    const mirTex = canvasTex(128, 128, (g) => { // espejo: degradado frío con dos brillos en diagonal
      const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#e3f2fb'); gr.addColorStop(0.5, '#a9c9dc'); gr.addColorStop(1, '#d4e8f3'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(20, 128); g.lineTo(54, 128); g.lineTo(128, 54); g.lineTo(128, 20); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(66, 128); g.lineTo(76, 128); g.lineTo(128, 76); g.lineTo(128, 66); g.fill();
    });
    this.wallPlane(0.8, 0.8, new THREE.MeshBasicMaterial({ map: mirTex }), 12, 1.55, 8.935, '-z');
    const tt = tileTex('#cfe9f6', '#e8f6fd', 8);
    const tile = (len, x, z, face) => { const t = tt.clone(); t.needsUpdate = true; t.repeat.set(len / 1.2, 1); const m = new THREE.MeshLambertMaterial({ map: t }); this.wallPlane(len, 1.2, m, x, 0.6, z, face); };
    tile(6.88, 12.5, 6.063, '+z'); tile(6.88, 12.5, 8.937, '-z'); tile(2.88, 15.937, 7.5, '-x'); tile(0.94, 9.063, 6.53, '+x'); tile(0.84, 9.063, 8.52, '+x');
    // cenefa
    for (const [len, x, z, face] of [[6.88, 12.5, 6.066, '+z'], [6.88, 12.5, 8.934, '-z'], [2.88, 15.934, 7.5, '-x']]) this.wallPlane(len, 0.04, M(0x1c7ed6), x, 1.2, z, face);
    // --- lavadero ---
    // pila de lavar: mueble, pila con borde y fondo hundido, grifo con caño y mandos
    this.box(0.6, 0.62, 0.5, M(0xf1f3f5), 13.9, 0, 11.7, S, true); this.box(0.56, 0.01, 0.005, M(0xced4da), 13.9, 0.3, 11.448);
    this.box(0.6, 0.04, 0.5, M(0xffffff), 13.9, 0.62, 11.7); // fondo de la pila
    for (const [w, d, x, z] of [[0.6, 0.05, 13.9, 11.475], [0.6, 0.07, 13.9, 11.915], [0.05, 0.5, 13.625, 11.7], [0.05, 0.5, 14.175, 11.7]]) this.box(w, 0.26, d, M(0xffffff), x, 0.62, z); // paredes
    this.box(0.48, 0.005, 0.36, M(0xdee2e6), 13.9, 0.665, 11.69); this.cyl(0.025, 0.006, M(0x868e96), 13.9, 0.668, 11.69);
    this.cyl(0.015, 0.22, M(0xadb5bd), 13.9, 0.88, 11.9); this.box(0.025, 0.025, 0.16, M(0xadb5bd), 13.9, 1.08, 11.83); this.cyl(0.012, 0.04, M(0xadb5bd), 13.9, 1.05, 11.76);
    for (const [dx, c] of [[-0.06, 0xe03131], [0.06, 0x1c7ed6]]) this.cyl(0.018, 0.03, M(c), 13.9 + dx, 1.0, 11.9);
    this.box(1.2, 0.04, 0.35, M(0xadb5bd), 15.2, 1.4, 11.8); this.box(1.2, 0.04, 0.35, M(0xadb5bd), 15.2, 1.8, 11.8);
    // --- terraza: mesa ---
    this.cyl(0.35, 0.03, M(0xf1f3f5), -1.5, 0.7, 4.5); this.cyl(0.04, 0.7, M(0x495057), -1.5, 0, 4.5); this.addCollider(-1.85, -1.15, 4.15, 4.85);
    buildDecor(this);
  }

  buildLights() {
    const defs = {
      salon: [[3, 2.6]], cocina: [[3, 9]], pasillo: [[7.5, 3], [7.5, 9]], dormitorio: [[11.2, 2.4], [14.2, 3.6]], bano: [[12.5, 7.5]], lavadero: [[12.5, 10.5]],
    };
    for (const [room, pts] of Object.entries(defs)) {
      const lamp = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xfff3c4, emissiveIntensity: 1 });
      const ls = pts.map(([x, z]) => {
        const l = new THREE.PointLight(0xffe7b8, 0, room === 'pasillo' ? 6 : 8, 1.4);
        l.position.set(x, 2.45, z); this.scene.add(l);
        // plafón: cúpula de cristal opal con aro metálico (se ve aunque esté apagado)
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lamp);
        dome.scale.y = 0.42; dome.position.set(x, H - 0.03, z); this.scene.add(dome);
        this.cyl(0.235, 0.03, M(0xadb5bd), x, H - 0.03, z);
        this.cyl(0.03, 0.02, M(0xadb5bd), x, H - 0.03 - 0.22 * 0.42 - 0.01, z, this.scene, 10);
        if (!this.haloTex) this.haloTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,200,.9)'); r.addColorStop(0.35, 'rgba(255,230,170,.35)'); r.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        halo.scale.set(0.6, 0.6, 1); halo.position.set(x, H - 0.2, z); this.scene.add(halo); l.halo = halo; // pequeño y bajo: así no se corta con el techo
        return l;
      });
      this.lights[room] = { lights: ls, mat: lamp, k: 0 };
    }
  }

  // ---------- aparatos ----------
  buildAppliances() {
    const mk = (id, builder, x, y, z, face, collider) => {
      const g = this.faceGroup(x, y, z, face);
      const parts = { glow: [], anim: null };
      builder(g, parts);
      const hit = new THREE.Box3().setFromObject(g);
      // caja invisible para apuntar fácil
      const size = hit.getSize(new THREE.Vector3()); const c = hit.getCenter(new THREE.Vector3());
      const hb = new THREE.Mesh(new THREE.BoxGeometry(size.x + 0.08, size.y + 0.08, size.z + 0.08), new THREE.MeshBasicMaterial({ visible: false }));
      hb.position.copy(c); this.scene.add(hb);
      this.register(hb, { type: 'appl', id }); hb.userData.owner = g; // la caja cuelga de la escena: su visibilidad es la del aparato
      if (collider) this.addCollider(hit.min.x, hit.max.x, hit.min.z, hit.max.z, id);
      // etiqueta flotante (modo visión eléctrica)
      const a = CATALOG[id];
      const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex([a.name, 'Circuito ' + a.c], { stripe: CIRCUITS[a.c].color }), depthTest: false, transparent: true }));
      lab.scale.set(1.3, 0.325, 1); lab.position.set(c.x, hit.max.y + 0.3, c.z); lab.visible = false; lab.renderOrder = 10;
      this.scene.add(lab); this.labels.push({ id, sprite: lab });
      // sombra de contacto en el suelo: va con el aparato (si no está, no hay sombra flotando)
      let shadow = null;
      if (hit.min.y < 0.12 && size.x < 2.5 && size.z < 2.5 && !['horno', 'cargador'].includes(id)) {
        shadow = new THREE.Mesh(new THREE.PlaneGeometry(size.x + 0.3, size.z + 0.3), new THREE.MeshBasicMaterial({ map: getShadowTex(), transparent: true, opacity: 0.65, depthWrite: false }));
        shadow.rotation.x = -Math.PI / 2; shadow.position.set(c.x, 0.014, c.z); this.scene.add(shadow);
      }
      this.appl[id] = { group: g, parts, hit: hb, label: lab, center: c, shadow };
    };
    const white = M(0xf8f9fa), dark = M(0x212529), grey = M(0xadb5bd);

    mk('nevera', (g, p) => {
      const body = M(0xe9ecef), door = M(0xf1f3f5);
      this.rbox(0.7, 1.85, 0.62, 0.04, body, 0, 0, -0.02, g);
      this.rbox(0.68, 0.62, 0.05, 0.02, door, 0, 1.21, 0.3, g); this.rbox(0.68, 1.17, 0.05, 0.02, door, 0, 0.02, 0.3, g);
      this.rbox(0.025, 0.36, 0.035, 0.01, grey, 0.28, 1.33, 0.345, g); this.rbox(0.025, 0.55, 0.035, 0.01, grey, 0.28, 0.55, 0.345, g);
      this.box(0.14, 0.05, 0.006, M(0x212529), -0.18, 1.62, 0.327, g);
      const led = glowMat(0x51cf66); p.glow.push(led); this.box(0.03, 0.012, 0.004, led, -0.18, 1.64, 0.331, g);
    }, 0.45, 0, 11.6, '-z', true);
    mk('horno', (g, p) => {
      this.box(0.6, 0.6, 0.05, dark, 0, 0, 0, g);
      const gl = glowMat(0xff8c1a); p.glow.push(gl); this.box(0.45, 0.32, 0.01, gl, 0, 0.1, 0.03, g);
      this.box(0.5, 0.03, 0.04, grey, 0, 0.5, 0.04, g);
    }, 2.2, 0.12, 11.36, '-z');
    mk('vitro', (g, p) => {
      this.box(0.62, 0.015, 0.52, M(0x111111), 0, 0, 0, g);
      const gl = glowMat(0xff3b1a); p.glow.push(gl);
      [[-0.15, -0.12, 0.1], [0.15, -0.12, 0.08], [-0.15, 0.12, 0.07], [0.15, 0.12, 0.1]].forEach(([x, z, r]) => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.6, r, 24), gl); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.017, z); g.add(ring);
      });
    }, 2.2, 0.9, 11.68, '-z');
    mk('microondas', (g, p) => {
      this.box(0.5, 0.3, 0.36, white, 0, 0, 0, g);
      const gl = glowMat(0xffd43b); p.glow.push(gl); this.box(0.3, 0.2, 0.01, gl, -0.06, 0.05, 0.181, g);
      this.box(0.08, 0.2, 0.01, dark, 0.17, 0.05, 0.181, g);
      p.anim = (t, on) => { };
    }, 3.6, 0.9, 11.72, '-z');
    mk('hervidor', (g, p) => {
      this.cyl(0.1, 0.03, dark, 0, 0, 0, g); this.cyl(0.085, 0.24, M(0xdee2e6), 0, 0.03, 0, g);
      this.box(0.03, 0.15, 0.06, dark, 0.1, 0.08, 0, g);
      const gl = glowMat(0x339af0); p.glow.push(gl); this.box(0.02, 0.02, 0.02, gl, 0, 0.04, 0.09, g);
      p.steam = true;
    }, 4.4, 0.9, 11.75, '-z');
    mk('secador', (g, p) => {
      const pink = M(0xe64980), darkp = M(0x862e5c);
      // soporte de pared con aro
      this.box(0.05, 0.05, 0.07, M(0xdee2e6), 0.02, -0.025, 0.035, g);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.009, 8, 24), M(0xadb5bd)); ring.rotation.y = Math.PI / 2; ring.position.set(0.02, 0, 0.09); g.add(ring);
      // cuerpo horizontal, boquilla a la izquierda, mango hacia abajo
      const body = this.cyl(0.056, 0.22, pink, 0, -0.11, 0, g); body.rotation.z = Math.PI / 2; body.position.set(0.01, 0, 0.09);
      const back = this.cyl(0.06, 0.02, darkp, 0, -0.01, 0, g); back.rotation.z = Math.PI / 2; back.position.set(0.125, 0, 0.09);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 0.07, 20), darkp); nozzle.rotation.z = -Math.PI / 2; nozzle.position.set(-0.135, 0, 0.09); g.add(nozzle);
      const handle = this.box(0.045, 0.15, 0.042, pink, 0, 0, 0, g); handle.position.set(0.045, -0.11, 0.09); handle.rotation.z = -0.22;
      this.box(0.02, 0.03, 0.01, M(0xffffff), 0, 0, 0, g).position.set(0.03, -0.07, 0.113);
      const gl = glowMat(0xff922b); p.glow.push(gl);
      const tip = new THREE.Mesh(new THREE.CircleGeometry(0.03, 20), gl); tip.rotation.y = -Math.PI / 2; tip.position.set(-0.171, 0, 0.09); g.add(tip);
      p.puffLocal = new THREE.Vector3(-0.2, 0, 0.09);
    }, 10.85, 1.35, 8.94, '-z');
    // cable del secador hasta su enchufe (C5)
    {
      const A = this.appl.secador; A.group.updateMatrixWorld(true);
      const pts = [new THREE.Vector3(10.82, 1.18, 8.85), new THREE.Vector3(10.84, 0.92, 8.87), new THREE.Vector3(11.05, 0.82, 8.89), new THREE.Vector3(11.3, 0.98, 8.905), new THREE.Vector3(11.3, 1.07, 8.925)];
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.006, 6);
      geo.applyMatrix4(new THREE.Matrix4().copy(A.group.matrixWorld).invert());
      A.group.add(new THREE.Mesh(geo, M(0x343a40)));
    }
    mk('lavadora', (g, p) => {
      const inner = new THREE.Group(); g.add(inner);
      this.rbox(0.6, 0.85, 0.58, 0.03, white, 0, 0, 0, inner);
      this.box(0.58, 0.12, 0.01, M(0xe9ecef), 0, 0.7, 0.29, inner);
      const knob = this.cyl(0.035, 0.02, M(0xadb5bd), 0, 0, 0, inner); knob.rotation.x = Math.PI / 2; knob.position.set(-0.18, 0.76, 0.3);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 32), M(0xced4da)); ring.position.set(0, 0.4, 0.3); inner.add(ring);
      const drum = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), M(0x4dabf7)); drum.position.set(0, 0.4, 0.288); inner.add(drum);
      const glass = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 10, 0, Math.PI * 2, 0, Math.PI / 4), new THREE.MeshLambertMaterial({ color: 0xd0ebff, transparent: true, opacity: 0.35 })); glass.rotation.x = Math.PI / 2; glass.position.set(0, 0.4, 0.17); inner.add(glass);
      const clothes = new THREE.Group(); clothes.position.set(0, 0.4, 0.29); inner.add(clothes);
      [[0xff8787, 0.07, 0.05], [0xffd43b, -0.06, 0.06], [0x8ce99a, 0.0, -0.08]].forEach(([c, x, y]) => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), M(c)); b.position.set(x, y, 0.001); clothes.add(b); });
      const gl = glowMat(0x51cf66); p.glow.push(gl); this.box(0.05, 0.02, 0.008, gl, 0.15, 0.75, 0.296, inner);
      p.anim = (t, on) => { if (on) { clothes.rotation.z = t * 6; inner.position.x = Math.sin(t * 40) * 0.003; } else inner.position.x = 0; };
    }, 11.0, 0, 11.65, '-z', true);
    mk('termo', (g, p) => {
      this.cyl(0.24, 0.8, white, 0, 0, 0, g);
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), white); top.scale.y = 0.35; top.position.y = 0.8; g.add(top);
      const bot = top.clone(); bot.rotation.x = Math.PI; bot.position.y = 0; g.add(bot);
      this.box(0.12, 0.08, 0.02, M(0xdee2e6), 0, 0.25, 0.235, g);
      const gl = glowMat(0xff6b6b); p.glow.push(gl); this.box(0.03, 0.02, 0.01, gl, -0.03, 0.28, 0.247, g);
      // tuberías: bajan un poco, codo y se meten en la pared (con su embellecedor y una llave de paso)
      [[-0.08, 0xe03131], [0.08, 0x1c7ed6]].forEach(([px, col]) => {
        const pm = M(col);
        this.cyl(0.018, 0.33, pm, px, -0.36, 0, g);
        const el = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8), pm); el.position.set(px, -0.36, 0); g.add(el);
        const hz = this.cyl(0.018, 0.27, pm, px, 0, 0, g); hz.rotation.x = Math.PI / 2; hz.position.set(px, -0.36, -0.135);
        const esc = this.cyl(0.04, 0.01, M(0xdee2e6), px, 0, 0, g); esc.rotation.x = Math.PI / 2; esc.position.set(px, -0.36, -0.27);
        this.box(0.05, 0.012, 0.016, M(px < 0 ? 0xc92a2a : 0x1864ab), px, -0.2, 0.025, g);
      });
    }, 12.6, 1.15, 11.72, '-z');
    mk('tele', (g, p) => {
      this.rbox(1.3, 0.76, 0.045, 0.012, dark, 0, 0, 0, g);
      const scr = this.screen(160, 90, 'tele'); p.screen = scr;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.7), scr.mat); m.position.set(0, 0.38, 0.024); g.add(m);
      this.rbox(0.42, 0.015, 0.2, 0.006, dark, 0, -0.06, 0, g); this.box(0.06, 0.07, 0.03, dark, 0, -0.05, -0.01, g);
      const led = glowMat(0xff6b6b); p.glow.push(led); this.box(0.012, 0.006, 0.004, led, 0.6, 0.01, 0.024, g);
    }, 2.7, 0.53, 0.25, '+z');
    mk('router', (g, p) => {
      this.box(0.25, 0.04, 0.16, M(0xf1f3f5), 0, 0, 0, g);
      this.box(0.01, 0.15, 0.01, dark, -0.1, 0.04, -0.06, g); this.box(0.01, 0.15, 0.01, dark, 0.1, 0.04, -0.06, g);
      const leds = [glowMat(0x51cf66), glowMat(0x51cf66), glowMat(0x339af0)];
      leds.forEach((l, i) => { p.glow.push(l); this.box(0.015, 0.012, 0.01, l, -0.05 + i * 0.04, 0.015, 0.081, g); });
      p.anim = (t, on) => { if (on) leds[1].emissiveIntensity = (Math.sin(t * 17) > 0) ? 1.5 : 0.1; };
    }, 3.45, 0.45, 0.3, '+z');
    mk('pc', (g, p) => {
      this.box(0.22, 0.48, 0.46, M(0x15151c), 0, 0, 0, g);
      const rgb = new THREE.MeshLambertMaterial({ color: 0x111111, emissive: 0xff00ff, emissiveIntensity: 0 });
      p.glow.push(rgb); p.rgb = rgb;
      this.box(0.005, 0.4, 0.38, rgb, 0.112, 0.04, 0, g);
      [0.12, 0.27].forEach(y => { const f = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.06, 20), rgb); f.position.set(0.0, y + 0.08, 0.232); g.add(f); });
    }, 13.15, 0.76, 0.42, '+z');
    mk('monitor', (g, p) => {
      this.box(0.75, 0.43, 0.04, dark, 0, 0.12, 0, g); this.box(0.04, 0.12, 0.04, dark, 0, 0, -0.02, g); this.box(0.25, 0.015, 0.15, dark, 0, 0, -0.02, g);
      const scr = this.screen(160, 90, 'game'); p.screen = scr;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.39), scr.mat); m.position.set(0, 0.335, 0.021); g.add(m);
    }, 12.4, 0.79, 0.3, '+z');
    mk('estufa', (g, p) => {
      const gl = new THREE.MeshLambertMaterial({ color: 0xdee2e6, emissive: 0xff4a1a, emissiveIntensity: 0 }); p.glow.push(gl);
      for (let i = 0; i < 8; i++) this.box(0.08, 0.55, 0.12, gl, -0.35 + i * 0.1, 0.08, 0, g);
      this.box(0.82, 0.06, 0.13, M(0xced4da), 0, 0.63, 0, g); this.box(0.06, 0.08, 0.3, dark, -0.33, 0, 0, g); this.box(0.06, 0.08, 0.3, dark, 0.33, 0, 0, g);
    }, 11.0, 0, 5.75, '-z', true);
    mk('radiador', (g, p) => {
      const gl = new THREE.MeshLambertMaterial({ color: 0xf1f3f5, emissive: 0xff6b1a, emissiveIntensity: 0 }); p.glow.push(gl);
      for (let i = 0; i < 7; i++) { const f = this.box(0.07, 0.6, 0.22, gl, -0.3 + i * 0.1, 0.08, 0, g); }
      this.box(0.7, 0.03, 0.1, dark, 0, 0.05, 0, g);
      const l = glowMat(0xffa94d); p.glow.push(l); this.box(0.04, 0.03, 0.01, l, 0.3, 0.6, 0.11, g);
    }, 0.3, 0, 4.9, '+x', true);
    mk('lampara', (g, p) => {
      this.cyl(0.16, 0.03, dark, 0, 0, 0, g); this.cyl(0.015, 1.5, M(0x8d6e63), 0, 0.03, 0, g);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.3, 16, 1, true), M(0xe8d5b0, { side: THREE.DoubleSide })); shade.position.set(0, 1.55, 0); g.add(shade);
      const gl = glowMat(0xffe3a3); p.glow.push(gl); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), gl); b.position.set(0, 1.45, 0); g.add(b);
    }, 5.3, 0, 5.3, '-z', true);
    {
      // cable de la lámpara: enchufado (a la pared) o desenchufado (en el suelo), con un tramo pelado
      const A = this.appl.lampara; A.group.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(A.group.matrixWorld).invert();
      const mkCable = (pts, plugAt, plugRot) => {
        const g = new THREE.Group();
        const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.008, 6); geo.applyMatrix4(inv);
        g.add(new THREE.Mesh(geo, M(0x8d5524)));
        const plug = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.07), M(0xf1f3f5)); plug.position.copy(plugAt).applyMatrix4(inv); plug.rotation.y = plugRot; g.add(plug);
        A.group.add(g); return g;
      };
      const base = [new THREE.Vector3(5.3, 0.02, 5.3), new THREE.Vector3(5.42, 0.012, 5.48), new THREE.Vector3(5.5, 0.012, 5.66)];
      A.parts.cableIn = mkCable([...base, new THREE.Vector3(5.6, 0.02, 5.82), new THREE.Vector3(5.6, 0.22, 5.88), new THREE.Vector3(5.6, 0.3, 5.9)], new THREE.Vector3(5.6, 0.3, 5.9), 0);
      A.parts.cableOut = mkCable([...base, new THREE.Vector3(5.62, 0.015, 5.72), new THREE.Vector3(5.78, 0.03, 5.7)], new THREE.Vector3(5.8, 0.03, 5.7), 1.2);
      // tramo pelado: hilos de cobre a la vista
      const fr = new THREE.Group(); fr.position.copy(new THREE.Vector3(5.42, 0.015, 5.48)).applyMatrix4(inv);
      const cu = M(0xe8590c);
      for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 4), cu); w.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); fr.add(w); }
      const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8), M(0x111111)); tape.rotation.z = Math.PI / 2; tape.position.x = 0.05; fr.add(tape);
      A.group.add(fr);
    }
    mk('calefactor', (g, p) => {
      this.box(0.38, 0.42, 0.22, M(0xf1f3f5), 0, 0, 0, g);
      const gl = new THREE.MeshLambertMaterial({ color: 0x333333, emissive: 0xff5a1a, emissiveIntensity: 0 }); p.glow.push(gl);
      for (let i = 0; i < 5; i++) this.box(0.3, 0.025, 0.01, gl, 0, 0.1 + i * 0.05, 0.111, g);
      const fan = this.cyl(0.06, 0.01, M(0x495057), 0, 0.33, 0.112, g); fan.rotation.x = Math.PI / 2;
      p.anim = (t, on) => { if (on) fan.rotation.y = t * 30; };
    }, 15.6, 0, 2.2, '-x', true);
    mk('cargador', (g, p) => {
      // cargador enchufado (con su puerto USB), cable y móvil en el suelo cargando
      this.rbox(0.05, 0.065, 0.035, 0.008, white, 0, 0, 0.005, g);
      this.box(0.016, 0.008, 0.004, M(0x343a40), 0, 0.012, 0.024, g);
      const cable = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.012, 0.03), new THREE.Vector3(0, -0.06, 0.07), new THREE.Vector3(0.02, -0.26, 0.12), new THREE.Vector3(0.03, -0.295, 0.2), new THREE.Vector3(0.0, -0.295, 0.27)]);
      const cm = new THREE.Mesh(new THREE.TubeGeometry(cable, 24, 0.0035, 6), white); g.add(cm);
      const ph = this.rbox(0.075, 0.009, 0.155, 0.006, M(0x1f2937), 0, -0.3, 0.35, g);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.142), new THREE.MeshBasicMaterial({ map: labelTex(['⚡', '80 %'], { w: 128, h: 256, size: 44, bg: '#0b2540', fg: '#51cf66', border: '#0b2540' }) }));
      scr.rotation.x = -Math.PI / 2; scr.rotation.z = Math.PI; scr.position.set(0, -0.2905 + 0.0001, 0.35); g.add(scr);
      const gl = glowMat(0x51cf66); p.glow.push(gl); this.box(0.008, 0.008, 0.003, gl, 0.016, 0.02, 0.024, g);
    }, 15.92, 0.3, 3, '-x');
    mk('sai', (g, p) => {
      this.rbox(0.17, 0.36, 0.42, 0.02, M(0x2b2b33), 0, 0, 0, g);
      this.box(0.15, 0.08, 0.005, M(0x111111), 0, 0.24, 0.212, g);
      const led = new THREE.MeshBasicMaterial({ color: 0x51cf66 }); p.upsLed = led;
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.01, 12), led); l.position.set(-0.04, 0.29, 0.214); g.add(l);
      const btn = this.cyl(0.015, 0.01, M(0x868e96), 0, 0, 0, g); btn.rotation.x = Math.PI / 2; btn.position.set(0.04, 0.29, 0.215);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.05), new THREE.MeshBasicMaterial({ map: labelTex(['SAI · 360 W'], { w: 256, h: 90, size: 42, bg: '#2b2b33', fg: '#ffd43b', border: '#2b2b33' }) })); lab.position.set(0, 0.14, 0.212); g.add(lab);
    }, 4.65, 0, 0.36, '+z', true);
    mk('nas', (g, p) => {
      this.rbox(0.18, 0.14, 0.22, 0.015, M(0x15151c), 0, 0, 0, g);
      const leds = [glowMat(0x339af0), glowMat(0x339af0), glowMat(0x51cf66)];
      leds.forEach((l, i) => { p.glow.push(l); this.box(0.012, 0.012, 0.004, l, -0.05 + i * 0.03, 0.1, 0.111, g); });
      const cam = this.cyl(0.02, 0.01, M(0xe03131), 0, 0, 0, g); cam.rotation.x = Math.PI / 2; cam.position.set(0.05, 0.1, 0.112);
      p.anim = (t, on) => { if (on) leds[1].emissiveIntensity = Math.sin(t * 13) > 0.3 ? 1.5 : 0.1; };
    }, 1.9, 0.45, 0.3, '+z');
    mk('foco', (g, p) => {
      this.box(0.06, 0.1, 0.05, M(0x343a40), 0, 0.05, 0.02, g);
      const head = this.rbox(0.22, 0.16, 0.08, 0.02, M(0x343a40), 0, 0, 0.09, g); head.rotation.x = -0.4;
      const gl = new THREE.MeshLambertMaterial({ color: 0x222222, emissive: 0xfff3c4, emissiveIntensity: 0 }); p.glow.push(gl);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.12), gl); face.position.set(0, 0.06, 0.14); face.rotation.x = -0.4; g.add(face);
      this.box(0.01, 1.7, 0.01, M(0x111111), 0.1, -1.72, 0.0, g);
    }, -0.07, 2.0, 4.8, '-x');
    this.focoLight = new THREE.SpotLight(0xfff3c4, 0, 9, 0.8, 0.5, 1.2); this.focoLight.position.set(-0.3, 2.0, 4.8); this.focoLight.target.position.set(-2.5, 0, 3); this.scene.add(this.focoLight); this.scene.add(this.focoLight.target);
    mk('bombilla', (g, p) => {
      this.box(0.14, 0.14, 0.05, M(0xf1f3f5), 0, 0, 0, g);
      const gl = glowMat(0xfff3c4); p.glow.push(gl);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), gl); b.position.set(0, 0.06, 0.1); g.add(b);
    }, 8.92, 1.85, 9.6, '-x');
    this.bombillaLight = new THREE.PointLight(0xffe7b8, 0, 4, 1.5); this.bombillaLight.position.set(8.7, 1.95, 9.6); this.scene.add(this.bombillaLight);
  }

  screen(w, h, kind) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0x111111 });
    const draw = (t, nosig) => {
      if (nosig) { // monitor encendido con el PC apagado: no le llega imagen
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
        const bw = 92, bh = 26, x = (w - bw) / 2 + Math.sin(t * 0.7) * 22, y = (h - bh) / 2 + Math.cos(t * 0.5) * 12;
        g.fillStyle = '#1c2a4a'; g.fillRect(x, y, bw, bh); g.strokeStyle = '#4dabf7'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1);
        g.fillStyle = '#e7f5ff'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillText('SIN SEÑAL', x + bw / 2, y + 11); g.font = '8px sans-serif'; g.fillText('HDMI 1', x + bw / 2, y + 21); g.textAlign = 'left';
        tex.needsUpdate = true; return;
      }
      if (kind === 'tele') {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3bc9db'); gr.addColorStop(1, '#1864ab'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = '#2b8a3e'; g.fillRect(0, h * 0.6, w, h * 0.4);
        g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const x = (t * 30 + i * 50) % (w + 40) - 20; g.beginPath(); g.ellipse(x, 18 + i * 5, 14, 6, 0, 0, 7); g.fill(); }
        g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(w - 25, 18, 10, 0, 7); g.fill();
        g.fillStyle = '#e03131'; const bx = (Math.sin(t * 1.5) * 0.4 + 0.5) * w; g.fillRect(bx - 6, h * 0.6 - 18, 12, 18);
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, h - 14, w, 14); g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.fillText('TELEBLOQUE · EN DIRECTO', 6, h - 4);
      } else {
        g.fillStyle = '#0b0820'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 12; i++) { g.strokeStyle = `hsl(${(t * 60 + i * 20) % 360},90%,60%)`; g.beginPath(); const y = h * 0.55 + i * 4; g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        for (let i = -8; i < 9; i++) { g.strokeStyle = '#ff3df2'; g.beginPath(); g.moveTo(w / 2, h * 0.55); g.lineTo(w / 2 + i * 25, h); g.stroke(); }
        g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(w / 2, h * 0.45, 16, Math.PI, 0); g.fill();
        g.fillStyle = '#22e4ff'; const px = w / 2 + Math.sin(t * 3) * 40; g.fillRect(px - 8, h - 22, 16, 10);
        g.fillStyle = '#fff'; g.font = 'bold 9px monospace'; g.fillText('SCORE ' + String(Math.floor(t * 137) % 99999).padStart(5, '0'), 4, 10);
      }
      tex.needsUpdate = true;
    };
    draw(0);
    return { mat, draw, last: 0 };
  }

  buildSockets() {
    // [circuito, sala, x, y, z, cara, etiqueta]
    const defs = [
      ['C2', 'salon', 4.3, 0.3, 0.065, '+z'], ['C2', 'salon', 0.065, 0.3, 4.2, '+x'], ['C2', 'salon', 5.6, 0.3, 5.935, '-z'],
      ['C3', 'cocina', 2.9, 1.1, 11.935, '-z'], ['C5', 'cocina', 4.0, 1.1, 11.935, '-z'], ['C5', 'cocina', 0.065, 0.3, 10.8, '+x'], ['C4', 'cocina', 5.6, 0.3, 11.935, '-z'],
      ['C1', 'pasillo', 8.935, 1.85, 9.6, '-x', 'portalámparas'], ['C2', 'pasillo', 8.935, 0.3, 5, '-x'],
      ['C2', 'dormitorio', 13.85, 0.3, 0.065, '+z'], ['C2', 'dormitorio', 11.8, 0.3, 5.935, '-z'], ['C2', 'dormitorio', 15.935, 0.3, 3, '-x'],
      ['C5', 'bano', 11.3, 1.1, 8.935, '-z'],
      ['C4', 'lavadero', 11.7, 0.3, 11.935, '-z'], ['C4', 'lavadero', 13.2, 1.3, 11.935, '-z'], ['C2', 'lavadero', 15.935, 0.3, 10.5, '-x'], ['C2', 'terraza', -0.065, 0.3, 4.8, '-x'],
    ];
    defs.forEach(([c, room, x, y, z, face, special], i) => {
      const g = this.faceGroup(x, y, z, face);
      const col = CIRCUITS[c].hex;
      if (special) {
        this.box(0.16, 0.16, 0.02, M(0xf1f3f5), 0, -0.08, 0, g);
        const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ color: col })); fr.position.z = -0.001; g.add(fr);
      } else {
        const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshBasicMaterial({ color: col })); fr.position.z = 0.001; g.add(fr);
        this.box(0.12, 0.12, 0.022, M(0xf8f9fa), 0, -0.06, 0.0, g);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.042, 28), M(0xdee2e6)); face.position.z = 0.0115; g.add(face);
        const rim = new THREE.Mesh(new THREE.RingGeometry(0.042, 0.047, 28), M(0xadb5bd)); rim.position.z = 0.0116; g.add(rim);
        for (const hx of [-0.014, 0.014]) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 12), M(0x111111)); h.position.set(hx, 0, 0.012); g.add(h); }
        for (const hy of [-0.036, 0.036]) { const e = this.box(0.012, 0.008, 0.004, M(0xced4da), 0, hy - 0.004, 0.0125, g); } // patillas de tierra (Schuko)
      }
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.055), new THREE.MeshBasicMaterial({ map: labelTex([c], { w: 128, h: 64, size: 44, bg: CIRCUITS[c].color, fg: '#111', border: '#111' }) }));
      tag.position.set(0, special ? 0.14 : 0.115, 0.003); g.add(tag);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.03; g.add(hit);
      const s = { idx: i, circuit: c, room, group: g, special, pos: new THREE.Vector3(x, y, z) };
      this.register(hit, { type: 'socket', socket: s });
      this.sockets.push(s);
    });
  }

  buildSwitches() {
    const defs = { salon: [5.935, 1.6, '-x'], cocina: [5.935, 7.6, '-x'], pasillo: [8.935, 2.25, '-x'], dormitorio: [9.065, 2.2, '+x'], bano: [9.065, 6.6, '+x'], lavadero: [9.065, 9.6, '+x'] };
    for (const [room, [x, z, face]] of Object.entries(defs)) {
      const g = this.faceGroup(x, 1.15, z, face);
      this.box(0.09, 0.09, 0.012, M(0xf8f9fa), 0, -0.045, 0, g);
      const rocker = this.box(0.05, 0.05, 0.012, M(0xdee2e6), 0, -0.025, 0.01, g);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.12), new THREE.MeshBasicMaterial({ visible: false })); g.add(hit);
      this.register(hit, { type: 'switch', room });
      this.switches[room] = { rocker, group: g };
    }
  }

  // Barrio alrededor del bloque: edificios de verdad, a distancia, para que por las ventanas se vea profundidad
  buildSkyline() {
    const rnd = (() => { let a = 1856; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
    const facade = (c, day) => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const g = cv.getContext('2d');
      g.fillStyle = c; g.fillRect(0, 0, 128, 256);
      for (let y = 8; y < 250; y += 22) for (let x = 8; x < 124; x += 20) {
        if (day) { g.fillStyle = rnd() < 0.3 ? '#8fa9c4' : '#5f7894'; g.fillRect(x, y, 11, 13); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, 11, 3); if (rnd() < 0.25) { g.fillStyle = '#e9ecef'; g.fillRect(x - 1, y + 13, 13, 2); } }
        else { const lit = rnd() < 0.32; g.fillStyle = lit ? (rnd() < 0.5 ? '#ffd98a' : '#ffe9b8') : '#1b1d2e'; g.fillRect(x, y, 11, 13); } }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const night = ['#3b3f58', '#4a4038', '#2f3d4a', '#463a52'], dayC = ['#d8c8b0', '#c9a98a', '#b9c4cc', '#e3d6c3'];
    const mats = night.map((c, i) => { const m = new THREE.MeshBasicMaterial({ map: facade(c) }); m.userData.dayMap = facade(dayC[i], true); m.userData.nightMap = m.map; return m; });
    const roof = new THREE.MeshBasicMaterial({ color: 0x1a1b28 }); this.roofMat = roof; this.facadeMats = [];
    const cx = 6.5, cz = 6;
    for (let i = 0; i < 46; i++) {
      const ang = (i / 46) * Math.PI * 2 + rnd() * 0.08, r = 34 + rnd() * 30;
      const w = 8 + rnd() * 9, d = 8 + rnd() * 9, h = 8 + rnd() * 18;
      const base = mats[i % mats.length], m = base.clone(), rep = [Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 8))];
      const nm = base.userData.nightMap.clone(), dm = base.userData.dayMap.clone(); for (const t of [nm, dm]) { t.needsUpdate = true; t.repeat.set(rep[0], rep[1]); }
      m.map = nm; m.userData = { nightMap: nm, dayMap: dm }; this.facadeMats.push(m);
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, roof, roof, m, m]);
      b.position.set(cx + Math.cos(ang) * r, -6 + h / 2, cz + Math.sin(ang) * r); b.rotation.y = -ang;
      b.userData.noOcc = true; this.scene.add(b);
    }
    // farolas de la calle, abajo
    const lampM = new THREE.MeshBasicMaterial({ color: 0xffd27a }); this.lampMat = lampM;
    const postM = M(0x343a40), postG = new THREE.CylinderGeometry(0.06, 0.09, 3.8, 6), headG = new THREE.CylinderGeometry(0.32, 0.18, 0.16, 10);
    const farola = (x, z) => { // poste, sombrerete y globo: de día no son bolas flotando
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), lampM); l.position.set(x, -2.2, z); this.scene.add(l);
      const p = new THREE.Mesh(postG, postM); p.position.set(x, -6 + 1.75, z); this.scene.add(p);
      const h = new THREE.Mesh(headG, postM); h.position.set(x, -1.92, z); this.scene.add(h);
    };
    for (let k = 0; k < 10; k++) { const x = -8 + k * 3.2; farola(x, -6); farola(22, -4 + k * 2.4); }
  }
  buildPanel() {
    // Cuadro general de mando y protección en el pasillo (pared x=6, mirando a +x)
    const g = this.faceGroup(6.06, 1.5, 1.15, '+x');
    this.panel = g;
    const B = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; };
    const P = (w, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); g.add(m); return m; };
    // caja empotrada con marco
    B(1.56, 1.12, 0.03, M(0xf1f3f5), 0, 0, 0.015);
    B(1.46, 1.02, 0.02, M(0x2b2f36), 0, 0, 0.035);
    for (const [w, h, x, y] of [[1.56, 0.05, 0, 0.535], [1.56, 0.05, 0, -0.535], [0.05, 1.12, -0.755, 0], [0.05, 1.12, 0.755, 0]]) B(w, h, 0.05, M(0xe9ecef), x, y, 0.04);
    // cartel superior
    P(0.9, 0.08, new THREE.MeshBasicMaterial({ map: labelTex(['CUADRO GENERAL · VIVIENDA'], { w: 1024, h: 92, size: 54, bg: '#FFD43B', fg: '#111', border: '#111' }) }), 0, 0.47, 0.047);
    // pantalla de amperímetros
    const c = document.createElement('canvas'); c.width = 1400; c.height = 300;
    this.panelCanvas = c; this.panelTex = new THREE.CanvasTexture(c); this.panelTex.colorSpace = THREE.SRGBColorSpace; this.panelTex.anisotropy = 8;
    B(1.4, 0.32, 0.02, M(0x111111), 0, 0.25, 0.05);
    P(1.36, 0.29, new THREE.MeshBasicMaterial({ map: this.panelTex, toneMapped: false }), 0, 0.25, 0.061);
    // carril DIN
    B(1.42, 0.035, 0.012, M(0x9aa0a6), 0, -0.16, 0.05);
    // tapa (cubre-bornes) gris arriba y abajo de los aparatos
    B(1.42, 0.05, 0.03, M(0xced4da), 0, 0.05, 0.06); B(1.42, 0.05, 0.03, M(0xced4da), 0, -0.37, 0.06);
    const devs = [
      ['IGA', 0.22, 'General', 0x495057], ['ID', 0.34, 'Diferencial', 0x1c7ed6],
      ['C1', 0.155, 'Luces'], ['C2', 0.155, 'Enchufes'], ['C3', 0.155, 'Cocina/horno'], ['C4', 0.155, 'Lavad./termo'], ['C5', 0.155, 'Baño/cocina'],
    ];
    let x = -0.69;
    const Y = -0.16, ZF = 0.11; // centro de los aparatos y su cara frontal
    for (const [id, w, desc, col] of devs) {
      const cx = x + w / 2, ww = w - 0.008;
      const isC = id.startsWith('C');
      const color = isC ? CIRCUITS[id].hex : col;
      B(ww, 0.34, 0.07, M(0xf8f9fa), cx, Y, 0.075);                 // cuerpo
      B(ww * 0.86, 0.13, 0.012, M(0xe9ecef), cx, Y + 0.01, ZF + 0.002); // hueco de la palanca
      P(ww, 0.05, new THREE.MeshBasicMaterial({ map: labelTex([id], { w: 256, h: 80, size: 54, bg: '#' + color.toString(16).padStart(6, '0'), fg: isC && id !== 'C3' ? '#111' : '#fff', border: '#' + color.toString(16).padStart(6, '0') }) }), cx, Y + 0.14, ZF + 0.001);
      // palanca
      const lw = id === 'IGA' ? 0.1 : id === 'ID' ? 0.11 : 0.06;
      const piv = new THREE.Group(); piv.position.set(cx - (id === 'ID' ? 0.07 : 0), Y + 0.01, ZF); g.add(piv);
      const lever = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.032, 0.075), M(id === 'ID' ? 0x1971c2 : 0x212529)); lever.position.set(0, 0, 0.035); piv.add(lever);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(lw * 0.95, 0.045, 0.014), M(id === 'ID' ? 0x339af0 : 0x495057)); grip.position.set(0, 0, 0.074); piv.add(grip);
      // ventanita de estado: verde = conectado, roja parpadeante = ha saltado, gris = bajado a mano
      const winMat = new THREE.MeshBasicMaterial({ color: 0x2f9e44, toneMapped: false });
      P(0.05, 0.026, winMat, cx - (id === 'ID' ? 0.07 : 0), Y - 0.09, ZF + 0.001);
      const onoff = P(0.07, 0.03, new THREE.MeshBasicMaterial({ map: labelTex(['I-ON  O-OFF'], { w: 256, h: 64, size: 30, bg: '#f8f9fa', fg: '#495057', border: '#f8f9fa' }) }), cx - (id === 'ID' ? 0.07 : 0), Y - 0.125, ZF + 0.001);
      // etiqueta inferior
      const lt = P(ww, 0.075, new THREE.MeshBasicMaterial({ map: this.devLabel(id) }), cx, Y - 0.245, ZF - 0.02);
      const lt2 = P(ww, 0.04, new THREE.MeshBasicMaterial({ map: labelTex([desc], { w: 256, h: 64, size: 34, bg: '#fff8e7', fg: '#111', border: '#fff8e7' }) }), cx, Y - 0.3, ZF - 0.02);
      // zona para apuntar
      const hit = new THREE.Mesh(new THREE.BoxGeometry(id === 'ID' ? ww * 0.62 : ww, 0.36, 0.1), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(cx - (id === 'ID' ? ww * 0.19 : 0), Y - 0.02, ZF + 0.05); g.add(hit);
      this.register(hit, { type: 'lever', id });
      this.levers[id] = { piv, label: lt, win: winMat, cur: 1, hit, lever, grip };
      if (id === 'ID') {
        const bx = cx + 0.1;
        const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.025, 20), M(0xfab005)); tb.rotation.x = Math.PI / 2; tb.position.set(bx, Y + 0.02, ZF + 0.012); g.add(tb);
        P(0.05, 0.04, new THREE.MeshBasicMaterial({ map: labelTex(['T'], { w: 96, h: 80, size: 60, bg: '#f8f9fa', fg: '#111', border: '#f8f9fa' }) }), bx, Y + 0.08, ZF + 0.001);
        P(0.08, 0.03, new THREE.MeshBasicMaterial({ map: labelTex(['30 mA'], { w: 192, h: 64, size: 40, bg: '#f8f9fa', fg: '#1c7ed6', border: '#f8f9fa' }) }), bx, Y - 0.05, ZF + 0.001);
        const th = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.1), new THREE.MeshBasicMaterial({ visible: false })); th.position.set(bx, Y + 0.02, ZF + 0.05); g.add(th);
        this.register(th, { type: 'test' });
        this.testBtn = tb;
      }
      x += w;
    }
    // cables que entran al cuadro por abajo: fase marrón, neutro azul, tierra verde-amarilla
    const cm = [M(0x7b4a1e), M(0x1c7ed6), M(0x9ccc32)];
    cm.forEach((m, i) => B(0.018, 0.12, 0.018, m, -0.05 + i * 0.05, -0.6, 0.03));
    B(0.2, 0.05, 0.05, M(0xadb5bd), 0, -0.56, 0.03);
    // puerta del cuadro, con bisagra a la izquierda y ventana ahumada: E sobre ella para abrir la vista de cerca
    const door = new THREE.Group(); door.position.set(-0.76, 0, 0.235); g.add(door);
    const D = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.userData.noOcc = true; door.add(m); return m; };
    const frame = M(0xf1f3f5);
    D(1.52, 0.07, 0.03, frame, 0.76, 0.525, 0); D(1.52, 0.07, 0.03, frame, 0.76, -0.525, 0); D(0.07, 1.12, 0.03, frame, 0.035, 0, 0); D(0.07, 1.12, 0.03, frame, 1.485, 0, 0);
    const glass = new THREE.MeshStandardMaterial({ color: 0x5c6b7a, transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0.1, depthWrite: false });
    D(1.38, 0.98, 0.008, glass, 0.76, 0, 0); // una sola ventana: no tapa los rótulos de los automáticos
    const handle = D(0.04, 0.16, 0.04, M(0x495057), 1.42, 0, 0.03);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.07), new THREE.MeshBasicMaterial({ map: labelTex(['E · ABRIR EL CUADRO'], { w: 768, h: 108, size: 56, bg: '#FFD43B', fg: '#111', border: '#111' }) }));
    sign.position.set(0.76, -0.525, 0.017); sign.userData.noOcc = true; door.add(sign);
    const doorHit = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.14, 0.06), new THREE.MeshBasicMaterial({ visible: false }));
    doorHit.position.set(0.76, 0, 0.02); door.add(doorHit);
    this.register(doorHit, { type: 'panel' });
    this.panelDoor = { door, hit: doorHit, open: 0, target: 0 };
    // zonas de la pantalla para apuntar lecturas (IGA, C1..C5, ID)
    ['IGA', 'C1', 'C2', 'C3', 'C4', 'C5', 'ID'].forEach((id, i) => {
      const px = i < 6 ? 14 + i * 190 + 81 : 1400 - 130, w = i < 6 ? 0.17 : 0.22;
      const hz = new THREE.Mesh(new THREE.BoxGeometry(w, 0.27, 0.03), new THREE.MeshBasicMaterial({ visible: false }));
      hz.position.set(-0.68 + px / 1400 * 1.36, 0.25, 0.078); g.add(hz);
      this.register(hz, { type: 'meter', id });
    });
    // pose de la cámara para verlo de cerca
    g.updateMatrixWorld(true);
    this.panelCam = { pos: g.localToWorld(new THREE.Vector3(0, 0.03, 1.22)), target: g.localToWorld(new THREE.Vector3(0, 0.03, 0)) };
  }
  devLabel(id, In) {
    const isC = id.startsWith('C');
    const lines = id === 'IGA' ? ['40 A'] : id === 'ID' ? ['40 A · 30 mA'] : [(In || CIRCUITS[id].In) + ' A', String(CIRCUITS[id].cable).replace('.', ',') + ' mm²'];
    const warn = In && isC && In !== CIRCUITS[id].In;
    return labelTex(lines, { w: 320, h: 96, size: isC ? 44 : 46, bg: warn ? '#ffc9c9' : '#ffffff', fg: warn ? '#c92a2a' : '#111', border: warn ? '#e03131' : '#ffffff' });
  }
  setPIALabel(id, In) {
    const l = this.levers[id]; l.label.material.map.dispose(); l.label.material.map = this.devLabel(id, In); l.label.material.needsUpdate = true;
  }

  buildRegistro() {
    // caja de registro abierta en el dormitorio con el cable de C2 a la vista + termómetro
    const g = this.faceGroup(12.6, 2.05, 5.935, '-z');
    this.box(0.5, 0.3, 0.03, M(0xdee2e6), 0, 0, 0, g);
    this.box(0.46, 0.26, 0.01, M(0x343a40), 0, 0.02, 0.016, g);
    this.cableMats = [new THREE.MeshLambertMaterial({ color: 0x8b5a2b, emissive: 0xff2200, emissiveIntensity: 0 }), M(0x1c7ed6), M(0x2f9e44)];
    [0.09, 0.15, 0.21].forEach((y, i) => { const m = this.box(0.44, 0.022, 0.022, this.cableMats[i], 0, y - 0.011, 0.03, g); });
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; this.thermoCanvas = c;
    this.thermoTex = new THREE.CanvasTexture(c); this.thermoTex.colorSpace = THREE.SRGBColorSpace;
    const tm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshBasicMaterial({ map: this.thermoTex })); tm.position.set(0, -0.12, 0.02); g.add(tm);
    this.registroPos = new THREE.Vector3(12.6, 2.2, 5.85);
    this.registro = g; g.visible = false;
  }

  // ---------- optimización: fusiona por material todo lo que no se mueve ----------
  mergeStatic() {
    const dyn = new Set();
    const mark = o => o && o.traverse(x => dyn.add(x));
    Object.values(this.appl).forEach(A => { mark(A.group); if (A.shadow) dyn.add(A.shadow); });
    Object.values(this.switches).forEach(sw => mark(sw.group));
    mark(this.panel); mark(this.registro); mark(this.camera);
    if (this.clockHands) mark(this.clockHands.h.parent);
    if (this.rgbKeyboard) mark(this.rgbKeyboard);
    const hit = new Set(this.interactables);
    this.scene.updateMatrixWorld(true);
    const byMat = new Map(), victims = [];
    this.scene.traverse(o => {
      if (!o.isMesh || dyn.has(o) || hit.has(o) || Array.isArray(o.material) || o.material.visible === false) return;
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      if (!g.attributes.normal) g.computeVertexNormals();
      g.morphAttributes = {};
      if (!byMat.has(o.material)) byMat.set(o.material, []);
      byMat.get(o.material).push(g); victims.push(o);
    });
    for (const o of victims) o.parent && o.parent.remove(o);
    for (const [mat, geos] of byMat) {
      const merged = mergeGeometries(geos, false);
      if (!merged) continue;
      const m = new THREE.Mesh(merged, mat); m.matrixAutoUpdate = false; this.scene.add(m);
    }
    this.stats = { merged: victims.length, meshes: byMat.size };
  }

  // ---------- tormenta ----------
  setStorm(on) {
    this.storm = on;
    if (on && !this.rain) {
      const N = 2500, pos = new Float32Array(N * 6);
      for (let i = 0; i < N; i++) {
        let x, z; do { x = -9 + Math.random() * 32; z = -6 + Math.random() * 24; } while (x > -0.3 && x < 16.3 && z > -0.3 && z < 12.3);
        const y = Math.random() * 9 - 2; pos.set([x, y, z, x - 0.02, y - 0.35, z], i * 6);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x9fb4d8, transparent: true, opacity: 0.55 }));
      this.scene.add(this.rain);
      const rt = canvasTex(64, 256, (gg) => { gg.clearRect(0, 0, 64, 256); gg.strokeStyle = 'rgba(200,220,255,.55)'; gg.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const x = Math.random() * 64, y = Math.random() * 256; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x - 2, y + 18 + Math.random() * 14); gg.stroke(); } });
      rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(3, 1.5); this.rainTex = rt;
      this.winFlash = new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, color: 0xffffff });
      this.rainPlanes = (this.windowSpots || []).map(wsp => { const off = { '+x': [0.003, 0], '-x': [-0.003, 0], '+z': [0, 0.003], '-z': [0, -0.003] }[wsp.face]; return this.wallPlane(wsp.w, wsp.h, this.winFlash, wsp.x + off[0], 1.5, wsp.z + off[1], wsp.face); });
    }
    if (this.rain) { this.rain.visible = on; this.rainPlanes.forEach(p => p.visible = on); }
    this.scene.background.setHex(on ? 0x05050d : 0x07061a); this._dayKey = undefined; // la hora vuelve a pintar el cielo
  }
  lightning() { this.flashK = 1; if (this.onThunder) this.onThunder(); }
  // Luz del día según la hora (minutos de la simulación): 0 = noche cerrada, 1 = pleno día. Con tormenta, siempre noche.
  setTimeOfDay(min) {
    const h = ((min / 60) % 24 + 24) % 24, sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const d = this.storm ? 0 : sm(7.5, 9, h) * (1 - sm(18.2, 19.6, h));
    const dusk = this.storm ? 0 : Math.max(0, 1 - Math.abs(h - 18.9) / 0.9) + Math.max(0, 1 - Math.abs(h - 8.2) / 0.8) * 0.6; // tono anaranjado al amanecer y al atardecer
    if (this._dayKey !== undefined && Math.abs(d - this.daylight) < 0.003 && Math.abs(dusk - this._dusk) < 0.003) return;
    this.daylight = d; this._dusk = dusk; this._dayKey = 1;
    if (this.terraceGlow) this.terraceGlow.opacity = Math.max(0, 1 - d * 1.6) * 0.9;
    const C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
    const sky = C(0x07061a, 0x9cc9ec, d).lerp(new THREE.Color(0xf4a26b), Math.min(1, dusk) * 0.55);
    if (!this.storm) { this.scene.background.copy(sky); this.scene.fog.color.copy(sky); }
    this.sun.color.copy(C(0x9db4ff, 0xfff1d6, d)).lerp(new THREE.Color(0xffb27a), Math.min(1, dusk) * 0.5);
    this.sun.intensity = 0.35 + d * 0.85; this.sun.position.set(-20 + d * 35, 30, 10 - d * 20);
    this.groundMat.color.copy(C(0x0d0c1c, 0x7a8571, d));
    this.starMat.opacity = 1 - d;
    this.roofMat.color.copy(C(0x1a1b28, 0x8a8f99, d));
    this.lampMat.color.copy(C(0xffd27a, 0x9aa0a6, d)); // de día, globo apagado (gris)
    const useDay = d > 0.5;
    if (this._dayMaps !== useDay) { this._dayMaps = useDay; for (const m of this.facadeMats) m.map = useDay ? m.userData.dayMap : m.userData.nightMap; }
    for (const m of this.facadeMats) m.color.copy(C(0xffffff, 0xffffff, 1)).multiplyScalar(useDay ? 0.75 + d * 0.25 : 1 - d * 0.6);
  }
  updateStorm(dt) {
    if (!this.storm) return;
    const a = this.rain.geometry.attributes.position.array;
    for (let i = 1; i < a.length; i += 3) { a[i] -= 14 * dt; if (a[i] < -2.5) a[i] += 9; }
    this.rain.geometry.attributes.position.needsUpdate = true;
    this.rainTex.offset.y += dt * 1.5;
    if (Math.random() < dt * 0.09) this.lightning();
    this.flashK = Math.max(0, (this.flashK || 0) - dt * 3.5);
    const f = this.flashK > 0.5 || (this.flashK > 0.2 && Math.random() < 0.5) ? this.flashK : 0;
    this.scene.background.setRGB(0.02 + f * 0.7, 0.02 + f * 0.7, 0.05 + f * 0.8);
    this.hemi.intensity += f * 1.2;
    this.winFlash.color.setScalar(1 + f * 4);
  }
  setGold(on) {
    if (on && !this.goldMeter) {
      const gold = new THREE.MeshLambertMaterial({ color: 0xffd43b, emissive: 0x8a6500, emissiveIntensity: 0.6 });
      const g = this.faceGroup(15.55, 0.93, 9.6, '-x');
      this.rbox(0.16, 0.05, 0.26, 0.02, gold, 0, 0, 0, g); this.box(0.12, 0.01, 0.07, M(0x9fc58a), 0, 0.05, -0.05, g);
      const dial = this.cyl(0.035, 0.012, M(0x111111), 0, 0, 0, g); dial.position.set(0, 0.05, 0.05);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.haloTex, color: 0xffd43b, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.set(0.7, 0.7, 1); halo.position.set(0, 0.1, 0); g.add(halo);
      this.goldMeter = g;
    }
    if (this.goldMeter) this.goldMeter.visible = on;
  }

  // ---------- pizarra ----------
  buildPizarra() {
    const g = this.faceGroup(8.93, 1.6, 1.05, '-x');
    this.box(1.5, 1.06, 0.03, M(0xadb5bd), 0, -0.53, 0, g);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 720; this.pizCanvas = c;
    this.pizTex = new THREE.CanvasTexture(c); this.pizTex.colorSpace = THREE.SRGBColorSpace; this.pizTex.anisotropy = 8;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.0), new THREE.MeshBasicMaterial({ map: this.pizTex, toneMapped: false })); pl.position.z = 0.017; g.add(pl);
    this.box(1.4, 0.03, 0.06, M(0x868e96), 0, -0.56, 0.03, g);
    [0xe03131, 0x1c7ed6, 0x2f9e44].forEach((col, i) => { const m = this.cyl(0.012, 0.12, M(col), 0, 0, 0, g); m.rotation.z = Math.PI / 2; m.position.set(-0.5 + i * 0.16, -0.525, 0.04); });
    this.drawPizarra('Pizarra', [], '');
    // la letra de la pizarra es la del cuaderno (incrustada): cuando acabe de cargar, se redibuja con ella
    if (document.fonts) Promise.all([document.fonts.load('28px "Comic Neue"'), document.fonts.load('bold 28px "Comic Neue"')]).then(() => this._piz && this.drawPizarra(...this._piz)).catch(() => {});
  }
  drawPizarra(title, rows, goal) {
    this._piz = [title, rows, goal];
    const c = this.pizCanvas, g = c.getContext('2d');
    g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#dee2e6'; g.lineWidth = 2; for (let y = 120; y < 720; y += 70) { g.beginPath(); g.moveTo(30, y); g.lineTo(994, y); g.stroke(); }
    const hand = '"Comic Neue","Comic Sans MS","Segoe Print","Chalkboard SE",cursive';
    const MAXW = c.width - 70; // todo el texto cabe en la pizarra: si no, se reduce la letra
    const fit = (txt, px, bold) => { let f = px; do { g.font = (bold ? 'bold ' : '') + f + 'px ' + hand; } while (g.measureText(txt).width > MAXW && --f > 18); };
    g.fillStyle = '#1c7ed6'; fit(title, 54, true); g.fillText(title, 40, 70);
    rows.slice(0, 8).forEach((r, i) => {
      const y = 160 + i * 70, val = r.value != null ? r.value : '______';
      fit(r.label + ': ' + val, 40, false);
      g.fillStyle = '#212529'; g.fillText(r.label + ':', 40, y);
      const w = g.measureText(r.label + ': ').width;
      g.fillStyle = r.value != null ? '#c92a2a' : '#adb5bd'; g.fillText(val, 40 + w, y);
    });
    g.font = '40px ' + hand;
    if (!rows.length) { g.fillStyle = '#868e96'; g.fillText('Aquí se apuntan los datos', 40, 180); g.fillText('de cada aviso.', 40, 250); }
    this.pizTex.needsUpdate = true;
  }

  // ---------- contador inteligente ----------
  buildContador() {
    const g = this.faceGroup(6.5, 1.35, 0.065, '+z');
    this.box(0.3, 0.42, 0.12, M(0xe9ecef), 0, 0, 0.06, g);
    this.box(0.3, 0.06, 0.13, M(0x495057), 0, 0.42, 0.065, g);
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; this.contCanvas = c;
    this.contTex = new THREE.CanvasTexture(c); this.contTex.colorSpace = THREE.SRGBColorSpace;
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshBasicMaterial({ map: this.contTex, toneMapped: false })); lcd.position.set(0, 0.3, 0.121); g.add(lcd);
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.008, 10), new THREE.MeshBasicMaterial({ color: 0xff2b2b })); led.position.set(0.1, 0.12, 0.121); g.add(led); this.contLed = led;
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.05), new THREE.MeshBasicMaterial({ map: labelTex(['CONTADOR'], { w: 256, h: 64, size: 40, bg: '#495057', fg: '#fff', border: '#495057' }) })); lab.position.set(0, 0.07, 0.121); g.add(lab);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.18), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 0.22, 0.08); g.add(hit);
    this.register(hit, { type: 'contador' });
  }
  drawContador(sim, t) {
    const c = this.contCanvas, g = c.getContext('2d');
    g.fillStyle = '#9fc58a'; g.fillRect(0, 0, 256, 160);
    g.fillStyle = '#1b2616'; g.font = 'bold 22px monospace'; g.fillText(sim.cont.cut ? 'CORTE: POTENCIA' : 'ENERGÍA ACTIVA', 10, 30);
    g.font = 'bold 34px monospace'; g.fillText(sim.kWh.toFixed(3).replace('.', ','), 10, 80); g.font = 'bold 20px monospace'; g.fillText('kWh', 200, 80);
    g.font = 'bold 26px monospace'; g.fillText((sim.P / 1000).toFixed(2).replace('.', ',') + ' kW', 10, 130);
    this.contTex.needsUpdate = true;
    if (this.contLed) this.contLed.material.color.setHex(sim.P > 0 && (t * Math.max(0.5, sim.P / 500)) % 1 < 0.15 ? 0xff2b2b : 0x5c0000);
  }

  // ---------- banco de trabajo (taller) ----------
  buildBench() {
    const g = this.faceGroup(15.62, 0, 10.05, '-x');
    const wood = M(0xb07d4f), dk = M(0x5c3d24);
    this.box(1.5, 0.05, 0.62, wood, 0, 0.88, 0, g);
    for (const [x, z] of [[-0.7, -0.26], [0.7, -0.26], [-0.7, 0.26], [0.7, 0.26]]) this.box(0.06, 0.88, 0.06, dk, x, 0, z, g);
    this.box(1.4, 0.03, 0.5, dk, 0, 0.25, 0, g);
    // polímetro, pilas, resistencias y lámpara
    this.box(0.14, 0.04, 0.22, M(0xffd43b), -0.35, 0.93, 0.05, g);
    this.box(0.1, 0.01, 0.06, M(0x9fc58a), -0.35, 0.97, -0.02, g);
    const pr = this.cyl(0.006, 0.4, M(0xc92a2a), 0, 0, 0, g); pr.rotation.z = Math.PI / 2; pr.position.set(-0.1, 0.94, 0.12);
    const pn = this.cyl(0.006, 0.4, M(0x111111), 0, 0, 0, g); pn.rotation.z = Math.PI / 2; pn.position.set(-0.1, 0.94, 0.17);
    for (let i = 0; i < 3; i++) { const p = this.cyl(0.014, 0.05, M(0xe8590c), 0, 0, 0, g); p.rotation.z = Math.PI / 2; p.position.set(0.25, 0.945, -0.1 + i * 0.04); }
    this.box(0.05, 0.08, 0.03, M(0x1c7ed6), 0.45, 0.93, -0.12, g);
    for (let i = 0; i < 4; i++) { const r = this.cyl(0.006, 0.03, M(0xe9d8a6), 0, 0, 0, g); r.rotation.z = Math.PI / 2; r.position.set(0.4 + (i % 2) * 0.06, 0.94, 0.1 + i * 0.03); }
    // panel perforado con herramientas
    const pb = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), M(0xd9b884)); pb.position.set(0, 1.45, -0.3); g.add(pb);
    this.box(0.04, 0.25, 0.02, M(0xe03131), -0.18, 1.25, -0.28, g); this.box(0.12, 0.03, 0.02, M(0x495057), -0.18, 1.5, -0.28, g); // martillo
    this.box(0.03, 0.22, 0.02, M(0x1c7ed6), 0.0, 1.28, -0.28, g); this.box(0.03, 0.22, 0.02, M(0xfab005), 0.12, 1.28, -0.28, g); // llaves
    // ---- más taller: agujeros del panel, herramientas, organizador, lámpara, tornillo de banco, taburete, caja ----
    const holes = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 280; c.height = 140; const x = c.getContext('2d'); x.fillStyle = '#d9b884'; x.fillRect(0, 0, 280, 140); x.fillStyle = '#8a6a3e'; for (let i = 7; i < 280; i += 14) for (let j = 7; j < 140; j += 14) { x.beginPath(); x.arc(i, j, 2.2, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
    holes.position.set(0, 1.45, -0.299); g.add(holes);
    [[0.3, 0xfab005], [0.36, 0xe03131], [0.42, 0x1c7ed6], [0.48, 0x2f9e44]].forEach(([x, c]) => { this.box(0.016, 0.14, 0.016, M(c), x, 1.27, -0.285, g); this.box(0.006, 0.09, 0.006, M(0xadb5bd), x, 1.18, -0.285, g); }); // destornilladores
    const pl1 = this.box(0.02, 0.18, 0.012, M(0xe03131), -0.66, 1.3, -0.285, g); pl1.rotation.z = 0.15; const pl2 = this.box(0.02, 0.18, 0.012, M(0xe03131), -0.62, 1.3, -0.285, g); pl2.rotation.z = -0.15; // alicates
    { const r = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.022, 8, 18), M(0xc92a2a)); r.position.set(0.6, 1.5, -0.27); g.add(r); const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.03, 8, 18), M(0x111111)); r2.rotation.x = Math.PI / 2; r2.position.set(0.35, 0.3, 0.05); g.add(r2); } // bobinas de cable: una colgada y otra en la balda de abajo
    // organizador de piezas sobre el panel
    this.box(1.2, 0.03, 0.2, M(0x5c3d24), -0.05, 1.85, -0.22, g);
    for (let i = 0; i < 8; i++) { const c = [0xe03131, 0x1c7ed6, 0xfab005, 0x2f9e44][i % 4]; this.box(0.12, 0.08, 0.14, M(0xe9ecef), -0.58 + i * 0.15, 1.88, -0.22, g); this.box(0.12, 0.025, 0.005, M(c), -0.58 + i * 0.15, 1.91, -0.149, g); }
    // flexo articulado: base → brazo → codo → brazo → pantalla mirando al banco
    { const black = M(0x212529), V = (x, y, z) => new THREE.Vector3(x, y, z);
      const rod = (p, q, r = 0.011) => { const d = q.clone().sub(p); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), black); m.position.copy(p).add(q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); };
      const joint = p => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), black); m.position.copy(p); g.add(m); };
      const base = V(0.6, 0.93, 0.0), elbow = V(0.6, 1.28, -0.08), head = V(0.5, 1.33, 0.18);
      { const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.025, 24), black); bm.position.set(base.x, 0.918, base.z); g.add(bm); }
      rod(base, elbow); rod(elbow, head); joint(base); joint(elbow); joint(head);
      const shM = new THREE.MeshLambertMaterial({ color: 0x1c7ed6, side: THREE.DoubleSide });
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.11, 20, 1, true), shM); shade.position.set(head.x, head.y - 0.06, head.z + 0.01); shade.rotation.x = 0.25; g.add(shade);
      const bul = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff3bf })); bul.position.set(head.x, head.y - 0.1, head.z + 0.02); g.add(bul);
      const lamp = new THREE.PointLight(0xffe0a0, 0.6, 2.4, 2); lamp.position.set(head.x, head.y - 0.16, head.z + 0.04); g.add(lamp); }
    // tornillo de banco, taburete y caja de herramientas
    this.box(0.12, 0.08, 0.1, M(0x495057), -0.68, 0.93, 0.22, g); this.box(0.04, 0.05, 0.14, M(0x868e96), -0.68, 0.99, 0.22, g);
    this.cyl(0.18, 0.04, M(0xe03131), 0, 0.62, 0.75, g); for (const [x, z] of [[-0.12, 0.63], [0.12, 0.63], [-0.12, 0.87], [0.12, 0.87]]) this.box(0.025, 0.62, 0.025, M(0x343a40), x, 0, z, g);
    this.box(0.5, 0.22, 0.24, M(0xc92a2a), -0.35, 0.28, 0.02, g); this.box(0.18, 0.03, 0.04, M(0x212529), -0.35, 0.51, 0.02, g);
    // cartel de seguridad
    const rule = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({ map: labelTex(['ANTES DE TOCAR', '1. CORTA', '2. COMPRUEBA', '3. ¿DUDAS?', 'ELECTRICISTA'], { w: 300, h: 400, size: 32, bg: '#fff3bf', fg: '#c92a2a', border: '#c92a2a' }) }));
    rule.position.set(-0.43, 1.42, -0.285); g.add(rule);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.14), new THREE.MeshBasicMaterial({ map: labelTex(['TALLER'], { w: 512, h: 100, size: 60, bg: '#FFD43B', fg: '#111', border: '#111' }) })); sign.position.set(0.12, 1.69, -0.28); g.add(sign);
    g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(g);
    this.addCollider(bb.min.x, bb.max.x, bb.min.z, bb.max.z);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.75), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 0.6, 0); g.add(hit);
    this.register(hit, { type: 'bench' });
  }

  // ---------- cajas (misión de la mudanza) ----------
  spawnBox(id, x, z, text) {
    const g = new THREE.Group(); g.position.set(x, 0, z); this.scene.add(g);
    const card = M(0xc9a26b);
    this.box(0.5, 0.4, 0.4, card, 0, 0, 0, g);
    this.box(0.52, 0.03, 0.06, M(0xd9c59a), 0, 0.4, 0, g);
    const t = labelTex([text[0], text[1]], { w: 512, h: 160, size: 50, bg: '#fff8e7', fg: '#111', border: '#111' });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.15), new THREE.MeshBasicMaterial({ map: t }));
    lab.position.set(0, 0.22, 0.201); g.add(lab);
    const lab2 = lab.clone(); lab2.position.set(0, 0.22, -0.201); lab2.rotation.y = Math.PI; g.add(lab2);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.45), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.2; g.add(hit);
    const b = { id, group: g, hit };
    this.register(hit, { type: 'box', box: b });
    this.boxes.push(b);
    return b;
  }
  clearBoxes() {
    for (const b of this.boxes) { b.group.parent && b.group.parent.remove(b.group); this.interactables = this.interactables.filter(m => m !== b.hit); }
    this.boxes = [];
  }
  carry(b) {
    this.scene.remove(b.group); this.camera.add(b.group);
    b.group.position.set(0.32, -0.55, -0.75); b.group.scale.setScalar(0.6); b.group.rotation.set(0.1, -0.3, 0);
  }
  removeBox(b) {
    b.group.parent && b.group.parent.remove(b.group);
    this.interactables = this.interactables.filter(m => m !== b.hit);
    this.boxes = this.boxes.filter(x => x !== b);
  }

  // ---------- efectos ----------
  sparks(pos, n = 70, color = 0xffe066) {
    const geo = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3), v = [];
    for (let i = 0; i < n; i++) { p[i * 3] = pos.x; p[i * 3 + 1] = pos.y; p[i * 3 + 2] = pos.z; v.push(new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 3.5, (Math.random() - 0.5) * 4)); }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const mat = new THREE.PointsMaterial({ color, size: 0.06, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const pts = new THREE.Points(geo, mat); this.scene.add(pts);
    this.particles.push({ pts, v, life: 1.0, kind: 'spark' });
    this.flashLight.position.copy(pos); this.flashLight.intensity = 25;
  }
  puff(pos, color = 0x999999, n = 6, rise = 0.5) {
    for (let i = 0; i < n; i++) {
      if (!this.puffTex) this.puffTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.puffTex, color, transparent: true, opacity: 0.45, depthWrite: false }));
      s.position.set(pos.x + (Math.random() - 0.5) * 0.15, pos.y, pos.z + (Math.random() - 0.5) * 0.15);
      s.scale.setScalar(0.08); this.scene.add(s);
      this.particles.push({ spr: s, life: 1.4 + Math.random(), kind: 'smoke', rise: rise * (0.7 + Math.random() * 0.6) });
    }
  }
  updateParticles(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      if (p.kind === 'spark') {
        const a = p.pts.geometry.attributes.position;
        for (let i = 0; i < p.v.length; i++) { p.v[i].y -= 9 * dt; a.array[i * 3] += p.v[i].x * dt; a.array[i * 3 + 1] += p.v[i].y * dt; a.array[i * 3 + 2] += p.v[i].z * dt; if (a.array[i * 3 + 1] < 0.01) { a.array[i * 3 + 1] = 0.01; p.v[i].y *= -0.3; } }
        a.needsUpdate = true; p.pts.material.opacity = Math.max(0, p.life);
        if (p.life <= 0) { this.scene.remove(p.pts); p.pts.geometry.dispose(); }
      } else {
        p.spr.position.y += p.rise * dt; p.spr.scale.multiplyScalar(1 + dt * 0.8); p.spr.material.opacity = Math.max(0, p.life * 0.3);
        if (p.life <= 0) this.scene.remove(p.spr);
      }
    }
    this.particles = this.particles.filter(p => p.life > 0);
    this.flashLight.intensity *= Math.pow(0.02, dt);
  }

  // ---------- sincronizar con la simulación ----------
  // abrir y cerrar la puerta del cuadro (con animación)
  setPanelOpen(open) { if (!this.panelDoor) return; this.panelDoor.target = open ? 1 : 0; this.panelDoor.hit.userData.off = open; }
  update(sim, dt, opts = {}) {
    if (this.panelDoor) { const P = this.panelDoor; P.open += (P.target - P.open) * Math.min(1, dt * 7); P.door.rotation.y = -P.open * 1.75; }
    this.t += dt;
    const t = this.t;
    // luces de cada sala
    for (const [room, L] of Object.entries(this.lights)) {
      const on = sim.working('luz_' + room);
      L.k += ((on ? 1 : 0) - L.k) * Math.min(1, dt * 18);
      L.lights.forEach(l => { l.intensity = L.k * (room === 'pasillo' ? 7 : room === 'dormitorio' ? 12 : 10); if (l.halo) l.halo.material.opacity = L.k * 0.8; });
      L.mat.emissiveIntensity = L.k * 1.2;
      if (this.ceilMats && this.ceilMats[room]) this.ceilMats[room].emissiveIntensity = L.k * 0.22;
      if (this.switches[room]) this.switches[room].rocker.rotation.x = sim.appl['luz_' + room].on ? -0.25 : 0.25;
    }
    const supply = sim.supplyOK();
    this.setTimeOfDay(sim.minutes);
    const dl = this.daylight || 0, hemiT = Math.max(supply ? 0.45 : 0.12, 0.25 + dl * 0.75);
    this.hemi.intensity += (hemiT - this.hemi.intensity) * Math.min(1, dt * 4);
    const ledsOn = sim.isLive('C2');
    if (this.ledStrips) { this.ledStrips[0].color.setHSL((t * 0.05) % 1, 0.9, ledsOn ? 0.55 : 0.03); this.ledStrips[1].color.setHSL((t * 0.05 + 0.5) % 1, 0.9, ledsOn ? 0.55 : 0.03); }

    for (const [id, A] of Object.entries(this.appl)) {
      const a = sim.appl[id];
      A.group.visible = a.present; if (A.shadow) A.shadow.visible = a.present;
      A.label.visible = a.present && !!opts.labels;
      const w = a.present && sim.working(id) && a.fault !== 'short';
      for (const g of A.parts.glow) g.emissiveIntensity = w ? (id === 'estufa' || id === 'radiador' ? 0.55 + Math.sin(t * 2) * 0.05 : 1.4) : 0;
      if (A.parts.rgb && w) A.parts.rgb.emissive.setHSL((t * 0.25) % 1, 1, 0.5);
      if (A.parts.screen) {
        A.parts.screen.mat.color.setHex(w ? 0xffffff : 0x0a0a0a);
        const nosig = id === 'monitor' && !(sim.appl.pc && sim.appl.pc.present && sim.working('pc'));
        if (w && t - A.parts.screen.last > (nosig ? 0.2 : 0.08)) { A.parts.screen.draw(t, nosig); A.parts.screen.last = t; }
      }
      if (A.parts.anim) A.parts.anim(t, w);
      if (A.parts.cableIn) { A.parts.cableIn.visible = !a.unplugged; A.parts.cableOut.visible = !!a.unplugged; }
      if (A.parts.steam && w && Math.random() < dt * 6) this.puff(new THREE.Vector3(4.4, 1.2, 11.75), 0xffffff, 1, 0.6);
      if (A.parts.puffLocal && w && Math.random() < dt * 5) this.puff(A.group.localToWorld(A.parts.puffLocal.clone()), 0xfff0e0, 1, 0.05);
    }
    this.bombillaLight.intensity = sim.appl.bombilla.present && sim.working('bombilla') ? 3 : 0;

    if (this.clockHands) { const m = sim.minutes; this.clockHands.m.rotation.z = -((m % 60) / 60) * Math.PI * 2; this.clockHands.h.rotation.z = -(((m / 60) % 12) / 12) * Math.PI * 2; }
    if (this.c2Glow) for (const g of this.c2Glow) { if (g.m.isMeshBasicMaterial) g.m.color.setHex(ledsOn ? g.base : 0x111111); else g.m.emissiveIntensity = ledsOn ? 0.6 : 0; }
    if (this.rgbKeyboard) { const mm = this.rgbKeyboard.material; mm.map.wrapS = THREE.RepeatWrapping; mm.map.offset.x = (t * 0.15) % 1; mm.color.setScalar(ledsOn ? 1 : 0.08); }
    // palancas
    for (const [id, L] of Object.entries(this.levers)) {
      const st = id === 'IGA' ? sim.iga : id === 'ID' ? sim.id : sim.circ[id];
      const target = st.on ? 1 : 0;
      L.cur += (target - L.cur) * Math.min(1, dt * 20);
      L.piv.rotation.x = (0.5 - L.cur) * 1.3; // palanca arriba = conectado
      const tripped = !st.on && st.trip;
      L.win.color.setHex(st.on ? 0x2f9e44 : tripped ? ((t * 3) % 1 < 0.5 ? 0xff2b2b : 0x5c0000) : 0x868e96);
      const hov = this.hover === L.hit;
      const hm = this._hovMat || (this._hovMat = new THREE.MeshLambertMaterial({ color: 0xffd43b, emissive: 0x6b5200 }));
      L.lever.material = hov ? hm : M(id === 'ID' ? 0x1971c2 : 0x212529);
      L.grip.material = hov ? hm : M(id === 'ID' ? 0x339af0 : 0x495057);
    }
    if (this.testBtn) this.testBtn.material = this.hover && this.hover.userData.interact && this.hover.userData.interact.type === 'test' ? (this._hovMat || M(0xfab005)) : M(0xfab005);
    // pantalla del cuadro (5 veces por segundo)
    if (!this._pt || t - this._pt > 0.2) { this._pt = t; this.drawPanel(sim); this.drawContador(sim, t); }
    // registro / termómetro del cable de C2
    if (this.registro.visible) {
      const T2 = sim.circ.C2.temp;
      const k = Math.max(0, Math.min(1, (T2 - 60) / 50));
      this.cableMats[0].emissiveIntensity = k * 0.9;
      if (T2 > 72 && Math.random() < dt * (T2 - 70) / 6) this.puff(this.registroPos, 0x888888, 1, 0.35);
      if (!this._tt || t - this._tt > 0.25) { this._tt = t; this.drawThermo(T2); }
    }
    if (this.appl.sai) {
      const U = sim.ups, led = this.appl.sai.parts.upsLed;
      led.color.setHex(U.overload ? ((t * 4) % 1 < 0.5 ? 0xff2b2b : 0x400000) : U.onBatt ? ((t * 2) % 1 < 0.5 ? 0xff922b : 0x402000) : 0x51cf66);
    }
    this.focoLight.intensity = sim.appl.foco && sim.appl.foco.present && sim.working('foco') ? 6 : 0;
    this.updateStorm(dt);
    this.updateParticles(dt);
  }

  drawPanel(sim) {
    const c = this.panelCanvas, g = c.getContext('2d'), W = c.width, H = c.height;
    g.fillStyle = '#0b0a16'; g.fillRect(0, 0, W, H);
    g.textBaseline = 'top'; g.textAlign = 'center';
    const items = [['IGA', sim.iga, 'General', '#dee2e6'], ...['C1', 'C2', 'C3', 'C4', 'C5'].map(id => [id, sim.circ[id], CIRCUITS[id].name.split('· ')[1].split(' ')[0], CIRCUITS[id].color])];
    const colW = (W - 260) / items.length;
    items.forEach(([id, st, desc, col], i) => {
      const x0 = 14 + i * colW, cw = colW - 28, I = st.I, In = st.In, r = I / In;
      g.fillStyle = col; g.font = 'bold 44px "Space Grotesk", Inter, sans-serif'; g.fillText(id, x0 + cw / 2, 10);
      const bx = x0 + cw * 0.2, bw = cw * 0.6, by = 64, bh = 150;
      g.fillStyle = '#2b2547'; g.fillRect(bx, by, bw, bh);
      const bc = !st.on ? '#495057' : r < 0.8 ? '#51cf66' : r <= 1 ? '#fcc419' : '#ff6b6b';
      const hh = Math.min(1.25, r) / 1.25 * bh;
      g.fillStyle = bc; g.fillRect(bx, by + bh - hh, bw, hh);
      g.fillStyle = '#fff'; g.fillRect(bx - 8, by + bh - bh / 1.25, bw + 16, 4); // 100 %
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(bx - 4, by + bh - bh * 0.8 / 1.25, bw + 8, 2); // 80 %
      g.font = 'bold 38px "Space Grotesk", Inter, sans-serif';
      if (st.on) { g.fillStyle = '#fff'; g.fillText(I.toFixed(1).replace('.', ',') + ' A', x0 + cw / 2, 226); }
      else { g.fillStyle = (st.trip && (performance.now() / 300 | 0) % 2) ? '#ff6b6b' : '#ff8787'; g.fillText(st.trip ? '¡SALTÓ!' : 'OFF', x0 + cw / 2, 226); }
      g.fillStyle = '#a9a3c9'; g.font = '26px Inter, sans-serif'; g.fillText('de ' + In + ' A', x0 + cw / 2, 268);
    });
    // diferencial
    const x0 = W - 240;
    g.fillStyle = '#74c0fc'; g.font = 'bold 44px "Space Grotesk", Inter, sans-serif'; g.fillText('ID', x0 + 110, 10);
    g.font = '28px Inter, sans-serif'; g.fillStyle = '#a9a3c9'; g.fillText('fuga', x0 + 110, 66);
    const lk = sim.id.leak, kr = Math.min(1, lk / 30);
    g.fillStyle = '#2b2547'; g.fillRect(x0 + 20, 110, 180, 34);
    g.fillStyle = kr < 0.5 ? '#74c0fc' : kr < 1 ? '#fcc419' : '#ff6b6b'; g.fillRect(x0 + 20, 110, 180 * kr, 34);
    g.font = 'bold 44px "Space Grotesk", Inter, sans-serif'; g.fillStyle = sim.id.on ? '#fff' : '#ff8787';
    g.fillText(sim.id.on ? lk.toFixed(1).replace('.', ',') + ' mA' : (sim.id.trip ? '¡SALTÓ!' : 'OFF'), x0 + 110, 160);
    g.fillStyle = '#a9a3c9'; g.font = '26px Inter, sans-serif'; g.fillText('salta con 30 mA', x0 + 110, 222);
    g.fillStyle = '#3a3360'; g.fillRect(W - 262, 10, 3, H - 20);
    this.panelTex.needsUpdate = true;
  }
  drawThermo(T2) {
    const c = this.thermoCanvas, g = c.getContext('2d');
    g.fillStyle = '#fff8e7'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#111'; g.font = 'bold 22px sans-serif'; g.fillText('Cable C2 · 2,5 mm²', 10, 26);
    const k = Math.min(1, T2 / 130);
    g.fillStyle = '#ddd'; g.fillRect(10, 40, 236, 22);
    g.fillStyle = T2 > 70 ? '#e03131' : T2 > 55 ? '#f59f00' : '#2f9e44'; g.fillRect(10, 40, 236 * k, 22);
    g.fillStyle = '#111'; g.fillRect(10 + 236 * 70 / 130, 36, 3, 30);
    g.font = 'bold 22px sans-serif'; g.fillText(Math.round(T2) + ' °C' + (T2 > 70 ? '  ¡PELIGRO!' : ''), 10, 88);
  }

  setRegistroVisible(v) { this.registro.visible = v; }

  // raycast desde el centro de la pantalla
  pick(raycaster, maxDist = 2.8, ndc = { x: 0, y: 0 }) {
    raycaster.setFromCamera(ndc, this.camera);
    raycaster.far = maxDist;
    const vis = this.interactables.filter(m => { if (m.userData.off) return false; let o = m.userData.owner || m; while (o) { if (o.visible === false && o !== m) return false; o = o.parent; } return true; }); // aparatos que no están: ni se apuntan ni tapan lo de detrás
    const hits = raycaster.intersectObjects(vis, false);
    // ignorar hits ocultos por paredes: comprobamos contra la geometría visible
    if (!hits.length) return null;
    const h = hits[0];
    const occ = raycaster.intersectObjects(this.occluders.filter(o => o.visible && (!o.parent || o.parent.visible)), false);
    if (occ.length && occ[0].distance < h.distance - 0.01) return null;
    return { obj: h.object, data: h.object.userData.interact, dist: h.distance, point: h.point };
  }
}
