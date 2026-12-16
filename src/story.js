// Ohm Sweet Ohm · estructura del viaje: capítulos, orden de misiones y currículo.
// Cada misión (hecha o planificada) declara qué conceptos enseña y cuáles necesita.
// test/curriculum.mjs recorre este orden y falla si algo se usa antes de explicarse.

export const GAME = { name: 'Ohm Sweet Ohm', sub: 'De cero a electricista', file: 'ohm_sweet_ohm' };

// Plan completo de misiones, en orden de juego. `title` solo hace falta para las que aún no existen.
export const PLAN = {
  50: { title: 'Se fue la luz', who: 'lola', teaches: ['electricidad', 'electron', 'circuito', 'conductor'], requires: [] },
  51: { title: 'Las magnitudes', who: 'lola', teaches: ['tension', 'corriente', 'resistencia', 'potencia', 'prefijos', 'sentido'], requires: ['electricidad', 'circuito'], mentions: ['cuadro'] }, // usa la pantalla de amperios del cuadro, presentado en una frase
  21: { teaches: ['polimetro'], requires: ['tension', 'resistencia', 'circuito'], mentions: ['cortocircuito'] }, // el apunte explica en una frase por qué el borne A sobre una pila es un corto
  22: { teaches: ['ohm', 'amperimetro'], requires: ['tension', 'corriente', 'resistencia', 'polimetro', 'prefijos'], mentions: ['serie'] }, // «en serie» se explica ahí mismo: abrir el circuito y pasar por el polímetro
  23: { teaches: ['serie', 'paralelo'], requires: ['ohm', 'resistencia', 'polimetro'] },
  24: { teaches: ['pilas', 'cortocircuito'], requires: ['serie', 'paralelo', 'tension', 'polimetro'] },
  3: { title: 'Mi primo dice que el enchufe y la pila son lo mismo', who: 'iker', teaches: ['continua', 'alterna', 'frecuencia'], requires: ['tension', 'pilas', 'polimetro'], mentions: ['solar', 'cuadro'] }, // las placas salen de pasada como ejemplo de continua; la escena del capítulo anuncia el cuadro
  4: { title: 'El técnico de la tele dijo 325 V', who: 'abuela', teaches: ['eficaz'], requires: ['alterna', 'tension'] },
  5: { title: 'La guerra de las corrientes', who: 'lola', teaches: ['transporte', 'red'], mentions: ['cuadro', 'contador'], // el camino de la red nombra contador y cuadro; aquí se presentan fase y neutro
       requires: ['alterna', 'continua', 'potencia', 'corriente'] },
  0: { teaches: ['cuadro', 'contratada'], requires: ['red', 'potencia', 'circuito', 'prefijos'] },
  1: { teaches: ['energia'], requires: ['potencia', 'corriente', 'cuadro', 'prefijos'], mentions: ['factura'] }, // la abuela habla de «la factura» en lenguaje de calle; se estudia en la misión 2
  2: { teaches: ['wh', 'factura'], requires: ['energia', 'contratada', 'potencia'] },
  7: { title: 'La lectura del contador', who: 'mama', teaches: ['contador'], requires: ['energia', 'wh', 'factura'] },
  8: { title: 'Se va la luz al poner la lavadora', who: 'carmen', teaches: [], requires: ['contratada', 'potencia', 'contador', 'cuadro'] },
  6: { title: '¿Qué come mi PC?', who: 'iker', teaches: ['fuente', 'railes'], requires: ['alterna', 'continua', 'tension', 'potencia'] },
  62: { title: 'El probador de fuentes', who: 'iker', teaches: ['pson', 'tolerancia'], requires: ['fuente', 'railes', 'polimetro'] },
  63: { title: 'Cada cable a su sitio', who: 'iker', teaches: ['conectores'], requires: ['railes', 'fuente'] },
  64: { title: '¿Qué fuente compro?', who: 'iker', teaches: ['eficiencia'], requires: ['fuente', 'potencia', 'corriente', 'cuadro'] },
  9: { teaches: ['circuitos'], requires: ['cuadro', 'potencia', 'paralelo', 'corriente'] },
  10: { teaches: ['sobrecarga'], requires: ['circuitos', 'potencia', 'corriente'] },
  11: { teaches: ['magnetica', 'continuidad'], requires: ['cortocircuito', 'polimetro', 'circuitos'] },
  12: { teaches: ['piacable'], requires: ['sobrecarga', 'circuitos'] },
  13: { title: 'La lavadora da calambre', who: 'pili', teaches: ['tierra', 'cuerpo', 'colores'], requires: ['ohm', 'paralelo', 'circuitos', 'prefijos'] },
  14: { title: 'El portero de la discoteca', who: 'lola', teaches: ['diferencial'], requires: ['tierra', 'cuerpo', 'cuadro'] },
  15: { title: 'La trampa', who: 'raul', teaches: ['trampa'], requires: ['diferencial', 'cuerpo', 'colores'] },
  16: { title: 'Cambia la lámpara del pasillo', who: 'abuela', teaches: ['seguridad'], requires: ['trampa', 'colores', 'polimetro', 'cuadro'] },
  81: { title: 'Un apagón de 2 segundos', who: 'carmen', teaches: ['sai', 'inversor'], requires: ['continua', 'alterna', 'pilas', 'fuente'] },
  82: { title: '¿Cuánto aguanta?', who: 'carmen', teaches: ['bateriawh', 'autonomia'], requires: ['sai', 'wh', 'pilas', 'eficiencia'] },
  83: { title: '¿Qué enchufo al SAI?', who: 'raul', teaches: ['tiposai', 'usosai'], requires: ['sai', 'autonomia', 'sobrecarga'] },
  17: { title: 'Placas en el tejado', who: 'lola', teaches: ['solar', 'kwp'], requires: ['continua', 'inversor', 'pilas', 'energia', 'factura'] },
  90: { title: 'El examen de Lola', who: 'lola', teaches: [], requires: ['prefijos', 'polimetro', 'ohm', 'railes', 'tolerancia', 'sobrecarga', 'tierra', 'diferencial', 'autonomia', 'kwp', 'seguridad'] },
  91: { title: 'La noche de la tormenta', who: 'lola', teaches: [], requires: ['autonomia', 'pson', 'diferencial', 'seguridad', 'solar'] },
};

// Hora a la que empieza cada misión (afecta a la luz del día que entra por las ventanas).
// El prólogo y la tormenta son de noche; la mayoría de avisos, de día o al atardecer.
// Misiones en las que Lola pide completar un ejercicio del cuaderno (página del concepto)
export const NB_ASSIGN = { 51: 'potencia', 21: 'polimetro', 22: 'ohm', 23: 'paralelo', 24: 'pilas', 4: 'eficaz', 5: 'transporte', 0: 'contratada', 1: 'energia', 2: 'wh', 7: 'contador', 62: 'tolerancia', 64: 'eficiencia', 10: 'sobrecarga', 14: 'diferencial', 82: 'autonomia', 17: 'kwp' };

// Dónde apareces al empezar cada misión (sitios del piso que encajan con lo que cuenta la historia)
export const SPOTS = {
  salonTV: { x: 3.0, z: 3.55, yaw: 0 },             // en el salón, mirando a la tele
  salonPuerta: { x: 4.4, z: 3.1, yaw: -Math.PI / 2 },// en el salón, entre las cajas, mirando a la puerta y su interruptor
  salonVentana: { x: 1.4, z: 3.4, yaw: -2.3 },      // en el salón, mirando hacia la lámpara y el pasillo
  cocina: { x: 3.0, z: 9.3, yaw: Math.PI },         // en la cocina, frente a la encimera
  dormitorio: { x: 12.0, z: 3.0, yaw: -Math.PI / 2 },// en el dormitorio, mirando al escritorio y la ventana
  bano: { x: 11.0, z: 7.4, yaw: -Math.PI / 2 },     // entrando en el baño
  lavadero: { x: 10.0, z: 10.5, yaw: -Math.PI / 2 },// en la puerta del lavadero, con el banco al fondo
  banco: { x: 14.4, z: 10.05, yaw: -Math.PI / 2 },  // delante del banco de trabajo
  cuadro: { x: 7.5, z: 1.6, yaw: Math.PI / 2 },     // en el pasillo, frente al cuadro
  contador: { x: 7.4, z: 2.7, yaw: 0.3 },           // en el pasillo, mirando a la entrada y al contador
  pasillo: { x: 7.5, z: 10.6, yaw: 0 },             // al fondo del pasillo, mirándolo entero
  terraza: { x: -0.7, z: 3.0, yaw: Math.PI / 2 },   // en la terraza, mirando a la ciudad
};
export const START_SPOT = {
  50: 'salonPuerta', 51: 'salonTV', 21: 'banco', 22: 'lavadero', 23: 'banco', 24: 'salonTV',
  3: 'dormitorio', 4: 'salonTV', 5: 'terraza', 0: 'cuadro',
  1: 'bano', 2: 'cocina', 7: 'contador', 8: 'cocina',
  6: 'dormitorio', 62: 'banco', 63: 'lavadero', 64: 'dormitorio',
  9: 'pasillo', 10: 'dormitorio', 11: 'salonVentana', 12: 'pasillo',
  13: 'lavadero', 14: 'cuadro', 15: 'banco', 16: 'pasillo',
  81: 'salonTV', 82: 'salonTV', 83: 'salonVentana', 17: 'terraza', 90: 'banco', 91: 'salonTV',
};

// Hora de empezar. Entre semana, por la mañana se está en clase: si el capítulo empieza en el instituto, la misión va por la tarde
export const START_HOUR = {
  50: 21.5, 51: 17.5, 21: 11, 22: 16.5, 23: 12, 24: 17, 3: 16.5, 4: 11, 5: 12.5, 0: 18.5,
  1: 9.5, 2: 13, 7: 16, 8: 13.5, 6: 17, 62: 18, 63: 11, 64: 12, 9: 10, 10: 20.5, 11: 12, 12: 9,
  13: 16.5, 14: 16, 15: 11.5, 16: 18.5, 81: 16, 82: 10, 83: 17.5, 17: 12, 90: 10, 91: 22.5,
};

export const CHAPTERS = [
  { id: 'P', label: 'Prólogo', name: 'Se fue la luz', hero: 'La llamada', missions: [50] },
  { id: '1', label: 'Capítulo 1', name: 'La caja de Lola', hero: 'La mentora', missions: [51, 21], review: 'magnitudes' },
  { id: '2', label: 'Capítulo 2', name: 'La ley de Ohm', hero: 'Primeras pruebas', missions: [22, 23, 24], review: 'ohm' },
  { id: '3', label: 'Capítulo 3', name: 'Tu casa por dentro', hero: 'Cruzar el umbral', missions: [3, 4, 5, 0], review: 'casa' },
  { id: '4', label: 'Capítulo 4', name: 'Los vecinos llaman', hero: 'Aliados', missions: [1, 2, 7, 8], review: 'vecinos' },
  { id: '5', label: 'Capítulo 5', name: 'El corazón del PC', hero: 'Nuevas habilidades', missions: [6, 62, 63, 64], review: 'pc' },
  { id: '6', label: 'Capítulo 6', name: 'El cuadro', hero: 'Nuevas habilidades', missions: [9, 10, 11, 12], review: 'cuadro' },
  { id: '7', label: 'Capítulo 7', name: 'Lo que te puede matar', hero: 'Nuevas habilidades', missions: [13, 14, 15, 16], review: 'seguridad' },
  { id: '8', label: 'Capítulo 8', name: 'Que no se apague nunca', hero: 'La recompensa', missions: [81, 82, 83], review: 'sai' },
  { id: '9', label: 'Capítulo 9', name: 'Energía del sol', hero: 'La recompensa', missions: [17], review: 'sol' },
  { id: 'F', label: 'Final', name: 'La noche de la tormenta', hero: 'La prueba final y el regreso', missions: [90, 91] },
];

// Escenas que abren cada capítulo: la vida del personaje entre aviso y aviso.
// who: persona de PEOPLE, 'me' (tú) o 'narr' (narrador).
export const SCENES = {
  P: [
    ['narr', 'Primera noche en el piso nuevo, 2.º B. Las cajas de la mudanza siguen por el suelo.'],
    ['mama', '¡Por fin en nuestra casa! Las cajas ya las iremos abriendo poco a poco. Y mañana empiezas el curso de electricidad en el instituto. ¿Nervios?'],
    ['me', 'Un poco… Dicen que el primer curso tiene mucha electricidad. Y yo no sé ni lo que es un electrón.'],
    ['mama', 'Pues para eso vas: para aprender. Bajo un momento a por pan antes de que cierren.'],
    ['narr', 'Diez minutos después, todo el bloque se queda a oscuras.'],
  ],
  1: [
    ['narr', 'Al día siguiente, en el instituto.'],
    ['noa', '¡Ey! Eres quien se ha mudado al bloque de la plaza, ¿no? Soy Noa, me siento detrás de ti en clase 👋'],
    ['noa', 'Me han contado que anoche te ayudó la electricista de tu bloque. ¡Qué suerte! Yo no sé ni cambiar una bombilla.'],
    ['narr', 'Por la tarde, Lola llama a tu puerta.'],
    ['lola', 'Lo de anoche se te dio bien. Si quieres, te enseño en mis ratos libres: yo te explico y tú me echas una mano con los avisos de los vecinos. ¿Trato?'],
    ['me', '¡Trato! 🤝'],
    ['lola', '¿Estrenaste ya el cuaderno que te dejé anoche? Sigue apuntándolo todo: cada cosa que te explique será una página nueva.'],
  ],
  2: [
    ['noa', 'En clase han empezado con una «ley de Ohm» y no me he enterado de nada 😩'],
    ['me', 'Lola dice que hoy me la explica en su taller. Si quieres, luego te la cuento.'],
    ['noa', '¡Hecho! Te invito al bocadillo del recreo.'],
  ],
  3: [
    ['mama', 'Oye, ¿y esa caja de palancas del pasillo para qué sirve? Yo solo sé subirlas cuando saltan 😅'],
    ['me', 'Es el cuadro. Lola dice que ya toca entender cómo llega la luz hasta casa y qué hace cada palanca.'],
    ['mama', 'Pues cuando lo sepas, me lo explicas despacito.'],
  ],
  4: [
    ['noa', '¡En el barrio ya se habla de ti! Mi tía vive en tu bloque y dice que «el aprendiz de Lola» lo arregla todo.'],
    ['me', 'Bueno… Lola arregla. Yo mido y hago las cuentas.'],
    ['mama', 'Pues ya te están escribiendo los vecinos. ¡Quién te ha visto y quién te ve! 🥹'],
  ],
  5: [
    ['noa', 'En la asignatura de montaje nos toca abrir un PC por dentro. Hay una caja con un ventilador y un montón de cables de colores…'],
    ['me', '¡Justo! Iker, el del 2.º A, me ha escrito con eso mismo.'],
    ['noa', 'Pues me lo cuentas, que el examen es la semana que viene 🙏'],
  ],
  6: [
    ['lola', 'Ya sabes medir, calcular y lo que pide un PC. Ahora vamos a entender el cuadro de verdad: qué protege cada palanca y por qué salta.'],
    ['mama', 'Carmen me ha dicho en el portal que llegan vecinos nuevos al 3.º A y que te va a pedir ayuda.'],
  ],
  7: [
    ['lola', 'Hoy no hay bromas: este capítulo es el más importante. Vamos a ver lo que puede hacer daño a una persona.'],
    ['noa', 'En clase nos han puesto un vídeo de seguridad y me he quedado blanca.'],
    ['lola', 'Respeto, sí. Miedo, no. Y la regla de oro, siempre: antes de tocar, cortar y comprobar.'],
  ],
  8: [
    ['noa', '¿Te conectas esta noche a jugar online?'],
    ['me', 'Si no se va la luz… En el portal hay cortes de un segundo cada dos por tres y Carmen está desesperada.'],
    ['noa', 'Jajaja, pues ya tienes deberes 😂'],
  ],
  9: [
    ['mama', 'En la reunión de vecinos han propuesto poner algo en el tejado para ahorrar en la factura.'],
    ['lola', 'Ya les he dicho que las cuentas las haces tú 😎'],
  ],
  F: [
    ['lola', 'Mañana es el examen práctico para tu certificado. Sin pistas. Confío en ti.'],
    ['noa', '¡Mucha suerte! Si apruebas, el bocadillo lo pagas tú 😜'],
    ['mama', 'Y dicen que mañana por la noche viene una tormenta fuerte… Cena pronto y a dormir, que mañana es el gran día.'],
  ],
};

export const ORDER = CHAPTERS.flatMap(c => c.missions);
// Número que ve el alumno: por capítulo (1.1, 1.2… F.2). El prólogo, sin número.
export function missionCode(id) {
  const c = CHAPTERS.find(ch => ch.missions.includes(id)); if (!c) return String(id);
  if (c.id === 'P') return 'Prólogo';
  return c.id + '.' + (c.missions.indexOf(id) + 1);
}
export const missionLabel = id => { const k = missionCode(id); return k === 'Prólogo' ? 'Prólogo' : 'Misión ' + k; };
export const chapterOf = id => CHAPTERS.find(c => c.missions.includes(id));
export const isChapterEnd = id => { const c = chapterOf(id); return !!c && c.missions[c.missions.length - 1] === id; };

// Repasos de Lola al cerrar un capítulo (se añaden al final de su última misión).
const L = 'lola';
export const REVIEWS = {
  sai: {
    intro: 'Repaso del capítulo del SAI:',
    asks: [
      { who: L, q: 'Repaso 1/3 · Una batería de 12 V y 7 Ah, ¿cuántos Wh guarda?', kind: 'num', answer: 84, tol: 'rel2', unit: 'Wh', show: '84 Wh', hints: ['Wh = V × Ah.'], ok: 'Bien.' },
      { who: L, q: 'Repaso 2/3 · ¿Se puede enchufar una estufa a un SAI?', kind: 'choice', options: ['Sí, si es pequeña', 'No: pide demasiados vatios y lo sobrecarga'], correct: 1, hints: ['Acuérdate del radiador de Raúl.'], ok: 'Eso es.' },
      { who: L, q: 'Repaso 3/3 · Un SAI con 100 Wh alimenta 85 W. Con rendimiento del 85 %, ¿cuántos minutos aguanta?', kind: 'num', answer: 60, tol: 'rel2', unit: 'min', show: '60 min', hints: ['100 × 0,85 ÷ 85 × 60.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'Has protegido el bloque de los apagones. Ahora, a por la energía que cae gratis del cielo ☀️',
  },
  sol: {
    intro: 'Último repaso antes de lo importante:',
    asks: [
      { who: L, q: 'Repaso 1/2 · ¿Qué tipo de corriente dan las placas solares?', kind: 'choice', options: ['Continua', 'Alterna de 230 V'], correct: 0, hints: ['Por eso hace falta el inversor.'], ok: 'Bien.' },
      { who: L, q: 'Repaso 2/2 · 8 placas de 400 Wp, ¿cuántos kWp son?', kind: 'num', answer: 3.2, tol: 'rel2', unit: 'kWp', show: '3,2 kWp', hints: ['8 × 400 ÷ 1.000.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'Ya te he enseñado todo lo que sé. Mañana, examen práctico para tu certificado. Duerme bien 😉',
  },
  seguridad: {
    intro: 'Este capítulo era el más importante. Repaso:',
    asks: [
      { who: L, q: 'Repaso 1/3 · ¿De qué color es el cable de tierra?', kind: 'choice', options: ['Azul', 'Marrón', 'Verde y amarillo'], correct: 2, hints: ['El azul es el neutro y el marrón, la fase.'], ok: 'Bien.' },
      { who: L, q: 'Repaso 2/3 · Hay una fuga de 45 mA. ¿Salta el diferencial?', kind: 'choice', options: ['Sí', 'No'], correct: 0, hints: ['Salta a partir de 30 mA.'], ok: 'Correcto.' },
      { who: L, q: 'Repaso 3/3 · Ordena: ¿qué va primero antes de tocar una instalación?', kind: 'choice', options: ['Comprobar con el buscapolos', 'Cortar en el cuadro', 'Llamar a un amigo'], correct: 1, hints: ['Primero se corta y luego se comprueba.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'Ya sabes protegerte a ti y a los demás. Ahora, a por la recompensa: Carmen tiene un problema con los microcortes de luz en el portal… 🌩️',
  },
  pc: {
    intro: 'Ya sabes más de fuentes que muchos técnicos. Repaso de capítulo:',
    asks: [
      { who: L, q: 'Repaso 1/3 · ¿Qué raíl de la fuente usan los puertos USB?', kind: 'choice', options: ['12 V', '5 V', '3,3 V'], correct: 1, hints: ['Es el cable rojo.'], ok: 'Bien.' },
      { who: L, q: 'Repaso 2/3 · Con el PC apagado pero enchufado, ¿qué cable de la fuente sigue con tensión?', kind: 'choice', options: ['El amarillo (12 V)', 'El morado (5VSB)', 'Ninguno'], correct: 1, hints: ['El que hace falta para que funcione el botón de encendido.'], ok: 'Eso es.' },
      { who: L, q: 'Repaso 3/3 · Una fuente con rendimiento del 90 % da 270 W a las piezas. ¿Cuántos vatios pide al enchufe?', kind: 'num', answer: 300, tol: 'rel2', unit: 'W', show: '300 W', hints: ['Lo que da ÷ rendimiento: 270 ÷ 0,9.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'Ya dominas el PC. Ahora, de vuelta a la instalación de casa: han llegado vecinos nuevos al 3.º A y Carmen quiere que les eches una mano con los enchufes 📦',
  },
  magnitudes: {
    intro: 'Cerramos el capítulo con un repaso rápido, tres preguntas:',
    asks: [
      { who: L, q: 'Repaso 1/3 · ¿Cuántos vatios son 1,5 kW?', kind: 'num', answer: 1500, tol: 'rel2', unit: 'W', show: '1.500 W', hints: ['kilo = mil.'], ok: 'Bien.' },
      { who: L, q: 'Repaso 2/3 · ¿En qué se mide la resistencia?', kind: 'choice', options: ['En voltios (V)', 'En ohmios (Ω)', 'En amperios (A)'], correct: 1, hints: ['La V es la tensión y la A, la corriente.'], ok: 'Eso es.' },
      { who: L, q: 'Repaso 3/3 · Para medir la tensión de una pila, ¿dónde va la punta negra?', kind: 'choice', options: ['En el borne COM del polímetro y en el − de la pila', 'En el borne A del polímetro', 'Da igual dónde'], correct: 0, hints: ['La negra va siempre al mismo borne del polímetro.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'Ya sabes qué es cada magnitud y cómo se mide. Mañana te enseño la ley que las une a todas 😎',
  },
  casa: {
    intro: 'Ya conoces tu casa por dentro. Repaso de capítulo:',
    asks: [
      { who: L, q: 'Repaso 1/3 · El enchufe de casa da…', kind: 'choice', options: ['Continua de 230 V', 'Alterna de 230 V y 50 Hz', 'Alterna de 325 V todo el rato'], correct: 1, hints: ['325 V es solo el pico.'], ok: 'Correcto.' },
      { who: L, q: 'Repaso 2/3 · ¿Por qué la electricidad viaja en alta tensión?', kind: 'choice', options: ['Para que, con menos corriente, se pierda menos en los cables', 'Porque así va más rápido', 'Porque es más barata de fabricar'], correct: 0, hints: ['Pérdidas = I × I × R.'], ok: 'Bien.' },
      { who: L, q: 'Repaso 3/3 · Un horno pone «230 V~ · 2.300 W». ¿Cuántos amperios pasan?', kind: 'num', answer: 10, tol: 'rel2', unit: 'A', show: '10 A', hints: ['I = P ÷ V.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'Ha corrido la voz: en el bloque hay alguien que entiende de electricidad… y los vecinos empiezan a escribirte 📱',
  },
  vecinos: {
    intro: 'Los vecinos están encantados contigo. Repaso de capítulo:',
    asks: [
      { who: L, q: 'Repaso 1/3 · W y Wh: ¿cuál es potencia y cuál energía?', kind: 'choice', options: ['W es potencia (rapidez); Wh es energía (potencia × tiempo)', 'Al revés', 'Son lo mismo'], correct: 0, hints: ['La energía es potencia por tiempo: por eso lleva la h.'], ok: 'Bien.' },
      { who: L, q: 'Repaso 2/3 · Una estufa de 2.000 W encendida 3 horas, ¿cuántos kWh gasta?', kind: 'num', answer: 6, tol: 'rel2', unit: 'kWh', show: '6 kWh', hints: ['2 kW × 3 h.'], ok: 'Exacto.' },
      { who: L, q: 'Repaso 3/3 · Si la casa pide más de la potencia contratada durante un rato, ¿qué pasa?', kind: 'choice', options: ['Corta el contador', 'Salta el diferencial', 'Nada: solo pagas más'], correct: 0, hints: ['Acuérdate de la lavadora de Carmen.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'Ya eres toda una celebridad en el bloque. Iker quiere enseñarte las tripas de su PC gamer 🖥️ Prepárate.',
  },
  ohm: {
    intro: 'Antes de cerrar el capítulo, repaso rápido de los míos. Tres preguntas y te dejo en paz 😄',
    asks: [
      { who: L, q: 'Repaso 1/3 · Una bombilla de linterna de 6 Ω se conecta a 3 V. ¿Cuántos amperios pasan?', kind: 'num', answer: 0.5, tol: 'rel2', unit: 'A', show: '0,5 A', hints: ['Ley de Ohm: I = V ÷ R.', '3 ÷ 6 = ?'], ok: 'Bien. Ohm no perdona, pero tú tampoco.' },
      { who: L, q: 'Repaso 2/3 · Dos resistencias de 100 Ω en paralelo, ¿cuánto dan?', kind: 'choice', options: ['200 Ω', '100 Ω', '50 Ω'], correct: 2, hints: ['En paralelo siempre sale menos que la más pequeña.', '1/100 + 1/100 = 0,02 → R = 1 ÷ 0,02.'], ok: 'Eso es: dos caminos, la mitad de resistencia.' },
      { who: L, q: 'Repaso 3/3 · Pones 4 pilas de 1,5 V en serie. ¿Qué tensión tienes?', kind: 'choice', options: ['1,5 V', '3 V', '6 V'], correct: 2, hints: ['En serie, las tensiones se suman.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'Ya sabes medir y calcular con pilas. Ahora viene lo de verdad: ¿qué sale por el enchufe de tu casa? Mañana te escribe Iker con una pregunta de su primo… 😏',
  },
  cuadro: {
    intro: 'El cuadro ya es tuyo. Repaso de capítulo, tres preguntas:',
    asks: [
      { who: L, q: 'Repaso 1/3 · ¿Qué protege el magnetotérmico (PIA) de cada circuito?', kind: 'choice', options: ['A las personas de las fugas', 'El cable de ese circuito', 'El contador de la compañía'], correct: 1, hints: ['A las personas las protege otro aparato, el del botón T.'], ok: 'Exacto: el PIA cuida del cable.' },
      { who: L, q: 'Repaso 2/3 · En el C2 (PIA de 16 A) enciendes aparatos que suman 4.500 W. ¿Cuántos amperios pasan por el cable?', kind: 'num', answer: 4500 / 230, tol: 'rel2', unit: 'A', show: '19,57 A', hints: ['I = P ÷ 230.', '4.500 ÷ 230 = ?'], ok: 'Bien calculado.' },
      { who: L, q: 'Repaso 3/3 · Con esos 19,6 A en un PIA de 16 A, ¿qué pasa?', kind: 'choice', options: ['Nada: aguanta para siempre', 'Salta la parte térmica al cabo de unos minutos', 'Salta la parte magnética al instante'], correct: 1, hints: ['La magnética es para cortocircuitos: 10 veces la corriente nominal o más.', '19,6 A es algo más de 1,2 veces 16 A: sobrecarga.'], ok: '¡Capítulo cerrado!' },
    ],
    hook: 'El cuadro ya no tiene secretos para ti. Pero hay algo más peligroso que un cable caliente: la corriente que pasa por una persona. Pili te va a escribir… 😬',
  },
};

// Todos los conceptos que se enseñan hasta una misión (incluida).
export function taughtUpTo(id) {
  const out = [];
  for (const m of ORDER) { out.push(...(PLAN[m] ? PLAN[m].teaches : [])); if (m === id) break; }
  return out;
}
