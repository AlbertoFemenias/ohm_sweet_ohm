// Plano de Wattville. Solo datos: lo usan el mundo 3D, el mapa, el minimapa y las pruebas.
// x crece hacia el este y z hacia el sur. La calle Mayor es z = 0.
export const BOUND = { x0: -62, x1: 62, z0: -20, z1: 58 };
/** Calles: [x1, z1, x2, z2, medio ancho, nombre] */
export const ROADS = [[-62, 0, 62, 0, 3.4, 'Calle Mayor'], [-35, 0, -35, 38, 2.6, 'Calle del Molino'], [35, 0, 35, 38, 2.6, 'Calle de la Estación'], [-35, 38, 35, 38, 2.8, 'Calle del Roble']];
export const PLAZA = { x: 0, z: 19, r: 9.5 };

/** Edificios. face: 1 mira al sur, −1 al norte. z es la línea de fachada. */
export const BUILDINGS = [
  { id: 'amparo', name: 'Ferretería Amparo', short: 'Ferretería', kind: 'shop', x: -16, z: -6.4, w: 10, d: 8, h: 6.4, face: 1, wall: 'brick', color: '#b5563f', awn: '#c7362c', sign: 'FERRETERÍA AMPARO', sc: '#ffd27a', two: true },
  { id: 'julia', name: 'Panadería de Julia', short: 'Panadería', kind: 'shop', x: 17, z: -6.4, w: 9, d: 8, h: 4.4, face: 1, wall: 'wood', color: '#e8c78d', awn: '#d9882f', sign: 'PANADERÍA', sc: '#ffb46a' },
  { id: 'omar', name: 'Recreativos Omar', short: 'Recreativos', kind: 'shop', x: -24, z: 6.4, w: 10, d: 8, h: 4.8, face: -1, wall: 'plaster', color: '#3b4a78', awn: null, sign: 'RECREATIVOS', sc: '#6df0ff', neon: true },
  { id: 'farah', name: 'Clínica del pueblo', short: 'Clínica', kind: 'shop', x: 20, z: 6.4, w: 11, d: 8.5, h: 4.6, face: -1, wall: 'plaster', color: '#dfe9e6', awn: '#2f8f89', sign: 'CLÍNICA', sc: '#7ff0dc' },
  { id: 'hertha', name: 'Radio Wattville', short: 'Radio', kind: 'radio', x: 14, z: 43.8, w: 9, d: 8, h: 4.6, face: -1, wall: 'wood', color: '#8d7bc0', sign: 'RADIO WATTVILLE', sc: '#d9a8ff' },
  { id: 'walter', name: 'Casa de Walter', short: 'Walter', kind: 'house', x: -24, z: 44.5, w: 8, d: 7.5, h: 3.4, face: -1, wall: 'wood', color: '#7f9f7a', roof: '#4a4f5c', two: true, messy: true },
  { id: 'cine', name: 'Cine Lumen', short: 'Cine', kind: 'cinema', x: 4, z: -6.4, w: 12, d: 9, h: 7.2, face: 1, wall: 'plaster', color: '#8f3b4c', sign: 'CINE LUMEN', sc: '#ffd98a', job: true },
  { id: 'barberia', name: 'Barbería Kelvin', short: 'Barbería', kind: 'shop', x: -36.5, z: -6.4, w: 7.5, d: 7, h: 4.4, face: 1, wall: 'brick', color: '#7b8894', awn: '#33588f', sign: 'BARBERÍA', sc: '#cfe4ff', job: true, pole: true },
  { id: 'cafeteria', name: 'Cafetería Celsa', short: 'Cafetería', kind: 'diner', x: 33, z: -6.4, w: 13, d: 7, h: 3.8, face: 1, wall: 'metal', color: '#c9ced4', sign: 'CAFETERÍA CELSA', sc: '#ff8a9a', job: true },
  { id: 'gasolinera', name: 'Gasolinera Becky', short: 'Gasolinera', kind: 'gas', x: -52, z: -9.5, w: 8, d: 6, h: 3.6, face: 1, wall: 'plaster', color: '#e9e2d2', sign: 'BECKY', sc: '#ffb05a', job: true },
  { id: 'escuela', name: 'Escuela', short: 'Escuela', kind: 'school', x: -20, z: 32.6, w: 15, d: 8, h: 4.6, face: 1, wall: 'brick', color: '#a8503f', sign: 'ESCUELA', sc: '#fff1c9', job: true },
  { id: 'taller', name: 'Taller de Walter', short: 'Taller', kind: 'garage', x: 21, z: 32.6, w: 11, d: 8, h: 4.2, face: 1, wall: 'metal', color: '#8a9aa8', sign: 'TALLER', sc: '#a8ff9a', job: true },
  { name: 'Banco', kind: 'bank', x: -27, z: -6.4, w: 8, d: 8, h: 5.4, face: 1, wall: 'stone', color: '#cdc4b0', sign: 'BANCO', sc: '#fff1c9' },
  { name: 'Discos', kind: 'shop', x: -6.6, z: -6.4, w: 7, d: 7, h: 4.2, face: 1, wall: 'wood', color: '#5f8f9f', awn: '#efb62c', sign: 'DISCOS', sc: '#9fe8ff' },
  { name: 'Flores', kind: 'shop', x: 24.6, z: -6.4, w: 5, d: 6, h: 3.8, face: 1, wall: 'wood', color: '#d8a3ae', awn: '#5c9a56', sign: 'FLORES', sc: '#ffd0e0' },
  { name: 'Zapatería', kind: 'shop', x: -15.2, z: 6.4, w: 6, d: 7, h: 4.2, face: -1, wall: 'brick', color: '#9a6b4b', awn: '#3f6f5a', sign: 'ZAPATOS', sc: '#ffe0a8' },
  { name: 'Correos', kind: 'shop', x: 29.2, z: 6.4, w: 5.6, d: 7, h: 4.4, face: -1, wall: 'brick', color: '#c2a066', awn: '#efb62c', sign: 'CORREOS', sc: '#ffe88a' },
  { name: 'Casa', kind: 'house', x: -11.5, z: 44.5, w: 7.5, d: 7, h: 3.2, face: -1, wall: 'wood', color: '#d9c39a', roof: '#8a4335' },
  { name: 'Casa', kind: 'house', x: 1.2, z: 44.5, w: 7.5, d: 7, h: 3.2, face: -1, wall: 'wood', color: '#8fb0c4', roof: '#46566e', two: true },
  { name: 'Casa', kind: 'house', x: 27, z: 44.5, w: 8, d: 7, h: 3.2, face: -1, wall: 'wood', color: '#d99a7a', roof: '#4a4f5c' },
];
/** Otros sitios de interés, que no son un edificio con puerta. */
export const SPOTS = {
  cuadro: { name: 'Cuadro del centro', short: 'El cuadro', x: -10.6, z: 9.2 },
  farola: { name: 'Farola 4', short: 'La farola', x: 12.6, z: 5.1 },
  caseta: { name: 'Caseta de la compañía', short: 'La caseta', x: 48, z: 8.5 },
  cartel: { name: 'La plaza', short: 'La plaza', x: 0, z: 11.6 },
  deposito: { name: 'Depósito de agua', short: 'Depósito', x: -50, z: 21, job: true },
};
export const nameOf = id => (BUILDINGS.find(b => b.id === id) || SPOTS[id])?.name;
export const shortOf = id => (BUILDINGS.find(b => b.id === id) || SPOTS[id])?.short;

/** Punto de la calle más cercano a (x, z). */
function snap(x, z) { let best = null, bd = 1e9; ROADS.forEach(([a, b, c, d], i) => { const L = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / L)), px = a + (c - a) * t, pz = b + (d - b) * t, q = Math.hypot(px - x, pz - z); if (q < bd) { bd = q; best = { i, x: px, z: pz }; } }); return best; }
const NODES = [[-35, 0], [35, 0], [-35, 38], [35, 38]], LINKS = [[0, 1], [0, 2], [1, 3], [2, 3]];
/** Camino por las calles entre dos puntos: [[x, z], …]. */
export function routeTo(x, z, tx, tz) {
  if (Math.hypot(tx - x, tz - z) < 14) return [[x, z], [tx, tz]]; const A = snap(x, z), B = snap(tx, tz); if (A.i === B.i) return [[x, z], [A.x, A.z], [B.x, B.z], [tx, tz]];
  const on = i => NODES.map((n, k) => k).filter(k => { const [a, b, c, d] = ROADS[i], [px, pz] = NODES[k]; return px >= Math.min(a, c) && px <= Math.max(a, c) && pz >= Math.min(b, d) && pz <= Math.max(b, d); }); const D = NODES.map(() => 1e9), P = NODES.map(() => -1); for (const k of on(A.i)) D[k] = Math.hypot(NODES[k][0] - A.x, NODES[k][1] - A.z); const Q = new Set([0, 1, 2, 3]);
  while (Q.size) { let u = -1; for (const k of Q) if (u < 0 || D[k] < D[u]) u = k; Q.delete(u); for (const [a, b] of LINKS) for (const [p, q] of [[a, b], [b, a]]) if (p === u) { const w = D[u] + Math.hypot(NODES[p][0] - NODES[q][0], NODES[p][1] - NODES[q][1]); if (w < D[q]) { D[q] = w; P[q] = u; } } }
  let e = -1; for (const k of on(B.i)) { const w = D[k] + Math.hypot(NODES[k][0] - B.x, NODES[k][1] - B.z); if (e < 0 || w < D[e] + Math.hypot(NODES[e][0] - B.x, NODES[e][1] - B.z)) e = k; } const out = [[tx, tz], [B.x, B.z]]; for (let k = e; k >= 0; k = P[k]) out.push(NODES[k]); out.push([A.x, A.z], [x, z]); return out.reverse();
}
