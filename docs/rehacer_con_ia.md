# Rehacer Ohm Sweet Ohm desde cero con una IA

Este proyecto se hizo iterando con un asistente de IA. Si quieres rehacerlo con un modelo más potente (o cambiar mucho la tecnología: otro motor, móvil, multijugador…), esta es la forma de no perder nada de lo aprendido.

## Qué darle a la IA

1. **`docs/diseno.md`**: qué es el juego, contenidos, mecánicas, modelo eléctrico, estilo.
2. **`docs/historia_completa.txt`**: todos los textos (diálogos, preguntas, opciones, pistas, apuntes, consejos). Se regenera con `node tools/historia.mjs`.
3. **`AGENTS.md`**: reglas del proyecto (seguridad, pedagogía, formato de números) y las trampas que ya se pisaron.
4. **`src/nb_pages.js`**: el cuaderno (54 páginas con fórmulas, ejemplos y ejercicios ya revisados).
5. **`src/sim.js`**: el modelo eléctrico (curvas del PIA, diferencial, contador, SAI), que conviene reutilizar tal cual.
6. **`docs/revision_fisica.md`**: las simplificaciones aceptadas y los valores orientativos.
7. Opcional: el juego actual (`dist/index.html`) para jugarlo y comparar, y las capturas de `docs/img/`.

## Cómo pedirlo: por fases

Pedirlo todo de una vez sale peor. Funciona mejor por fases, comprobando cada una antes de seguir:

1. **Esqueleto:** motor, piso 3D andable, HUD, móvil, menú, guardado, un único HTML de salida, autojugador vacío y prueba de currículo.
2. **Modelo eléctrico** y cuadro con palancas, con pruebas de semillas.
3. **Motor de misiones** (pasos `msg`, `card`, `ask`, `goal`, `bench`…) y el prólogo + capítulo 1 completos.
4. **Banco de trabajo** y polímetro; capítulos 2 y 3.
5. **Cuaderno y calculadora**.
6. El resto de capítulos, de dos en dos, con el autojugador ganando cada misión.
7. **Final, diploma, modo profesor, guía paso a paso.**
8. **Pulido:** leer la historia entera volcada a texto, capturas de todas las misiones, revisar cada cuenta escrita, probar con teclado real.

En cada fase, pide que **pruebe el juego de verdad** (Playwright con Chromium, capturas, autojugador) y que lea el texto volcado, no solo que compile.

## Prompt de arranque

Copia esto como primer mensaje (ajusta la tecnología si quieres otra):

```text
Vas a construir «Ohm Sweet Ohm», un juego educativo 3D de navegador, en español de España,
para aprender electricidad doméstica y fuentes de alimentación de PC desde cero.

Te adjunto:
- docs/diseno.md: diseño completo (lee todo antes de empezar).
- docs/historia_completa.txt: todos los textos actuales; reutilízalos y mejóralos, sin perder contenidos.
- AGENTS.md: reglas que no se pueden romper y trampas conocidas.
- src/nb_pages.js y src/sim.js: cuaderno y modelo eléctrico ya revisados; reutilízalos.

Requisitos:
- Salida: un único archivo HTML autocontenido que funciona sin conexión (three.js + esbuild, o lo que propongas
  si justificas que es mejor), fluido en ordenadores modestos.
- Reglas de seguridad y pedagogía de AGENTS.md §4, sin excepciones: nunca animar a tocar 230 V; alterna
  calculada como continua a 230 V; diferencial de 30 mA con fugas ≤ 15 mA o ≥ 40 mA; precios «de ejemplo»;
  cuentas paso a paso con unidades; ningún concepto antes de su apunte (con prueba automática).
- Números al estilo español (coma decimal, punto de miles) en todo lo visible.
- Pruebas automáticas desde el principio: currículo, semillas de las cuentas, autojugador que gana
  todas las misiones, alcanzabilidad en el piso, texto en pantalla sin undefined/NaN.

Trabaja por fases (esqueleto → modelo eléctrico y cuadro → motor de misiones con prólogo y capítulo 1 →
banco y capítulos 2–3 → cuaderno y calculadora → resto de capítulos → final, diploma, modo profesor y guía →
pulido). Al terminar cada fase: compila, pasa las pruebas, haz capturas, juega lo nuevo con el autojugador
y enséñame el resultado antes de seguir.
```

## Ideas para una versión futura

- Versión táctil completa (móvil y tableta) con controles en pantalla.
- Más idiomas (los textos ya están separados por misión).
- Editor de misiones para docentes.
- Panel de clase: recoger el progreso de todo un grupo sin pasar archivos.
- Más contenidos: instalación trifásica, motores, domótica, recarga del coche eléctrico.
