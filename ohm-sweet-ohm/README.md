# Ohm Sweet Ohm ⚡

**Un videojuego 3D de navegador para aprender electricidad desde cero: la de tu casa y la de la fuente de alimentación de tu PC.**

▶ **Jugar:** https://albertofemenias.github.io/ohm_sweet_ohm/ (enlace corto: https://tinyurl.com/23ehx6ul) (no hace falta instalar nada: funciona en el navegador, también sin conexión si descargas el HTML)

![El piso 3D: la habitación gamer con el cuadro eléctrico en pantalla](docs/img/piso.jpg)

Acabas de mudarte a un bloque de pisos y no sabes ni qué es un electrón. Lola, la electricista del bloque, te toma como aprendiz. Misión a misión aprendes a usar el polímetro, la ley de Ohm, el cuadro eléctrico (magnetotérmicos y diferencial), la factura de la luz, la fuente ATX del PC, la seguridad eléctrica, el SAI y las placas solares. Al final hay un examen práctico, una noche de tormenta que resuelves sin ayuda y un diploma en PDF.

Está en **español** y pensado para quien empieza: estudiantes de electricidad, informática o tecnología, profesorado que busque un recurso para clase, o cualquiera con curiosidad.

## Qué tiene

- **32 misiones** en 11 capítulos, con una historia y personajes (vecinos que te escriben por el móvil con problemas reales: «se va la luz al poner la lavadora», «¿qué fuente me compro?»).
- **Un piso en 3D** que recorres en primera persona, con aparatos que se encienden, un cuadro eléctrico que salta de verdad, contador y terraza.
- **Banco de trabajo 2D:** polímetro con puntas que se arrastran, montajes en serie y paralelo, probador de fuentes ATX, simulación del diferencial…
- **Cuaderno del electricista** con 54 conceptos explicados con dibujos, ejemplos resueltos y ejercicios con huecos. Incluye la calculadora **CATIO**.
- **Guía paso a paso (tecla G)** con plano del piso para quien se pierde, sin dar las soluciones.
- **Modelo eléctrico propio:** potencia, corriente por circuito, disparo de PIA por sobrecarga, diferencial de 30 mA, temperatura del cable, autonomía del SAI.
- **Seguridad ante todo:** el juego nunca anima a tocar 230 V. Las misiones de riesgo terminan en «cortar en el cuadro, comprobar y llamar a un electricista».
- **Modo profesor** (con contraseña): soluciones de cada alumno, precios y horas de sol configurables, desbloqueo de capítulos e informe en PDF.
- **Un solo archivo HTML** (~1 MB) con todo dentro: se abre con doble clic, se sube a una plataforma educativa o se publica en cualquier web.

| | |
|---|---|
| ![Menú por capítulos](docs/img/menu.jpg) | ![Chat con Lola en el móvil](docs/img/movil.jpg) |
| ![El cuadro eléctrico de frente](docs/img/cuadro.jpg) | ![Probador de fuentes ATX en el banco](docs/img/banco_atx.jpg) |
| ![Cuaderno del electricista](docs/img/cuaderno.jpg) | ![Simulación del diferencial con un maniquí](docs/img/banco_trampa.jpg) |

## Controles

| Tecla | Acción |
|---|---|
| W A S D / flechas + ratón | Moverse y mirar |
| E | Usar lo que apuntas (enchufar, encender, abrir el cuadro, el banco…) |
| Q | Leer la etiqueta de un aparato |
| T | Móvil (mensajes y preguntas) |
| N | Cuaderno · C calculadora |
| G | Guía paso a paso · H apunte de la misión |
| V | Visión eléctrica (el circuito de cada aparato) · F linterna · M música |
| P / Esc | Pausa |

## Contenidos

| Capítulo | Qué se aprende |
|---|---|
| Prólogo · Se fue la luz | Electricidad, electrones, circuito, conductores y aislantes |
| 1 · La caja de Lola | Tensión, corriente, resistencia, potencia, prefijos, el polímetro |
| 2 · La ley de Ohm | V = I × R, serie y paralelo, pilas, cortocircuito |
| 3 · Tu casa por dentro | Continua y alterna, 50 Hz, valor eficaz (230 V y el pico de 325 V), transporte en alta tensión, el cuadro |
| 4 · Los vecinos llaman | Potencia contratada, energía (kWh), la factura, el contador |
| 5 · El corazón del PC | Fuente ATX: raíles, PS_ON, 5VSB, tolerancias, conectores, eficiencia 80 PLUS |
| 6 · El cuadro | Circuitos C1–C5, sobrecarga, cortocircuito, PIA y sección del cable |
| 7 · Lo que te puede matar | Toma de tierra, efectos en el cuerpo, colores de los cables, diferencial |
| 8 · Que no se apague nunca | SAI: batería (Wh), autonomía, tipos y usos |
| 9 · Energía del sol | Placas solares, kWp y producción |
| Final · La noche de la tormenta | Examen práctico, misión sin ayuda, diploma |

Las cuentas de corriente alterna se hacen como en continua a 230 V (sin factor de potencia ni √2), que es el nivel de un primer curso. Las simplificaciones están listadas en [`docs/revision_fisica.md`](docs/revision_fisica.md).

## Para docentes

- [Guía del profesor](docs/guia_profesor.md): plan de sesiones, modo profesor, guardado del progreso y cómo recoger los diplomas.
- [Soluciones](docs/soluciones_profesor.md) de las 32 misiones (los números cambian para cada jugador; las suyas salen en el modo profesor).
- `dist/ohm_sweet_ohm_clase.html` es una versión que solo deja jugar hasta el capítulo 3, por si se quiere dejar el resto para clase.
- Como todo el juego funciona en el navegador, el modo profesor sirve para organizar la clase, no como medida de seguridad.

## Desarrollo

Requisitos: Node 20 o superior. Para las pruebas en navegador, Python 3 con Playwright (`pip install playwright && playwright install chromium`).

```bash
npm install
npm run build   # genera dist/index.html (completo) y dist/ohm_sweet_ohm_clase.html
npm test        # pruebas rápidas: currículo, 200 semillas, puzzles, calculadora, respuestas
python3 test/auto.py   # un autojugador juega las 32 misiones (≈ 8 min)
```

Todo el juego es JavaScript sin frameworks, con [three.js](https://threejs.org/) para el 3D y esbuild para empaquetarlo en un único HTML. Cada push a `main` lo publica en GitHub Pages con [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

- **Si quieres cambiar algo o seguir mejorándolo**, empieza por [`AGENTS.md`](AGENTS.md): mapa del código, reglas del proyecto, pruebas y trucos (sirve igual para personas que para asistentes de IA).
- **Si quieres rehacerlo desde cero** (por ejemplo, con una IA más potente), en [`docs/diseno.md`](docs/diseno.md) está el diseño completo y en [`docs/rehacer_con_ia.md`](docs/rehacer_con_ia.md) un plan y un prompt para hacerlo. La historia entera (diálogos, preguntas, pistas y apuntes) está volcada en [`docs/historia_completa.txt`](docs/historia_completa.txt).

## Créditos

- Hecho con la ayuda de Claude (Anthropic).
- Letra del cuaderno: [Comic Neue](https://comicneue.com/) (SIL Open Font License, ver `assets/fonts/LICENSE`).
- 3D: [three.js](https://threejs.org/) (MIT).
- Los precios de la luz son de ejemplo y se pueden cambiar en el modo profesor.

> ⚠️ Esto es un juego educativo. No habilita para trabajar en instalaciones eléctricas: para eso hacen falta la formación y la habilitación oficiales. Con 230 V no se juega.
