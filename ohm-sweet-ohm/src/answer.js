// Leer un número escrito por un alumno, como lo escriba: «1.150», «1150 W», «0,5A», «4.5», «2,5 mm²», «230 × 5», «−3».
// Devuelve las lecturas posibles (normalmente una). «1.150» puede ser mil ciento cincuenta (así salen los números
// en el juego) o 1,15 escrito con punto: se aceptan las dos y gana la que cuadre con la respuesta.
import { evaluate } from './calc.js';

function tokenAlts(tok) {
  if (/^\d+$/.test(tok)) return [+tok];
  if (tok.includes(',') && tok.includes('.')) { // 1.234,5
    if (!/^\d{1,3}(\.\d{3})+,\d+$/.test(tok)) return [];
    return [+tok.replace(/\./g, '').replace(',', '.')];
  }
  if (tok.includes(',')) return /^\d*,\d+$|^\d+,$/.test(tok) ? [+tok.replace(',', '.')] : [];
  if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(tok)) { // 1.150 o 12.000: miles; si solo hay un punto, también puede ser decimal
    const miles = +tok.replace(/\./g, '');
    return tok.split('.').length === 2 ? [miles, +tok] : [miles];
  }
  return /^\d*\.\d+$|^\d+\.$/.test(tok) ? [+tok] : [];
}

export function parseNums(s) {
  if (s == null) return [];
  let t = String(s).trim().replace(/[−–]/g, '-').replace(/(\d)\s*[xX]\s*(?=\d)/g, '$1×');
  t = t.replace(/[^\d.,\-+×*÷/()]/g, ''); // fuera unidades, espacios, %, ², Ω, €…
  if (!t) return [];
  const simple = t.match(/^([+-]?)([\d.,]+)$/);
  if (simple) return tokenAlts(simple[2]).filter(isFinite).map(v => (simple[1] === '-' ? -v : v));
  // una cuenta (230×5, 4,5÷100): se resuelve como en la calculadora; con varias lecturas posibles de cada número, la primera
  let bad = false;
  const expr = t.replace(/[\d.,]+/g, tok => { const a = tokenAlts(tok); if (!a.length) { bad = true; return '0'; } return String(a[0]).replace('.', ','); });
  if (bad) return [];
  try { const v = evaluate(expr); return isFinite(v) ? [v] : []; } catch { return []; }
}
export const parseNumber = s => { const a = parseNums(s); return a.length ? a[0] : NaN; };
