// Trazado de cables como en un cuadro bien hecho: tramos rectos, cada uno por su carril y rodeando las piezas.
// Búsqueda A* sobre una rejilla; cuesta girar, pasar por encima de una pieza y compartir carril.
const S = 0.2, DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];

export class Router {
  /** boxes: [{x, z, hw, hd}] zonas ocupadas; posts: [[x, z]] bornes que conviene no pisar. */
  constructor(W, H, boxes, posts) {
    this.nx = Math.round(W / S) + 1; this.nz = Math.round(H / S) + 1; this.x0 = -W / 2; this.z0 = -H / 2; const n = this.nx * this.nz;
    this.cost = new Float32Array(n); this.use = [new Uint8Array(n), new Uint8Array(n)];
    this.each((i, x, z) => {
      let c = 0; for (const b of boxes) if (Math.abs(x - b.x) < b.hw && Math.abs(z - b.z) < b.hd) c += b.c || 14;
      for (const [px, pz] of posts) if (Math.abs(x - px) < 0.25 && Math.abs(z - pz) < 0.25) c += 7;
      const e = Math.min(x - this.x0, -this.x0 - x, z - this.z0, -this.z0 - z); if (e < 0.3) c += 6; this.cost[i] = c;
    });
  }
  each(f) { for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) f(k * this.nx + i, this.x0 + i * S, this.z0 + k * S); }
  cell(x, z) { const c = (v, m) => Math.max(0, Math.min(m - 1, Math.round(v))); return [c((x - this.x0) / S, this.nx), c((z - this.z0) / S, this.nz)]; }
  /** Devuelve las esquinas del recorrido [[x, z], …] entre a y b. */
  route(a, b) {
    const { nx, nz, cost, use } = this, [ax, az] = this.cell(...a), [bx, bz] = this.cell(...b), n = nx * nz, g = new Float32Array(n * 4).fill(1e9), from = new Int32Array(n * 4).fill(-1), heap = [], push = (f, s) => { let i = heap.length; heap.push([f, s]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= f) break; heap[i] = heap[p]; i = p; } heap[i] = [f, s]; };
    const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[i] = heap[c]; i = c; } heap[i] = l; } return top; };
    const h = (i, k) => Math.abs(i - bx) + Math.abs(k - bz); for (let d = 0; d < 4; d++) { const s = (az * nx + ax) * 4 + d; g[s] = 0; push(h(ax, az), s); }
    let end = -1; while (heap.length) {
      const [f, s] = pop(), d = s & 3, c = s >> 2, i = c % nx, k = (c - i) / nx; if (f > g[s] + h(i, k) + 1e-3) continue; if (i === bx && k === bz) { end = s; break; }
      for (let e = 0; e < 4; e++) { if (((e + 2) & 3) === d && g[s] > 0) continue; const x = i + DX[e], z = k + DZ[e]; if (x < 0 || z < 0 || x >= nx || z >= nz) continue; const q = z * nx + x, o = e & 1, near = Math.abs(x - bx) + Math.abs(z - bz) < 2 || Math.abs(x - ax) + Math.abs(z - az) < 2; const side = o ? 1 : nx; const w = 1 + (near ? cost[q] * 0.25 : cost[q]) + use[o][q] * 9 + ((use[o][q - side] || 0) + (use[o][q + side] || 0)) * 0.25 + use[1 - o][q] * 0.7 + (e !== d && g[s] > 0 ? 2.4 : 0), t = g[s] + w, S2 = q * 4 + e; if (t < g[S2] - 1e-4) { g[S2] = t; from[S2] = s; push(t + h(x, z), S2); } }
    }
    if (end < 0) return [a, b]; const path = []; for (let s = end; s >= 0; s = from[s]) path.push(s); path.reverse();
    for (let j = 0; j < path.length; j++) { const c = path[j] >> 2, o = path[Math.max(1, j)] & 1; use[o][c] = Math.min(6, use[o][c] + 1); if (j && j < path.length - 1 && (path[j] & 1) !== (path[j + 1] & 1)) use[1 - o][c] = Math.min(6, use[1 - o][c] + 1); }
    const P = path.map(s => { const c = s >> 2, i = c % nx; return [this.x0 + i * S, this.z0 + (c - i) / nx * S]; }), C = [P[0]]; for (let j = 1; j < P.length - 1; j++) if ((P[j][0] === P[j - 1][0]) !== (P[j][0] === P[j + 1][0])) C.push(P[j]); C.push(P[P.length - 1]);
    return fit(C, a, b);
  }
}
/** Ajusta los extremos a los bornes exactos sin perder los ángulos rectos. */
function fit(C, a, b) {
  C = C.map(p => [...p]); const m = C.length; if (m < 2) return [a, b]; const vert = (p, q) => Math.abs(p[0] - q[0]) < 1e-6;
  if (m === 2) { const v = vert(C[0], C[1]); if (Math.abs(v ? a[0] - b[0] : a[1] - b[1]) < 0.02) return [a, b]; return v ? [a, [a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2], b] : [a, [(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]], b]; }
  const v0 = vert(C[0], C[1]), v1 = vert(C[m - 2], C[m - 1]);
  if (v0) C[1][0] = a[0]; else C[1][1] = a[1]; if (v1) C[m - 2][0] = b[0]; else C[m - 2][1] = b[1]; C[0] = [...a]; C[m - 1] = [...b]; return C;
}
/** Convierte esquinas en puntos 3D con curvas suaves. Lo horizontal va pegado a la mesa y lo vertical, un poco más alto: así se cruzan sin tocarse. */
export function shape3d(C, y0, r = 0.2) {
  const out = [], Y = (p, q) => Math.abs(p[0] - q[0]) < Math.abs(p[1] - q[1]) ? 0.2 : 0.075, len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), at = (p, q, d) => { const l = len(p, q) || 1; return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
  const n = C.length, a = C[0], b = C[n - 1]; out.push([a[0], y0 + 0.02, a[1]]); { const d = Math.min(0.16, len(a, C[1]) / 3), p = at(a, C[1], d * 0.4), q = at(a, C[1], d); out.push([p[0], y0 + 0.06, p[1]], [q[0], (y0 + Y(a, C[1])) / 2 + 0.03, q[1]]); const e = at(a, C[1], d * 1.8); out.push([e[0], Y(a, C[1]), e[1]]); }
  for (let i = 1; i < n - 1; i++) { const p = C[i - 1], c = C[i], q = C[i + 1], d = Math.min(r, len(p, c) / 2.2, len(c, q) / 2.2), A = at(c, p, d), B = at(c, q, d), ya = Y(p, c), yb = Y(c, q); for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * c[0] + t * t * B[0], ya + (yb - ya) * t * t * (3 - 2 * t), u * u * A[1] + 2 * u * t * c[1] + t * t * B[1]]); } }
  { const c = C[n - 2], d = Math.min(0.16, len(b, c) / 3), e = at(b, c, d * 1.8), q = at(b, c, d), p = at(b, c, d * 0.4); out.push([e[0], Y(c, b), e[1]], [q[0], (y0 + Y(c, b)) / 2 + 0.03, q[1]], [p[0], y0 + 0.06, p[1]]); } out.push([b[0], y0 + 0.02, b[1]]); return out;
}
