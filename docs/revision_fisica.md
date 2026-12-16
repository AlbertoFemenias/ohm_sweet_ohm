# Ohm Sweet Ohm · Revisión de la física

Esta lista recoge **todas las simplificaciones y valores orientativos** que usa el juego, capítulo a capítulo. Los textos completos de cada misión están en [`soluciones_profesor.md`](soluciones_profesor.md).

**Revisión hecha (1/12/2026).** Cada punto se ha comparado con el documento de diseño original (reglas de física, tabla de disparos, catálogo y valores por defecto) y con la normativa de referencia (ITC-BT-25 y ITC-BT-19, norma ATX). Lo marcado ✔ coincide con el diseño original o con la norma. Cambios hechos en esta revisión:

- Transporte: las pérdidas en el cable se presentan como pide el diseño original: en el cable caen V = I × R voltios y se pierde P = V × I.
- Cuerpo: se añade el valor con la piel seca (5.000 Ω o más), además del mojado (1.000 Ω), y se dice que son orientativos.
- Diferencial: el apunte dice «salta seguro con 30 mA» y que en la realidad puede saltar entre 15 y 30 mA.
- Tormenta: el foco mojado de la terraza es ahora una fuga de 50 mA, la avería que define el diseño original, en vez de una carcasa con fase.
- Placas: 400 o 450 Wp, como en el diseño original, y se explican los excedentes (0,05 €/kWh de ejemplo).
- Todos los precios llevan la etiqueta «precio de ejemplo».

Si en clase ves algo que prefieras de otra forma, apúntalo aquí y se cambia.

Reglas que se cumplen en todo el juego: la alterna se calcula como continua con 230 V; no salen VA en las cuentas, ni cos φ, ni raíz de 2; no hay cálculos con LED; las misiones de riesgo acaban en «cortar en el cuadro, comprobar y llamar a un electricista»; las pruebas peligrosas se hacen con un maniquí en simulación.

## Toda la casa

- ✔ Tensión 230 V, 50 Hz. Potencia contratada por defecto: 3,45 kW (se cambia en el modo profesor).
- ✔ Circuitos (ITC-BT-25): C1 alumbrado 10 A · 1,5 mm²; C2 enchufes 16 A · 2,5 mm²; C3 cocina y horno 25 A · 6 mm²; C4 lavadora y termo 20 A · 4 mm²; C5 baño y cocina 16 A · 2,5 mm².
- ✔ Corriente admisible de los cables (orientativa, solo para la temperatura simulada): 14, 20, 34, 26 y 20 A, algo por debajo de la ITC-BT-19 en tubo (≈ 15, 21, 36 y 27 A) para que la sobrecarga se note antes. No sale en ninguna pregunta.
- ✔ Potencias de los aparatos (de ejemplo; algunas misiones las varían): luces 9 W, router 10 W, tele 150 W, PC 500 W, monitor 40 W, estufa 2.000 W, radiador 1.800 W, calefactor 1.500 W, nevera 200 W, microondas 900 W, hervidor 2.000 W, horno 2.200 W, vitro 2.800 W, secador 1.900 W, lavadora 2.000 W, termo 1.500 W.
- ✔ El tiempo: 1 s real = 1 min de juego (R lo acelera × 5).

## Prólogo y capítulo 1 · Electricidad y magnitudes

- ✔ Electricidad = movimiento de electrones; circuito abierto y cerrado; conductores (metales) y aislantes (plástico, goma, madera seca).
- ✔ Analogía del agua: tensión = desnivel o empuje, corriente = caudal, resistencia = estrechamiento, potencia = rapidez del trabajo. (Sin analogías de taxi.)
- ✔ Sentido convencional (+ → −) frente al real de los electrones (− → +).
- ✔ Polímetro: continuidad pita por debajo de 30 Ω; fusible del borne A que se funde si se mide tensión en ese borne; «Err» al medir Ω con tensión.

## Capítulo 2 · Ley de Ohm

- ✔ Pilas con resistencia interna (0,2 a 1 Ω): la tensión medida baja un poco con carga.
- ✔ Serie: R1 + R2. Paralelo: R1 × R2 ÷ (R1 + R2). Pilas en serie suman tensión; en paralelo, misma tensión y más duración.

## Capítulo 3 · Tu casa por dentro

- ✔ 50 Hz = 100 cambios de sentido por segundo.
- ✔ Valor eficaz sin raíz de 2: el pico es «unos 325 V» y 230 V de alterna calientan igual que 230 V de continua (puzzle de las dos estufas).
- ✔ Transporte: pérdidas = I × I × R. Tensiones a elegir: 230 V, 1, 5, 20 y 66 kV; objetivo, perder menos del 1 %. Resistencia de la línea, 2 a 8 Ω.
- ✔ Camino: central → alta tensión → transformador del barrio → caja general → contador → cuadro → enchufe. Fase y neutro presentados aquí.

## Capítulo 4 · Los vecinos llaman

- ✔ Energía = potencia × tiempo; W frente a Wh; lecturas del contador (real frente a estimada).
- ✔ Contador (ICP): corta tras 5 min por encima de la contratada y se rearma 1 min después si la carga ya no la supera. (Simplificación del comportamiento real.)
- ✔ Término de potencia: 0,10 € por kW y día (ejemplo). Subir de 3,45 a 5,75 kW: 2,3 × 0,10 × 30 = 6,90 € al mes.

## Capítulo 5 · Fuente ATX

- ✔ Conector de 24 pines: pines y colores según ATX (3,3 V naranja, 5 V rojo, 12 V amarillo, 5VSB morado, PS_ON verde, PWR_OK gris, −12 V azul, pin 20 sin conectar).
- ✔ Tolerancia ±5 %. La fuente averiada tiene un raíl entre un 8 % y un 13 % por debajo.
- ✔ Margen al elegir fuente: +30 %. Rendimiento 80 PLUS Gold: 90 % (orientativo).
- ✔ Se mide solo con probador, sin abrir la fuente y sin el truco del clip.

## Capítulo 6 · El cuadro

- ✔ Parte térmica del PIA, según la tabla del diseño original: hasta 1,13 In, nunca; entre 1,13 y 1,45 In, entre 30 y 20 min; por encima de 1,45 In, entre 10 y 1 min (10 × (1,45 ÷ r)², mínimo 1).
- ✔ Parte magnética: salta al instante desde 10 In (curva C simplificada).
- ✔ Temperatura del cable con constante de tiempo de 8 min.

## Capítulo 7 · Lo que te puede matar

- ✔ Diferencial: salta seguro con 30 mA (en la realidad, entre 15 y 30 mA); fuga = va − vuelve. Fugas normales: tele 0,5 mA, PC 1, nevera 1, lavadora 1,5 (orientativas).
- ✔ Las preguntas de «¿salta?» usan fugas ≤ 15 mA o ≥ 40 mA, lejos del umbral.
- ✔ Resistencia del cuerpo (orientativa): 1.000 Ω mojado y 5.000 Ω o más seco. Mojado, con 230 V: 230 mA.
- ✔ Tierra del edificio: 20 a 80 Ω.
- ✔ La trampa: tocando fase y neutro aislado del suelo, el ID no salta; tampoco el PIA.
- ✔ Colores: fase marrón (o negro o gris), neutro azul, tierra verde y amarillo.
- ✔ Orden: cortar en el cuadro → nota en el cuadro → comprobar con buscapolos → trabajar o llamar al electricista.

## Capítulo 8 · SAI

- ✔ Solo se usan los W; la etiqueta dice «600 VA / 360 W» y los VA no entran en las cuentas.
- ✔ Baterías de 12 V y 7 o 9 Ah; en serie suman tensión. Wh = V × Ah.
- ✔ Rendimiento del inversor: 85 %. Autonomía = Wh × 0,85 ÷ W × 60 min (la del juego cuadra exactamente con la fórmula).
- ✔ Tipos: off-line, interactivo y online (doble conversión).

## Capítulo 9 · Placas

- ✔ Unos 30 V por placa; placas de 400 o 450 Wp. Excedentes a 0,05 €/kWh (ejemplo), explicados en el apunte.
- ✔ kWh al día = kWp × horas de sol. 3,5 h por defecto (zona nublada; 4,5 en una media y 5 en una muy soleada). Configurable en el modo profesor.
- ✔ Ahorro = kWh × 365 × precio, suponiendo que todo se consume en casa (simplificación).
- ✔ Curva de producción en campana de 8:00 a 20:00; cero de noche.

## Final

- ✔ Examen: 10 pruebas sin pistas; notas por número de fallos (0 Sobresaliente; 1-2 Notable; 3-4 Bien; 5+ Aprobado).
- ✔ Tormenta: SAI de 108 Wh con router, grabadora y tele (< 45 min); sin la tele, > 45 min. Foco mojado de la terraza con una fuga de 50 mA → salta el ID; se busca subiendo los PIA uno a uno.
