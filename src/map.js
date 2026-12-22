// Mapa y minimapa: el mismo plano dibujado a dos escalas.
import { BUILDINGS, SPOTS, ROADS, PLAZA, BOUND, shortOf } from './town.js';
const W = BOUND.x1 - BOUND.x0 + 6, H = BOUND.z1 - BOUND.z0 + 4;
/** Dibuja el plano fijo a k píxeles por metro. */
export function base(k, names) {
  const c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const x = c.getContext('2d'); x.scale(k, k); x.translate(3 - BOUND.x0, 2 - BOUND.z0); x.fillStyle = '#b9c98f'; x.fillRect(BOUND.x0 - 3, BOUND.z0 - 2, W, H); x.lineCap = 'round';
  for (const [w, s] of [[2.6, '#e8dfc8'], [0, '#8b8f96']]) for (const [a, b, d, e, r] of ROADS) { x.strokeStyle = s; x.lineWidth = r * 2 + w; x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); } x.setLineDash([1.4, 1.6]); x.lineWidth = 0.25; x.strokeStyle = '#f6e7a6'; for (const [a, b, d, e] of ROADS) { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); } x.setLineDash([]);
  x.fillStyle = '#d9d0b6'; x.beginPath(); x.arc(PLAZA.x, PLAZA.z, PLAZA.r, 0, 7); x.fill(); x.fillStyle = '#6f9a55'; x.beginPath(); x.arc(PLAZA.x, PLAZA.z, 3.7, 0, 7); x.fill();
  for (const b of BUILDINGS) { const z = b.face > 0 ? b.z - b.d : b.z; x.fillStyle = 'rgba(40,30,20,.25)'; x.fillRect(b.x - b.w / 2 + 0.4, z + 0.5, b.w, b.d); x.fillStyle = b.id ? b.color : '#b3a68c'; x.fillRect(b.x - b.w / 2, z, b.w, b.d); x.strokeStyle = 'rgba(30,24,18,.6)'; x.lineWidth = 0.22; x.strokeRect(b.x - b.w / 2, z, b.w, b.d); }
  for (const id of ['cuadro', 'caseta', 'deposito']) { const s = SPOTS[id]; x.fillStyle = { cuadro: '#e0a92f', caseta: '#d9d2c0', deposito: '#9fc0cc' }[id]; x.strokeStyle = '#3a3226'; x.lineWidth = 0.22; x.beginPath(); if (id === 'deposito') x.arc(s.x, s.z, 3.4, 0, 7); else x.rect(s.x - 1.5, s.z - 1.2, 3, 2.4); x.fill(); x.stroke(); }
  if (names) { x.textAlign = 'center'; x.textBaseline = 'middle'; const T = (t, a, b, f, c = '#241d14') => { f *= names; x.font = `700 ${f}px "Barlow Condensed"`; x.lineWidth = f * 0.28; x.strokeStyle = 'rgba(244,234,214,.92)'; x.lineJoin = 'round'; x.strokeText(t, a, b); x.fillStyle = c; x.fillText(t, a, b); }; for (const b of BUILDINGS) if (b.id) T(b.short, b.x, b.face > 0 ? b.z - b.d - 1.5 : b.z + b.d + 1.7, 2.1); for (const id in SPOTS) if (id !== 'farola') T(SPOTS[id].short, SPOTS[id].x, SPOTS[id].z + (id === 'deposito' ? 5 : id === 'cartel' ? 12.5 : 2.8), 2); x.font = '600 1.7px Barlow'; x.fillStyle = '#4a4f57'; T('Calle Mayor', -20.5, 0, 1.6, '#4a4f57'); T('Calle del Roble', 0, 38, 1.6, '#4a4f57'); }
  return c;
}
/** Punto del mundo → fracción del mapa grande. */
export const frac = (x, z) => [(x - BOUND.x0 + 3) / W, (z - BOUND.z0 + 2) / H];
let B; const R = 5;
/** Minimapa redondo centrado en quien juega, con el norte arriba. */
export function mini(x, w, me, { route, target, jobs, zoom = 2.2 }) {
  B ||= base(R); const s = zoom; x.save(); x.clearRect(0, 0, w, w); x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 1, 0, 7); x.clip(); x.fillStyle = '#8fa56c'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); x.scale(s, s); x.translate(-me.x, -me.z); x.drawImage(B, BOUND.x0 - 3, BOUND.z0 - 2, W, H);
  if (route) { x.strokeStyle = '#c7362c'; x.lineWidth = 1.5; x.lineJoin = 'round'; x.setLineDash([2.2, 1.8]); x.beginPath(); route.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.setLineDash([]); } const P = (a, b, c, r) => { x.fillStyle = c; x.strokeStyle = '#fff'; x.lineWidth = 0.6; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); }; const rad = (w / 2 - 9) / s, put = (p, c, r) => { let dx = p.x - me.x, dz = p.z - me.z; const d = Math.hypot(dx, dz); if (d > rad) { dx *= rad / d; dz *= rad / d; } P(me.x + dx, me.z + dz, c, r); }; for (const j of jobs) put(j, '#1f7fb0', 2.3); if (target) put(target, '#c7362c', 3.1);
  x.translate(me.x, me.z); x.rotate(-me.yaw + Math.PI); x.fillStyle = '#ffb52e'; x.strokeStyle = '#1b1406'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(0, -4.2); x.lineTo(2.8, 3); x.lineTo(0, 1.6); x.lineTo(-2.8, 3); x.closePath(); x.fill(); x.stroke(); x.restore();
}
