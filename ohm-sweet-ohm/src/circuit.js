// Resolución de circuitos de continua por análisis nodal modificado (MNA)
// Elementos: {t:'R', a, b, r} · {t:'V', p, n, v, rint} (pila con resistencia interna) · {t:'I', a, b, i} (de a hacia b por fuera)
// Los nodos son cadenas; 'gnd' es la referencia si existe, si no el primero.

export function solve(elems) {
  const names = new Map();
  const id = n => { if (!names.has(n)) names.set(n, names.size); return names.get(n); };
  const list = [];
  let k = 0;
  for (const e of elems) {
    if (e.t === 'V' && e.rint) {
      const mid = '__int' + (k++);
      list.push({ t: 'V', p: mid, n: e.n, v: e.v, src: e }, { t: 'R', a: mid, b: e.p, r: e.rint });
    } else list.push(e);
  }
  id('gnd');
  for (const e of list) { if (e.t === 'R' || e.t === 'I') { id(e.a); id(e.b); } else { id(e.p); id(e.n); } }
  const N = names.size - 1; // sin gnd
  const vs = list.filter(e => e.t === 'V');
  const M = N + vs.length;
  const A = Array.from({ length: M }, () => new Float64Array(M + 1));
  const idx = n => id(n) - 1; // -1 = gnd
  const addG = (a, b, g) => {
    const i = idx(a), j = idx(b);
    if (i >= 0) A[i][i] += g; if (j >= 0) A[j][j] += g;
    if (i >= 0 && j >= 0) { A[i][j] -= g; A[j][i] -= g; }
  };
  for (let i = 0; i < N; i++) A[i][i] += 1e-12; // gmin: evita nodos flotantes
  for (const e of list) {
    if (e.t === 'R') addG(e.a, e.b, 1 / Math.max(e.r, 1e-6));
    else if (e.t === 'I') { const i = idx(e.a), j = idx(e.b); if (i >= 0) A[i][M] -= e.i; if (j >= 0) A[j][M] += e.i; }
  }
  vs.forEach((e, s) => {
    const r = N + s, p = idx(e.p), n = idx(e.n);
    if (p >= 0) { A[p][r] += 1; A[r][p] += 1; }
    if (n >= 0) { A[n][r] -= 1; A[r][n] -= 1; }
    A[r][M] = e.v;
  });
  // Gauss con pivoteo parcial
  for (let c = 0; c < M; c++) {
    let piv = c; for (let r = c + 1; r < M; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    const d = A[c][c]; if (Math.abs(d) < 1e-30) continue;
    for (let r = 0; r < M; r++) if (r !== c) { const f = A[r][c] / d; if (f) for (let q = c; q <= M; q++) A[r][q] -= f * A[c][q]; }
  }
  const x = new Float64Array(M);
  for (let i = 0; i < M; i++) x[i] = Math.abs(A[i][i]) > 1e-30 ? A[i][M] / A[i][i] : 0;
  const V = n => { const i = idx(n); return i < 0 ? 0 : x[i]; };
  return { V };
}

// Lectura del polímetro. mode: OFF|VDC|VAC|OHM|CONT|ADC · jack: 'V' o 'A' (dónde está la punta roja)
export const FUSE_A = 2;
export function meterRead(elems, mode, jack, red, black) {
  const out = { text: '', val: null, unit: '', blown: false, powered: false, beep: false, warn: null };
  if (mode === 'OFF') return out;
  if (!red || !black) {
    out.text = mode === 'OHM' || mode === 'CONT' ? 'OL' : mode === 'ADC' ? '0,0 mA' : '0,00 V';
    out.val = mode === 'OHM' || mode === 'CONT' ? Infinity : 0; return out;
  }
  // con la roja en el borne de A el polímetro es un cable (0,05 Ω) entre las puntas, esté como esté el selector
  if (jack === 'A') {
    const s = solve([...elems, { t: 'R', a: red, b: black, r: 0.05 }]);
    const I = (s.V(red) - s.V(black)) / 0.05;
    if (Math.abs(I) > FUSE_A) { out.blown = true; out.text = 'FUSE'; return out; }
    if (mode !== 'ADC') { out.warn = 'jackA'; out.text = '0,00'; out.val = 0; return out; }
    out.val = I; out.unit = 'A';
    out.text = Math.abs(I) < 1 ? fmt(I * 1000, Math.abs(I) < 0.1 ? 1 : 0) + ' mA' : fmt(I, 2) + ' A';
    return out;
  }
  if (mode === 'ADC') { out.warn = 'jackV'; out.val = 0; out.text = '0,0 mA'; return out; }
  // voltímetro de 10 MΩ
  const sv = solve([...elems, { t: 'R', a: red, b: black, r: 1e7 }]);
  const Vd = sv.V(red) - sv.V(black);
  if (mode === 'VDC') { out.val = Vd; out.unit = 'V'; out.text = fmt(Vd, Math.abs(Vd) < 20 ? 2 : 1) + ' V'; return out; }
  if (mode === 'VAC') { out.val = 0; out.unit = 'V'; out.text = '0,0 V~'; out.warn = Math.abs(Vd) > 0.2 ? 'vac' : null; return out; }
  // óhmetro: sin tensión. Si hay tensión entre las puntas, la medida no vale.
  if (Math.abs(Vd) > 0.05) { out.powered = true; out.text = 'Err'; out.val = null; out.warn = 'powered'; return out; }
  const passive = elems.map(e => e.t === 'V' ? { ...e, v: 0 } : e);
  const so = solve([...passive, { t: 'I', a: black, b: red, i: 1e-3 }]);
  const R = (so.V(red) - so.V(black)) / 1e-3;
  if (!(R < 4e7)) { out.val = Infinity; out.text = 'OL'; }
  else { out.val = R; out.unit = 'Ω'; out.text = fmtOhm(R); }
  if (mode === 'CONT' && R < 30) out.beep = true;
  return out;
}
export function fmtOhm(R) {
  if (R < 10) return fmt(R, 1) + ' Ω';
  if (R < 1000) return fmt(R, 0) + ' Ω';
  if (R < 1e6) return fmt(R / 1000, R < 1e4 ? 2 : 1) + ' kΩ';
  return fmt(R / 1e6, 2) + ' MΩ';
}
function fmt(x, d) { return Number(x).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }); }
