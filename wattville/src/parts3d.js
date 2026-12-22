// Aspecto de cada componente. Cada función devuelve un grupo; si tiene partes móviles, group.tick(p, t, dt, bench).
import * as THREE from 'three';
import { M, mat, glow, glass, box, cyl, sphere, torus, lathe, tube, group, label, canvasTex } from './kit3d.js';
import { DEFS, MATS } from './parts.js';
import { fmt, eng, lerp, clamp } from './util.js';

const bulbGlass = [[0, 0], [0.17, 0.02], [0.18, 0.18], [0.3, 0.38], [0.4, 0.62], [0.38, 0.84], [0.24, 1.0], [0, 1.06]];
const WARM = new THREE.Color('#ffb45e');

function bulbTop(scale = 1) {
  const fil = glow('#ffb347', 0), gl = glass('#fff3dc', 0.2); gl.emissive = WARM.clone(); gl.emissiveIntensity = 0;
  const g = group(
    cyl(0.2, 0.2, 0.26, M.brass, 0, 0, 0), torus(0.2, 0.025, M.brass, 0, 0.08), torus(0.2, 0.025, M.brass, 0, 0.17),
    lathe(bulbGlass, gl, 0, 0.24), tube([[-0.07, 0.3, 0], [-0.13, 0.72, 0]], 0.012, M.steel, 4), tube([[0.07, 0.3, 0], [0.13, 0.72, 0]], 0.012, M.steel, 4),
    tube([[-0.13, 0.72, 0], [-0.07, 0.8, 0], [-0.03, 0.72, 0], [0.03, 0.8, 0], [0.07, 0.72, 0], [0.13, 0.78, 0]], 0.02, fil, 30));
  g.scale.setScalar(scale);
  g.lum = (l, blown) => { fil.emissiveIntensity = l * 7; gl.emissiveIntensity = l * 0.75; gl.opacity = 0.2 + Math.min(0.45, l * 0.35); gl.color.set(blown ? '#3a3230' : '#fff3dc'); if (blown) gl.opacity = 0.6; };
  return g;
}
const base = (w, d, m = M.dark, h = 0.16) => box(w, h, d, m, 0, 0, 0, 0.07);
const lever = (m, w = 0.3) => { const g = group(box(w, 0.16, 0.34, m, 0, 0, 0, 0.05)); g.set = (on, k = 0.3) => { g.position.z = lerp(g.position.z, on ? -0.17 : 0.17, k); g.rotation.x = lerp(g.rotation.x, on ? -0.35 : 0.35, k); }; g.set(true, 1); return g; };

/** Pantalla dibujada en un lienzo que se refresca unas pocas veces por segundo. */
function screen(w, h, px, draw, k = 0.9) {
  const H = Math.round(px * h / w), tex = canvasTex(px, H, x => { x.fillStyle = '#0a1512'; x.fillRect(0, 0, px, H); });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); o.material.color.setScalar(k);
  o.rotation.x = -Math.PI / 2; let next = 0;
  o.refresh = (t, ...a) => { if (t < next) return; next = t + 0.05; tex.redraw((x, W, HH) => draw(x, W, HH, ...a)); };
  return o;
}

const APPL = { // carcasas de electrodomésticos en miniatura
  estufa: () => { const e = glow('#ff5a1f', 0); return { g: group(box(1.7, 0.9, 0.6, M.white, 0, 0.12, 0.1, 0.1), box(0.2, 0.12, 0.5, M.dark, -0.6, 0, 0.1), box(0.2, 0.12, 0.5, M.dark, 0.6, 0, 0.1), [0, 1, 2].map(i => cyl(0.05, 0.05, 1.35, e, 0, 0.36 + i * 0.22, 0.42, 12, 'x')), [0, 1, 2, 3, 4, 5].map(i => box(0.03, 0.75, 0.04, M.steel, -0.65 + i * 0.26, 0.2, 0.48, 0))), on: (l) => { e.emissiveIntensity = l * 4; } }; },
  hervidor: () => { const e = glow('#3fb8ff', 0); const steam = []; return { g: group(cyl(0.6, 0.62, 0.12, M.dark), cyl(0.42, 0.55, 0.95, M.steel, 0, 0.14), torus(0.55, 0.03, e, 0, 0.17), sphere(0.42, M.steel, 0, 1.05, 0), sphere(0.08, M.black, 0, 1.48, 0), tube([[0.45, 0.95, 0], [0.85, 0.95, 0], [0.88, 0.45, 0], [0.55, 0.35, 0]], 0.07, M.black)), on: l => { e.emissiveIntensity = l * 3; } }; },
  pc: () => { const e = glow('#7a5cff', 0), f = []; const g = group(box(0.85, 1.5, 1.2, M.black, 0, 0, 0.1, 0.05), box(0.02, 1.25, 1, mat('#1b2030', 0.1), 0.43, 0.12, 0.1, 0)); for (let i = 0; i < 3; i++) { const t = torus(0.15, 0.03, e, 0, 0.32 + i * 0.42, 0.71, false); g.add(t); } return { g, on: (l, t) => { e.emissiveIntensity = l * 3; e.emissive.setHSL((t * 0.12) % 1, 0.8, 0.6); } }; },
  tele: () => { const e = glow('#5fb0ff', 0); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95), e); p.position.set(0, 0.82, 0.2); p.rotation.x = -0.25; const b = box(1.85, 1.1, 0.08, M.black, 0, 0.27, 0.13); b.rotation.x = -0.25; return { g: group(box(0.7, 0.06, 0.5, M.black, 0, 0, 0.2), box(0.12, 0.35, 0.1, M.black, 0, 0, 0.1), b, p), on: (l, t) => { e.emissiveIntensity = l * (0.7 + 0.15 * Math.sin(t * 5) + 0.1 * Math.sin(t * 13)); e.emissive.setHSL(0.55 + 0.08 * Math.sin(t * 0.7), 0.6, 0.6); } }; },
  horno: () => { const e = glow('#ff8a2a', 0); return { g: group(box(1.8, 1.35, 1.1, M.panel, 0, 0, 0, 0.08), box(1.4, 0.72, 0.04, e, 0, 0.16, 0.55, 0.03), box(1.3, 0.06, 0.08, M.dark, 0, 0.95, 0.6), [0, 1, 2, 3].map(i => cyl(0.07, 0.07, 0.08, M.black, -0.55 + i * 0.36, 1.14, 0.58, 16, 'z'))), on: l => { e.emissiveIntensity = l * 1.8; } }; },
  amasadora: () => { const a = group(cyl(0.08, 0.05, 0.5, M.steel, 0, -0.5, 0)); a.position.set(-0.25, 0.95, 0.15); return { g: group(box(1.3, 0.16, 0.9, M.red), box(0.4, 1, 0.6, M.red, 0.4, 0.1), box(1.1, 0.38, 0.5, M.red, -0.02, 0.95, 0.05, 0.15), lathe([[0, 0], [0.36, 0.02], [0.46, 0.3], [0.47, 0.44]], M.steel, -0.25, 0.18, 0.15), a), on: (l, t, dt) => { a.rotation.y += l * dt * 9; a.position.x = -0.25 + l * Math.sin(t * 9) * 0.1; } }; },
  cafetera: () => { const e = glow('#ff3b30', 0); return { g: group(box(1.3, 0.14, 1, M.dark), box(1.3, 0.75, 0.45, M.red, 0, 0.14, -0.25), box(1.3, 0.35, 1, M.red, 0, 0.88, 0, 0.1), cyl(0.12, 0.12, 0.14, M.steel, -0.3, 0.74, 0.2), cyl(0.12, 0.12, 0.14, M.steel, 0.3, 0.74, 0.2), cyl(0.13, 0.09, 0.2, M.white, -0.3, 0.16, 0.2), cyl(0.13, 0.09, 0.2, M.white, 0.3, 0.16, 0.2), sphere(0.05, e, 0.5, 1.1, 0.5)), on: l => { e.emissiveIntensity = l * 5; } }; },
  lavadora: () => { const d = group(cyl(0.38, 0.38, 0.04, mat('#30404f', 0.2, 0.3), 0, 0, 0, 32, 'z'), [0, 1, 2].map(i => { const b = box(0.09, 0.09, 0.05, mat(['#e2574c', '#f0b92e', '#3b8fe0'][i]), 0.2 * Math.cos(i * 2.1), 0.2 * Math.sin(i * 2.1) - 0.04, 0.02); return b; })); d.position.set(0, 0.66, 0.62); return { g: group(box(1.5, 1.5, 1.2, M.white, 0, 0, 0, 0.07), torus(0.42, 0.06, M.steel, 0, 0.66, 0.62, false), d, box(1.35, 0.2, 0.03, M.grey, 0, 1.22, 0.6, 0.02), cyl(0.09, 0.09, 0.06, M.white, 0.5, 1.32, 0.63, 16, 'z')), on: (l, t, dt, g) => { d.rotation.z += l * dt * 6; g.position.x = l * Math.sin(t * 40) * 0.008; } }; },
  nevera: () => { const e = glow('#7fe3ff', 0); return { g: group(box(1.15, 1.9, 1, M.panel, 0, 0, 0, 0.08), box(1.1, 0.02, 0.03, M.dark, 0, 0.72, 0.5, 0), box(0.05, 0.4, 0.07, M.steel, 0.42, 1.05, 0.53), box(0.05, 0.3, 0.07, M.steel, 0.42, 0.3, 0.53), box(0.22, 0.1, 0.02, e, -0.3, 1.55, 0.5, 0)), on: l => { e.emissiveIntensity = l * 2; } }; },
  caldera: () => { const e = glow('#ff8a2a', 0); return { g: group(box(1.2, 1.4, 0.8, M.white, 0, 0.15, 0, 0.1), box(0.5, 0.18, 0.02, e, 0, 1.1, 0.41, 0), [-0.35, 0, 0.35].map(x => cyl(0.05, 0.05, 0.2, M.copper, x, 0, 0.1))), on: l => { e.emissiveIntensity = l * 2; } }; },
  casas: () => { const e = glow('#ffc873', 0), g = group(); for (let i = 0; i < 3; i++) { const h = 0.6 + (i % 2) * 0.2; g.add(box(0.55, h, 0.6, [M.cream, M.teal, M.red][i], -0.65 + i * 0.65, 0, 0, 0.02)); const r = cyl(0, 0.48, 0.35, M.woodDark, -0.65 + i * 0.65, h, 0, 4); r.rotation.y = Math.PI / 4; g.add(r, box(0.16, 0.16, 0.02, e, -0.77 + i * 0.65, 0.25, 0.3, 0), box(0.16, 0.16, 0.02, e, -0.53 + i * 0.65, 0.25, 0.3, 0)); } return { g, on: l => { e.emissiveIntensity = l * 3; } }; },
  bomba: () => { const f = group([0, 1, 2, 3].map(i => { const b = box(0.12, 0.05, 0.42, M.steel, 0, 0, 0, 0.01); b.rotation.y = i * Math.PI / 4; return b; })); f.position.set(0, 0.92, 0); return { g: group(box(1.1, 0.12, 0.9, M.dark), cyl(0.42, 0.42, 0.78, M.blue, 0, 0.1), f, cyl(0.12, 0.12, 0.8, M.steel, 0.55, 0.4, 0, 16, 'x')), on: (l, t, dt) => { f.rotation.y += l * dt * 14; } }; },
};

export const BUILD = {
  pila(p) {
    const body = cyl(0.33, 0.33, 1.55, M.black, 0.05, 0.42, 0, 32, 'x'), band = cyl(0.335, 0.335, 0.5, M.copper, 0.55, 0.42, 0, 32, 'x');
    const g = group(box(2.1, 0.14, 0.78, M.dark), box(0.08, 0.5, 0.6, M.dark, -0.98, 0.1), box(0.08, 0.5, 0.6, M.dark, 0.98, 0.1), group(body, band, cyl(0.12, 0.12, 0.12, M.steel, 0.87, 0.42, 0, 20, 'x')));
    const cell = g.children[3]; const s = label('+', { size: 0.42, w: 0.5, color: '#fff' }), n = label('−', { size: 0.42, w: 0.5, color: '#fff' }); s.position.set(0.55, 0.77, 0); n.position.set(-0.5, 0.77, 0); cell.add(s, n); if (p.hide) s.visible = n.visible = true;
    g.tick = p => { cell.rotation.y = lerp(cell.rotation.y, p.v < 0 ? Math.PI : 0, 0.15); }; g.labelY = 0; return g;
  },
  bateria(p) {
    const g = group(box(1.9, 0.95, 1.2, mat('#2b3442', 0.5), 0, 0, 0.05, 0.08), box(1.92, 0.22, 1.22, M.red, 0, 0.78, 0.05, 0.06), cyl(0.13, 0.13, 0.14, M.steel, 0.6, 0.98, -0.3), cyl(0.13, 0.13, 0.14, M.steel, -0.6, 0.98, -0.3), torus(0.17, 0.035, M.red, 0.6, 1.0, -0.3), torus(0.17, 0.035, M.black, -0.6, 1.0, -0.3), tube([[0.6, 1.1, -0.3], [0.6, 1, -0.7], [0.6, 0.2, -0.93]], 0.05, M.red, 12), tube([[-0.6, 1.1, -0.3], [-0.6, 1, -0.7], [-0.6, 0.2, -0.93]], 0.05, M.black, 12));
    const l = label('', { size: 0.42, w: 1.8, weight: 700, color: '#fff' }); l.position.set(0, 1.01, 0.2); g.add(l); g.tick = p => l.set(`${fmt(p.v, 0)} V`); return g;
  },
  regulable: p => psuBox('#33506b', p => `${fmt(p.v, 0)} V ⎓`),
  alterna(p) {
    const g = psuBox('#4a3f66', p => p.on === false ? 'APAGADA' : `${fmt(p.vp, 0)} V pico ~`); const f = g.children[0]; return g;
  },
  central() {
    const f = group([0, 1, 2].map(i => { const b = box(0.1, 0.62, 0.04, M.white, 0, 0, 0, 0.02); const h = group(b); h.rotation.z = i * Math.PI * 2 / 3; return h; })); f.position.set(0.55, 1.75, 0.18);
    const g = group(box(1.5, 0.9, 1.1, M.cream, -0.35, 0, 0, 0.04), box(1.6, 0.1, 1.2, M.woodDark, -0.35, 0.9, 0, 0.02), cyl(0.2, 0.28, 1.1, M.grey, -0.7, 0.9, -0.2), cyl(0.05, 0.08, 1.75, M.white, 0.55, 0, 0.1), f, sphere(0.08, M.red, 0.55, 1.75, 0.2)); g.tick = (p, t, dt) => { f.rotation.z += dt * 2; }; return g;
  },
  dinamo(p) {
    const rot = group(box(0.34, 0.3, 0.95, M.red, 0, -0.15, -0.24, 0.03), box(0.34, 0.3, 0.95, M.steel, 0, -0.15, 0.24, 0.03)); rot.children[0].scale.z = rot.children[1].scale.z = 0.5; rot.position.set(0, 0.62, 0);
    const crank = group(cyl(0.05, 0.05, 0.5, M.steel, 1.05, 0, 0, 12, 'x'), box(0.07, 0.6, 0.12, M.steel, 1.3, -0.05), cyl(0.08, 0.08, 0.35, M.wood, 1.5, 0.5, 0, 16, 'x')); crank.position.y = 0.62;
    const coil = s => group([0, 1, 2, 3, 4].map(i => torus(0.36, 0.05, M.copper, s * (0.5 + i * 0.085), 0.62, 0, false))).children.map(o => { o.rotation.set(0, Math.PI / 2, 0); return o; });
    const g = group(box(2.5, 0.16, 1.9, M.wood), box(0.12, 0.8, 1, M.dark, -1.05, 0.14), box(0.12, 0.8, 1, M.dark, 1.05, 0.14), coil(1), coil(-1), rot, crank);
    g.tick = (p, t, dt) => { const w = Math.min(p.f, 80) * 0.26; rot.rotation.x += w * dt; crank.rotation.x += w * dt; }; return g;
  },
  red(p) {
    const lv = lever(p.sw ? M.red : M.dark, 0.5); lv.position.y = 0.72; const led = glow('#ff3b30', 0);
    const g = group(box(2, 0.6, 1.7, M.white, 0, 0, 0, 0.1), box(1.5, 0.1, 0.9, M.cream, 0, 0.58, -0.05), lv, sphere(0.07, led, 0.75, 0.62, -0.6));
    const bolt = label('⚡ 230 V', { size: 0.3, w: 1.4, color: '#c93a33', weight: 700 }); bolt.position.set(-0.25, 0.62, -0.62); g.add(bolt);
    lv.visible = !!p.sw; g.tick = (p, t) => { lv.set(p.on !== false); led.emissiveIntensity = p.on === false ? 0 : 3 + Math.sin(t * 6); }; return g;
  },
  bombilla(p) {
    const b = p.look === 'farol' ? group(bulbTop(1.1)) : bulbTop(1.15), top = p.look === 'farol' ? b.children[0] : b; b.position.y = 0.16;
    const g = group(cyl(0.62, 0.66, 0.16, p.look === 'farol' ? M.green : M.dark), b); if (p.look === 'farol') g.add([0, 1, 2, 3].map(i => cyl(0.025, 0.025, 1.4, M.green, 0.5 * Math.cos(i * Math.PI / 2 + 0.78), 0.1, 0.5 * Math.sin(i * Math.PI / 2 + 0.78), 8)), torus(0.5, 0.03, M.green, 0, 1.5), torus(0.5, 0.03, M.green, 0, 0.8), torus(0.2, 0.025, M.green, 0, 1.68, 0, false));
    g.lamp = { y: 1, color: '#ffae5a', k: 9 }; g.tick = p => top.lum(Math.pow(p.lum || 0, 0.6), p.st.blown && !p.secret); return g;
  },
  led() {
    const m = new THREE.MeshPhysicalMaterial({ color: '#d02a2a', emissive: '#ff2a1a', emissiveIntensity: 0, roughness: 0.15, transparent: true, opacity: 0.85 });
    const g = group(base(1.2, 0.9), cyl(0.3, 0.3, 0.4, m, 0, 0.32), sphere(0.3, m, 0, 0.72, 0), cyl(0.36, 0.36, 0.07, m, 0, 0.28), tube([[-0.12, 0.3, 0], [-0.4, 0.2, 0], [-0.7, 0.12, 0]], 0.03, M.steel, 8), tube([[0.12, 0.3, 0], [0.4, 0.2, 0], [0.7, 0.12, 0]], 0.03, M.steel, 8));
    g.lamp = { y: 0.8, color: '#ff4030', k: 5 }; g.tick = p => { m.emissiveIntensity = p.st.blown ? 0 : (p.lum || 0) * 5; m.color.set(p.st.blown ? '#1c1614' : '#d02a2a'); }; return g;
  },
  resistencia(p) {
    const body = lathe([[0, -0.6], [0.2, -0.58], [0.25, -0.45], [0.2, -0.3], [0.2, 0.3], [0.25, 0.45], [0.2, 0.58], [0, 0.6]], mat('#d8bf92', 0.6)); body.rotation.z = Math.PI / 2; body.position.y = 0.34;
    const bands = [0, 1, 2, 3].map(i => { const m = mat('#000'); return cyl(0.212, 0.212, 0.08, m, [-0.42, -0.16, 0.04, 0.42][i], 0.34, 0, 24, 'x'); }); bands[0].scale.set(1.2, 1, 1.2);
    const heat = body.material; heat.emissive = new THREE.Color('#ff3a10'); heat.emissiveIntensity = 0;
    const g = group(body, bands, cyl(0.035, 0.035, 2, M.steel, 0, 0.34, 0, 10, 'x'), box(0.12, 0.34, 0.3, M.dark, -0.95, 0), box(0.12, 0.34, 0.3, M.dark, 0.95, 0)); let last;
    g.tick = p => { heat.emissiveIntensity = clamp((p.w1 || 0) / 40); if (p.r === last) return; last = p.r; const C = ['#111', '#6b3a1c', '#c0302a', '#e2712a', '#f0c22e', '#2e8a57', '#2f6fbf', '#7e58c2', '#8a8f96', '#f4f1ea']; const e = Math.floor(Math.log10(p.r) + 1e-9), d = Math.round(p.r / Math.pow(10, e - 1)); const cs = p.hide ? ['#a89468', '#a89468', '#a89468', '#a89468'] : [C[Math.floor(d / 10)], C[d % 10], e < 1 ? '#d9a441' : C[e - 1], '#d9a441']; bands.forEach((b, i) => b.material.color.set(cs[i])); }; return g;
  },
  aparato(p) { const a = (APPL[p.look] || APPL.horno)(), g = group(a.g); a.g.position.z = 0.1; a.g.scale.setScalar(0.95); let l = 0; g.tick = (p, t, dt) => { l = lerp(l, p.run ? 1 : 0, 0.08); a.on(l, t, dt, a.g); }; return g; },
  lampara(p) {
    if (p.look === 'cartel') return neon();
    const b = bulbTop(1.05); b.position.y = 0.3; const g = group(box(1.5, 0.12, 1.5, M.cream, 0, 0, 0, 0.06), cyl(0.42, 0.5, 0.22, M.steel, 0, 0.1), b); g.lamp = { y: 1.1, color: '#ffbe78', k: 10 }; g.tick = p => b.lum(p.lum || 0, p.st.blown); return g;
  },
  bobinado(p) {
    if (p.look === 'gpu') { const fans = [-0.5, 0.5].map(x => { const f = group([0, 1, 2, 3, 4, 5, 6].map(i => { const b = box(0.09, 0.03, 0.32, M.grey, 0, 0, 0.16, 0.01); const h = group(b); h.rotation.y = i * Math.PI * 2 / 7; return h; })); f.position.set(x, 0.46, 0); return f; }), e = glow('#35e0a1', 0); const g = group(box(2, 0.38, 1.05, M.black, 0, 0, 0, 0.08), fans, [-0.5, 0.5].map(x => torus(0.4, 0.025, e, x, 0.42, 0)), box(1.9, 0.03, 0.04, e, 0, 0.36, 0.5, 0)); let w = 0; g.tick = (p, t, dt) => { w = lerp(w, p.run ? 1 : p.u > 2 ? 0.25 : 0, 0.05); for (const f of fans) f.rotation.y += w * dt * 16; e.emissiveIntensity = w * 2.5; }; return g; }
    if (p.look === 'robot') { const e = glow('#7fe8ff', 0), tin = mat('#b9c6cf', 0.38, 0.55), a = [-1, 1].map(s => { const o = group(cyl(0.13, 0.13, 0.08, M.orange, 0, 0, 0, 20, 'x')); o.position.set(s * 0.46, 1.02, 0); return o; }), h = group(box(0.84, 0.62, 0.62, tin, 0, 0.72, 0, 0.1), box(0.62, 0.3, 0.03, M.black, 0, 0.93, 0.31, 0.04), sphere(0.075, e, -0.16, 1.08, 0.33), sphere(0.075, e, 0.16, 1.08, 0.33), box(0.3, 0.035, 0.03, e, 0, 0.82, 0.33, 0.01), cyl(0.02, 0.02, 0.24, M.steel, 0, 1.34, 0, 10), sphere(0.07, M.red, 0, 1.6, 0), a); const g = group(cyl(0.5, 0.55, 0.12, M.dark), box(0.62, 0.5, 0.46, tin, 0, 0.12, 0, 0.07), [-0.14, 0, 0.14].map((x, i) => cyl(0.045, 0.045, 0.03, [M.red, M.yellow, M.green][i], x, 0.38, 0.23, 14, 'z')), h); g.tick = (p, t) => { const k = p.run ? 1 : 0; e.emissiveIntensity = k * (t % 3.2 < 0.12 ? 0.3 : 3.2); a[0].rotation.x = k * Math.sin(t * 5) * 0.5; a[1].rotation.x = -a[0].rotation.x; h.rotation.y = k * Math.sin(t * 1.3) * 0.22; }; return g; }
    if (p.look === 'camara') { const e = glow('#ff2a2a', 0); const g = group(cyl(0.5, 0.55, 0.12, M.dark), cyl(0.05, 0.05, 0.6, M.steel, 0, 0.1), box(0.6, 0.42, 0.9, M.white, 0, 0.62, 0), cyl(0.17, 0.17, 0.12, M.black, 0, 0.84, 0.5, 24, 'z'), sphere(0.04, e, 0.2, 1, 0.46)); g.tick = (p, t) => { e.emissiveIntensity = p.run && t % 1 < 0.6 ? 5 : 0; }; return g; }
    const e = mat('#e8e2d4', 0.5); e.emissive = new THREE.Color('#ff5a1a'); e.emissiveIntensity = 0; const g = group(box(1.7, 0.42, 0.7, e, 0, 0.1, 0, 0.05), cyl(0.04, 0.04, 1.9, M.steel, 0, 0.3, 0, 10, 'x')); g.tick = p => { e.emissiveIntensity = clamp((p.w1 || 0) / 30) * 0.5; }; return g;
  },
  motor(p) {
    const st = canvasTex(64, 256, x => { x.fillStyle = '#f4ead6'; x.fillRect(0, 0, 64, 256); for (let i = -2; i < 8; i++) { x.fillStyle = i % 2 ? '#c7362c' : '#2f6fbf'; x.beginPath(); x.moveTo(0, i * 48); x.lineTo(64, i * 48 + 40); x.lineTo(64, i * 48 + 64); x.lineTo(0, i * 48 + 24); x.fill(); } }); const rot = p.name === 'Poste' ? group(cyl(0.34, 0.34, 1.5, new THREE.MeshStandardMaterial({ map: st, roughness: 0.4 }), 0, 0.3), sphere(0.34, M.white, 0, 1.86, 0)) : group(cyl(0.12, 0.12, 0.5, M.steel, 0, 0.75), [0, 1, 2].map(i => { const h = group(box(0.16, 0.06, 0.6, M.yellow, 0, 1.15, 0.36, 0.02)); h.rotation.y = i * Math.PI * 2 / 3; return h; }));
    const g = group(box(1.7, 0.22, 1.5, M.dark, 0, 0, 0, 0.06), p.name === 'Poste' ? cyl(0.44, 0.48, 0.14, M.steel, 0, 0.2) : cyl(0.55, 0.55, 0.6, M.alu, 0, 0.2), rot); g.tick = (p, t, dt) => { rot.rotation.y -= (p.spin || 0) * dt * 7; }; return g;
  },
  fusible(p) { const w = tube([[-0.6, 0.34, 0], [0, 0.4, 0], [0.6, 0.34, 0]], 0.018, M.steel, 10), burn = sphere(0.1, mat('#1b1512', 0.9), 0, 0.36, 0, 10), g = group(box(1.8, 0.12, 0.7, M.dark, 0, 0, 0, 0.04), cyl(0.2, 0.2, 1.2, glass('#dfeaf2', 0.25), 0, 0.34, 0, 24, 'x'), cyl(0.22, 0.22, 0.24, M.steel, -0.66, 0.34, 0, 24, 'x'), cyl(0.22, 0.22, 0.24, M.steel, 0.66, 0.34, 0, 24, 'x'), w, burn); g.tick = p => { w.visible = !p.st.blown; burn.visible = !!p.st.blown; }; return g; },
  interruptor(p) {
    const k = group(box(0.62, 0.16, 0.5, M.white, 0, -0.08, 0, 0.05)); k.position.y = 0.3; const led = glow('#58e08a', 0);
    const g = group(base(1.5, 0.95, M.cream, 0.2), box(0.76, 0.06, 0.62, M.grey, 0, 0.18), k, sphere(0.045, led, 0.52, 0.22, 0.3));
    g.tick = p => { k.rotation.z = lerp(k.rotation.z, p.on ? -0.28 : 0.28, 0.35); led.emissiveIntensity = p.on ? 3 : 0; }; return g;
  },
  conmutador(p) {
    const arm = group(box(1.15, 0.09, 0.13, M.brass, 0.55, 0, 0, 0.03)); arm.position.set(-0.55, 0.32, 0); const g = group(base(1.55, 1.4, M.cream, 0.2), cyl(0.14, 0.14, 0.16, M.dark, -0.55, 0.2), arm, sphere(0.12, M.red, 0, 0.42, 0), cyl(0.09, 0.09, 0.12, M.brass, 0.6, 0.18, -0.45), cyl(0.09, 0.09, 0.12, M.brass, 0.6, 0.18, 0.45)); const knob = g.children[3];
    g.tick = p => { arm.rotation.y = lerp(arm.rotation.y, p.on ? -0.38 : 0.38, 0.3); knob.position.set(-0.55 + 0.6 * Math.cos(arm.rotation.y), 0.44, -0.6 * Math.sin(arm.rotation.y)); }; return g;
  },
  objeto(p) {
    if (p.look === 'muelle') { const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 16; pts.push([-0.65 + 1.3 * i / 90, 0.34 + 0.2 * Math.sin(a), 0.2 * Math.cos(a)]); } return group(base(1.6, 0.6, M.dark, 0.08), tube(pts, 0.035, M.steel, 220)); }
    const rust = canvasTex(128, 128, x => { x.fillStyle = '#8b8f92'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) { x.fillStyle = `hsla(${15 + Math.random() * 20},60%,${20 + Math.random() * 20}%,.6)`; x.beginPath(); x.arc(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 9, 0, 7); x.fill(); } });
    return group(base(1.6, 0.7, M.dark, 0.08), box(1.3, 0.1, 0.55, new THREE.MeshStandardMaterial({ map: rust, roughness: 0.95 }), 0, 0.1, 0, 0.04));
  },
  muestra(p) {
    const items = { moneda: cyl(0.42, 0.42, 0.09, M.brass, 0, 0.3), llave: group(torus(0.22, 0.06, M.steel, -0.35, 0.34, 0), box(0.8, 0.08, 0.12, M.steel, 0.25, 0.3, 0, 0.02), box(0.08, 0.08, 0.2, M.steel, 0.5, 0.3, 0.12, 0), box(0.08, 0.08, 0.16, M.steel, 0.32, 0.3, 0.1, 0)), goma: box(1, 0.3, 0.45, M.rubber, 0, 0.28, 0, 0.08), palillo: cyl(0.05, 0.05, 1.5, M.wood, 0, 0.36, 0, 10, 'x'), tapon: group(cyl(0.34, 0.36, 0.26, M.blue, 0, 0.28)), lapiz: cyl(0.045, 0.045, 1.5, M.ferrite, 0, 0.36, 0, 12, 'x') };
    const g = group(base(2.3, 1, M.dark, 0.12), box(0.24, 0.32, 0.5, M.brass, -0.85, 0.08), box(0.24, 0.32, 0.5, M.brass, 0.85, 0.08), Object.values(items)); let cur, y = 0; g.tick = p => { if (cur !== p.mat) { cur = p.mat; y = 1; for (const k in items) items[k].visible = k === cur; } y = lerp(y, 0, 0.2); g.children.slice(3).forEach(o => { o.userData.y0 ??= o.position.y; o.position.y = o.userData.y0 + y * 0.8; }); }; return g;
  },
  regleta: () => group(box(1.9, 0.32, 0.6, M.white, 0, 0, 0, 0.06), box(1.5, 0.05, 0.14, M.brass, 0, 0.3, 0, 0.02)),
  pia(p) { return breaker(p, 1.25, M.dark, p => `${p.a} A`); },
  diferencial(p) { return breaker(p, 1.6, M.blue, p => `${p.ma} mA`, true); },
  cable(p) {
    const j = mat('#d8d2c4', 0.7); j.emissive = new THREE.Color('#ff4a10'); j.emissiveIntensity = 0; const t = cyl(0.3, 0.3, 3.2, j, 0, 0.36, 0, 24, 'x'), smoke = smokeFx(); smoke.position.y = 0.6;
    const g = group(box(0.3, 0.5, 0.8, M.grey, -1.72, 0), box(0.3, 0.5, 0.8, M.grey, 1.72, 0), t, smoke); let last;
    g.tick = (p, tm, dt) => { if (last !== p.mm) { last = p.mm; const s = 0.4 + Math.sqrt(p.mm) * 0.28; t.scale.set(s, 1, s); } const k = clamp(((p.st.temp ?? 25) - 45) / 60); j.emissiveIntensity = k * 1.3; j.color.set(p.st.burn ? '#1d1715' : '#d8d2c4'); smoke.run(p.st.burn ? 1 : k > 0.5 ? k * 0.6 : 0, tm); }; return g;
  },
  contador(p) {
    const s = screen(1.5, 0.75, 300, (x, W, H, p) => { x.fillStyle = '#b8c79a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1c2616'; x.textAlign = 'right'; x.font = '60px DSEG'; x.fillText(p.st.on ? fmt((p.w1 || 0) / 1000, 2).replace(',', '.') : '--', W - 60, 78); x.font = '600 30px "Barlow Condensed"'; x.fillText('kW', W - 12, 78); x.textAlign = 'left'; x.fillText(p.st.on ? 'POTENCIA' : 'CORTADO', 12, 128); x.textAlign = 'right'; x.fillText(`máx. ${fmt(p.kw, 2)}`, W - 12, 128); }, 1); s.position.set(0, 0.79, -0.25);
    const e = glow('#ff3b30', 0); const g = group(box(1.95, 0.75, 1.9, M.white, 0, 0, 0, 0.12), s, sphere(0.06, e, 0.6, 0.77, 0.55)); g.tick = (p, t) => { s.refresh(t, p); e.emissiveIntensity = (t * (0.3 + (p.w1 || 0) / 800)) % 1 < 0.2 ? 5 : 0; }; return g;
  },
  candado() { const arc = torus(0.2, 0.05, M.steel, 0, 0.42, 0, false, Math.PI); const g = group(box(0.62, 0.42, 0.3, M.red, 0, 0, 0, 0.06), arc, box(0.8, 0.03, 0.5, M.yellow, 0, 0, 0.5, 0.02)); const l = label('NO CONECTAR', { size: 0.13, w: 0.8, color: '#111', weight: 700 }); l.position.set(0, 0.05, 0.5); g.add(l); g.tick = p => { arc.position.y = lerp(arc.position.y, p.st.on ? 0.42 : 0.56, 0.2); arc.rotation.y = lerp(arc.rotation.y, p.st.on ? 0 : 0.7, 0.2); }; return g; },
  paco(p) {
    const stool = group(cyl(0.55, 0.55, 0.08, M.wood, 0, 0.36), [0, 1, 2].map(i => cyl(0.04, 0.05, 0.36, M.wood, 0.38 * Math.cos(i * 2.1), 0, 0.38 * Math.sin(i * 2.1), 8)));
    const skin = mat('#d9b48c', 0.6), arm = s => tube([[s * 0.24, 1.22, 0], [s * 0.5, 0.95, -0.12], [s * 0.7, 0.42, -0.46]], 0.075, skin, 16);
    const eyes = group(sphere(0.035, M.black, -0.09, 0, 0.23), sphere(0.035, M.black, 0.09, 0, 0.23)); eyes.position.y = 1.62; const xs = group([-1, 1].flatMap(s => [0.78, -0.78].map(r => { const b = box(0.13, 0.025, 0.02, M.black, s * 0.09, 0, 0.24, 0); b.rotation.z = r; return b; }))); xs.position.y = 1.62;
    const m = group(cyl(0.09, 0.08, 0.7, skin, -0.13, 0), cyl(0.09, 0.08, 0.7, skin, 0.13, 0), lathe([[0, 0], [0.24, 0.02], [0.22, 0.25], [0.32, 0.58], [0.2, 0.68], [0, 0.7]], skin, 0, 0.64), sphere(0.24, skin, 0, 1.6, 0), arm(-1), arm(1), eyes, xs, torus(0.1, 0.02, M.steel, 0, 1.33));
    const zap = glow('#7fd4ff', 0), z = group([0, 1, 2].map(i => torus(0.34 + i * 0.03, 0.012, zap, 0, 0.7 + i * 0.3))); m.add(z); const g = group(m, stool);
    g.tick = (p, t) => { const h = p.i > 0.03; stool.visible = !!p.stool; m.position.y = p.stool ? 0.44 : 0; xs.visible = h; eyes.visible = !h; m.position.x = h ? Math.sin(t * 70) * 0.03 : 0; zap.emissiveIntensity = h ? 2 + 3 * Math.random() : 0; z.visible = h; }; return g;
  },
  diodo(p) { const g = group(cyl(0.2, 0.2, 0.8, M.black, 0, 0.3, 0, 24, 'x'), cyl(0.205, 0.205, 0.1, M.steel, 0.24, 0.3, 0, 24, 'x'), cyl(0.035, 0.035, 1.6, M.steel, 0, 0.3, 0, 10, 'x')); const e = glow('#ffb347', 0); const l = label('▶', { size: 0.34, w: 0.6, color: '#fff' }); l.position.set(-0.1, 0.52, 0); g.add(l); g.tick = p => { l.material.color.setScalar(p.st.on ? 1.6 : 0.45); }; return g; },
  condensador(p) {
    const c = group(cyl(0.45, 0.45, 1.05, mat('#23407a', 0.4), 0, 0.05), cyl(0.44, 0.44, 0.04, M.alu, 0, 1.1), box(0.1, 0.98, 0.02, M.white, 0.42, 0.08, 0, 0)), fill = glow('#46c7ff', 0), f = cyl(0.1, 0.1, 1, fill, 0, 0, 0.42); c.add(f); c.children[2].rotation.y = Math.PI / 2;
    const g = group(c, box(1.1, 0.06, 0.5, M.dark, 0, 0, 0.55, 0.02)); g.tick = p => { const s = 0.6 + 0.4 * clamp((Math.log10(p.uf) - 1.7) / 2); c.scale.set(s, s, s); const k = clamp(Math.abs(p.st.v) / 16); f.scale.y = Math.max(0.01, k * 0.95); f.position.y = 0.08 + k * 0.475; fill.emissiveIntensity = k * 2.2; }; return g;
  },
  bobina() { const g = group(torus(0.42, 0.2, M.ferrite, 0, 0.22, 0)); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 1.8 + 0.3, t = torus(0.23, 0.045, M.copper, 0.42 * Math.cos(a), 0.22, 0.42 * Math.sin(a), false); t.rotation.y = -a; g.add(t); } return g; },
  pwm(p) {
    const e = glow('#ffcf4a', 0); const s = screen(1.2, 0.42, 240, (x, W, H, p) => { x.fillStyle = '#0d1a16'; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffcf4a'; x.lineWidth = 6; x.beginPath(); for (let i = 0; i < 3; i++) { const a = i * W / 3 + 6, w = (W / 3 - 4) * p.duty / 100; x.moveTo(a, H - 16); x.lineTo(a, 14); x.lineTo(a + w, 14); x.lineTo(a + w, H - 16); x.lineTo(a + W / 3 - 4, H - 16); } x.stroke(); }); s.position.set(0, 0.33, 0.42);
    const g = group(box(1.75, 0.3, 1.5, mat('#1d6b50', 0.5), 0, 0, 0, 0.06), box(0.7, 0.26, 0.5, M.black, 0, 0.3, -0.3), box(0.7, 0.5, 0.08, M.alu, 0, 0.3, -0.58, 0.02), s, sphere(0.07, e, 0.62, 0.35, -0.3)); g.tick = (p, t) => { e.emissiveIntensity = p.auto ? 4 : 0; s.refresh(t, p); }; return g;
  },
  puente(p) { const g = group(box(1.7, 0.5, 1.4, M.black, 0, 0, 0, 0.08)); const l = label('~  ▶|  ⎓', { size: 0.42, w: 1.6, color: '#fff' }); l.position.y = 0.52; g.add(l); return g; },
  trafo(p) { const core = mat('#59616d', 0.6, 0.4), up = p.k > 1; const coil = (x, n, r) => { const m = cyl(r, r, 0.9, M.copper, x, 0.25, 0); return group(m, [0, 1, 2, 3, 4, 5, 6].map(i => torus(r, 0.03, M.copper, x, 0.3 + i * 0.13))); }; return group(box(1.7, 0.24, 0.6, core, 0, 0, 0, 0.02), box(1.7, 0.24, 0.6, core, 0, 1.15, 0, 0.02), box(0.24, 1.2, 0.6, core, -0.6, 0.1, 0, 0.02), box(0.24, 1.2, 0.6, core, 0.6, 0.1, 0, 0.02), coil(-0.6, 1, up ? 0.26 : 0.38), coil(0.6, 1, up ? 0.38 : 0.26)); },
  linea(p) {
    const g = group(); for (const x of [-1.7, 0, 1.7]) g.add(cyl(0.05, 0.09, 1.5, M.woodDark, x, 0), box(0.08, 0.08, 1, M.woodDark, x, 1.35), cyl(0.05, 0.05, 0.1, M.white, x, 1.43, -0.4), cyl(0.05, 0.05, 0.1, M.white, x, 1.43, 0.4));
    const w = mat('#5a4030', 0.6); w.emissive = new THREE.Color('#ff4a10'); w.emissiveIntensity = 0; for (const z of [-0.4, 0.4]) g.add(tube([[-2.1, 0.12, z], [-1.7, 1.5, z], [-0.85, 1.2, z], [0, 1.5, z], [0.85, 1.2, z], [1.7, 1.5, z], [2.1, 0.12, z]], 0.03, w, 60)); for (const x of [-0.9, 0.9]) { const b = group(sphere(0.07, M.black, x, 1.28, 0.4, 10), sphere(0.045, M.black, x + 0.08, 1.35, 0.4, 8)); g.add(b); }
    g.tick = p => { w.emissiveIntensity = clamp((p.loss || 0) / 1300) * 1.6; }; return g;
  },
  pueblo() { const e = glow('#ffc070', 0), g = group(cyl(1.15, 1.2, 0.08, M.green, 0, 0, 0.1)); const H = [[-0.6, 0.1, 0.45], [0, -0.3, 0.6], [0.6, 0.15, 0.42], [-0.15, 0.6, 0.4], [0.5, 0.75, 0.36]]; for (const [x, z, h] of H) { g.add(box(0.42, h, 0.42, M.cream, x, 0.08, z, 0.02)); const r = cyl(0, 0.36, 0.28, M.orange, x, h + 0.08, z, 4); r.rotation.y = Math.PI / 4; g.add(r, box(0.1, 0.12, 0.02, e, x - 0.09, 0.2, z + 0.21, 0), box(0.1, 0.12, 0.02, e, x + 0.1, 0.2, z + 0.21, 0)); } g.add(box(0.22, 1.1, 0.22, M.white, 0.02, 0.08, -0.65, 0.02), box(0.08, 0.14, 0.02, e, 0.02, 0.85, -0.53, 0)); g.lamp = { y: 0.8, color: '#ffb668', k: 7 }; g.tick = p => { e.emissiveIntensity = (p.lum || 0) * 3.5; e.emissive.setHSL(0.09 + 0.03 * clamp(p.lum || 0), 1, 0.45 + 0.2 * clamp(p.lum || 0)); }; return g; },
  osciloscopio(p) {
    const s = screen(1.95, 1.2, 420, (x, W, H, p) => {
      x.fillStyle = '#07130f'; x.fillRect(0, 0, W, H); x.strokeStyle = '#17392e'; x.lineWidth = 1.5; x.beginPath(); for (let i = 1; i < 8; i++) { x.moveTo(i * W / 8, 0); x.lineTo(i * W / 8, H); } for (let i = 1; i < 6; i++) { x.moveTo(0, i * H / 6); x.lineTo(W, i * H / 6); } x.stroke(); x.strokeStyle = '#2f6b57'; x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke();
      const b = p.st.buf, n = p.len ?? 400, R = p.rng ?? 20; x.strokeStyle = '#6bffc4'; x.shadowColor = '#3bffb0'; x.shadowBlur = 10; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < b.length; i++) { const X = i / (n - 1) * W, Y = H / 2 - b[i] / R * H / 2; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); x.shadowBlur = 0; x.fillStyle = '#8fd8bd'; x.font = '600 22px "Barlow Condensed"'; x.fillText(`+${R} V`, 8, 24); x.fillText(`−${R} V`, 8, H - 8); x.textAlign = 'right'; x.fillText(`pantalla: ${p.ms || 40} ms`, W - 8, H - 8); x.textAlign = 'left';
    }, 1); s.position.set(-0.35, 0.92, 0);
    const g = group(box(3, 0.88, 1.75, M.cream, 0, 0, 0, 0.1), box(2.1, 0.06, 1.35, M.dark, -0.35, 0.85, 0, 0.03), s, [[1.05, -0.5], [1.05, 0], [1.05, 0.5]].map(([x, z]) => cyl(0.15, 0.17, 0.14, M.dark, x, 0.88, z))); g.tick = (p, t) => s.refresh(t, p); return g;
  },
  atx(p) { const g = atxBox(p); return g; },
  fuentepc(p) { return atxBox(p, true); },
  piezapc(p) {
    if (p.look === 'gpu') { const g = BUILD.bobinado({ look: 'gpu' }); return g; }
    if (p.look === 'cpu') return group(box(1.6, 0.1, 1.6, M.pcb, 0, 0, 0, 0.02), cyl(0.68, 0.68, 0.36, M.alu, 0, 0.1, 0, 40), cyl(0.58, 0.58, 0.08, M.black, 0, 0.46), [0, 1, 2, 3, 4, 5, 6].map(i => { const h = group(box(0.12, 0.03, 0.42, M.grey, 0, 0.53, 0.28, 0.01)); h.rotation.y = i * 0.9; return h; }));
    if (p.look === 'ssd') return group(box(1.3, 0.14, 0.9, M.black, 0, 0, 0, 0.04), box(0.9, 0.02, 0.5, M.teal, 0, 0.14, 0, 0));
    return group(box(2.1, 0.08, 1.9, M.pcb, 0, 0, 0, 0.02), box(0.5, 0.12, 0.5, M.steel, 0.2, 0.08, -0.35, 0.02), [0, 1, 2, 3].map(i => box(0.06, 0.2, 0.9, i % 2 ? M.dark : M.grey, 0.65 + i * 0.1, 0.08, -0.3, 0.01)), box(1.2, 0.12, 0.09, M.dark, -0.3, 0.08, 0.4), box(1.2, 0.12, 0.09, M.dark, -0.3, 0.08, 0.7), box(0.4, 0.26, 0.4, M.alu, -0.65, 0.08, -0.4));
  },
  caja(p) {
    const lid = box(1.6, 0.08, 1.3, M.grey, 0, 0.36, 0, 0.04), water = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshPhysicalMaterial({ color: '#2a5f86', roughness: 0.05, transparent: true, opacity: 0.55 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.02;
    const j = box(0.9, 0.12, 0.16, M.brass, 0, 0.18, 0, 0.02), rust = mat('#4f8f6a', 0.9); const g = group(box(1.6, 0.36, 1.3, M.dark, 0, 0, 0, 0.06), lid, j, water); g.tick = (p, t) => { lid.position.x = lerp(lid.position.x, p.st.open ? 0.75 : 0, 0.15); lid.rotation.z = lerp(lid.rotation.z, p.st.open ? -0.35 : 0, 0.15); lid.position.y = lerp(lid.position.y, p.st.open ? 0.5 : 0.4, 0.15); water.visible = !!p.st.seen && !p.st.fixed; lid.material = p.st.fixed ? M.green : M.grey; }; return g;
  },
  placa: () => { const g = group(box(2.5, 0.06, 1.6, M.alu, 0, 0.3, 0, 0.02)); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) g.add(box(0.37, 0.02, 0.35, mat('#16306b', 0.2, 0.4), -0.98 + i * 0.39, 0.36, -0.55 + k * 0.37, 0)); g.rotation.x = 0.15; return g; },
};
BUILD.conmutadorb = p => { const g = BUILD.conmutador(p), m = group(g); g.scale.x = -1; m.tick = g.tick; return m; };

function breaker(p, w, lm, txt, test) {
  const lv = lever(lm, w * 0.42); lv.position.y = 1.0; const e = glow('#ff3b30', 0), okm = glow('#3fd17a', 0);
  const g = group(box(w, 0.7, 1.9, M.white, 0, 0, 0, 0.07), box(w, 0.28, 0.95, M.white, 0, 0.66, 0, 0.06), lv, box(w * 0.4, 0.03, 0.09, okm, 0, 0.94, 0.4, 0), sphere(0.05, e, w * 0.36, 0.72, 0.62));
  if (test) { g.add(cyl(0.1, 0.1, 0.08, M.yellow, w * 0.33, 0.92, 0)); const t = label('T', { size: 0.17, w: 0.3, color: '#333' }); t.position.set(w * 0.33, 0.95, 0.22); g.add(t); }
  const l = label('', { size: 0.25, w: w * 0.95, color: '#1c2129', weight: 700 }); l.position.set(0, 0.72, 0.7); g.add(l);
  g.tick = (p, t) => { lv.set(p.st.on, p.st.on ? 0.3 : 0.6); okm.emissiveIntensity = p.st.on ? 1.6 : 0; e.emissiveIntensity = p.st.trip && t % 0.7 < 0.4 ? 6 : 0; l.set(txt(p)); }; return g;
}
function psuBox(col, txt) {
  const s = screen(1.5, 0.5, 300, (x, W, H, p) => { x.fillStyle = '#1a0d08'; x.fillRect(0, 0, W, H); x.fillStyle = '#ff8a3a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 48px "Barlow Condensed"'; x.fillText(txt(p), W / 2, H / 2 + 3, W - 20); }, 1.1); s.position.set(0, 0.82, -0.2);
  const g = group(box(2.3, 0.8, 1.6, mat(col, 0.5), 0, 0, 0, 0.09), s, cyl(0.17, 0.2, 0.14, M.black, -0.6, 0.8, 0.42), cyl(0.17, 0.2, 0.14, M.black, 0.6, 0.8, 0.42)); g.tick = (p, t) => s.refresh(t, p); return g;
}
function atxBox(p, small) {
  const f = group([0, 1, 2, 3, 4, 5, 6].map(i => { const h = group(box(0.2, 0.03, 0.7, M.grey, 0, 0, 0.42, 0.01)); h.rotation.y = i * Math.PI * 2 / 7; return h; })); f.position.y = 1.0; const e = glow('#3fd17a', 0);
  const g = group(box(3.2, 1.0, 2.3, mat('#2a2f39', 0.45, 0.4), 0, 0, -0.1, 0.05), cyl(0.95, 0.95, 0.04, M.black, 0, 0.98, -0.1, 48), f, [0.3, 0.55, 0.8, 0.97].map(r => torus(r, 0.018, M.steel, 0, 1.06, -0.1)), box(small ? 3.3 : 4.7, 0.2, 0.55, M.dark, 0, 0, 1.25, 0.03), sphere(0.06, e, 1.35, 1.02, 0.8)); f.position.z = -0.1; let w = 0;
  g.tick = (p, t, dt) => { w = lerp(w, p.st.run || small ? 1 : 0, 0.03); f.rotation.y += w * dt * 11; e.emissiveIntensity = p.st.run ? 4 : p.on !== false ? (t % 2 < 0.2 ? 2 : 0) : 0; }; return g;
}
function neon() {
  const e = glow('#ffd27a', 0), e2 = glow('#58d7ff', 0); const tex = canvasTex(1024, 512, () => { }); const draw = x => { x.clearRect(0, 0, 1024, 512); x.textAlign = 'center'; x.lineJoin = 'round'; for (const [s, y, c, f] of [['BIENVENIDOS A', 160, '#58d7ff', 120], ['WATTVILLE', 400, '#ffd27a', 230]]) { x.font = `700 ${f}px "Barlow Condensed"`; x.strokeStyle = c; x.lineWidth = 9; x.strokeText(s, 512, y); } }; tex.redraw(draw);
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }), s = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), m); s.position.set(0, 1.45, 0.17); s.rotation.x = -0.3;
  const b = box(3.7, 1.95, 0.14, mat('#1c2531', 0.5, 0.5), 0, 0, 0, 0.08); b.position.set(0, 1.42, 0.08); b.rotation.x = -0.3;
  const g = group(box(0.16, 0.9, 0.16, M.steel, -1.2, 0, 0), box(0.16, 0.9, 0.16, M.steel, 1.2, 0, 0), box(3, 0.1, 0.8, M.dark), b, s); g.lamp = { y: 1.5, color: '#ffd08a', k: 14 }; let l = 0;
  g.tick = (p, t) => { l = p.lum > 0.5 ? Math.min(1, l + 0.02) : 0; const f = l < 1 && l > 0 ? (Math.random() > 0.5 ? 1 : 0.15) : l; m.color.setScalar(0.12 + f * 1.6); }; return g;
}
export function smokeFx(n = 14) {
  const tex = canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(200,200,205,.55)'); g.addColorStop(1, 'rgba(200,200,205,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const g = new THREE.Group(); for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); g.add(s); }
  g.run = (k, t) => { g.visible = k > 0.01; g.children.forEach((s, i) => { const a = (t * 0.45 + i / n) % 1; s.position.set(Math.sin(i * 7 + t) * 0.25 + ((i * 37) % 10 - 5) * 0.2, a * 2.4, Math.cos(i * 3 + t) * 0.2); s.scale.setScalar(0.4 + a * 1.3); s.material.opacity = k * (1 - a) * Math.min(1, a * 6) * 0.7; }); }; return g;
}

/** Texto corto que se imprime junto a cada componente. */
export const tag = p => corto(rotulo(p));
/** 5,00 kW → 5 kW · 1,50 → 1,5: en una etiqueta, los ceros de más solo estorban. */
const corto = s => s && s.replace(/,(\d*?)0+(?!\d)/g, (_, d) => d ? ',' + d : '');
function rotulo(p) {
  switch (p.type) {
    case 'pila': return p.hide ? p.name : `${fmt(Math.abs(p.v), 1)} V`;
    case 'bateria': return p.name !== 'Batería' ? p.name : p.ah ? `${p.ah} Ah` : 'Batería';
    case 'bombilla': return p.name !== 'Bombilla' && p.name !== 'Farol' ? p.name : `${fmt(p.v, p.v % 1 ? 1 : 0)} V · ${fmt(p.w, p.w % 1 ? 1 : 0)} W`;
    case 'resistencia': return p.hide ? '¿? Ω' : eng(p.r, 'Ω');
    case 'aparato': return `${p.name}${p.hide ? ' · ¿? W' : ' · ' + eng(p.w, 'W')}`;
    case 'lampara': return p.look === 'cartel' ? '' : `${p.name} · ${p.w} W`;
    case 'muestra': return MATS[p.mat].name;
    case 'cable': return `${fmt(p.mm, 1)} mm² · ${fmt(p.st.temp ?? 25, 0)} °C`;
    case 'condensador': return `${fmt(p.uf, 0)} µF`;
    case 'trafo': return p.k > 1 ? `Elevador × ${p.k}` : `Reductor ÷ ${Math.round(1 / p.k)}`;
    case 'dinamo': return `${p.f} vueltas/s`;
    case 'fuentepc': return `Fuente · ${p.wmax} W`;
    case 'piezapc': return `${p.name} · ${p.w} W`;
    case 'linea': return `5 km · ${p.r} Ω`;
    case 'red': return p.name === 'Red de 230 V' ? '' : p.name;
    case 'fusible': return `${p.name} · ${p.a} A`;
    case 'candado': return 'Candado';
    case 'paco': return 'Paco';
    default: return p.name;
  }
}
