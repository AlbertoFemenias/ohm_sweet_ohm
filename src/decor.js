// Decoración del piso: muebles con cantos redondeados, sombras de contacto, puertas, cortinas y detalles
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const cache = new Map();
const L = (color, o = {}) => { const k = color + JSON.stringify(o); if (!cache.has(k)) cache.set(k, new THREE.MeshLambertMaterial({ color, ...o })); return cache.get(k); };
function tex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
let shadowTex = null;
export function getShadowTex() {
  if (!shadowTex) shadowTex = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(0.6, 'rgba(0,0,0,.25)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  return shadowTex;
}

export function buildDecor(w) {
  const S = w.scene;
  // ---- ayudas ----
  const grp = (x, z, rot = 0, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; S.add(g); return g; };
  const rb = (p, wd, h, d, r, m, x, y, z) => { const mesh = new THREE.Mesh(new RoundedBoxGeometry(wd, h, d, 3, Math.min(r, wd / 2, h / 2, d / 2)), m); mesh.position.set(x, y + h / 2, z); p.add(mesh); return mesh; };
  const bx = (p, wd, h, d, m, x, y, z) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(wd, h, d), m); mesh.position.set(x, y + h / 2, z); p.add(mesh); return mesh; };
  const cy = (p, rt, rbm, h, m, x, y, z, seg = 20) => { const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rbm, h, seg), m); mesh.position.set(x, y + h / 2, z); p.add(mesh); return mesh; };
  const shadow = (x, z, sx, sz, op = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: getShadowTex(), transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.013, z); S.add(m); return m; };
  const colOf = (g, pad = 0) => { g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g); w.addCollider(b.min.x - pad, b.max.x + pad, b.min.z - pad, b.max.z + pad); };
  const plane = (p, wd, h, m, x, y, z, ry = 0) => { const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wd, h), m); mesh.position.set(x, y, z); mesh.rotation.y = ry; p.add(mesh); return mesh; };
  const white = L(0xf8f9fa), metal = L(0xadb5bd), dark = L(0x212529), wood = L(0xa0703f), woodL = L(0xd9b07a), woodD = L(0x6b4a2e);

  // ---- texturas ----
  const rugTex = tex(256, 256, (g, W, H) => {
    g.fillStyle = '#b8402a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f2c94c'; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28);
    g.strokeStyle = '#f7e6c4'; g.lineWidth = 4; g.strokeRect(30, 30, W - 60, H - 60);
    g.fillStyle = '#7a2a1c'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(64 + i * 43, 64 + j * 43); g.rotate(Math.PI / 4); g.fillRect(-12, -12, 24, 24); g.restore(); }
    g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(W / 2, H / 2, 22, 0, 7); g.fill();
  });
  const runnerTex = tex(128, 512, (g, W, H) => { // alfombra de pasillo clásica: granate con cenefa y medallones
    g.fillStyle = '#7a1f2b'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e9d8a6'; g.fillRect(8, 8, W - 16, H - 16); g.fillStyle = '#7a1f2b'; g.fillRect(14, 14, W - 28, H - 28);
    g.fillStyle = '#1d3557'; g.fillRect(20, 20, W - 40, H - 40); g.fillStyle = '#9b2335'; g.fillRect(26, 26, W - 52, H - 52);
    for (let y = 70; y < H - 40; y += 92) { g.fillStyle = '#e9d8a6'; g.beginPath(); g.moveTo(W / 2, y - 34); g.lineTo(W / 2 + 26, y); g.lineTo(W / 2, y + 34); g.lineTo(W / 2 - 26, y); g.closePath(); g.fill();
      g.fillStyle = '#1d3557'; g.beginPath(); g.moveTo(W / 2, y - 22); g.lineTo(W / 2 + 15, y); g.lineTo(W / 2, y + 22); g.lineTo(W / 2 - 15, y); g.closePath(); g.fill(); g.fillStyle = '#d4a373'; g.beginPath(); g.arc(W / 2, y, 6, 0, 7); g.fill(); }
  });
  const roundRug = tex(256, 256, (g, W) => { for (let r = 128; r > 0; r -= 16) { g.fillStyle = (r / 16) % 2 ? '#22e4ff' : '#3b2a7a'; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); } });
  const art = (kind) => tex(256, 192, (g, W, H) => {
    if (kind === 0) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffb347'); gr.addColorStop(1, '#ff6961'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(180, 70, 28, 0, 7); g.fill(); g.fillStyle = '#5b3a8c'; g.beginPath(); g.moveTo(0, H); g.lineTo(80, 80); g.lineTo(150, 150); g.lineTo(200, 110); g.lineTo(W, H); g.fill(); }
    else if (kind === 1) { // costa gallega con faro
      const sky = g.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, '#8ecae6'); sky.addColorStop(1, '#ffe8c2'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.fillStyle = '#219ebc'; g.fillRect(0, H * 0.58, W, H * 0.42); g.fillStyle = '#5c7a3a'; g.beginPath(); g.moveTo(W * 0.55, H); g.lineTo(W * 0.62, H * 0.5); g.lineTo(W, H * 0.42); g.lineTo(W, H); g.fill();
      g.fillStyle = '#fff'; g.fillRect(W * 0.74, H * 0.2, 16, 52); g.fillStyle = '#e63946'; for (let i = 0; i < 3; i++) g.fillRect(W * 0.74, H * 0.2 + 8 + i * 16, 16, 7); g.fillStyle = '#ffd43b'; g.fillRect(W * 0.74 + 2, H * 0.14, 12, 10);
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(10 + i * 22, H * 0.7 + (i % 2) * 14); g.lineTo(30 + i * 22, H * 0.7 + (i % 2) * 14); g.stroke(); } }
    else if (kind === 2) { g.fillStyle = '#f1faee'; g.fillRect(0, 0, W, H); ['#e63946', '#457b9d', '#f4a261', '#2a9d8f'].forEach((c, i) => { g.fillStyle = c; g.fillRect(30 + i * 52, 40 + (i % 2) * 30, 40, 100); }); }
    else { g.fillStyle = '#264653'; g.fillRect(0, 0, W, H); g.fillStyle = '#e9c46a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(30 + i * 33, 96 + Math.sin(i) * 40, 14, 0, 7); g.fill(); } }
  });
  const frame = (p, x, y, z, ry, wd, h, kind, frameCol = 0x2b2b2b) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
    bx(g, wd + 0.06, h + 0.06, 0.03, L(frameCol), 0, -(h + 0.06) / 2, 0);
    plane(g, wd, h, new THREE.MeshLambertMaterial({ map: art(kind) }), 0, 0, 0.017);
    return g;
  };
  const plant = (x, z, s = 1) => {
    const g = grp(x, z);
    cy(g, 0.17 * s, 0.13 * s, 0.32 * s, L(0xc2703d), 0, 0, 0); cy(g, 0.16 * s, 0.16 * s, 0.02, L(0x3b2a1a), 0, 0.3 * s, 0);
    const leaf = L(0x2f9e44), leaf2 = L(0x51cf66);
    for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.5 * s, 6), i % 2 ? leaf : leaf2); const a = i / 9 * Math.PI * 2; l.position.set(Math.cos(a) * 0.08 * s, 0.55 * s, Math.sin(a) * 0.08 * s); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(l); }
    shadow(x, z, 0.55 * s, 0.55 * s); colOf(g, -0.05);
    return g;
  };
  // manilla de palanca: roseta en la hoja, cuello y palanca apuntando a la bisagra; bocallave debajo
  const lever = (g, x, y, side, mat, face = 0.025, dir = -1) => {
    const z = k => side * (face + k);
    const ros = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.012, 20), mat); ros.rotation.x = Math.PI / 2; ros.position.set(x, y, z(0.006)); g.add(ros);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.045, 10), mat); neck.rotation.x = Math.PI / 2; neck.position.set(x, y, z(0.03)); g.add(neck);
    const lv = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.022, 0.024, 2, 0.009), mat); lv.position.set(x + dir * 0.055, y, z(0.055)); g.add(lv);
    const kp = new THREE.Mesh(new RoundedBoxGeometry(0.032, 0.06, 0.008, 2, 0.004), mat); kp.position.set(x, y - 0.1, z(0.004)); g.add(kp);
    const kh = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.004, 8), L(0x212529)); kh.rotation.x = Math.PI / 2; kh.position.set(x, y - 0.095, z(0.009)); g.add(kh);
  };
  const door = (hx, hz, ang, len, h = 2.05) => {
    const g = grp(hx, hz, ang);
    rb(g, len, h, 0.04, 0.01, L(0xe6d3b3), len / 2, 0.01, 0);
    bx(g, len - 0.2, 0.7, 0.045, L(0xdcc6a0), len / 2, 1.15, 0); bx(g, len - 0.2, 0.7, 0.045, L(0xdcc6a0), len / 2, 0.25, 0);
    for (const sd of [-1, 1]) lever(g, len - 0.1, 1.0, sd, metal);
    colOf(g); return g;
  };
  const chair = (x, z, rot, col) => {
    const g = grp(x, z, rot);
    rb(g, 0.42, 0.05, 0.42, 0.02, L(col), 0, 0.44, 0);
    rb(g, 0.42, 0.42, 0.04, 0.02, L(col), 0, 0.5, -0.19);
    for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cy(g, 0.015, 0.015, 0.44, dark, a, 0, b, 8);
    shadow(x, z, 0.6, 0.6, 0.7); colOf(g, -0.02);
  };

  // =============== SALÓN ===============
  { // sofá de verdad
    const g = grp(3, 4.4, Math.PI); const fab = L(0x3b5bdb), fab2 = L(0x4c6ef5), leg = woodD;
    rb(g, 2.2, 0.22, 0.9, 0.05, fab, 0, 0.1, 0);
    for (const i of [-1, 0, 1]) rb(g, 0.68, 0.16, 0.66, 0.07, fab2, i * 0.69, 0.32, 0.08);
    rb(g, 2.2, 0.5, 0.22, 0.08, fab, 0, 0.32, -0.34);
    for (const i of [-1, 0, 1]) rb(g, 0.66, 0.38, 0.14, 0.07, fab2, i * 0.69, 0.42, -0.2);
    for (const s of [-1, 1]) rb(g, 0.2, 0.55, 0.9, 0.08, fab, s * 1.0, 0.1, 0);
    for (const [a, b] of [[-1, -0.38], [1, -0.38], [-1, 0.38], [1, 0.38]]) cy(g, 0.03, 0.02, 0.1, leg, a, 0, b, 8);
    const pil = rb(g, 0.38, 0.36, 0.12, 0.08, L(0xfab005), -0.75, 0.46, -0.05); pil.rotation.set(-0.3, 0, 0.15);
    const pil2 = rb(g, 0.38, 0.36, 0.12, 0.08, L(0xf783ac), 0.78, 0.46, -0.05); pil2.rotation.set(-0.3, 0, -0.12);
    shadow(3, 4.4, 2.7, 1.3); colOf(g, -0.02);
  }
  { // mesa baja con cosas
    const g = grp(3, 2.9);
    rb(g, 1.0, 0.05, 0.55, 0.02, woodL, 0, 0.38, 0);
    bx(g, 0.9, 0.02, 0.45, woodD, 0, 0.12, 0);
    for (const [a, b] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) cy(g, 0.02, 0.02, 0.38, woodD, a, 0, b, 8);
    rb(g, 0.24, 0.035, 0.17, 0.005, L(0x1c7ed6), -0.25, 0.43, 0.05).rotation.y = 0.3;
    rb(g, 0.22, 0.03, 0.16, 0.005, L(0xe03131), -0.24, 0.465, 0.04).rotation.y = 0.2;
    cy(g, 0.035, 0.03, 0.08, L(0xffffff), 0.25, 0.43, -0.05, 14);
    const rc = rb(g, 0.05, 0.02, 0.15, 0.008, dark, 0.05, 0.43, 0.1); rc.rotation.y = -0.4;
    shadow(3, 2.9, 1.3, 0.8, 0.8); colOf(g);
  }
  { // alfombra
    const r = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshLambertMaterial({ map: rugTex })); r.rotation.x = -Math.PI / 2; r.position.set(3, 0.008, 3.2); S.add(r);
  }
  { // mueble de la tele con puertas
    const g = grp(2.7, 0.3);
    rb(g, 1.8, 0.45, 0.45, 0.02, L(0x7a5634), 0, 0, 0);
    for (const i of [-1, 1]) { bx(g, 0.84, 0.36, 0.01, L(0x8b6340), i * 0.44, 0.05, 0.226); bx(g, 0.12, 0.02, 0.02, metal, i * 0.15, 0.36, 0.235); }
    shadow(2.7, 0.35, 2.1, 0.7, 0.8);
  }
  { // estantería con libros
    const g = grp(1.25, 5.78, Math.PI);
    const sh = L(0xf1e3c8);
    bx(g, 1.2, 1.9, 0.02, sh, 0, 0, -0.14); for (const s of [-1, 1]) bx(g, 0.03, 1.9, 0.3, sh, s * 0.585, 0, 0);
    for (let i = 0; i < 5; i++) bx(g, 1.17, 0.025, 0.3, sh, 0, i * 0.45 + 0.02, 0);
    const cols = [0xe03131, 0x1c7ed6, 0x2f9e44, 0xfab005, 0x7048e8, 0xf76707, 0x0b7285, 0xd6336c, 0x495057];
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let s = 0; s < 4; s++) { let x = -0.55; while (x < 0.5) { const bw = 0.03 + rnd() * 0.04, bh = 0.25 + rnd() * 0.12; if (rnd() < 0.12) { x += 0.08; continue; } const b = bx(g, bw, bh, 0.2, L(cols[Math.floor(rnd() * cols.length)]), x + bw / 2, s * 0.45 + 0.045, 0.02); if (rnd() < 0.1) b.rotation.z = 0.15; x += bw + 0.004; } }
    cy(g, 0.06, 0.05, 0.14, L(0x12b886), 0.35, 1.845, 0.02, 12); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), L(0x2f9e44)); ball.position.set(0.35, 2.03, 0.02); g.add(ball);
    shadow(1.25, 5.75, 1.5, 0.5, 0.7); colOf(g);
  }
  frame(S, 3, 1.75, 5.94, Math.PI, 0.9, 0.6, 0);
  frame(S, 0.06, 1.65, 1.0, Math.PI / 2, 0.5, 0.4, 2);
  plant(0.4, 0.4, 1.1);
  // cortinas del salón (ventana en z=0, x 4.2..5.4)
  const curtain = (p, x, y, z, ry, h, col) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); for (let i = 0; i < 5; i++) rb(g, 0.09, h, 0.05, 0.02, L(col), (i - 2) * 0.075, -h, (i % 2) * 0.03); return g; };
  curtain(S, 4.02, 2.3, 0.12, 0, 2.1, 0xf4a261); curtain(S, 5.6, 2.3, 0.12, 0, 2.1, 0xf4a261);
  cy(S, 0.012, 0.012, 2.3, metal, 4.2, 2.3, 0.14, 8).rotation.z = Math.PI / 2;

  // =============== COCINA ===============
  [[2.4, 9.15, Math.PI], [3.6, 9.15, Math.PI], [2.4, 7.85, 0], [3.6, 7.85, 0]].forEach(([x, z, r]) => chair(x, z, r, 0xe8590c));
  { // mesa
    const g = grp(3, 8.5);
    rb(g, 1.3, 0.05, 0.8, 0.02, woodL, 0, 0.72, 0);
    for (const [a, b] of [[-0.58, -0.33], [0.58, -0.33], [-0.58, 0.33], [0.58, 0.33]]) cy(g, 0.025, 0.02, 0.72, woodD, a, 0, b, 8);
    cy(g, 0.14, 0.09, 0.07, L(0xffffff), 0.1, 0.77, 0, 18);
    [[0.04, 0.82, 0.02, 0xfab005], [0.15, 0.82, -0.03, 0xe03131], [0.1, 0.84, 0.06, 0x51cf66]].forEach(([a, y, b, c]) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), L(c)); f.position.set(a, y, b); g.add(f); });
    bx(g, 0.3, 0.005, 0.4, L(0xffffff), -0.35, 0.77, 0.1);
    shadow(3, 8.5, 1.8, 1.4); colOf(g);
  }
  { // pared de la cocina que da al salón: balda con botes, calendario y un corcho con notas
    const g = grp(0, 0);
    rb(g, 1.1, 0.035, 0.2, 0.01, woodL, 1.6, 1.55, 6.16);
    for (const sx of [1.15, 2.05]) bx(g, 0.03, 0.12, 0.16, woodD, sx, 1.43, 6.14);
    [[1.2, 0xffe8cc, 0.07, 0.16], [1.42, 0xd3f9d8, 0.06, 0.13], [1.62, 0xfff3bf, 0.065, 0.18], [1.84, 0xffe3e3, 0.055, 0.12]].forEach(([x, c, r, h]) => {
      cy(g, r, r, h, L(c), x, 1.585, 6.16, 14); cy(g, r * 1.05, r * 1.05, 0.025, L(0x868e96), x, 1.585 + h, 6.16, 14);
    });
    cy(g, 0.06, 0.045, 0.09, L(0xc2703d), 2.0, 1.585, 6.16, 12);
    for (let i = 0; i < 4; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), L(0x40c057)); lf.position.set(2.0 + Math.cos(i * 1.6) * 0.03, 1.71 + i * 0.012, 6.16 + Math.sin(i * 1.6) * 0.03); lf.scale.y = 1.6; g.add(lf); }
    const cal = tex(192, 256, (c, W, H) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
      const sk = c.createLinearGradient(0, 0, 0, 110); sk.addColorStop(0, '#74c0fc'); sk.addColorStop(1, '#d0ebff'); c.fillStyle = sk; c.fillRect(8, 8, W - 16, 100);
      c.fillStyle = '#2f9e44'; c.beginPath(); c.moveTo(8, 108); c.lineTo(70, 40); c.lineTo(120, 90); c.lineTo(150, 60); c.lineTo(W - 8, 108); c.fill();
      c.fillStyle = '#e03131'; c.fillRect(8, 114, W - 16, 22); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.fillText('CALENDARIO', W / 2, 131);
      c.strokeStyle = '#ced4da'; c.lineWidth = 1;
      for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) c.strokeRect(12 + k * 24, 142 + r * 21, 24, 21);
      c.fillStyle = '#495057'; c.font = '10px sans-serif'; let d = 1;
      for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) if (d <= 31 && (r || k > 1)) c.fillText(String(d++), 24 + k * 24, 157 + r * 21);
      c.strokeStyle = '#e03131'; c.lineWidth = 2.5; c.beginPath(); c.arc(24 + 3 * 24, 152 + 2 * 21, 10, 0, 7); c.stroke();
    });
    plane(g, 0.32, 0.43, new THREE.MeshLambertMaterial({ map: cal }), 3.0, 1.45, 6.075);
    cy(g, 0.008, 0.008, 0.02, L(0x495057), 3.0, 1.665, 6.08, 6);
    const cork = tex(256, 192, (c, W, H) => {
      c.fillStyle = '#c69c6d'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(90,60,30,.25)'; for (let i = 0; i < 500; i++) c.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      c.strokeStyle = '#8b5e34'; c.lineWidth = 12; c.strokeRect(0, 0, W, H);
      [['#fff3bf', 24, 22, -0.06, 'Pan · leche'], ['#d0ebff', 130, 30, 0.05, 'Pagar la luz'], ['#ffe3e3', 60, 104, 0.03, 'Llamar a Lola']].forEach(([col, x, y, rot, t]) => {
        c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.fillRect(0, 0, 100, 64); c.fillStyle = '#343a40'; c.font = '15px sans-serif'; c.fillText(t, 8, 36);
        c.fillStyle = '#e03131'; c.beginPath(); c.arc(50, 8, 5, 0, 7); c.fill(); c.restore();
      });
    });
    plane(g, 0.6, 0.45, new THREE.MeshLambertMaterial({ map: cork }), 4.3, 1.5, 6.075);
  }
  { // encimera: frentes, tiradores, fregadero, campana, salpicadero
    const g = grp(0, 0);
    for (let x = 1.2; x < 5.4; x += 0.6) bx(g, 0.04, 0.012, 0.02, metal, x - 0.08, 0.72, 11.36);
    // fregadero
    bx(g, 0.5, 0.012, 0.42, metal, 1.4, 0.9, 11.68); bx(g, 0.42, 0.01, 0.34, L(0x868e96), 1.4, 0.905, 11.68);
    const tap = cy(g, 0.012, 0.012, 0.28, metal, 1.4, 0.9, 11.92, 8); const tap2 = cy(g, 0.01, 0.01, 0.18, metal, 1.4, 1.12, 11.83, 8); tap2.rotation.x = Math.PI / 2;
    // campana extractora bajo los armarios
    rb(g, 0.64, 0.09, 0.46, 0.01, L(0xced4da), 2.2, 1.5, 11.75); bx(g, 0.5, 0.005, 0.3, dark, 2.2, 1.495, 11.75);
    // tiradores de armarios altos
    for (let x = 1.2; x < 5.4; x += 0.6) bx(g, 0.012, 0.1, 0.02, metal, x - 0.08, 1.65, 11.64);
    // salpicadero de azulejo
    const bs = tex(256, 64, (gg, W, H) => { gg.fillStyle = '#f4f1ea'; gg.fillRect(0, 0, W, H); gg.strokeStyle = '#b9c4c9'; gg.lineWidth = 2; for (let x = 0; x <= W; x += 21) { gg.beginPath(); gg.moveTo(x, 0); gg.lineTo(x, H); gg.stroke(); } for (let y = 0; y <= H; y += 11) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(W, y); gg.stroke(); } gg.fillStyle = '#2f9e44'; gg.globalAlpha = .25; for (let x = 0; x < W; x += 42) gg.fillRect(x, 22, 21, 11); });
    bs.wrapS = THREE.RepeatWrapping; bs.repeat.set(2, 1);
    plane(g, 4.5, 0.66, new THREE.MeshLambertMaterial({ map: bs }), 3.15, 1.24, 11.937, Math.PI);
    // reloj de pared (marca la hora del juego)
    const clk = new THREE.Group(); clk.position.set(0.07, 2.0, 7.4); clk.rotation.y = Math.PI / 2; S.add(clk);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), L(0xffffff)); clk.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.015, 8, 32), L(0xe03131)); clk.add(rim);
    for (let i = 0; i < 12; i++) { const t = bx(clk, 0.008, 0.025, 0.004, dark, Math.sin(i / 6 * Math.PI) * 0.14, Math.cos(i / 6 * Math.PI) * 0.14 - 0.012, 0.003); }
    const hH = new THREE.Group(), hM = new THREE.Group(); clk.add(hH); clk.add(hM);
    bx(hH, 0.012, 0.09, 0.004, dark, 0, 0, 0.007); bx(hM, 0.008, 0.13, 0.004, dark, 0, 0, 0.009);
    w.clockHands = { h: hH, m: hM };
    // nota en la nevera
    const note = tex(128, 128, (gg) => { gg.fillStyle = '#fff3bf'; gg.fillRect(0, 0, 128, 128); gg.fillStyle = '#333'; gg.font = 'bold 15px "Comic Neue","Comic Sans MS",cursive'; ['COMPRAR:', '- leche', '- pan', '- pilas AA', '- ¡fusibles!'].forEach((l, i) => gg.fillText(l, 10, 24 + i * 22)); });
    plane(g, 0.16, 0.16, new THREE.MeshLambertMaterial({ map: note }), 0.38, 1.45, 11.264, Math.PI);
    const mag = cy(g, 0.015, 0.015, 0.01, L(0xe03131), 0.38, 1.52, 11.258, 10); mag.rotation.x = Math.PI / 2;
    shadow(3.15, 11.6, 4.8, 1.0, 0.7);
  }
  // (la nevera lleva su sombra en world.js)

  // =============== BAÑO ===============
  { // bañera
    const g = grp(15.55, 6.95);
    rb(g, 0.75, 0.14, 1.7, 0.04, white, 0, 0, 0); // fondo
    for (const sx of [-1, 1]) rb(g, 0.08, 0.55, 1.7, 0.03, white, sx * 0.335, 0, 0); // laterales
    for (const sz of [-1, 1]) rb(g, 0.75, 0.55, 0.08, 0.03, white, 0, 0, sz * 0.81); // extremos
    bx(g, 0.6, 0.004, 1.54, L(0xf8f9fa), 0, 0.14, 0); // interior
    bx(g, 0.59, 0.01, 1.52, L(0x74c0fc, { transparent: true, opacity: 0.55 }), 0, 0.34, 0); // agua
    cy(g, 0.04, 0.04, 0.01, L(0xadb5bd), 0, 0.145, 0.6, 16); // desagüe
    cy(g, 0.012, 0.012, 0.2, metal, 0.28, 0.55, -0.7, 8); const sp = cy(g, 0.01, 0.01, 0.12, metal, 0.24, 0.72, -0.7, 8); sp.rotation.z = Math.PI / 2;
    // barra y cortina
    const rod = cy(g, 0.01, 0.01, 1.7, metal, -0.38, 1.95, 0, 8); rod.rotation.x = Math.PI / 2; rod.position.set(-0.38, 1.95, 0);
    for (let i = 0; i < 6; i++) rb(g, 0.04, 1.3, 0.13, 0.02, L(0x99e9f2), -0.38, 0.62, -0.75 + i * 0.12);
    shadow(15.55, 6.95, 1.1, 2.0); colOf(g);
  }
  { // váter
    const g = grp(13.9, 8.62, 0); // la cisterna, contra la pared del fondo
    cy(g, 0.17, 0.13, 0.38, white, 0, 0, -0.05, 24);
    rb(g, 0.38, 0.06, 0.45, 0.03, white, 0, 0.38, -0.05);
    rb(g, 0.4, 0.36, 0.16, 0.03, white, 0, 0.4, 0.2);
    bx(g, 0.07, 0.015, 0.03, metal, 0, 0.77, 0.2);
    shadow(13.9, 8.6, 0.6, 0.8); colOf(g, -0.03);
  }
  { // lavabo con mueble, grifo y espejo
    const g = grp(12, 8.7, Math.PI);
    rb(g, 0.9, 0.7, 0.48, 0.02, L(0x8b6340), 0, 0.05, 0);
    for (const s of [-1, 1]) bx(g, 0.1, 0.015, 0.02, metal, s * 0.12, 0.55, 0.245);
    rb(g, 0.95, 0.08, 0.52, 0.03, white, 0, 0.74, 0);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.05, 24), L(0xe9ecef)); basin.position.set(0, 0.8, 0.02); g.add(basin);
    cy(g, 0.012, 0.012, 0.18, metal, 0, 0.82, -0.18, 8); const sp = cy(g, 0.009, 0.009, 0.1, metal, 0, 0.98, -0.13, 8); sp.rotation.x = Math.PI / 2;
    // marco del espejo
    const fr = new THREE.Mesh(new THREE.TorusGeometry(0.575, 0.025, 8, 4), L(0x343a40)); fr.position.set(0, 1.55, -0.24); fr.rotation.z = Math.PI / 4; fr.scale.set(1, 1, 1); g.add(fr);
    // vaso y cepillos, jabón
    cy(g, 0.03, 0.025, 0.09, L(0x74c0fc, { transparent: true, opacity: .7 }), 0.32, 0.82, -0.12, 10);
    rb(g, 0.08, 0.03, 0.05, 0.01, L(0xf783ac), -0.32, 0.82, -0.12);
    shadow(12, 8.7, 1.2, 0.7); colOf(g);
  }
  { // toallero y alfombrilla
    const g = grp(14.7, 8.93, Math.PI);
    for (const s of [-1, 1]) bx(g, 0.02, 0.06, 0.06, metal, s * 0.3, 1.25, 0.03);
    const bar = cy(g, 0.01, 0.01, 0.62, metal, 0, 1.28, 0.06, 8); bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.28, 0.06);
    rb(g, 0.45, 0.6, 0.04, 0.015, L(0x63e6be), 0, 0.72, 0.07);
    const mat = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.012, 0.5, 2, 0.006), L(0x96f2d7)); mat.position.set(14.3, 0.006, 7.3); S.add(mat);
  }

  // =============== DORMITORIO ===============
  { // cama con colchón, almohada y edredón
    const g = grp(15.2, 4.7);
    rb(g, 1.5, 0.28, 2.1, 0.03, L(0x343a40), 0, 0.05, 0);
    rb(g, 1.42, 0.2, 2.0, 0.07, L(0xf8f9fa), 0, 0.33, 0);
    rb(g, 1.46, 0.08, 1.45, 0.04, L(0x5f3dc4), 0, 0.5, -0.29);
    rb(g, 1.46, 0.06, 0.25, 0.03, L(0x7950f2), 0, 0.52, 0.47);
    rb(g, 0.6, 0.12, 0.35, 0.06, white, -0.35, 0.53, 0.78); rb(g, 0.6, 0.12, 0.35, 0.06, white, 0.35, 0.53, 0.78);
    rb(g, 1.5, 0.9, 0.08, 0.03, L(0x2b2b3b), 0, 0.05, 1.05);
    shadow(15.2, 4.7, 1.9, 2.5); colOf(g);
  }
  { // mesilla con lámpara (decorativa)
    const g = grp(14.15, 5.6);
    rb(g, 0.42, 0.45, 0.38, 0.02, L(0x343a40), 0, 0, 0); bx(g, 0.1, 0.015, 0.02, metal, 0, 0.3, -0.195);
    cy(g, 0.06, 0.07, 0.03, dark, 0, 0.45, 0, 14); cy(g, 0.01, 0.01, 0.22, dark, 0, 0.48, 0, 6);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.14, 18, 1, true), new THREE.MeshLambertMaterial({ color: 0xfff3bf, emissive: 0xffd8a8, emissiveIntensity: 0.6, side: THREE.DoubleSide })); sh.position.set(0, 0.74, 0); g.add(sh); w.c2Glow.push({ m: sh.material });
    rb(g, 0.14, 0.02, 0.07, 0.005, dark, 0.1, 0.45, 0.05);
    shadow(14.15, 5.6, 0.6, 0.6); colOf(g);
  }
  { // silla gamer
    const g = grp(12.5, 1.5, Math.PI);
    const r = L(0xe03131), k = L(0x1a1a1a);
    rb(g, 0.55, 0.12, 0.52, 0.05, k, 0, 0.45, 0); rb(g, 0.42, 0.06, 0.44, 0.03, r, 0, 0.56, 0);
    const back = rb(g, 0.55, 0.85, 0.12, 0.06, k, 0, 0.55, -0.26); back.rotation.x = -0.12;
    const back2 = rb(g, 0.3, 0.75, 0.13, 0.05, r, 0, 0.58, -0.25); back2.rotation.x = -0.12;
    rb(g, 0.26, 0.12, 0.1, 0.05, k, 0, 1.28, -0.33);
    for (const s of [-1, 1]) { rb(g, 0.06, 0.22, 0.06, 0.02, k, s * 0.3, 0.5, -0.02); rb(g, 0.08, 0.04, 0.3, 0.02, k, s * 0.3, 0.72, 0.02); }
    cy(g, 0.03, 0.03, 0.35, metal, 0, 0.1, 0, 10);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = bx(g, 0.04, 0.03, 0.32, k, Math.sin(a) * 0.16, 0.06, Math.cos(a) * 0.16); leg.rotation.y = a; const wh = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), k); wh.position.set(Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3); g.add(wh); }
    shadow(12.5, 1.5, 0.8, 0.8); colOf(g, -0.05);
  }
  { // escritorio: teclado RGB, ratón, auriculares, altavoces, estantería
    const g = grp(0, 0);
    rb(g, 0.5, 0.025, 0.16, 0.01, dark, 12.4, 0.79, 0.68);
    const kb = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.12), new THREE.MeshBasicMaterial({ map: tex(128, 32, (gg) => { const gr = gg.createLinearGradient(0, 0, 128, 0); ['#ff3df2', '#22e4ff', '#51cf66', '#fab005', '#ff3df2'].forEach((c, i) => gr.addColorStop(i / 4, c)); gg.fillStyle = gr; gg.fillRect(0, 0, 128, 32); gg.fillStyle = 'rgba(0,0,0,.65)'; for (let x = 2; x < 128; x += 8) for (let y = 2; y < 32; y += 8) gg.fillRect(x, y, 6, 6); }) }));
    kb.rotation.x = -Math.PI / 2; kb.position.set(12.4, 0.817, 0.68); g.add(kb); w.rgbKeyboard = kb;
    rb(g, 0.36, 0.004, 0.3, 0.002, L(0x15151c), 12.95, 0.79, 0.62);
    rb(g, 0.06, 0.03, 0.1, 0.02, dark, 12.95, 0.795, 0.64);
    for (const s of [-1, 1]) { rb(g, 0.1, 0.17, 0.1, 0.02, dark, 12.4 + s * 0.55, 0.79, 0.25); const sp = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), L(0x495057)); sp.position.set(12.4 + s * 0.55, 0.9, 0.301); g.add(sp); }
    // auriculares en su soporte
    cy(g, 0.05, 0.05, 0.01, dark, 11.85, 0.79, 0.4, 12); cy(g, 0.008, 0.008, 0.25, dark, 11.85, 0.8, 0.4, 6);
    const hb = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 16, Math.PI), L(0x7048e8)); hb.position.set(11.85, 1.0, 0.4); g.add(hb);
    for (const s of [-1, 1]) rb(g, 0.04, 0.08, 0.07, 0.02, L(0x7048e8), 11.85 + s * 0.08, 0.9, 0.4);
    // estantería sobre el escritorio
    rb(g, 1.3, 0.025, 0.2, 0.005, L(0xf1f3f5), 12.5, 1.35, 0.14);
    [[12.0, 0xff3df2], [12.2, 0x22e4ff], [12.95, 0xfab005]].forEach(([x, c], i) => { cy(g, 0.035, 0.04, 0.03, dark, x, 1.375, 0.14, 10); const fig = rb(g, 0.06, 0.12, 0.05, 0.025, L(c), x, 1.405, 0.14); const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), L(c)); head.position.set(x, 1.565, 0.14); g.add(head); });
    cy(g, 0.04, 0.035, 0.07, L(0xe8590c), 12.6, 1.375, 0.14, 10); const cac = rb(g, 0.04, 0.1, 0.04, 0.02, L(0x2f9e44), 12.6, 1.44, 0.14);
    shadow(12.5, 0.5, 2.0, 1.0);
    const rr = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), new THREE.MeshLambertMaterial({ map: roundRug })); rr.rotation.x = -Math.PI / 2; rr.position.set(12.4, 0.008, 2.7); S.add(rr);
  }

  // ----- pulido extra -----
  { // zapatero junto a la entrada, con zapatillas encima
    const g = grp(8.74, 0.75, -Math.PI / 2);
    rb(g, 0.8, 0.42, 0.3, 0.02, woodL, 0, 0, 0); bx(g, 0.76, 0.01, 0.005, woodD, 0, 0.21, 0.152);
    for (const [x, c] of [[-0.25, 0xe03131], [-0.13, 0xe03131], [0.12, 0x343a40], [0.24, 0x343a40]]) { rb(g, 0.09, 0.07, 0.26, 0.03, L(c), x, 0.42, 0); bx(g, 0.09, 0.012, 0.26, L(0xf8f9fa), x, 0.42, 0); }
    shadow(8.74, 0.75, 0.5, 1.0, 0.6); colOf(g);
  }
  { // cocina: cazo en la placa, hervidor y tabla de cortar
    cy(S, 0.11, 0.1, 0.11, metal, 2.05, 0.915, 11.55, 20); bx(S, 0.22, 0.02, 0.03, L(0x212529), 2.25, 0.99, 11.55);
    rb(S, 0.36, 0.02, 0.24, 0.01, L(0xc9a27a), 2.95, 0.905, 11.5); // tabla de cortar
    cy(S, 0.05, 0.045, 0.14, L(0xe8590c), 3.2, 0.905, 11.68, 14); for (const [dx, c] of [[-0.015, 0x868e96], [0.015, 0xc9a27a], [0, 0x343a40]]) cy(S, 0.008, 0.008, 0.18, L(c), 3.2 + dx, 0.99, 11.68, 6); // bote de utensilios
  }
  { // persiana enrollada sobre la ventana de la cocina y cortinas en el dormitorio
    bx(S, 0.12, 0.2, 1.6, L(0xf1f3f5), 0.12, 2.12, 9); bx(S, 0.006, 0.5, 0.006, L(0xadb5bd), 0.1, 1.62, 9.7);
    const curt = (x, z, col) => { for (let i = 0; i < 5; i++) rb(S, 0.05, 2.0, 0.09, 0.02, L(col), x - (i % 2) * 0.03, 0.3, z + (i - 2) * 0.075); };
    curt(15.86, 0.88, 0x3b2f6b); curt(15.86, 2.72, 0x3b2f6b); bx(S, 0.03, 0.03, 2.4, metal, 15.88, 2.32, 1.8);
  }

  // ----- más detalle en el baño -----
  { // ducha sobre la bañera: barra, flexo y teléfono de ducha; grifo mezclador
    const g = grp(15.93, 6.35, -Math.PI / 2);
    bx(g, 0.03, 0.9, 0.03, metal, 0, 1.15, 0.0); const hd = cy(g, 0.05, 0.035, 0.03, metal, 0, 1.95, 0.05, 16); hd.rotation.x = Math.PI / 2;
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.75, 0.05), new THREE.Vector3(0.05, 0.6, 0.1), new THREE.Vector3(0.02, 1.2, 0.08), new THREE.Vector3(0, 1.93, 0.06)]), 20, 0.008, 6), metal); g.add(hose);
    bx(g, 0.22, 0.05, 0.06, metal, 0, 0.72, 0.03);
  }
  { // portarrollos y armario sobre el váter
    const g = grp(14.38, 8.92, Math.PI);
    bx(g, 0.02, 0.02, 0.1, metal, 0, 0.7, -0.05); const roll = cy(g, 0.055, 0.055, 0.1, white, 0, 0.0, 0, 16); roll.rotation.z = Math.PI / 2; roll.position.set(0, 0.66, -0.08);
    const c = grp(13.9, 8.84, Math.PI);
    rb(c, 0.6, 0.5, 0.18, 0.02, white, 0, 1.45, 0); bx(c, 0.27, 0.46, 0.005, L(0xdbe4ff), -0.145, 1.47, -0.092); bx(c, 0.27, 0.46, 0.005, L(0xdbe4ff), 0.145, 1.47, -0.092);
  }
  { // báscula, cesto de ropa sucia y planta
    rb(S, 0.3, 0.03, 0.3, 0.02, white, 11.2, 0, 8.25); bx(S, 0.1, 0.005, 0.04, L(0x343a40), 11.2, 0.031, 8.18);
    cy(S, 0.18, 0.16, 0.5, L(0xdee2e6), 9.55, 0, 8.55, 18); cy(S, 0.185, 0.185, 0.04, L(0x74c0fc), 9.55, 0.5, 8.55, 18);
    shadow(9.55, 8.55, 0.5, 0.5, 0.6); shadow(11.2, 8.25, 0.4, 0.4, 0.4);
    cy(S, 0.06, 0.05, 0.1, L(0xe8590c), 15.62, 0.55, 6.18, 12); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.2, 5), L(0x2f9e44)); l.position.set(15.62 + Math.cos(i * 1.6) * 0.02, 0.75, 6.18 + Math.sin(i * 1.6) * 0.02); l.rotation.z = (i - 1.5) * 0.25; S.add(l); }
  }

  // ----- más detalle en el lavadero -----
  { // detergente y suavizante encima de la lavadora, cesta de pinzas
    rb(S, 0.1, 0.18, 0.07, 0.02, L(0x1c7ed6), 10.8, 0.85, 11.55); rb(S, 0.03, 0.04, 0.03, 0.01, L(0xffffff), 10.8, 1.03, 11.55);
    rb(S, 0.08, 0.15, 0.06, 0.02, L(0xf783ac), 10.98, 0.85, 11.6);
    rb(S, 0.13, 0.05, 0.09, 0.02, L(0x69db7c), 11.2, 0.85, 11.5);
  }
  { // tabla de planchar plegada, de pie y apoyada en la pared (la base separada, la punta arriba tocando la pared)
    const g = grp(10.4, 9.09, Math.PI); // +z local = hacia la pared
    const lean = new THREE.Group(); lean.position.set(0, 0, -0.19); lean.rotation.x = 0.15; g.add(lean);
    const sh = new THREE.Shape(); sh.moveTo(-0.18, 0); sh.lineTo(0.18, 0); sh.lineTo(0.18, 0.8); sh.quadraticCurveTo(0.17, 1.18, 0, 1.24); sh.quadraticCurveTo(-0.17, 1.18, -0.18, 0.8); sh.closePath();
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 12 }); bg.translate(0, 0, -0.0125);
    const fab = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#9ec5fe'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#ffffff';
      for (const [px, py] of [[16, 16], [48, 48]]) for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.beginPath(); x.arc(px + Math.cos(a) * 5, py + Math.sin(a) * 5, 3.2, 0, 7); x.fill(); }
      x.fillStyle = '#fab005'; for (const [px, py] of [[16, 16], [48, 48]]) { x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.fill(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7); return t; })(); // funda con florecitas
    const board = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({ map: fab })); board.position.y = 0.04; lean.add(board);
    for (const [x1, x2] of [[-0.13, 0.13], [0.13, -0.13]]) { const p1 = new THREE.Vector3(x1, 0.02, 0.035), p2 = new THREE.Vector3(x2, 0.95, 0.035), d = p2.clone().sub(p1);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, d.length(), 8), metal); leg.position.copy(p1).add(p2).multiplyScalar(0.5); leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); lean.add(leg); } // patas plegadas, en X
    for (const x of [-0.13, 0.13]) { const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 8), L(0x343a40)); ft.rotation.z = Math.PI / 2; ft.position.set(x, 0.02, 0.035); lean.add(ft); }
    shadow(10.4, 9.25, 0.45, 0.3, 0.5);
  }
  { // cubo de fregona con escurridor, y la fregona metida, apoyada en la pared
    const g = grp(14.46, 11.55); // entre la pila y el cesto
    cy(g, 0.17, 0.14, 0.28, L(0x1c7ed6), 0, 0, 0, 24); // cubo
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 28), L(0x1971c2)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.28; g.add(rim);
    cy(g, 0.155, 0.155, 0.01, L(0x74c0fc, { transparent: true, opacity: 0.8 }), 0, 0.2, 0, 24); // agua
    rb(g, 0.22, 0.09, 0.12, 0.02, L(0xfab005), 0, 0.26, 0.08); // escurridor amarillo
    const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.007, 6, 20, Math.PI), metal); hdl.position.set(0, 0.28, 0); hdl.rotation.y = Math.PI / 2; hdl.rotation.z = 0.5; g.add(hdl); // asa
    const mop = new THREE.Group(); mop.position.set(0, 0.06, -0.05); mop.rotation.x = 0.27; g.add(mop); // inclinada hacia la pared (+z)
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; cy(mop, 0.012, 0.016, 0.2, L(0xf1f3f5), Math.cos(a) * 0.045, 0, Math.sin(a) * 0.045, 6); } // tiras de la fregona
    cy(mop, 0.03, 0.05, 0.06, L(0x1c7ed6), 0, 0.2, 0, 12); cy(mop, 0.012, 0.012, 1.25, L(0x74c0fc), 0, 0.26, 0, 10); cy(mop, 0.016, 0.016, 0.08, L(0x1c7ed6), 0, 1.5, 0, 10);
    shadow(14.46, 11.55, 0.45, 0.45, 0.6); colOf(g);
  }
  // =============== PASILLO ===============
  { // alfombra de pasillo
    const r = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 7.6), new THREE.MeshLambertMaterial({ map: runnerTex })); r.rotation.x = -Math.PI / 2; r.position.set(7.5, 0.008, 6.4); S.add(r);
    for (const zz of [2.6, 10.2]) { const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.06), new THREE.MeshLambertMaterial({ color: 0xf1e6c8 })); fr.rotation.x = -Math.PI / 2; fr.position.set(7.5, 0.009, zz - (zz < 5 ? 0.0 : 0.0)); S.add(fr); } // flecos
    // felpudo
    const fm = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.015, 0.5, 2, 0.007), new THREE.MeshLambertMaterial({ map: tex(128, 64, (gg) => { gg.fillStyle = '#8d6e63'; gg.fillRect(0, 0, 128, 64); gg.fillStyle = '#4e342e'; gg.font = 'bold 22px sans-serif'; gg.textAlign = 'center'; gg.fillText('HOLA', 64, 40); }) }));
    fm.position.set(7.5, 0.008, 0.45); S.add(fm);
    // puerta de entrada con marco, tirador y mirilla
    const g = grp(7.5, 0.07);
    bx(g, 1.16, 2.2, 0.03, L(0xffffff), 0, 0, 0);
    rb(g, 1.0, 2.08, 0.05, 0.01, L(0x6b4a2e), 0, 0.02, 0.02);
    for (const [y, h] of [[0.2, 0.75], [1.1, 0.85]]) bx(g, 0.75, h, 0.055, L(0x7a5634), 0, y, 0.02);
    lever(g, 0.38, 1.02, 1, L(0xd4af37), 0.045, -1);
    const mir = cy(g, 0.018, 0.018, 0.02, L(0xd4af37), 0, 1.55, 0.05, 12); mir.rotation.x = Math.PI / 2;
    // consola con cuenco de llaves y planta
    const c = grp(8.76, 6.0, -Math.PI / 2);
    rb(c, 1.0, 0.04, 0.32, 0.01, woodL, 0, 0.8, 0);
    for (const [a, b] of [[-0.46, -0.13], [0.46, -0.13], [-0.46, 0.13], [0.46, 0.13]]) cy(c, 0.015, 0.015, 0.8, woodD, a, 0, b, 8);
    cy(c, 0.1, 0.06, 0.05, L(0x0b7285), -0.25, 0.84, 0, 16); rb(c, 0.05, 0.01, 0.02, 0.004, L(0xd4af37), -0.25, 0.88, 0);
    cy(c, 0.06, 0.05, 0.12, L(0xffffff), 0.3, 0.84, 0, 12); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.22, 5), L(0x2f9e44)); l.position.set(0.3 + Math.cos(i) * 0.03, 1.05, Math.sin(i) * 0.03); l.rotation.z = (i - 2) * 0.2; c.add(l); }
    shadow(8.76, 6.0, 0.5, 1.2, 0.6); colOf(c);
    // percha con abrigo
    const h = grp(6.08, 5.5, Math.PI / 2);
    rb(h, 0.7, 0.06, 0.03, 0.01, woodD, 0, 1.7, 0.0);
    for (const s of [-0.25, 0, 0.25]) bx(h, 0.02, 0.02, 0.08, metal, s, 1.7, 0.05);
    const coat = rb(h, 0.42, 0.85, 0.12, 0.05, L(0x2f9e44), -0.22, 0.88, 0.1); coat.rotation.z = 0.04;
    rb(h, 0.2, 0.18, 0.1, 0.05, L(0xfab005), 0.22, 1.42, 0.09);
    // cuadros
    frame(S, 7.5, 1.75, 11.94, Math.PI, 0.9, 0.65, 1);
    frame(S, 6.06, 1.6, 10.6, Math.PI / 2, 0.5, 0.38, 3);
  }

  // =============== LAVADERO ===============
  { // tendedero plegable: dos marcos en A, varillas arriba y ropa colgada por encima
    const g = grp(12.6, 9.6, Math.PI / 2);
    const leg = (x, z0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 8), metal); m.position.set(x, 0.475, z0 / 2); m.rotation.x = z0 > 0 ? -0.36 : 0.36; g.add(m); };
    for (const x of [-0.45, 0.45]) { leg(x, 0.36); leg(x, -0.36); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), metal); top.rotation.x = Math.PI / 2; top.position.set(x, 0.95, 0); g.add(top); }
    const bars = [-0.16, -0.08, 0, 0.08, 0.16];
    for (const z of bars) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.92, 6), metal); r.rotation.z = Math.PI / 2; r.position.set(0, 0.95, z); g.add(r); }
    for (const z of [-0.3, 0.3]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.92, 6), metal); r.rotation.z = Math.PI / 2; r.position.set(0, 0.42, z); g.add(r); }
    // ropa doblada sobre una varilla: un trozo por cada lado
    const cloth = (x, z, wdt, len, c) => { for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(wdt, len, 0.006), L(c)); m.position.set(x, 0.95 - len / 2, z + sd * 0.012); g.add(m); } const t = new THREE.Mesh(new THREE.BoxGeometry(wdt, 0.012, 0.03), L(c)); t.position.set(x, 0.955, z); g.add(t); };
    cloth(-0.22, -0.16, 0.34, 0.32, 0x4dabf7); cloth(0.2, -0.08, 0.3, 0.26, 0xff8787); cloth(-0.05, 0.08, 0.22, 0.2, 0xffd43b); cloth(0.28, 0.16, 0.12, 0.16, 0xf1f3f5); cloth(0.12, 0.16, 0.1, 0.14, 0x495057);
    shadow(12.6, 9.6, 1.0, 1.1, 0.5); colOf(g, -0.05);
  }
  { // cesto de la ropa, botellas, escoba
    const g = grp(14.95, 11.55);
    cy(g, 0.22, 0.18, 0.4, L(0xc2a27a), 0, 0, 0, 16); cy(g, 0.21, 0.21, 0.06, L(0xf783ac), 0, 0.38, 0, 16);
    shadow(14.95, 11.55, 0.6, 0.6); colOf(g);
    [[14.85, 0x1c7ed6, 1.43], [15.0, 0xfab005, 1.43], [15.15, 0x2f9e44, 1.43], [15.4, 0xe03131, 1.43], [15.0, 0xffffff, 1.83], [15.3, 0x7048e8, 1.83]].forEach(([x, c, y]) => { const b = rb(S, 0.08, 0.22, 0.08, 0.02, L(c), x, y, 11.8); cy(S, 0.015, 0.015, 0.04, L(0xffffff), x, y + 0.22, 11.8, 8); });
    { // escoba de pie, apoyada en la pared: cepillo con cerdas abajo y palo inclinado
      const bg = new THREE.Group(); bg.position.set(11.95, 0, 11.7); bg.rotation.x = 0.18; S.add(bg); // entre la lavadora y el termo
      bx(bg, 0.28, 0.07, 0.05, L(0xe9c46a), 0, 0, 0); rb(bg, 0.3, 0.045, 0.07, 0.015, L(0xe03131), 0, 0.07, 0); // cerdas y cabeza
      cy(bg, 0.02, 0.025, 0.05, L(0xe03131), 0, 0.11, 0, 10); cy(bg, 0.012, 0.012, 1.2, woodL, 0, 0.15, 0, 10); cy(bg, 0.016, 0.016, 0.06, L(0xe03131), 0, 1.35, 0, 10);
      shadow(11.95, 11.74, 0.4, 0.2, 0.5);
    }
  }

  // =============== TERRAZA ===============
  { // sillas y mesa ya existe; plantas y guirnalda de luces
    chair(-1.0, 4.5, -Math.PI / 2, 0x0ca678); chair(-2.0, 4.5, Math.PI / 2, 0x0ca678);
    plant(-0.4, 5.5, 1.2); plant(-2.6, 2.6, 0.9);
    const pts = [new THREE.Vector3(-0.05, 2.45, 0.08), new THREE.Vector3(-2.92, 2.1, 0.08), new THREE.Vector3(-2.92, 2.1, 5.92), new THREE.Vector3(-0.05, 2.45, 5.92)];
    for (const [x, z] of [[-2.92, 0.08], [-2.92, 5.92]]) cy(S, 0.02, 0.02, 2.15, dark, x, 0, z, 8);
    const bulbs = new THREE.MeshBasicMaterial({ color: 0xffd8a8 });
    const glowT = tex(32, 32, (c) => { const r = c.createRadialGradient(16, 16, 1, 16, 16, 16); r.addColorStop(0, 'rgba(255,214,150,1)'); r.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); });
    const glowM = new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    w.terraceGlow = glowM; // de noche brillan (world.setTimeOfDay)
    for (let s = 0; s < 3; s++) {
      const a = pts[s], b = pts[s + 1], n = Math.round(a.distanceTo(b) / 0.32);
      const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -0.25, 0)), b);
      S.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.004, 4), dark));
      for (let i = 1; i < n; i++) { const p = curve.getPoint(i / n); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), bulbs); bl.position.copy(p).add(new THREE.Vector3(0, -0.04, 0)); S.add(bl); const gl = new THREE.Sprite(glowM); gl.scale.set(0.22, 0.22, 1); gl.position.copy(bl.position); S.add(gl); }
    }
    const tl = new THREE.PointLight(0xffc078, 4, 6, 1.6); tl.position.set(-1.5, 2.0, 3); S.add(tl);
    // puerta corredera de cristal (abierta)
    const gd = grp(-0.09, 3.8, Math.PI / 2);
    bx(gd, 1.2, 2.1, 0.04, L(0x495057), 0, 0, 0);
    plane(gd, 1.08, 1.98, new THREE.MeshLambertMaterial({ color: 0x9fd3ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 1.05, -0.025);
  }

  // =============== PUERTAS ===============
  door(5.9, 9.2, -Math.PI / 2, 1.2);   // cocina, abierta contra la pared
  door(9.1, 3.7, -Math.PI / 2, 1.2);   // dormitorio
  door(8.9, 8.1, -Math.PI / 2, 1.1);   // baño (hacia el pasillo)
  door(9.06, 11.1, -Math.PI / 4, 1.1); // lavadero, entreabierta

  // =============== SOMBRAS de electrodomésticos grandes ===============
  // (los aparatos de suelo llevan su propia sombra en world.js, y se esconde con ellos)
  shadow(15.62, 10.05, 1.0, 1.9, 0.7);
}
