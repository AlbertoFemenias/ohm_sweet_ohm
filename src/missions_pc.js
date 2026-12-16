// Capítulo 5 · El corazón del PC: la fuente ATX.
import { pick, fmt, fmtN } from './util.js';
import { ATX_PINS } from './bench.js';
import { msg, lola, img, card, goal, ask, fill, unlock, baseHouse } from './mlib.js';

const V = 230;
const tx = (t, c = '#111') => `font-family="Space Grotesk,sans-serif" font-weight="700" font-size="${t}" fill="${c}"`;
const fn = t => (t && t[0] === 'p' ? ATX_PINS[+t.slice(1)] : null);
const NOM = { '12': 12, '5': 5, '33': 3.3 };
const RAIL = { '12': '12 V (amarillo)', '5': '5 V (rojo)', '33': '3,3 V (naranja)' };

export const DRAW_PC = {
  pc: `<svg viewBox="0 0 200 110"><rect x="60" y="6" width="80" height="100" rx="6" fill="#15151c" stroke="#111" stroke-width="4"/><rect x="68" y="70" width="64" height="28" rx="3" fill="#343a40"/><circle cx="100" cy="84" r="10" fill="none" stroke="#adb5bd" stroke-width="3"/><path d="M68 20 h64 M68 30 h64" stroke="#ff3df2" stroke-width="3"/><path d="M140 84 Q170 84 175 60" stroke="#111" stroke-width="5" fill="none"/><text x="10" y="40" ${tx(18, '#fab005')}>12 V</text><text x="10" y="62" ${tx(18, '#e03131')}>5 V</text><text x="10" y="84" ${tx(18, '#f76707')}>3,3 V</text></svg>`,
  probador: `<svg viewBox="0 0 200 110"><rect x="20" y="30" width="160" height="60" rx="8" fill="#f1f3f5" stroke="#111" stroke-width="4"/>${['#f76707', '#f76707', '#212529', '#e03131', '#212529', '#e03131', '#212529', '#adb5bd', '#9c36b5', '#fab005', '#fab005', '#f76707'].map((c, i) => `<rect x="${29 + i * 12}" y="40" width="9.5" height="16" fill="${c}"/>`).join('')}${['#f76707', '#1c7ed6', '#212529', '#2f9e44', '#212529', '#212529', '#212529', '#fff', '#e03131', '#e03131', '#e03131', '#212529'].map((c, i) => `<rect x="${29 + i * 12}" y="62" width="9.5" height="16" fill="${c}" stroke="#111" stroke-width=".5"/>`).join('')}<text x="100" y="22" text-anchor="middle" ${tx(14)}>¿12 V, 5 V, 3,3 V?</text></svg>`,
};

export const MISSIONS_PC = {
  // ============ 6 · ¿Qué come mi PC? ============
  6: {
    level: '5', title: '¿Qué come mi PC?', who: 'iker', draw: 'pc', concept: 'La fuente ATX: de 230 V~ a 12, 5 y 3,3 V⎓',
    gen: () => ({}),
    card: () => ({ title: 'La fuente de alimentación (ATX)', html: `<p>Las piezas del PC no pueden usar los 230 V de alterna del enchufe: necesitan <b>continua</b> y a tensiones bajas. La <b>fuente de alimentación</b> (fuente ATX) hace esa conversión.</p><p>Da tres tensiones principales, los <b>raíles</b>: <b>12 V</b> (amarillo) para lo que más consume, como la CPU, la gráfica, los ventiladores y los motores; <b>5 V</b> (rojo) para USB y discos; y <b>3,3 V</b> (naranja) para la memoria y los SSD M.2.</p><p>Los vatios que pone en la fuente (por ejemplo, 750 W) son lo <b>máximo</b> que puede dar, no lo que gasta: el PC pide solo lo que necesita en cada momento.</p>` }),
    slots: v => ({ I_C2: { label: 'Amperios del C2 con el PC encendido', src: { meter: 'C2', when: c => c.sim.working('pc') }, unit: 'A', d: 2 } }),
    locked: ['pc'],
    setup(v, sim) { baseHouse(sim); },
    steps: v => [
      img('pc'),
      msg('¡Hola de nuevo! 🎮 Me he montado un PC gamer. Por dentro hay una caja con un ventilador que pone 750 W… y mi primo dice que eso es lo que gasta siempre. ¿Es verdad?'),
      msg('Y otra: ¿por qué de esa caja salen tantos cables de colores?'),
      lola('Esa caja es la fuente de alimentación. Te mando un apunte y luego lo vemos en el banco.'),
      card(),
      { t: 'bench', puzzle: 'railes', text: 'En el banco: lleva cada componente a su raíl de la fuente', tasks: [
        { id: 'rl', text: 'Coloca los 6 componentes', test: r => Object.keys(r.st.placed || {}).length === 6 },
      ] },
      ask({ q: '¿Qué hace la fuente de alimentación del PC?', kind: 'choice', options: ['Guarda electricidad en una batería por si se va la luz', 'Convierte la alterna de 230 V en continua de 12, 5 y 3,3 V', 'Convierte la continua de 230 V en alterna de 12, 5 y 3,3 V'], correct: 1, hints: ['Acuérdate del cargador del móvil: hace algo parecido.'], ok: 'Ah, ¡como un cargador gigante!' }),
      ask({ q: '¿Qué raíl alimenta lo que más consume, como la CPU y la gráfica?', kind: 'choice', options: ['3,3 V', '5 V', '12 V'], correct: 2, hints: ['Míralo en el banco: ¿dónde pusiste la gráfica?'], ok: 'Los 12 V son los que más trabajan.' }),
      unlock('pc'),
      msg('Vale, pero ¿cuánto gasta de verdad? Mi PC es como el tuyo del dormitorio.'),
      goal('Enciende el PC del dormitorio y apunta los amperios del C2 en la pantalla del cuadro (E)', c => c.slots.I_C2 != null),
      ask({ q: '¿Cuántos vatios pide de verdad? Multiplica 230 × los amperios del C2.', kind: 'num', answer: c => V * c.sv.I_C2, tol: 'rel2', unit: 'W', needs: ['I_C2'], hints: ['P = V × I.', '230 × lo que marca el C2. Incluye también los 10 W del router, que va por el mismo circuito.'], ok: '¡Mucho menos de 750 W! Mi primo, KO 🥊' }),
      goal('Apaga el PC', c => !c.sim.appl.pc.on),
      ask({ final: true, q: 'Entonces, ¿qué significan los 750 W de la fuente?', kind: 'choice', options: ['Lo que gasta el PC siempre que está encendido', 'Lo máximo que puede dar; el PC pide solo lo que necesita', 'Lo que gasta en una hora: 750 Wh cada hora de uso'], correct: 1, hints: ['¿Cuánto has medido tú con el PC encendido?'], ok: '¡Entendido! Gracias, crack 🙌' }),
    ],
    real: 'Una fuente ATX no se abre nunca: por dentro tiene condensadores que guardan tensión peligrosa aunque esté desenchufada.',
  },

  // ============ 62 · El probador de fuentes ============
  62: {
    level: '5', title: 'El probador de fuentes', who: 'iker', draw: 'probador', concept: '5VSB, PS_ON y la tolerancia del ±5 %',
    gen(r) {
      const bad = pick(r, ['12', '5', '33']);
      const ok = n => +(n * (1 + (r() - 0.5) * 0.03)).toFixed(2); // ±1,5 %
      const f = { name: 'Fuente de Iker', '12': ok(12), '5': ok(5), '33': ok(3.3), sb: ok(5), ok: false };
      f[bad] = +(NOM[bad] * (1 - 0.08 - r() * 0.05)).toFixed(2); // 8 % a 13 % por debajo
      return { bad, fuentes: { A: f } };
    },
    card: () => ({ title: 'Probar una fuente ATX', html: `<p>El <b>probador de fuentes</b> se conecta al conector de 24 pines y deja medir cada cable con el polímetro, con la fuente cerrada. La punta negra va a un cable negro (masa).</p><p><b>5VSB</b> (morado): 5 V que hay <b>aunque el PC esté apagado</b>, siempre que la fuente esté enchufada (y con su interruptor de atrás en I). Con ellos, la placa vigila el botón de encendido y, al pulsarlo, despierta a la fuente. Es el modo de espera o <i>standby</i> (SB).</p><p><b>PS_ON</b> (verde): cuando la placa lo une con masa (al pulsar el botón), la fuente enciende los raíles de 12, 5 y 3,3 V. El probador hace lo mismo.</p><p><b>Tolerancia</b>: la norma ATX admite ±5 %. Por ejemplo, el de 12 V vale entre 11,40 y 12,60 V. Si un raíl se sale, el PC se cuelga o se apaga solo.</p>` }),
    slots: v => ({
      SB: { label: '5VSB con el probador apagado', src: { bench: 1 }, unit: 'V', d: 2 },
      V12off: { label: '12 V con el probador apagado', src: { bench: 1 }, unit: 'V', d: 2 },
      V12: { label: 'Raíl de 12 V', src: { bench: 1 }, unit: 'V', d: 2 },
      V5: { label: 'Raíl de 5 V', src: { bench: 1 }, unit: 'V', d: 2 },
      V33: { label: 'Raíl de 3,3 V', src: { bench: 1 }, unit: 'V', d: 2 },
    }),
    setup(v, sim) { baseHouse(sim); },
    steps(v) {
      const vdc = r => r.mode === 'VDC' && r.jack === 'V' && fn(r.black) === 'gnd';
      const sl = { '12': 'V12', '5': 'V5', '33': 'V33' };
      return [
        img('probador'),
        msg('SOS 😭 Mi PC se apaga solo cuando juego. Lola dice que puede ser la fuente. Te la he dejado en el banco del lavadero con su probador.'),
        lola('Con la fuente se mide, no se abre. Te mando cómo funciona el probador.'),
        card(),
        { t: 'bench', puzzle: 'atx', text: 'En el banco: mide la fuente de Iker en el probador (negra siempre a un cable negro)', tasks: [
          { id: 'sb', text: 'Probador APAGADO: mide el morado (5VSB, pin 9)', slot: 'SB', test: r => vdc(r) && !r.st.on && fn(r.red) === 'sb' },
          { id: 'off', text: 'Probador APAGADO: mide un amarillo (12 V, pin 10 u 11)', slot: 'V12off', test: r => vdc(r) && !r.st.on && fn(r.red) === '12' },
          { id: '12', text: 'Enciende el probador y mide un amarillo (12 V)', slot: 'V12', test: r => vdc(r) && r.st.on && fn(r.red) === '12' },
          { id: '5', text: 'Mide un rojo (5 V)', slot: 'V5', test: r => vdc(r) && r.st.on && fn(r.red) === '5' },
          { id: '33', text: 'Mide un naranja (3,3 V)', slot: 'V33', test: r => vdc(r) && r.st.on && fn(r.red) === '33' },
        ] },
        ask({ q: 'Con el probador apagado, solo el cable morado tenía tensión. ¿Por qué?', kind: 'choice', options: ['Porque está roto y deja escapar tensión sin ningún control', 'Es el 5VSB: 5 V de reposo para que la placa vigile el botón', 'Porque el morado es masa, y la masa siempre tiene 5 V'], correct: 1, needs: ['SB', 'V12off'], hints: ['Con el PC apagado, ¿quién está pendiente de que pulses el botón de encendido? Algo tiene que seguir alimentado.'], ok: '¡Por eso el PC «apagado» sigue gastando un poquito!' }),
        ask({ q: '¿Qué hace el probador cuando lo enciendes?', kind: 'choice', options: ['Une el verde (PS_ON) a masa, como la placa al pulsar el botón', 'Mete 230 V por el cable verde para despertar la fuente', 'Carga una batería interna que alimenta los raíles'], correct: 0, needs: ['V12'], hints: ['Míralo en el apunte (H): el cable verde.'], ok: 'Exacto: PS_ON a masa = fuente encendida.' }),
        ask({ q: 'Con la tolerancia ATX de ±5 %, ¿entre qué valores tiene que estar el raíl de 5 V?', kind: 'choice', options: ['Entre 4,75 y 5,25 V', 'Entre 4,95 y 5,05 V', 'Entre 4 y 6 V'], correct: 0, hints: ['El 5 % de 5 V es 0,25 V.'], ok: 'Bien calculado.' }),
        ask({ q: '¿Qué raíl de la fuente de Iker está fuera de tolerancia?', kind: 'choice', options: [RAIL['12'], RAIL['5'], RAIL['33'], 'Ninguno: está bien'], correct: ['12', '5', '33'].indexOf(v.bad), needs: ['V12', 'V5', 'V33'], hints: ['12 V: de 11,40 a 12,60; 5 V: de 4,75 a 5,25; 3,3 V: de 3,14 a 3,47.', 'Compara cada medida de la pizarra con su margen.'], ok: '¡Ahí está el culpable!' }),
        ask({ q: `¿Cuántos voltios le faltan a ese raíl para llegar a sus ${fmtN(NOM[v.bad])} V?`, kind: 'num', answer: c => NOM[v.bad] - c.sv[sl[v.bad]], tol: 'rel2', unit: 'V', needs: [sl[v.bad]], hints: ['Tensión nominal − tensión medida.'], ok: 'Demasiado: con la gráfica a tope, se cae y el PC se apaga.' }),
        ask({ final: true, q: '¿Qué le dices a Iker?', kind: 'choice', options: ['Que abra la fuente y cambie el condensador del raíl que falla', 'Que cambie la fuente entera: está fuera de tolerancia y no se abre', 'Que la pruebe en otro enchufe: el raíl bajo será culpa de la red de casa'], correct: 1, hints: ['¿Se abre una fuente?'], ok: 'Fuente nueva pedida. ¡Mil gracias! 🙏' }),
      ];
    },
    real: 'Las fuentes se prueban con un probador, sin abrirlas y sin trucos con clips. Por dentro guardan tensiones peligrosas aunque estén desenchufadas.',
  },

  // ============ 63 · Cada cable a su sitio ============
  63: {
    level: '5', title: 'Cada cable a su sitio', who: 'iker', draw: 'pc', concept: 'Conectores: 24 pines, EPS, PCIe y SATA',
    gen: () => ({}),
    card: () => ({ title: 'Los conectores de la fuente', html: `<p><b>24 pines (20+4)</b>: el grande, a la placa base. Lleva todos los raíles, el 5VSB y el PS_ON.</p><p><b>EPS 4+4 pines</b>: a la CPU, arriba a la izquierda de la placa. 12 V.</p><p><b>PCIe 6+2 pines</b>: a la tarjeta gráfica. También 12 V. Se parece al EPS, pero <b>no son iguales</b>.</p><p><b>SATA</b>: plano y en forma de L, para discos y SSD SATA.</p><p><b>Molex</b>: antiguo, para ventiladores y aparatos viejos.</p><p class="tip">Un conector bien elegido entra sin forzar. Si hay que apretar mucho, no es el suyo.</p>` }),
    setup(v, sim) { baseHouse(sim); },
    steps: v => [
      img('pc'),
      msg('¡Fuente nueva! 📦 Pero viene con un montón de cables y me da miedo enchufar alguno mal y quemarlo todo.'),
      lola('Hace bien en tener miedo: el EPS y el PCIe se parecen mucho. Apunte, y al banco.'),
      card(),
      { t: 'bench', puzzle: 'conectores', text: 'En el banco: conecta cada cable de la fuente en su sitio', tasks: [
        { id: 'cn', text: 'Conecta los 4 conectores que hacen falta', test: r => Object.keys(r.st.done || {}).length === 4 },
      ] },
      ask({ q: '¿Qué conector alimenta la CPU?', kind: 'choice', options: ['El PCIe 6+2 pines', 'El EPS 4+4 pines', 'El SATA'], correct: 1, hints: ['Míralo en el apunte (H).'], ok: 'Apuntado.' }),
      ask({ q: 'Un conector no entra a la primera. ¿Qué haces?', kind: 'choice', options: ['Apretar más fuerte: los conectores nuevos van duros', 'No forzar: mirar su forma y sus pines y buscar su sitio', 'Cortar la pestaña de plástico, que solo es para el transporte'], correct: 1, hints: ['Lo dice la última línea del apunte.'], ok: 'Bien. Forzar es la forma más rápida de quemar algo.' }),
      ask({ q: 'El Molex no iba en ningún sitio. ¿Para qué sirve?', kind: 'choice', options: ['Para la gráfica moderna, como ayuda al conector PCIe', 'Conector antiguo, para ventiladores y aparatos viejos', 'Para la placa base, si no llega el conector de 24 pines'], correct: 1, hints: ['El banco te lo dijo al intentar ponerlo.'], ok: 'Pues se queda recogido con una brida.' }),
      ask({ final: true, q: '¿Qué tensión llevan sobre todo el EPS de la CPU y el PCIe de la gráfica?', kind: 'choice', options: ['3,3 V', '5 V', '12 V'], correct: 2, hints: ['Lo que más consume va por el raíl…'], ok: '¡Montado y funcionando! 🎉' }),
    ],
    real: 'Antes de conectar o desconectar nada dentro del PC, se apaga y se desenchufa de la pared.',
  },

  // ============ 64 · ¿Qué fuente compro? ============
  64: {
    level: '5', title: '¿Qué fuente compro?', who: 'iker', draw: 'pc', concept: 'Margen del 30 % y rendimiento (80 PLUS)',
    gen(r) {
      const cpu = pick(r, [65, 105, 125, 170]), gpu = pick(r, [160, 220, 285, 320]), rest = pick(r, [60, 70, 80]);
      const T = cpu + gpu + rest, need = T * 1.3;
      const opts = [450, 550, 650, 750, 850], best = opts.find(o => o >= need);
      const Pdc = Math.round(T * 0.8 / 10) * 10, eff = 0.9;
      return { cpu, gpu, rest, T, need, opts, best, Pdc, eff };
    },
    card: () => ({ title: 'Elegir una fuente', html: `<p>1. Suma lo que consume cada pieza a tope.</p><p>2. Añade un <b>30 % de margen</b> (× 1,3): la fuente trabaja más fresca y aguanta los picos.</p><p>3. Elige la primera fuente que llegue a esa cifra.</p><p><b>Rendimiento</b>: ninguna fuente convierte el 100 %. Una 80 PLUS Gold aprovecha un 90 %: para dar 450 W a las piezas, pide al enchufe 450 ÷ 0,9 = 500 W. Los 50 W que faltan se convierten en calor dentro de la fuente.</p><p class="tip">Lo que pide al enchufe = lo que da a las piezas ÷ rendimiento.</p>` }),
    slots: v => ({
      cpu: { label: 'CPU a tope', given: v.cpu, unit: 'W', d: 0 }, gpu: { label: 'Gráfica a tope', given: v.gpu, unit: 'W', d: 0 },
      rest: { label: 'Placa, RAM, discos y ventiladores', given: v.rest, unit: 'W', d: 0 },
      I_C2: { label: 'Amperios del C2 jugando', src: { meter: 'C2', when: c => c.sim.working('pc') }, unit: 'A', d: 2 },
    }),
    locked: ['pc'],
    setup(v, sim) { baseHouse(sim); sim.appl.pc.W = Math.round(v.Pdc / v.eff); },
    steps(v) {
      const wall = v.Pdc / v.eff;
      return [
        img('pc'),
        msg('La fuente vieja era de las baratas. Ahora quiero una buena 💪. En la tienda las hay de 450, 550, 650, 750 y 850 W. ¿Cuál compro?'),
        msg(`Te paso lo que gasta cada pieza a tope: CPU ${v.cpu} W, gráfica ${v.gpu} W y el resto (placa, RAM, discos y ventiladores) ${v.rest} W.`),
        fill('cpu'), fill('gpu'), fill('rest'),
        card(),
        ask({ q: '¿Cuántos vatios suman todas las piezas a tope?', kind: 'num', answer: v.T, tol: 'rel2', unit: 'W', show: fmtN(v.T) + ' W', needs: ['cpu', 'gpu', 'rest'], hints: ['Suma los tres datos de la pizarra.'], ok: 'Vale, ¿y ahora?' }),
        ask({ q: 'Con un 30 % de margen, ¿cuántos vatios debería poder dar la fuente?', kind: 'num', answer: v.need, tol: 'rel2', unit: 'W', show: fmt(v.need, 0) + ' W', hints: ['× 1,3', `${fmtN(v.T)} × 1,3 = ?`], ok: 'Entendido.' }),
        ask({ q: '¿Qué fuente le recomiendas?', kind: 'choice', options: v.opts.map(o => o + ' W'), correct: v.opts.indexOf(v.best), hints: ['La primera que llegue a la cifra con margen.', 'Más grande no es mejor: cuesta más y a poca carga rinde peor.'], ok: '¡Comprada, y con 80 PLUS Gold! 😎' }),
        msg(`Jugando, mis piezas piden unos ${v.Pdc} W. Y la fuente es Gold: rendimiento del 90 %.`),
        ask({ q: '¿Cuántos vatios pedirá la fuente al enchufe mientras juego?', kind: 'num', answer: wall, tol: 'rel2', unit: 'W', show: fmt(wall, 0) + ' W', hints: ['Lo que pide al enchufe = lo que da ÷ rendimiento.', `${v.Pdc} ÷ 0,9 = ?`], ok: 'Vamos a comprobarlo en el cuadro.' }),
        unlock('pc'),
        goal('Enciende el PC del dormitorio (está jugando) y apunta los amperios del C2 en el cuadro', c => c.slots.I_C2 != null),
        ask({ q: 'Multiplica 230 × los amperios del C2. ¿Cuántos vatios salen?', kind: 'num', answer: c => V * c.sv.I_C2, tol: 'rel2', unit: 'W', needs: ['I_C2'], hints: ['P = V × I.'], ok: 'Lo que calculaste, más los 10 W del router, que va por el mismo circuito. ¡Cuadra!' }),
        goal('Apaga el PC', c => !c.sim.appl.pc.on),
        ask({ final: true, q: 'La fuente pide al enchufe más vatios de los que da a las piezas. ¿Dónde van los que faltan?', kind: 'choice', options: ['Vuelven a la red por el cable y la compañía te los descuenta luego', 'Se vuelven calor dentro de la fuente: por eso lleva ventilador', 'Se guardan en la fuente para cuando se vaya la luz'], correct: 1, hints: ['¿Por qué crees que la fuente lleva ventilador?'], ok: 'Por eso una fuente eficiente gasta menos y hace menos ruido. ¡Gracias, figura! 🏆' }),
      ];
    },
    real: 'Una fuente barata sin certificación puede no dar lo que promete y llevarse por delante el PC. Mejor una con certificación 80 PLUS de una marca conocida.',
  },
};
