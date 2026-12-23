# Cómo trabajar en Wattville

Guía para personas y asistentes de IA. JavaScript sin frameworks, three.js y esbuild. Sale un único HTML sin dependencias externas.

## Mapa

| Archivo | Qué hay |
|---|---|
| `src/net.js` | Solucionador nodal (Norton). Cada borne es un nodo y cada cable, 2 mΩ |
| `src/parts.js` | Componentes: bornes, `stamp` (ecuaciones), `post` (medidas y averías), `click`, `opts` |
| `src/bench.js` | El banco sin dibujo: acciones del jugador, polímetro, pinza, etapas, «¿qué pasaría si…?» |
| `src/levels.js` | Las 28 misiones, vecinos, capítulos y taller libre |
| `src/story.js` | La trama: dónde ocurre cada misión, para qué sirve en el caso, diálogos de antes y después, pistas, charlas |
| `src/jobs.js` | Avisos sueltos y sus vecinos |
| `src/terrain.js` | El valle en números: relieve, agua, calles, vía, embalse, suelo que se pisa (`ground`) y rutas. `despeja()` va al final: impide que la ladera tape calles o vía |
| `src/town.js` · `src/map.js` | Edificios y sitios (se colocan solos en su calle), mapa y minimapa. El mapa es una foto cenital del propio valle (`fotoMapa` en `main.js`): no se dibuja a mano |
| `src/hueco.js` | Abre un hueco en lo que tapa a quien juega (coches, farolas, árboles) |
| `src/route.js` | `trazar`: traza todos los cables a la vez para que se crucen lo menos posible |
| `src/extras.js` | Ejercicios de la libreta y mensajes del móvil |
| `src/parts3d.js` · `src/kit3d.js` | Aspecto de los componentes y piezas de modelado |
| `src/benchview.js` | Vista 3D del banco: gestos, cables, electrones, encuadre |
| `src/world.js` · `src/bust.js` | Quien juega, cámara, colisiones, luces, día y noche; los retratos |
| `src/scenery.js` · `src/build3d.js` | Paisaje y lugares; casas, coches y personajes |
| `src/life.js` | Lo que se mueve: tren, coches, gente, animales, noria, balón, carreras, partículas |
| `src/models.js` | Personas, coches, tren, animales y barcas. `fuse` funde cada pieza en una malla con colores por vértice |
| `src/water.js` · `src/drawn.js` | Agua con reflejos; escaparates, pósteres y señales dibujados |
| `src/guinos.js` | Rincones con gracia: fuente, cabina, caja, enanito, ranas, ovni |
| `src/ruta.js` · `src/pc.js` | Ruta de la corriente y banco de fuentes de PC (`test/pc.mjs` comprueba que cada avería se distingue) |
| `src/fun.js` · `src/finds.js` | Actividades por gusto y sus pantallas; chispas y cromos escondidos |
| `src/main.js` | Estados, diálogos, interfaz, guardado, bucle |
| `src/audio.js` | Sonido y música sintetizados |

Lo que no es 3D (`net`, `parts`, `bench`, `levels`, `story`, `jobs`, `terrain`, `town`, `finds`, `route`, `extras`, `util`) no importa three.js: corre en Node y así se prueba.

## Una misión

```js
{ id: '1.3', ch: 1, who: 'amparo', title: '…', board: 'tapete', colors: ['rojo', 'negro'], meter: 'v',
  parts: [['g', 'bateria', x, z, giro, { v: 12 }], …], wires: [['g.+', 'r.1', 'rojo', { fixed: true, cuttable: true }]],
  stages: [{ goal: '…', test: c => …, predict: { q, options, good }, ask: { q, unit, value }, hud: c => […], tip: c => '…', hints: […], sol: […], say: […] }],
  learn: { t, f, html, ojo }, real: '…' }
```

- `test` mira el estado del simulador, **no** los cables concretos: cualquier montaje que funcione vale. `c.what({ s: { on: false } }, g => …)` comprueba qué pasaría sin tocar el circuito.
- `sol` resuelve la etapa. La usan las pruebas y la última pista. Sin `sol` no hay misión.
- `mode`: `dc`, `ac` (valores eficaces) o `wave` (onda en el tiempo, con `wave: { dt, speed }`).
- `hv: true` prohíbe tocar cables con tensión.
- `expect: 'burn'` marca una avería que se busca a propósito y no cuenta como fallo.

## Reglas

1. Descubrir primero, nombrar después. El concepto se explica cuando ya se ha visto.
2. Cada misión responde a una pregunta del caso (`why`) y lo siguiente depende de lo que se descubre (`clue`). Si no encaja en la trama, es un aviso (`jobs.js`).
3. Libreta y móvil son obligatorios, pero variados: no todo son cuentas, y nadie se queda bloqueado.
4. Nunca se anima a tocar 230 V. Cada misión lleva su `real`.
5. Español de España, sin marcar el género de quien juega. Coma decimal: usa `fmt()` y `eng()`.
6. Los jugadores son chavales: evita palabras con doble sentido o que den risa fuera de lugar («culote», «chupar», «gordo»…).
7. Nada externo en tiempo de ejecución.
8. El mundo no es plano: coloca las cosas con `ground(x, z)` y añade su obstáculo (`box`, `cir`). Lo escondido tiene que poder alcanzarse (`test/fun.py`).
9. Un logro nuevo va en `ACH`; si se cuenta, también en `cuenta()` (`src/fun.js`), que lo repasa al volver al pueblo. Su meta tiene que poder alcanzarse: compruébalo con `test/logros.py`.
10. Quien habla está en escena: `world.cast(sitio, vecinos)` los reúne, elige el plano y `world.speaks` les da gestos. Se deduce de los diálogos, así que basta con escribirlos.
11. Lo que se hace por gusto nunca bloquea la historia ni la sustituye.

## Pruebas

```bash
npm test                      # rápido: simulador, misiones y ejercicios
npm run build                 # antes de las de navegador
python3 test/flow.py          # partida con ratón y teclado (solo ordenador)
python3 test/story.py         # las 28 misiones encadenadas con la interfaz
python3 test/fun.py           # se llega a todo, y carreras, tren, noria, barca y tienda funcionan
python3 test/logros.py        # los 34 logros en una sola partida, con teclado (unos 8 minutos)
python3 test/mono.py         # teclas y botones al azar en partidas de distinto avance: nada se rompe ni se bloquea
python3 test/sheet.py 2.1 6.3 # fotos de misiones, al empezar y resueltas, en shots/
```

Necesitan Playwright para Python. Sin tarjeta gráfica van lentas: de una en una. `window.__hold = true` para el bucle y `window.__cdw` da acceso al juego.
