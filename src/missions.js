import { pick, fmt, fmtN } from './util.js';
import { CATALOG, CIRCUITS } from './sim.js';
import { ROOMS } from './world.js';
import { fmtOhm } from './circuit.js';

const V = 230;
const A2 = x => fmt(x, 2);

// ---------- avatares originales en SVG ----------
export function avatar(o) {
  const { skin = '#f1c27d', hair = '#4a3020', shirt = '#3b5bdb', style = 'short', glasses = false, cap = null, helmet = false } = o;
  let hairSvg = '';
  if (style === 'bun') hairSvg = `<circle cx="50" cy="24" r="11" fill="${hair}"/><path d="M26 46 Q26 22 50 22 Q74 22 74 46 L70 40 Q50 30 30 40Z" fill="${hair}"/>`;
  else if (style === 'long') hairSvg = `<path d="M24 70 Q20 24 50 22 Q80 24 76 70 L70 70 Q72 40 50 36 Q28 40 30 70Z" fill="${hair}"/>`;
  else if (style === 'spiky') hairSvg = `<path d="M27 42 L30 24 L38 32 L44 18 L50 30 L58 18 L62 32 L70 24 L73 42 Q50 30 27 42Z" fill="${hair}"/>`;
  else if (style === 'bald') hairSvg = `<path d="M26 46 Q24 38 30 36 L30 48Z M74 46 Q76 38 70 36 L70 48Z" fill="${hair}"/>`;
  else hairSvg = `<path d="M26 46 Q26 20 50 20 Q74 20 74 46 Q64 32 50 32 Q36 32 26 46Z" fill="${hair}"/>`;
  const g = glasses ? `<circle cx="41" cy="50" r="7" fill="none" stroke="#111" stroke-width="2.5"/><circle cx="59" cy="50" r="7" fill="none" stroke="#111" stroke-width="2.5"/><path d="M48 50h4" stroke="#111" stroke-width="2.5"/>` : '';
  const c = cap ? `<path d="M26 38 Q50 14 74 38Z" fill="${cap}"/><rect x="60" y="34" width="22" height="6" rx="3" fill="${cap}"/>` : '';
  const h = helmet ? `<path d="M24 42 Q24 14 50 14 Q76 14 76 42Z" fill="#ffd43b" stroke="#111" stroke-width="2"/><rect x="20" y="40" width="60" height="6" rx="3" fill="#ffd43b" stroke="#111" stroke-width="2"/>` : '';
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" rx="50" fill="#fff3bf"/><path d="M18 100 Q20 76 50 74 Q80 76 82 100Z" fill="${shirt}"/><circle cx="50" cy="50" r="24" fill="${skin}"/>${hairSvg}<circle cx="41" cy="50" r="3" fill="#111"/><circle cx="59" cy="50" r="3" fill="#111"/><path d="M42 61 Q50 67 58 61" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/>${g}${c}${h}</svg>`;
}

const DRAW = {
  casa: `<svg viewBox="0 0 200 110"><path d="M30 55 L100 10 L170 55" fill="none" stroke="#111" stroke-width="5"/><rect x="45" y="55" width="110" height="50" fill="#fff" stroke="#111" stroke-width="4"/><rect x="88" y="70" width="24" height="35" fill="#ffd43b" stroke="#111" stroke-width="3"/><path d="M130 66 l-8 14 h8 l-6 12" stroke="#fab005" stroke-width="4" fill="none"/></svg>`,
  secador: `<svg viewBox="0 0 200 110"><rect x="40" y="25" width="90" height="40" rx="20" fill="#e64980" stroke="#111" stroke-width="4"/><rect x="100" y="55" width="24" height="45" rx="8" fill="#e64980" stroke="#111" stroke-width="4"/><rect x="18" y="32" width="26" height="26" rx="6" fill="#862e5c" stroke="#111" stroke-width="4"/><text x="140" y="40" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="20" fill="#111">? A</text></svg>`,
  factura: `<svg viewBox="0 0 200 110"><rect x="55" y="5" width="90" height="100" rx="6" fill="#fff" stroke="#111" stroke-width="4"/><rect x="65" y="18" width="70" height="8" fill="#111"/><rect x="65" y="36" width="50" height="6" fill="#adb5bd"/><rect x="65" y="50" width="60" height="6" fill="#adb5bd"/><rect x="65" y="64" width="40" height="6" fill="#adb5bd"/><text x="70" y="96" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="20" fill="#e03131">€€€!</text></svg>`,
  cajas: `<svg viewBox="0 0 200 110"><rect x="20" y="50" width="60" height="50" fill="#c9a26b" stroke="#111" stroke-width="4"/><rect x="90" y="40" width="70" height="60" fill="#c9a26b" stroke="#111" stroke-width="4"/><rect x="45" y="10" width="55" height="40" fill="#d9b884" stroke="#111" stroke-width="4"/><path d="M20 62h60M90 54h70M45 22h55" stroke="#111" stroke-width="3"/></svg>`,
  gamer: `<svg viewBox="0 0 200 110"><rect x="20" y="15" width="100" height="62" rx="4" fill="#0b0820" stroke="#111" stroke-width="4"/><path d="M30 65 L70 30 L110 65" stroke="#ff3df2" stroke-width="4" fill="none"/><rect x="135" y="20" width="40" height="80" rx="4" fill="#15151c" stroke="#111" stroke-width="4"/><circle cx="155" cy="45" r="10" fill="none" stroke="#22e4ff" stroke-width="4"/><circle cx="155" cy="75" r="10" fill="none" stroke="#ff3df2" stroke-width="4"/><text x="40" y="104" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="16">FINAL 21:00</text></svg>`,
  lampara: `<svg viewBox="0 0 200 110"><path d="M70 10 L110 10 L125 45 L55 45Z" fill="#e8d5b0" stroke="#111" stroke-width="4"/><rect x="87" y="45" width="6" height="55" fill="#8d6e63" stroke="#111" stroke-width="2"/><rect x="65" y="98" width="50" height="8" fill="#212529"/><path d="M115 102 Q140 100 150 95" stroke="#8d5524" stroke-width="5" fill="none"/><path d="M150 95 l12 -14 l-2 12 l14 -6 l-12 16 l4 -2" stroke="#fab005" stroke-width="4" fill="#ffd43b"/></svg>`,
  pia: `<svg viewBox="0 0 200 110"><rect x="40" y="10" width="45" height="90" rx="4" fill="#f8f9fa" stroke="#111" stroke-width="4"/><rect x="52" y="22" width="20" height="26" fill="#343a40"/><text x="62.5" y="80" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="15">16 A</text><path d="M95 55 h20 l-6 -6 M115 55 l-6 6" stroke="#111" stroke-width="4" fill="none"/><rect x="125" y="10" width="45" height="90" rx="4" fill="#ffe3e3" stroke="#e03131" stroke-width="4"/><rect x="137" y="22" width="20" height="26" fill="#343a40"/><text x="147.5" y="80" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="15" fill="#e03131">25 A</text></svg>`,
  poli: `<svg viewBox="0 0 200 110"><rect x="70" y="5" width="70" height="100" rx="12" fill="#ffd43b" stroke="#111" stroke-width="4"/><rect x="80" y="15" width="50" height="24" fill="#b8d8a0" stroke="#111" stroke-width="2"/><circle cx="105" cy="65" r="16" fill="#212529"/><path d="M60 100 Q30 90 25 60" stroke="#c92a2a" stroke-width="5" fill="none"/><path d="M150 100 Q180 90 185 60" stroke="#111" stroke-width="5" fill="none"/></svg>`,
};

export const PEOPLE = {
  lola: { name: 'Lola', tag: 'Electricista del bloque · tu mentora', av: { skin: '#d9a066', hair: '#2b1d14', shirt: '#1c7ed6', style: 'long', helmet: true } },
  abuela: { name: 'Abuela Maruja', tag: '3.º B', av: { skin: '#f5d0a9', hair: '#d0d0d0', shirt: '#9c36b5', style: 'bun', glasses: true } },
  mama: { name: 'Mamá', tag: 'Tu casa', av: { skin: '#e0ac69', hair: '#2b1d14', shirt: '#2f9e44', style: 'long' } },
  carmen: { name: 'Carmen (portera)', tag: 'Bajo', av: { skin: '#c68642', hair: '#111', shirt: '#e8590c', style: 'long', glasses: true } },
  iker: { name: 'Iker', tag: '2.º A', av: { skin: '#f1c27d', hair: '#e8590c', shirt: '#7048e8', style: 'spiky' } },
  pili: { name: 'Pili', tag: '1.º C', av: { skin: '#ffdbac', hair: '#a0522d', shirt: '#1c7ed6', style: 'short' } },
  noa: { name: 'Noa', tag: 'Tu compañera de clase', av: { skin: '#f1c27d', hair: '#6d3b1e', shirt: '#e64980', style: 'long', glasses: true } },
  raul: { name: 'Raúl', tag: '4.º A', av: { skin: '#d9a066', hair: '#3b2a1a', shirt: '#495057', style: 'bald', cap: '#e03131' } },
};
export { DRAW };

import { msg, lola, img, card, goal, ask, fill, unlock, labelSlots, lc, ART, art, cap, labelsGoal, sumW, ALL_LIGHTS, BASE, baseHouse, E12 } from './mlib.js';
import { MISSIONS_INTRO, DRAW_INTRO } from './missions_intro.js';
import { MISSIONS_PC, DRAW_PC } from './missions_pc.js';
import { MISSIONS_SAFETY, DRAW_SAFETY } from './missions_safety.js';
import { MISSIONS_ENERGY, DRAW_ENERGY } from './missions_energy.js';
import { MISSIONS_FINAL, DRAW_FINAL } from './missions_final.js';

// ---------- apuntes (mini-explicaciones) ----------
const CARD_POT = { title: 'Potencia y energía', html: `<p><b>Potencia</b> es la <b>rapidez</b> con la que un aparato hace un trabajo. Se mide en vatios (W): 1 W = 1 V × 1 A. Por eso <span class="f">P = V × I</span>, y en casa <span class="f">I = P ÷ 230</span>.</p><p><b>Energía</b> es la <b>capacidad de hacer un trabajo</b>. El contador mide la energía y eso es lo que pagas (además de la potencia contratada): <span class="f">E = P × t</span>, en kWh si pones la potencia en kW y el tiempo en horas.</p><p class="tip">Como con un coche: km recorridos = km/h × horas. La potencia es la «velocidad» y la energía, los «km».</p>` };

export const MISSIONS = {
  // ============ 0 · A prueba tu cuadro ============
  0: {
    level: '0', title: 'A prueba tu cuadro', who: 'lola', draw: 'casa', concept: 'Conoce tu instalación: ID, IGA, PIA y contador',
    contracted: 5.75, gen: () => ({}),
    card: () => ({ title: 'Tu cuadro y tu contador', html: `<p>El <b>contador</b> corta si pides más potencia de la contratada durante un rato (aquí, 5,75 kW durante más de 5 minutos). Se rearma solo cuando ya no ve tanta carga.</p><p>En el cuadro: el <b>IGA</b> es el interruptor general. El <b>ID</b> (diferencial) protege a las <b>personas</b>: salta si hay una fuga de 30 mA. Los <b>PIA</b> (C1 a C5) protegen los <b>cables</b> de cada circuito.</p><p class="tip">Mantén pulsada la tecla R para que el tiempo vaya 5 veces más rápido.</p>` }),
    setup(v, sim) { baseHouse(sim, { lights: false }); sim.appl.radiador.present = true; sim.appl.calefactor.present = true; },
    steps: v => [
      img('casa'),
      msg('Ya sabes cómo llega la luz hasta tu casa. Hoy toca ponerla a prueba 👷: antes de arreglar los pisos de los vecinos, vas a conocer bien el tuyo… rompiéndolo un poco 😏'),
      msg('Recuerda: con E usas las cosas y con T abres el móvil. Y el cuadro se abre con E en su puerta.'),
      msg('Te dejo una lista de retos. Hazlos en el orden que quieras. Tienes 5,75 kW contratados.'),
      card(),
      { t: 'multi', items: [
        { text: 'Enciende la luz de todas las habitaciones (interruptores junto a las puertas)', done: c => ALL_LIGHTS.every(r => c.sim.working('luz_' + r)), tip: 'Todas las luces van por el C1: cable de 1,5 mm² y PIA de 10 A. ¡Cada bombilla LED gasta solo 9 W!' },
        { text: 'Encuentra el cuadro (en el pasillo) y míralo de cerca con E', done: c => c.flags.panel, tip: 'IGA: el interruptor general. ID: el diferencial, que protege a las personas. C1 a C5: los magnetotérmicos (PIA), que protegen los cables de cada circuito.' },
        { text: 'Prueba el diferencial con su botón T', done: c => c.trips.some(t => t.what === 'ID' && t.kind === 'test'), tip: 'El botón T fabrica una pequeña fuga a propósito. Si el ID salta, funciona. Conviene probarlo una vez al mes.' },
        { text: 'Pásate de la potencia contratada hasta que corte el contador', done: c => c.events.includes('cut'), tip: 'Has pedido más de 5,75 kW durante más de 5 minutos y el contador ha cortado. Fíjate en la barra de potencia de arriba.' },
        { text: 'Recupera la luz: quita carga (o baja el IGA) hasta que el contador se rearme, y vuelve a subir el general', done: c => c.events.includes('restore') && c.sim.supplyOK(), tip: 'Con el IGA bajado, el contador no ve carga y se rearma. Pero si lo subes con todo encendido, volverá a cortar.' },
        { text: 'Sobrecarga los enchufes (C2) hasta que salte su magnetotérmico', done: c => c.trips.some(t => t.what === 'C2' && t.kind === 'thermal'), tip: 'Ha saltado la parte térmica del PIA del C2: protege el cable de 2,5 mm² de calentarse demasiado. Si a la vez te pasas de 5,75 kW, cortará antes el contador.' },
        { text: 'Deja la casa en orden: todo el cuadro arriba y luz en todas las habitaciones', done: c => c.multiDone >= 6 && c.sim.supplyOK() && ['C1', 'C2', 'C3', 'C4', 'C5'].every(id => c.sim.circ[id].on) && ALL_LIGHTS.every(r => c.sim.working('luz_' + r)) },
      ] },
      msg('¡Prueba superada! Ya sabes cómo reacciona tu instalación. Una última pregunta antes de los avisos de los vecinos.'),
      ask({ final: true, q: 'Si hay una fuga de corriente que podría pasar por una persona, ¿qué la protege?', kind: 'choice', options: ['Los magnetotérmicos (PIA) de cada circuito', 'El diferencial (ID), que salta con 30 mA de fuga', 'El contador, que corta si te pasas'], correct: 1, hints: ['Los PIA protegen los cables, no a las personas.', 'Es el que tiene el botón T.'], ok: '¡Exacto! Mañana empiezan los avisos. Descansa 😉' }),
    ],
    real: 'En casa de verdad no se juega con el cuadro: el botón T del diferencial sí se puede pulsar para probarlo, pero si algo salta y no sabes por qué, llama a un electricista.',
  },

  // ============ 1 · El secador de la abuela ============
  1: {
    level: '0', title: 'El secador de la abuela', who: 'abuela', draw: 'secador', concept: 'Potencia y energía con 230 V',
    gen(r) { return { P: pick(r, [1800, 1850, 1900, 1950, 2000]), m: pick(r, [10, 12, 15, 20]) }; },
    card: () => CARD_POT,
    slots: v => ({ ...labelSlots(['secador']), I_C5: { label: 'Corriente del C5 (medida en el cuadro)', src: { meter: 'C5', when: c => c.sim.working('secador') }, unit: 'A', d: 2 }, min: { label: 'Uso del secador', given: v.m, unit: 'min/día', d: 0 } }),
    locked: ['secador'],
    setup(v, sim) { baseHouse(sim); sim.appl.secador.W = v.P; },
    steps(v) {
      const I = v.P / V, h = v.m * 7 / 60, E = v.P / 1000 * h;
      return [
        img('secador'),
        msg('¡Hola, cariño! 👋 Me he comprado un secador nuevo. Te lo he bajado: lo tienes colgado en tu baño.'),
        msg('Mi hijo dice que «chupa muchísimos amperios» y que la factura me va a salir por un ojo de la cara. ¿Me lo miras? Tengo croquetas 😋'),
        lola('Lo primero, los datos. Ve al baño, apunta al secador de Maruja y pulsa Q para leer su etiqueta. Lo que averigües se apunta solo en la pizarra del pasillo y en la lista de datos de la izquierda.'),
        labelsGoal(['secador'], 'baño'),
        card(),
        ask({ q: '¿Y cuántos amperios gasta? No lo enciendas todavía, que me da cosa 😅', kind: 'num', answer: I, tol: 'rel2', unit: 'A', show: A2(I) + ' A', needs: ['W_secador'], hints: ['La fórmula es I = P ÷ V, y en casa V = 230 V.', `Divide la potencia de la etiqueta entre 230.`, `Te tiene que salir algo más de ${Math.floor(I)} A.`], ok: '¡Anda! Pues no es para tanto. Venga, enciéndelo y lo miramos.' }),
        unlock('secador'),
        lola('Compruébalo: enciende el secador y ve al cuadro del pasillo. Apunta a la columna del C5 en la pantalla del cuadro y pulsa E para apuntar lo que marca.'),
        goal('Enciende el secador y apunta la corriente del C5 (E en la pantalla del cuadro)', c => c.slots.I_C5 != null),
        { t: 'msg', who: 'lola', text: c => `El C5 marca ${A2(c.sv.I_C5)} A: los ${A2(I)} A del secador más ${A2(200 / V)} A de la nevera, que va por el mismo circuito. ¡Las corrientes de un circuito se suman!` },
        msg(`Lo uso unos ${v.m} minutos al día, ¿eh? Que tengo mucho pelo 💇‍♀️`), fill('min'),
        ask({ q: 'Entonces, ¿cuánta energía gasta en una semana? En kWh, que es lo que viene en la factura. Redondea a 2 decimales.', kind: 'num', answer: E, tol: 'round3', unit: 'kWh', show: A2(E) + ' kWh', needs: ['W_secador', 'min'], hints: ['Energía = potencia × tiempo. Pasa los W a kW (÷ 1.000) y los minutos a horas (÷ 60).', `En una semana: ${v.m} min × 7 = ${v.m * 7} min = ${fmt(h, 3)} h.`, `E = ${fmtN(v.P / 1000)} kW × ${fmt(h, 3)} h`], ok: '¡Eso es poquísimo! Se lo voy a decir a mi hijo, que es un exagerado.' }),
        goal('Apaga el secador', c => !c.sim.appl.secador.on),
        ask({ final: true, q: 'Oye, y si lo uso el doble de tiempo, ¿gasta el doble de potencia?', kind: 'choice', options: ['Sí: el doble de tiempo es el doble de potencia y de kWh', `No: sigue con ${fmtN(v.P)} W; lo que se dobla son los kWh`, 'No, pero se doblan los amperios que pasan por el cable'], correct: 1, hints: ['La potencia es la rapidez con la que trabaja el aparato. ¿Cambia si lo tienes más rato?', 'E = P × t. Si t se dobla, ¿qué se dobla?'], ok: '¡Pero qué cabeza tienes! Pásate a por las croquetas 🥰' }),
      ];
    },
    real: 'El secador, siempre lejos del agua de la bañera y del lavabo. Y si el cable se ve pelado o se calienta, al punto limpio.',
  },

  // ============ 2 · Factura ============
  2: {
    level: '0', title: '¿Por qué la factura es tan alta?', who: 'mama', draw: 'factura', concept: 'E = P × t, W frente a Wh, el contador',
    gen(r) { return { Pe: pick(r, [1500, 1600, 1700, 1800, 1900, 2000]), he: pick(r, [3, 4, 5]), ht: pick(r, [4, 5, 6]), mh: pick(r, [5, 10]) }; },
    card: v => ({ title: 'W frente a Wh', html: `<p>Los <b>W</b> (vatios) son <b>potencia</b>: la rapidez con la que el aparato gasta energía. Los <b>Wh</b> y <b>kWh</b> son <b>energía</b>: lo que marca el contador y lo que pagas.</p><p><span class="f">E (kWh) = P (kW) × t (h)</span> y luego <span class="f">€ = kWh × precio</span>.</p><p class="tip">Un aparato con mucha potencia que funciona poco rato puede gastar menos que uno flojito que está encendido todo el día. ¡Hay que multiplicar!</p><p class="small">Precio de ejemplo: ${fmt(v._price, 2)} €/kWh.</p>` }),
    slots: v => ({ ...labelSlots(['nevera', 'hervidor', 'tele', 'router', 'estufa']), horas: { label: 'Horas de uso al día', given: `nevera 8 h; estufa ${v.he} h; tele ${v.ht} h; router 24 h; hervidor ${v.mh} min`, text: true },
      k0: { label: 'Contador al empezar', src: { contador: 1 }, unit: 'kWh', d: 3 }, k1: { label: 'Contador 1 h después', src: { contador: 2, when: c => (c.sim.applEnergy.estufa || 0) >= v.Pe / 1000 - 1e-6 }, unit: 'kWh', d: 3 } }),
    locked: ['estufa'],
    setup(v, sim) { baseHouse(sim); sim.appl.estufa.W = v.Pe; },
    items: v => [
      { id: 'nevera', label: 'Nevera', kWh: 0.2 * 8 }, { id: 'estufa', label: 'Estufa', kWh: v.Pe / 1000 * v.he }, { id: 'tele', label: 'Tele', kWh: 0.15 * v.ht },
      { id: 'router', label: 'Router', kWh: 0.01 * 24 }, { id: 'hervidor', label: 'Hervidor', kWh: 2 * v.mh / 60 },
    ],
    steps(v) {
      const items = this.items(v), order = [...items].sort((a, b) => b.kWh - a.kWh).map(i => i.id);
      const kWhm = v.Pe / 1000 * v.he * 30, eur = kWhm * v._price;
      return [
        img('factura'),
        msg('Ha llegado la factura de la luz. 😱'),
        msg('El abuelo dice por teléfono que la culpa es del router, «que está encendido todo el día». Yo creo que es el hervidor, que tiene muchísima potencia. ¿Quién tiene razón?'),
        lola('Para saber quién gasta más necesitas dos cosas: la potencia de cada aparato y cuánto rato está encendido. Empieza por las etiquetas (Q).'),
        labelsGoal(['nevera', 'hervidor', 'tele', 'router', 'estufa']),
        msg(`Te digo las horas: el motor de la nevera va unas 8 h al día; la estufa, ${v.he} h; la tele, ${v.ht} h; el router, las 24 h; y el hervidor, ${v.mh} minutos al día.`), fill('horas'),
        card(),
        ask({ q: 'Ordénalos de MÁS a MENOS energía gastada al mes.', kind: 'order', items: items.map(i => ({ id: i.id, label: i.label })), answer: order, needs: ['W_nevera', 'W_hervidor', 'W_tele', 'W_router', 'W_estufa', 'horas'], show: order.map(id => items.find(i => i.id === id).label).join(' > '),
          hints: ['Calcula los kWh al día de cada uno: kW × horas.', 'El hervidor tiene mucha potencia, pero funciona muy poco rato. El router tiene poquísima, pero está encendido 24 h.', 'Al día: ' + items.map(i => i.label + ': ' + fmt(i.kWh, 2) + ' kWh').join('; ')],
          ok: '¡Vaya! Así que la culpable es la estufa… La estufa y yo, castigadas 🙈' }),
        lola('Vamos a verlo en el contador. Está en el pasillo, junto a la puerta de entrada: apúntalo y pulsa E para leerlo.'),
        goal('Lee el contador (E sobre el contador del pasillo)', c => c.slots.k0 != null),
        unlock('estufa'),
        goal('Enciende la estufa del dormitorio y deja pasar 1 hora de juego (mantén R para ir más rápido)', c => (c.sim.applEnergy.estufa || 0) >= v.Pe / 1000 - 1e-6),
        goal('Vuelve a leer el contador', c => c.slots.k1 != null),
        ask({ q: '¿Cuántos kWh ha gastado la casa en esa hora? Resta las dos lecturas del contador.', kind: 'num', answer: c => c.sv.k1 - c.sv.k0, tol: 'rel2', unit: 'kWh', needs: ['k0', 'k1'], hints: ['Lectura de después menos lectura de antes.', 'Sale un poco más que la estufa sola: la nevera, el router y las luces también gastan.'], ok: 'Entendido: el contador va sumando kWh sin parar.' }),
        ask({ q: `¿Y cuánto nos cuesta la estufa al mes (30 días) con ${v.he} h al día? Precio de ejemplo: ${fmt(v._price, 2)} €/kWh.`, kind: 'num', answer: eur, tol: 'eur', unit: '€', show: fmt(eur, 2) + ' €', needs: ['W_estufa', 'horas'], hints: ['Primero los kWh al mes: kW × horas al día × 30 días.', `${fmtN(v.Pe / 1000)} kW × ${v.he} h × 30 = ${fmtN(kWhm)} kWh al mes.`, `Ahora multiplica por el precio: ${fmtN(kWhm)} × ${fmt(v._price, 2)} €/kWh.`], ok: '¡Madre mía! Habrá que abrigarse más 🧣' }),
        goal('Apaga la estufa', c => !c.sim.appl.estufa.on),
        ask({ final: true, q: `La etiqueta de la estufa pone ${fmtN(v.Pe)} W. ¿Qué significa?`, kind: 'choice', options: [`Que gasta ${fmtN(v.Pe)} W cada vez que la enciendes, da igual el tiempo`, `Que es su potencia: si está encendida 1 hora, gasta ${fmtN(v.Pe)} Wh, es decir, ${fmtN(v.Pe / 1000)} kWh`, `Que en toda su vida gastará ${fmtN(v.Pe)} Wh`], correct: 1, hints: ['W es potencia (rapidez). Wh es energía (potencia × tiempo).', '¿Cuánta energía gasta en 1 hora un aparato de P vatios?'], ok: '¡Gracias, cielo! Esta noche cenas lo que quieras.' }),
      ];
    },
    real: 'Las estufas son de lo que más gasta en casa. Ahorrar de verdad es cerrar puertas, bajar persianas por la noche y no dejarla encendida en una habitación vacía.',
  },

  // ============ 21 · Taller: el polímetro ============
  21: {
    level: 'T', title: 'El polímetro de Lola', who: 'lola', draw: 'poli', concept: 'Medir tensión (V⎓) y resistencia (Ω)', start: 'bench',
    gen(r) { return { Vp: +(1.45 + r() * 0.15).toFixed(2), V9: +(8.6 + r() * 0.9).toFixed(2), R1: pick(r, E12.slice(1, 9)) }; },
    card: () => ({ title: 'El polímetro', html: `<p>La punta <b>negra</b> va siempre al borne <b>COM</b>. La <b>roja</b>, al borne <b>VΩ</b> para medir tensión o resistencia, y al borne <b>A</b> solo para medir corriente.</p><p><b>Tensión (V⎓)</b>: las puntas se ponen a los dos lados de lo que mides. Si salen en negativo, las tienes al revés.</p><p><b>Resistencia (Ω)</b>: siempre <b>sin tensión</b>. El polímetro mete su propia corriente pequeñita para medir.</p><p class="tip">Ojo: con la roja en el borne A, el polímetro es casi un cable. Si lo pones así sobre una pila, haces un cortocircuito y se funde su fusible.</p>` }),
    slots: v => ({ Vp: { label: 'Tensión de la pila AA', src: { bench: 1 }, unit: 'V', d: 2 }, V9: { label: 'Tensión de la batería', src: { bench: 1 }, unit: 'V', d: 2 }, R1: { label: 'Resistencia R1', src: { bench: 1 }, unit: 'Ω', d: 0 } }),
    setup(v, sim) { baseHouse(sim); },
    steps: v => [
      img('poli'),
      msg('¡Buenas! Es sábado y no hay avisos: toca taller. Un electricista sin polímetro es como un portero sin llaves 🔑'),
      msg('Antes, un calentamiento 🧩: en el banco tienes una placa de prácticas con trozos de cable. Gíralos hasta que la corriente salga del + de la pila, pase por la bombilla y vuelva al −. Es lo de la linterna, circuito cerrado, pero en versión puzle.'),
      { t: 'bench', puzzle: 'cables', text: 'Calentamiento en el taller del lavadero (E en el banco): cierra el circuito de las dos placas', tasks: [
        { id: 'c1', text: 'Placa 1: enciende la bombilla', test: r => !!(r.st.solved && r.st.solved[0]) },
        { id: 'c2', text: 'Placa 2: enciende la bombilla', test: r => !!(r.st.solved && r.st.solved[1]) },
      ] },
      msg('¡Bien! Ahora sí: te he dejado el polímetro en el banco. Mide lo que hay encima.'),
      card(),
      { t: 'bench', puzzle: 'poli1', text: 'En el banco del lavadero (E): mide la pila, la batería y la resistencia', tasks: [
        { id: 'Vp', text: 'Tensión de la pila AA (V⎓, roja al +, negra al −)', slot: 'Vp', test: r => r.mode === 'VDC' && r.jack === 'V' && r.red === 'p+' && r.black === 'p-' },
        { id: 'V9', text: 'Tensión de la batería de 9 V', slot: 'V9', test: r => r.mode === 'VDC' && r.jack === 'V' && r.red === '9+' && r.black === '9-' },
        { id: 'R1', text: 'Resistencia R1 (Ω)', slot: 'R1', test: r => r.mode === 'OHM' && r.jack === 'V' && [r.red, r.black].sort().join() === 'r1a,r1b' },
      ] },
      ask({ q: 'Si mides la pila con las puntas al revés (roja al −), ¿qué marca el polímetro?', kind: 'choice', options: ['0 V: con las puntas al revés no mide nada', `−${fmt(v.Vp, 2)} V: lo mismo pero en negativo`, 'Error: el polímetro se protege y se apaga'], correct: 1, needs: ['Vp'], hints: ['Pruébalo en el banco: no pasa nada malo.', 'El polímetro resta la tensión de la roja menos la de la negra.'], ok: 'Eso es. El signo te dice dónde está el +.' }),
      ask({ final: true, q: '¿Por qué la resistencia se mide siempre SIN tensión?', kind: 'choice', options: ['Para no gastar la pila del polímetro con la tensión que viene de fuera', 'El polímetro mide con su propia corriente y una tensión de fuera falsea el dato', 'Porque con tensión la resistencia se calienta y cambia mucho de valor'], correct: 1, hints: ['¿Cómo sabe el polímetro cuántos ohmios hay?', 'Mete una corriente conocida y mide la tensión que aparece.'], ok: '¡Perfecto! Ya tienes el carné de polímetro 🪪' }),
    ],
    real: 'Con el polímetro, primero se elige la magnitud y luego se ponen las puntas. Y nunca se mide resistencia ni corriente en un enchufe de 230 V.',
  },

  // ============ 22 · Taller: ley de Ohm ============
  22: {
    level: 'T', title: 'La ley de Ohm', who: 'lola', draw: 'poli', concept: 'V = I × R: calcula y mide la corriente', start: 'bench',
    gen(r) { return { Vb: pick(r, [4.5, 6, 9, 12]), R: pick(r, [220, 330, 470, 680, 1000, 1500]) }; },
    card: () => ({ title: 'La ley de Ohm', html: `<p>La corriente que pasa por una resistencia depende de la tensión que le pones y de lo que se opone ella: <span class="f">I = V ÷ R</span> (y también <span class="f">V = I × R</span>, <span class="f">R = V ÷ I</span>).</p><p>Con V en voltios y R en ohmios, I sale en <b>amperios</b>. Para pasar a miliamperios, × 1.000.</p><p class="tip">La corriente se mide <b>en serie</b>: hay que abrir el circuito y que la corriente pase por dentro del polímetro (punta roja en el borne A). El interruptor abierto es el sitio perfecto.</p>` }),
    slots: v => ({ Vb: { label: 'Tensión de la batería', src: { bench: 1 }, unit: 'V', d: 2 }, R: { label: 'Resistencia R', src: { bench: 1 }, unit: 'Ω', d: 0 }, I: { label: 'Corriente medida', src: { bench: 1 }, unit: 'mA', d: 1 } }),
    setup(v, sim) { baseHouse(sim); },
    steps(v) {
      const I = v.Vb / v.R * 1000;
      return [
        msg('Hoy, la ley más famosa de la electricidad. Mi abuelo decía que quien entiende la ley de Ohm, entiende el 80 % de los problemas. Y no se equivocaba.'),
        msg('En el banco tienes una batería, un interruptor y una resistencia. Antes de cerrar el interruptor, quiero que me digas cuánta corriente va a pasar.'),
        card(),
        { t: 'bench', puzzle: 'ohm', text: 'En el taller: mide la tensión de la batería y la resistencia R (con el interruptor abierto)', tasks: [
          { id: 'Vb', text: 'Tensión de la batería (V⎓)', slot: 'Vb', test: r => r.mode === 'VDC' && r.jack === 'V' && r.red === 'b+' && r.black === 'b-' },
          { id: 'R', text: 'Resistencia R (Ω), sin tensión', slot: 'R', test: r => r.mode === 'OHM' && r.jack === 'V' && !r.out.powered && [r.red, r.black].sort().join() === 'ra,rb' },
        ] },
        ask({ q: '¿Cuántos miliamperios (mA) pasarán cuando cierres el interruptor?', kind: 'num', answer: I, tol: 'rel2', unit: 'mA', show: fmt(I, 1) + ' mA', needs: ['Vb', 'R'], hints: ['I = V ÷ R, con V en voltios y R en ohmios: te sale en amperios.', `${fmt(v.Vb, 2)} ÷ ${v.R} = … A. Ahora × 1.000 para pasarlo a mA.`], ok: 'Buena predicción. ¡Ahora compruébala!' }),
        { t: 'bench', puzzle: 'ohm', text: 'En el taller: deja el interruptor abierto y cierra el hueco con el polímetro en A para medir la corriente', tasks: [
          { id: 'I', text: 'Corriente (A⎓, punta roja en el borne A, puntas en los dos lados del interruptor abierto)', slot: 'I', val: r => r.out.val * 1000, test: r => r.mode === 'ADC' && r.jack === 'A' && !r.st.sw && [r.red, r.black].sort().join() === 's1,s2' && r.out.val > 0 },
        ] },
        { t: 'msg', who: 'them', text: c => `¿Lo ves? Calculaste ${fmt(I, 1)} mA y has medido ${fmt(c.sv.I, 1)} mA. La ley de Ohm no falla 😎` },
        ask({ q: 'Si cambias la resistencia por otra del doble de ohmios, con la misma batería, ¿qué pasa con la corriente?', kind: 'choice', options: ['Se duplica, igual que los ohmios', 'Se queda igual: la pila es la misma', 'Se reduce a la mitad'], correct: 2, hints: ['I = V ÷ R. Si R se hace el doble…'], ok: 'Exacto: más resistencia, menos corriente.' }),
        ask({ final: true, q: 'Una resistencia tiene 12 V entre sus patas y por ella pasan 0,5 A. ¿Cuántos ohmios tiene?', kind: 'num', answer: 24, tol: 'rel2', unit: 'Ω', show: '24 Ω', hints: ['Despeja: R = V ÷ I.', '12 ÷ 0,5 = ?'], ok: '¡Lo tienes! La ley de Ohm, dominada.' }),
      ];
    },
    real: 'La ley de Ohm vale también en casa, pero allí solo se mide con equipos y formación adecuados. Las prácticas, con pilas y baterías pequeñas.',
  },

  // ============ 23 · Taller: serie y paralelo ============
  23: {
    level: 'T', title: 'Resistencias en serie y en paralelo', who: 'lola', draw: 'poli', concept: 'Serie: R = R1 + R2 + …; paralelo: 1/R = 1/R1 + 1/R2 + …', start: 'bench',
    gen(r) { for (let k = 0; k < 50; k++) { const R1 = pick(r, E12.slice(0, 8)), R2 = pick(r, E12.slice(0, 8)); if (R1 !== R2) return { R1, R2 }; } return { R1: 220, R2: 470 }; },
    card: () => ({ title: 'Serie y paralelo', html: `<p><b>En serie</b> (una detrás de otra) la corriente tiene que atravesar las dos: las resistencias se suman. <span class="f">R = R1 + R2</span></p><p><b>En serie</b> con tres o más, igual: <span class="f">R = R1 + R2 + R3 + …</span></p><p><b>En paralelo</b> (una al lado de otra) la corriente tiene varios caminos: la resistencia total baja, y siempre es menor que la más pequeña. La fórmula general, para las que sean, suma las <b>inversas</b>:</p><p><span class="f">1/R = 1/R1 + 1/R2 + 1/R3 + …</span> y al final se da la vuelta: R = 1 ÷ (lo que salga).</p><p>Ejemplo: 300 Ω y 600 Ω en paralelo → 1/300 + 1/600 = 0,005, y 1 ÷ 0,005 = 200 Ω.</p><p class="tip">Atajo solo para <b>dos</b> resistencias: R = R1 × R2 ÷ (R1 + R2). Con tres o más, usa la general.</p><p class="tip">Los enchufes de casa están en paralelo: cada aparato recibe sus 230 V aunque enciendas otros.</p>` }),
    slots: v => ({ R1: { label: 'R1', src: { bench: 1 }, unit: 'Ω', d: 0 }, R2: { label: 'R2', src: { bench: 1 }, unit: 'Ω', d: 0 }, Rs: { label: 'En serie (medida)', src: { bench: 1 }, unit: 'Ω', d: 0 }, Rp: { label: 'En paralelo (medida)', src: { bench: 1 }, unit: 'Ω', d: 0 } }),
    setup(v, sim) { baseHouse(sim); },
    steps(v) {
      const Rs = v.R1 + v.R2, Rp = v.R1 * v.R2 / (v.R1 + v.R2);
      const pair = (r, a, b) => [r.red, r.black].sort().join() === [a, b].sort().join();
      return [
        msg('Hoy vamos a juntar resistencias. Es lo mismo que pasa cuando juntas aparatos en casa, pero en pequeñito.'),
        card(),
        { t: 'bench', puzzle: 'serpar', text: 'En el taller: mide R1 y R2 sueltas', tasks: [
          { id: 'R1', text: 'Mide R1 (Ω), con las resistencias sueltas', slot: 'R1', test: r => r.mode === 'OHM' && r.jack === 'V' && (r.st.cfg || 'sueltas') === 'sueltas' && pair(r, '1a', '1b') },
          { id: 'R2', text: 'Mide R2 (Ω), con las resistencias sueltas', slot: 'R2', test: r => r.mode === 'OHM' && r.jack === 'V' && (r.st.cfg || 'sueltas') === 'sueltas' && pair(r, '2a', '2b') },
        ] },
        ask({ q: 'Si las pones en serie, ¿cuántos ohmios medirás entre los extremos?', kind: 'num', answer: Rs, tol: 'rel2', unit: 'Ω', show: fmtN(Rs) + ' Ω', needs: ['R1', 'R2'], hints: ['En serie se suman.'], ok: 'Vamos a comprobarlo.' }),
        { t: 'bench', puzzle: 'serpar', text: 'En el taller: pon las resistencias en serie y mide la total', tasks: [
          { id: 'Rs', text: 'Pon «En serie» y mide entre los extremos (R1 izquierda – R2 derecha)', slot: 'Rs', test: r => r.mode === 'OHM' && r.jack === 'V' && r.st.cfg === 'serie' && pair(r, '1a', '2b') },
        ] },
        ask({ q: '¿Y en paralelo? ¿Cuántos ohmios medirás?', kind: 'num', answer: Rp, tol: 'rel2', unit: 'Ω', show: fmt(Rp, 1) + ' Ω', needs: ['R1', 'R2'], hints: ['1/R = 1/R1 + 1/R2, y luego R = 1 ÷ el resultado.', `1/${fmt(v.R1, 0)} + 1/${fmt(v.R2, 0)} = ? Luego, R = 1 ÷ eso. (Atajo para dos: R = (${fmt(v.R1, 0)} × ${fmt(v.R2, 0)}) ÷ (${fmt(v.R1, 0)} + ${fmt(v.R2, 0)}) = ${fmt(v.R1 * v.R2, 0)} ÷ ${fmt(Rs, 0)})`], ok: '¡A medir!' }),
        { t: 'bench', puzzle: 'serpar', text: 'En el taller: pon las resistencias en paralelo y mide la total', tasks: [
          { id: 'Rp', text: 'Pon «En paralelo» y mide entre los dos lados', slot: 'Rp', test: r => r.mode === 'OHM' && r.jack === 'V' && r.st.cfg === 'paralelo' && (pair(r, '1a', '1b') || pair(r, '2a', '2b') || pair(r, '1a', '2b') || pair(r, '2a', '1b')) },
        ] },
        ask({ q: 'Y si fueran tres resistencias en paralelo, de 300 Ω, 600 Ω y 600 Ω, ¿cuánto darían?', kind: 'num', answer: 150, tol: 'rel2', unit: 'Ω', show: '150 Ω', hints: ['Con tres no vale el atajo: usa la general, 1/R = 1/R1 + 1/R2 + 1/R3.', '1/300 + 1/600 + 1/600 = 0,00667 → R = 1 ÷ 0,00667.'], ok: 'Eso es: con la fórmula general vale para las que sean.' }),
        ask({ final: true, q: 'En paralelo, la resistencia total siempre es…', kind: 'choice', options: ['Mayor que la más grande de todas', 'La media de las dos', 'Menor que la más pequeña'], correct: 2, hints: ['Fíjate en lo que has medido.', 'Dos caminos dejan pasar más corriente que uno solo.'], ok: '¡Así es! Más caminos, menos resistencia total.' }),
      ];
    },
    real: 'En casa todos los aparatos están en paralelo: por eso, cuantos más enciendes, más corriente total pasa por el cable que los alimenta.',
  },

  // ============ 24 · Taller: pilas en serie y en paralelo ============
  24: {
    level: 'T', title: 'Pilas en serie y en paralelo', who: 'lola', draw: 'poli', concept: 'En serie suman voltios; en paralelo, duran más', start: 'bench',
    gen(r) { return { Vp: +(1.5 + r() * 0.1).toFixed(2), cel: pick(r, [7, 10, 13]) }; },
    card: () => ({ title: 'Pilas y baterías', html: `<p><b>En serie</b> (el + de una con el − de la siguiente) las tensiones se suman: dos pilas de 1,5 V dan 3 V.</p><p><b>En paralelo</b> (los + juntos y los − juntos) la tensión es la de una sola pila, pero duran más: tienen más capacidad.</p><p class="tip">Una pila al revés en serie resta. Y una al revés en paralelo es un cortocircuito entre las dos pilas: se calientan muchísimo.</p>` }),
    slots: v => ({ Vs: { label: 'Dos pilas en serie', src: { bench: 1 }, unit: 'V', d: 2 }, Vpar: { label: 'Dos pilas en paralelo', src: { bench: 1 }, unit: 'V', d: 2 }, Vinv: { label: 'En serie con una al revés', src: { bench: 1 }, unit: 'V', d: 2 } }),
    setup(v, sim) { baseHouse(sim); },
    steps(v) {
      const io = r => r.mode === 'VDC' && r.jack === 'V' && r.red === 'o+' && r.black === 'o-';
      return [
        msg('El mando de la tele no funciona. Lleva 2 pilas AA y necesita 3 V. A ver qué ha liado alguien en el portapilas… Te lo he dejado en el banco del taller.'),
        card(),
        { t: 'bench', puzzle: 'pilas', text: 'En el taller: pon las pilas para que el mando reciba unos 3 V y mídelo', tasks: [
          { id: 'Vs', text: 'Pilas en serie, bien colocadas: mide en el conector del mando', slot: 'Vs', test: r => io(r) && (r.st.cfg || 'serie') === 'serie' && !r.st.flip && r.out.val > 2.5 },
        ] },
        ask({ q: 'Si pones las dos pilas en paralelo, ¿qué tensión darán?', kind: 'num', answer: v.Vp, tol: 'rel2', unit: 'V', show: fmt(v.Vp, 2) + ' V', needs: ['Vs'], hints: ['En paralelo la tensión es la de una sola pila.', `Cada pila da la mitad de lo que mediste en serie.`], ok: 'Compruébalo en el banco.' }),
        { t: 'bench', puzzle: 'pilas', text: 'En el taller: pon las pilas en paralelo y mide', tasks: [
          { id: 'Vpar', text: 'Pilas en paralelo, bien colocadas: mide en el conector', slot: 'Vpar', test: r => io(r) && r.st.cfg === 'paralelo' && !r.st.flip },
          { id: 'Vinv', text: 'Vuelve a ponerlas en serie, gira la pila B y mide', slot: 'Vinv', test: r => io(r) && (r.st.cfg || 'serie') === 'serie' && r.st.flip },
        ] },
        { t: 'msg', who: 'them', text: c => `¿Ves? Con una al revés salen ${fmt(c.sv.Vinv, 2)} V: una pila anula a la otra. ¡Ese era el problema del mando!` },
        ask({ q: `Un patinete eléctrico lleva ${v.cel} celdas de 3,6 V en serie. ¿Qué tensión tiene su batería?`, kind: 'num', answer: v.cel * 3.6, tol: 'rel2', unit: 'V', show: fmt(v.cel * 3.6, 1) + ' V', hints: ['En serie las tensiones se suman.', `${v.cel} × 3,6 = ?`], ok: 'Exacto. Las baterías grandes son muchas celdas en serie (y en paralelo).' }),
        ask({ final: true, q: '¿Para qué sirve poner pilas en paralelo?', kind: 'choice', options: ['Para sumar sus tensiones y tener más voltios', 'Misma tensión, pero duran más (más capacidad)', 'Para que una cargue a la otra mientras funcionan'], correct: 1, hints: ['¿Qué tensión mediste en paralelo?'], ok: '¡Perfecto! Taller de pilas terminado 💪' }),
      ];
    },
    real: 'No mezcles pilas nuevas con viejas ni de distintos tipos, y nunca las pongas en cortocircuito: se calientan y pueden reventar. Las gastadas, al contenedor de pilas.',
  },

  // ============ 9 · Mudanza ============
  9: {
    level: '3', title: 'Mudanza: ¿dónde enchufo cada cosa?', who: 'carmen', draw: 'cajas', concept: 'Circuitos C1 a C5 (ITC-BT-25)',
    contracted: 5.75,
    gen(r) { return { order: [...Array(10).keys()].sort(() => r() - 0.5) }; },
    card: () => ({ title: 'Los 5 circuitos de una vivienda', html: `<p>El reglamento (ITC-BT-25) reparte la casa en circuitos. Cada uno lleva su <b>PIA</b> y un cable de la sección justa:</p><table class="ctab"><tr><th>Circuito</th><th>Para qué</th><th>PIA</th><th>Cable</th></tr>${Object.entries(CIRCUITS).map(([id, c]) => `<tr><td><span class="dot" style="background:${c.color}"></span>${id}</td><td>${c.name.split('· ')[1]}</td><td>${c.In} A</td><td>${fmtN(c.cable, 1)} mm²</td></tr>`).join('')}</table><p class="tip">Cada enchufe lleva el color y la etiqueta de su circuito. Si te equivocas, toca empezar la mudanza de cero.</p>` }),
    ITEMS: ['bombilla', 'router', 'tele', 'estufa', 'nevera', 'microondas', 'horno', 'vitro', 'lavadora', 'termo'],
    setup(v, sim, ctx) {
      for (const r of ALL_LIGHTS) sim.appl['luz_' + r].on = true;
      ctx.state.placed = 0; this.spawn(v, ctx);
    },
    spawn(v, ctx) {
      ctx.world.clearBoxes(); ctx.state.carrying = null; ctx.state.placed = 0;
      for (const id of this.ITEMS) { ctx.sim.appl[id].present = false; ctx.sim.appl[id].on = false; }
      v.order.forEach((k, i) => {
        const id = this.ITEMS[k];
        ctx.world.spawnBox(id, 6.75 + (i % 2) * 1.5, 4.4 + Math.floor(i / 2) * 0.9, [CATALOG[id].name, '→ ' + ROOMS[CATALOG[id].room].name]);
      });
    },
    interact(v, ctx, data) {
      if (data.type === 'box') {
        if (ctx.state.carrying) { ctx.toast('Ya llevas una caja. Enchúfala primero.'); return true; }
        ctx.state.carrying = data.box; ctx.world.carry(data.box); ctx.sfx('pick');
        ctx.toast(data.box.id === 'bombilla' ? 'Llevas: Bombilla LED. Las luces no van en un enchufe: busca el portalámparas del C1 en la pared del pasillo, a media altura, entre la puerta del baño y la del lavadero.' : 'Llevas: ' + CATALOG[data.box.id].name + '. Busca su enchufe en: ' + ROOMS[CATALOG[data.box.id].room].name + '.');
        return true;
      }
      if (data.type === 'socket' && ctx.state.carrying) {
        const b = ctx.state.carrying, a = CATALOG[b.id], s = data.socket;
        if (s.room !== a.room) { ctx.toast(`Esta caja va a ${ROOMS[a.room].name}, no aquí.`, 'bad'); return true; }
        if (s.circuit !== a.c) {
          const sc = CIRCUITS[s.circuit], ac = CIRCUITS[a.c], I = a.W / V;
          let title, text;
          if (b.id === 'bombilla') { title = '¡INSPECCIÓN SUSPENDIDA!'; text = `Has intentado conectar la bombilla en un enchufe del ${s.circuit}. Las luces no van en enchufes: van en un punto de luz del C1.`; }
          else if (s.circuit === 'C1') { title = '¡AVERÍA!'; text = `Has conectado ${art(b.id)} (${fmtN(a.W)} W, ${A2(I)} A) en el circuito de las luces: C1, con cable de 1,5 mm² y PIA de 10 A. No está pensado para eso: el cable se calentaría y el PIA saltaría.`; }
          else if (sc.In < ac.In) { title = '¡AVERÍA!'; text = `Has enchufado ${art(b.id)} (${fmtN(a.W)} W) en el ${s.circuit} (${sc.name.split('· ')[1]}). Ese circuito tiene un cable de ${fmtN(sc.cable, 1)} mm² y un PIA de ${sc.In} A. ${cap(art(b.id))} necesita su circuito ${a.c}, con cable de ${fmtN(ac.cable, 1)} mm²: si funciona mucho rato junto a otros aparatos, el cable se calienta y el PIA salta cada dos por tres.`; }
          else { title = '¡INSPECCIÓN SUSPENDIDA!'; text = `Has enchufado ${art(b.id)} en el ${s.circuit}, un circuito reservado para ${sc.name.split('· ')[1].toLowerCase()}. Funcionaría, pero no cumple el reglamento: su sitio es el ${a.c} (${ac.name.split('· ')[1]}).`; }
          ctx.averia(title, text, s.pos, () => this.spawn(v, ctx));
          return true;
        }
        ctx.world.removeBox(b); ctx.state.carrying = null;
        ctx.sim.appl[b.id].present = true;
        if (['bombilla', 'nevera', 'router'].includes(b.id)) ctx.sim.appl[b.id].on = true;
        ctx.state.placed++; ctx.sfx('place'); ctx.toast('✔ ' + a.name + ' en el ' + a.c + '. ¡Bien!', 'good');
        return true;
      }
      return false;
    },
    steps: v => [
      img('cajas'),
      msg('Hola, electricista 📦 Han llegado los nuevos del 3.º A y el camión de la mudanza ha dejado todo en el pasillo.'),
      msg('El piso es igual que el tuyo y tiene 5,75 kW contratados. ¿Les ayudas a enchufar cada aparato en su circuito? Que luego salta todo y me llaman a mí…'),
      lola('Ojo: si enchufas algo en un circuito que no le toca, la instalación queda en peligro y hay que empezar la mudanza de cero. Repasa el apunte antes.'),
      card(),
      ask({ q: 'Antes de nada, para que me quede tranquila: el horno y la vitro van juntos en el C3. ¿De cuántos amperios es su PIA?', kind: 'num', answer: 25, tol: 'exact', unit: 'A', show: '25 A', hints: ['Mira el apunte o el propio cuadro del pasillo.', 'Es el circuito que más potencia lleva de toda la casa.'], ok: 'Vale, vale. ¡A por las cajas!' }),
      goal(c => `Lleva cada caja a su enchufe (${c.state.placed || 0}/10). Coge con E y enchufa con E`, c => c.state.placed >= 10),
      goal('Enciende el horno y la vitro a la vez: el C3 tiene que aguantar', c => c.sim.working('horno') && c.sim.working('vitro')),
      goal('Apaga el horno y la vitro', c => !c.sim.appl.horno.on && !c.sim.appl.vitro.on),
      ask({ final: true, q: '¿Por qué la lavadora y el termo van en su propio circuito (C4) y no en los enchufes normales del C2?', kind: 'choice', options: ['Porque son de agua, y el agua necesita un circuito especial aparte', 'Gastan mucha potencia mucho rato: cable de 4 mm² y PIA de 20 A', 'Porque así la factura los cobra aparte, a otro precio'], correct: 1, hints: ['Mira cuántos vatios tienen la lavadora y el termo.', 'Más vatios → más amperios → hace falta más cable.'], ok: '¡Gracias! Los nuevos te van a invitar a la fiesta de bienvenida 🎉' }),
    ],
    real: 'En una mudanza de verdad no hay que tocar el cuadro: basta con enchufar cada aparato en su sitio. Si una toma está suelta o quemada, se avisa a un electricista.',
  },

  // ============ 10 · Gamer ============
  10: {
    level: '3', title: 'La habitación gamer', who: 'iker', draw: 'gamer', concept: 'Sobrecarga: parte térmica', contracted: 5.75,
    gen(r) {
      for (let k = 0; k < 500; k++) {
        const W = { pc: pick(r, [450, 500, 550, 600]), monitor: 40, tele: 150, router: 10, estufa: pick(r, [1800, 1900, 2000]), radiador: pick(r, [1800, 1900, 2000]) };
        const I = sumW(Object.keys(W), W) / V;
        if (I / 16 >= 1.2 && I / 16 <= 1.4) return { W };
      }
      return { W: { pc: 600, monitor: 40, tele: 150, router: 10, estufa: 2000, radiador: 2000 } };
    },
    card: () => ({ title: 'Sobrecarga y parte térmica', html: `<p>Todos los enchufes del salón y del dormitorio son del mismo circuito: el <b>C2</b>, con PIA de <b>16 A</b>. Sus corrientes se suman: <span class="f">I = suma de W ÷ 230</span>.</p><p>Si pasa un poco más de la cuenta (una <b>sobrecarga</b>), salta la <b>parte térmica</b> del PIA. Es <b>lenta</b>: por encima de 1,13 veces la In tarda un rato (en el juego, de 20 a 30 min si te pasas poco).</p><p class="tip">Barra verde: por debajo del 80 %. Amarilla: del 80 al 100 %. Roja: te estás pasando.</p>` }),
    slots: v => labelSlots(['pc', 'monitor', 'estufa', 'radiador', 'tele', 'router']),
    locked: ['pc', 'monitor', 'estufa', 'radiador', 'tele'], lockMsg: '¡Quieto! No enciendas nada todavía, que estoy actualizando el juego. Dime primero si va a saltar 🙏',
    setup(v, sim) { baseHouse(sim); sim.appl.radiador.present = true; for (const [id, w] of Object.entries(v.W)) sim.appl[id].W = w; },
    tick(v, ctx, dtMin) {
      const s = ctx.sim, I = s.demandI('C2');
      if (ctx.goalTag === 'aguanta' && s.circ.C2.on && s.working('pc') && I < 16) ctx.state.okMin = (ctx.state.okMin || 0) + dtMin; else if (ctx.goalTag === 'aguanta') ctx.state.okMin = 0;
    },
    steps(v) {
      const ids = Object.keys(v.W), Wt = sumW(ids, v.W), I = Wt / V;
      return [
        img('gamer'),
        msg('¡Ey, crack! 🎮 Esta noche juego la final de un torneo online y en mi cuarto hace un frío que pela.'),
        msg('En mi cuarto tendré encendidos el PC, el monitor y la estufa. Y mi madre estará en el salón con el radiador y la tele.'),
        msg('Tenemos 5,75 kW contratados, así que por el contador no hay problema. ¿Pero saltará algo del cuadro? ¡No me puedo desconectar en plena final!'),
        lola('Tu casa es igual que la de Iker, así que pruébalo en la tuya. Todo eso va por el C2. Para calcular su corriente necesitas los vatios de cada cosa: lee las etiquetas (Q). El router también cuenta, que está siempre encendido.'),
        labelsGoal(['pc', 'monitor', 'estufa', 'radiador', 'tele', 'router'], 'dormitorio y salón'),
        card(),
        ask({ q: 'Con todo eso encendido, ¿cuántos amperios pasarán por el C2?', kind: 'num', answer: I, tol: 'rel2', unit: 'A', show: A2(I) + ' A', needs: ids.map(i => 'W_' + i), hints: ['Suma todos los vatios del C2 y divide entre 230.', `Total: ${fmtN(Wt)} W.`, `${fmtN(Wt)} ÷ 230 = ?`], ok: 'Uf, eso suena a mucho… ¿y qué pasará?' }),
        ask({ q: 'Con esa corriente y un PIA de 16 A, ¿qué va a pasar?', kind: 'choice', options: ['Nada: el C2 aguanta sin problema', 'Salta al instante, como en un cortocircuito', 'Salta, pero tras un rato: es una sobrecarga'], correct: 2, show: 'Salta tras un rato (sobrecarga)', hints: ['Compara tu resultado con los 16 A del PIA.', 'Por encima de 1,13 × In (unos 18 A) la parte térmica acaba saltando. Para que salte al instante haría falta un cortocircuito: 160 A o más.'], ok: '¿En serio? Vale, lo encendemos todo a ver si tienes razón…' }),
        unlock(),
        goal('Enciende PC, monitor y estufa (dormitorio), y radiador y tele (salón)', c => ['pc', 'monitor', 'estufa', 'radiador', 'tele'].every(id => c.sim.appl[id].on)),
        goal('Mira el amperímetro del C2 y espera… (unos 20-30 min de juego; R acelera)', c => c.trips.some(t => t.what === 'C2' && t.kind === 'thermal')),
        msg('NOOOO, se me ha ido todo 😭 Menos mal que era el calentamiento. ¿Cómo lo arreglo?'),
        lola('Reparte la carga: con 16 A no caben a la vez la estufa, el radiador, el PC y la tele. Apaga lo que sobre y luego sube el C2.'),
        goal('Apaga lo que sobre para que el C2 baje de 16 A, pero con el PC encendido', c => c.sim.appl.pc.on && c.sim.demandI('C2') < 16),
        goal(c => `Sube el C2 en el cuadro y comprueba que aguanta 5 min (${Math.min(5, Math.floor(c.state.okMin || 0))}/5)`, c => (c.state.okMin || 0) >= 5, { tag: 'aguanta' }),
        ask({ final: true, q: 'Para mi blog de gamer: ¿qué parte del magnetotérmico ha saltado y por qué?', kind: 'choice', options: ['La parte magnética, porque había un cortocircuito', 'La parte térmica, porque había una sobrecarga', 'El diferencial, porque había una fuga a tierra'], correct: 1, hints: ['¿Ha saltado al instante o ha tardado?', 'Lenta = térmica. Instantánea = magnética.'], ok: 'GG 🏆 ¡Te debo una partida!' }),
      ];
    },
    real: 'Nada de regletas en cascada (una enchufada en otra) para enchufar más cosas: el cable de la regleta se calienta. Si el PIA salta, se reparte la carga; no se cambia por uno más grande.',
  },

  // ============ 11 · Lámpara ============
  11: {
    level: '3', title: 'Chispazo con la lámpara vieja', who: 'pili', draw: 'lampara', concept: 'Cortocircuito: parte magnética. Medir continuidad',
    gen(r) { return { lampW: pick(r, [40, 60, 75]) }; },
    card: () => ({ title: 'Cortocircuito y parte magnética', html: `<p>En un <b>cortocircuito</b> la fase y el neutro se tocan sin pasar por el aparato. La resistencia es casi cero, así que la corriente se dispara a cientos de amperios.</p><p>Lo detecta la <b>parte magnética</b> del PIA, que salta <b>al instante</b>. En los PIA de curva C, salta seguro cuando la corriente llega a <span class="f">10 × In</span>.</p><p class="tip">Con el polímetro en continuidad (🔊), un cable sano entre las dos patillas de una lámpara no pita: la bombilla tiene resistencia. Si pita (casi 0 Ω), hay cortocircuito.</p>` }),
    slots: v => ({ Rl: { label: 'Resistencia entre las patillas', src: { bench: 1 }, unit: 'Ω', d: 1 } }),
    setup(v, sim) {
      baseHouse(sim); const l = sim.appl.lampara; l.present = true; l.fault = 'short'; l.W = v.lampW; l.on = true; l.unplugged = true;
      sim.appl.tele.on = true; sim.circ.C2.on = false; sim.circ.C2.trip = 'magnetic';
    },
    interact(v, ctx, data) {
      if (data.type === 'appl' && data.id === 'lampara') {
        if (ctx.goalTag === 'medir') { ctx.openBench(); return true; }
        if (ctx.goalTag === 'enchufar') { ctx.sim.appl.lampara.unplugged = false; ctx.sim.appl.lampara.on = true; ctx.sfx('place'); ctx.toast('Lámpara enchufada (solo en el juego). Ahora sube el C2…'); return true; }
        if (ctx.goalTag === 'retirar') { ctx.sim.appl.lampara.present = false; ctx.sim.appl.lampara.on = false; ctx.sfx('pick'); ctx.toast('Lámpara retirada. Al punto limpio o a reparar, no al salón.'); ctx.state.removed = true; return true; }
        ctx.toast('Ahora no toca hacer nada con la lámpara.'); return true;
      }
      return false;
    },
    actionLabel(v, ctx, data) {
      if (data.type === 'appl' && data.id === 'lampara') return { medir: 'Medir el enchufe de la lámpara con el polímetro', enchufar: 'Enchufar la lámpara (solo en el juego)', retirar: 'Desenchufar y retirar la lámpara' }[ctx.goalTag] || 'Lámpara vieja (desenchufada)';
      return null;
    },
    steps(v) {
      return [
        img('lampara'),
        msg('¡Ay, qué susto! 😨 He sacado del trastero la lámpara de pie de mi madre. El cable está un poco pelado cerca del enchufe…'),
        msg('La enchufé y ¡FLASH! Chispazo y se fue la luz del salón. Ya la he desenchufado. ¿Puedes venir a mirarla? (Y traer pan, ya que estás.)'),
        lola('Regla de oro: algo que ha dado un chispazo no se vuelve a enchufar sin medirlo antes. Ve al salón, apunta a la lámpara y pulsa E para medirla con el polímetro.'),
        card(),
        { t: 'bench', puzzle: 'lampara', tag: 'medir', text: 'Mide con el polímetro entre las dos patillas del enchufe de la lámpara (E sobre la lámpara)', tasks: [
          { id: 'Rl', text: 'Continuidad (🔊) u Ω entre las dos patillas', slot: 'Rl', test: r => (r.mode === 'CONT' || r.mode === 'OHM') && r.jack === 'V' && [r.red, r.black].sort().join() === 'F,N' },
        ] },
        ask({ q: '¡Ha pitado! ¿Qué le pasa a mi lámpara?', kind: 'choice', options: ['Nada: pitar significa que el cable está entero', 'La fase y el neutro se tocan: hay un cortocircuito', 'La bombilla está fundida y el filamento se ha cortado'], correct: 1, needs: ['Rl'], hints: ['Casi 0 Ω entre las dos patillas: ¿por dónde pasaría la corriente?', 'Sin pasar por la bombilla, directa de un cable al otro.'], ok: '¡Madre mía! ¿Y por eso saltó tan rápido?' }),
        ask({ q: 'Por eso saltó el PIA del C2. ¿Cómo saltó?', kind: 'choice', options: ['Tras 20-30 minutos, por la parte térmica', 'Al instante, por la parte magnética', 'No fue el PIA, fue el contador'], correct: 1, hints: ['En un cortocircuito, ¿la corriente es un poco más grande o muchísimo más grande?'], ok: 'Ya veo…' }),
        ask({ q: 'El PIA del C2 es de 16 A y curva C. ¿A partir de cuántos amperios salta seguro la parte magnética?', kind: 'num', answer: 160, tol: 'rel2', unit: 'A', show: '160 A', hints: ['La parte magnética salta seguro con 10 veces la In.', '10 × 16 = ?'], ok: '¡Cuánta corriente! Normal que hiciera chispas.' }),
        lola('Vamos a comprobarlo, pero solo porque es un juego: en la vida real, NUNCA. Enchufa la lámpara (E sobre ella) y luego sube el C2.'),
        goal('Enchufa la lámpara (E) y sube el C2 en el cuadro: mira cómo salta al instante', c => c.trips.some(t => t.what === 'C2' && t.kind === 'magnetic'), { tag: 'enchufar' }),
        goal('Desenchufa y retira la lámpara (E sobre ella)', c => c.state.removed, { tag: 'retirar' }),
        goal('Sube el C2 en el cuadro', c => c.sim.circ.C2.on),
        goal('Comprueba que la tele vuelve a funcionar', c => c.sim.working('tele')),
        ask({ final: true, q: 'Para que no se me olvide: una sobrecarga y un cortocircuito, ¿cuál hace saltar la parte térmica, la lenta?', kind: 'choice', options: ['El cortocircuito', 'La sobrecarga', 'Los dos igual'], correct: 1, hints: ['La térmica actúa cuando el cable se va calentando poco a poco.'], ok: '¡Gracias! La lámpara, al punto limpio. Y el pan, ¿lo has traído? 🥖' }),
      ];
    },
    real: 'Si un aparato da un chispazo, no se vuelve a enchufar. Y si al subir el PIA vuelve a saltar, se deja bajado y se llama a un electricista.',
  },

  // ============ 12 · PIA de 25 A ============
  12: {
    level: '3', title: 'El vecino quiere poner un PIA de 25 A', who: 'raul', draw: 'pia', concept: 'El PIA protege el cable', contracted: 6.9,
    gen(r) {
      for (let k = 0; k < 500; k++) {
        const W = { estufa: pick(r, [1800, 1900, 2000]), radiador: pick(r, [1800, 1900, 2000]), calefactor: pick(r, [1000, 1200, 1500]), pc: pick(r, [450, 500, 550, 600]), monitor: 40, tele: 150, router: 10 };
        const I = sumW(Object.keys(W), W) / V;
        if (I >= 23.3 && I <= 24.5) return { W };
      }
      return { W: { estufa: 2000, radiador: 2000, calefactor: 1000, pc: 450, monitor: 40, tele: 150, router: 10 } };
    },
    card: () => ({ title: 'El PIA protege el cable', html: `<p>El magnetotérmico (PIA) protege <b>los cables</b> de la instalación, no a las personas. Se elige según lo que aguanta el cable.</p><p>El cable de <b>2,5 mm²</b> del C2 aguanta de forma continua unos <b>20 A</b> sin pasar de <b>70 °C</b>, el máximo para su aislante de PVC (valor orientativo: depende de cómo esté instalado). Por eso lleva un PIA de <b>16 A</b>, con margen.</p><p class="tip">Con un PIA de 25 A podrían pasar 22, 23 o 24 A durante horas sin que salte nada… y el cable se cuece dentro de la pared.</p>` }),
    slots: v => labelSlots(['estufa', 'radiador', 'calefactor', 'pc', 'monitor', 'tele', 'router']),
    locked: ['estufa', 'radiador', 'calefactor', 'pc', 'monitor', 'tele'], lockMsg: 'Eh, eh, espera: antes de encender nada dime qué va a pasar, que tú eres el experto 🤨',
    setup(v, sim, ctx) {
      for (const r of ALL_LIGHTS) sim.appl['luz_' + r].on = true;
      for (const [id, w] of Object.entries(v.W)) { sim.appl[id].present = true; sim.appl[id].W = w; }
      sim.appl.router.on = true;
      sim.circ.C2.In = 25; ctx.world.setPIALabel('C2', 25);
      ctx.world.setRegistroVisible(true);
      ctx.state.swapped = false;
    },
    cleanup(v, ctx) { ctx.world.setPIALabel('C2', 16); ctx.world.setRegistroVisible(false); },
    interact(v, ctx, data) {
      if (data.type === 'lever' && data.id === 'C2' && ctx.goalTag === 'swap' && !ctx.state.swapped) {
        if (ctx.sim.iga.on) { ctx.mistake('¡Quieto! Antes de tocar nada en el cuadro, baja el IGA para trabajar sin tensión.'); return true; }
        ctx.sim.circ.C2.In = 16; ctx.world.setPIALabel('C2', 16); ctx.state.swapped = true; ctx.sim.circ.C2.heat = 0;
        ctx.sfx('place'); ctx.toast('PIA de 16 A colocado en el C2. Ahora sí protege el cable.', 'good'); return true;
      }
      return false;
    },
    actionLabel(v, ctx, data) { if (data.type === 'lever' && data.id === 'C2' && ctx.goalTag === 'swap' && !ctx.state.swapped) return 'Cambiar el PIA del C2: 25 A → 16 A'; return null; },
    onTrip(v, ctx, ev) { if (ctx.state.swapped) ev.after = 'swap'; },
    steps(v) {
      const ids = Object.keys(v.W), Wt = sumW(ids, v.W), I = Wt / V;
      return [
        img('pia'),
        msg('Buenas. Soy Raúl, el del 4.º A 🔧. Estoy harto de que me salte el C2 en invierno.'),
        msg('He comprado un PIA de 25 A en la ferretería y lo he cambiado yo mismo. Problema resuelto, ¿no? Mi cuñado dice que es peligroso, pero desde entonces no ha saltado ni una vez.'),
        lola('Mmm… Vamos a demostrarle a Raúl lo que pasa. Para probarlo en tu casa, he puesto en tu C2 un PIA de 25 A como el suyo. Primero, los vatios de todo lo que tiene en el C2: lee las etiquetas (Q).'),
        labelsGoal(['estufa', 'radiador', 'calefactor', 'pc', 'monitor', 'tele', 'router'], 'dormitorio y salón'),
        card(),
        ask({ q: 'A ver, tú que sabes tanto: con todo encendido, ¿cuántos amperios pasan por mi C2?', kind: 'num', answer: I, tol: 'rel2', unit: 'A', show: A2(I) + ' A', needs: ids.map(i => 'W_' + i), hints: ['Suma los vatios y divide entre 230.', `Total: ${fmtN(Wt)} W.`], ok: '¿Y qué? Mi PIA es de 25 A, me sobra.' }),
        ask({ q: 'Con mi PIA de 25 A y esa corriente, ¿qué pasa?', kind: 'choice', options: ['Salta enseguida por la parte magnética del PIA', 'Salta por la parte térmica, aunque tarda un buen rato en hacerlo', 'No salta, y el cable se calienta más de lo que aguanta'], correct: 2, show: 'No salta nunca; el cable se calienta de más', hints: ['Compara la corriente con 25 A: solo salta por encima de 1,13 × In.', `${A2(I)} ÷ 25 = ${A2(I / 25)}. Pero el cable de 2,5 mm² solo aguanta unos 20 A…`], ok: 'Pues enciéndelo todo y lo vemos, sabelotodo.' }),
        unlock(),
        goal('Enciende estufa, calefactor y PC (dormitorio), y radiador y tele (salón)', c => ['estufa', 'calefactor', 'pc', 'radiador', 'tele'].every(id => c.sim.appl[id].on)),
        goal('Mira el termómetro del cable en la caja de registro del dormitorio y espera a que pase de 70 °C', c => c.sim.circ.C2.temp > 70),
        msg('Vale, vale… ¿80 grados dentro de mi pared? 😰 Arréglalo, por favor.'),
        goal('Baja el IGA en el cuadro para trabajar sin tensión', c => !c.sim.iga.on),
        goal('Cambia el PIA del C2 por uno de 16 A (apunta al C2 y pulsa E)', c => c.state.swapped, { tag: 'swap' }),
        goal('Sube el IGA, déjalo todo encendido y comprueba que ahora el PIA corta', c => c.state.swapped && c.trips.some(t => t.what === 'C2' && t.kind === 'thermal' && t.after === 'swap')),
        ask({ final: true, q: 'Para que se lo explique a mi cuñado: ¿a quién protege el magnetotérmico?', kind: 'choice', options: ['A las personas que tocan un enchufe o un cable', 'A los aparatos enchufados, para que no se estropeen ni se quemen', 'A los cables de la instalación, para que no se calienten'], correct: 2, hints: ['230 mA por el cuerpo de una persona ya son peligrosísimos, y un PIA de 16 A ni se entera.', 'Se elige según la sección del cable.'], ok: 'Vale, tenías razón. Y mi cuñado también 🙄 Gracias.' }),
      ];
    },
    real: 'Cambiar un PIA es trabajo de un electricista: se corta, se comprueba que no hay tensión, y nunca se pone un PIA más grande de lo que aguanta el cable.',
  },
};

// misiones del prólogo y los capítulos 1 a 4 (archivo aparte)
Object.assign(MISSIONS, MISSIONS_INTRO, MISSIONS_PC, MISSIONS_SAFETY, MISSIONS_ENERGY, MISSIONS_FINAL);
Object.assign(DRAW, DRAW_INTRO, DRAW_PC, DRAW_SAFETY, DRAW_ENERGY, DRAW_FINAL);
