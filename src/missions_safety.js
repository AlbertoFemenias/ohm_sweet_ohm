// Capítulo 7 · Lo que te puede matar: tierra, diferencial, la trampa y cortar y comprobar.
// Sin violencia explícita: las pruebas peligrosas se hacen con un maniquí y en simulación.
import { pick, fmt, fmtN } from './util.js';
import { msg, lola, img, card, goal, ask, fill, unlock, baseHouse } from './mlib.js';

const tx = (t, c = '#111') => `font-family="Space Grotesk,sans-serif" font-weight="700" font-size="${t}" fill="${c}"`;

export const DRAW_SAFETY = {
  calambre: `<svg viewBox="0 0 200 110"><rect x="60" y="8" width="80" height="96" rx="8" fill="#f8f9fa" stroke="#111" stroke-width="4"/><circle cx="100" cy="60" r="26" fill="#a5d8ff" stroke="#111" stroke-width="4"/><path d="M150 20 l-10 16 h10 l-12 18" stroke="#fab005" stroke-width="5" fill="none"/><path d="M30 60 q10 -8 20 0 t20 0" stroke="#e03131" stroke-width="4" fill="none"/><text x="20" y="40" ${tx(22, '#e03131')}>?!</text></svg>`,
  portero: `<svg viewBox="0 0 200 110"><rect x="70" y="10" width="60" height="90" rx="6" fill="#212529"/><circle cx="100" cy="35" r="14" fill="#d9a066"/><rect x="82" y="52" width="36" height="40" rx="8" fill="#343a40"/><text x="100" y="78" text-anchor="middle" ${tx(12, '#ffd43b')}>ID</text><text x="35" y="50" text-anchor="middle" ${tx(16, '#2f9e44')}>va →</text><text x="165" y="50" text-anchor="middle" ${tx(16, '#1c7ed6')}>← vuelve</text><text x="100" y="108" text-anchor="middle" ${tx(13)}>fuga = va − vuelve</text></svg>`,
  trampa: `<svg viewBox="0 0 200 110"><circle cx="100" cy="22" r="12" fill="#ffd8a8" stroke="#111" stroke-width="3"/><rect x="88" y="36" width="24" height="40" rx="6" fill="#ffd43b" stroke="#111" stroke-width="3"/><rect x="78" y="80" width="44" height="10" fill="#e64980"/><path d="M88 50 L50 30 M112 50 L150 30" stroke="#ffd8a8" stroke-width="7"/><circle cx="46" cy="28" r="8" fill="#7b4a1e"/><circle cx="154" cy="28" r="8" fill="#1c7ed6"/><text x="100" y="108" text-anchor="middle" ${tx(13, '#c92a2a')}>¿salta el ID?</text></svg>`,
  aplique: `<svg viewBox="0 0 200 110"><rect x="85" y="10" width="30" height="14" fill="#adb5bd" stroke="#111" stroke-width="3"/><path d="M100 24 v20" stroke="#111" stroke-width="3"/><path d="M70 44 h60 l-10 30 h-40z" fill="#fff3bf" stroke="#111" stroke-width="3"/><path d="M40 90 h40 M60 90 v-14" stroke="#c92a2a" stroke-width="6"/><text x="140" y="96" ${tx(16)}>C1 ▼</text></svg>`,
};

export const MISSIONS_SAFETY = {
  // ============ 13 · La lavadora da calambre ============
  13: {
    level: '7', title: 'La lavadora da calambre', who: 'pili', draw: 'calambre', concept: 'Toma de tierra y resistencia del cuerpo',
    gen(r) { return { Rt: pick(r, [20, 40, 50, 80]) }; },
    card: () => ({ title: 'La toma de tierra', html: `<p>Los aparatos con carcasa de metal llevan un tercer cable: la <b>tierra</b>, verde y amarillo. Une la carcasa con unas picas clavadas en el suelo del edificio.</p><p><b>Colores</b>: fase, marrón (o negro o gris); neutro, azul; tierra, verde y amarillo.</p><p>Si por una avería la fase toca la carcasa, con tierra la corriente se va por el cable verde-amarillo y el diferencial salta al instante. <b>Sin tierra</b>, la carcasa se queda con tensión esperando a que alguien la toque.</p><p><b>El cuerpo</b> tiene resistencia, pero no mucha (valores orientativos): unos 5.000 Ω o más con la piel seca y unos 1.000 Ω mojado. Mojado, con 230 V pasarían 230 ÷ 1.000 = 0,23 A = 230 mA: muy peligroso.</p>` }),
    setup(v, sim) { baseHouse(sim); const l = sim.appl.lavadora; l.fault = 'chassis'; sim.earth.ok = false; sim.earth.R = v.Rt; },
    interact(v, ctx, data) {
      if (data.type === 'appl' && data.id === 'lavadora' && ctx.goalTag === 'unplug') { const l = ctx.sim.appl.lavadora; l.unplugged = true; l.on = false; ctx.sfx('pick'); ctx.toast('Lavadora desenchufada. Que nadie la use hasta que la reparen.'); return true; }
      return false;
    },
    actionLabel(v, ctx, data) { if (data.type === 'appl' && data.id === 'lavadora' && ctx.goalTag === 'unplug') return 'Desenchufar la lavadora averiada'; return null; },
    steps: v => [
      img('calambre'),
      msg('Hola otra vez, soy Pili, la del 1.º C (la de la lámpara 🙈). Ahora es la lavadora: cuando la toco noto como un hormigueo en la mano 😨 ¿Es normal?'),
      lola('¡No es normal! Que nadie la toque. Lo primero, siempre: cortar. Tu casa es igual que la de Pili y tiene la misma avería: baja el C4, el circuito de la lavadora, en tu cuadro.'),
      goal('Corta: baja el C4 en el cuadro', c => !c.sim.circ.C4.on),
      card(),
      { t: 'bench', puzzle: 'tierra', text: 'En el banco: simula la avería con el maniquí de pruebas', tasks: [
        { id: 'col', text: 'En el enchufe, señala el cable de tierra', test: r => !!r.st.colOk },
        { id: 'body', text: 'Sin tierra: haz que el maniquí toque la carcasa', test: r => !!r.st.bodyDone },
        { id: 'earth', text: 'Conecta el cable de tierra', test: r => !!r.st.earthDone },
      ] },
      ask({ q: 'Sin tierra y con el suelo mojado (1.000 Ω), ¿cuántos mA pasarían por una persona que toca la carcasa?', kind: 'num', answer: 230, tol: 'rel2', unit: 'mA', show: '230 mA', hints: ['I = V ÷ R = 230 ÷ 1.000, en amperios.', 'Pásalo a mA: × 1.000.'], ok: 'Muchísimo. Por eso es tan importante la tierra.' }),
      ask({ q: `Con la tierra conectada (${v.Rt} Ω), ¿cuántos amperios se van por el cable de tierra?`, kind: 'num', answer: 230 / v.Rt, tol: 'rel2', unit: 'A', show: fmt(230 / v.Rt, 2) + ' A', hints: ['I = V ÷ R.', `230 ÷ ${v.Rt} = ?`], ok: 'Una fuga enorme: el diferencial salta al momento.' }),
      ask({ q: '¿Por qué le hacía cosquillas la lavadora a Pili?', kind: 'choice', options: ['Por la electricidad estática que acumula la ropa al girar', 'La fase tocaba la carcasa y la tierra estaba suelta', 'Porque gasta mucho y lo que sobra sale por la carcasa'], correct: 1, hints: ['¿Qué cable has tenido que conectar en el banco?'], ok: '¡Madre mía! Menos mal que te escribí 😰' }),
      { t: 'do', fn: c => { c.sim.earth.ok = true; } },
      lola('Ya he ido a casa de Pili y le he conectado la tierra, con todo cortado. En tu casa también está hecho. Ahora mira qué hace el diferencial.'),
      goal('Sube el C4 en el cuadro y mira qué pasa', c => c.trips.some(t => t.what === 'ID' && t.kind === 'leak')),
      ask({ q: '¿Qué ha pasado al subir el C4?', kind: 'choice', options: ['Ha saltado el C4 por la sobrecarga de la lavadora', 'La fuga se va por la tierra y salta el diferencial al instante', 'Ha cortado el contador porque la lavadora pide demasiada potencia'], correct: 1, hints: ['¿Qué palanca está abajo ahora?'], ok: 'Eso es: la tierra y el diferencial trabajan en equipo.' }),
      goal('Desenchufa la lavadora (E sobre ella) y rearma el diferencial', c => c.sim.appl.lavadora.unplugged && c.sim.id.on, { tag: 'unplug' }),
      ask({ final: true, q: '¿Qué tiene que hacer Pili ahora?', kind: 'choice', options: ['Seguir usándola: con la tierra puesta ya no hay ningún peligro', 'No usarla y llamar al servicio técnico: la avería sigue ahí', 'Quitar la toma de tierra del enchufe para que no salte'], correct: 1, hints: ['La fase sigue tocando la carcasa.'], ok: '¡Ya he llamado al técnico! Gracias, cielo 💐' }),
    ],
    real: 'Si un aparato da calambre, no se toca: se corta en el cuadro y se llama al servicio técnico o a un electricista. Nunca se quita la tierra ni se usan adaptadores sin ella.',
  },

  // ============ 14 · El portero de la discoteca ============
  14: {
    level: '7', title: 'El portero de la discoteca', who: 'lola', draw: 'portero', concept: 'El diferencial: fuga = va − vuelve',
    gen(r) { const trip = r() < 0.5; return { trip, f: trip ? pick(r, [40, 45, 50]) : pick(r, [6, 9, 11]), a: pick(r, [15, 18, 20]), b: pick(r, [25, 28]) }; },
    card: () => ({ title: 'El diferencial', html: `<p>El <b>diferencial (ID)</b> es como el portero de una discoteca: cuenta la gente que entra y la que sale. Si entran 100 y salen 97, ¡faltan 3!</p><p>Compara la corriente que <b>va</b> por la fase con la que <b>vuelve</b> por el neutro. Si vuelve menos, es que una parte se escapa por otro camino (por la tierra… o por una persona): <span class="f">fuga = va − vuelve</span>.</p><p>El de casa <b>salta seguro con 30 mA</b> de fuga, en milésimas de segundo. (En la realidad puede saltar ya entre 15 y 30 mA; en el juego, el límite es 30 mA.)</p><p class="tip">Los aparatos normales tienen fugas pequeñitas (1 o 2 mA). Muchos juntos pueden sumar bastante.</p>` }),
    slots: v => ({
      fBase: { label: 'Fuga con tele, PC y lavadora', src: { meter: 'ID', when: c => ['tele', 'pc', 'lavadora'].every(a => c.sim.working(a)) }, unit: 'mA', d: 1 },
      fCal: { label: 'Fuga del calefactor viejo (taller)', given: v.f, unit: 'mA', d: 0 },
    }),
    locked: ['calefactor'],
    setup(v, sim) { baseHouse(sim); const c = sim.appl.calefactor; c.present = true; c.faultLeak = v.f; },
    steps(v) {
      const base = 0.5 + 1 + 1.5 + 1; // tele, PC, lavadora y nevera
      return [
        img('portero'),
        msg('Hoy te presento al portero de la discoteca de tu casa: el diferencial 🕺'),
        card(),
        msg('En la pantalla del cuadro, la columna ID te dice cuánto va, cuánto vuelve y la fuga. Vamos a verlo.'),
        goal('Enciende la tele, el PC y la lavadora, y apunta la fuga del ID en la pantalla del cuadro (E)', c => c.slots.fBase != null),
        ask({ q: 'Con esa fuga, ¿salta el diferencial?', kind: 'choice', options: ['Sí: cualquier fuga lo hace saltar', 'No: es mucho menos de 30 mA'], correct: 1, needs: ['fBase'], hints: ['¿A partir de cuántos mA salta?'], ok: 'Bien. Son las fuguitas normales de los aparatos.' }),
        msg(`Raúl me ha traído un calefactor viejo. En el taller le medí una fuga de ${v.f} mA. Lo tienes en el dormitorio.`), fill('fCal'),
        ask({ q: 'Si enciendes el calefactor con lo demás encendido, ¿saltará el diferencial?', kind: 'choice', options: ['Sí', 'No'], correct: v.f + base >= 30 ? 0 : 1, needs: ['fBase', 'fCal'], hints: ['Suma la fuga de la pizarra y la del calefactor.', 'Compara con 30 mA.'], ok: 'Vamos a comprobarlo.' }),
        unlock('calefactor'),
        v.trip
          ? goal('Enciende el calefactor del dormitorio. Si salta el diferencial, apaga el calefactor y vuelve a subirlo', c => c.trips.some(t => t.what === 'ID' && t.kind === 'leak') && c.sim.id.on && !c.sim.appl.calefactor.on)
          : goal('Enciende el calefactor del dormitorio y comprueba que todo sigue funcionando', c => c.sim.working('calefactor')),
        ask({ q: `Una lavadora pierde ${v.a} mA y un termo, ${v.b} mA, y están los dos encendidos. ¿Cuántos mA de fuga ve el diferencial?`, kind: 'num', answer: v.a + v.b, tol: 'exact', unit: 'mA', show: v.a + v.b + ' mA', hints: ['Las fugas se suman.'], ok: 'Exacto.' }),
        ask({ q: 'Y con esa fuga, ¿salta?', kind: 'choice', options: ['Sí: pasa de 30 mA', 'No: no llega a 30 mA'], correct: 0, hints: ['Compara con 30 mA.'], ok: 'Salta. Por eso a veces el diferencial «salta solo»: hay que buscar qué aparato pierde.' }),
        ask({ q: '¿Qué compara el diferencial?', kind: 'choice', options: ['La potencia que pide la casa con la potencia contratada', 'La corriente que va por la fase y la que vuelve por el neutro', 'La tensión de la fase con la tensión del neutro'], correct: 1, hints: ['Piensa en el portero que cuenta.'], ok: 'Correcto.' }),
        ask({ final: true, q: '¿Por qué el magnetotérmico (PIA) no protege a las personas de una fuga?', kind: 'choice', options: ['El PIA salta con amperios; 30 mA por una persona ni lo nota', 'Porque el PIA es más lento: tarda minutos en saltar', 'Sí que las protege, igual que el diferencial, pero más tarde'], correct: 0, hints: ['¿Cuántos mA son 16 A?'], ok: '¡Ya conoces al portero! 🕺' }),
      ];
    },
    real: 'Pulsa el botón T del diferencial una vez al mes: si no salta, llama a un electricista. Y si salta y no sabes por qué, no lo fuerces: busca el aparato que pierde o llama a un profesional.',
  },

  // ============ 15 · La trampa ============
  15: {
    level: '7', title: 'La trampa', who: 'raul', draw: 'trampa', concept: 'Cuando el diferencial NO te protege',
    gen: () => ({}),
    card: () => ({ title: 'La trampa del diferencial', html: `<p>El diferencial solo ve las corrientes que <b>se escapan</b> (las que van y no vuelven).</p><p>Si una persona toca la <b>fase y algo conectado a tierra</b> (una tubería, el suelo), la corriente se escapa por ella: hay fuga y el ID salta.</p><p>Pero si toca la <b>fase y el neutro a la vez</b>, estando aislada del suelo, la corriente va por una mano y vuelve por la otra: <b>no falta nada</b> y el ID no salta. Para el circuito, esa persona es un aparato más.</p><p>Y el PIA tampoco salta: 230 mA es poquísimo para él.</p><p class="tip">Por eso la regla de oro no es «tengo diferencial», sino <b>cortar y comprobar</b> antes de tocar.</p>` }),
    setup(v, sim) { baseHouse(sim); },
    steps: v => [
      img('trampa'),
      msg('¡Buenas otra vez! Raúl, el del PIA de 25 A 😅🔧. Oye, que yo con el diferencial ya no corto nada: si toco algo, salta y listo. ¿A que sí?'),
      lola('Raúl es muy manitas… y muy peligroso 😬. Enséñale la trampa con el maniquí de pruebas del banco.'),
      card(),
      { t: 'bench', puzzle: 'trampa', text: 'En el banco: prueba los dos casos con el maniquí aislado del suelo', tasks: [
        { id: 'ft', text: 'Que el maniquí toque la fase y la tubería', test: r => !!r.st.did_ft },
        { id: 'fn', text: 'Que el maniquí toque la fase y el neutro', test: r => !!r.st.did_fn },
      ] },
      ask({ q: 'Tocando la fase y el neutro, la corriente que va es 230 mA y la que vuelve, 230 mA. ¿Cuánta fuga ve el diferencial?', kind: 'num', answer: 0, tol: 'exact', unit: 'mA', show: '0 mA', hints: ['Fuga = va − vuelve.'], ok: 'Cero. Para el portero no falta nadie.' }),
      ask({ q: 'Entonces, en ese caso, ¿salta el diferencial?', kind: 'choice', options: ['Sí: pasan 230 mA, mucho más de 30 mA', 'No: no hay fuga, va y vuelve lo mismo'], correct: 1, hints: ['¿Supera la fuga los 30 mA?'], ok: 'Esa es la trampa.' }),
      ask({ q: '¿Y el magnetotérmico de 16 A?', kind: 'choice', options: ['Salta al instante por la parte magnética', 'Tampoco salta: 0,23 A es poquísimo para él'], correct: 1, hints: ['230 mA = 0,23 A.'], ok: 'Ninguno de los dos se entera.' }),
      msg('Vaaale… ¿y entonces qué hago para cambiar mi enchufe?'),
      ask({ q: '¿Qué le dices a Raúl?', kind: 'choice', options: ['Que con diferencial no pasa nada: siempre salta a tiempo', 'Que corte en el cuadro, compruebe sin tensión y, si duda, llame a un electricista', 'Que trabaje con guantes de fregar y sobre una alfombra de goma seca'], correct: 1, hints: ['La regla de oro está al final del apunte.'], ok: 'Vale, vale… lo he pillado 😅' }),
      lola('Y ya que estás: comprueba que tu diferencial funciona. Tiene un botón de prueba.'),
      goal('Pulsa el botón T del diferencial y vuelve a subirlo', c => c.trips.some(t => t.what === 'ID' && t.kind === 'test') && c.sim.id.on),
      ask({ final: true, q: '¿Cada cuánto conviene pulsar el botón T del diferencial?', kind: 'choice', options: ['Nunca: se puede estropear', 'Una vez al mes, más o menos', 'Solo cuando salta'], correct: 1, hints: ['Lo dice el apunte de la misión anterior.'], ok: '¡Raúl convencido! Misión casi imposible 🏆' }),
    ],
    real: 'El diferencial salva vidas, pero no protege de todo. Antes de tocar una instalación: cortar en el cuadro, comprobar que no hay tensión y, si hay dudas, llamar a un electricista.',
  },

  // ============ 16 · Cambia la lámpara del pasillo ============
  16: {
    level: '7', title: 'Cambia la lámpara del pasillo', who: 'abuela', draw: 'aplique', concept: 'Cortar, comprobar y, si hay dudas, llamar',
    gen: () => ({}),
    card: () => ({ title: 'Cortar y comprobar', html: `<p>Antes de tocar cualquier cosa de la instalación:</p><p>1. <b>Cortar</b> el circuito en el cuadro (bajar su PIA). Apagar el interruptor de la pared no basta: a veces corta el neutro y la fase sigue llegando.</p><p>2. <b>Avisar</b>: una nota en el cuadro para que nadie lo vuelva a subir.</p><p>3. <b>Comprobar</b> con un buscapolos o un polímetro que de verdad no hay tensión.</p><p>4. Trabajar o, si hay la más mínima duda, <b>llamar a un electricista</b>.</p><p class="tip">Nunca: puentear el diferencial, enchufar regletas unas en otras ni trabajar con tensión «con cuidado».</p>` }),
    setup(v, sim) { baseHouse(sim); },
    interact(v, ctx, data) {
      if (ctx.goalTag === 'comprobar' && data.type === 'switch' && data.room === 'pasillo') {
        if (ctx.sim.isLive('C1')) { ctx.mistake('¡El buscapolos se enciende: hay tensión! Primero hay que cortar el C1 en el cuadro.'); return true; }
        ctx.flags.checked = true; ctx.sfx('ok'); ctx.toast('🔎 Buscapolos en la lámpara: no se enciende. Sin tensión.', 'good'); return true;
      }
      return false;
    },
    actionLabel(v, ctx, data) { if (ctx.goalTag === 'comprobar' && data.type === 'switch' && data.room === 'pasillo') return 'Comprobar la lámpara con el buscapolos'; return null; },
    steps(v) {
      const order = ['cortar', 'avisar', 'comprobar', 'trabajar'];
      const items = [['comprobar', 'Comprobar con el buscapolos que no hay tensión'], ['trabajar', 'Cambiar la lámpara (o llamar al electricista si hay dudas)'], ['cortar', 'Bajar el PIA del circuito en el cuadro'], ['avisar', 'Poner una nota en el cuadro para que nadie lo suba']].map(([id, label]) => ({ id, label }));
      return [
        img('aplique'),
        msg('Cariño, se me ha roto la lámpara del pasillo. Mi nieto dice que la cambia él en un momento, con la luz encendida, «que así ve mejor» 😅'),
        lola('¡Ni se le ocurra! Antes de tocar nada de la instalación hay unas reglas de oro. Te las mando.'),
        card(),
        ask({ q: 'Ordena los pasos para cambiar la lámpara con seguridad.', kind: 'order', items, answer: order, show: order.map(id => items.find(i => i.id === id).label).join(' > '), hints: ['Lo primero, siempre, es cortar.', 'Comprobar va justo antes de tocar.'], ok: '¡Así se hace!' }),
        ask({ q: '¿Por qué no basta con apagar el interruptor del pasillo?', kind: 'choice', options: ['Puede cortar solo el neutro y dejar la fase; y alguien lo encendería', 'Porque el interruptor solo corta la luz, no la tensión del cable', 'Sí que basta: sin luz encendida no puede pasar corriente'], correct: 0, hints: ['Míralo en el punto 1 del apunte.'], ok: 'Exacto. Por eso se corta en el cuadro.' }),
        goal('Corta: baja el C1 (alumbrado) en el cuadro', c => !c.sim.circ.C1.on),
        goal('Comprueba con el buscapolos que no hay tensión: E en el interruptor del pasillo', c => !!c.flags.checked, { tag: 'comprobar' }),
        lola('Sin tensión y comprobado. Como es la primera vez, la cambio yo y tú miras. Listo: lámpara nueva.'),
        goal('Quita la nota, sube el C1 y comprueba que la luz del pasillo funciona', c => c.sim.working('luz_pasillo')),
        ask({ final: true, q: '¿Cuál de estas cosas NO se hace nunca?', kind: 'choice', options: ['Cortar en el cuadro antes de tocar', 'Puentear el diferencial porque salta mucho', 'Comprobar con el buscapolos'], correct: 1, hints: ['Una de ellas quita la protección de las personas.'], ok: '¡Qué luz más bonita! Y nadie se ha llevado un susto 💡' }),
      ];
    },
    real: 'Cortar, comprobar y, si hay dudas, llamar a un electricista. Si eres menor, nunca trabajes en la instalación sin un profesional al lado.',
  },
};
