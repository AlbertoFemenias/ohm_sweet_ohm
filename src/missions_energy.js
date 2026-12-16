// Capítulos 8 y 9 · Que no se apague nunca (SAI) y Energía del sol (placas).
// En el SAI se usa solo la cifra en W; los VA se nombran, pero no entran en las cuentas.
import { pick, fmt, fmtN } from './util.js';
import { msg, lola, img, card, goal, ask, fill, unlock, labelSlots, labelsGoal, baseHouse } from './mlib.js';

const tx = (t, c = '#111') => `font-family="Space Grotesk,sans-serif" font-weight="700" font-size="${t}" fill="${c}"`;
const EFF = 0.85;

export const DRAW_ENERGY = {
  sai: `<svg viewBox="0 0 200 110"><rect x="20" y="20" width="60" height="80" rx="6" fill="#2b2b33" stroke="#111" stroke-width="3"/><circle cx="38" cy="36" r="5" fill="#51cf66"/><text x="50" y="80" text-anchor="middle" ${tx(14, '#ffd43b')}>SAI</text><path d="M80 60 h30" stroke="#111" stroke-width="4"/><rect x="110" y="45" width="40" height="30" rx="4" fill="#fff" stroke="#111" stroke-width="3"/><path d="M118 70 v-14 M126 70 v-18 M134 70 v-10" stroke="#1c7ed6" stroke-width="3"/><rect x="155" y="40" width="34" height="40" rx="4" fill="#15151c" stroke="#111" stroke-width="3"/><circle cx="172" cy="60" r="6" fill="#e03131"/><text x="100" y="18" text-anchor="middle" ${tx(13)}>⚡✖ y sigue encendido</text></svg>`,
  placas: `<svg viewBox="0 0 200 110"><circle cx="170" cy="22" r="14" fill="#ffd43b" stroke="#f59f00" stroke-width="3"/><path d="M20 90 L60 40 L160 40 L120 90Z" fill="#1d3557" stroke="#111" stroke-width="3"/><path d="M45 65 h100 M52 56 L95 56 M80 40 L50 90 M110 40 L80 90 M140 40 L110 90" stroke="#a8dadc" stroke-width="2"/><text x="100" y="106" text-anchor="middle" ${tx(13)}>continua → inversor → 230 V~</text></svg>`,
};

// SAI con router y grabadora (y a veces la tele del portal)
function saiHouse(sim, { Wh = 108, maxW = 360, on = ['router', 'nas'] } = {}) {
  baseHouse(sim);
  const s = sim.appl.sai; s.present = true; s.on = true;
  sim.appl.nas.present = true; sim.appl.nas.on = true;
  Object.assign(sim.ups, { present: true, on: true, Wh, cap: Wh, eff: EFF, maxW });
  for (const id of on) { sim.appl[id].ups = true; sim.appl[id].present = true; sim.appl[id].on = true; }
}

export const MISSIONS_ENERGY = {
  // ============ 81 · Un apagón de 2 segundos ============
  81: {
    level: '8', title: 'Un apagón de 2 segundos', who: 'carmen', draw: 'sai', concept: 'El SAI: batería, cargador e inversor',
    gen: () => ({}),
    card: () => ({ title: 'El SAI', html: `<p>Un <b>SAI</b> (sistema de alimentación ininterrumpida) se enchufa a la pared, y los aparatos delicados se enchufan a él. Por dentro tiene tres partes:</p><p>🔋 Una <b>batería</b>, que guarda energía en continua.</p><p>🔌 Un <b>cargador</b>, que la mantiene llena mientras hay red.</p><p>🔁 Un <b>inversor</b>, que convierte la continua de la batería en alterna de 230 V. Hace lo contrario que la fuente del PC.</p><p>Si se va la luz, el SAI sigue dando 230 V a lo que tiene enchufado y pita para avisar.</p>` }),
    setup(v, sim) { baseHouse(sim); sim.appl.sai.present = true; sim.appl.nas.present = true; sim.appl.nas.on = true; },
    steps: v => [
      img('sai'),
      msg('Hola otra vez 👋. Tengo un problema en la portería: cada vez que hay un microcorte de luz, aunque dure 2 segundos, el router y la grabadora de las cámaras del portal se reinician. ¡Y se pierden minutos de grabación! 😩'),
      lola('En tu salón tienes el mismo router y la misma grabadora. Simula el microcorte bajando el C2, que es el circuito de esos enchufes.'),
      goal('Baja el C2 en el cuadro y mira el router y la grabadora del salón', c => !c.sim.circ.C2.on),
      ask({ q: '¿Qué les ha pasado al router y a la grabadora?', kind: 'choice', options: ['Siguen encendidos: la red de la calle tarda en vaciarse', 'Se han apagado: sin red, no tienen de dónde sacar electricidad'], correct: 1, hints: ['Mira sus lucecitas.'], ok: 'Eso me pasa a mí cada dos por tres.' }),
      goal('Vuelve a subir el C2', c => c.sim.circ.C2.on),
      card(),
      { t: 'do', fn: c => { const s = c.sim; Object.assign(s.ups, { present: true, on: true, Wh: 108, cap: 108, eff: EFF, maxW: 360 }); s.appl.sai.on = true; s.appl.router.ups = true; s.appl.nas.ups = true; } },
      lola('Ya he instalado un SAI en el salón (el aparato negro junto a la tele) y he enchufado a él el router y la grabadora. Prueba otra vez.'),
      goal('Baja otra vez el C2: ¿siguen encendidos el router y la grabadora?', c => !c.sim.circ.C2.on && c.sim.working('router') && c.sim.working('nas')),
      ask({ q: 'Sin red, ¿de dónde sacan ahora la electricidad?', kind: 'choice', options: ['De la batería del SAI', 'Del contador, que guarda algo de reserva', 'De los condensadores del propio router'], correct: 0, hints: ['¿Qué parte del SAI guarda energía?'], ok: '¡Siguen grabando! 🎥' }),
      ask({ q: 'La batería da continua, pero el router necesita 230 V de alterna. ¿Quién hace la conversión?', kind: 'choice', options: ['La fuente del PC', 'El inversor del SAI: convierte continua en alterna', 'Nadie: el router funciona con cualquier cosa'], correct: 1, hints: ['Es lo contrario de lo que hace la fuente del PC.'], ok: 'Correcto.' }),
      goal('Sube el C2: el SAI vuelve a cargar su batería', c => c.sim.circ.C2.on && !c.sim.ups.onBatt),
      ask({ final: true, q: '¿Qué tres partes tiene un SAI?', kind: 'choice', options: ['Batería, cargador e inversor', 'Contador, cuadro y diferencial', 'Pila, bombilla e interruptor'], correct: 0, hints: ['Míralo en el apunte (H).'], ok: '¡Adiós a los microcortes! Te debo una 🙌' }),
    ],
    real: 'Un SAI se enchufa a un enchufe normal y los aparatos a él. No se abre: su batería y su inversor tienen tensiones peligrosas aunque esté desenchufado.',
  },

  // ============ 82 · ¿Cuánto aguanta? ============
  82: {
    level: '8', title: '¿Cuánto aguanta?', who: 'carmen', draw: 'sai', concept: 'Wh de la batería y autonomía',
    gen(r) {
      const Ah = pick(r, [7, 9]), n = pick(r, [1, 2]), Wh = 12 * n * Ah;
      const W = { router: pick(r, [8, 10, 12]), nas: pick(r, [20, 25, 30]), tele: pick(r, [100, 120, 150]) };
      const load = W.router + W.nas + W.tele;
      return { Ah, n, Wh, W, load, aut: Wh * EFF / load * 60, aut2: Wh * EFF / (W.router + W.nas) * 60 };
    },
    card: () => ({ title: 'Energía de la batería y autonomía', html: `<p>La energía que guarda una batería: <span class="f">Wh = V × Ah</span>. Una de 12 V y 9 Ah guarda 108 Wh.</p><p>Con dos baterías <b>en serie</b> (como las pilas), se suman los voltios: 24 V × 9 Ah = 216 Wh.</p><p>El inversor pierde algo por el camino (rendimiento de ejemplo: 85 %). La <b>autonomía</b> es:</p><p><span class="f">minutos = Wh × 0,85 ÷ W de la carga × 60</span></p><p class="tip">Cuanto menos enchufes al SAI, más aguanta.</p>` }),
    slots: v => ({ ...labelSlots(['router', 'nas', 'tele']), bat: { label: 'Baterías del SAI', given: `${v.n} × 12 V, ${v.Ah} Ah${v.n > 1 ? ' (en serie)' : ''}`, text: true }, Tmed: { label: 'Autonomía medida', unit: 'min', d: 1 } }),
    setup(v, sim) { saiHouse(sim, { Wh: v.Wh, on: ['router', 'nas', 'tele'] }); for (const [id, w] of Object.entries(v.W)) sim.appl[id].W = w; },
    steps(v) {
      return [
        img('sai'),
        msg('¡El SAI es una maravilla! Ahora tengo enchufados a él el router, la grabadora de las cámaras y la tele del portal para verlas. Pero si un día el apagón es largo… ¿cuánto aguanta? ⏱️'),
        lola('En tu salón está montado igual. Necesitas los vatios de lo que va enchufado al SAI y los datos de sus baterías.'),
        labelsGoal(['router', 'nas', 'tele'], 'salón'),
        msg(`La pegatina de debajo del SAI dice: ${v.n} batería${v.n > 1 ? 's' : ''} de 12 V y ${v.Ah} Ah${v.n > 1 ? ', en serie' : ''}.`), fill('bat'),
        card(),
        ask({ q: '¿Cuántos Wh de energía guardan las baterías del SAI?', kind: 'num', answer: v.Wh, tol: 'rel2', unit: 'Wh', show: v.Wh + ' Wh', needs: ['bat'], hints: ['Wh = V × Ah.', v.n > 1 ? 'En serie se suman los voltios: 12 + 12 = 24 V.' : 'Es una sola batería de 12 V.'], ok: 'Bien.' }),
        ask({ q: '¿Cuántos vatios suman los aparatos enchufados al SAI?', kind: 'num', answer: v.load, tol: 'rel2', unit: 'W', show: v.load + ' W', needs: ['W_router', 'W_nas', 'W_tele'], hints: ['Suma los tres de la pizarra.'], ok: 'Vale.' }),
        ask({ q: '¿Cuántos minutos aguantará? (rendimiento del 85 %)', kind: 'num', answer: v.aut, tol: 'rel2', unit: 'min', show: fmt(v.aut, 1) + ' min', hints: ['minutos = Wh × 0,85 ÷ W × 60', `${v.Wh} × 0,85 ÷ ${v.load} × 60 = ?`], ok: '¿Seguro? Vamos a comprobarlo.' }),
        lola('Comprobémoslo de verdad: simula un apagón largo bajando el C2 y deja que el SAI se descargue. Yo cronometro.'),
        goal('Baja el C2 y espera a que se agote la batería del SAI (mantén R para ir más rápido)', c => c.events.includes('upsEmpty')),
        { t: 'do', fn: c => c.fill('Tmed', c.sim.ups.tEmpty - c.sim.ups.tBatt) },
        { t: 'msg', who: 'lola', text: c => `Ha aguantado ${fmt(c.sv.Tmed, 1)} minutos y tú calculaste ${fmt(v.aut, 1)}. ¡Las cuentas funcionan!` },
        goal('Sube el C2 para que el SAI recargue la batería', c => c.sim.circ.C2.on),
        ask({ q: 'Carmen necesita que aguante al menos 45 minutos. Si quita la tele del SAI y deja solo el router y la grabadora, ¿cuántos minutos aguantaría?', kind: 'num', answer: v.aut2, tol: 'rel2', unit: 'min', show: fmt(v.aut2, 0) + ' min', needs: ['W_router', 'W_nas'], hints: ['La misma fórmula, pero con menos vatios.', `${v.Wh} × 0,85 ÷ ${v.W.router + v.W.nas} × 60 = ?`], ok: '¡De sobra! La tele, a un enchufe normal.' }),
        ask({ final: true, q: 'En la etiqueta del SAI pone «600 VA / 360 W». ¿Qué cifra miras para saber cuánto le puedes enchufar?', kind: 'choice', options: ['Los 600 VA', 'Los 360 W', 'La suma: 960'], correct: 1, hints: ['Tus cuentas son en vatios.'], ok: 'Perfecto. Los VA los dejamos para otro curso 😉' }),
      ];
    },
    real: 'Las baterías de los SAI se gastan con los años (unos 3 a 5). Si pita sin motivo o aguanta poco, toca cambiarlas: lo hace el servicio técnico.',
  },

  // ============ 83 · ¿Qué enchufo al SAI? ============
  83: {
    level: '8', title: '¿Qué enchufo al SAI?', who: 'raul', draw: 'sai', concept: 'Sobrecarga del SAI y tipos de SAI',
    gen: () => ({}),
    card: () => ({ title: 'Qué SAI y para qué', html: `<p><b>Qué se enchufa</b>: equipos delicados que no deben apagarse de golpe (PC, router, grabadoras, servidores). <b>Nunca</b> estufas, radiadores ni impresoras láser: piden muchísimos vatios.</p><p><b>Tipos de SAI</b>:</p><ul><li><b>Off-line</b>: deja pasar la red tal cual y, si se corta, pasa a batería. Barato. Para casa.</li><li><b>Interactivo</b>: además corrige las subidas y bajadas de tensión. Para zonas con red inestable.</li><li><b>Online</b> (doble conversión): todo pasa siempre por el inversor, sin ningún corte. Para servidores y hospitales.</li></ul>` }),
    locked: ['radiador'],
    setup(v, sim) { saiHouse(sim); const r = sim.appl.radiador; r.present = true; r.ups = true; },
    steps: v => [
      img('sai'),
      msg('Oye, he visto el SAI de la portería. Si aguanta apagones, le pido a Carmen que me deje enchufar ahí mi radiador y así no paso frío cuando se vaya la luz 😎'),
      lola('Raúl… 🤦‍♀️ Antes de que lo hagas, lo probamos en tu salón, que está montado igual que la portería: el radiador del salón ya va enchufado al SAI. Ojo, que el SAI da como mucho 360 W.'),
      ask({ q: 'El radiador gasta unos 1.800 W. ¿Qué pasará si lo enciendes enchufado al SAI?', kind: 'choice', options: ['Que calienta, pero vacía la batería del SAI en un ratito de nada', 'El SAI se sobrecarga y corta: 1.800 W es mucho más que 360 W', 'Nada: el SAI se adapta y toma de la red lo que le falte'], correct: 1, hints: ['Compara 1.800 W con 360 W.'], ok: 'Vamos a verlo (sin peligro: el SAI se protege solo).' }),
      unlock('radiador'),
      goal('Enciende el radiador del salón y mira qué hace el SAI', c => c.events.includes('upsOver')),
      ask({ q: '¿Qué les ha pasado al router y a la grabadora?', kind: 'choice', options: ['Nada: siguen con la batería del SAI', 'Se han apagado también: el SAI ha cortado toda su salida', 'Se han reiniciado, pero siguen con la red de casa'], correct: 1, hints: ['¿Siguen sus luces encendidas?'], ok: 'Por enchufar lo que no es, Carmen se queda sin cámaras.' }),
      goal('Apaga el radiador para que el SAI vuelva a funcionar', c => !c.sim.appl.radiador.on && !c.sim.ups.overload && c.sim.working('router')),
      card(),
      ask({ q: 'Para el router y la grabadora de Carmen, contra microcortes y apagones, ¿qué tipo de SAI basta?', kind: 'choice', options: ['Off-line (o interactivo)', 'Online: el más caro', 'Ninguno'], correct: 0, hints: ['Es para casa, y un instante de conmutación no le afecta.'], ok: 'Bien.' }),
      ask({ q: 'Para los servidores de un hospital, que no pueden tener ni un instante de corte, ¿qué tipo de SAI?', kind: 'choice', options: ['Off-line: conmuta a batería si se corta', 'Interactivo: además corrige la tensión', 'Online (doble conversión)'], correct: 2, hints: ['El que pasa siempre por el inversor.'], ok: 'Exacto.' }),
      ask({ q: 'En una aldea donde la tensión sube y baja a menudo, ¿cuál?', kind: 'choice', options: ['Interactivo: corrige subidas y bajadas', 'Off-line: conmuta a batería si se corta', 'Da igual: todos se comportan igual'], correct: 0, hints: ['El que corrige la tensión.'], ok: 'Correcto.' }),
      ask({ final: true, q: '¿Cuál de estas listas se puede enchufar a un SAI?', kind: 'choice', options: ['Estufa, radiador e impresora láser', 'PC, router y grabadora de cámaras', 'Lavadora y horno'], correct: 1, hints: ['Equipos delicados y de poco consumo.'], ok: 'Vaaale, el radiador a la pared y una manta 🧣' }),
    ],
    real: 'Nunca se enchufan estufas, radiadores ni impresoras láser a un SAI. Y no se enchufa un SAI a otro SAI ni a una regleta en cascada.',
  },

  // ============ 17 · Placas en el tejado ============
  17: {
    level: '9', title: 'Placas en el tejado', who: 'lola', draw: 'placas', concept: 'Placas en serie, kWp y kWh al día',
    gen(r) { return { Wp: pick(r, [400, 450]) }; },
    card: () => ({ title: 'Placas solares', html: `<p>Una placa solar da <b>continua</b> cuando le da el sol. Unidas <b>en serie</b> (como las pilas) suman su tensión: unos 30 V cada una.</p><p>Un <b>inversor</b> convierte esa continua en alterna de 230 V para la casa.</p><p><b>Wp</b> (vatios pico): lo que da una placa a pleno sol. <span class="f">kWp = n.º de placas × Wp ÷ 1.000</span></p><p>Energía al día (aproximada): <span class="f">kWh/día = kWp × horas de sol</span>. En una zona nublada, unas 3,5 h de media; en una media, 4,5; en una muy soleada, 5.</p><p>Lo que no se gasta en casa en ese momento se entrega a la red como <b>excedente</b>, y se compensa a un precio mucho menor (0,05 €/kWh, precio de ejemplo).</p><p class="tip">De noche, cero. Por eso la casa sigue conectada a la red (o necesita baterías).</p>` }),
    slots: v => ({ n: { label: 'Placas elegidas', src: { bench: 1 }, unit: 'placas', d: 0 }, P3: { label: 'Producción a las 3:00', src: { bench: 1 }, unit: 'kW', d: 2 } }),
    setup(v, sim) { baseHouse(sim); v.sol = v._sun; v.zona = 'tu zona'; },
    steps(v) {
      const sun = v._sun, kwp = c => c.sv.n * v.Wp / 1000;
      return [
        img('placas'),
        msg('El bloque quiere poner placas solares en el tejado y la comunidad me ha pedido números. Tú me ayudas 😎'),
        card(),
        msg(`Las placas son de ${v.Wp} Wp. En el tejado caben entre 4 y 10. Elige cuántas pondrías y prueba la gráfica moviendo la hora.`),
        { t: 'bench', puzzle: 'solar', text: 'En el banco: elige cuántas placas y mira la producción a lo largo del día', tasks: [
          { id: 'n', text: 'Elige el número de placas y pulsa Confirmar', slot: 'n', val: r => r.st.n || 4, test: r => !!r.st.confirmed },
          { id: 'p3', text: 'Mueve la hora hasta las 3:00 de la madrugada', slot: 'P3', val: () => 0, test: r => r.st.hour === 3 },
        ] },
        ask({ q: 'Las placas en serie suman su tensión. Con unos 30 V cada una, ¿cuántos voltios de continua llegan al inversor?', kind: 'num', answer: c => 30 * c.sv.n, tol: 'rel2', unit: 'V', needs: ['n'], hints: ['Como las pilas en serie: se suman.', 'n.º de placas × 30 V.'], ok: 'Bien.' }),
        ask({ q: '¿Cuántos kWp tiene la instalación que has elegido?', kind: 'num', answer: kwp, tol: 'rel2', unit: 'kWp', needs: ['n'], hints: ['kWp = n.º de placas × Wp ÷ 1.000.'], ok: 'Apuntado.' }),
        ask({ q: `Con ${fmtN(sun, 1)} horas de sol al día de media, ¿cuántos kWh producirán al día?`, kind: 'num', answer: c => kwp(c) * sun, tol: 'rel2', unit: 'kWh', needs: ['n'], hints: ['kWh/día = kWp × horas de sol.'], ok: 'Bastante, ¿no?' }),
        ask({ q: `Si toda esa energía se gasta en casa (sin excedentes), a ${fmt(v._price, 2)} €/kWh (precio de ejemplo), ¿cuánto se ahorra al año (365 días)?`, kind: 'num', answer: c => kwp(c) * sun * 365 * v._price, tol: 'rel2', unit: '€', needs: ['n'], hints: ['kWh/día × 365 × precio.'], ok: 'Se lo digo a la comunidad.' }),
        ask({ q: 'Las placas dan continua. ¿Qué aparato la convierte en alterna de 230 V para la casa?', kind: 'choice', options: ['El contador', 'El inversor', 'El diferencial, que vigila las fugas'], correct: 1, hints: ['El mismo que hay dentro del SAI.'], ok: 'Exacto: el inversor.' }),
        ask({ final: true, q: 'A las 3 de la madrugada, ¿cuánto producen las placas, y de dónde sale entonces la luz de casa?', kind: 'choice', options: ['Lo mismo que a mediodía: guardan la energía del día', 'Nada: la luz sale de la red (o de baterías, si las hay)', 'La mitad: la luna y las farolas también las cargan un poco'], correct: 1, needs: ['P3'], hints: ['Míralo en la gráfica del banco.'], ok: '¡Informe para la comunidad listo! ☀️' }),
      ];
    },
    real: 'Las placas y el inversor tienen tensiones de continua peligrosas incluso de día con todo «apagado»: la instalación y el mantenimiento son cosa de instaladores autorizados.',
  },
};
