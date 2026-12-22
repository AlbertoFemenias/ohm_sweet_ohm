// Trazado de cables como en un cuadro bien hecho: tramos rectos, cada uno por su carril y rodeando las piezas.
// Los cables que salen del mismo borne (y son del mismo color) comparten camino, como un peine de conexión. Los demás se separan
// y cruzarse sale caro. Primero se tienden todos y luego se levantan y se vuelven a tender los que se cruzan.
const S = 0.2, DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
const G = new Float32Array(200 * 200 * 4), F = new Int32Array(200 * 200 * 4);

/** Agrupa los cables que son el mismo punto eléctrico y del mismo color. wires: [{ id, ta, tb, color }] */
export function redes(wires) { const p = new Map(), r = t => { while (p.has(t) && p.get(t) !== t) t = p.get(t); return t; }; for (const w of wires) { if (!p.has(w.ta)) p.set(w.ta, w.ta); if (!p.has(w.tb)) p.set(w.tb, w.tb); p.set(r(w.ta), r(w.tb)); } const n = new Map(), id = k => { if (!n.has(k)) n.set(k, n.size + 1); return n.get(k); }; for (const w of wires) w.net = id(r(w.ta) + '|' + w.color); return wires; }

/** Traza todos los cables a la vez. wires: [{ id, a: [x, z], b: [x, z], ta, tb, color }]. Devuelve { rutas: Map(id → esquinas), cruces }. */
export function trazar({ W, H, boxes, posts, wires, vueltas = 3 }) {
  redes(wires); const nx = Math.round(W / S) + 1, nz = Math.round(H / S) + 1, x0 = -W / 2, z0 = -H / 2, n = nx * nz, cost = new Float32Array(n), cl = (v, m) => Math.max(0, Math.min(m - 1, Math.round(v))), cell = ([x, z]) => cl((z - z0) / S, nz) * nx + cl((x - x0) / S, nx);
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const x = x0 + i * S, z = z0 + k * S; let c = 0; for (const b of boxes) if (Math.abs(x - b.x) < b.hw && Math.abs(z - b.z) < b.hd) c += b.c || 26; for (const [px, pz] of posts) if (Math.abs(x - px) < 0.29 && Math.abs(z - pz) < 0.29) c += 12; const e = Math.min(x - x0, -x0 - x, z - z0, -z0 - z); if (e < 0.4) c += 8; cost[k * nx + i] = c; }
  const path = new Map(), use = [new Int16Array(n), new Int16Array(n)], many = [new Uint8Array(n), new Uint8Array(n)];
  const fill = skip => { use[0].fill(0); use[1].fill(0); many[0].fill(0); many[1].fill(0); for (const w of wires) { const P = path.get(w.id); if (!P || w === skip) continue; for (let j = 0; j < P.length; j++) { const c = P[j] >> 2, put = o => { if (use[o][c] && use[o][c] !== w.net) many[o][c] = 1; use[o][c] = w.net; }; put(P[Math.max(1, j)] & 1); if (j && j < P.length - 1) put(P[j + 1] & 1); } } };
  const one = w => {
    const A = cell(w.a), B = cell(w.b), bx = B % nx, bz = (B - bx) / nx, ax = A % nx, az = (A - ax) / nx, N = w.net; if (A === B) return [A * 4, A * 4]; G.fill(1e9, 0, n * 4); const heap = [], push = (f, s) => { let i = heap.length; heap.push([f, s]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= f) break; heap[i] = heap[p]; i = p; } heap[i] = [f, s]; }, pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[i] = heap[c]; i = c; } heap[i] = l; } return top; }, h = (i, k) => (Math.abs(i - bx) + Math.abs(k - bz)) * 0.45;
    for (let d = 0; d < 4; d++) { G[A * 4 + d] = 0; F[A * 4 + d] = -1; push(h(ax, az), A * 4 + d); } let end = -1;
    while (heap.length) {
      const [f, s] = pop(), d = s & 3, c = s >> 2, i = c % nx, k = (c - i) / nx, g = G[s]; if (f > g + h(i, k) + 1e-3) continue; if (c === B) { end = s; break; }
      for (let e = 0; e < 4; e++) {
        if (((e + 2) & 3) === d && g > 0) continue; const x = i + DX[e], z = k + DZ[e]; if (x < 0 || z < 0 || x >= nx || z >= nz) continue; const q = z * nx + x, o = e & 1, near = Math.abs(x - bx) + Math.abs(z - bz) < 2 || Math.abs(x - ax) + Math.abs(z - az) < 2, u = use[o][q], v = use[1 - o][q], side = o ? 1 : nx;
        const mine = u === N && !many[o][q]; let t = mine ? 0.45 : 1 + (near ? cost[q] * 0.15 : cost[q]); if (u && u !== N) t += 60; if (v && v !== N) t += 14; if (many[o][q]) t += 60;
        if (!mine) for (const y of [q - side, q + side]) { const r = use[o][y]; if (r) t += r === N ? 1.6 : 2.6; }
        const turn = e !== d && g > 0; if (turn) { t += 2.2; const p = use[1 - (d & 1)][c]; if (p && p !== N) t += 60; if (use[d & 1][c] && use[d & 1][c] !== N) t += 60; } const T = g + t, S2 = q * 4 + e; if (T < G[S2] - 1e-4) { G[S2] = T; F[S2] = s; push(T + h(x, z), S2); }
      }
    }
    const P = []; for (let s = end; s >= 0; s = F[s]) P.push(s); return P.reverse();
  };
  const cr = () => { fill(); const own = new Map(); let c = 0; for (const w of wires) { let k = 0; const seen = new Set(); for (const s of path.get(w.id) || []) { const q = s >> 2; if (seen.has(q)) continue; seen.add(q); const a = use[0][q], b = use[1][q]; if (a && b && a !== b) k++; if (many[0][q] || many[1][q]) k += 2; } own.set(w, k); c += k; } return [c, own]; };
  const len = w => Math.abs(w.a[0] - w.b[0]) + Math.abs(w.a[1] - w.b[1]), sorts = [(a, b) => len(a) - len(b), (a, b) => a.net - b.net || len(a) - len(b), (a, b) => len(b) - len(a)]; let best = null;
  for (const so of wires.length < 3 ? sorts.slice(0, 1) : sorts) { path.clear(); for (const w of [...wires].sort(so)) { fill(w); path.set(w.id, one(w)); } for (let v = 0; v < vueltas; v++) { const [c, own] = cr(); if (!c && v) break; for (const w of [...wires].sort((a, b) => own.get(b) - own.get(a))) { fill(w); path.set(w.id, one(w)); } } const L = [...path.values()].reduce((s, p) => s + p.length, 0), [c] = cr(), K = c * 30 + L; if (!best || K < best.K) best = { K, L, c, path: new Map(path) }; if (!c) break; }
  const rutas = new Map(); for (const w of wires) { const P = (best.path.get(w.id) || []).map(s => { const c = s >> 2, i = c % nx; return [x0 + i * S, z0 + (c - i) / nx * S]; }); if (P.length < 2) { rutas.set(w.id, [w.a, w.b]); continue; } const C = [P[0]]; for (let j = 1; j < P.length - 1; j++) if ((P[j][0] === P[j - 1][0]) !== (P[j][0] === P[j + 1][0])) C.push(P[j]); C.push(P[P.length - 1]); rutas.set(w.id, fit(C, w.a, w.b)); }
  // cruces entre cables distintos, contando una vez los que van por el mismo sitio
  const X = new Set(); { path.clear(); for (const [k, v] of best.path) path.set(k, v); fill(); for (let q = 0; q < n; q++) if ((use[0][q] && use[1][q] && use[0][q] !== use[1][q]) || many[0][q] || many[1][q]) X.add(q); } return { rutas, cruces: X.size, largo: best.L };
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
