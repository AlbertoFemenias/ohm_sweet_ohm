// Utilidades: aleatorio con semilla, hash, formato de números en castellano
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function fmt(x, d = 2) {
  return Number(x).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: true });
}
// número "bonito": sin decimales sobrantes
export function fmtN(x, maxD = 2) {
  return Number(x).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: maxD, useGrouping: true });
}

// Acepta coma o punto. Si hay ambos, el punto es de miles.
export function parseNum(s) {
  if (s == null) return NaN;
  let t = String(s).trim().replace(/\s+/g, '').replace(/[€a-zA-ZΩ]/g, '');
  if (!t) return NaN;
  if (t.includes(',') && t.includes('.')) t = t.replace(/\./g, '').replace(',', '.');
  else t = t.replace(',', '.');
  if (!/^-?\d*\.?\d+$/.test(t) && !/^-?\d+\.?$/.test(t)) return NaN;
  return parseFloat(t);
}

export function checkNum(value, answer, tol) {
  if (!isFinite(value)) return false;
  if (tol === 'eur') return Math.abs(value - answer) <= 0.0100001;
  if (tol === 'exact') return Math.abs(value - answer) < 1e-9;
  const rel = tol === 'round3' ? 0.03 : 0.02;
  if (answer === 0) return Math.abs(value) < 1e-6;
  return Math.abs(value - answer) <= Math.abs(answer) * rel + 1e-9;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function utf8ToB64(str) {
  return btoa(unescape(encodeURIComponent(str)));
}
export function b64ToUtf8(b64) {
  return decodeURIComponent(escape(atob(b64)));
}
