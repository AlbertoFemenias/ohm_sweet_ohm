# AGENTS.md · Cómo trabajar en Ohm Sweet Ohm

Guía para quien vaya a cambiar el juego: personas o asistentes de IA (Claude, Codex, Cursor…). Léela entera antes de tocar nada: aquí están las reglas que no se ven en el código.

## 1. Qué es

Juego educativo 3D de navegador, en español, para aprender electricidad doméstica y fuentes de alimentación de PC desde cero. Sale como **un único archivo HTML** con todo dentro (código, fuentes, sonidos generados), que funciona sin conexión.

- Motor: JavaScript (ES modules) sin frameworks + three.js 0.170. Empaquetado con esbuild (`build.mjs`).
- Sonido: generado con Web Audio (`src/audio.js`), sin archivos.
- Imágenes 2D (cuaderno, banco, móvil): SVG y canvas generados en código. No hay assets de imagen.
- Guardado: `localStorage` + archivo de progreso exportable (`LUZ3D1:…` firmado con un hash).

## 2. Comandos

```bash
npm install
npm run build          # dist/index.html, dist/ohm_sweet_ohm.html (completo) y dist/ohm_sweet_ohm_clase.html (hasta el cap. 3)
npm test               # rápido (segundos): currículo, 200 semillas, puzzles, calculadora, respuestas, huecos del cuaderno
python3 test/auto.py   # autojugador: juega las 32 misiones con 3 estrellas (≈ 8 min)
```

Pruebas en navegador (Python + Playwright + Chromium; ejecútalas **de una en una**, ver §8):

| Prueba | Qué comprueba |
|---|---|
| `test/auto.py` | Las 32 misiones se pueden ganar; guardado, archivo manipulado, migración |
| `test/reach.py` | Que se llega andando a todo lo que hay que usar |
| `test/keys.py` | Partida con teclado real; el móvil no se cierra sin abrir el apunte nuevo |
| `test/ui_a.py` | Banco con «Continuar», pausa, tarjeta de misión |
| `test/clase.py` | Versión de clase: capítulos 4+ bloqueados |
| `test/flows.py` | Modo profesor, PDF, empezar de cero (necesita la variable `OSO_TEACHER_PW`) |
| `test/panel_pick.py 1210 670 2` | En el cuadro, el ratón coge la palanca que tiene debajo |
| `test/aparatos.py` | Aparatos presentes visibles; a los ausentes no se les puede apuntar |
| `test/mudanza.py` | Misión 6.1: cada caja se coloca apuntando de verdad a su enchufe |
| `test/guia.py` | La guía (G) de cada paso de cada misión es concreta y sin «undefined» |
| `test/vigila.py` | Texto en pantalla sin `undefined`/`NaN`/decimales con punto; HUD dentro de la pantalla |
| `test/solapes.py` | Textos del banco que se pisan o se salen |
| `test/teclas_azar.py` | Aporrear teclas no deja el juego en un estado imposible |
| `test/shots_*.py` | Capturas en `shots/` para revisar a ojo |

Herramientas en `tools/`:

- `node tools/historia.mjs > h.txt`: vuelca toda la historia a texto (diálogos, preguntas, opciones, pistas, apuntes). Es la mejor forma de revisar textos.
- `node tools/cuentas.mjs h.txt`: busca cuentas escritas («a × b = c») en la historia, el cuaderno y las misiones, y comprueba que cuadran.
- `M=10 python3 tools/foto.py pre 20 "a 10.6 3.6 -0.55 -0.12"`: fotos del piso 3D desde un punto (misión, hora, x z yaw pitch).
- `python3 tools/hoja.py salida.png a.png b.png …`: junta capturas en una hoja.
- `node test/solutions.mjs`: regenera `docs/soluciones_profesor.md`. Hazlo cada vez que cambies una pregunta o una respuesta.

## 3. Mapa del código

| Archivo | Contenido |
|---|---|
| `src/story.js` | Capítulos, orden de misiones, qué enseña y qué necesita cada una (`teaches`/`requires`), escenas, hora y sitio de inicio, repasos |
| `src/missions*.js` | Las misiones: `missions_intro` (prólogo, 1–3), `missions` (4 y 6), `missions_pc` (5), `missions_safety` (7), `missions_energy` (8–9), `missions_final` (final) |
| `src/mlib.js` | Mini-lenguaje para escribir misiones (`msg`, `lola`, `img`, `card`, `goal`, `ask`, `fill`, `unlock`…) |
| `src/concepts.js` | Los 54 conceptos con su resumen de una línea |
| `src/nb_pages.js` · `src/nb_draw.js` · `src/notebook.js` | Cuaderno: páginas (texto, fórmulas, ejemplo, ejercicio con huecos `{…}`), dibujos SVG y visor |
| `src/calc.js` · `src/answer.js` | Calculadora CATIO (expresiones, paréntesis implícitos) y lectura tolerante de respuestas («1.150», «2,5 kW», «5)*5») |
| `src/guide.js` | Guía paso a paso (G) con plano del piso; nunca da soluciones |
| `src/main.js` | Bucle, estados (`play`, `phone`, `card`, `bench`, `panel`, `pause`, `menu`), móvil, motor de pasos, guardado, PDF, modo profesor, API de pruebas `window.__game` |
| `src/world.js` · `src/decor.js` | Piso 3D, aparatos, cuadro, contador, decoración, calle |
| `src/sim.js` | Modelo eléctrico: aparatos, circuitos C1–C5, IGA, ID 30 mA, PIA (curva de disparo), temperatura del cable, contador, SAI |
| `src/circuit.js` · `src/bench.js` | Banco de trabajo 2D: polímetro, simulador de circuitos y puzzles |
| `src/auto.js` | Autojugador (un guion de acciones por misión) |
| `src/audio.js` · `src/util.js` | Sonidos generados; utilidades (`fmt` con coma decimal, `cyrb53`, `mulberry32`) |
| `index.template.html` | HTML y todo el CSS. `build.mjs` mete dentro el JS y las fuentes |

### Cómo es una misión

```js
2: {
  title: '¿Por qué la factura es tan alta?', who: 'mama',
  gen(r) { return { Pe: pick(r, [1500, 1800, 2000]) }; },   // números aleatorios por jugador (semilla)
  card: v => ({ title: 'W frente a Wh', html: '…' }),       // el apunte (H) que enseña el concepto nuevo
  slots: v => ({ … }),                                       // datos de la pizarra que el jugador va apuntando
  setup(v, sim) { baseHouse(sim); },                         // estado del piso al empezar
  steps(v) { return [ msg('…'), lola('…'), card(), ask({ q, answer, unit, hints, ok }), goal('…', c => cond), … ]; },
  real: 'Consejo de seguridad para la vida real',
}
```

Tipos de paso: `msg` (mensaje en el móvil), `img` (dibujo en el chat), `card` (apunte nuevo: el móvil no se cierra hasta abrirlo), `ask` (pregunta numérica, de opciones o de ordenar, con pistas), `goal` (objetivo en el piso), `bench` (puzzle del banco), `multi` (varios retos), `nb` (ejercicio del cuaderno), `fill` (dato que se da hecho), `do` (acción interna).

`story.js` declara qué conceptos enseña y necesita cada misión, y `npm test` comprueba que **ningún concepto se usa antes de explicarse** (también busca las palabras en los textos).

## 4. Reglas del proyecto (no romperlas)

Pedagogía y seguridad:

1. **Nunca animar a manipular 230 V.** Las misiones de riesgo acaban en «cortar en el cuadro, comprobar que no hay tensión y llamar a un electricista». Nada de electrocuciones explícitas. Cada misión lleva su consejo `real`.
2. **Alterna = continua a 230 V.** Sin VA, sin cos φ, sin √2 en las cuentas (el 325 V de pico se explica, pero no se usa para calcular). Sin cálculos de LED.
3. **Diferencial de 30 mA.** Las fugas de las preguntas son claramente menores (≤ 15 mA) o mayores (≥ 40 mA); nunca rozando el umbral.
4. **Precios marcados como «precio de ejemplo»** y configurables en el modo profesor.
5. **Cuentas siempre paso a paso y con unidades:** «P = 2.000 W = 2 kW», «t = 45 min = 45 ÷ 60 = 0,75 h», «E = P × t = 2 × 0,75 = 1,5 kWh». Nunca datos sueltos unidos con «·». En el cuaderno, «a ÷ b» se dibuja como fracción.
6. **Ningún concepto antes de explicarlo** (lo vigila `npm test`).
7. **La guía (G) explica adónde ir y qué hacer, sin dar soluciones**, y antes de nada manda leer el móvil si hay mensajes o un apunte nuevo.

Texto:

- Español de España, cercano y sin jerga innecesaria. Lenguaje inclusivo sin desdoblamientos pesados (el jugador no tiene género fijo).
- Números con coma decimal y punto de miles: usa `fmt()`; nunca `toFixed` a la vista.
- Antes de dar algo por bueno, vuelca la historia (`tools/historia.mjs`) y léela.

Código:

- Todo sale en un único HTML: nada de cargar archivos externos en tiempo de ejecución.
- El juego tiene que ir fluido en ordenadores modestos: geometría estática fusionada (`mergeStatic`), calidad adaptativa.
- La contraseña del modo profesor está solo en el anexo de `docs/guia_profesor.md`; en el código va su hash (`TEACH_HASH`, `cyrb53` con semilla 40417), nunca en claro. La prueba `flows.py` la lee de `OSO_TEACHER_PW`.
- Cada cambio en preguntas o respuestas: `node test/solutions.mjs` y `npm test`.

## 5. El piso (coordenadas)

Unidades en metros; y = 0 es el suelo; el jugador mira a 1,62 m.

- Salón x 0–6, z 0–6 · cocina x 0–6, z 6–12 · pasillo x 6–9 · dormitorio x 9–16, z 0–6 · baño z 6–9 · lavadero z 9–12 · terraza x < 0.
- Puertas en x = 6 (z 2–4,2 y 8–9,2), en x = 9 (z 2,5–3,7, 7–8,1 y 10–11,1), terraza en x = 0 (z 2–3,2) y puerta de la calle en z = 0, x ≈ 7,5.
- Cuadro en la pared del pasillo (x ≈ 6,06, z ≈ 1,15), contador (6,5, z 0,065), pizarra (8,93, z 1,05), banco de trabajo en el lavadero (15,62, 10,05).
- `yaw`: 0 mira a −z, π/2 a −x, −π/2 a +x, π a +z.
- Las cajas de selección de los aparatos cuelgan de la escena; su visibilidad va con `userData.owner` (si el aparato no está, no se puede apuntar).

## 6. API de pruebas (`window.__game`)

`startMission(id)`, `openPhone()`, `closePhone()`, `advance()`, `expected()` (respuesta correcta de la pregunta pendiente), `answer(x)`, `view(x, z, yaw, pitch)`, `interactWith(data)`, `aim`, `describe(data)`, `needsCard()`, `showApunte()`, `closeApunte()`, `showGuide()`, `autoplay(id)`, `step(min)`, `sim`, `world`, `cur`, `mode`.

`window.__test = true` desactiva la calidad adaptativa; `window.__norender = true` no dibuja (mucho más rápido); `window.__fast = true` acelera el autojugador.

## 7. Publicar

`.github/workflows/pages.yml` compila, pasa `npm test` y sube `dist/` a la rama `gh-pages` en cada push a `main`. GitHub Pages sirve esa rama (Settings → Pages → «Deploy from a branch», `gh-pages`). Web: https://albertofemenias.github.io/ohm_sweet_ohm/ · enlace corto: https://tinyurl.com/23ehx6ul

## 8. Trampas conocidas

- Chromium sin GPU (swiftshader): **un navegador cada vez**. Dos pruebas 3D a la vez se cuelgan o se caen.
- Un comentario `//` pegado delante de código en una línea larga se come el resto de la línea: revisa después de editar con scripts.
- three.js no respeta `visible` al lanzar rayos: filtra a mano (`world.pick`).
- El texto que el jugador escribe se repite tal cual en el chat; las comprobaciones usan `parseNums` (`src/answer.js`).
- Si cambias la sal de los códigos de progreso (`SALT`), deja la anterior aceptada al importar (`SALT_OLD`).

## 9. Documentación

- `docs/diseno.md`: diseño completo (para entender el juego o rehacerlo).
- `docs/rehacer_con_ia.md`: plan y prompt para rehacerlo desde cero.
- `docs/historia_completa.txt`: la historia volcada (regenerar con `node tools/historia.mjs`).
- `docs/guia_profesor.md`, `docs/soluciones_profesor.md`, `docs/revision_fisica.md`.
