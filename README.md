# Cul de Watt ⚡

**Un juego 3D de navegador para aprender electricidad desde cero: la de tu casa y la de la fuente de tu PC.**

▶ **Jugar:** https://albertofemenias.github.io/cul-de-watt/

![La calle de noche](docs/img/portada.jpg)

Una calle sin salida se apaga entera cada noche a las 22:10. Hay cinco sospechosos, un gato y tú, que todavía no sabes qué es un voltio. Amparo, electricista jubilada, te enseña a medir. Con lo que aprendes en cada casa descartas a un vecino, hasta dar con la causa la noche del 31.

## Qué lo hace distinto

- **Se aprende montando.** Tiendes cables entre bornes en 3D y ves moverse los electrones. Debajo hay un simulador de circuitos de verdad, así que vale cualquier montaje que funcione.
- **Primero apuestas, luego compruebas.** «Si quito un cable, ¿qué hará la bombilla?». Equivocarse no resta: es la forma de aprenderlo.
- **La fuente del PC, por dentro.** La construyes por etapas (rectificar, filtrar, conmutar, regular) con un osciloscopio delante.
- **A 230 V no se toca un cable con corriente.** El juego no te deja, y para lo peligroso está Paco, el maniquí.

| | |
|---|---|
| ![Puente de diodos con osciloscopio](docs/img/puente.jpg) | ![Panel de 230 V](docs/img/panel.jpg) |
| ![Libreta con ejercicio](docs/img/libreta.jpg) | ![Mensajes de los vecinos](docs/img/movil.jpg) |

## Contenidos

| Capítulo | Qué se aprende |
|---|---|
| 0 · Las 22:10 | Circuito, conductores y aislantes, buscar una avería |
| 1 · Empuje, caudal y freno | Tensión, polímetro, ley de Ohm, LED, serie y paralelo |
| 2 · Detrás de la pared | Fase, neutro y tierra, conmutada, sobrecarga, sección del cable, cortocircuito |
| 3 · Lo que cuesta el pan | Potencia, potencia contratada, energía y factura |
| 4 · El portero que cuenta | Toma de tierra, diferencial y lo que no cubre, trabajar sin tensión |
| 5 · Cincuenta veces por segundo | Alterna, frecuencia, valor eficaz, transporte y transformadores |
| 6 · Dentro de la fuente | Puente de diodos, condensador, conmutación, líneas ATX, elegir fuente |
| 7 · La noche del 31 | Baterías, SAI y placas, localizar una fuga, instalación completa |

28 misiones, 28 páginas de libreta con ejercicios de números cambiantes, 16 líos de los vecinos por el móvil y un taller libre para montar lo que quieras.

## Para clase

Hay una [guía para docentes](docs/guia_docente.md). En resumen: las cuentas están en la libreta y en el móvil, no bloquean la historia y salen desglosadas por tema en el diploma.

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:5173, recompila al recargar
npm run build   # dist/index.html: un solo archivo, funciona sin conexión
npm test        # simulador contra cuentas a mano, las 28 misiones ganables, ejercicios
```

Cómo está hecho y cómo añadir misiones: [`AGENTS.md`](AGENTS.md). Simplificaciones de la física: [`docs/fisica.md`](docs/fisica.md).

## Créditos

Hecho con Claude (Anthropic). 3D con [three.js](https://threejs.org/) (MIT). Tipografías [Barlow](https://tribby.com/fonts/barlow/) y [DSEG](https://github.com/keshikan/DSEG) (SIL OFL, licencias en `assets/fonts`). Modelos, retratos, sonido y música se generan por código.

> ⚠️ Es un juego educativo. No habilita para trabajar en instalaciones eléctricas.
