// Solucionador de circuitos por análisis nodal.
// Todo elemento se reduce a conductancias y fuentes de corriente (equivalente de Norton),
// también bobinas y condensadores (Euler implícito) y diodos (lineales a trozos, iterando).
// Cada borne es un nodo y cada cable, una resistencia pequeñísima: así sabemos la corriente de cada cable.

export const R_WIRE = 0.002;
const GMIN = 1e-8;

export class Net {
  constructor() { this.idx = new Map(); this.n = 0; this.node('TIERRA'); }
  node(name) {
    let i = this.idx.get(name);
    if (i === undefined) { i = this.n++; this.idx.set(name, i); }
    return i;
  }
  alloc() {
    const n = this.n;
    this.A = new Float64Array(n * n);
    this.b = new Float64Array(n);
    this.x = new Float64Array(n);
    this.tmpA = new Float64Array(n * n);
    this.tmpb = new Float64Array(n);
  }
  clear() {
    this.A.fill(0); this.b.fill(0);
    const n = this.n;
    for (let i = 1; i < n; i++) this.A[i * n + i] = GMIN;
    this.A[0] = 1e3; // el nodo 0 (tierra) es la referencia de 0 V
  }
  /** Conductancia g entre los nodos a y b. */
  G(a, b, g) {
    const n = this.n, A = this.A;
    A[a * n + a] += g; A[b * n + b] += g; A[a * n + b] -= g; A[b * n + a] -= g;
  }
  /** Fuente de corriente que saca i amperios por el nodo a y los recoge en b. */
  I(a, b, i) { this.b[a] += i; this.b[b] -= i; }
  /** Fuente de tensión v (a positivo) con resistencia interna r. */
  V(a, b, v, r) { this.G(a, b, 1 / r); this.I(a, b, v / r); }
  /** Transformador ideal con resistencia rs: V(c,d) = k · V(a,b). */
  T(a, b, c, d, k, rs) {
    const n = this.n, g = 1 / rs, w = [[a, k], [b, -k], [c, -1], [d, 1]];
    for (const [i, wi] of w) for (const [j, wj] of w) this.A[i * n + j] += g * wi * wj;
  }
  solve() {
    const n = this.n, A = this.tmpA, b = this.tmpb;
    A.set(this.A); b.set(this.b);
    for (let k = 0; k < n; k++) {
      let p = k, m = Math.abs(A[k * n + k]);
      for (let i = k + 1; i < n; i++) { const v = Math.abs(A[i * n + k]); if (v > m) { m = v; p = i; } }
      if (p !== k) {
        for (let j = k; j < n; j++) { const t = A[k * n + j]; A[k * n + j] = A[p * n + j]; A[p * n + j] = t; }
        const t = b[k]; b[k] = b[p]; b[p] = t;
      }
      const d = A[k * n + k];
      for (let i = k + 1; i < n; i++) {
        const f = A[i * n + k] / d;
        if (f === 0) continue;
        for (let j = k + 1; j < n; j++) A[i * n + j] -= f * A[k * n + j];
        b[i] -= f * b[k];
      }
    }
    const x = this.x;
    for (let i = n - 1; i >= 0; i--) {
      let s = b[i];
      for (let j = i + 1; j < n; j++) s -= A[i * n + j] * x[j];
      x[i] = s / A[i * n + i];
    }
    return x;
  }
}
