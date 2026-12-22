// Las 28 misiones. Cada una es un circuito de verdad más una lista de etapas.
// Una etapa se supera cuando su «test» se cumple en el simulador: vale cualquier montaje que funcione.
//   sol: acciones que la resuelven (las usan las pruebas automáticas y la pista «Enséñame»).
import { fmt, eng } from './util.js';
import { STORY } from './story.js';
import { FOLK } from './jobs.js';
import { IZ } from './parts.js';

export const CAST = {
  ...FOLK,
  amparo: { name: 'Amparo', role: 'ferretera y electricista', color: '#e2574c' },
  walter: { name: 'Walter', role: 'manitas (dice él)', color: '#4f8f5b' },
  julia: { name: 'Julia', role: 'panadera', color: '#e59a2f' },
  farah: { name: 'Farah', role: 'enfermera del turno de noche', color: '#3aa6a0' },
  hertha: { name: 'Hertha', role: 'música, graba sonidos', color: '#8d6bd1' },
  omar: { name: 'Omar', role: 'juega y hace directos', color: '#3f7fd8' },
};

export const CHAPTERS = [
  { id: 0, title: 'Las 22:10', house: 'amparo', text: 'Tu primera noche en Wattville, y se va la luz.' },
  { id: 1, title: 'Preparar la guardia', house: 'amparo', text: '¿A quién se le va la luz primero? Hay que fabricar lo que hace falta para averiguarlo.' },
  { id: 2, title: 'Detrás de la pared', house: 'walter', text: '¿Y si una avería en una casa apaga el pueblo? A las 22:10, Walter enciende la luz de la escalera.' },
  { id: 3, title: 'Lo que cuesta el pan', house: 'julia', text: '¿Y si entre todos gastamos demasiado? A esa hora, Julia prepara el pan.' },
  { id: 4, title: 'El portero que cuenta', house: 'farah', text: '¿Qué es la palanca ancha con un botón T? En casa de Farah hay una pista.' },
  { id: 5, title: 'Cincuenta veces por segundo', house: 'hertha', text: '¿Qué pasa ahí fuera a las 22:10? Hertha lo tiene grabado, si conseguimos oírlo.' },
  { id: 6, title: 'Dentro de la fuente', house: 'omar', text: 'La cámara de Omar lo vio todo, pero su PC se apaga al abrir el vídeo.' },
  { id: 7, title: 'La noche del 31', house: 'cartel', text: 'Todas las pistas apuntan a la plaza. Queda una noche.' },
];

// ───── ayudas para los tests ─────
const lit = (c, id, min = 0.8, max = 1.35) => { const l = c.part(id).lum || 0; return l >= min && l <= max; };
const near = (x, y, t = 0.05) => Math.abs(x - y) <= Math.abs(y) * t;
const wf = (c, id, n = 200) => { const b = c.part(id).st.buf.slice(-n); if (b.length < n) return { min: -99, max: 0, mean: 0, pp: 99 }; let lo = 1e9, hi = -1e9, s = 0; for (const x of b) { lo = Math.min(lo, x); hi = Math.max(hi, x); s += x; } return { min: lo, max: hi, mean: s / b.length, pp: hi - lo }; };
const had = (c, type, id) => c.hist.some(h => h.type === type && (!id || h.id === id));
const tripped = (c, id, why) => c.part(id).st.count > 0 && (!why || c.part(id).st.trip === why);
/** Cada cable puesto por el jugador lleva el color que le toca. */
function colorsOk(c) {
  return c.wires.every(w => w.fixed || w.color === (c.same(w.a, 'red.T') ? 'tierra' : c.same(w.a, 'red.N') || w.neutral ? 'azul' : c.same(w.a, 'id.N2') || c.same(w.a, 'q.N2') ? 'azul' : 'marron'));
}
const HV = ['marron', 'azul', 'tierra'];
const DC = ['rojo', 'negro', 'azul', 'amarillo'];
const WAVE50 = { dt: 0.0002, speed: 0.04 };
const G = { fixed: true, cuttable: true };

export const LEVELS = [
  // ══════════ 0 · Las 22:10 ══════════
  {
    id: '0.1', ch: 0, who: 'amparo', title: 'Una linterna en la oscuridad', board: 'tapete', colors: DC,
    parts: [['p', 'pila', -3, 0.6, 0, { v: 3, name: 'Pila' }], ['b', 'bombilla', 2.6, -1.2, 0, { v: 3, w: 1 }]],
    stages: [
      { goal: 'Une la pila y la bombilla con cables para que luzca', test: c => lit(c, 'b', 0.6),
        hints: ['Con un cable no basta. La pila tiene dos bornes y la bombilla también.', 'Un cable va de + a un lado de la bombilla. El otro vuelve del otro lado de la bombilla a −.'],
        sol: [['w', 'p.+', 'b.1', 'rojo'], ['w', 'b.2', 'p.−', 'negro']],
        say: [['amparo', '¡Hágase la luz! ¿Ves los puntos azules que corren por el cable? Son electrones. Los hay en todos los metales: la pila no los fabrica, solo los empuja.']] },
      { goal: 'Corta uno de los dos cables: púlsalo y elige «Cortar»', test: c => c.wires.length === 1 && c.part('b').lum < 0.01,
        predict: { q: 'Si quitas UN cable y dejas el otro, ¿qué hará la bombilla?', options: ['Lucirá la mitad', 'Se apagará del todo', 'Lucirá igual: le llega por el otro'], good: 1 },
        hints: ['Pulsa sobre cualquiera de los dos cables y elige «Cortar».'], sol: [['x', 'p.+', 'b.1']],
        say: [['amparo', 'Apagada del todo. Y fíjate: los electrones se han parado en los dos cables a la vez. Es un corro: si uno se suelta de la mano, se para el corro entero.'], ['amparo', 'A ese corro lo llamamos circuito. Ahora ponle un interruptor, que no voy a ir cortando cables por la calle.']] },
      { goal: 'Añade el interruptor: que encienda y apague la linterna. Déjala encendida',
        setup: c => c.addPart('s', 'interruptor', -0.6, -1.2, 0, { on: false }),
        test: c => c.what({ s: { on: true } }, g => lit(g, 'b', 0.6)) && c.what({ s: { on: false } }, g => g.part('b').lum < 0.02) && c.part('s').on,
        hints: ['El interruptor tiene que estar en medio del camino: los electrones deben pasar por él.', 'De + al interruptor, del interruptor a la bombilla, de la bombilla a −. Luego pulsa el interruptor.'],
        sol: [['w', 'p.+', 's.1', 'rojo'], ['w', 's.2', 'b.1', 'rojo'], ['c', 's']],
        say: [['amparo', 'Eso es un interruptor: un trozo de camino que se abre y se cierra. No «da» la luz. Cierra el corro.']] },
    ],
    learn: { t: 'Circuito', f: 'camino de ida + camino de vuelta', html: 'La electricidad que usamos son <b>electrones moviéndose</b>. Solo se mueven si tienen un camino completo: salir de la pila, pasar por el aparato y volver. Eso es un <b>circuito cerrado</b>. Si se corta en cualquier punto, está <b>abierto</b> y se para entero.', ojo: 'En los esquemas la corriente se dibuja de + a −. Los electrones van en realidad de − a +. Se decidió antes de descubrirlos, y ya nadie lo cambia.' },
    real: 'Si se va la luz en toda la calle, no es cosa de tu casa. Llama a averías de la distribuidora; no toques nada de la calle.',
  },
  {
    id: '0.2', ch: 0, who: 'amparo', title: 'Lo que deja pasar', board: 'tapete', colors: DC,
    parts: [['p', 'pila', -3.4, 1.4, 0, { v: 3 }], ['b', 'bombilla', 0, -1.8, 0, { v: 3, w: 1 }], ['m', 'muestra', 2.8, 1.4, 0, { mat: 'moneda' }]],
    wires: [['p.+', 'b.1', 'rojo'], ['b.2', 'm.2', 'negro'], ['m.1', 'p.−', 'negro']],
    stages: [
      { goal: 'Prueba los seis objetos en el hueco: pulsa el hueco para cambiarlo', hold: 0.2,
        test: c => { const p = c.part('m'); (p.seen ||= new Set()).add(p.mat); return p.seen.size === 6; },
        hud: c => [['Probados', `${c.part('m').seen?.size || 1} de 6`], ['Corriente', eng(Math.abs(c.part('b').i), 'A')]],
        hints: ['Pulsa el hueco de prueba y elige otro objeto. Mira la bombilla cada vez.'],
        sol: ['moneda', 'llave', 'goma', 'palillo', 'tapon', 'lapiz'].flatMap(m => [['set', 'm', 'mat', m], ['wait', 0.5]]),
        say: [['amparo', 'Los metales conducen. Madera, goma y plástico, no. Y la mina del lápiz… regular. No es sí o no: hay grados. Guárdate esa idea.'], ['amparo', 'Un cable es las dos cosas: cobre por dentro para que pase, plástico por fuera para que no pase a ti.']] },
      { goal: 'La linterna sigue sin lucir. Puentea tramos con un cable hasta dar con el que falla',
        setup: c => { for (const id of ['m', 'p', 'b']) c.removePart(id); c.addPart('p', 'pila', -3.8, 1.6, 0, { v: 3 }); c.addPart('s', 'interruptor', -2.6, -1.4, 0, { on: true }); c.addPart('k', 'objeto', 0.4, -1.4, 0, { name: 'Muelle de contacto', r: 0.02, look: 'muelle' }); c.addPart('b', 'bombilla', 3.4, -1.4, 0, { v: 3, w: 1 }); c.addPart('k2', 'objeto', 1.6, 1.6, 0, { name: 'Chapa del fondo', r: 1e8, look: 'chapa' });
          for (const [a, b] of [['p.+', 's.1'], ['s.2', 'k.1'], ['k.2', 'b.1'], ['b.2', 'k2.2'], ['k2.1', 'p.−']]) c.wire(a, b, 'gris', { fixed: true }); },
        test: c => lit(c, 'b', 0.6),
        hints: ['Une los dos bornes de una misma pieza: así la corriente se la salta.', 'Si al saltarte una pieza la bombilla luce, esa pieza no conducía. Prueba con la chapa del fondo.'],
        sol: [['w', 'k2.1', 'k2.2', 'rojo']],
        say: [['amparo', 'La chapa. Parece metal, pero está cubierta de óxido, y el óxido no conduce. Una lija y como nueva.'], ['amparo', 'Acabas de buscar una avería: saltarse tramos hasta que funciona. En cuarenta años de oficio no he usado un truco mejor.']] },
    ],
    learn: { t: 'Conductores y aislantes', f: 'cobre dentro, plástico fuera', html: 'En los <b>conductores</b> (los metales) hay electrones sueltos que se mueven con facilidad. En los <b>aislantes</b> (plástico, goma, madera seca) están sujetos y casi no pasan. Entre medias hay materiales que dejan pasar con esfuerzo, como el grafito.', ojo: 'El agua del grifo y tu cuerpo conducen lo suficiente para que 230 V te hagan daño. Cuenta con ello.' },
    real: 'Un cable pelado o un enchufe roto es un aislante que ya no aísla. Corta en el cuadro y que lo cambien.',
  },

  // ══════════ 1 · Taller de Amparo ══════════
  {
    id: '1.1', ch: 1, who: 'amparo', title: 'El empuje', board: 'tapete', colors: DC,
    parts: [['p1', 'pila', -4, -1.6, 0, { v: 1.5 }], ['p2', 'pila', -4, 0.3, 0, { v: 1.5 }], ['p3', 'pila', -4, 2.2, 0, { v: 1.5 }], ['b', 'bombilla', 2.4, -0.4, 0, { v: 4.5, w: 1.5, look: 'farol' }]],
    stages: [
      { goal: 'Enciende el farol con una sola pila', test: c => c.part('b').lum > 0.05 && c.part('b').lum < 0.4,
        hints: ['Un cable de + de una pila al farol y otro de vuelta a − de la misma pila.'], sol: [['w', 'p1.+', 'b.1', 'rojo'], ['w', 'b.2', 'p1.−', 'negro']],
        say: [['amparo', 'Pobre, qué penita da. Los electrones van despacio porque la pila empuja poco. Ese empuje es la tensión, y se mide en voltios.']] },
      { goal: 'Haz que el farol luzca como debe: necesita 4,5 V', test: c => lit(c, 'b', 0.85, 1.2),
        predict: { q: '¿Cómo se consiguen 4,5 V con pilas de 1,5 V?', options: ['En fila: el + de una con el − de la siguiente', 'Todos los + juntos y todos los − juntos', 'Da igual cómo, mientras haya tres'], good: 0 },
        hints: ['Quita un cable del farol. Hay que hacer un tren de pilas: + con −, + con −.', 'p. ej.: + de la 1 al farol, − de la 1 al + de la 2, − de la 2 al + de la 3, y − de la 3 al farol.'],
        sol: [['x', 'b.2', 'p1.−'], ['w', 'p1.−', 'p2.+', 'azul'], ['w', 'p2.−', 'p3.+', 'azul'], ['w', 'p3.−', 'b.2', 'negro']],
        say: [['amparo', 'Una encima de otra, como escalones: 1,5 más 1,5 más 1,5. Cada pila sube a los electrones un poco más alto y caen con más fuerza.'], ['amparo', 'Si las pones todas + con +, no empujan más, solo duran más. Sirve para otras cosas.']] },
      { goal: 'Pulsa la pila de en medio y dale la vuelta', test: c => c.part('p2').v < 0 && Math.abs(c.part('b').u) < 2,
        predict: { q: 'Si pones una de las tres pilas del revés, ¿cómo lucirá el farol?', options: ['Igual', 'Como con una sola pila', 'Se apagará del todo'], good: 1 },
        hints: ['Pulsa la segunda pila y elige «Dar la vuelta».'], sol: [['set', 'p2', 'v', -1.5]],
        say: [['amparo', 'Dos empujan a favor y una en contra: 1,5 más 1,5 menos 1,5. Queda 1,5. Por eso los mandos a distancia dibujan cómo van las pilas.']] },
    ],
    learn: { t: 'Tensión (voltios, V)', f: '1,5 V + 1,5 V + 1,5 V = 4,5 V', html: 'La <b>tensión</b> es el empuje. Piensa en agua: es el <b>desnivel</b> entre dos puntos. Siempre se mide <b>entre dos puntos</b>, nunca en uno solo. En <b>serie</b> (en fila) las tensiones de las pilas se suman.', ojo: 'Más voltios no es «mejor». Un farol de 4,5 V con 12 V se funde en el acto.' },
    real: 'Pilas del revés o mezcladas con gastadas se calientan y pueden soltar líquido. Cámbialas todas a la vez.',
  },
  {
    id: '1.2', ch: 1, who: 'amparo', title: 'El polímetro', board: 'tapete', colors: DC, meter: 'v',
    parts: [['p1', 'pila', -4, -2.4, 0, { v: 1.52, hide: true, name: 'Pila 1' }], ['p2', 'pila', -4, -0.8, 0, { v: 1.49, hide: true, name: 'Pila 2' }], ['p3', 'pila', -4, 0.8, 0, { v: 0.62, r: 6, hide: true, name: 'Pila 3' }], ['p4', 'pila', -4, 2.4, 0, { v: 1.5, hide: true, name: 'Pila 4' }], ['b', 'bombilla', 1.6, -1, 0, { v: 4.5, w: 1.5, look: 'farol' }]],
    stages: [
      { goal: 'Mide la tensión de las cuatro pilas', hud: c => [1, 2, 3, 4].map(i => { const m = c.measured(`p${i}.+`, `p${i}.−`); return [`Pila ${i}`, m ? eng(Math.abs(m.val), 'V') : '—']; }),
        test: c => [1, 2, 3, 4].every(i => c.measured(`p${i}.+`, `p${i}.−`)),
        hints: ['Lleva la punta roja a un borne + y la negra al − de la misma pila. Espera un segundo a que lea.'],
        sol: [1, 2, 3, 4].flatMap(i => [['m', `p${i}.+`, `p${i}.−`], ['wait', 0.6]]),
        say: [['amparo', 'Y si pones las puntas al revés, sale lo mismo con un menos delante. No rompes nada: te está diciendo dónde está el +.']] },
      { goal: 'Enciende el farol de 4,5 V con las tres pilas buenas', test: c => lit(c, 'b', 0.85, 1.2) && Math.abs(c.part('p3').i) < 0.01,
        hints: ['¿Qué pila dio mucho menos de 1,5 V? Esa no.', 'Pon en fila la 1, la 2 y la 4.'],
        sol: [['w', 'p1.+', 'b.1', 'rojo'], ['w', 'p1.−', 'p2.+', 'azul'], ['w', 'p2.−', 'p4.+', 'azul'], ['w', 'p4.−', 'b.2', 'negro']],
        say: [['amparo', 'Acabas de hacer lo que hace un electricista el ochenta por ciento del día: no suponer. Medir.']] },
    ],
    learn: { t: 'El polímetro', f: 'V: una punta a cada lado', html: 'Para medir <b>tensión</b> pones una punta a cada lado de lo que quieres medir, sin cortar nada. La punta <b>negra</b> es la referencia; si sale negativo, el + está en la negra.', ojo: 'Un polímetro barato no está hecho para meterlo en un enchufe. Los de trabajar en 230 V llevan una categoría marcada (CAT III) y los usa quien sabe.' },
    real: 'Una pila de 1,5 V que marca menos de 1,2 V está para tirar… al contenedor de pilas.',
  },
  {
    id: '1.3', ch: 1, who: 'amparo', title: 'El freno', board: 'tapete', colors: DC, meter: 'v',
    parts: [['g', 'bateria', -3.2, 0.8, 0, { v: 12 }], ['r', 'resistencia', 1.6, -1.6, 0, { r: 120, choices: { r: [120, 60, 40, 24] } }]],
    stages: [
      { goal: 'Conecta la resistencia a la batería y ponle la pinza a un cable (pulsa el cable)', test: c => c.clamped('r') && near(c.part('r').i, 0.1),
        hints: ['Primero cierra el circuito con dos cables.', 'Después pulsa uno de los cables y elige «Pinza».'],
        sol: [['w', 'g.+', 'r.1', 'rojo'], ['w', 'r.2', 'g.−', 'negro'], ['clamp', 'g.+', 'r.1']],
        say: [['amparo', '100 miliamperios: 0,1 A. La pinza abraza el cable y mide sin cortar nada. Da igual cuál elijas: por los dos pasa lo mismo, porque lo que va, vuelve.']] },
      { goal: 'Cambia la resistencia a 60 Ω y mira la pinza', test: c => c.part('r').r === 60 && near(c.part('r').i, 0.2),
        predict: { q: 'Misma batería, la MITAD de resistencia. ¿Qué hará la corriente?', options: ['Bajará a la mitad', 'No cambiará', 'Se duplicará'], good: 2 },
        hints: ['Pulsa la resistencia y elige 60 Ω.'], sol: [['set', 'r', 'r', 60]],
        say: [['amparo', 'La mitad de freno, el doble de caudal. Empuje entre freno: 12 entre 60, 0,2 amperios. Eso es la ley de Ohm, y no hay más misterio.']] },
      { goal: 'Necesito exactamente 0,5 A. ¿Qué resistencia pones?', test: c => near(c.part('r').i, 0.5, 0.03),
        hints: ['Dale la vuelta: resistencia = tensión ÷ corriente.', '12 ÷ 0,5 = …'], sol: [['set', 'r', 'r', 24]],
        say: [['amparo', '¿Has probado una por una o has hecho la cuenta? No me lo digas. La próxima no tiene números pintados.']] },
      { goal: 'Averigua cuántos ohmios tiene la resistencia sin marcar', setup: c => { c.removePart('r'); c.addPart('x', 'resistencia', 1.6, -1.6, 0, { r: 40, hide: true }); },
        ask: { q: 'Conéctala, mide y calcula. ¿Cuántos ohmios tiene?', unit: 'Ω', value: 40, tol: 0.06 },
        hints: ['Conéctala a la batería y ponle la pinza. Ya sabes los voltios.', 'Resistencia = tensión ÷ corriente = 12 ÷ lo que marque la pinza en amperios (300 mA son 0,3 A).'],
        sol: [['w', 'g.+', 'x.1', 'rojo'], ['w', 'x.2', 'g.−', 'negro'], ['clamp', 'g.+', 'x.1'], ['wait', 0.3], ['a', '40']],
        say: [['amparo', 'Con dos que sepas, sacas la tercera. Siempre. Apúntatelo en la mano si hace falta.']] },
    ],
    learn: { t: 'La ley de Ohm', f: 'I = V ÷ R', html: '<b>Corriente = tensión ÷ resistencia.</b> De ahí salen las otras dos: V = I × R y R = V ÷ I.<br><br>12 V sobre 24 Ω: 12 ÷ 24 = <b>0,5 A</b>.<br>1 A son 1.000 mA.', ojo: 'La corriente la pide el aparato, no la «manda» el enchufe. El enchufe ofrece empuje; cuánto pasa depende de lo que conectes.' },
    real: 'Tu cuerpo también es una resistencia: con la piel mojada baja mucho. Por eso baño y electricidad se tratan aparte.',
  },
  {
    id: '1.4', ch: 1, who: 'amparo', title: 'El LED que no quería morir', board: 'tapete', colors: DC, meter: 'v',
    parts: [['g', 'bateria', -3.6, 0.8, 0, { v: 9 }], ['r', 'resistencia', -0.4, -1.8, 0, { r: 10000, choices: { r: [33, 100, 330, 1000, 10000] } }], ['d', 'led', 3, -1.8, 0, {}]],
    stages: [
      { goal: 'Haz lucir el LED con una corriente de entre 10 y 22 mA', hud: c => [['Corriente del LED', eng(c.part('d').i || 0, 'A')]], test: c => c.part('d').i > 0.01 && c.part('d').i < 0.0225, expect: 'blow',
        hints: ['En fila: batería, resistencia, LED y vuelta. El LED solo conduce de + a −.', 'Con 10.000 Ω pasa muy poco. Ve bajando la resistencia hasta que brille.'],
        sol: [['w', 'g.+', 'r.1', 'rojo'], ['w', 'r.2', 'd.+', 'rojo'], ['w', 'd.−', 'g.−', 'negro'], ['set', 'r', 'r', 330]],
        say: [['amparo', 'Precioso. Ahora, una curiosidad: ¿dónde se han metido los 9 voltios? Búscalos.']] },
      { goal: 'Mide la tensión en la resistencia y luego en el LED', hud: c => [['En la resistencia', (m => m ? eng(Math.abs(m.val), 'V') : '—')(c.measured('r.1', 'r.2'))], ['En el LED', (m => m ? eng(Math.abs(m.val), 'V') : '—')(c.measured('d.+', 'd.−'))]],
        test: c => c.measured('r.1', 'r.2') && c.measured('d.+', 'd.−'),
        hints: ['Una punta a cada lado de la resistencia. Después, una a cada lado del LED.'], sol: [['m', 'r.1', 'r.2'], ['wait', 0.6], ['m', 'd.+', 'd.−'], ['wait', 0.6]],
        say: [] },
      { goal: 'Suma las dos tensiones', hud: c => [['En la resistencia', (m => m ? eng(Math.abs(m.val), 'V') : '—')(c.measured('r.1', 'r.2'))], ['En el LED', (m => m ? eng(Math.abs(m.val), 'V') : '—')(c.measured('d.+', 'd.−'))]], ask: { q: 'Resistencia + LED: ¿cuántos voltios suman?', unit: 'V', value: 9, tol: 0.03 }, hints: ['Unos 7 V en la resistencia y unos 2 V en el LED.'], sol: [['a', '9']],
        say: [['amparo', 'Ni uno más ni uno menos que la batería. En un camino en fila, el empuje se reparte entre todo lo que hay por el camino. Ni sobra ni falta: se reparte.']] },
    ],
    learn: { t: 'Reparto de tensión', f: '9 V = 7 V + 2 V', html: 'En <b>serie</b> hay un solo camino: la corriente es la misma en todas partes y la tensión <b>se reparte</b>. El LED se queda unos 2 V y la resistencia, el resto. Resistencia necesaria: (9 − 2) ÷ 0,02 = <b>350 Ω</b>; la más cercana es 330 Ω.', ojo: 'Las bombillas LED de casa llevan dentro su propio circuito que hace este trabajo.' },
    real: 'Si una tira LED se calienta mucho o parpadea, el problema suele estar en su fuente, no en los LED.',
  },
  {
    id: '1.5', ch: 1, who: 'amparo', title: 'La guirnalda de la plaza', board: 'tapete', colors: DC, meter: 'ohm',
    parts: [['g', 'bateria', -4.6, 1.4, 0, { v: 12 }], ['s', 'interruptor', -4, -1.2, 0, { on: false }], ['b1', 'bombilla', -1.2, -1.2, 0, { v: 12, w: 6, name: 'Bombilla 1' }], ['b2', 'bombilla', 1.6, -1.2, 0, { v: 12, w: 6, name: 'Bombilla 2' }], ['b3', 'bombilla', 4.4, -1.2, 0, { v: 12, w: 6, name: 'Bombilla 3' }]],
    wires: [['g.+', 's.1', 'rojo'], ['s.2', 'b1.1', 'rojo', G], ['b1.2', 'b2.1', 'amarillo', G], ['b2.2', 'b3.1', 'amarillo', G], ['b3.2', 'g.−', 'negro', G]],
    start: c => { c.part('b2').st.blown = true; c.part('b2').secret = true; },
    stages: [
      { goal: 'Mide los ohmios de cada bombilla y encuentra la fundida', ask: { q: '¿Cuál está fundida?', options: ['La 1', 'La 2', 'La 3'], good: 1 },
        hud: c => [1, 2, 3].map(i => { const m = c.measured(`b${i}.1`, `b${i}.2`, 'ohm'); return [`Bombilla ${i}`, m ? (m.val > 1e6 ? 'OL' : eng(m.val, 'Ω')) : '—']; }),
        hints: ['Pon una punta en cada borne de la bombilla 1. Luego, de la 2 y de la 3.', 'La fundida tiene el filamento roto: marca OL.'],
        sol: [1, 2, 3].flatMap(i => [['m', `b${i}.1`, `b${i}.2`, 'ohm'], ['wait', 0.6]]).concat([['a', 1]]), say: [['amparo', 'OL: camino roto. Cámbiala pulsándola y enciende.']] },
      { goal: 'Cambia la bombilla fundida y cierra el interruptor', test: c => [1, 2, 3].every(i => c.part('b' + i).lum > 0.05), hints: ['Pulsa la bombilla 2 para cambiarla y luego el interruptor.'], sol: [['c', 'b2'], ['c', 's']],
        say: [['amparo', 'Lucen, pero qué tristes: los 12 voltios se reparten entre tres. 4 para cada una.']] },
      { goal: 'Recablea: que cada bombilla luzca a tope y, si falla una, sigan las demás', board: 1,
        predict: { q: '¿Cómo hay que conectarlas?', options: ['Cada bombilla directamente a los dos lados de la batería', 'En fila, pero con cables más gruesos', 'En fila, con otra batería igual en medio'], good: 0 },
        test: c => c.part('s').on && [1, 2, 3].every(i => lit(c, 'b' + i, 0.85)) && [1, 2, 3].every(i => c.what(g => { g.part('b' + i).st.blown = true; }, g => [1, 2, 3].every(j => j === i || lit(g, 'b' + j, 0.85)))),
        hints: ['Quita los cables amarillos. Cada bombilla necesita su propio camino de ida y su propio camino de vuelta.', 'Todas las patas izquierdas al interruptor; todas las derechas al − de la batería.'],
        sol: [['x', 'b1.2', 'b2.1'], ['x', 'b2.2', 'b3.1'], ['w', 'b1.1', 'b2.1', 'rojo'], ['w', 'b2.1', 'b3.1', 'rojo'], ['w', 'b1.2', 'b2.2', 'negro'], ['w', 'b2.2', 'b3.2', 'negro']],
        say: [['amparo', 'En paralelo. Cada una tiene los 12 voltios enteros y va a su aire. Los enchufes de tu casa están así: por eso apagar la tele no apaga la nevera.'], ['amparo', 'Pero fíjate en el cable de la batería: ahora pasa el triple. Todo lo que conectas en paralelo suma corriente. Eso explica la mitad de los apagones del mundo.']] },
    ],
    learn: { t: 'Serie y paralelo', f: 'serie: reparte V · paralelo: suma I', html: '<b>Serie:</b> un solo camino. La tensión se reparte y, si se rompe uno, se apagan todos.<br><b>Paralelo:</b> un camino para cada uno. Todos reciben la tensión entera, son independientes y sus <b>corrientes se suman</b>.', ojo: 'En casa todo va en paralelo. Cada aparato que enciendes añade amperios al mismo cable.' },
    real: 'Una regleta con otra regleta detrás es sumar corriente en un solo cable fino. No lo hagas.',
  },

  // ══════════ 2 · Walter ══════════
  {
    id: '2.1', ch: 2, who: 'walter', title: 'Fase, neutro y tierra', board: 'panel', colors: HV, hv: true, meter: 'v', mode: 'ac',
    parts: [['red', 'red', -4.2, -1.8, 0, { sw: true, on: false }], ['s', 'interruptor', -0.2, -0.6, 0, { on: false }], ['l', 'lampara', 3.8, -1.6, 0, { w: 60, name: 'Lámpara del salón' }]],
    stages: [
      { goal: 'Con el general cortado, monta la lámpara con su interruptor. Cables con su color. Luego da corriente y enciéndela',
        test: c => colorsOk(c) && c.part('red').on !== false && lit(c, 'l') && c.what({ s: { on: false } }, g => g.part('l').lum < 0.02 && Math.abs(g.v('l.L')) < 5),
        tip: c => { if (c.part('red').on === false || !c.part('l').lum) { if (c.what({ red: { on: true }, s: { on: true } }, g => g.part('l').lum > 0.8) && c.what({ red: { on: true }, s: { on: false } }, g => g.part('l').lum < 0.02 && Math.abs(g.v('l.L')) > 50)) return 'Se apagaría, pero mira: con el interruptor abierto la lámpara sigue teniendo fase. Quien cambie la bombilla se lleva un calambre. El interruptor va en el marrón.'; } if (c.wires.length > 2 && !colorsOk(c)) return 'Revisa los colores: marrón la fase (también después del interruptor), azul el neutro.'; },
        hints: ['Fase (L) al interruptor, del interruptor a la L de la lámpara. Todo en marrón.', 'Neutro (N) directo a la N de la lámpara, en azul. Después, general e interruptor.'],
        sol: [['w', 'red.L', 's.1', 'marron'], ['w', 's.2', 'l.L', 'marron'], ['w', 'red.N', 'l.N', 'azul'], ['c', 'red'], ['wait', 0.2], ['c', 's']],
        say: [['walter', 'Yo puse los interruptores en el azul. Total, se apaga igual…'], ['amparo', 'Se apaga igual, Walter, y la bombilla se queda con 230 voltios esperándote.']] },
      { goal: 'La lámpara es de metal. Corta, únela a tierra y vuelve a dar corriente',
        test: c => c.same('l.T', 'red.T') && colorsOk(c) && lit(c, 'l'),
        hints: ['Baja el general, tiende un cable verde-amarillo de T a T y súbelo otra vez.'], sol: [['c', 'red'], ['wait', 0.2], ['w', 'red.T', 'l.T', 'tierra'], ['c', 'red']],
        say: [['walter', '¿Y ese cable para qué? No hace nada, no pasa corriente.'], ['amparo', 'Exacto. Su trabajo es no hacer nada hasta el día que se suelte un cable dentro. Ese día te salva la vida. En casa de Farah lo verás.']] },
    ],
    learn: { t: 'Los tres cables', f: 'marrón L · azul N · verde-amarillo T', html: '<b>Fase (L)</b>, marrón, negro o gris: tiene 230 V respecto a tierra. <b>Neutro (N)</b>, azul: el camino de vuelta. <b>Tierra (T)</b>, verde y amarillo: une las carcasas metálicas con el suelo. El <b>interruptor corta la fase</b>.', ojo: 'En casas viejas los colores no son de fiar. Nadie se fía del color: se mide.' },
    real: 'Para cambiar una bombilla: apaga, corta su circuito en el cuadro y deja que se enfríe. El interruptor solo no es garantía.',
  },
  {
    id: '2.2', ch: 2, who: 'walter', title: 'La escalera de Walter', board: 'panel', colors: HV, hv: true, meter: 'v', mode: 'ac',
    parts: [['red', 'red', -5, -2.2, 0, { sw: true, on: false }], ['c1', 'conmutador', -2.4, 0.4, 0, { name: 'Conmutador de abajo' }], ['c2', 'conmutador', 1.6, 0.4, 2, { name: 'Conmutador de arriba' }], ['l', 'lampara', 4.4, -2, 0, { w: 60, name: 'Luz de la escalera' }]],
    stages: [
      { goal: 'Que la luz cambie al pulsar CUALQUIERA de los dos, esté como esté el otro',
        test: c => { const f = (a, b) => c.what({ red: { on: true }, c1: { on: a }, c2: { on: b } }, g => ({ l: g.part('l').lum, v: Math.abs(g.v('l.L')) })); const [x, y, z, w] = [f(false, false), f(true, false), f(false, true), f(true, true)], on = q => q.l > 0.8, off = q => q.l < 0.02 && q.v < 60; return c.part('red').on !== false && ((on(x) && on(w) && off(y) && off(z)) || (off(x) && off(w) && on(y) && on(z))); },
        hints: ['La fase entra por la C de uno. La C del otro sale hacia la lámpara.', 'Entre los dos conmutadores van dos cables: 1 con 1 y 2 con 2. El neutro, directo a la lámpara.'],
        sol: [['w', 'red.L', 'c1.C', 'marron'], ['w', 'c1.1', 'c2.1', 'marron'], ['w', 'c1.2', 'c2.2', 'marron'], ['w', 'c2.C', 'l.L', 'marron'], ['w', 'red.N', 'l.N', 'azul'], ['c', 'red']],
        say: [['walter', 'Subo, bajo, subo… ¡Funciona! Perdonad, llevo seis años subiendo esa escalera con el móvil en la boca.'], ['amparo', 'Dos caminos posibles: si los dos eligen el mismo, luce; si eligen distinto, no. Con eso mismo, repetido unos miles de millones de veces, hacen un ordenador.']] },
    ],
    learn: { t: 'Conmutada', f: 'mismo camino: luce · distinto: no', html: 'Un <b>conmutador</b> tiene un común (C) y dos salidas. Con dos conmutadores unidos por dos cables, cada uno puede cambiar el estado de la luz. Si coinciden en el mismo cable, hay circuito cerrado.', ojo: 'Para tres o más puntos se añaden cruzamientos en medio.' },
    real: 'Por fuera, un conmutador es igual que un interruptor. Se distinguen por detrás: tres bornes en vez de dos.',
  },
  {
    id: '2.3', ch: 2, who: 'walter', title: 'Demasiado en el mismo cable', board: 'panel', colors: HV, hv: true, mode: 'ac',
    parts: [['red', 'red', -5, -2.4, 0, { sw: true }], ['q1', 'pia', -2, -2, 0, { a: 16, name: 'C2 Salón' }], ['q2', 'pia', 1.4, -2, 0, { a: 16, name: 'C5 Cocina' }],
      ['e', 'aparato', -4.4, 2.8, 0, { w: 2500, name: 'Estufa', look: 'estufa' }], ['h', 'aparato', -1.5, 2.8, 0, { w: 2200, name: 'Hervidor', look: 'hervidor' }], ['pc', 'aparato', 1.4, 2.8, 0, { w: 500, name: 'Ordenador', look: 'pc' }], ['tv', 'aparato', 4.3, 2.8, 0, { w: 150, name: 'Tele', look: 'tele' }]],
    wires: [['red.L', 'q1.L', 'marron'], ['red.N', 'q1.N', 'azul'], ['q1.L', 'q2.L', 'marron'], ['q1.N', 'q2.N', 'azul'], ...['e', 'h', 'pc', 'tv'].flatMap(a => [['q1.L2', a + '.L', 'marron', G], ['q1.N2', a + '.N', 'azul', G]])],
    stages: [
      { goal: 'Enciende todos los aparatos y mira qué pasa', test: c => tripped(c, 'q1'), hud: c => [['Salón', `${fmt(c.part('q1').i, 1)} de 16 A`], ['Cocina', `${fmt(c.part('q2').i, 1)} de 16 A`]],
        predict: { q: 'Suman 5.350 W a 230 V. ¿Aguantará el PIA de 16 A?', options: ['Sí, de sobra', 'Saltará al instante', 'Aguantará un poco y saltará'], good: 2 },
        hints: ['Pulsa cada aparato para encenderlo y espera unos segundos.'], sol: [['c', 'e'], ['c', 'h'], ['c', 'pc'], ['c', 'tv'], ['wait', 7]],
        say: [['amparo', '5.350 entre 230: 23 amperios donde caben 16. No salta al momento, porque dentro hay una lámina que se va calentando y doblando. Es sobrecarga: demasiadas cosas buenas a la vez.']] },
      { goal: 'Reparte: que funcionen los cuatro a la vez sin que salte nada', hold: 3.5, hud: c => [['Salón', `${fmt(c.part('q1').i, 1)} de 16 A`], ['Cocina', `${fmt(c.part('q2').i, 1)} de 16 A`]],
        test: c => ['e', 'h', 'pc', 'tv'].every(a => c.part(a).run) && c.part('q1').i < 16.5 && c.part('q2').i < 16.5,
        hints: ['Para tocar cables, corta el general. Pasa el hervidor al PIA de la cocina.', 'Corta los dos cables del hervidor y tiéndelos desde L2 y N2 de la cocina. Sube todo.'],
        sol: [['c', 'red'], ['wait', 0.2], ['x', 'q1.L2', 'h.L'], ['x', 'q1.N2', 'h.N'], ['w', 'q2.L2', 'h.L', 'marron'], ['w', 'q2.N2', 'h.N', 'azul'], ['c', 'q1'], ['c', 'red'], ['wait', 4]],
        say: [['walter', 'O sea, que no saltaba porque fuera malo.'], ['amparo', 'Saltaba porque es bueno. El malo eres tú, Walter, con cariño.']] },
    ],
    learn: { t: 'Sobrecarga y magnetotérmico', f: 'I = P ÷ 230', html: 'El <b>magnetotérmico</b> (PIA) corta cuando pasa demasiada corriente durante demasiado tiempo. En una vivienda hay varios: luces 10 A, enchufes 16 A, cocina 25 A, lavadora y termo 20 A, baño y cocina 16 A.<br><br>16 A × 230 V = <b>3.680 W</b> como mucho en un circuito de enchufes.', ojo: 'En el juego salta en segundos. En la realidad, con poca sobrecarga puede tardar muchos minutos.' },
    real: 'Lo que más pide es lo que calienta: horno, estufa, hervidor, secador. Dos a la vez en el mismo circuito, mala idea.',
  },
  {
    id: '2.4', ch: 2, who: 'walter', title: '«Le puse uno más grande»', board: 'panel', colors: HV, hv: true, mode: 'ac',
    parts: [['red', 'red', -4.8, -2.2, 0, { sw: true }], ['q', 'pia', -2, -1.6, 0, { a: 25, name: 'PIA del horno', choices: { a: [10, 16, 20, 25, 32] } }], ['k', 'cable', 1.6, -0.6, 0, { mm: 1.5, name: 'Cable de la pared', choices: { mm: [1.5, 2.5, 4, 6] } }], ['h', 'aparato', 4.4, 2.2, 0, { w: 5000, name: 'Horno', look: 'horno' }]],
    wires: [['red.L', 'q.L', 'marron'], ['red.N', 'q.N', 'azul'], ['q.L2', 'k.L', 'marron'], ['q.N2', 'k.N', 'azul'], ['k.L2', 'h.L', 'marron'], ['k.N2', 'h.N', 'azul']],
    stages: [
      { goal: 'Enciende el horno en la maqueta y vigila la temperatura del cable', test: c => had(c, 'burn'), expect: 'burn', hud: c => [['Corriente', eng(c.part('k').i, 'A')], ['El cable aguanta', IZ[c.part('k').mm] + ' A'], ['Temperatura', fmt(c.part('k').st.temp ?? 25, 0) + ' °C']],
        predict: { q: 'Pasan 21,7 A. El PIA es de 25 A. El cable, de 1,5 mm², aguanta 15 A. ¿Qué pasará?', options: ['Salta el PIA', 'El cable se quema y el PIA ni se entera', 'Nada, va sobrado'], good: 1 },
        hints: ['Pulsa el horno y espera.'], sol: [['c', 'h'], ['wait', 8]],
        say: [['amparo', 'Así empiezan los incendios. El PIA no protege el horno: protege el cable. Si le pones un PIA más grande que el cable, has despedido al guardia.'], ['walter', 'Voy a… voy a apagar el horno un momento. En casa. Ahora vuelvo.']] },
      { goal: 'Elige sección de cable y PIA para que el horno funcione y el PIA siempre proteja el cable', hold: 4,
        hud: c => [['Corriente', eng(c.part('k').i, 'A')], ['PIA', c.part('q').a + ' A'], ['El cable aguanta', IZ[c.part('k').mm] + ' A'], ['Temperatura', fmt(c.part('k').st.temp ?? 25, 0) + ' °C']],
        test: c => c.part('h').run && c.part('q').a <= IZ[c.part('k').mm] && c.part('k').st.temp < 80 && c.part('q').i / c.part('q').a <= 1.13,
        tip: c => c.part('h').run && c.part('q').a > IZ[c.part('k').mm] ? `Funciona hoy, pero el PIA deja pasar ${c.part('q').a} A y el cable solo aguanta ${IZ[c.part('k').mm]} A. El guardia tiene que ser más estricto que el cable.` : null,
        hints: ['Orden: lo que pide el horno ≤ PIA ≤ lo que aguanta el cable.', 'El horno pide 21,7 A. Un PIA de 25 A y un cable de 4 o 6 mm² cumplen. Corta el general para cambiarlos.'],
        sol: [['c', 'red'], ['wait', 0.2], ['c', 'k'], ['set', 'k', 'mm', 6], ['set', 'q', 'a', 25], ['c', 'red'], ['wait', 6]],
        say: [['amparo', 'Aparato, PIA, cable: de menor a mayor. Es la regla más importante de una instalación. En España, el horno lleva 25 amperios y cable de 6.']] },
    ],
    learn: { t: 'El PIA protege el cable', f: 'I aparato ≤ PIA ≤ I cable', html: 'Cable más grueso, menos resistencia, menos calor. Lo que aguanta un cable de cobre dentro de un tubo, más o menos:<br>1,5 mm² → 15 A · 2,5 mm² → 21 A · 4 mm² → 27 A · 6 mm² → 36 A.', ojo: 'Son valores orientativos: dependen de cómo vaya montado. Los fija la norma, no el gusto.' },
    real: 'Si un PIA salta a menudo, nunca lo cambies por uno mayor. O sobra carga o hay avería: llama a un electricista.',
  },
  {
    id: '2.5', ch: 2, who: 'walter', title: 'Chispazo', board: 'panel', colors: HV, hv: true, mode: 'ac', meter: 'ohm',
    parts: [['red', 'red', -5, -2.4, 0, {}], ['q', 'pia', -2.4, -2, 0, { a: 10, on: false, name: 'C1 Luces' }], ['l1', 'lampara', -3.4, 1.2, 2, { w: 60, name: 'Luz del salón' }], ['l2', 'lampara', 0, 1.2, 2, { w: 60, name: 'Luz de la cocina' }], ['l3', 'lampara', 3.4, 1.2, 2, { w: 60, name: 'Luz del pasillo', short: true }]],
    wires: [['red.L', 'q.L', 'marron'], ['red.N', 'q.N', 'azul'], ...['l1', 'l2', 'l3'].flatMap(a => [['q.L2', a + '.L', 'marron', G], ['q.N2', a + '.N', 'azul', G]])],
    stages: [
      { goal: 'Sube el PIA de las luces', test: c => tripped(c, 'q'), hints: ['Pulsa el PIA «C1 Luces».'], sol: [['c', 'q'], ['wait', 0.3]],
        say: [['amparo', 'Al instante y con ganas. Eso es un cortocircuito: fase y neutro se tocan en algún punto y la corriente encuentra un atajo casi sin freno. Cientos de amperios.'], ['amparo', 'Con el PIA bajado, usa los ohmios. Una lámpara sana marca cientos. Un atajo, casi cero. Pero ojo: conectadas en paralelo, el atajo de una se ve en todas. Hay que separarlas.']] },
      { goal: 'Encuentra la lámpara en corto, desconéctala y deja las otras dos encendidas', hold: 1,
        test: c => lit(c, 'l1') && lit(c, 'l2') && c.part('q').st.on,
        hints: ['Con el PIA bajado, desconecta un cable de una lámpara y vuelve a medir las otras. ¿Sigue el cero?', 'Es la del pasillo. Corta su cable marrón y sube el PIA.'],
        sol: [['m', 'l1.L', 'l1.N', 'ohm'], ['wait', 0.6], ['x', 'q.L2', 'l3.L'], ['wait', 0.6], ['c', 'q'], ['wait', 1.2]],
        say: [['walter', 'La del pasillo… La colgué con un clavo. Igual el clavo…'], ['amparo', 'Igual el clavo, sí. Tocaba los dos cables. Menos mal que tu PIA cortó al instante.']] },
    ],
    learn: { t: 'Cortocircuito', f: 'R ≈ 0 → I enorme', html: 'Si fase y neutro se tocan, casi no hay resistencia y la corriente se dispara. El PIA tiene un <b>electroimán</b> que corta en centésimas de segundo.<br><br><b>Sobrecarga:</b> salta al rato. <b>Cortocircuito:</b> salta al instante.', ojo: 'No insistas subiendo un PIA que salta al momento: cada intento es un chispazo en la avería.' },
    real: 'Truco útil y seguro: desenchufa todo, sube el PIA y enchufa de uno en uno. El que lo haga saltar es el culpable.',
  },

  // ══════════ 3 · Julia ══════════
  {
    id: '3.1', ch: 3, who: 'julia', title: 'Vatios de pan', board: 'panel', colors: HV, hv: true, mode: 'ac',
    parts: [['red', 'red', -5, -2.2, 0, {}], ['m', 'contador', -1.8, -1.8, 0, { kw: 3.45, name: 'Contador' }], ['h', 'aparato', -3.8, 2.6, 0, { w: 3000, hide: true, name: 'Horno de pan', look: 'horno' }], ['a', 'aparato', 0, 2.6, 0, { w: 900, name: 'Amasadora', look: 'amasadora' }], ['c', 'aparato', 3.8, 2.6, 0, { w: 1400, name: 'Cafetera', look: 'cafetera' }]],
    wires: [['red.L', 'm.L', 'marron'], ['red.N', 'm.N', 'azul'], ...['h', 'a', 'c'].flatMap(x => [['m.L2', x + '.L', 'marron'], ['m.N2', x + '.N', 'azul']])],
    stages: [
      { goal: 'Enciende el horno, mide su corriente con la pinza y calcula su potencia', ask: { q: 'Potencia = tensión × corriente. ¿Cuántos vatios pide el horno?', unit: 'W', value: 3000, tol: 0.05 },
        hints: ['Pulsa el horno y luego uno de sus cables para ponerle la pinza.', '230 × los amperios de la pinza. Unos 13 A.'], sol: [['c', 'h'], ['clamp', 'm.L2', 'h.L'], ['wait', 0.3], ['a', c => String(Math.round(230 * c.part('h').i))]],
        say: [['amparo', '3.000 vatios, 3 kilovatios. Vatios son la velocidad a la que gasta energía. Empuje por caudal.']] },
      { goal: 'Enciende también la amasadora y la cafetera', test: c => c.part('m').st.count > 0, hud: c => [['Ahora', eng(c.part('m').w1, 'W')], ['Contratado', '3,45 kW']],
        predict: { q: 'Julia tiene contratados 3,45 kW. Horno + amasadora + cafetera son 5,3 kW. ¿Quién cortará?', options: ['El contador, por pasarse de lo contratado', 'Nadie: la factura subirá y ya', 'Se fundirá la cafetera'], good: 0 },
        hints: ['Pulsa los dos aparatos y espera un momento.'], sol: [['c', 'a'], ['c', 'c'], ['wait', 4]],
        say: [['julia', '¡Eso me pasa los domingos! Creía que era el pueblo entero.'], ['amparo', 'No: es tu contador, que lleva un tope dentro. Corta solo tu casa. Apagas algo, lo rearmas y listo.']] },
      { goal: 'Deja dos aparatos funcionando a la vez sin que corte', hold: 2.5, hud: c => [['Ahora', eng(c.part('m').w1, 'W')], ['Contratado', '3,45 kW']], test: c => ['h', 'a', 'c'].filter(x => c.part(x).run).length === 2,
        hints: ['Suma los vatios por parejas. ¿Cuál no pasa de 3.450?', 'Amasadora y cafetera: 2.300 W. Apaga el horno y rearma el contador pulsándolo.'], sol: [['c', 'h'], ['c', 'm'], ['wait', 3]], say: [['julia', 'Primero amaso con café y luego horneo. Tiene hasta sentido.']] },
    ],
    learn: { t: 'Potencia (vatios, W)', f: 'P = V × I', html: 'La <b>potencia</b> es lo rápido que un aparato gasta energía. 230 V × 13 A = <b>3.000 W = 3 kW</b>.<br><br>La <b>potencia contratada</b> es cuánto puedes tener encendido a la vez. Con 3,45 kW: 3.450 ÷ 230 = 15 A.', ojo: 'Contratar más potencia no gasta más energía, pero la cuota fija sube.' },
    real: 'Si se te va la luz solo a ti al encender varias cosas, mira el contador antes de pensar en averías.',
  },
  {
    id: '3.2', ch: 3, who: 'julia', title: 'La factura', kind: 'plan',
    plan: {
      cap: 4.6, base: 0.3, target: 2.6,
      price: h => h < 8 ? 0.08 : (h >= 10 && h < 14) || (h >= 18 && h < 22) ? 0.2 : 0.13,
      tasks: [
        { id: 'am', name: 'Amasadora', kw: 1, h: 2, at: 10, color: '#e59a2f', rule: 'antes del horno' },
        { id: 'ho', name: 'Horno', kw: 3, h: 3, at: 12, color: '#e2574c', rule: 'acabado a las 8' },
        { id: 'te', name: 'Termo', kw: 1.5, h: 2, at: 18, color: '#3aa6a0', rule: 'cuando quieras' },
        { id: 'lv', name: 'Lavavajillas', kw: 2, h: 1, at: 20, color: '#3f7fd8', rule: 'cuando quieras' },
        { id: 'la', name: 'Lavadora', kw: 2, h: 2, at: 19, color: '#8d6bd1', rule: 'cuando quieras' },
      ],
      rules: s => { const e = []; if (s.am + 2 > s.ho) e.push('La masa va antes que el horno'); if (s.ho + 3 > 8) e.push('El pan tiene que estar a las 8:00'); return e; },
      sol: { am: 0, la: 0, te: 2, lv: 2, ho: 5 },
    },
    learn: { t: 'Energía (kWh)', f: 'E = P × t', html: 'La <b>energía</b> es potencia × tiempo. Un horno de 3 kW durante 3 horas: 3 × 3 = <b>9 kWh</b>.<br>9 kWh × 0,20 € = 1,80 €. A 0,08 €, 0,72 €.', ojo: 'Los precios son de ejemplo. En España, la tarifa regulada tiene horas punta, llano y valle; los fines de semana y festivos nacionales son valle todo el día.' },
    real: 'Para ahorrar, mira primero lo que calienta o enfría y lo que está encendido siempre. Los cargadores enchufados son calderilla.',
  },

  // ══════════ 4 · Farah ══════════
  {
    id: '4.1', ch: 4, who: 'farah', title: 'La lavadora que da calambre', board: 'panel', colors: HV, hv: true, mode: 'ac',
    parts: [['red', 'red', -5, -2.2, 0, { sw: true }], ['q', 'pia', 0.6, -2, 0, { a: 20, on: false, name: 'C4 Lavadora' }], ['l', 'aparato', 1, 2, 0, { w: 2000, fault: 40, name: 'Lavadora', look: 'lavadora', lock: true }], ['p', 'paco', 4.6, 1.4, 0, {}]],
    wires: [['red.L', 'q.L', 'marron', G], ['red.N', 'q.N', 'azul', G], ['q.L2', 'l.L', 'marron'], ['q.N2', 'l.N', 'azul'], ['l.T', 'p.mano', 'gris', { touch: true }]],
    stages: [
      { goal: 'Sube el PIA y mira cuánta corriente atraviesa a Paco', test: c => c.part('p').i > 0.1, hold: 1, hud: c => [['Por Paco pasan', eng(c.part('p').i, 'A')], ['Peligro desde', '30 mA']],
        predict: { q: 'Paco toca la chapa. ¿Saltará el PIA de 20 A para protegerlo?', options: ['Sí, para eso está', 'No: por Paco pasa poca corriente para el PIA, pero demasiada para Paco'], good: 1 },
        hints: ['Pulsa el PIA «C4 Lavadora».'], sol: [['c', 'q'], ['wait', 1.2]],
        say: [['farah', '220 miliamperios. Con eso el corazón se para. Lo he visto.'], ['amparo', 'Y el PIA, tan tranquilo: para él 0,2 amperios no son nada. Protege cables, no personas.']] },
      { goal: 'Corta y une la chapa de la lavadora (T) a la tierra. Vuelve a probar', hud: c => [['Por Paco pasan', eng(c.part('p').i, 'A')], ['Peligro desde', '30 mA']], hold: 1,
        test: c => c.same('l.T', 'red.T') && c.part('q').st.on && c.part('red').on !== false && c.part('l').u > 200,
        hints: ['General abajo, cable verde-amarillo de la T de la red a la T de la lavadora, y arriba.'], sol: [['c', 'red'], ['wait', 0.2], ['w', 'red.T', 'l.T', 'tierra'], ['c', 'red'], ['wait', 1.2]],
        say: [['amparo', 'De 220 a unos 60. La mayor parte se va ahora por el cable de tierra, que es un camino mucho más fácil. Mejor… pero sigue siendo mucho.'], ['amparo', 'Falta alguien que se dé cuenta de que la corriente se está escapando. Te presento al diferencial.']] },
      { goal: 'Monta el diferencial entre la red y el PIA, y da corriente', setup: c => c.addPart('id', 'diferencial', -2.2, -2, 0, { ma: 30, name: 'Diferencial' }),
        test: c => c.part('id').st.trip === 'fuga' && c.same('l.T', 'red.T') && c.same('id.L2', 'q.L') && c.same('id.N2', 'q.N'),  hold: 0.1,
        predict: { q: 'El diferencial compara lo que va por la fase con lo que vuelve por el neutro. ¿Qué hará?', options: ['Nada: todo lo que va, vuelve', 'Saltará: una parte se escapa por la tierra y no vuelve'], good: 1 },
        hints: ['Con el general cortado, quita los dos cables que van de la red al PIA.', 'Red → arriba del diferencial. Abajo del diferencial → arriba del PIA. Fase con L, neutro con N.'],
        sol: [['c', 'red'], ['wait', 0.2], ['x', 'red.L', 'q.L'], ['x', 'red.N', 'q.N'], ['w', 'red.L', 'id.L', 'marron'], ['w', 'red.N', 'id.N', 'azul'], ['w', 'id.L2', 'q.L', 'marron'], ['w', 'id.N2', 'q.N', 'azul'], ['c', 'red'], ['wait', 0.3]],
        say: [['amparo', 'En centésimas de segundo, y sin que nadie toque nada: como hay tierra, salta en cuanto aparece la avería. Antes de Farah, antes de Paco.'], ['amparo', 'Los dos juntos: la tierra da el camino y el diferencial lo vigila.']] },
      { goal: 'He reparado el cable pelado. Rearma el diferencial y comprueba que la lavadora funciona', setup: c => { const l = c.part('l'); l.fault = 0; l.lock = false; l.on = true; }, test: c => c.part('l').run && c.part('id').st.on, hold: 1,
        hints: ['Sube el diferencial. Si la lavadora no gira, púlsala.'], sol: [['c', 'id'], ['wait', 1.4]], say: [['farah', 'Paco, te debo una. ¿Le gustan las galletas?']] },
    ],
    learn: { t: 'Tierra', f: 'chapa → tierra → fuera de ti', html: 'La <b>toma de tierra</b> une las partes metálicas con el suelo mediante un cable de muy poca resistencia. Si una fase toca la chapa, la corriente se va por ahí y el diferencial salta <b>antes</b> de que alguien la toque.', ojo: 'La tierra sola no basta, y el diferencial sin tierra solo salta cuando la corriente ya pasa por ti. Hacen falta los dos.' },
    real: 'Un cosquilleo al tocar un electrodoméstico es un aviso serio. Desenchúfalo sin tocar la chapa (o corta en el cuadro) y que lo revisen.',
  },
  {
    id: '4.2', ch: 4, who: 'farah', title: 'El portero que cuenta', board: 'panel', colors: HV, hv: true, mode: 'ac',
    parts: [['red', 'red', -5.2, -2.4, 0, {}], ['id', 'diferencial', -3, -2, 0, { ma: 30, on: false, name: 'Diferencial de Farah' }], ['q1', 'pia', -0.4, -2, 0, { a: 16, name: 'Nevera' }], ['q2', 'pia', 2, -2, 0, { a: 16, name: 'Caldera' }], ['q3', 'pia', 4.4, -2, 0, { a: 16, name: 'Congelador' }],
      ['a1', 'aparato', -1.6, 2.6, 0, { w: 200, on: true, fault: 70000, name: 'Nevera', look: 'nevera', lock: true }], ['a2', 'aparato', 1.6, 2.6, 0, { w: 150, on: true, fault: 60000, name: 'Caldera', look: 'caldera', lock: true }], ['a3', 'aparato', 4.8, 2.6, 0, { w: 180, on: true, fault: 2300, name: 'Congelador del garaje', look: 'nevera', lock: true }]],
    wires: [['red.L', 'id.L', 'marron'], ['red.N', 'id.N', 'azul'], ['id.L2', 'q1.L', 'marron'], ['id.N2', 'q1.N', 'azul'], ['q1.L', 'q2.L', 'marron'], ['q1.N', 'q2.N', 'azul'], ['q2.L', 'q3.L', 'marron'], ['q2.N', 'q3.N', 'azul'], ...[1, 2, 3].flatMap(i => [[`q${i}.L2`, `a${i}.L`, 'marron'], [`q${i}.N2`, `a${i}.N`, 'azul']]), ['a1.T', 'a2.T', 'tierra'], ['a2.T', 'a3.T', 'tierra'], ['red.T', 'a1.T', 'tierra']],
    stages: [
      { goal: 'Encuentra el aparato con fuga y deja los otros dos funcionando', hold: 1.5, hud: c => [['Va', eng(c.part('id').i, 'A')], ['Vuelve', eng(c.part('id').back, 'A')], ['Falta', eng(c.part('id').leak, 'A')]],
        test: c => c.part('a1').run && c.part('a2').run && !c.part('q3').st.on,
        hints: ['Baja los tres PIA, sube el diferencial y ve subiendo de uno en uno.', 'Si al subir uno salta el diferencial, ese es el culpable. Déjalo bajado.'],
        sol: [['c', 'q3'], ['c', 'id'], ['wait', 2]],
        say: [['farah', 'El congelador del garaje. Le cae agua del canalón encima.'], ['amparo', 'Los otros también pierden 3 o 4 miliamperios. Es normal y no llega. El congelador, 100. A la calle, literalmente.'], ['amparo', 'Una última cosa, y quiero que no se te olvide nunca.']] },
      { goal: 'Paco, sobre un taburete aislante, toca fase y neutro a la vez. Sube el PIA de la nevera', setup: c => { c.part('q1').st.on = false; c.addPart('p', 'paco', -4.8, 1.8, 0, { stool: true }); c.wire('a1.L', 'p.otra', 'gris', { fixed: true, touch: true }); c.wire('a1.N', 'p.mano', 'gris', { fixed: true, touch: true }); },
        predict: { q: '¿Salvará el diferencial a Paco?', options: ['Sí: 230 mA son mucho más que 30', 'No: lo que entra por una mano sale por la otra y las cuentas cuadran'], good: 1 },
        test: c => c.part('p').i > 0.1 && c.part('id').st.on, hold: 1.2, hud: c => [['Por Paco pasan', eng(c.part('p').i, 'A')], ['El diferencial echa en falta', eng(c.part('id').leak, 'A')]],
        hints: ['Pulsa el PIA «Nevera».'], sol: [['c', 'q1'], ['wait', 1.5]],
        say: [['amparo', 'Para el diferencial, Paco es una bombilla más: entra y sale lo mismo. Ningún aparato te protege de esto. Solo cortar antes de tocar.'], ['farah', 'Me lo llevo para las charlas de seguridad de la escuela.']] },
    ],
    learn: { t: 'Diferencial', f: 'va − vuelve > 30 mA → corta', html: 'Compara la corriente que <b>sale por la fase</b> con la que <b>vuelve por el neutro</b>. Si falta más de 30 mA (0,030 A), alguien o algo la está desviando a tierra, y corta en centésimas de segundo.', ojo: 'No te protege si tocas fase y neutro a la vez y estás aislado del suelo. Tampoco protege los cables: para eso están los PIA.' },
    real: 'El diferencial tiene un botón T. Púlsalo de vez en cuando (muchos fabricantes piden una vez al mes): debe saltar. Si no salta, no te protege; cámbialo.',
  },
  {
    id: '4.3', ch: 4, who: 'farah', title: 'Cortar, comprobar, tocar', board: 'panel', colors: HV, hv: true, mode: 'ac', meter: 'v',
    parts: [['red', 'red', -4.8, -2, 0, {}], ['q', 'pia', -1.4, -1.8, 0, { a: 10, name: 'Farolas' }], ['k', 'candado', 0.4, -2, 0, { of: 'q' }], ['l', 'lampara', 3, 1.4, 2, { w: 40, name: 'Farola 4' }]],
    wires: [['red.L', 'q.L', 'marron'], ['red.N', 'q.N', 'azul'], ['q.L2', 'l.L', 'marron'], ['q.N2', 'l.N', 'azul'], ['red.T', 'l.T', 'tierra']],
    start: c => { c.part('l').st.blown = true; },
    stages: [
      { goal: 'Primer paso: deja la lámpara sin corriente', test: c => !c.part('q').st.on, predict: { q: '¿Qué es lo primero para cambiar la lámpara?', options: ['Apagar el interruptor de la pared', 'Bajar su magnetotérmico en el cuadro', 'Ponerse guantes de fregar'], good: 1 }, hints: ['Pulsa el PIA «Farolas».'], sol: [['c', 'q']], say: [['amparo', 'Cortado. ¿Y si ahora baja alguien, ve el PIA caído y lo sube por hacer un favor?']] },
      { goal: 'Evita que alguien lo suba mientras trabajas', test: c => c.part('q').st.lock, hints: ['Pulsa el candado.'], sol: [['c', 'k']], say: [['amparo', 'Candado y cartel. En casa, al menos, avisa a todos y pega una nota. Ahora habría que comprobar que no hay tensión. Pero… ¿y si el que está muerto es el polímetro?']] },
      { goal: 'Comprueba que el polímetro funciona midiendo donde SÍ hay corriente: L y N de la red', test: c => c.meas.some(m => m.stage === c.stage && Math.abs(m.val) > 200), hints: ['Punta roja a la L de la red, negra a la N.'], sol: [['m', 'red.L', 'red.N'], ['wait', 0.6]], say: [['amparo', '230. El polímetro está vivo. Ahora sí me lo creo cuando diga cero.']] },
      { goal: 'Comprueba que en la lámpara no hay tensión', test: c => c.meas.some(m => m.stage === c.stage && Math.abs(m.val) < 5 && [m.a, m.b].every(t => c.same(t, 'l.L') || c.same(t, 'l.N') || c.same(t, 'l.T')) && [m.a, m.b].some(t => c.same(t, 'l.L'))), hints: ['Una punta en la L de la lámpara y otra en la N o en la T.'], sol: [['m', 'l.L', 'l.N'], ['wait', 0.6]], say: [['amparo', 'Cero. Ahora, y solo ahora, se toca.']] },
      { goal: 'Cambia la bombilla de la farola, quita el candado y devuelve la luz', test: c => lit(c, 'l'), hints: ['Pulsa la lámpara, luego el candado y por último el PIA.'], sol: [['c', 'l'], ['c', 'k'], ['c', 'q']], say: [['farah', 'Cortar, bloquear, comprobar, tocar. Es la misma lista que la mía, con menos sangre.'], ['amparo', 'De eso se trata.']] },
    ],
    learn: { t: 'Trabajar sin tensión', f: 'cortar · bloquear · comprobar · tocar', html: '<b>1.</b> Corta en el cuadro. <b>2.</b> Impide que alguien lo suba y señalízalo. <b>3.</b> Comprueba el aparato de medida en algo con tensión. <b>4.</b> Comprueba que donde vas a tocar no la hay. En trabajos profesionales se añade poner a tierra y delimitar la zona.', ojo: 'Saltarse el paso 3 es fiarse de un polímetro que quizá tenga la pila gastada.' },
    real: 'En casa puedes cambiar bombillas y poco más. Enchufes, cuadros y cableado son trabajo de un electricista autorizado.',
  },

  // ══════════ 5 · Hertha ══════════
  {
    id: '5.1', ch: 5, who: 'hertha', title: 'La manivela', board: 'tapete', colors: DC, mode: 'wave', wave: { dt: 0.0005, speed: 0.04 }, tone: true,
    parts: [['g', 'dinamo', -3.4, -1, 0, { k: 0.34, f: 0 }], ['b', 'bombilla', 0.6, -1.8, 0, { v: 12, w: 10 }], ['o', 'osciloscopio', 3.8, 0.4, 0, { len: 160, rng: 24, ms: 80 }]],
    wires: [['o.señal', 'b.2', 'amarillo'], ['o.masa', 'b.1', 'negro']],
    stages: [
      { goal: 'Conecta el alternador a la bombilla y dale a la manivela', test: c => c.part('b').lum > 0.08, hud: c => [['Vueltas por segundo', String(c.part('g').f)]],
        hints: ['Dos cables, de A y B a la bombilla. Luego pulsa el alternador y sube la velocidad.'], sol: [['w', 'g.A', 'b.2', 'rojo'], ['w', 'g.B', 'b.1', 'negro'], ['set', 'g', 'f', 30], ['wait', 5]],
        say: [['hertha', '¿Veis los electrones? No avanzan: van y vienen, van y vienen. Bailan en el sitio.'], ['amparo', 'Corriente alterna. El imán se acerca y empuja, se aleja y tira. Y la bombilla luce igual, porque le da lo mismo por qué lado le hagan cosquillas.']] },
      { goal: 'Gira justo a la velocidad de la red eléctrica: 50 vueltas por segundo', test: c => Math.abs(c.part('g').f - 50) < 0.6, hold: 1.2, hud: c => [['Frecuencia', c.part('g').f + ' Hz']], hints: ['Pulsa el alternador y ajusta el mando a 50.'], sol: [['set', 'g', 'f', 50], ['wait', 1.4]],
        say: [['hertha', '¡Ahí está! 50 hercios. Casi un sol muy grave. Toda Europa canta esta nota, a la vez y a compás.']] },
      { goal: 'Mira la onda en el osciloscopio', ask: { q: 'Si la onda se repite 50 veces por segundo, ¿cuántos milisegundos dura cada vuelta?', unit: 'ms', value: 20, tol: 0.02 }, hints: ['Un segundo son 1.000 milisegundos.', '1.000 ÷ 50 = …'], sol: [['a', '20']],
        say: [['hertha', '20 milisegundos. Y como se apaga y se enciende dos veces por vuelta, el zumbido que oís en los transformadores es de 100.']] },
    ],
    learn: { t: 'Continua y alterna', f: '50 Hz = 50 vueltas por segundo', html: 'La pila empuja siempre en el mismo sentido: <b>continua (⎓)</b>. El enchufe cambia de sentido sin parar: <b>alterna (~)</b>. En Europa da <b>50 vueltas por segundo</b> (50 Hz) y cada una dura 20 ms.', ojo: 'Los electrones apenas se mueven del sitio. Lo que viaja rapidísimo es el empujón.' },
    real: 'Casi toda la electricidad del mundo se hace así: algo (agua, viento, vapor) haciendo girar un imán. Los paneles solares son la gran excepción.',
  },
  {
    id: '5.2', ch: 5, who: 'hertha', title: '325 no es 230', board: 'panel', colors: DC, mode: 'wave', wave: { dt: 0.0005, speed: 0.04 },
    parts: [['a', 'alterna', -4, -1.6, 0, { vp: 325, f: 50, name: 'Enchufe' }], ['b1', 'bombilla', -4, 1.8, 0, { v: 230, w: 60, name: 'Bombilla en alterna', lag: 12 }], ['d', 'regulable', 1.2, 1.8, 0, { v: 60 }], ['b2', 'bombilla', 1.2, -1.4, 0, { v: 230, w: 60, name: 'Bombilla en continua', lag: 12 }], ['o', 'osciloscopio', 4.6, -0.6, 0, { len: 160, rng: 400, ms: 80 }]],
    wires: [['a.A', 'b1.2', 'rojo'], ['a.B', 'b1.1', 'negro'], ['d.+', 'b2.2', 'rojo'], ['d.−', 'b2.1', 'negro'], ['o.señal', 'a.A', 'amarillo'], ['o.masa', 'a.B', 'negro']],
    stages: [
      { goal: 'Ajusta la fuente de continua hasta que las dos bombillas brillen igual', test: c => Math.abs(c.part('d').v - 230) <= 8, hold: 1.5, hud: c => [['Brillo en alterna', '100 %'], ['Brillo en continua', fmt(Math.pow(c.part('d').v / 230, 2) * 100, 0) + ' %'], ['Continua', c.part('d').v + ' V']],
        predict: { q: '¿Con cuántos voltios de continua brillarán igual?', options: ['Con 325 V, los del pico', 'Con unos 230 V', 'Con 0 V: la alterna sube y baja, la media es cero'], good: 1 },
        hints: ['Pulsa la fuente regulable y sube la tensión poco a poco.', 'Prueba alrededor de 230 V.'], sol: [['set', 'd', 'v', 230], ['wait', 2]],
        say: [['hertha', '¡230! O sea, que calienta como una continua de 230, aunque a ratos llegue a 325 y a ratos pase por cero.'], ['amparo', 'Valor eficaz se llama. Es el número útil. Pero el pico existe, y hay un aparato que se lo queda: la fuente de un ordenador. Ya llegaremos.']] },
      { goal: 'Compara el pico con el valor eficaz', ask: { q: '¿Cuántas veces cabe 230 en 325? (con dos decimales)', unit: 'veces', value: 1.413, tol: 0.012 }, hints: ['325 ÷ 230'], sol: [['a', '1,41']], say: [['hertha', '1,41. ¡La raíz de dos! El intervalo entre un do y un fa sostenido. El diablo en música, le llamaban.']] },
    ],
    learn: { t: 'Valor eficaz', f: 'pico = eficaz × 1,41', html: 'Cuando decimos «230 V» hablamos del <b>valor eficaz</b>: la continua que calentaría lo mismo. La onda llega en realidad a <b>325 V</b> de pico, en un sentido y en el otro.', ojo: 'Vale para ondas con forma de seno, como la de la red.' },
    real: 'Por eso los cables y aparatos de 230 V se aíslan para bastante más de 230 V.',
  },
  {
    id: '5.3', ch: 5, who: 'hertha', title: 'La línea larga', board: 'panel', colors: ['rojo', 'azul'], mode: 'ac',
    parts: [['g', 'central', -5, -2, 0, { v: 230 }], ['l', 'linea', 0, -0.6, 0, { r: 8 }], ['p', 'pueblo', 5, 2, 0, { r: 10 }]],
    wires: [['g.A', 'l.A', 'rojo', G], ['g.B', 'l.B', 'azul', G], ['l.C', 'p.A', 'rojo', G], ['l.D', 'p.B', 'azul', G]],
    stages: [
      { goal: 'Pon la pinza en la línea y calcula cuánta potencia se pierde en el cable', ask: { q: 'La línea tiene 8 Ω. Pérdida = corriente × corriente × 8. ¿Cuántos vatios?', unit: 'W', value: c => c.part('l').loss, tol: 0.05 }, hud: c => [['Llega al pueblo', eng(c.part('p').u, 'V')]],
        hints: ['Pulsa un cable de la línea para ponerle la pinza.', 'Unos 12,7 A: 12,7 × 12,7 × 8.'], sol: [['clamp', 'g.A', 'l.A'], ['wait', 0.2], ['a', c => String(Math.round(c.part('l').loss))]],
        say: [['amparo', '1.300 vatios calentando pájaros. Y como va con la corriente dos veces, la mitad de corriente pierde cuatro veces menos.'], ['amparo', 'Potencia es voltios por amperios. Si subes mucho los voltios, puedes mandar lo mismo con poquísimos amperios. Para eso están los transformadores.']] },
      { goal: 'Sube la tensión antes de la línea y bájala al llegar: menos de 60 W perdidos', setup: c => { c.addPart('u', 'trafo', -3, 2, 0, { k: 20 }); c.addPart('d', 'trafo', 1.6, 2, 0, { k: 1 / 20 }); },
        test: c => c.part('p').u > 210 && c.part('p').u < 245 && c.part('l').loss < 60, hud: c => [['Tensión en la línea', eng(Math.abs(c.v('l.A') - c.v('l.B')), 'V')], ['Se pierde', eng(c.part('l').loss, 'W')], ['Llega al pueblo', eng(c.part('p').u, 'V')]],
        hints: ['Quita los cuatro cables. La central entra por A y B del elevador (× 20); C y D van a la línea.', 'Al final de la línea, a A y B del reductor (÷ 20); C y D van al pueblo.'],
        sol: [['x', 'g.A', 'l.A'], ['x', 'g.B', 'l.B'], ['x', 'l.C', 'p.A'], ['x', 'l.D', 'p.B'], ['w', 'g.A', 'u.A', 'rojo'], ['w', 'g.B', 'u.B', 'azul'], ['w', 'u.C', 'l.A', 'rojo'], ['w', 'u.D', 'l.B', 'azul'], ['w', 'l.C', 'd.A', 'rojo'], ['w', 'l.D', 'd.B', 'azul'], ['w', 'd.C', 'p.A', 'rojo'], ['w', 'd.D', 'p.B', 'azul']],
        say: [['hertha', '¡Mira qué blanco! Mi abuela habría llorado.'], ['amparo', 'Por eso las torres del campo llevan cientos de miles de voltios, y por eso ganó la alterna: un transformador solo funciona si la corriente cambia. El de esta caseta es el último de la cadena.']] },
    ],
    learn: { t: 'Transformador y transporte', f: 'pérdida = I × I × R', html: 'El calor que se pierde en un cable depende de la <b>corriente al cuadrado</b>. Con 20 veces más tensión hacen falta 20 veces menos amperios y se pierde <b>400 veces menos</b>. El <b>transformador</b> sube o baja la tensión con dos bobinas y un núcleo de hierro.', ojo: 'Un transformador no regala energía: si sube los voltios, baja los amperios en la misma proporción.' },
    real: 'La caseta con el rayo amarillo de tu barrio es el último escalón: baja de miles de voltios a 230. No se abre, no se toca, no se trepa.',
  },

  // ══════════ 6 · Omar ══════════
  {
    id: '6.1', ch: 6, who: 'omar', title: 'Etapa 1: enderezar', board: 'placa', colors: DC, mode: 'wave', wave: WAVE50,
    parts: [['g', 'alterna', -4.8, -1.4, 0, { vp: 17, f: 50, name: 'Alterna de prácticas' }], ['d1', 'diodo', -1.4, -2.4, 0, { name: 'D1' }], ['d2', 'diodo', -1.4, -1, 0, { name: 'D2' }], ['d3', 'diodo', -1.4, 0.6, 2, { name: 'D3' }], ['d4', 'diodo', -1.4, 2, 2, { name: 'D4' }], ['r', 'bobinado', 2.4, 2, 0, { r: 20, name: 'Carga', look: 'carga' }], ['o', 'osciloscopio', 3.4, -1.6, 0, { len: 300, rng: 20, ms: 60 }]],
    wires: [['o.señal', 'r.1', 'amarillo'], ['o.masa', 'r.2', 'negro']],
    stages: [
      { goal: 'Alimenta la carga a través de un solo diodo y mira el osciloscopio', test: c => { const w = wf(c, 'o'); return w.min > -1 && w.max > 10 && w.mean > 2; }, hold: 0.8,
        hints: ['A de la alterna → diodo D1 (entra por A, sale por K) → borne 1 de la carga. Borne 2 → B.'], sol: [['w', 'g.A', 'd1.A', 'rojo'], ['w', 'd1.K', 'r.1', 'rojo'], ['w', 'r.2', 'g.B', 'negro'], ['wait', 3]],
        say: [['amparo', 'Un diodo es una válvula: deja pasar en el sentido de la flecha y en el otro cierra. Ya no hay parte negativa.'], ['omar', 'Pero tiramos media onda a la basura.'], ['amparo', 'Bien visto. Con cuatro diodos la aprovechas entera.']] },
      { goal: 'Monta el puente de cuatro diodos: que las dos mitades de la onda empujen en el mismo sentido', test: c => { const w = wf(c, 'o'); return w.min > -1.2 && w.mean > 8; }, hold: 0.8,
        hints: ['Dos diodos llevan corriente HACIA el borne 1 de la carga: uno desde A y otro desde B. Los otros dos la devuelven DESDE el borne 2: uno hacia A y otro hacia B.', 'D1: de A a 1. D2: de B a 1. D3: de 2 a A. D4: de 2 a B. Quita el cable directo de 2 a B.'],
        sol: [['x', 'r.2', 'g.B'], ['w', 'g.B', 'd2.A', 'azul'], ['w', 'd2.K', 'r.1', 'rojo'], ['w', 'r.2', 'd3.A', 'negro'], ['w', 'd3.K', 'g.A', 'rojo'], ['w', 'r.2', 'd4.A', 'negro'], ['w', 'd4.K', 'g.B', 'azul'], ['wait', 3]],
        say: [['omar', '¡Anda! Van y vienen por un lado y por el otro van siempre hacia delante. Es una puerta giratoria.'], ['amparo', 'Puente rectificador. Está en todos los cargadores de tu casa. Ahora es todo positivo, pero sigue siendo una montaña rusa. Etapa dos.']] },
    ],
    learn: { t: 'Rectificar', f: 'alterna → siempre hacia delante', html: 'Un <b>diodo</b> conduce en un solo sentido. Cuatro diodos en <b>puente</b> hacen que las dos mitades de la onda alterna salgan en el mismo sentido. Es la primera etapa de cualquier fuente.', ojo: 'Cada diodo se queda unos 0,7 V. Con dos en el camino, el pico pasa de 17 a unos 15,5 V.' },
    real: 'La fuente de tu PC rectifica directamente los 230 V. Dentro hay un punto a unos 325 V de continua: el pico que vio Hertha.',
  },
  {
    id: '6.2', ch: 6, who: 'omar', title: 'Etapa 2: el embalse', board: 'placa', colors: DC, mode: 'wave', wave: WAVE50, meter: 'v',
    parts: [['g', 'alterna', -4.8, -1, 0, { vp: 17, f: 50, sw: true, name: 'Alterna de prácticas' }], ['q', 'puente', -1.8, 0.8, 0, {}], ['c', 'condensador', 0.8, -1.4, 0, { uf: 100, choices: { uf: [100, 1000, 4700] } }], ['r', 'bobinado', 1.4, 2.4, 0, { r: 20, name: 'Carga', look: 'carga' }], ['o', 'osciloscopio', 4.2, -1.2, 0, { len: 300, rng: 20, ms: 60 }]],
    wires: [['g.A', 'q.~1', 'rojo'], ['g.B', 'q.~2', 'azul'], ['q.+', 'r.1', 'rojo', G], ['q.−', 'r.2', 'negro', G], ['o.señal', 'q.+', 'amarillo'], ['o.masa', 'q.−', 'negro']],
    stages: [
      { goal: 'Conecta el condensador a la salida del puente. Tiene + y −: respétalos', test: c => { const w = wf(c, 'o'); return c.same('c.+', 'q.+') && c.same('c.−', 'q.−') && w.pp < 14.6; }, hold: 1, hud: c => [['Sube y baja', eng(wf(c, 'o').pp, 'V')]],
        hints: ['El + del condensador, con el + del puente. El −, con el −.'], sol: [['w', 'c.+', 'q.+', 'rojo'], ['w', 'c.−', 'q.−', 'negro'], ['wait', 4]],
        say: [['omar', 'Algo hace. Los valles ya no llegan abajo.']] },
      { goal: 'Deja el sube y baja en menos de 1,5 V', test: c => wf(c, 'o').pp < 1.5, hold: 1, hud: c => [['Sube y baja', eng(wf(c, 'o').pp, 'V')]],
        predict: { q: '¿Qué condensador dejará la línea más plana?', options: ['El más pequeño: reacciona más rápido', 'El más grande: guarda más y se vacía más despacio'], good: 1 }, hints: ['Pulsa el condensador y elige otra capacidad.'], sol: [['set', 'c', 'uf', 4700], ['wait', 7]],
        say: [['amparo', 'Casi una recta. Lo que queda se llama rizado. Y ahora, lo importante de verdad. Le quito la carga, como en un PC apagado.']] },
      { goal: 'Apaga la alterna (púlsala) y mide la tensión del condensador', setup: c => { for (const w of c.wires.filter(w => w.a.startsWith('r.') || w.b.startsWith('r.'))) w.fixed = false; c.wires = c.wires.filter(w => !w.a.startsWith('r.') && !w.b.startsWith('r.')); c.net = null; },
        predict: { q: 'Desenchufado del todo, ¿cuánta tensión quedará en el condensador?', options: ['Cero, ya no hay enchufe', 'Casi la misma que antes'], good: 1 },
        test: c => c.part('g').on === false && c.meas.some(m => m.stage === c.stage && m.n >= c.hist.findLastIndex(h => h.type === 'switch') && m.val && Math.abs(m.val) > 8 && c.measured('c.+', 'c.−')), hints: ['Pulsa la caja de la alterna. Luego, una punta en cada borne del condensador.'], sol: [['c', 'g'], ['wait', 0.2], ['m', 'c.+', 'c.−'], ['wait', 0.8]],
        say: [['omar', 'Está desenchufado… y sigue teniendo 15 voltios.'], ['amparo', 'Aquí son 15. En la fuente de tu PC son 325, en un condensador como una lata, y puede guardarlos un buen rato. Por eso una fuente no se abre. Nunca. Ni desenchufada.']] },
    ],
    learn: { t: 'Condensador', f: 'más µF, menos rizado', html: 'Un <b>condensador</b> guarda carga y la devuelve. A la salida del puente rellena los valles de la onda. Lo que queda de sube y baja es el <b>rizado</b>. Cuanta más <b>capacidad</b> (microfaradios, µF), más plano.', ojo: 'Los electrolíticos tienen polaridad: del revés se calientan y revientan.' },
    real: 'No abras una fuente de alimentación, un microondas ni una tele de tubo, aunque estén desenchufados. Si falla, se cambia entera.',
  },
  {
    id: '6.3', ch: 6, who: 'omar', title: 'Etapa 3: cien mil veces por segundo', board: 'placa', colors: DC, mode: 'wave', wave: { dt: 0.00005, speed: 0.018 },
    parts: [['g', 'bateria', -5, 0.6, 0, { v: 24, name: 'Continua de la etapa 2' }], ['q', 'pwm', -2.6, -1.8, 0, { duty: 20, f: 1000, watch: 'r' }], ['l', 'bobina', 0.4, -1.8, 0, { h: 0.01 }], ['d', 'diodo', -1, 0.2, 3, {}], ['c', 'condensador', 1.6, 0.6, 0, { uf: 470 }], ['r', 'bobinado', 0, 2.8, 0, { r: 6, lag: 60, name: 'Tarjeta gráfica', look: 'gpu' }], ['o', 'osciloscopio', 4.4, -1, 0, { len: 160, rng: 26, ms: 8 }]],
    wires: [['g.+', 'q.1', 'rojo'], ['q.2', 'r.1', 'amarillo', G], ['r.2', 'g.−', 'negro'], ['o.señal', 'r.1', 'amarillo'], ['o.masa', 'r.2', 'negro']],
    stages: [
      { goal: 'Ajusta el tiempo encendido para que la MEDIA en la carga sea de 12 V', test: c => Math.abs(c.part('r').st.avg - 12) < 0.6 && wf(c, 'o', 80).pp > 10, hold: 1.2, hud: c => [['Entrada', '24 V'], ['Encendido', fmt(c.part('q').duty, 0) + ' %'], ['Media en la carga', fmt(c.part('r').st.avg, 1) + ' V']],
        predict: { q: 'Entran 24 V. ¿Qué parte del tiempo hay que estar encendido para tener 12 de media?', options: ['El 12 %', 'El 50 %', 'El 100 %'], good: 1 }, hints: ['Pulsa el interruptor electrónico y mueve el mando.', 'La mitad de 24 es 12: la mitad del tiempo.'], sol: [['set', 'q', 'duty', 51], ['wait', 5]],
        say: [['omar', 'La media es 12, pero la gráfica recibe 24, 0, 24, 0… Se me fríe.'], ['amparo', 'Falta suavizar. Una bobina, que odia los cambios de corriente. Un condensador, que odia los de tensión. Y un diodo para que la corriente de la bobina tenga por dónde seguir cuando el interruptor abre.']] },
      { goal: 'Coloca la bobina, el diodo y el condensador para que salgan 12 V lisos', hold: 1.2, hud: c => [['Media', fmt(c.part('r').st.avg, 1) + ' V'], ['Sube y baja', eng(wf(c, 'o', 80).pp, 'V')]],
        test: c => Math.abs(c.part('r').st.avg - 12) < 0.65 && wf(c, 'o', 80).pp < 1.2 && c.part('d').st.on !== undefined && (c.same('d.K', 'q.2') && c.same('d.A', 'g.−')),
        hints: ['Quita el cable del interruptor a la gráfica. En su lugar, la bobina.', 'Condensador en paralelo con la gráfica, + con el 1. Diodo: su K a la salida del interruptor y su A al − de la batería.'],
        sol: [['x', 'q.2', 'r.1'], ['w', 'q.2', 'l.1', 'amarillo'], ['w', 'l.2', 'r.1', 'amarillo'], ['w', 'c.+', 'l.2', 'rojo'], ['w', 'c.−', 'r.2', 'negro'], ['w', 'd.K', 'q.2', 'rojo'], ['w', 'd.A', 'g.−', 'negro'], ['wait', 8]],
        say: [['omar', 'Doce. Planos. Preciosos.'], ['amparo', 'Pues entras en una partida y la gráfica pide el doble de golpe. Y a la vez alguien enchufa una estufa y baja la entrada. A ver qué tal.']] },
      { goal: 'La salida se ha caído. Activa el regulador (pulsa el interruptor electrónico) y que se arregle sola', setup: c => { c.part('r').r = 3; c.part('g').v = 19; c.part('q').canAuto = true; }, hold: 1.5, hud: c => [['Entrada', '19 V'], ['Encendido', fmt(c.part('q').duty, 0) + ' %'], ['Salida', fmt(c.part('r').st.avg, 1) + ' V']],
        test: c => c.part('q').auto && Math.abs(c.part('r').st.avg - 12) < 0.45, hints: ['Pulsa el interruptor electrónico y activa «Regulador».'], sol: [['c', 'q'], ['wait', 9]],
        say: [['omar', 'Se mira la salida y se corrige a sí mismo. Mil veces por segundo.'], ['amparo', 'Eso es una fuente conmutada. La de verdad mete además un transformador pequeñito en medio, que baja de 325 a 12 y separa tu PC de la red. Como va tan rápido, le basta uno del tamaño de una nuez.']] },
    ],
    learn: { t: 'Fuente conmutada', f: 'media = entrada × % encendido', html: 'Abrir y cerrar muy rápido y <b>suavizar</b> con bobina y condensador. Encendido el 50 % del tiempo, 24 V dan <b>12 V</b> de media. Un <b>regulador</b> mide la salida y ajusta ese porcentaje para que no se mueva.<br><br>Toda la cadena: filtrar → rectificar (325 V) → conmutar → transformador pequeño → suavizar → 12 V.', ojo: 'Conmutar pierde poco: por eso una fuente buena aprovecha el 90 % y el cargador del móvil casi no se calienta.' },
    real: 'Un cargador que silba, huele o quema al tocarlo, a reciclar. Y los de imitación suelen ahorrar justo en el aislamiento.',
  },
  {
    id: '6.4', ch: 6, who: 'omar', title: 'El conector de 24 pines', board: 'placa', colors: ['verde', 'negro', 'amarillo'], meter: 'v',
    parts: [['f', 'atx', -1.4, -1.6, 0, { bad: true, name: 'Fuente de Omar' }], ['s', 'interruptor', -3.6, 2.4, 0, { on: false, name: 'Botón de encendido' }], ['r', 'bobinado', 3, 2.4, 0, { r: 1.5, name: 'El PC jugando', look: 'gpu' }]],
    wires: [['f.12V', 'r.1', 'amarillo'], ['f.GND', 'r.2', 'negro']],
    stages: [
      { goal: 'Con el PC apagado, encuentra la línea que ya tiene tensión (la negra, en GND)', test: c => c.meas.some(m => Math.abs(m.val) > 4.5 && [m.a, m.b].some(t => c.same(t, 'f.5VSB')) && [m.a, m.b].some(t => c.same(t, 'f.GND'))), hints: ['Punta negra en GND. Con la roja, ve probando las demás.', '«SB» viene de stand-by, en espera.'], sol: [['m', 'f.5VSB', 'f.GND'], ['wait', 0.6]],
        say: [['amparo', '5VSB: la luz del pasillo. Siempre encendida para que el botón, el teclado o la red puedan despertar al PC. Por eso «apagado» no es «desenchufado».']] },
      { goal: 'El botón arranca la fuente uniendo PS_ON con masa. Cabléalo y púlsalo', test: c => c.part('f').st.run && c.what({ s: { on: false } }, g => !g.part('f').st.run, 2), hold: 0.8,
        hints: ['PS_ON a un lado del botón y el otro lado a GND.'], sol: [['w', 'f.PS_ON', 's.1', 'verde'], ['w', 's.2', 'f.GND', 'negro'], ['c', 's'], ['wait', 1]],
        say: [['omar', '¡Arranca! O sea, que el botón de mi PC no lleva 230 voltios. Solo le dice a la fuente «despierta».'], ['amparo', 'Como el interruptor de la linterna del primer día. Al final todo es cerrar un corro.']] },
      { goal: 'Mide las tres líneas principales con el PC jugando: 12 V, 5 V y 3,3 V', hud: c => ['12V', '5V', '3V3'].map(t => { const m = c.meas.find(m => m.stage === c.stage && ((c.same(m.a, 'f.' + t) && c.same(m.b, 'f.GND')) || (c.same(m.b, 'f.' + t) && c.same(m.a, 'f.GND')))); return [t.replace('3V3', '3,3V'), m ? eng(Math.abs(m.val), 'V') : '—']; }),
        test: c => ['12V', '5V', '3V3'].every(t => c.meas.some(m => m.stage === c.stage && ((c.same(m.a, 'f.' + t) && c.same(m.b, 'f.GND')) || (c.same(m.b, 'f.' + t) && c.same(m.a, 'f.GND'))))), hints: ['Punta negra en GND. Roja en 12V, luego en 5V, luego en 3V3.'], sol: ['12V', '5V', '3V3'].flatMap(t => [['m', 'f.' + t, 'f.GND'], ['wait', 0.6]]), say: [['amparo', 'La norma permite un 5 % arriba o abajo. Saca la cuenta.']] },
      { goal: 'Decide qué línea está mal', ask: { q: 'Con un margen del ±5 %, ¿cuál está fuera?', options: ['La de 12 V: debería estar entre 11,4 y 12,6', 'La de 5 V: debería estar entre 4,75 y 5,25', 'La de 3,3 V: debería estar entre 3,14 y 3,47'], good: 0 }, hints: ['Compara cada lectura con su margen.'], sol: [['a', 0]],
        say: [['omar', 'La de 12 se hunde cuando juego. Y es la que alimenta la gráfica y el procesador.'], ['amparo', 'Por eso se apagaba. Fuente cansada. Ese es TU apagón, no el nuestro.']] },
    ],
    learn: { t: 'Las líneas de una fuente ATX', f: '12 V · 5 V · 3,3 V (±5 %)', html: '<b>12 V</b> (amarillo): procesador y gráfica, casi todo. <b>5 V</b> (rojo) y <b>3,3 V</b> (naranja): discos, USB, chips. <b>5VSB</b> (morado): siempre viva. <b>PS_ON</b> (verde): unida a masa, arranca. <b>PWR_OK</b> (gris): «ya puedes». <b>GND</b> (negro): masa, la vuelta de todas.', ojo: 'Algunas fuentes nuevas usan todos los cables negros. Se cuentan los pines, no los colores.' },
    real: 'Antes de meter las manos en un PC: apágalo, desenchúfalo y mantén pulsado el botón unos segundos para vaciar lo que quede en la placa.',
  },
  {
    id: '6.5', ch: 6, who: 'omar', title: 'Fuente nueva, vida nueva', board: 'placa', colors: ['negro', 'amarillo', 'rojo'],
    parts: [['f', 'fuentepc', -3.4, -1.6, 0, { wmax: 450, choices: { wmax: [450, 550, 750, 1200] } }], ['p1', 'piezapc', -0.2, 2.2, 0, { kind: 'atx', w: 60, name: 'Placa base', look: 'placabase' }], ['p2', 'piezapc', 2.6, 2.2, 0, { kind: 'eps', w: 125, name: 'Procesador', look: 'cpu' }], ['p3', 'piezapc', 2.4, -1.4, 0, { kind: 'pcie', w: 285, name: 'Tarjeta gráfica', look: 'gpu' }], ['p4', 'piezapc', 5.2, 0.4, 0, { kind: 'sata', w: 10, name: 'SSD', look: 'ssd' }]],
    stages: [
      { goal: 'Conecta cada cable donde va', test: c => c.wires.length === 4, hud: c => [['Conectados', `${c.wires.length} de 4`]], hints: ['ATX24 a la placa base, EPS8 al procesador, PCIe a la gráfica y SATA al SSD.'],
        sol: [['w', 'f.ATX24', 'p1.in', 'negro'], ['w', 'f.EPS8', 'p2.in', 'amarillo'], ['w', 'f.PCIe', 'p3.in', 'amarillo'], ['w', 'f.SATA', 'p4.in', 'negro']],
        say: [['amparo', 'EPS y PCIe se parecen y los dos llevan 12 voltios, pero con el + y el − cambiados. Por eso las formas son distintas. Si no entra, no es ahí.']] },
      { goal: 'Suma lo que pide cada pieza, añade un 30 % o más de margen y elige la fuente justa', test: c => c.part('f').wmax === 750, tip: c => c.part('f').wmax === 1200 ? 'Funcionaría, pero pagas el doble por vatios que no vas a usar nunca.' : c.part('f').wmax === 550 ? 'Llega, pero sin margen: la gráfica da picos muy por encima de su media.' : null,
        hud: () => [['Placa base', '60 W'], ['Procesador', '125 W'], ['Gráfica', '285 W'], ['SSD', '10 W']], hints: ['60 + 125 + 285 + 10 = 480 W.', '480 × 1,3 = 624 W. La primera que lo supera. Pulsa la fuente para cambiarla.'], sol: [['set', 'f', 'wmax', 750]],
        say: [['omar', 'Vale. Y ahora, ¿cuánto le pido al pueblo con esto a tope?']] },
      { goal: 'Calcula lo que el PC pide al enchufe', ask: { q: 'Da 480 W y aprovecha el 90 %. Del enchufe salen 480 ÷ 0,9 = 533 W. ¿Cuántos amperios son a 230 V?', unit: 'A', value: 2.32, tol: 0.05 }, hints: ['Corriente = potencia ÷ tensión.', '533 ÷ 230'], sol: [['a', '2,32']],
        say: [['omar', '¿Dos amperios y pico? ¡Menos que un tostador! Quiero disculpas en el grupo de vecinos. Por escrito.'], ['amparo', 'Las tendrás. Venga, abre ese vídeo.']] },
    ],
    learn: { t: 'Elegir una fuente', f: 'suma × 1,3', html: 'Suma lo que pide cada pieza y añade <b>margen</b> (un 30 % o más, por los picos). El sello <b>80 PLUS</b> dice cuánto aprovecha: una Gold ronda el 90 %. Lo demás es calor.<br><br>Una fuente de 750 W <b>no gasta 750 W</b>: da lo que le piden.', ojo: 'Nunca uses los cables de una fuente modular con otra: el conector entra, pero los pines pueden ir cambiados.' },
    real: 'La fuente es la pieza en la que menos conviene ahorrar: si falla mal, se lleva por delante a las demás.',
  },

  // ══════════ 7 · La noche del 31 ══════════
  {
    id: '7.1', ch: 7, who: 'omar', title: 'Montar guardia', board: 'tapete', colors: DC,
    parts: [['g', 'bateria', -3.6, 0.6, 0, { v: 12, ah: 4, choices: { ah: [4, 7, 12, 24] } }], ['b', 'bombilla', 0.4, -1.4, 0, { v: 12, w: 14, look: 'farol', name: 'Farol' }], ['k', 'bobinado', 3.8, -1.4, 0, { r: 14.4, name: 'Cámara de Omar', look: 'camara' }]],
    stages: [
      { goal: 'Calcula la energía que hace falta', ask: { q: '24 W durante 5 horas, ¿cuántos vatios hora son?', unit: 'Wh', value: 120, tol: 0.01 }, hints: ['Energía = potencia × tiempo.'], sol: [['a', '120']], say: [['amparo', 'Y las baterías se venden por amperios hora. Voltios por amperios hora, vatios hora.']] },
      { goal: 'Conecta el farol y la cámara a la batería, y elige la más pequeña que aguante la noche', test: c => c.part('g').ah === 12 && lit(c, 'b', 0.85) && c.part('k').run, hold: 0.8,
        tip: c => c.part('g').ah === 24 ? 'Sobra. Pesa siete kilos y la llevas tú.' : c.part('b').lum > 0.8 && c.part('k').run ? `Con ${c.part('g').ah} Ah tienes ${c.part('g').ah * 12} Wh. Se nos apaga antes de tiempo.` : null, hud: c => [['Hacen falta', '120 Wh'], ['Batería', `12 V × ${c.part('g').ah} Ah`]],
        hints: ['En paralelo: los dos necesitan 12 V enteros.', '120 ÷ 12 = 10 Ah. La primera que lo supera es la de 12 Ah.'],
        sol: [['w', 'g.+', 'b.1', 'rojo'], ['w', 'b.2', 'g.−', 'negro'], ['w', 'b.1', 'k.1', 'rojo'], ['w', 'k.2', 'g.−', 'negro'], ['set', 'g', 'ah', 12], ['wait', 1]],
        say: [['omar', 'Esto es lo que hace un SAI con el PC, ¿no? Batería, y a aguantar mientras guardas la partida.'], ['amparo', 'Batería más un inversor, que rehace la alterna. Y para recargarla mañana, tengo una placa solar de 60 vatios.']] },
      { goal: 'Calcula la recarga con la placa', ask: { q: 'La placa da 60 W a pleno sol. ¿Cuántas horas de sol para devolver 120 Wh?', unit: 'h', value: 2, tol: 0.02 }, hints: ['120 ÷ 60'], sol: [['a', '2']], say: [['amparo', 'Mañana, dos horas de sol y como nueva.']] },
    ],
    learn: { t: 'Baterías, SAI y placas', f: 'Wh = V × Ah', html: '<b>12 V × 12 Ah = 144 Wh.</b> A 24 W: 144 ÷ 24 = <b>6 horas</b>.<br>Un <b>SAI</b> es una batería con un inversor que mantiene el aparato encendido durante un corte. Una <b>placa solar</b> de 60 W da 60 Wh por cada hora a pleno sol.', ojo: 'En la práctica no se vacía una batería del todo: deja margen.' },
    real: 'Un SAI pequeño para el router te mantiene con internet durante un apagón, si la red de fuera sigue viva.',
  },
  {
    id: '7.2', ch: 7, who: 'amparo', title: 'La caza', board: 'panel', colors: HV, hv: true, mode: 'ac', meter: 'ohm', wide: true,
    parts: [['red', 'red', -5.8, -2.6, 0, { name: 'Acometida' }], ['id', 'diferencial', -3.8, -2.2, 0, { ma: 300, on: false, name: 'Diferencial de la plaza' }], ['q1', 'pia', -1.4, -2.2, 0, { a: 40, name: 'Casas' }], ['q2', 'pia', 1, -2.2, 0, { a: 16, name: 'Farolas' }], ['q3', 'pia', 3.4, -2.2, 0, { a: 16, name: 'Riego' }],
      ['h', 'aparato', -5, 2.8, 0, { w: 3000, on: true, lock: true, name: 'Los edificios', look: 'casas' }], ['f', 'lampara', -2.4, 2.8, 2, { w: 100, name: 'Farolas' }],
      ['c1', 'caja', 0, 1.6, 0, { name: 'Caja 1, seto' }], ['c2', 'caja', 2.2, 1.6, 0, { name: 'Caja 2, fuente' }], ['c3', 'caja', 4.4, 1.6, 0, { name: 'Caja 3, cartel', leak: 400 }], ['b', 'aparato', 6.2, -1.2, 2, { w: 400, on: true, lock: true, name: 'Bomba de riego', look: 'bomba' }]],
    wires: [['red.L', 'id.L', 'marron'], ['red.N', 'id.N', 'azul'], ['id.L2', 'q1.L', 'marron'], ['id.N2', 'q1.N', 'azul'], ['q1.L', 'q2.L', 'marron'], ['q1.N', 'q2.N', 'azul'], ['q2.L', 'q3.L', 'marron'], ['q2.N', 'q3.N', 'azul'], ['q1.L2', 'h.L', 'marron'], ['q1.N2', 'h.N', 'azul'], ['q2.L2', 'f.L', 'marron'], ['q2.N2', 'f.N', 'azul'], ['q3.L2', 'c1.L', 'marron'], ['q3.N2', 'c1.N', 'azul'], ['c1.L2', 'c2.L', 'marron'], ['c1.N2', 'c2.N', 'azul'], ['c2.L2', 'c3.L', 'marron'], ['c2.N2', 'c3.N', 'azul'], ['c3.L2', 'b.L', 'marron'], ['c3.N2', 'b.N', 'azul'], ['red.T', 'h.T', 'tierra']],
    stages: [
      { goal: 'Devuelve la luz a los edificios y a las farolas, y deja aislado el ramal de la fuga', hold: 1.5, hud: c => [['Falta', eng(c.part('id').leak || 0, 'A')], ['Salta con', '300 mA']], test: c => c.part('id').st.on && c.part('h').run && lit(c, 'f') && !c.part('q3').st.on,
        hints: ['Como en casa de Farah: baja todos, sube el general y ve de uno en uno.', 'Es el ramal del riego. Déjalo bajado.'], sol: [['c', 'q3'], ['c', 'id'], ['wait', 2]],
        say: [['julia', '¡Ha vuelto la luz! ¡Llegamos a tiempo para las campanadas!'], ['amparo', 'Fuga en el riego. Pero son sesenta metros de cable enterrado y tres cajas. No voy a levantar el jardín entero.']] },
      { goal: 'Mide el aislamiento: ohmios entre la fase (L) del ramal y tierra (T). Abre cajas para separar tramos', ask: { q: '¿Qué caja tiene la fuga?', options: ['La caja 1, la del seto', 'La caja 2, la de la fuente', 'La caja 3, la del cartel'], good: 2 }, hud: c => ['c1', 'c2', 'c3'].map((k, i) => [`Caja ${i + 1}`, c.part(k).st.open ? 'puente abierto' : 'puente cerrado']),
        hints: ['Con el riego bajado, una punta en la L de la caja 1 y otra en la T de la acometida: unos 400 Ω. Un cable sano marcaría OL.', 'Pulsa una caja para abrir su puente: lo de después queda separado. Si al abrir la 2 la fuga sigue estando en la L de la caja 3, está en la 3.'],
        sol: [['m', 'c1.L', 'red.T', 'ohm'], ['wait', 0.6], ['c', 'c2'], ['wait', 0.6], ['m', 'c3.L', 'red.T', 'ohm'], ['wait', 0.6], ['a', 2]],
        say: [['narr', 'Amparo aparta la tierra al pie del viejo cartel de la plaza. La caja está abierta y llena de agua. Dentro, una regleta verde de óxido.'], ['amparo', 'La tormenta le arrancó la tapa. Cada noche a las 22:10 el riego la inundaba, la fase encontraba el suelo mojado y el diferencial hacía lo suyo. Nos estaba protegiendo. Y nosotros, insultándolo.']] },
      { goal: 'Repara la caja 3, cierra los puentes y pon en marcha todo el pueblo', setup: c => { c.part('c3').st.seen = true; c.part('c3').st.open = false; }, hold: 2, hud: c => [['Falta', eng(c.part('id').leak || 0, 'A')], ['Salta con', '300 mA']], test: c => c.part('c3').st.fixed && c.part('b').run && c.part('h').run && lit(c, 'f'),
        hints: ['Con el riego bajado, pulsa la caja 3 para repararla. Cierra las demás si las abriste y sube el PIA del riego.'], sol: [['c', 'c3'], ['c', 'c2'], ['c', 'q3'], ['wait', 2.4]],
        say: [['amparo', 'Ninguna corriente se pierde por el camino. Lo que va, vuelve.']] },
    ],
    learn: { t: 'Buscar una avería', f: 'dividir, medir, descartar', html: '<b>Sobrecarga:</b> salta el PIA, al rato. <b>Cortocircuito:</b> salta el PIA, al instante. <b>Fuga:</b> salta el diferencial. <b>Potencia contratada:</b> corta el contador.<br><br>Después, parte la instalación en trozos y mide. Cada corte descarta la mitad.', ojo: 'Un diferencial de 30 mA en cada casa y otro mayor y más lento aguas arriba: así solo se apaga la zona con el problema.' },
    real: 'Las cajas de exterior llevan un grado de protección (IP). Una caja sin tapa, aunque «funcione», es una avería esperando la lluvia.',
  },
  {
    id: '7.3', ch: 7, who: 'amparo', title: 'Que se vea desde lejos', board: 'panel', colors: HV, hv: true, mode: 'ac', meter: 'v', exam: true,
    parts: [['red', 'red', -5, -2.2, 0, { sw: true, on: false, name: 'Acometida del cartel' }], ['id', 'diferencial', -2.4, -1.8, 0, { ma: 30, name: 'Diferencial' }], ['q', 'pia', 0, -1.8, 0, { a: 10, name: 'PIA del cartel' }], ['s', 'interruptor', 0.4, 1.8, 0, { on: false, name: 'Interruptor del cartel' }], ['l', 'lampara', 4.2, -0.6, 0, { w: 120, name: 'El cartel', look: 'cartel' }]],
    stages: [
      { goal: 'Monta la instalación completa del cartel y enciéndelo', hold: 0.8,
        test: c => lit(c, 'l') && colorsOk(c) && c.same('l.T', 'red.T') && c.what(g => { g.part('id').st.on = false; }, g => g.part('l').lum < 0.02) && c.what(g => { g.part('q').st.on = false; }, g => g.part('l').lum < 0.02 && Math.abs(g.v('l.L')) < 5) && c.what({ s: { on: false } }, g => g.part('l').lum < 0.02 && Math.abs(g.v('l.L')) < 5),
        tip: c => { if (!lit(c, 'l')) return null; if (!c.same('l.T', 'red.T')) return 'Luce. Pero es de metal, está a la intemperie y no tiene tierra.'; if (!colorsOk(c)) return 'Luce. Pero revisa los colores: algún día lo abrirá otra persona.'; if (c.what(g => { g.part('id').st.on = false; }, g => g.part('l').lum > 0.02)) return 'Luce. Pero no pasa por el diferencial.'; if (c.what(g => { g.part('q').st.on = false; }, g => g.part('l').lum > 0.02)) return 'Luce. Pero no pasa por el magnetotérmico.'; return 'Luce. Pero con el interruptor abierto sigue llegando fase al cartel.'; },
        hints: ['Red → diferencial → PIA → interruptor (solo la fase) → cartel. El neutro va del PIA al cartel. La tierra, directa.'],
        sol: [['w', 'red.L', 'id.L', 'marron'], ['w', 'red.N', 'id.N', 'azul'], ['w', 'id.L2', 'q.L', 'marron'], ['w', 'id.N2', 'q.N', 'azul'], ['w', 'q.L2', 's.1', 'marron'], ['w', 's.2', 'l.L', 'marron'], ['w', 'q.N2', 'l.N', 'azul'], ['w', 'red.T', 'l.T', 'tierra'], ['c', 'red'], ['wait', 0.2], ['c', 's'], ['wait', 1]],
        say: [] },
    ],
    learn: { t: 'Una instalación completa', f: 'diferencial → PIA → interruptor → aparato', html: '<b>Diferencial:</b> protege a las personas. <b>PIA:</b> protege el cable. <b>Interruptor:</b> corta la fase. <b>Tierra:</b> da salida segura a una avería. Cada uno hace algo que los demás no pueden hacer.', ojo: 'Ninguno sustituye a cortar, bloquear y comprobar antes de tocar.' },
    real: 'Este juego no te habilita para tocar instalaciones. Te sirve para entender qué pasa, explicarlo bien al electricista y no hacer un Walter.',
  },
];

// La trama (dónde, por qué, diálogos de antes y después, pistas) vive en story.js.
for (const l of LEVELS) Object.assign(l, STORY[l.id]);

export const SANDBOX = {
  id: 'libre', title: 'Taller libre', board: 'tapete', colors: ['rojo', 'negro', 'azul', 'amarillo', 'verde'], meter: 'v', free: true,
  parts: [['g', 'bateria', -5, -1.2, 0, { v: 12, choices: { v: [3, 9, 12, 24] } }]], stages: [],
  palette: [
    ['pila', { v: 1.5 }], ['bateria', { v: 12, choices: { v: [3, 9, 12, 24] } }], ['bombilla', { v: 12, w: 6, choices: { v: [3, 4.5, 12, 24] } }], ['led', {}], ['resistencia', { r: 330, choices: { r: [10, 24, 47, 100, 330, 1000, 10000] } }],
    ['interruptor', { on: false }], ['conmutador', {}], ['diodo', {}], ['condensador', { uf: 4700, choices: { uf: [1000, 4700, 47000, 470000] } }], ['muestra', { mat: 'moneda' }], ['regleta', {}],
  ],
};
/** Coste y consumo del planificador de Julia. */
export function planEval(plan, s) {
  const load = Array.from({ length: 24 }, () => plan.base);
  for (const t of plan.tasks) for (let h = 0; h < t.h; h++) load[(s[t.id] + h) % 24] += t.kw;
  const cost = load.reduce((a, kw, h) => a + kw * plan.price(h), 0), errs = plan.rules(s);
  const max = Math.max(...load); if (max > plan.cap + 1e-9) errs.push(`Pico de ${fmt(max, 1)} kW: se va la luz (tope, ${fmt(plan.cap, 1)})`);
  return { load, cost, errs, ok: !errs.length && cost <= plan.target };
}
