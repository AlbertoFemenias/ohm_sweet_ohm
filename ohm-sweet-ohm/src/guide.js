// Guía paso a paso (tecla G): dónde ir y qué hacer en el paso actual, con un plano del piso.
// Nunca da soluciones: ni números, ni qué opción es la buena, ni de qué circuito es cada cosa.
import { CATALOG } from './sim.js';
import { ART } from './mlib.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// cómo llegar a cada sitio entrando por la puerta de la calle
export const ROUTE = {
  pasillo: 'al pasillo, el que va desde la puerta de la calle hasta el fondo',
  salon: 'al salón: es la primera puerta a la derecha según entras de la calle (la de la tele)',
  cocina: 'a la cocina: es la segunda puerta a la derecha, al fondo del pasillo',
  dormitorio: 'al dormitorio: es la primera puerta a la izquierda según entras de la calle',
  bano: 'al baño: es la segunda puerta a la izquierda',
  lavadero: 'al lavadero: es la última puerta a la izquierda, al fondo del pasillo (allí está el banco de trabajo)',
  terraza: 'a la terraza: se sale desde el salón, por la puerta de cristal del fondo',
};
const ROOM_IN = { pasillo: 'en el pasillo', salon: 'en el salón', cocina: 'en la cocina', dormitorio: 'en el dormitorio', bano: 'en el baño', lavadero: 'en el lavadero', terraza: 'en la terraza' };

// sitios fijos
const PLACES = {
  cuadro: { x: 6.06, z: 1.15, room: 'pasillo', name: 'Cuadro', where: 'en el pasillo, en la pared de la derecha nada más entrar de la calle (junto a la puerta del salón)',
    how: 'Apúntalo y pulsa E: verás la pantalla con los amperios de cada línea y las palancas (Esc para salir).' },
  contador: { x: 6.5, z: 0.07, room: 'pasillo', name: 'Contador', where: 'en el pasillo, en la pared de la puerta de la calle, a la derecha de la puerta',
    how: 'Apunta al contador y pulsa E: la lectura se apunta sola en la pizarra.' },
  banco: { x: 15.2, z: 10.05, room: 'lavadero', name: 'Banco', where: 'en el lavadero, al fondo, contra la pared',
    how: 'Ponte delante del banco, apunta a la mesa y pulsa E. Las instrucciones del montaje salen a la derecha; con Esc vuelves al piso.' },
  pizarra: { x: 8.9, z: 1.05, room: 'pasillo', name: 'Pizarra', where: 'en el pasillo, en la pared de enfrente del cuadro',
    how: 'No hace falta ir: lo que apuntas sale también en el panel de la izquierda de la pantalla.' },
  registro: { x: 12.6, z: 5.85, room: 'dormitorio', name: 'Caja de registro', where: 'en el dormitorio, arriba en la pared del fondo (la que da al baño), abierta y con un termómetro en el cable',
    how: 'No hay que tocarla: mírala desde abajo y fíjate en la temperatura del termómetro.' },
  terraza: { x: -1.5, z: 3, room: 'terraza', name: 'Terraza', where: 'fuera, saliendo por la puerta de cristal del salón',
    how: 'Mira bien lo que hay enchufado ahí fuera.' },
  cajas: { x: 7.5, z: 5.3, room: 'pasillo', name: 'Cajas', plural: true, where: 'en el pasillo, en medio',
    how: 'Apunta a una caja y pulsa E para cogerla. En la caja pone a qué habitación va: llévala allí, apunta a un enchufe y pulsa E para enchufarla.' },
};

const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// aparatos que nombra un texto (por su id, su nombre o «el/la …» de ART)
export function applsIn(text, sim) {
  const t = ' ' + norm(text).replace(/[^a-z0-9ñ]+/g, ' ') + ' ';
  const out = [];
  for (const id of Object.keys(sim.appl)) {
    if (id.startsWith('luz_')) continue;
    const C = CATALOG[id]; if (!C) continue;
    const keys = new Set([id, norm(C.name).split(/\s+/)[0], ART[id] ? norm(ART[id]).replace(/^(el|la|los|las) /, '').split(' ')[0] : '']);
    for (const k of keys) if (k && k.length >= 2 && t.includes(' ' + k + ' ')) { out.push(id); break; }
  }
  return out;
}

// ---------- plano ----------
const S = 22, X = x => (x + 3) * S + 12, Y = z => z * S + 22;
const DOORS = [[6, 2, 4.2], [6, 8, 9.2], [9, 2.5, 3.7], [9, 7, 8.1], [9, 10, 11.1], [0, 2, 3.2]];
export function mapSVG({ ROOMS, player, here, targets }) {
  let g = '';
  for (const [id, r] of Object.entries(ROOMS)) {
    const on = targets.some(t => t.room === id) && id !== here;
    g += `<rect x="${X(r.x0)}" y="${Y(r.z0)}" width="${(r.x1 - r.x0) * S}" height="${(r.z1 - r.z0) * S}" fill="${id === 'terraza' ? '#e9f5db' : on ? '#fff3bf' : id === here ? '#e7f5ff' : '#fff'}" stroke="#212529" stroke-width="2"/>`;
    const name = id === 'dormitorio' ? 'Dormitorio' : r.name;
    if (id === 'pasillo') g += `<text x="${X(7.5)}" y="${Y(10.4)}" class="gmR" transform="rotate(-90 ${X(7.5)} ${Y(10.4)})">${esc(name)}</text>`;
    else g += `<text x="${X((r.x0 + r.x1) / 2)}" y="${Y((r.z0 + r.z1) / 2) + 5}" class="gmR">${esc(name)}</text>`;
  }
  for (const [x, z0, z1] of DOORS) g += `<line x1="${X(x)}" y1="${Y(z0)}" x2="${X(x)}" y2="${Y(z1)}" stroke="#ced4da" stroke-width="4"/>`;
  g += `<line x1="${X(7)}" y1="${Y(0)}" x2="${X(8)}" y2="${Y(0)}" stroke="#e8590c" stroke-width="5"/><text x="${X(7.5)}" y="${Y(0) - 7}" class="gmS">puerta de la calle</text>`;
  targets.forEach((t, i) => {
    g += `<g class="gmT"><circle cx="${X(t.x)}" cy="${Y(t.z)}" r="9" fill="#fab005" stroke="#212529" stroke-width="2"/><text x="${X(t.x)}" y="${Y(t.z) + 4}" class="gmN">${i + 1}</text></g>`;
  });
  if (player) {
    const px = X(player.x), py = Y(player.z), fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    g += `<g><circle cx="${px}" cy="${py}" r="8" fill="#1c7ed6" stroke="#fff" stroke-width="2"/><line x1="${px}" y1="${py}" x2="${px + fx * 20}" y2="${py + fz * 20}" stroke="#1c7ed6" stroke-width="4" stroke-linecap="round"/><text x="${px}" y="${py + 22}" class="gmY">TÚ</text></g>`;
  }
  return `<svg class="gMap" viewBox="0 0 ${X(16) + 12} ${Y(12) + 12}" role="img" aria-label="Plano del piso">${g}</svg>`;
}

// ---------- pasos ----------
// info: { step, items, slotsMissing:[{label,src}], sim, world, player, ROOMS, roomAt, here, goalText }
export function guideFor(info) {
  const { step: s, sim, world, roomAt } = info;
  const steps = [], targets = [];
  const addT = (x, z, room, name) => { if (!targets.some(t => t.name === name)) targets.push({ x, z, room, name }); return targets.findIndex(t => t.name === name) + 1; };
  const go = room => room === info.here ? `Ya estás ${ROOM_IN[room]}.` : `Ve ${ROUTE[room]}.`;
  const said = new Set(); // cada sitio se explica una vez
  const once = (key, html) => { if (said.has(key)) return null; said.add(key); return html; };
  const push = h => { if (h) steps.push(h); };
  const place = (k, how) => { const P = PLACES[k]; const n = addT(P.x, P.z, P.room, P.name); return once('p:' + k, `<b>(${n}) ${P.name}</b> — ${P.plural ? 'están' : 'está'} ${P.where}. ${go(P.room)} ${how || P.how}`); };
  const appl = (id, verb) => {
    const A = world.appl[id]; if (!A) return null;
    const room = roomAt(A.center.x, A.center.z) || 'pasillo';
    const nm = ART[id] || CATALOG[id].name;
    const n = addT(A.center.x, A.center.z, room, CATALOG[id].name);
    const present = sim.appl[id] && sim.appl[id].present;
    const lo = /^la /.test(ART[id] || '') ? 'la' : 'lo';
    const VERB = { enc: 'encender', apa: 'apagar', des: 'desenchufar', ench: 'enchufar' };
    let how = verb === 'ver' ? `Ve a ver${lo}: fíjate en si sigue encendid${lo === 'la' ? 'a' : 'o'} (no hace falta tocar${lo}).` : verb === 'leer' ? 'Ponle la mira encima y pulsa Q para leer su etiqueta.' : VERB[verb] ? `Ponle la mira encima y pulsa E para ${VERB[verb]}${lo}.` : `Ponle la mira encima para ver cómo está (con E ${lo} enciendes o ${lo} apagas, si hace falta).`;
    if (!present) how = 'Ahora mismo no está en casa: aparecerá cuando la misión lo traiga.';
    return once('a:' + id + verb, `<b>(${n}) ${esc(nm.charAt(0).toUpperCase() + nm.slice(1))}</b> — está ${ROOM_IN[room]}. ${go(room)} ${how}`);
  };
  const fromText = text => {
    const t = norm(text);
    const ids = applsIn(text, sim);
    // el verbo que manda sobre cada aparato es el de su trozo de frase («apaga lo que sobre, pero con el PC encendido»)
    const verbFor = id => {
      const keys = [id, norm(CATALOG[id].name).split(/\s+/)[0]];
      let at = -1; for (const k of keys) { const m = t.search(new RegExp('\\b' + k + '\\b')); if (m >= 0 && (at < 0 || m < at)) at = m; }
      if (at < 0) return '';
      const before = t.slice(0, at);
      if (before.lastIndexOf('(') > before.lastIndexOf(')')) return ''; // dentro de un paréntesis («va enchufada al SAI»): solo es un dato
      const after = (b, k) => { const i = before.lastIndexOf(b); return i < 0 ? -1 : i + k; };
      const cut = Math.max(...[':', ';', '.', ' pero ', ' con ', ' para que '].map(b => after(b, b.length - 1)), // separadores
        ...[' y espera', ' y mira', ' y comprueba', ' y apunta', ' y vuelve'].map(b => after(b, 2))); // «y mira…»: el verbo nuevo cuenta
      const seg = before.slice(cut + 1);
      if (/\bmira\b|comprueba|fijate|siguen|\bve\b/.test(seg)) return 'ver';
      if (/etiqueta|\blee\b/.test(t) && !/contador/.test(seg)) return 'leer';
      return /\bdesenchufa/.test(seg) ? 'des' : /\benchufa/.test(seg) ? 'ench' : /\benciende|\bpon en marcha|\bconecta|\bpon\b/.test(seg) ? 'enc' : /\bapaga/.test(seg) ? 'apa' : '';
    };
    if (/caja de registro|termometro/.test(t)) push(place('registro'));
    else if (/caja/.test(t) && info.carrying) {
      const id = info.carrying, room = CATALOG[id].room;
      if (id === 'bombilla') {
        const n = addT(8.9, 9.6, 'pasillo', 'Portalámparas');
        push(`<b>(${n}) Portalámparas</b> — llevas la bombilla. Las luces no se enchufan: van en el portalámparas, que está en la pared del pasillo, a media altura, entre la puerta del baño y la del lavadero. ${go('pasillo')} Apúntalo y pulsa E.`);
      } else {
        const R = info.ROOMS && info.ROOMS[room];
        const n = R ? addT((R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2, room, R.name) : 0;
        push(`${n ? `<b>(${n}) ${R.name}</b> — ` : ''}llevas ${ART[id] || CATALOG[id].name}. Su caja dice que va ${ROOM_IN[room]}. ${go(room)}`);
        push('Encima de cada enchufe hay una etiqueta de color con su circuito (C1 a C5). Antes de pulsar E, busca en el apunte (H) qué circuito le toca a ese aparato. Si hay varios enchufes, elige el de ese circuito.');
      }
    } else if (/caja/.test(t)) {
      push(place('cajas'));
      push(once('circ', 'Cada enchufe tiene encima una etiqueta de color con su circuito (C1 a C5). El apunte (H) dice qué circuito le toca a cada aparato: si te equivocas, la mudanza vuelve a empezar.'));
    }
    if (/\bfuera\b|terraza/.test(t)) push(place('terraza'));
    for (const id of ids) push(appl(id, verbFor(id)));
    if (/etiqueta/.test(t) && !ids.length) push(once('etq', 'Apunta a cada aparato que nombra el objetivo y pulsa <b>Q</b> para leer su etiqueta: los vatios se apuntan solos en la pizarra (panel de la izquierda).'));
    if (/cuadro|\biga\b|\bpia\b|\bc[1-5]\b|diferencial|\bid\b|palanca|pantalla|magnetotermico|general/.test(t)) push(place('cuadro'));
    if (/contador/.test(t)) push(/\blee|lectura/.test(t) ? place('contador') : place('contador', 'Su pantalla dice cuánta potencia se está usando y si ha cortado; cuando se rearma, vuelve la luz.'));
    if (/lo que sobre|quita carga|que sobra/.test(t)) push(once('vis', 'Para saber qué aparatos van por cada línea, activa la <b>visión eléctrica</b> (V): encima de cada aparato sale su línea del cuadro.'));
    if (/banco|taller|monta|mide|polimetro/.test(t)) push(place('banco'));
    if (/deja pasar|espera|hora de juego|minutos de juego|\bdeja\b.*\bmin/.test(t)) push(once('tiempo', 'Deja que pase el tiempo: mantén pulsada <b>R</b> y el reloj va 5 veces más rápido (arriba ves la hora).'));
    if (/interruptor|enciende la luz|luz de(l| la| todas)|lampara del|bombilla/.test(t) && !ids.length) {
      const rm = [...Object.keys(ROOM_IN).filter(r => r !== 'pasillo'), 'pasillo'].find(r => t.includes(norm(ROOM_IN[r]).replace(/^en (el|la) /, '')));
      const sw = rm && (world.interactables || []).find(m => m.userData.interact && m.userData.interact.type === 'switch' && m.userData.interact.room === rm);
      if (sw) { const v = sw.getWorldPosition(sw.position.clone()); const n = addT(v.x, v.z, rm, 'Interruptor ' + rm); push(once('sw' + rm, `<b>(${n}) Interruptor de la luz</b> — está ${ROOM_IN[rm]}, en la pared junto a la puerta. ${go(rm)} Apunta al interruptor y pulsa E.`)); }
      else push(once('sw', 'Los interruptores de la luz están en la pared, junto a la puerta de cada habitación: apunta y pulsa E.'));
    }
  };

  if (!s) steps.push('Mira el móvil (T): ahí te dicen qué toca.');
  else if (s.t === 'goal' || s.t === 'multi') {
    const items = s.t === 'multi' ? info.items.filter(it => !it.done) : [{ text: info.goalText }];
    if (items.length) fromText(items[0].text);
    if (!steps.length) steps.push('Lee el objetivo con calma: dice qué aparato usar o qué mirar. Si nombra un aparato, búscalo con la visión eléctrica (V), que muestra todos los aparatos de la casa.');
    if (items.length > 1) steps.push(`Cuando lo tengas, faltan estos retos (en el orden que quieras): ${items.slice(1).map(it => '«' + esc(it.text) + '»').join(', ')}.`);
  } else if (s.t === 'bench') {
    steps.push(place('banco'));
    steps.push('Dentro del banco, haz lo que pide el texto de la derecha. Los cables y las puntas del polímetro se arrastran con el ratón; lo demás, con clic.');
  } else if (s.t === 'nb') {
    steps.push('Abre tu <b>cuaderno</b>: tecla <b>N</b> o el botón 📓 de abajo a la derecha (parpadea cuando toca). Se abre por la página del ejercicio, con la calculadora al lado.');
    steps.push('Lee el ejemplo de esa misma página: el ejercicio se hace igual, con otros números. Rellena los huecos y pulsa <b>Comprobar ✓</b>. Con «Usar resultado» la calculadora escribe en el hueco.');
  } else if (s.t === 'ask') {
    const miss = info.slotsMissing || [];
    if (miss.length) {
      steps.push(`Antes de contestar te faltan datos en la pizarra: <b>${miss.map(m => esc(m.label)).join('</b>, <b>')}</b>.`);
      for (const m of miss) {
        const src = m.src || {};
        if (src.label) push(appl(src.label, 'leer'));
        else if (src.meter) push(place('cuadro', `Apúntalo y pulsa E. En la pantalla, busca la fila ${esc(src.meter)} y pulsa E sobre ella mientras funciona lo que pide la misión (Esc para salir).`));
        else if (src.contador) push(place('contador'));
        else if (src.bench) push(place('banco', 'Ponte delante del banco y pulsa E: el dato se mide allí y se apunta solo en la pizarra.'));
        else push(once('dado', 'Algún dato te lo dan en los mensajes: léelos en el móvil (T) y sigue la conversación; se apunta solo en la pizarra.'));
      }
    } else {
      steps.push('Te han hecho una pregunta: abre el <b>móvil</b> (T) y contesta abajo.');
      steps.push('Si no lo tienes claro: el <b>apunte</b> de la misión (H) y tu <b>cuaderno</b> (N) lo explican con ejemplos; la <b>calculadora</b> (C) hace las cuentas. Los datos que has apuntado están en la pizarra (panel de la izquierda).');
    }
  } else steps.push('Abre el <b>móvil</b> (T) y lee los mensajes: la misión sigue cuando los leas.');
  return { steps, targets };
}
