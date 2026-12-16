// Dibujos del cuaderno: esquemas sencillos «a boli» (azul) con detalles en rojo.
const I = '#1f3a93', R = '#c92a2a', G = '#2b8a3e', O = '#e8590c', Y = '#f59f00', P = '#7048e8';
const S = (inner, h = 130) => `<svg viewBox="0 0 260 ${h}" class="nbSvg" role="img">${inner}</svg>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 12}" fill="${o.c || I}" text-anchor="${o.a || 'middle'}" font-weight="${o.w || 400}"${o.h ? ' stroke="#fffdf5" stroke-width="4" stroke-linejoin="round" paint-order="stroke"' : ''}>${t}</text>`; // h: halo para leerse encima de líneas
const L = (d, c = I, w = 2.5, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const C = (x, y, r, fill = 'none', c = I, w = 2.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const B = (x, y, w, h, fill = 'none', c = I, rx = 3, sw = 2.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
// flecha de (x1,y1) a (x2,y2)
const A = (x1, y1, x2, y2, c = I, w = 2.5) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 8;
  const p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
  return L(`M${x1} ${y1} L${x2} ${y2}`, c, w) + `<path d="M${x2} ${y2} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}Z" fill="${c}"/>`;
};
// pila (símbolo) en un cable vertical: placa larga = +, arriba
const batV = (x, y) => L(`M${x - 13} ${y - 4} h26`, I, 2.5) + L(`M${x - 7} ${y + 4} h14`, I, 5) + T(x - 22, y - 1, '+', { s: 14, c: R, w: 700 }) + T(x - 22, y + 15, '−', { s: 14, w: 700 });
// bombilla (símbolo: círculo con aspa)
const bulb = (x, y, on) => (on ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return L(`M${x + Math.cos(a) * 14} ${y + Math.sin(a) * 14} L${x + Math.cos(a) * 20} ${y + Math.sin(a) * 20}`, Y, 2); }).join('') : '')
  + C(x, y, 10, on ? '#fff3bf' : '#fff') + L(`M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x + 7} ${y - 7} L${x - 7} ${y + 7}`, I, 2);
// resistencia (rectángulo, como en los esquemas europeos)
const res = (x, y, lbl, vert) => vert ? B(x - 7, y - 16, 14, 32, '#fff') + T(x + 20, y + 4, lbl, { w: 700 }) : B(x - 16, y - 7, 32, 14, '#fff') + T(x, y - 12, lbl, { w: 700 });
// gráfica tensión-tiempo
const axes = (y0 = 65) => A(20, y0, 248, y0, I, 1.5) + A(24, 118, 24, 8, I, 1.5) + T(246, y0 + 16, 't', { s: 12 }) + T(14, 16, 'V', { s: 12, w: 700 });
const sine = (amp, cycles = 2, y0 = 65, c = O, x0 = 24, w = 216) => L('M' + Array.from({ length: 121 }, (_, i) => `${(x0 + i / 120 * w).toFixed(1)} ${(y0 - Math.sin(i / 120 * Math.PI * 2 * cycles) * amp).toFixed(1)}`).join(' L'), c, 3);
const pipe = (x1, x2, y, h) => L(`M${x1} ${y} H${x2} M${x1} ${y + h} H${x2}`, I, 3);
const cell = (x, y, lbl = '1,5 V') => B(x, y, 60, 22, '#ffe066', I, 4) + B(x + 60, y + 7, 6, 8, '#adb5bd', I, 1, 2) + T(x + 30, y + 15, lbl, { s: 11, w: 700 }) + T(x + 54, y - 3, '+', { s: 12, c: R, w: 700 }) + T(x + 6, y - 3, '−', { s: 12, w: 700 });
const blk = (x, y, w, h, t, fill = '#e7f5ff', s = 11) => B(x, y, w, h, fill, I, 6) + (Array.isArray(t) ? t.map((l, i) => T(x + w / 2, y + h / 2 + 4 - (t.length - 1) * 6.5 + i * 13, l, { s, w: 700 })).join('') : T(x + w / 2, y + h / 2 + 4, t, { s, w: 700 }));
// circuito básico: pila a la izquierda, bombilla arriba, interruptor abajo
const loop = (x0, closed, extra = '') => {
  const x1 = x0 + 100;
  return L(`M${x0} 57 V28 H${x0 + 40} M${x0 + 60} 28 H${x1} V100 H${x0 + 64} M${x0 + 40} 100 H${x0} V73`) + batV(x0, 65) + bulb(x0 + 50, 28, closed)
    + (closed ? L(`M${x0 + 40} 100 H${x0 + 64}`) : L(`M${x0 + 40} 100 L${x0 + 61} 86`)) + C(x0 + 40, 100, 2.5, I) + C(x0 + 64, 100, 2.5, I) + extra;
};

export const NB_DRAW = {
  electron: S([75, 190].map(cx => `<ellipse cx="${cx}" cy="62" rx="44" ry="26" fill="none" stroke="${I}" stroke-width="1.5" stroke-dasharray="4 4"/>` + C(cx, 62, 13, '#ffe3e3', R) + T(cx, 67, '+ +', { s: 11, c: R, w: 700 })
    + [[cx - 44, 62], [cx + 22, 39]].map(([x, y]) => C(x, y, 6, '#d0ebff') + T(x, y + 4, '−', { s: 11, w: 700 })).join('')).join('')
    + C(132, 88, 6, '#d0ebff', R) + T(132, 92, '−', { s: 11, w: 700 }) + A(112, 96, 156, 96, R, 2) + T(132, 116, 'electrón libre: salta al átomo de al lado', { s: 11, c: R })
    + T(75, 14, 'átomo') + T(190, 14, 'átomo'), 124),
  circuito: S(loop(22, true) + loop(150, false) + T(72, 124, 'cerrado → luce', { w: 700, c: G }) + T(200, 124, 'abierto → no luce', { w: 700, c: R }), 130),
  conductor: S(C(70, 62, 44, '#a5d8ff') + C(70, 62, 24, '#f4a261', O) + [[62, 55], [78, 55], [70, 70], [60, 68], [80, 68], [70, 52]].map(([x, y]) => C(x, y, 5, '#f8b26a', O, 1.2)).join('')
    + L('M90 52 L140 34', I, 1.5) + T(145, 32, 'cobre: conductor', { a: 'start', w: 700, c: O }) + T(145, 46, '(electrones libres)', { a: 'start', s: 11 })
    + L('M108 80 L140 92', I, 1.5) + T(145, 92, 'plástico: aislante', { a: 'start', w: 700 }) + T(145, 106, '(te protege)', { a: 'start', s: 11 }), 124),
  sentido: S('<g transform="translate(0 16)">' + L('M40 57 V25 H120 M140 25 H220 V105 H40 V73') + batV(40, 65) + bulb(130, 25, true)
    + A(160, 12, 205, 12, R, 2.5) + A(205, 40, 160, 40, I, 2.5) + T(150, 58, 'electrones: al revés', { s: 11, w: 700 }) + '</g>'
    + T(205, 11, 'corriente: sale del +', { s: 11, c: R, w: 700 })
    + T(130, 140, 'Se dibuja del + al −. Los electrones van del − al +.', { s: 11 }), 146),
  tension: S(B(20, 18, 60, 34, '#fff') + `<rect x="22" y="28" width="56" height="22" fill="#74c0fc"/>` + B(180, 78, 60, 34, '#fff') + `<rect x="182" y="96" width="56" height="14" fill="#74c0fc"/>`
    + L('M80 46 H130 V104 H180', I, 3) + A(105, 46, 125, 46, '#1c7ed6', 2) + A(150, 104, 172, 104, '#1c7ed6', 2)
    + L('M10 36 V100', R, 2, 'stroke-dasharray="4 3"') + L('M5 36 h10 M5 100 h10', R, 2) + T(14, 122, 'diferencia de altura = tensión (V)', { a: 'start', c: R, w: 700 })
    + T(50, 12, 'arriba') + T(210, 72, 'abajo'), 130),
  corriente: S(pipe(15, 245, 45, 34) + `<rect x="15" y="46" width="230" height="32" fill="#d0ebff"/>` + pipe(15, 245, 45, 34)
    + [40, 90, 140, 190].map(x => A(x, 62, x + 28, 62, '#1c7ed6', 2.5)).join('') + T(130, 30, 'caudal: cuánta agua pasa cada segundo', { w: 700 }) + T(130, 104, 'cuántas cargas pasan cada segundo = corriente (A)', { c: R, w: 700 }), 120),
  resistencia: S(L('M15 40 H95 L115 54 H145 L165 40 H245 M15 84 H95 L115 70 H145 L165 84 H245', I, 3) + `<path d="M15 41 H95 L115 55 H145 L165 41 H245 V83 H165 L145 69 H115 L95 83 H15Z" fill="#d0ebff"/>`
    + L('M15 40 H95 L115 54 H145 L165 40 H245 M15 84 H95 L115 70 H145 L165 84 H245', I, 3) + A(40, 62, 70, 62, '#1c7ed6') + A(190, 62, 220, 62, '#1c7ed6')
    + T(130, 26, 'estrechamiento', { w: 700 }) + T(130, 108, 'lo que frena el paso = resistencia (Ω)', { c: R, w: 700 }), 118),
  prefijos: S(blk(20, 14, 60, 30, 'kW', '#fff3bf', 14) + blk(180, 14, 60, 30, 'W', '#fff3bf', 14) + A(84, 24, 176, 24, G) + T(130, 18, '× 1.000', { c: G, w: 700 }) + A(176, 38, 84, 38, R) + T(130, 54, '÷ 1.000', { c: R, w: 700 })
    + blk(20, 72, 60, 30, 'A', '#e7f5ff', 14) + blk(180, 72, 60, 30, 'mA', '#e7f5ff', 14) + A(84, 82, 176, 82, G) + T(130, 76, '× 1.000', { c: G, w: 700 }) + A(176, 96, 84, 96, R) + T(130, 112, '÷ 1.000', { c: R, w: 700 }), 120),
  polimetro: S(B(70, 4, 120, 140, '#ffd43b', I, 12) + B(84, 11, 92, 24, '#e9f5db', I, 4) + T(130, 29, '12,0', { s: 17, w: 700 })
    + C(130, 70, 16, '#495057') + L('M130 70 L130 56', '#fff', 3)
    + T(130, 50, 'V⎓', { s: 9, w: 700 }) + T(106, 62, 'V~', { s: 9, w: 700 }) + T(154, 62, 'Ω', { s: 10, w: 700 }) + T(108, 88, '🔊', { s: 9 }) + T(152, 88, 'A', { s: 10, w: 700 })
    + C(95, 116, 6, R, I, 2) + C(130, 116, 6, '#111', I, 2) + C(165, 116, 6, R, I, 2) + T(95, 106, 'A', { s: 9, w: 700 }) + T(130, 106, 'COM', { s: 9, w: 700 }) + T(165, 106, 'VΩ', { s: 9, w: 700 })
    + L('M130 122 Q118 158 40 160', '#111', 3) + L('M165 122 Q178 158 220 160', R, 3)
    + T(36, 152, 'negra → COM', { s: 11, w: 700 }) + T(226, 152, 'roja → VΩ', { s: 11, c: R, w: 700 }), 168),
  ohm: S(L('M130 8 L58 118 H202 Z', I, 3) + L('M94 63 H166 M130 63 V118', I, 2.5) + T(130, 52, 'V', { s: 28, w: 700, c: R }) + T(104, 104, 'I', { s: 24, w: 700 }) + T(156, 104, 'R', { s: 24, w: 700 })
    + T(30, 30, 'V = I × R', { s: 11, w: 700 }) + T(30, 46, 'I = V ÷ R', { s: 11, w: 700 }) + T(30, 62, 'R = V ÷ I', { s: 11, w: 700 }) + T(130, 134, 'tapa con el dedo la que buscas', { s: 11, c: R }), 140),
  amperimetro: S(L('M40 57 V25 H120 M140 25 H220 V105 H150 M110 105 H40 V73') + batV(40, 65) + bulb(130, 25, true) + C(130, 105, 16, '#ffd43b') + T(130, 110, 'A', { s: 15, w: 700 })
    + T(130, 130, 'el polímetro, metido en el camino:', { s: 11, c: R, w: 700 }) + T(130, 144, 'toda la corriente pasa por dentro', { s: 11, c: R }), 150),
  serie: S(L('M10 50 H54 M86 50 H134 M166 50 H250') + res(70, 50, 'R1') + res(150, 50, 'R2') + C(10, 50, 3, I) + C(250, 50, 3, I)
    + T(130, 92, 'R = R1 + R2', { s: 16, w: 700, c: R }) + T(130, 114, 'una detrás de otra: un solo camino', { s: 11 }), 122),
  paralelo: S(L('M10 62 H70 M190 62 H250 M70 30 V94 M190 30 V94 M70 30 H114 M146 30 H190 M70 94 H114 M146 94 H190') + res(130, 30, 'R1') + res(130, 94, 'R2') + C(70, 62, 3, I, I) + C(190, 62, 3, I, I)
    + A(30, 54, 58, 54, R, 2) + T(130, 62, 'dos caminos', { s: 11, c: R }) + T(130, 124, 'la corriente se reparte', { s: 11 }), 130),
  pilas: S(cell(10, 30) + cell(76, 30) + L('M10 70 H142', R, 2) + L('M10 64 v12 M142 64 v12', R, 2) + T(76, 90, 'en serie: 1,5 + 1,5 = 3 V', { s: 11, w: 700, c: R })
    + cell(170, 14) + cell(170, 60) + L('M166 25 H160 V71 H166', I, 2.5) + L('M236 25 H246 V71 H236', I, 2.5) + T(208, 104, 'en paralelo: 1,5 V', { s: 11, w: 700, c: G }) + T(208, 118, 'pero duran más', { s: 11, c: G }), 124),
  cortocircuito: S(L('M40 57 V25 H220 V105 H40 V73') + batV(40, 65) + bulb(220, 65, false) + L('M220 25 V51 M220 79 V105', I, 2.5)
    + L('M120 25 V105', R, 4) + T(168, 60, '⚡ atajo sin', { s: 12, c: R, w: 700 }) + T(168, 75, 'resistencia', { s: 12, c: R, w: 700 }) + T(130, 124, 'casi 0 Ω → corriente enorme → calor', { s: 11, c: R, w: 700 }), 130),
  continua: S(axes() + L('M24 35 H240', R, 3) + T(150, 28, '+1,5 V todo el rato', { s: 11, c: R, w: 700 }) + T(140, 92, 'siempre hacia el mismo lado', { s: 11, c: R, w: 700 }) + T(140, 108, 'pilas, baterías, USB', { s: 11 }), 118),
  alterna: S(axes() + sine(40, 3) + T(130, 118, 'sube, baja y cambia de sentido sin parar', { s: 11, c: O, w: 700 }), 124),
  frecuencia: S(axes() + sine(40, 2) + L('M24 112 H132', R, 2) + L('M24 106 v12 M132 106 v12', R, 2) + T(78, 126, '1 ciclo = 1/50 s = 20 ms', { s: 11, c: R, w: 700 }) + T(196, 118, '50 ciclos', { s: 11 }) + T(196, 130, 'cada segundo', { s: 11 }), 134),
  eficaz: S(axes() + sine(42, 2) + L('M24 23 H244', R, 1.5, 'stroke-dasharray="5 4"') + T(244, 18, 'pico ≈ 325 V', { s: 11, c: R, a: 'end', w: 700, h: 1 })
    + L('M24 35 H244', G, 2.5) + T(244, 49, '230 V eficaces', { s: 11, c: G, a: 'end', w: 700, h: 1 }) + T(130, 124, 'calienta igual que 230 V de continua', { s: 11 }), 128),
  transporte: S(blk(4, 40, 46, 36, ['central'], '#fff3bf', 10) + blk(62, 44, 34, 28, ['↑'], '#e7f5ff', 14) + L('M96 58 H164', R, 4) + blk(164, 44, 34, 28, ['↓'], '#e7f5ff', 14) + blk(210, 40, 46, 36, ['barrio'], '#ebfbee', 10)
    + L('M50 58 H62 M198 58 H210') + T(130, 48, 'alta tensión', { s: 11, c: R, w: 700 }) + T(130, 80, 'poca corriente', { s: 11, c: R }) + T(79, 92, 'sube', { s: 10 }) + T(181, 92, 'baja', { s: 10 })
    + T(130, 116, 'menos corriente → casi no se pierde nada', { s: 11, w: 700 }), 122),
  red: S(blk(2, 8, 50, 34, 'central', '#fff3bf', 10) + A(52, 25, 64, 25) + blk(64, 8, 58, 34, ['alta', 'tensión'], '#ffe3e3', 10) + A(122, 25, 134, 25) + blk(134, 8, 58, 34, ['transfor.', 'barrio'], '#e7f5ff', 10) + A(192, 25, 204, 25) + blk(204, 8, 54, 34, ['caja', 'general'], '#ebfbee', 10)
    + L('M240 42 V62 H60', R, 3) + L('M222 42 V80 H60', '#1c7ed6', 3) + B(20, 52, 40, 40, '#fff', I, 8) + C(33, 72, 4, '#111', I, 1) + C(47, 72, 4, '#111', I, 1)
    + T(140, 58, 'fase: trae la tensión', { s: 11, c: R, w: 700 }) + T(140, 96, 'neutro: por aquí vuelve', { s: 11, c: '#1c7ed6', w: 700 }) + T(40, 106, 'tu enchufe', { s: 10 }), 112),
  cuadro: S(B(6, 10, 248, 82, '#f1f3f5', I, 6) + [['IGA', 14, 34, '#ffd43b'], ['ID', 54, 34, '#74c0fc'], ['C1', 98, 22], ['C2', 128, 22], ['C3', 158, 22], ['C4', 188, 22], ['C5', 218, 22]].map(([t, x, w, f = '#fff']) => B(x, 22, w, 52, f, I, 3, 2) + B(x + w / 2 - 4, 34, 8, 16, '#495057', I, 2, 1) + T(x + w / 2, 68, t, { s: 10, w: 700 })).join('')
    + T(31, 106, 'general', { s: 10 }) + T(71, 106, 'personas', { s: 10 }) + T(168, 106, 'PIA: un circuito cada uno', { s: 10 }) + T(130, 122, 'IGA y PIA protegen los cables · el ID, a las personas', { s: 10, c: R }), 128),
  energia: S(A(30, 104, 248, 104, I, 1.5) + A(30, 108, 30, 8, I, 1.5) + `<rect x="31" y="40" width="150" height="63" fill="#ffe066" opacity=".8"/>` + L('M30 40 H181 V104', R, 2.5)
    + T(106, 78, '2 kW × 1,5 h = 3 kWh', { s: 13, w: 700 }) + T(36, 36, '2 kW', { s: 10, a: 'start' }) + T(181, 120, '1,5 h', { s: 10 }) + T(246, 120, 'tiempo', { s: 10, a: 'end' }) + T(38, 14, 'potencia', { s: 10, a: 'start' })
    + T(200, 60, 'área =', { s: 11, a: 'start' }) + T(200, 74, 'energía', { s: 11, a: 'start', w: 700 }), 124),
  contador: S(B(60, 8, 140, 104, '#f8f9fa', I, 10) + B(74, 22, 112, 30, '#e9f5db', I, 4) + T(130, 43, '0 4 5 2 1,3', { s: 16, w: 700 }) + T(130, 68, 'kWh', { s: 12, w: 700 }) + C(130, 92, 5, R, R)
    + T(130, 126, 'gastado = lectura final − lectura inicial', { s: 11, c: R, w: 700 }), 132),
  fuente: S(blk(4, 44, 50, 34, ['230 V ~'], '#ffe3e3', 11) + A(54, 61, 88, 61) + blk(88, 32, 76, 58, ['FUENTE', 'ATX'], '#ffd43b', 12)
    + A(164, 44, 192, 24) + A(164, 61, 192, 61) + A(164, 78, 192, 98) + T(222, 28, '12 V ⎓', { s: 12, w: 700, c: '#e67700' }) + T(222, 65, '5 V ⎓', { s: 12, w: 700, c: R }) + T(222, 102, '3,3 V ⎓', { s: 12, w: 700, c: O }), 122),
  railes: S([['12 V', '#fcc419', 'CPU y gráfica'], ['5 V', '#e03131', 'USB'], ['3,3 V', '#fd7e14', 'SSD M.2'], ['5VSB', '#7048e8', 'también en reposo'], ['masa', '#111', 'la vuelta (0 V)']].map(([v, c, t], i) =>
    L(`M10 ${16 + i * 24} H90`, c, 6) + T(98, 20 + i * 24, v, { s: 12, a: 'start', w: 700 }) + T(146, 20 + i * 24, t, { s: 11, a: 'start' })).join(''), 128),
  pson: S(L('M20 36 H150', G, 6) + T(20, 24, 'verde · PS_ON', { s: 12, a: 'start', w: 700, c: G }) + A(150, 36, 190, 36, I, 2) + L('M200 26 V46 M194 46 h12 M197 50 h6', I, 2) + T(150, 62, 'la placa lo une a masa → ¡arranca!', { s: 11 })
    + L('M20 96 H150', '#868e96', 6) + T(20, 84, 'gris · PWR_OK', { s: 12, a: 'start', w: 700, c: '#495057' }) + A(150, 96, 110, 96, I, 2) + T(150, 120, 'la fuente avisa: «tensiones estables»', { s: 11 }), 126),
  tolerancia: S(A(14, 70, 250, 70, I, 1.5) + `<rect x="68" y="56" width="124" height="28" fill="#b2f2bb" opacity=".8"/>` + [[68, '11,40'], [130, '12,00'], [192, '12,60']].map(([x, t]) => L(`M${x} 62 V78`, I, 2) + T(x, 98, t, { s: 11, w: 700 })).join('')
    + T(130, 46, '12 V ± 5 %: bien', { s: 12, c: G, w: 700 }) + T(36, 50, 'mal', { s: 12, c: R, w: 700 }) + T(226, 50, 'mal', { s: 12, c: R, w: 700 }) + T(130, 120, '5 % de 12 V = 0,60 V', { s: 11 }), 126),
  eficiencia: S(`<path d="M10 30 H250 V78 H10Z" fill="#ffe066" stroke="${I}" stroke-width="2"/>` + `<path d="M10 78 H96 Q112 78 112 94 V120 H102 V96 Q102 86 92 86 H10Z" fill="#ffa8a8" stroke="${I}" stroke-width="2"/>`
    + T(60, 58, 'enchufe 100 W', { s: 12, w: 700 }) + T(205, 58, 'al PC: 90 W', { s: 12, w: 700 }) + T(160, 112, 'calor: 10 W', { s: 12, c: R, w: 700 }) + T(130, 18, 'rendimiento 90 %', { s: 11, c: G, w: 700 }), 126),
  magnetica: S(A(30, 108, 248, 108, I, 1.5) + A(30, 112, 30, 8, I, 1.5) + L('M40 18 Q70 70 150 84 V104 H240', R, 3) + L('M150 10 V104', I, 1, 'stroke-dasharray="4 4"')
    + T(50, 88, 'térmica: salta', { s: 11, a: 'start', w: 700 }) + T(50, 101, 'despacio', { s: 11, a: 'start' }) + T(156, 30, 'magnética:', { s: 11, a: 'start', w: 700, c: R }) + T(156, 43, 'al instante', { s: 11, a: 'start', c: R })
    + T(36, 14, 'tiempo en saltar', { s: 10, a: 'start' }) + T(244, 124, 'corriente', { s: 10, a: 'end' }) + T(150, 124, '≈ 10 × In', { s: 10 }), 128),
  continuidad: S(B(14, 34, 56, 70, '#ffd43b', I, 8) + B(22, 42, 40, 18, '#e9f5db', I, 3) + T(42, 56, '0,2', { s: 11, w: 700 }) + T(42, 86, '🔊', { s: 16 }) + L('M42 104 Q60 124 110 110', '#111', 2.5) + L('M60 104 Q120 30 200 62', R, 2.5)
    + L('M110 110 H200 V62', '#e67700', 4) + T(160, 126, 'cable sano: pita', { s: 11, c: G, w: 700 }) + T(176, 30, '¡piii!', { s: 14, c: R, w: 700 }), 130),
  piacable: S([[1.5, 10, 30, 6], [2.5, 16, 85, 8], [4, 20, 145, 10], [6, 25, 210, 12]].map(([s, a, x, r]) => C(x, 48, r + 8, '#a5d8ff') + C(x, 48, r, '#f4a261', O) + T(x, 84, `${String(s).replace('.', ',')} mm²`, { s: 11, w: 700 }) + T(x, 104, `PIA ${a} A`, { s: 11, c: R, w: 700 })).join('')
    + T(130, 124, 'más grueso el cable → PIA más grande', { s: 11 }), 128),
  tierra: S(B(30, 10, 70, 70, '#e9ecef', I, 6) + C(65, 45, 20, '#a5d8ff') + T(65, 98, 'carcasa de metal', { s: 10 }) + L('M100 60 H160 V108', G, 5) + L('M100 60 H160 V108', Y, 5, 'stroke-dasharray="7 7"')
    + L('M10 108 H250', '#8a6a3e', 3) + L('M150 108 V126 M160 108 V126 M170 108 V126', I, 3) + T(210, 70, 'cable de tierra', { s: 11, w: 700, c: G }) + T(210, 84, 'a las picas', { s: 11 })
    + T(40, 122, 'suelo', { s: 10 }), 130),
  colores: S([['fase', '#8a5a2b', 0], ['neutro', '#1c7ed6', 0], ['tierra', G, 1]].map(([t, c, gy], i) => L(`M20 ${26 + i * 34} H170`, c, 10) + (gy ? L(`M20 ${26 + i * 34} H170`, '#ffd43b', 10, 'stroke-dasharray="10 10"') : '') + T(182, 31 + i * 34, t, { s: 14, a: 'start', w: 700, c })).join(''), 110),
  diferencial: S(B(100, 18, 60, 88, '#74c0fc', I, 6) + T(130, 66, 'ID', { s: 18, w: 700 }) + A(20, 38, 96, 38, R, 3) + T(58, 30, 'va 5,000 A', { s: 11, c: R, w: 700 }) + A(96, 86, 20, 86, '#1c7ed6', 3) + T(58, 106, 'vuelve 4,960 A', { s: 11, c: '#1c7ed6', w: 700 })
    + L('M160 38 H240 M160 86 H240') + T(205, 60, 'faltan 40 mA', { s: 12, c: R, w: 700 }) + T(205, 75, '→ ¡salta!', { s: 12, c: R, w: 700 }), 120),
  seguridad: S(blk(2, 30, 78, 58, ['1', 'CORTA', 'en el cuadro'], '#ffe3e3', 10) + A(80, 59, 90, 59) + blk(90, 30, 80, 58, ['2', 'COMPRUEBA', 'sin tensión'], '#fff3bf', 10) + A(170, 59, 180, 59) + blk(180, 30, 78, 58, ['3', '¿DUDAS?', 'electricista'], '#d3f9d8', 10)
    + T(130, 112, 'siempre en este orden', { s: 11, c: R, w: 700 }), 120),
  sai: S(blk(2, 46, 46, 30, ['red ~'], '#ffe3e3', 10) + A(48, 61, 58, 61) + blk(58, 46, 50, 30, ['cargador'], '#e7f5ff', 10) + A(108, 61, 118, 61) + blk(118, 40, 44, 42, ['batería'], '#ffe066', 10) + A(162, 61, 172, 61) + blk(172, 46, 50, 30, ['inversor'], '#e7f5ff', 10) + A(222, 61, 232, 61) + blk(232, 46, 26, 30, ['PC'], '#ebfbee', 10)
    + T(85, 34, '~ → ⎓', { s: 11, w: 700 }) + T(197, 34, '⎓ → ~', { s: 11, w: 700 }) + T(130, 106, 'si se va la luz, la batería sigue alimentando el PC', { s: 11, c: R, w: 700 }), 116),
  inversor: S(blk(10, 40, 60, 40, ['12 V ⎓'], '#ffe066', 12) + A(70, 60, 96, 60) + blk(96, 36, 70, 48, ['INVERSOR'], '#e7f5ff', 11) + A(166, 60, 190, 60) + blk(190, 40, 60, 40, ['230 V ~'], '#ffe3e3', 12) + T(130, 108, 'lo contrario que la fuente del PC', { s: 11 }), 116),
  bateriawh: S(B(20, 34, 80, 46, '#ffe066', I, 4) + T(60, 56, '12 V', { s: 13, w: 700 }) + T(60, 72, '9 Ah', { s: 11 }) + B(128, 34, 80, 46, '#ffe066', I, 4) + T(168, 56, '12 V', { s: 13, w: 700 }) + T(168, 72, '9 Ah', { s: 11 }) + L('M100 57 H128', R, 3)
    + T(92, 28, '+', { s: 14, c: R, w: 700 }) + T(136, 28, '−', { s: 14, w: 700 }) + T(114, 104, 'en serie: 24 V y 9 Ah → 24 × 9 = 216 Wh', { s: 11, c: R, w: 700 }), 116),
  solar: S(C(24, 22, 12, '#ffe066', Y) + [0, 1, 2, 3].map(i => B(44 + i * 36, 30, 30, 44, '#1c3d8f', I, 2) + L(`M${44 + i * 36} 52 h30 M${59 + i * 36} 30 v44`, '#74c0fc', 1)).join('') + L('M74 52 H80 M110 52 H116 M146 52 H152', R, 2.5)
    + A(188, 52, 204, 52) + blk(204, 36, 52, 32, ['inversor'], '#e7f5ff', 10) + T(116, 92, 'en serie: suman tensión (⎓)', { s: 11, w: 700 }) + T(230, 86, '→ 230 V ~', { s: 11, c: R, w: 700 }) + T(130, 116, 'de noche: 0', { s: 11 }), 122),
};
