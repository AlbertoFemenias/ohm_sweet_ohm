// Calculadora flotante con «Usar resultado». Sin eval.
import { fmtN } from './util.js';

// Como una calculadora de verdad: un «)» sin pareja abre al principio («5)×5» = (5)×5),
// los «(» que faltan por cerrar se cierran solos al final y «2(3)» es 2×(3).
export function balance(raw) {
  let depth = 0, pre = '';
  for (const ch of raw) { if (ch === '(') depth++; else if (ch === ')') { if (depth) depth--; else pre += '('; } }
  return pre + raw + ')'.repeat(depth);
}
export function evaluate(expr) {
  const s = balance(expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.').replace(/\s+/g, ''));
  let i = 0;
  const peek = () => s[i];
  function num() {
    const m = s.slice(i).match(/^\d*\.?\d+|^\d+\.?/);
    if (!m) throw new Error('num');
    i += m[0].length; return parseFloat(m[0]);
  }
  function factor() {
    if (peek() === '-') { i++; return -factor(); }
    if (peek() === '+') { i++; return factor(); }
    if (peek() === '(') { i++; const v = expr0(); if (peek() !== ')') throw new Error(')'); i++; return v; }
    return num();
  }
  function term() {
    let v = factor();
    for (;;) {
      if (peek() === '*' || peek() === '/') { const op = s[i++]; const r = factor(); v = op === '*' ? v * r : v / r; }
      else if (peek() === '(' || (s[i - 1] === ')' && /[\d.]/.test(peek() || ''))) v *= factor(); // multiplicación implícita
      else break;
    }
    return v;
  }
  function expr0() {
    let v = term();
    while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? v + r : v - r; }
    return v;
  }
  const v = expr0();
  if (i !== s.length) throw new Error('fin');
  return v;
}

export class Calc {
  constructor({ onUse, onToggle }) {
    this.onUse = onUse; this.onToggle = onToggle; this.expr = ''; this.result = null; this.target = null;
    this.el = document.getElementById('calc');
    // se arrastra por la barra de arriba (la marca y el panel solar), como una ventana
    const top = this.el.querySelector('.top'), el = this.el;
    const clamp = () => {
      if (!el.style.left) return;
      const r = el.getBoundingClientRect();
      el.style.left = Math.max(0, Math.min(innerWidth - r.width, parseFloat(el.style.left))) + 'px';
      el.style.top = Math.max(0, Math.min(innerHeight - 40, parseFloat(el.style.top))) + 'px';
    };
    if (top) {
      top.style.cursor = 'grab'; top.style.touchAction = 'none'; top.title = 'Arrastra para mover la calculadora';
      top.addEventListener('pointerdown', e => {
        if (e.button !== 0 || e.target.closest('button')) return;
        const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        el.style.left = r.left + 'px'; el.style.top = r.top + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
        top.setPointerCapture(e.pointerId); top.style.cursor = 'grabbing'; el.classList.add('drag');
        const mv = ev => { el.style.left = (ev.clientX - dx) + 'px'; el.style.top = (ev.clientY - dy) + 'px'; clamp(); };
        const up = () => { top.removeEventListener('pointermove', mv); top.removeEventListener('pointerup', up); top.removeEventListener('pointercancel', up); top.style.cursor = 'grab'; el.classList.remove('drag'); if (!this.moved) { this.moved = true; document.body.classList.add('calcFree'); dispatchEvent(new Event('resize')); } };
        top.addEventListener('pointermove', mv); top.addEventListener('pointerup', up); top.addEventListener('pointercancel', up);
        e.preventDefault();
      });
      addEventListener('resize', clamp);
    }
    const K = ['C', '←', '(', ')', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', ',', '=', '+'];
    const box = document.getElementById('calcK');
    const cls = k => k === '=' ? 'eq' : /[CA←]/.test(k) ? 'fn' : /[÷×−+()]/.test(k) ? 'op' : '';
    const lab = { C: 'AC', '←': 'DEL' };
    box.innerHTML = K.map(k => `<button class="${cls(k)}" data-k="${k}" aria-label="${k === 'C' ? 'Borrar todo' : k === '←' ? 'Borrar uno' : k}">${lab[k] || k}</button>`).join('');
    box.querySelectorAll('button').forEach(b => b.onclick = () => this.press(b.dataset.k));
    document.getElementById('calcX').onclick = () => this.close();
    document.getElementById('calcUse').onclick = () => {
      if (this.result == null) this.press('=');
      if (this.result != null && isFinite(this.result)) { this.onUse(this.result, this.target); }
    };
    const onKey = e => {
      const map = { '*': '×', 'x': '×', '/': '÷', '-': '−', '.': ',', Enter: '=', NumpadEnter: '=', '=': '=', Backspace: '←', Delete: 'C', Escape: 'X' };
      const k = map[e.key] || e.key;
      if (k === 'X') { this.close(); return true; } // Esc cierra solo la calculadora (ni pausa ni cuaderno)
      if (/^[0-9+×÷−,()=←C]$/.test(k)) { this.press(k); return true; }
      return false;
    };
    // un único manejador, en captura y antes que los demás: mientras está abierta, sus teclas son suyas
    window.addEventListener('keydown', e => {
      if (this.el.classList.contains('hidden')) return;
      const inside = this.el.contains(e.target), t = e.target;
      if (!inside) {
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return; // se escribe en el hueco o en el chat
        if (e.key.length === 1 && /[a-wyzA-Z]/.test(e.key)) return; // las teclas del juego (WASD, T, N…) siguen funcionando
      }
      if (onKey(e) || inside) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }
  get isOpen() { return !this.el.classList.contains('hidden'); }
  // keepFocus: se abre al lado sin quitar el foco (p. ej. al hueco del cuaderno donde se está escribiendo)
  open(target, keepFocus = false) {
    if (target) this.target = target;
    const was = this.isOpen; this.el.classList.remove('hidden'); document.body.classList.add('calcOpen');
    if (!keepFocus) this.el.querySelector('button[data-k="7"]').focus();
    if (!was && this.onToggle) this.onToggle(true);
  }
  close() { const was = this.isOpen; this.el.classList.add('hidden'); document.body.classList.remove('calcOpen'); if (was && this.onToggle) this.onToggle(false); }
  // cada misión empieza con la calculadora limpia
  reset() { this.target = null; this.close(); this.press('C'); }
  press(k) {
    if (k === 'C') { this.expr = ''; this.result = null; }
    else if (k === '←') this.expr = this.expr.slice(0, -1);
    else if (k === '=') {
      try { this.result = evaluate(this.expr); } catch (e) { this.result = NaN; }
    } else {
      if (this.result != null && /[0-9,(]/.test(k) && this.expr.endsWith('=')) this.expr = '';
      if (this.result != null && /[÷×−+]/.test(k) && isFinite(this.result)) { this.expr = fmtN(this.result, 6).replace(/\./g, ''); }
      this.result = null; this.expr += k;
    }
    document.getElementById('calcE').textContent = this.expr || ' ';
    document.getElementById('calcR').textContent = this.result == null ? (this.expr ? '…' : '0') : isFinite(this.result) ? fmtN(this.result, 6).replace(/\./g, '') : 'Error';
  }
}
