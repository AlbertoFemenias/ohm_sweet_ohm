# Wattville ⚡

**Un juego 3D de navegador para aprender electricidad desde cero: la de tu casa y la de la fuente de tu PC.**

▶ **Jugar:** https://albertofemenias.github.io/cul-de-watt/

![Wattville](docs/img/portada.jpg)

Wattville se queda a oscuras cada noche a las 22:10. Amparo, la de la ferretería y electricista del pueblo, te aloja encima de la tienda y te enseña el oficio. Con lo que aprendes en cada sitio descartas a un sospechoso, hasta dar con la causa en Nochevieja.

## Qué tiene

- **Un valle para recorrer** a pie, en bici o en minimoto (que tendrás que arreglar tú): cuestas, río, lago con isla y faro, granja, camping y la presa de donde sale la corriente. Con mapa, minimapa y un menú que explica qué toca hacer.
- **Cosas que hacer por gusto:** un tren que da la vuelta al valle, noria, barcas, pesca, tres carreras con medallas, una recreativa, fútbol, 16 cromos de quienes descubrieron la electricidad, bazar, logros, radio y modo foto. Y guiños escondidos.
- **La ruta de la corriente:** seis paneles que siguen la electricidad desde la presa hasta la etiqueta de una fuente de PC.
- **Banco de reparación de fuentes:** nueve averías que se diagnostican midiendo, como en un taller de verdad.
- **28 misiones encadenadas.** Cada una existe porque el caso la necesita, y deja una pista en tu libreta.
- **7 avisos sueltos** en negocios: el letrero del cine, la parada de emergencia de la gasolinera, el robot de la escuela…
- **Circuitos de verdad.** Se cablea en 3D sobre un simulador, con polímetro, pinza y osciloscopio. Vale cualquier montaje que funcione.
- **Libreta y móvil dentro de la trama.** Para seguir hay que apuntar lo aprendido (un ejercicio con números cambiantes) y contestar a los vecinos: unas veces con una cuenta, otras deduciendo.
- **La fuente del PC, por dentro,** etapa a etapa.
- **Solo para ordenador:** hacen falta teclado y ratón o panel táctil.
- **A 230 V no se toca un cable con corriente.** El juego no te deja.

| | |
|---|---|
| ![En minimoto por la calle Mayor](docs/img/bici.jpg) | ![Puente de diodos con osciloscopio](docs/img/puente.jpg) |
| ![El tren llega al pueblo](docs/img/tren.jpg) | ![La feria del muelle](docs/img/feria.jpg) |
| ![Banco de reparación de fuentes](docs/img/pc.jpg) | ![Puente de diodos](docs/img/puente.jpg) |
| ![El tablero del caso](docs/img/caso.jpg) | ![Mapa del pueblo](docs/img/mapa.jpg) |

## Contenidos

| Capítulo | Qué se investiga | Qué se aprende |
|---|---|---|
| 0 · Las 22:10 | Qué palanca salta | Circuito, conductores y aislantes |
| 1 · Preparar la guardia | A quién se le va la luz primero | Tensión, polímetro, ley de Ohm, LED, serie y paralelo |
| 2 · Detrás de la pared | ¿Una avería en una casa? | Fase, neutro y tierra, sobrecarga, sección del cable, cortocircuito |
| 3 · Lo que cuesta el pan | ¿Demasiado consumo? | Potencia, energía y factura |
| 4 · El portero que cuenta | Qué es la palanca ancha | Toma de tierra, diferencial, trabajar sin tensión |
| 5 · Cincuenta veces por segundo | Qué se oye antes del corte | Alterna, valor eficaz, transporte |
| 6 · Dentro de la fuente | Qué grabó la cámara | Rectificar, filtrar, conmutar, líneas ATX, elegir fuente |
| 7 · La noche del 31 | Dónde está la fuga | Baterías, localizar averías, instalación completa |

El pueblo tiene aire americano, pero la electricidad es la de España: 230 V, magnetotérmicos y diferenciales.

## Para clase

[Guía para docentes](docs/guia_docente.md) · [Simplificaciones de la física](docs/fisica.md)

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # dist/index.html: un solo archivo, funciona sin conexión
npm test
```

Cómo está hecho y cómo añadir misiones: [`AGENTS.md`](AGENTS.md).

## Créditos

Hecho con Claude (Anthropic). 3D con [three.js](https://threejs.org/) (MIT). Tipografías [Barlow](https://tribby.com/fonts/barlow/) y [DSEG](https://github.com/keshikan/DSEG) (SIL OFL, licencias en `assets/fonts`). Modelos, retratos, sonido y música se generan por código.

> ⚠️ Es un juego educativo. No habilita para trabajar en instalaciones eléctricas.
