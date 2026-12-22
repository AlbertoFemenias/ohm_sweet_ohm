// Prólogo y capítulos 1 a 4: de no saber qué es un electrón a entender la factura.
import { pick, fmt, fmtN } from './util.js';
import { redLoss, VOPTS } from './bench.js';
import { msg, lola, img, card, goal, ask, fill, unlock, labelSlots, labelsGoal, baseHouse } from './mlib.js';

const V = 230;
const A2 = x => fmt(x, 2);
const box = (t, c = '#111') => `font-family="Space Grotesk,sans-serif" font-weight="700" font-size="${t}" fill="${c}"`;

export const DRAW_INTRO = {
  apagon: `<svg viewBox="0 0 200 110"><rect width="200" height="110" fill="#1b1838"/><rect x="40" y="30" width="120" height="80" fill="#2b2547" stroke="#111" stroke-width="3"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${52 + c * 36}" y="${40 + r * 22}" width="24" height="14" fill="#0d0b18"/>`).join('')).join('')}<circle cx="168" cy="20" r="9" fill="#fff3bf"/><path d="M60 100 l40 -30 l6 4 l-40 30z" fill="#ffd43b" opacity=".85"/><circle cx="104" cy="72" r="6" fill="#fff3bf"/></svg>`,
  magnitudes: `<svg viewBox="0 0 200 110"><rect x="8" y="10" width="44" height="40" rx="8" fill="#ffd43b" stroke="#111" stroke-width="3"/><text x="30" y="38" text-anchor="middle" ${box(20)}>V</text><rect x="56" y="10" width="44" height="40" rx="8" fill="#74c0fc" stroke="#111" stroke-width="3"/><text x="78" y="38" text-anchor="middle" ${box(20)}>A</text><rect x="104" y="10" width="44" height="40" rx="8" fill="#ff8787" stroke="#111" stroke-width="3"/><text x="126" y="38" text-anchor="middle" ${box(20)}>Ω</text><rect x="152" y="10" width="44" height="40" rx="8" fill="#8ce99a" stroke="#111" stroke-width="3"/><text x="174" y="38" text-anchor="middle" ${box(20)}>W</text><path d="M20 80 h160" stroke="#1c7ed6" stroke-width="16" stroke-linecap="round"/><path d="M95 72 v16" stroke="#111" stroke-width="6"/>${[30, 60, 130, 160].map(x => `<circle cx="${x}" cy="80" r="4" fill="#fff"/>`).join('')}</svg>`,
  enchufe: `<svg viewBox="0 0 200 110"><rect x="20" y="25" width="70" height="70" rx="14" fill="#fff" stroke="#111" stroke-width="4"/><circle cx="43" cy="60" r="6" fill="#111"/><circle cx="67" cy="60" r="6" fill="#111"/><text x="100" y="66" ${box(26)}>≠</text><rect x="130" y="30" width="40" height="70" rx="8" fill="#e8590c" stroke="#111" stroke-width="4"/><rect x="142" y="22" width="16" height="10" fill="#adb5bd" stroke="#111" stroke-width="2"/><text x="150" y="72" text-anchor="middle" ${box(14, '#fff')}>1,5 V</text></svg>`,
  onda: `<svg viewBox="0 0 200 110"><path d="M10 55 ${Array.from({ length: 36 }, (_, i) => `L${10 + (i + 1) * 5} ${55 - Math.sin((i + 1) / 36 * Math.PI * 4) * 38}`).join(' ')}" fill="none" stroke="#e8590c" stroke-width="4"/><path d="M10 17 h180" stroke="#c92a2a" stroke-width="2" stroke-dasharray="6 4"/><text x="150" y="13" ${box(13, '#c92a2a')}>325 V</text><path d="M10 28 h180" stroke="#2f9e44" stroke-width="3"/><text x="150" y="42" ${box(13, '#2f9e44')}>230 V</text></svg>`,
  torre: `<svg viewBox="0 0 200 110"><path d="M40 105 L55 20 L70 105 M44 80 h22 M48 55 h14 M35 30 h40" stroke="#495057" stroke-width="4" fill="none"/><path d="M140 105 L155 20 L170 105 M144 80 h22 M148 55 h14 M135 30 h40" stroke="#495057" stroke-width="4" fill="none"/><path d="M35 30 Q105 55 175 30 M75 30 Q105 50 135 30" stroke="#111" stroke-width="2" fill="none"/><text x="100" y="100" text-anchor="middle" ${box(14)}>⚡ alta tensión</text></svg>`,
  lavadora: `<svg viewBox="0 0 200 110"><rect x="55" y="8" width="90" height="98" rx="8" fill="#f8f9fa" stroke="#111" stroke-width="4"/><circle cx="100" cy="62" r="28" fill="#a5d8ff" stroke="#111" stroke-width="4"/><path d="M82 62 q9 -10 18 0 t18 0" stroke="#1c7ed6" stroke-width="3" fill="none"/><rect x="65" y="16" width="40" height="10" fill="#ced4da"/><text x="160" y="40" ${box(24, '#e03131')}>?!</text><path d="M20 30 l12 18 h-9 l8 16" stroke="#fab005" stroke-width="4" fill="none"/></svg>`,
};

export const MISSIONS_INTRO = {
  // ============ 50 · Prólogo: Se fue la luz ============
  50: {
    level: 'P', title: 'Se fue la luz', who: 'lola', draw: 'apagon', bareHud: true, concept: 'Qué es la electricidad: electrones, circuitos, conductores y aislantes',
    gen: () => ({}),
    card: () => ({ title: 'La electricidad', html: `<p>Todo está hecho de átomos, y en los átomos hay unas partículas diminutas con carga negativa: los <b>electrones</b>.</p><p>En los metales, algunos electrones están «sueltos» y pueden ir de un átomo a otro. Cuando muchos se mueven a la vez en la misma dirección, eso es la <b>electricidad</b>.</p><p>Para que se muevan hace falta un camino completo, de ida y vuelta: un <b>circuito cerrado</b>. Si el camino se corta en algún punto (un interruptor apagado, un cable suelto), el circuito está <b>abierto</b> y todo se para.</p><p>Los materiales que dejan pasar la electricidad son <b>conductores</b> (los metales). Los que casi no la dejan pasar son <b>aislantes</b> (plástico, goma, madera seca).</p>` }),
    setup(v, sim) { baseHouse(sim, { lights: false }); sim.gridDown = true; },
    steps: v => [
      img('apagon'),
      msg('¡Hola! Soy Lola, la electricista del 4.º B 👷. Carmen, la portera, me ha dado vuestro número. Vaya estreno: se ha ido la luz en todo el bloque 🕯️'),
      msg('No es cosa tuya: están cambiando una pieza en la calle y vuelve en un rato. Mientras tanto, te enseño cómo funciona esto.'),
      msg('Muévete con WASD y el ratón. Apunta a las cosas y pulsa E para usarlas. Con T abres y cierras este móvil.'),
      goal('Prueba el interruptor del salón (E junto a la puerta): ¿se enciende la luz?', c => c.sim.appl.luz_salon.on),
      msg('Nada, ¿verdad? El interruptor está bien, pero no le llega electricidad. Para que una bombilla luzca hace falta un camino completo. Te lo explico en un apunte:'),
      card(),
      msg('Y una cosa: te he dejado un cuaderno 📓. Todo lo que te explique, apúntalo en tu cuaderno; un buen electricista no se fía de la memoria. Lo abres con la tecla N, con el botón 📓 del móvil o desde la pausa.'),
      msg('Por cierto: el dueño anterior de tu piso tenía un pequeño banco de trabajo para sus chapuzas, al fondo del lavadero. Me han dicho que lo dejó, así que ahora es tuyo 🔧. Te he dejado allí una linterna vieja que no funciona. ¿La arreglas? (Si ves poco, pulsa F para la linterna del móvil.)'),
      { t: 'bench', puzzle: 'linterna', text: 'Ve al banco del lavadero (E) y arregla la linterna vieja', tasks: [
        { id: 'pila', text: 'Instala la pila', test: r => !!r.st.pila },
        { id: 'cable', text: 'Conecta el cable suelto', test: r => !!r.st.cable },
        { id: 'luz', text: 'Enciende la linterna', test: r => !!(r.st.pila && r.st.cable && r.st.sw) },
      ] },
      ask({ q: 'Con la pila puesta y el interruptor encendido, la linterna seguía apagada. ¿Por qué?', kind: 'choice', options: ['La pila estaba gastada y ya no tenía fuerza para empujar', 'Un cable suelto dejaba el circuito abierto, sin camino de vuelta', 'La bombilla estaba fundida y su filamento, roto por dentro'], correct: 1, hints: ['¿Qué arreglaste justo antes de que se encendiera?', 'Sin camino completo de ida y vuelta, no hay circuito cerrado.'], ok: '¡Eso es! Un circuito abierto es como un puente cortado.' }),
      ask({ q: 'Cuando la bombilla luce, ¿qué se mueve por dentro de los cables?', kind: 'choice', options: ['Aire caliente que circula por dentro del cable', 'Electrones: partículas diminutas con carga negativa', 'Nada: la luz viaja sola desde la pila a la bombilla'], correct: 1, hints: ['Fíjate en las bolitas azules de la linterna.'], ok: 'Exacto: millones de electrones moviéndose a la vez.' }),
      msg('Ahora, una de detectives 🔎: ¿por qué los cables son de metal por dentro y de plástico por fuera? Pruébalo en el banco.'),
      { t: 'bench', puzzle: 'materiales', text: 'En el banco: prueba los 6 materiales en el hueco del circuito', tasks: [
        { id: 'mat', text: 'Prueba los 6 materiales', test: r => Object.keys(r.st.tested || {}).length === 6 },
      ] },
      ask({ q: 'Entonces, ¿por qué los cables llevan cobre por dentro y plástico por fuera?', kind: 'choice', options: ['El plástico protege el cobre de la humedad para que no se oxide', 'El cobre conduce la electricidad y el plástico, aislante, nos protege', 'El plástico conduce y el cobre solo da rigidez al cable'], correct: 1, hints: ['¿Con qué materiales se encendía la bombilla?', 'Metal: conductor. Plástico, goma y madera: aislantes.'], ok: '¡Detective aprobado! 🕵️' }),
      { t: 'do', fn: c => { c.sim.gridDown = false; c.sim.step(0); c.sfx('up'); } },
      msg('¡Eh, ha vuelto la luz! 💡 Ya han terminado en la calle.'),
      goal('Comprueba que la luz del salón funciona', c => c.sim.working('luz_salon')),
      ask({ final: true, q: 'Para terminar: ¿qué hace de verdad un interruptor?', kind: 'choice', options: ['Fabrica la electricidad que necesita la bombilla', 'Abre o cierra el camino por el que circulan los electrones', 'Guarda la electricidad mientras la luz está apagada'], correct: 1, hints: ['Piensa en la linterna: ¿qué cambiaba al pulsarlo?'], ok: '¡Lo tienes! Tienes buena mano para esto… Mañana hablamos 😉' }),
    ],
    real: 'Si se va la luz en todo el bloque, no es cosa de tu casa: no toques nada en la calle ni en el portal y llama al teléfono de averías de la compañía distribuidora.',
  },

  // ============ 51 · Capítulo 1: Las magnitudes ============
  51: {
    level: '1', title: 'Las magnitudes', who: 'lola', draw: 'magnitudes', concept: 'Voltios, amperios, ohmios y vatios · m y k',
    gen(r) { return { Ph: pick(r, [1800, 2000, 2200]), mA: pick(r, [1000, 2000, 2400, 3000]) }; },
    card: () => ({ title: 'Las cuatro magnitudes', html: `<p>Imagina el agua que baja por una tubería:</p><p><b>Tensión (V, voltios)</b>: el empuje, como la diferencia de altura que hace bajar el agua. Una pila da 1,5 V; el enchufe, 230 V.</p><p><b>Corriente (A, amperios)</b>: cuánta electricidad pasa cada segundo, como el caudal de agua.</p><p><b>Resistencia (Ω, ohmios)</b>: lo que frena el paso, como un estrechamiento de la tubería.</p><p><b>Potencia (W, vatios)</b>: la rapidez con la que un aparato hace su trabajo (calentar, iluminar…). Se calcula <span class="f">P = V × I</span>.</p><p><b>Prefijos</b>: kilo (k) = mil, así que 1 kW = 1.000 W. Mili (m) = milésima, así que 1 A = 1.000 mA.</p><p class="tip">Sentido: en los dibujos, la corriente sale del + y vuelve por el −. Los electrones van al revés, del − al +.</p>` }),
    slots: v => ({ ...labelSlots(['router', 'tele', 'hervidor']), I_C5: { label: 'Amperios del C5 con el hervidor', src: { meter: 'C5', when: c => c.sim.working('hervidor') }, unit: 'A', d: 2 } }),
    locked: ['hervidor'],
    setup(v, sim) { baseHouse(sim); sim.appl.hervidor.W = v.Ph; },
    steps: v => [
      img('magnitudes'),
      msg('Primer día de aprendiz 👷. Hoy, las cuatro palabras que más vas a oír en este oficio: voltios, amperios, ohmios y vatios.'),
      card(),
      msg('Las etiquetas de los aparatos dicen sus vatios. Lee (Q) la del router y la de la tele del salón, y la del hervidor de la cocina.'),
      labelsGoal(['router', 'tele', 'hervidor']),
      ask({ q: '¿Cuántos kW son los vatios del hervidor?', kind: 'num', answer: v.Ph / 1000, tol: 'rel2', unit: 'kW', show: fmtN(v.Ph / 1000) + ' kW', needs: ['W_hervidor'], hints: ['kilo = mil: 1 kW = 1.000 W.', 'Divide los vatios entre 1.000.'], ok: 'Bien. Los kW salen en todas las facturas, ya verás.' }),
      ask({ q: 'De los tres, ¿cuál hace su trabajo más deprisa, es decir, tiene más potencia?', kind: 'choice', options: ['El router', 'La tele', 'El hervidor'], correct: 2, needs: ['W_router', 'W_tele', 'W_hervidor'], hints: ['Mira cuántos vatios tiene cada uno en la pizarra.'], ok: 'Claro: calentar agua pide mucha potencia.' }),
      unlock('hervidor'),
      msg('Ahora, amperios de verdad. En el pasillo está la caja con los interruptores de la casa: el cuadro (lo verás a fondo más adelante). Tiene una pantalla que mide los amperios de cada grupo de enchufes; los de la cocina son el C5.'),
      goal('Enciende el hervidor y apunta los amperios del C5 en la pantalla del cuadro (E)', c => c.slots.I_C5 != null),
      ask({ q: 'La tensión de casa es 230 V. Multiplica 230 × los amperios que has medido: ¿cuántos vatios salen?', kind: 'num', answer: c => V * c.sv.I_C5, tol: 'rel2', unit: 'W', needs: ['I_C5'], hints: ['P = V × I', '230 × lo que marca el C5.'], ok: 'Sale lo del hervidor más los 200 W de la nevera, que comparte esos enchufes. ¡P = V × I funciona!' }),
      goal('Apaga el hervidor', c => !c.sim.appl.hervidor.on),
      ask({ q: `El cargador del móvil pone «salida 5 V ⎓ ${fmtN(v.mA)} mA». ¿Cuántos amperios son?`, kind: 'choice', options: [fmtN(v.mA / 1000) + ' A', fmtN(v.mA / 100) + ' A', fmtN(v.mA * 1000) + ' A'], correct: 0, hints: ['mili = milésima: 1 A = 1.000 mA.', 'Divide los mA entre 1.000.'], ok: 'Perfecto: miliamperios a amperios, ÷ 1.000.' }),
      ask({ q: 'En los dibujos, la corriente sale del + de la pila y vuelve por el −. ¿Hacia dónde se mueven de verdad los electrones?', kind: 'choice', options: ['También del + al −', 'Al revés: del − al +', 'No se mueven'], correct: 1, hints: ['Acuérdate de la linterna: ¿de dónde salían las bolitas azules?'], ok: 'Eso es. Un lío histórico, pero así es 🤷' }),
      ask({ final: true, q: 'Si la tensión es el empuje del agua, ¿qué es la corriente?', kind: 'choice', options: ['Lo que pasa cada segundo, como el caudal de una tubería', 'Lo que frena el paso, como un estrechamiento', 'La rapidez con la que se hace el trabajo'], correct: 0, hints: ['El estrechamiento es la resistencia; la rapidez del trabajo, la potencia.'], ok: '¡Aprobado! Mañana te presento mi aparato de medir favorito 🔧' }),
    ],
    real: 'Los amperios de casa se miden en la pantalla del cuadro o con pinzas profesionales. Nunca metas nada en un enchufe para medir.',
  },

  // ============ 3 · Capítulo 3: Enchufe y pila ============
  3: {
    level: '3', title: 'Mi primo dice que el enchufe y la pila son lo mismo', who: 'iker', draw: 'enchufe', concept: 'Continua y alterna · 50 Hz',
    gen: () => ({}),
    card: () => ({ title: 'Continua y alterna', html: `<p><b>Continua (⎓)</b>: la tensión empuja siempre en el mismo sentido. La dan las pilas, las baterías, el USB y las placas solares.</p><p><b>Alterna (~)</b>: la tensión cambia de sentido una y otra vez; los electrones van y vienen. Es la del enchufe: <b>230 V y 50 Hz</b>.</p><p><b>Frecuencia (Hz, hercios)</b>: cuántos vaivenes completos hay en un segundo. 50 Hz son 50 vaivenes por segundo, y en cada uno la corriente cambia de sentido 2 veces.</p><p class="tip">Muchos aparatos (móvil, PC, LED) por dentro funcionan con continua: su cargador o su fuente convierte la alterna del enchufe en continua.</p>` }),
    slots: v => labelSlots(['cargador']),
    setup(v, sim) { baseHouse(sim); },
    steps: v => [
      img('enchufe'),
      msg('Ey 👋 Soy Iker, el del 2.º A. Mi primo dice que un enchufe es como una pila gigante: lo mismo, pero con más voltios. ¿Es verdad? Me he apostado una pizza 🍕'),
      lola('Buena pregunta. No es lo mismo: una cosa es continua y la otra, alterna. Te mando un apunte a ti y le ayudas tú.'),
      card(),
      { t: 'bench', puzzle: 'clasifica', text: 'En el banco del lavadero: clasifica cada cosa en continua o alterna', tasks: [
        { id: 'cl', text: 'Clasifica las 8 tarjetas', test: r => Object.keys(r.st.placed || {}).length === 8 },
      ] },
      ask({ q: 'Entonces, ¿en qué se diferencian la pila y el enchufe?', kind: 'choice', options: ['En nada: el enchufe es como una pila enorme de 230 V', 'La pila da continua; el enchufe, alterna de 230 V que cambia de sentido', 'La pila da alterna; el enchufe, continua de 230 V que nunca cambia'], correct: 1, hints: ['Mira en qué caja pusiste cada una.'], ok: '¡Toma ya! Primer punto para mí 😎' }),
      ask({ q: 'El enchufe es de 50 Hz: hace 50 vaivenes completos cada segundo, y en cada vaivén la corriente cambia de sentido 2 veces. ¿Cuántas veces cambia de sentido en un segundo?', kind: 'num', answer: 100, tol: 'exact', unit: 'veces', show: '100 veces', hints: ['50 vaivenes × 2 cambios en cada uno.'], ok: 'Cien veces por segundo. Por eso no lo notas en las bombillas.' }),
      msg('Vale, pero mi cargador del móvil se enchufa a la pared y carga una batería… ¿cómo lo hace? 🤔'),
      labelsGoal(['cargador'], 'dormitorio'),
      ask({ q: 'Mira la etiqueta del cargador. ¿Qué hace?', kind: 'choice', options: ['Entra alterna de 230 V y sale continua de 5 V', 'Entra continua de 230 V y sale alterna de 5 V', 'Entra alterna de 230 V y sale alterna de 5 V'], correct: 0, needs: ['W_cargador'], hints: ['~ es alterna y ⎓ es continua. ¿Qué pone en «Entrada» y en «Salida»?'], ok: '¡Ahí está el truco! El cargador convierte.' }),
      ask({ final: true, q: '¿Por qué el polímetro tiene dos posiciones distintas, V⎓ y V~?', kind: 'choice', options: ['Una mide continua (pilas) y otra alterna (enchufes)', 'Una es para voltios grandes y otra para pequeños', 'Una mide la tensión y la otra, la potencia'], correct: 0, hints: ['⎓ y ~ te suenan de la etiqueta del cargador.'], ok: '¡Pizza ganada! 🍕 Te debo una, eh.' }),
    ],
    real: 'Nunca metas nada en los agujeros de un enchufe. En clase se miden pilas y baterías pequeñas; el enchufe de 230 V, no.',
  },

  // ============ 4 · Capítulo 3: 325 V ============
  4: {
    level: '3', title: 'El técnico de la tele dijo 325 V', who: 'abuela', draw: 'onda', concept: 'El valor eficaz: por qué decimos 230 V',
    gen(r) { return { P0: pick(r, [1000, 1500, 2000]), v0: pick(r, [100, 120, 150, 300, 350]), P: pick(r, [1150, 2300, 3450]) }; },
    card: () => ({ title: '230 V o 325 V', html: `<p>La alterna no se queda quieta: sube hasta un <b>pico</b> de unos <b>325 V</b>, baja a 0, se va al otro lado y vuelve, 50 veces por segundo.</p><p>Como casi nunca está en el pico, una estufa enchufada no calienta como con 325 V: calienta igual que con <b>230 V de continua</b>. Ese 230 es el <b>valor eficaz</b>.</p><p class="tip">El valor eficaz es el que pone en las etiquetas, el que miden los polímetros en V~ y el que usamos en todas las cuentas de casa.</p>` }),
    slots: v => ({ ...labelSlots(['tele']), Veq: { label: 'Continua que calienta igual que el enchufe', src: { bench: 1 }, unit: 'V', d: 0 } }),
    setup(v, sim) { baseHouse(sim); },
    steps: v => [
      img('onda'),
      msg('Cariño, ha venido el técnico de la tele y dice que por el enchufe llegan 325 voltios. ¡Yo toda la vida he oído 230! ¿Me han engañado? 😳'),
      lola('Tienen razón los dos, más o menos 😄. Primero mira qué pone en la etiqueta de la tele del salón.'),
      labelsGoal(['tele'], 'salón'),
      ask({ q: '¿Qué tensión pone en la etiqueta de la tele?', kind: 'choice', options: ['325 V~', '230 V~', '12 V⎓'], correct: 1, needs: ['W_tele'], hints: ['Vuelve a leerla con Q si no te acuerdas.'], ok: '¡Ahí lo pone, 230! ¿Entonces el técnico mintió?' }),
      card(),
      { t: 'bench', puzzle: 'eficaz', text: 'En el banco: iguala el calor de las dos estufas', tasks: [
        { id: 'eq', text: 'Ajusta la continua de la estufa B hasta que caliente igual que la A', slot: 'Veq', val: r => r.st.vdc, test: r => Math.abs(r.st.vdc - 230) < 1 },
      ] },
      ask({ q: '¿Con cuántos voltios de continua calienta igual que el enchufe?', kind: 'num', answer: 230, tol: 'rel2', unit: 'V', needs: ['Veq'], hints: ['Míralo en la pizarra.'], ok: 'Justo lo que pone en las etiquetas.' }),
      ask({ q: 'Entonces, ¿qué son los 325 V del técnico?', kind: 'choice', options: ['La tensión que llega todo el rato a los enchufes', 'El pico: el punto más alto de cada vaivén', 'La tensión que hay cuando todo está encendido'], correct: 1, hints: ['Mira la línea roja discontinua del banco.'], ok: 'Ah, ¡pues entonces los dos tenían razón!' }),
      ask({ q: 'Para las cuentas de casa (P = V × I), ¿qué tensión usamos?', kind: 'choice', options: ['325 V, el valor más alto', '230 V, el valor eficaz', '0 V, la media de la ola'], correct: 1, hints: ['El que calienta igual que la continua.'], ok: 'Eso es: siempre 230 V.' }),
      ask({ final: true, q: `Una estufa pone «230 V~ · ${fmtN(v.P)} W». ¿Cuántos amperios pasan?`, kind: 'num', answer: v.P / V, tol: 'rel2', unit: 'A', show: A2(v.P / V) + ' A', hints: ['P = V × I, así que I = P ÷ V.', `${fmtN(v.P)} ÷ 230 = ?`], ok: '¡Qué cabeza! Te guardo unas croquetas 😋' }),
    ],
    real: 'Los 230 V de casa son peligrosos aunque «solo» sean 230. Medir en un enchufe es cosa de profesionales con el equipo adecuado.',
  },

  // ============ 5 · Capítulo 3: La guerra de las corrientes ============
  5: {
    level: '3', title: 'La guerra de las corrientes', who: 'lola', draw: 'torre', concept: 'Transporte en alta tensión · de la central a tu enchufe',
    gen(r) { const P = pick(r, [50000, 100000, 200000]); return { P, Rl: pick(r, [2, 4, 5, 8]), X: P * 0.01 }; },
    card: () => ({ title: 'De la central a tu enchufe', html: `<p>Los cables, por buenos que sean, tienen algo de resistencia. Ya lo sabes: en el cable caen <span class="f">V = I × R</span> voltios, y la potencia que se pierde calentándolo es <span class="f">P = V × I</span>, es decir, <span class="f">I × I × R</span>. Crece muchísimo con la corriente: el doble de corriente, cuatro veces más pérdidas.</p><p>Por eso la electricidad viaja en <b>alta tensión</b>: para la misma potencia (P = V × I), si la tensión es muy alta, la corriente es pequeña y casi no se pierde nada.</p><p>El <b>transformador</b> sube y baja la tensión de la alterna. Camino: central → alta tensión → transformador del barrio → caja general del edificio → contador → cuadro → enchufes.</p><p>A cada enchufe llegan dos cables: la <b>fase</b>, que trae la tensión, y el <b>neutro</b>, por el que vuelve la corriente. (Y un tercero, la tierra, que verás más adelante.)</p>` }),
    slots: v => ({ L230: { label: 'Pérdidas con 230 V', src: { bench: 1 }, unit: 'W', d: 0 }, Vok: { label: 'Tensión de transporte que lo consigue', src: { bench: 1 }, unit: 'V', d: 0 } }),
    setup(v, sim) { baseHouse(sim); },
    steps(v) {
      const order = ['central', 'alta', 'trafo', 'contador', 'cuadro', 'enchufe'];
      const items = [['cuadro', 'Cuadro de tu casa'], ['central', 'Central eléctrica'], ['enchufe', 'Enchufe'], ['trafo', 'Transformador del barrio'], ['contador', 'Contador de tu casa'], ['alta', 'Línea de alta tensión']].map(([id, label]) => ({ id, label }));
      return [
        img('torre'),
        msg('Hoy toca historia. Hace más de cien años hubo una pelea famosa: unos querían repartir la electricidad en continua y otros en alterna. La llamaron la guerra de las corrientes ⚔️'),
        msg('Ganó la alterna, por una pieza: el transformador, que sube y baja la tensión de la alterna con facilidad. Con la continua de entonces no se podía. Mira por qué era tan importante.'),
        card(),
        { t: 'bench', puzzle: 'red', text: `En el banco: lleva ${fmtN(v.P / 1000)} kW de la central al pueblo perdiendo menos de ${fmtN(v.X)} W`, tasks: [
          { id: 'l230', text: 'Mira qué pasa con 230 V', slot: 'L230', val: () => redLoss(v, 0), test: r => (r.st.vi || 0) === 0 },
          { id: 'ok', text: `Elige una tensión con la que se pierdan menos de ${fmtN(v.X)} W`, slot: 'Vok', val: r => VOPTS[r.st.vi || 0], test: r => redLoss(v, r.st.vi || 0) < v.X },
        ] },
        ask({ q: `Para llevar ${fmtN(v.P / 1000)} kW a 230 V, ¿cuánta corriente tendría que ir por la línea?`, kind: 'num', answer: v.P / V, tol: 'rel2', unit: 'A', show: fmt(v.P / V, 0) + ' A', needs: ['L230'], hints: ['P = V × I, así que I = P ÷ V. Pasa los kW a W.', `${fmtN(v.P)} ÷ 230 = ?`], ok: 'Una barbaridad: harían falta cables gordísimos.' }),
        ask({ q: '¿Por qué la electricidad viaja por el campo en alta tensión?', kind: 'choice', options: ['Porque con más tensión la electricidad viaja más rápido', 'Misma potencia con menos corriente: los cables casi no se calientan', 'Porque las torres tan altas necesitan más tensión para llegar'], correct: 1, needs: ['Vok'], hints: ['Pérdidas = I × I × R. ¿Qué pasa con I si subes la tensión?'], ok: 'Exacto. Ese es el secreto de la red eléctrica.' }),
        msg('Al final del viaje, el transformador del barrio la baja a 230 V y entra en el edificio. Ve al pasillo de tu casa y mira por dónde entra: el contador y, al lado, el cuadro.'),
        goal('En el pasillo: lee el contador (E) y abre el cuadro (E)', c => c.flags.contador && c.flags.panel),
        ask({ q: 'Ordena el camino de la electricidad desde la central hasta tu enchufe.', kind: 'order', items, answer: order, show: order.map(id => items.find(i => i.id === id).label).join(' > '), hints: ['Empieza en la central y termina en el enchufe.', 'Primero se sube la tensión para viajar y luego se baja en el barrio.'], ok: '¡Perfecto! Ya sabes de dónde viene tu luz.' }),
        ask({ q: 'Al enchufe llegan dos cables. ¿Cuáles son?', kind: 'choice', options: ['La fase, que trae la tensión, y el neutro, por donde vuelve', 'El positivo y el negativo, igual que en una pila', 'Dos fases de 115 V que juntas suman los 230 V'], correct: 0, hints: ['Míralo al final del apunte (H).'], ok: 'Eso es. Apúntatelo, que saldrá mucho.' }),
        ask({ final: true, q: '¿Quién ganó la guerra de las corrientes y por qué?', kind: 'choice', options: ['La continua, porque las centrales la producen así y no hay que cambiarla', 'La alterna, porque con transformadores se sube y se baja de tensión', 'Empataron: cada país eligió la suya y aún se usan las dos'], correct: 1, hints: ['¿Qué pieza era la clave?'], ok: '¡Capítulo de historia superado! 📜' }),
      ];
    },
    real: 'Las líneas de alta tensión y los transformadores son peligrosísimos incluso sin tocarlos: no te acerques, no vueles cometas ni drones cerca y nunca subas a una torre.',
  },

  // ============ 7 · Capítulo 4: La lectura del contador ============
  7: {
    level: '4', title: 'La lectura del contador', who: 'mama', draw: 'factura', concept: 'Leer el contador: kWh gastados y kW de ahora',
    gen(r) {
      const L0 = 18000 + Math.floor(r() * 9000), Creal = 230 + Math.floor(r() * 110), Cest = Creal + pick(r, [60, 80, 100, 120]);
      const a = L0 + 400 + Math.floor(r() * 100), b = a + pick(r, [210, 250, 280, 320, 350]);
      return { L0, Creal, Cest, frac: Math.round(r() * 900) / 1000, a, b };
    },
    card: () => ({ title: 'El contador', html: `<p>El <b>contador</b> va sumando sin parar la <b>energía</b> que gasta la casa, en kWh, desde que se instaló. Para saber lo gastado en un mes se restan dos lecturas: <span class="f">lectura de ahora − lectura anterior</span>.</p><p>En su pantalla también sale la <b>potencia</b> que pide la casa en este momento, en kW. Si enciendes algo, sube.</p><p>Si nadie lee el contador, la compañía pone una <b>lectura estimada</b> (inventada según otros meses). Puedes mandarles la lectura real para que corrijan la factura.</p>` }),
    slots: v => ({
      L0: { label: 'Lectura anterior (factura)', given: v.L0, unit: 'kWh', d: 0 },
      Lest: { label: 'Lectura actual estimada (factura)', given: v.L0 + v.Cest, unit: 'kWh', d: 0 },
      kNow: { label: 'Lectura real del contador', src: { contador: 1 }, unit: 'kWh', d: 3 },
      Pnow: { label: 'Potencia que marca el contador', src: { contador: 2, kW: true, when: c => c.sim.working('hervidor') }, unit: 'kW', d: 2 },
    }),
    locked: ['hervidor'],
    setup(v, sim) { baseHouse(sim); sim.kWh = v.L0 + v.Creal + v.frac; },
    steps: v => [
      img('factura'),
      msg(`Estoy repasando la factura con calma y dice que este mes hemos gastado ${fmtN(v.Cest)} kWh. ¡Nunca hemos gastado tanto! 😤`),
      msg('Y pone «lectura estimada». ¿Eso qué es?'),
      lola('Estimada quiere decir que nadie ha leído el contador: la compañía ha puesto una lectura según lo que gastáis otros meses. Toca leer la real.'),
      fill('L0'), fill('Lest'),
      msg(`En la factura pone: lectura anterior ${fmtN(v.L0)} kWh (real) y lectura actual ${fmtN(v.L0 + v.Cest)} kWh (estimada). Te lo apunto en la pizarra.`),
      card(),
      goal('Lee el contador del pasillo (E)', c => c.slots.kNow != null),
      ask({ q: '¿Cuántos kWh hemos gastado de verdad desde la lectura anterior?', kind: 'num', answer: c => c.sv.kNow - v.L0, tol: 'rel2', unit: 'kWh', needs: ['kNow', 'L0'], hints: ['Lectura real de ahora − lectura anterior.'], ok: '¡Mucho menos de lo que dice la factura!' }),
      ask({ q: `A ${fmt(v._price, 2)} €/kWh (precio de ejemplo), ¿cuántos euros de más nos cobrarían con la lectura estimada?`, kind: 'num', answer: c => (v.L0 + v.Cest - c.sv.kNow) * v._price, tol: 'rel2', unit: '€', needs: ['kNow', 'Lest'], hints: ['Primero los kWh de más: lectura estimada − lectura real.', `Después multiplica por ${fmt(v._price, 2)} €/kWh.`], ok: 'Pues no pienso regalárselos.' }),
      ask({ q: 'Entonces, ¿qué hacemos?', kind: 'choice', options: ['Pagar: la compañía lee el contador a distancia y no se equivoca nunca', 'Mandar a la compañía la lectura real del contador para que corrijan', 'Desenchufar la nevera y la tele por la noche para compensar'], correct: 1, hints: ['La lectura estimada no es la real.'], ok: '¡Hecho! Ya les he mandado la foto 📸' }),
      msg('Oye, y en la pantalla del contador hay otro número que va cambiando. ¿Qué es?'),
      unlock('hervidor'),
      goal('Enciende el hervidor de la cocina y vuelve a leer el contador', c => c.slots.Pnow != null),
      ask({ q: 'En la pantalla del contador hay un número en kWh y otro en kW. ¿Qué es cada uno?', kind: 'choice', options: ['kWh: energía gastada desde que se instaló; kW: potencia de ahora', 'kWh: potencia máxima de la casa; kW: lo gastado este mes', 'kWh: lo gastado este mes; kW: lo gastado hoy'], correct: 0, needs: ['Pnow'], hints: ['¿Cuál ha subido de golpe al encender el hervidor?'], ok: 'Claro: el hervidor ha hecho subir los kW.' }),
      goal('Apaga el hervidor', c => !c.sim.appl.hervidor.on),
      ask({ final: true, q: `Si el mes que viene el contador pasa de ${fmtN(v.a)} a ${fmtN(v.b)} kWh, ¿cuánto pagaremos de energía a ${fmt(v._price, 2)} €/kWh (precio de ejemplo)?`, kind: 'num', answer: (v.b - v.a) * v._price, tol: 'eur', unit: '€', show: fmt((v.b - v.a) * v._price, 2) + ' €', hints: ['kWh gastados = lectura nueva − lectura anterior.', `Después, × ${fmt(v._price, 2)} €/kWh.`], ok: '¡Gracias! Con lo que nos ahorramos, el sábado nos vamos al cine 🍿' }),
    ],
    real: 'El contador es de la compañía y está precintado: se lee, pero no se abre ni se toca. Si una factura no cuadra, se reclama con una foto de la lectura.',
  },

  // ============ 8 · Capítulo 4: Se va la luz al poner la lavadora ============
  8: {
    level: '4', title: 'Se va la luz al poner la lavadora', who: 'carmen', draw: 'lavadora', concept: 'Potencia contratada: ¿subirla o repartir?',
    contracted: 3.45,
    gen(r) { return { Wl: pick(r, [1800, 2000, 2200]), Wh: pick(r, [2000, 2200, 2500]) }; },
    card: () => ({ title: 'La potencia contratada', html: `<p>Con la compañía contratas una <b>potencia máxima</b>: los kW que tu casa puede pedir a la vez. Aquí, 3,45 kW.</p><p>Si la pasas durante un rato (en el juego, más de 5 minutos), el contador corta la luz de toda la casa, aunque el cuadro esté todo arriba. Se rearma cuando la casa ya no pide tanto.</p><p>Subir la potencia contratada cuesta dinero todos los meses: se paga por cada kW y cada día, se use o no. A veces sale mejor <b>repartir</b>: no encender a la vez los aparatos que más gastan.</p>` }),
    slots: v => ({ ...labelSlots(['lavadora', 'horno']), Pc: { label: 'Potencia contratada', given: 3.45, unit: 'kW', d: 2 } }),
    locked: ['lavadora', 'horno'],
    setup(v, sim) { baseHouse(sim); sim.appl.lavadora.W = v.Wl; sim.appl.horno.W = v.Wh; },
    steps(v) {
      const extra = (5.75 - 3.45) * v._pp * 30;
      return [
        img('lavadora'),
        msg('Hola, soy Carmen, la portera 👋. Tengo un misterio: cuando pongo la lavadora mientras hago la comida en el horno, a los pocos minutos se va la luz de toda la casa.'),
        msg('Y el cuadro está todo arriba, ¿eh?, que lo he mirado. Mi cuñado dice que es brujería 🧙'),
        lola('Si el cuadro está todo arriba, quien corta es el contador. Reprodúcelo en tu casa: la instalación es igual que la de Carmen, con 3,45 kW contratados.'),
        fill('Pc'),
        card(),
        labelsGoal(['lavadora', 'horno']),
        ask({ q: '¿Cuántos kW suman la lavadora y el horno juntos?', kind: 'num', answer: (v.Wl + v.Wh) / 1000, tol: 'rel2', unit: 'kW', show: fmtN((v.Wl + v.Wh) / 1000) + ' kW', needs: ['W_lavadora', 'W_horno'], hints: ['Suma los vatios y pásalos a kW (÷ 1.000).'], ok: '¿Y eso es mucho?' }),
        ask({ q: 'Con eso, más la nevera y las luces, ¿qué pasará si los pone a la vez?', kind: 'choice', options: ['Salta el PIA de la cocina por cortocircuito al instante', 'Se pasa de los 3,45 kW y el contador corta a los pocos minutos', 'Salta el diferencial porque hay demasiada fuga'], correct: 1, needs: ['Pc'], hints: ['Compara la suma con la potencia contratada.'], ok: 'Vamos a comprobarlo.' }),
        unlock(),
        goal('Pon la lavadora (lavadero) y el horno (cocina) a la vez y espera (R acelera el tiempo)', c => c.events.includes('cut')),
        ask({ q: '¿Quién ha cortado la luz?', kind: 'choice', options: ['El magnetotérmico del C4, por sobrecarga de la lavadora', 'El contador: la casa pidió más potencia de la contratada', 'El diferencial, porque el horno tiene una pequeña fuga a tierra'], correct: 1, hints: ['¿Está el cuadro todo arriba?'], ok: '¡Misterio resuelto! Nada de brujería.' }),
        goal('Recupera la luz: apaga el horno y espera a que el contador se rearme con la lavadora en marcha', c => c.events.includes('restore') && c.sim.supplyOK() && c.sim.working('lavadora')),
        ask({ q: `Para poder ponerlo todo a la vez, Carmen podría subir la potencia contratada de 3,45 a 5,75 kW. A ${fmt(v._pp, 2)} € por kW y día (precio de ejemplo), ¿cuántos euros más pagaría al mes (30 días)?`, kind: 'num', answer: extra, tol: 'eur', unit: '€', show: fmt(extra, 2) + ' €', hints: ['kW de más: 5,75 − 3,45.', `kW de más × ${fmt(v._pp, 2)} € × 30 días.`], ok: 'Todos los meses, la use o no…' }),
        ask({ final: true, q: 'Carmen solo junta lavadora y horno un par de veces por semana. ¿Qué le recomiendas?', kind: 'choice', options: ['Subir la potencia contratada: así no se va la luz nunca', 'No poner la lavadora mientras usa el horno: no cuesta nada', 'Cambiar el PIA del C4 por uno más grande para que aguante más'], correct: 1, hints: ['¿Qué opción no cuesta dinero ni es peligrosa?'], ok: '¡Lavadora después de comer, entonces! Gracias, tesoro 😊' }),
      ];
    },
    real: 'La potencia contratada se cambia pidiéndolo a la comercializadora, y a veces hay que pagar un trámite. El contador es de la compañía: nunca se manipula ni se puentea.',
  },
};
