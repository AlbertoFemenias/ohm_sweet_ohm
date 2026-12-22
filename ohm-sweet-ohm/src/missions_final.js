// Final · El examen de Lola y La noche de la tormenta. El epílogo (fiesta, multímetro dorado
// y diploma) lo muestra main.js al terminar la tormenta.
import { pick, fmt, fmtN } from './util.js';
import { ATX_PINS } from './bench.js';
import { msg, lola, img, goal, ask, fill, baseHouse } from './mlib.js';

const tx = (t, c = '#111') => `font-family="Space Grotesk,sans-serif" font-weight="700" font-size="${t}" fill="${c}"`;
const fn = t => (t && t[0] === 'p' ? ATX_PINS[+t.slice(1)] : null);
const EFF = 0.85;
const RAIL = { '12': '12 V (amarillo)', '5': '5 V (rojo)', '33': '3,3 V (naranja)' };
const NOM = { '12': 12, '5': 5, '33': 3.3 };

// Nota del examen según los fallos
export function gradeOf(errors) { return errors === 0 ? 'Sobresaliente' : errors <= 2 ? 'Notable' : errors <= 4 ? 'Bien' : 'Aprobado'; }

export const DRAW_FINAL = {
  examen: `<svg viewBox="0 0 200 110"><rect x="60" y="6" width="80" height="100" rx="6" fill="#fff" stroke="#111" stroke-width="4"/><rect x="82" y="0" width="36" height="14" rx="4" fill="#adb5bd" stroke="#111" stroke-width="3"/>${[0, 1, 2, 3].map(i => `<path d="M72 ${30 + i * 18} l5 5 l9 -10" stroke="#2f9e44" stroke-width="4" fill="none"/><rect x="92" y="${28 + i * 18}" width="38" height="6" fill="#adb5bd"/>`).join('')}<text x="165" y="60" ${tx(28)}>?</text></svg>`,
  tormenta: `<svg viewBox="0 0 200 110"><rect width="200" height="110" fill="#1b1838"/><ellipse cx="80" cy="30" rx="50" ry="20" fill="#495057"/><ellipse cx="130" cy="34" rx="45" ry="18" fill="#343a40"/><path d="M105 45 l-14 26 h12 l-10 26" stroke="#ffd43b" stroke-width="5" fill="none"/>${[30, 50, 150, 170, 60, 140].map((x, i) => `<path d="M${x} ${55 + (i % 3) * 12} l-4 12" stroke="#9fb4d8" stroke-width="2"/>`).join('')}</svg>`,
};

export const MISSIONS_FINAL = {
  // ============ 90 · El examen de Lola ============
  90: {
    level: 'F', title: 'El examen de Lola', who: 'lola', draw: 'examen', concept: '10 pruebas prácticas, sin pistas, para el certificado', start: 'bench',
    gen(r) {
      const bad = pick(r, ['12', '5', '33']);
      const ok = n => +(n * (1 + (r() - 0.5) * 0.03)).toFixed(2);
      const f = { name: 'Fuente del examen', '12': ok(12), '5': ok(5), '33': ok(3.3), sb: ok(5), ok: false };
      f[bad] = +(NOM[bad] * (1 - 0.08 - r() * 0.05)).toFixed(2);
      const c2 = pick(r, [[1000, 1500], [800, 1800], [2500, 2000], [2200, 2400]]);
      const fug = pick(r, [[5, 8], [4, 9], [18, 25], [20, 22]]);
      return {
        mA: pick(r, [1500, 2300, 4700, 750]), Vb: pick(r, [6, 9, 12]), R: pick(r, [220, 330, 470, 680, 1000]),
        bad, fuentes: { A: f }, c2, Rt: pick(r, [20, 40, 50]), fug,
        load: pick(r, [120, 150, 180]), n: pick(r, [6, 8, 10]), Wp: 400,
      };
    },
    slots: v => ({
      R: { label: 'P2 · Resistencia', src: { bench: 1 }, unit: 'Ω', d: 0 }, Vb: { label: 'P2 · Tensión de la batería', src: { bench: 1 }, unit: 'V', d: 2 },
      V12: { label: 'P4 · Raíl de 12 V', src: { bench: 1 }, unit: 'V', d: 2 }, V5: { label: 'P4 · Raíl de 5 V', src: { bench: 1 }, unit: 'V', d: 2 }, V33: { label: 'P4 · Raíl de 3,3 V', src: { bench: 1 }, unit: 'V', d: 2 },
    }),
    setup(v, sim) { baseHouse(sim); },
    steps(v) {
      const Wc2 = v.c2[0] + v.c2[1], Ic2 = Wc2 / 230, trips = Ic2 / 16 > 1.13;
      const fsum = v.fug[0] + v.fug[1], Wh = 216, aut = Wh * EFF / v.load * 60, kwh = v.n * v.Wp / 1000 * v._sun;
      const order = ['cortar', 'avisar', 'comprobar', 'trabajar'];
      const items = [['trabajar', 'Trabajar, o llamar a un electricista si hay dudas'], ['comprobar', 'Comprobar que no hay tensión'], ['avisar', 'Poner una nota en el cuadro'], ['cortar', 'Bajar el PIA del circuito']].map(([id, label]) => ({ id, label }));
      const vdc = r => r.mode === 'VDC' && r.jack === 'V' && fn(r.black) === 'gnd' && r.st.on;
      const E = q => ({ who: 'lola', ...q }); // sin pistas: no llevan hints
      return [
        img('examen'),
        msg('Hoy es el día 📋. Examen práctico para tu certificado de «Electricista de confianza del bloque»: 10 pruebas en el banco y en el móvil.'),
        msg('Sin pistas, pero puedes usar la calculadora (C) y tu cuaderno (📓 en el móvil o tecla N). No se pasa de prueba sin acertar, y cada fallo baja la nota: 0 fallos, Sobresaliente; 1 o 2, Notable; 3 o 4, Bien; 5 o más, Aprobado. ¡Adelante!'),
        ask(E({ q: `Prueba 1/10 · ¿Cuántos amperios son ${fmtN(v.mA)} mA?`, kind: 'num', answer: v.mA / 1000, tol: 'rel2', unit: 'A', show: fmtN(v.mA / 1000, 3) + ' A' })),
        { t: 'bench', puzzle: 'ohm', text: 'Prueba 2/10 · En el banco: mide la resistencia R (sin tensión) y la tensión de la batería', tasks: [
          { id: 'R', text: 'Resistencia R (Ω), con el interruptor abierto', slot: 'R', test: r => r.mode === 'OHM' && r.jack === 'V' && !r.out.powered && [r.red, r.black].sort().join() === 'ra,rb' },
          { id: 'Vb', text: 'Tensión de la batería (V⎓)', slot: 'Vb', test: r => r.mode === 'VDC' && r.jack === 'V' && r.red === 'b+' && r.black === 'b-' },
        ] },
        ask(E({ q: 'Prueba 3/10 · ¿Cuántos mA pasarán por R cuando se cierre el interruptor?', kind: 'num', answer: v.Vb / v.R * 1000, tol: 'rel2', unit: 'mA', show: fmt(v.Vb / v.R * 1000, 1) + ' mA', needs: ['R', 'Vb'] })),
        { t: 'bench', puzzle: 'atx', text: 'Prueba 4/10 · En el banco: enciende el probador y mide los tres raíles de la fuente', tasks: [
          { id: '12', text: 'Raíl de 12 V (amarillo)', slot: 'V12', test: r => vdc(r) && fn(r.red) === '12' },
          { id: '5', text: 'Raíl de 5 V (rojo)', slot: 'V5', test: r => vdc(r) && fn(r.red) === '5' },
          { id: '33', text: 'Raíl de 3,3 V (naranja)', slot: 'V33', test: r => vdc(r) && fn(r.red) === '33' },
        ] },
        ask(E({ q: 'Prueba 4/10 · ¿Qué raíl está fuera de la tolerancia del ±5 %?', kind: 'choice', options: [RAIL['12'], RAIL['5'], RAIL['33'], 'Ninguno'], correct: ['12', '5', '33'].indexOf(v.bad), needs: ['V12', 'V5', 'V33'] })),
        ask(E({ q: `Prueba 5/10 · En el C2 (PIA de 16 A) se encienden un aparato de ${fmtN(v.c2[0])} W y otro de ${fmtN(v.c2[1])} W. ¿Cuántos amperios pasan?`, kind: 'num', answer: Ic2, tol: 'rel2', unit: 'A', show: fmt(Ic2, 2) + ' A' })),
        ask(E({ q: 'Prueba 5/10 · Y con esa corriente, ¿qué hace el PIA de 16 A?', kind: 'choice', options: ['Nada: aguanta', 'Salta la parte térmica al cabo de unos minutos', 'Salta la parte magnética al instante'], correct: trips ? 1 : 0 })),
        ask(E({ q: `Prueba 6/10 · Una carcasa tiene la fase tocando y está bien conectada a una tierra de ${v.Rt} Ω. ¿Cuántos amperios se van por la tierra?`, kind: 'num', answer: 230 / v.Rt, tol: 'rel2', unit: 'A', show: fmt(230 / v.Rt, 2) + ' A' })),
        ask(E({ q: `Prueba 7/10 · Dos aparatos pierden ${v.fug[0]} mA y ${v.fug[1]} mA. ¿Cuántos mA de fuga ve el diferencial?`, kind: 'num', answer: fsum, tol: 'exact', unit: 'mA', show: fsum + ' mA' })),
        ask(E({ q: 'Prueba 7/10 · ¿Salta el diferencial de 30 mA?', kind: 'choice', options: ['Sí', 'No'], correct: fsum >= 30 ? 0 : 1 })),
        ask(E({ q: `Prueba 8/10 · Un SAI con dos baterías de 12 V y 9 Ah en serie alimenta ${v.load} W. Con rendimiento del 85 %, ¿cuántos minutos aguanta?`, kind: 'num', answer: aut, tol: 'rel2', unit: 'min', show: fmt(aut, 1) + ' min' })),
        ask(E({ q: `Prueba 9/10 · ${v.n} placas de ${v.Wp} Wp, con ${fmtN(v._sun, 1)} h de sol al día. ¿Cuántos kWh producen al día?`, kind: 'num', answer: kwh, tol: 'rel2', unit: 'kWh', show: fmtN(kwh, 2) + ' kWh' })),
        ask(E({ final: true, q: 'Prueba 10/10 · Ordena los pasos antes de trabajar en un circuito.', kind: 'order', items, answer: order, show: order.map(id => items.find(i => i.id === id).label).join(' > ') })),
        { t: 'msg', who: 'lola', text: c => `¡Examen terminado! Fallos: ${c.errors}. Nota: ${gradeOf(c.errors).toUpperCase()} 🎓 Mañana te doy el certificado…` },
        msg('Y esta noche llega la tormenta de la que habla todo el mundo ⛈️. Si se va la luz, el bloque te va a necesitar.'),
      ];
    },
    real: 'Un certificado de juego no habilita para trabajar en instalaciones reales: para eso hacen falta la formación y la habilitación oficiales. ¡Pero es un gran comienzo!',
  },

  // ============ 91 · La noche de la tormenta ============
  91: {
    level: 'F', title: 'La noche de la tormenta', who: 'lola', group: { name: 'Vecinos del bloque 🏢', tag: 'Lola, Carmen, Iker, Pili, Raúl y tú' }, draw: 'tormenta', concept: 'Todo lo que sabes, y esta vez sin Lola al lado',
    gen(r) {
      const tele = pick(r, [120, 150]), cpu = pick(r, [65, 105]), gpu = pick(r, [160, 220]), rest = 70;
      const T = cpu + gpu + rest, opts = [450, 550, 650, 750, 850];
      return { tele, W: { router: 10, nas: 25, tele }, Wh: 108, cpu, gpu, rest, T, best: opts.find(o => o >= T * 1.3), opts, Rt: pick(r, [20, 40]),
        fuentes: { A: { name: 'Fuente de Iker (tras el rayo)', '12': 0, '5': 0, '33': 0, sb: +(4.95 + r() * 0.1).toFixed(2), ok: false } } };
    },
    slots: v => ({
      cargas: { label: 'SAI: router + grabadora + tele', given: `${v.W.router} + ${v.W.nas} + ${v.W.tele} W`, text: true },
      bat: { label: 'SAI: batería', given: '12 V y 9 Ah', text: true },
      SB: { label: 'PC de Iker: 5VSB', src: { bench: 1 }, unit: 'V', d: 2 }, V12: { label: 'PC de Iker: 12 V', src: { bench: 1 }, unit: 'V', d: 2 },
    }),
    setup(v, sim, ctx) {
      baseHouse(sim);
      const s = sim.appl.sai; s.present = true; s.on = true;
      Object.assign(sim.ups, { present: true, on: true, Wh: v.Wh, cap: v.Wh, eff: EFF, maxW: 360 });
      for (const id of ['router', 'nas', 'tele']) { const a = sim.appl[id]; a.present = true; a.on = true; a.ups = true; a.W = v.W[id]; }
      sim.gridDown = true; sim.minutes = 22 * 60 + 40;
      ctx.world.setStorm(true);
    },
    cleanup(v, ctx) { ctx.world.setStorm(false); },
    tick(v, ctx, dt) {
      const st = ctx.state;
      if (st.waitFrom != null && ctx.sim.gridDown && ctx.sim.minutes - st.waitFrom >= 12) { ctx.sim.gridDown = false; ctx.sim.step(0); ctx.sfx('up'); ctx.toast('💡 ¡Ha vuelto la luz en el barrio!', 'good'); }
    },
    interact(v, ctx, data) {
      if (data.type === 'appl' && data.id === 'foco') {
        if (ctx.goalTag !== 'foco') { ctx.toast('El foco de la terraza, empapado por la lluvia.'); return true; }
        if (ctx.sim.isLive('C2')) { ctx.mistake('¡Quieto! Con tensión no se toca nada mojado. Primero, que el C2 esté cortado (o el diferencial bajado).'); return true; }
        const f = ctx.sim.appl.foco; f.unplugged = true; f.on = false; ctx.sfx('pick'); ctx.toast('Foco desenchufado. Mañana, que lo revise un electricista.', 'good'); return true;
      }
      return false;
    },
    actionLabel(v, ctx, data) { if (data.type === 'appl' && data.id === 'foco') return ctx.goalTag === 'foco' ? 'Desenchufar el foco mojado' : 'Foco de la terraza (mojado)'; return null; },
    steps(v) {
      const W = v.W.router + v.W.nas + v.W.tele, aut = v.Wh * EFF / W * 60, aut2 = v.Wh * EFF / (v.W.router + v.W.nas) * 60;
      const P = (who, text) => ({ t: 'msg', who, text });
      const Q = (who, o) => ask({ who, ...o });
      return [
        img('tormenta'),
        msg('Esta noche no te vas a aburrir… ⛈️ Se ha ido la luz en todo el barrio. Te he metido en el grupo del bloque: esta vez los avisos los resuelves tú. Yo solo miro 😉'),
        P('carmen', `¡El SAI de la portería está pitando! Dicen que la luz tardará unos 45 minutos en volver. ¿Aguantará? Tengo enchufados el router (${v.W.router} W), la grabadora (${v.W.nas} W) y la tele del portal (${v.W.tele} W), y le acabo de poner una batería nueva de 12 V y 9 Ah 😰`),
        fill('cargas'), fill('bat'),
        Q('carmen', { q: '¿Cuántos minutos aguantará el SAI con todo eso? (rendimiento del 85 %)', kind: 'num', answer: aut, tol: 'rel2', unit: 'min', show: fmt(aut, 1) + ' min', needs: ['cargas', 'bat'], hints: ['Wh = V × Ah. Luego, Wh × 0,85 ÷ W × 60.'], ok: '¡No llega a los 45 minutos! ¿Qué hago?' }),
        Q('carmen', { q: '¿Qué le dices a Carmen?', kind: 'choice', options: ['Que enchufe también la estufa al SAI para no pasar frío', 'Que apague la tele del portal: con menos carga aguanta más', 'Que desenchufe el SAI y lo vuelva a enchufar para reiniciarlo'], correct: 1, hints: ['Cuanta menos carga, más minutos.'], ok: '¡Apagada! En tu salón está igual, apágala tú también.' }),
        goal('Apaga la tele del salón (va enchufada al SAI)', c => !c.sim.appl.tele.on),
        Q('carmen', { q: 'Y ahora, solo con el router y la grabadora, ¿cuántos minutos aguanta?', kind: 'num', answer: aut2, tol: 'rel2', unit: 'min', show: fmt(aut2, 0) + ' min', hints: ['La misma fórmula, sin la tele.'], ok: '¡De sobra! Las cámaras siguen grabando 🎥' }),
        P('iker', 'Justo antes del apagón la luz parpadeó en plena partida, la fuente hizo «clac» y ahora mi PC no arranca 😭 Te he dejado la fuente en el banco con el probador (tu banco del lavadero tiene un SAI pequeño, así que puedes probarla).'),
        { t: 'bench', puzzle: 'atx', text: 'En el banco: prueba la fuente de Iker', tasks: [
          { id: 'sb', text: 'Probador APAGADO: mide el 5VSB (morado)', slot: 'SB', test: r => r.mode === 'VDC' && r.jack === 'V' && fn(r.black) === 'gnd' && !r.st.on && fn(r.red) === 'sb' },
          { id: '12', text: 'Probador ENCENDIDO: mide el 12 V (amarillo)', slot: 'V12', test: r => r.mode === 'VDC' && r.jack === 'V' && fn(r.black) === 'gnd' && r.st.on && fn(r.red) === '12' },
        ] },
        Q('iker', { q: '¿Qué le pasa a mi fuente?', kind: 'choice', options: ['Nada: es normal que dé 0 V si no hay luz en la casa', 'Solo da el 5VSB: los raíles no arrancan; hay que cambiarla', 'El cable verde está suelto: basta con volver a conectarlo bien'], correct: 1, needs: ['SB', 'V12'], hints: ['Con el probador encendido, el amarillo debería dar unos 12 V.'], ok: 'Vaya… ¿y cuál me compro?' }),
        Q('iker', { q: `Mis piezas a tope: CPU ${v.cpu} W, gráfica ${v.gpu} W y el resto ${v.rest} W. Con el 30 % de margen, ¿qué fuente compro?`, kind: 'choice', options: v.opts.map(o => o + ' W'), correct: v.opts.indexOf(v.best), hints: ['Suma, multiplica por 1,3 y elige la primera que llegue.'], ok: 'Pedida. ¡Gracias, crack! 🙏' }),
        { t: 'do', fn: c => { c.state.waitFrom = c.sim.minutes; } },
        lola('Ahora toca esperar a la compañía…'),
        goal('Espera a que vuelva la luz (mantén R para ir más rápido)', c => !c.sim.gridDown),
        { t: 'do', fn: c => { const f = c.sim.appl.foco; f.present = true; f.on = true; f.faultLeak = 50; c.state.n0 = c.trips.length; c.sim.step(0); } }, // foco mojado: fuga de 50 mA (avería de la spec)
        P('pili', '¡Ha vuelto la luz… y se me ha vuelto a ir! El diferencial salta cada vez que lo subo 😫 ¿A ti te pasa lo mismo?'),
        lola('Mira tu cuadro. Truco de electricista: baja todos los PIA, sube el diferencial y ve subiendo los PIA de uno en uno. El que lo haga saltar, ese es el circuito con la fuga.'),
        goal('Baja los cinco PIA (C1 a C5) y sube el diferencial', c => ['C1', 'C2', 'C3', 'C4', 'C5'].every(id => !c.sim.circ[id].on) && c.sim.id.on),
        { t: 'do', fn: c => { c.state.n1 = c.trips.length; } },
        goal('Sube los PIA de uno en uno hasta que salte el diferencial', c => c.trips.slice(c.state.n1).some(t => t.what === 'ID' && t.kind === 'leak')),
        Q('pili', { q: '¿En qué circuito está la fuga?', kind: 'choice', options: ['C1 (luces)', 'C2 (enchufes)', 'C3 (cocina)', 'C4 (lavadora)', 'C5 (baño y cocina)'], correct: 1, hints: ['¿Qué PIA acababas de subir cuando saltó?'], ok: '¿Y qué hay en el C2 que se haya mojado? 🤔' }),
        goal('Con el diferencial bajado (sin tensión), busca en el C2 lo que se ha mojado y desenchúfalo. Pista: está fuera', c => c.sim.appl.foco.unplugged, { tag: 'foco' }),
        goal('Sube el diferencial y todos los PIA', c => c.sim.id.on && ['C1', 'C2', 'C3', 'C4', 'C5'].every(id => c.sim.circ[id].on)),
        Q('pili', { q: 'Con el agua, el foco perdía 50 mA, más 1 mA de la nevera. ¿Cuántos mA de fuga veía el diferencial?', kind: 'num', answer: 51, tol: 'exact', unit: 'mA', show: '51 mA', hints: ['Las fugas se suman.'], ok: '¡Por encima de 30 mA! Normal que saltara. ¡Gracias! 💐' }),
        P('raul', 'Pues yo, para que no me salte más, puenteo el diferencial y a dormir 😎'),
        Q('raul', { q: '¿Qué le contestas a Raúl?', kind: 'choice', options: ['Buena idea: si salta tanto, mejor quitarlo de en medio', 'Ni hablar: desenchufa lo que pierde y que lo revise un electricista', 'Que lo cambie por uno de 300 mA, que salta menos y protege igual de bien'], correct: 1, hints: ['¿Qué te protege si la fase toca algo que tú tocas?'], ok: 'Vaaale, vale. Nada de puentes 😅' }),
        { t: 'do', fn: c => { c.sim.minutes = 27 * 60 + 2; } },
        lola('Las horas pasan entre mensajes del grupo… Son las 3 de la madrugada y alguien del bloque pregunta si las placas del tejado están ayudando ahora…'),
        Q('lola', { q: '¿Cuántos kW están produciendo ahora mismo las placas del tejado?', kind: 'num', answer: 0, tol: 'exact', unit: 'kW', show: '0 kW', hints: ['¿Hay sol a las 3 de la madrugada?'], ok: 'Cero. De noche, la luz viene de la red.' }),
        { t: 'do', fn: c => { c.world.setStorm(false); } },
        Q('lola', { final: true, q: 'Última pregunta de la noche: antes de tocar cualquier cosa de una instalación, ¿qué es lo primero?', kind: 'choice', options: ['Ponerse guantes y calzado de goma', 'Cortar en el cuadro y comprobar que no hay tensión', 'Avisar a los vecinos de que vas a trabajar'], correct: 1, hints: ['La regla de oro.'], ok: 'Exacto.' }),
        lola('Tormenta superada 🌈. No solo te sabes la teoría: sabes ponerla en práctica. Estoy muy orgullosa de ti. Mañana, fiesta del bloque… y tengo algo para ti 🎁'),
      ];
    },
    real: 'Con tormenta, nada mojado que tenga electricidad se toca con tensión: primero se corta en el cuadro. Y el diferencial no se puentea nunca.',
  },
};
