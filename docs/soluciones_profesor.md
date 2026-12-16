# Ohm Sweet Ohm · Soluciones para el profesor

Este archivo se genera con `node test/solutions.mjs` a partir de las misiones. Los números son **de ejemplo** (semilla 12345): cada alumno tiene los suyos. Para ver las soluciones exactas de un alumno, abre el juego en su ordenador, entra en el modo profesor (la contraseña no está en el repo) y mira el móvil: la solución sale debajo de cada pregunta. En el modo profesor también puedes saltar misiones y completar objetivos.

Precios de ejemplo por defecto: 0,15 €/kWh y 0,10 € por kW y día. Horas de sol: 3,5. Todo se cambia en el modo profesor.

**Cómo funciona cada misión.** El vecino escribe por WhatsApp (T). El alumno reúne los datos jugando (etiquetas con Q, pantalla del cuadro, contador, banco del taller) y se apuntan en la pizarra. Hasta tenerlos, no puede contestar, y los aparatos implicados están bloqueados hasta que predice. Cada fallo da una pista (salvo en el examen) y cuenta: 0 fallos, 3 estrellas; 1 o 2, 2 estrellas; más, 1.

**Examen final.** Sin pistas. Nota: 0 fallos, Sobresaliente; 1 o 2, Notable; 3 o 4, Bien; 5 o más, Aprobado.


## Prólogo · Se fue la luz

_La llamada_

### 50 · Se fue la luz

**Quién:** Lola · **Enseña:** Electricidad, Electrón, Circuito cerrado y abierto, Conductores y aislantes

**Apunte «La electricidad»:** Todo está hecho de átomos, y en los átomos hay unas partículas diminutas con carga negativa: los electrones . En los metales, algunos electrones están «sueltos» y pueden ir de un átomo a otro. Cuando muchos se mueven a la vez en la misma dirección, eso es la electricidad . Para que se muevan hace falta un camino completo, de ida y vuelta: un circuito cerrado . Si el camino se corta en algún punto (un interruptor apagado, un cable suelto), el circuito está abierto y todo se para. Los materiales que dejan pasar la electricidad son conductores (los metales). Los que casi no la dejan pasar son aislantes (plástico, goma, madera seca).

**En el juego:** Prueba el interruptor del salón (E junto a la puerta): ¿se enciende la luz? → Ve al banco del lavadero (E) y arregla la linterna vieja → En el banco: prueba los 6 materiales en el hueco del circuito → Comprueba que la luz del salón funciona

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Con la pila puesta y el interruptor encendido, la linterna seguía apagada. ¿Por qué? | Un cable suelto dejaba el circuito abierto, sin camino de vuelta |
| Cuando la bombilla luce, ¿qué se mueve por dentro de los cables? | Electrones: partículas diminutas con carga negativa |
| Entonces, ¿por qué los cables llevan cobre por dentro y plástico por fuera? | El cobre conduce la electricidad y el plástico, aislante, nos protege |
| Para terminar: ¿qué hace de verdad un interruptor? | Abre o cierra el camino por el que circulan los electrones |

🦺 **En la vida real:** Si se va la luz en todo el bloque, no es cosa de tu casa: no toques nada en la calle ni en el portal y llama al teléfono de averías de la compañía distribuidora.

## Capítulo 1 · La caja de Lola

_La mentora_

### 51 · Las magnitudes

**Quién:** Lola · **Enseña:** Tensión (V), Corriente (A), Resistencia (Ω), Potencia (W), Prefijos m y k, Sentido de la corriente

**Apunte «Las cuatro magnitudes»:** Imagina el agua que baja por una tubería: Tensión (V, voltios) : el empuje, como la diferencia de altura que hace bajar el agua. Una pila da 1,5 V; el enchufe, 230 V. Corriente (A, amperios) : cuánta electricidad pasa cada segundo, como el caudal de agua. Resistencia (Ω, ohmios) : lo que frena el paso, como un estrechamiento de la tubería. Potencia (W, vatios) : la rapidez con la que un aparato hace su trabajo (calentar, iluminar…). Se calcula P = V × I . Prefijos : kilo (k) = mil, así que 1 kW = 1.000 W. Mili (m) = milésima, así que 1 A = 1.000 mA. Sentido: en los dibujos, la corriente sale del + y vuelve por el −. Los electrones van al revés, del − al +.

**Datos de la pizarra:** Potencia router wifi · Potencia tele · Potencia hervidor · Amperios del C5 con el hervidor

**En el juego:** (objetivo variable) → Enciende el hervidor y apunta los amperios del C5 en la pantalla del cuadro (E) → Apaga el hervidor

**Ejercicio del cuaderno («Potencia (W)»):** Un microondas de 1.150 W enchufado en casa. ¿Qué corriente pide? → huecos: 1150 · 230 · 5

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Cuántos kW son los vatios del hervidor? | 2 kW (±2 %) |
| De los tres, ¿cuál hace su trabajo más deprisa, es decir, tiene más potencia? | El hervidor |
| La tensión de casa es 230 V. Multiplica 230 × los amperios que has medido: ¿cuántos vatios salen? | Depende de lo que mida el alumno · P = V × I 230 × lo que marca el C5. |
| El cargador del móvil pone «salida 5 V ⎓ 2.400 mA». ¿Cuántos amperios son? | 2,4 A |
| En los dibujos, la corriente sale del + de la pila y vuelve por el −. ¿Hacia dónde se mueven de verdad los electrones? | Al revés: del − al + |
| Si la tensión es el empuje del agua, ¿qué es la corriente? | Lo que pasa cada segundo, como el caudal de una tubería |

🦺 **En la vida real:** Los amperios de casa se miden en la pantalla del cuadro o con pinzas profesionales. Nunca metas nada en un enchufe para medir.

### 21 · El polímetro de Lola

**Quién:** Lola · **Enseña:** Polímetro

**Apunte «El polímetro»:** La punta negra va siempre al borne COM . La roja , al borne VΩ para medir tensión o resistencia, y al borne A solo para medir corriente. Tensión (V⎓) : las puntas se ponen a los dos lados de lo que mides. Si salen en negativo, las tienes al revés. Resistencia (Ω) : siempre sin tensión . El polímetro mete su propia corriente pequeñita para medir. Ojo: con la roja en el borne A, el polímetro es casi un cable. Si lo pones así sobre una pila, haces un cortocircuito y se funde su fusible.

**Datos de la pizarra:** Tensión de la pila AA · Tensión de la batería · Resistencia R1

**En el juego:** Calentamiento en el taller del lavadero (E en el banco): cierra el circuito de las dos placas → En el banco del lavadero (E): mide la pila, la batería y la resistencia

**Ejercicio del cuaderno («Polímetro»):** Completa las reglas del polímetro. → huecos: COM · VΩ · al revés

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Si mides la pila con las puntas al revés (roja al −), ¿qué marca el polímetro? | −1,53 V: lo mismo pero en negativo |
| ¿Por qué la resistencia se mide siempre SIN tensión? | El polímetro mide con su propia corriente y una tensión de fuera falsea el dato |
| Repaso 1/3 · ¿Cuántos vatios son 1,5 kW? | 1.500 W (±2 %) |
| Repaso 2/3 · ¿En qué se mide la resistencia? | En ohmios (Ω) |
| Repaso 3/3 · Para medir la tensión de una pila, ¿dónde va la punta negra? | En el borne COM del polímetro y en el − de la pila |

🦺 **En la vida real:** Con el polímetro, primero se elige la magnitud y luego se ponen las puntas. Y nunca se mide resistencia ni corriente en un enchufe de 230 V.

## Capítulo 2 · La ley de Ohm

_Primeras pruebas_

### 22 · La ley de Ohm

**Quién:** Lola · **Enseña:** Ley de Ohm, Medir corriente

**Apunte «La ley de Ohm»:** La corriente que pasa por una resistencia depende de la tensión que le pones y de lo que se opone ella: I = V ÷ R (y también V = I × R , R = V ÷ I ). Con V en voltios y R en ohmios, I sale en amperios . Para pasar a miliamperios, × 1.000. La corriente se mide en serie : hay que abrir el circuito y que la corriente pase por dentro del polímetro (punta roja en el borne A). El interruptor abierto es el sitio perfecto.

**Datos de la pizarra:** Tensión de la batería · Resistencia R · Corriente medida

**En el juego:** En el taller: mide la tensión de la batería y la resistencia R (con el interruptor abierto) → En el taller: deja el interruptor abierto y cierra el hueco con el polímetro en A para medir la corriente

**Ejercicio del cuaderno («Ley de Ohm»):** Una resistencia de 100 Ω conectada a una pila de 4,5 V. ¿Qué corriente pasa? → huecos: 4,5 · 100 · 0,045 · 45

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Cuántos miliamperios (mA) pasarán cuando cierres el interruptor? | 27,3 mA (±2 %) |
| Si cambias la resistencia por otra del doble de ohmios, con la misma batería, ¿qué pasa con la corriente? | Se reduce a la mitad |
| Una resistencia tiene 12 V entre sus patas y por ella pasan 0,5 A. ¿Cuántos ohmios tiene? | 24 Ω (±2 %) |

🦺 **En la vida real:** La ley de Ohm vale también en casa, pero allí solo se mide con equipos y formación adecuados. Las prácticas, con pilas y baterías pequeñas.

### 23 · Resistencias en serie y en paralelo

**Quién:** Lola · **Enseña:** Resistencias en serie, Resistencias en paralelo

**Apunte «Serie y paralelo»:** En serie (una detrás de otra) la corriente tiene que atravesar las dos: las resistencias se suman. R = R1 + R2 En serie con tres o más, igual: R = R1 + R2 + R3 + … En paralelo (una al lado de otra) la corriente tiene varios caminos: la resistencia total baja, y siempre es menor que la más pequeña. La fórmula general, para las que sean, suma las inversas : 1/R = 1/R1 + 1/R2 + 1/R3 + … y al final se da la vuelta: R = 1 ÷ (lo que salga). Ejemplo: 300 Ω y 600 Ω en paralelo → 1/300 + 1/600 = 0,005, y 1 ÷ 0,005 = 200 Ω. Atajo solo para dos resistencias: R = R1 × R2 ÷ (R1 + R2). Con tres o más, usa la general. Los enchufes de casa están en paralelo: cada aparato recibe sus 230 V aunque enciendas otros.

**Datos de la pizarra:** R1 · R2 · En serie (medida) · En paralelo (medida)

**En el juego:** En el taller: mide R1 y R2 sueltas → En el taller: pon las resistencias en serie y mide la total → En el taller: pon las resistencias en paralelo y mide la total

**Ejercicio del cuaderno («Resistencias en paralelo»):** Dos resistencias de 200 Ω en paralelo. → huecos: 400 · 100 · menor

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Si las pones en serie, ¿cuántos ohmios medirás entre los extremos? | 1.970 Ω (±2 %) |
| ¿Y en paralelo? ¿Cuántos ohmios medirás? | 357,9 Ω (±2 %) |
| Y si fueran tres resistencias en paralelo, de 300 Ω, 600 Ω y 600 Ω, ¿cuánto darían? | 150 Ω (±2 %) |
| En paralelo, la resistencia total siempre es… | Menor que la más pequeña |

🦺 **En la vida real:** En casa todos los aparatos están en paralelo: por eso, cuantos más enciendes, más corriente total pasa por el cable que los alimenta.

### 24 · Pilas en serie y en paralelo

**Quién:** Lola · **Enseña:** Pilas en serie y en paralelo, Cortocircuito

**Apunte «Pilas y baterías»:** En serie (el + de una con el − de la siguiente) las tensiones se suman: dos pilas de 1,5 V dan 3 V. En paralelo (los + juntos y los − juntos) la tensión es la de una sola pila, pero duran más: tienen más capacidad. Una pila al revés en serie resta. Y una al revés en paralelo es un cortocircuito entre las dos pilas: se calientan muchísimo.

**Datos de la pizarra:** Dos pilas en serie · Dos pilas en paralelo · En serie con una al revés

**En el juego:** En el taller: pon las pilas para que el mando reciba unos 3 V y mídelo → En el taller: pon las pilas en paralelo y mide

**Ejercicio del cuaderno («Pilas en serie y en paralelo»):** Tres pilas de 1,5 V. → huecos: 4,5 · 1,5 · más

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Si pones las dos pilas en paralelo, ¿qué tensión darán? | 1,60 V (±2 %) |
| Un patinete eléctrico lleva 13 celdas de 3,6 V en serie. ¿Qué tensión tiene su batería? | 46,8 V (±2 %) |
| ¿Para qué sirve poner pilas en paralelo? | Misma tensión, pero duran más (más capacidad) |
| Repaso 1/3 · Una bombilla de linterna de 6 Ω se conecta a 3 V. ¿Cuántos amperios pasan? | 0,5 A (±2 %) |
| Repaso 2/3 · Dos resistencias de 100 Ω en paralelo, ¿cuánto dan? | 50 Ω |
| Repaso 3/3 · Pones 4 pilas de 1,5 V en serie. ¿Qué tensión tienes? | 6 V |

🦺 **En la vida real:** No mezcles pilas nuevas con viejas ni de distintos tipos, y nunca las pongas en cortocircuito: se calientan y pueden reventar. Las gastadas, al contenedor de pilas.

## Capítulo 3 · Tu casa por dentro

_Cruzar el umbral_

### 3 · Mi primo dice que el enchufe y la pila son lo mismo

**Quién:** Iker · **Enseña:** Corriente continua (⎓), Corriente alterna (~), 50 Hz

**Apunte «Continua y alterna»:** Continua (⎓) : la tensión empuja siempre en el mismo sentido. La dan las pilas, las baterías, el USB y las placas solares. Alterna (~) : la tensión cambia de sentido una y otra vez; los electrones van y vienen. Es la del enchufe: 230 V y 50 Hz . Frecuencia (Hz, hercios) : cuántos vaivenes completos hay en un segundo. 50 Hz son 50 vaivenes por segundo, y en cada uno la corriente cambia de sentido 2 veces. Muchos aparatos (móvil, PC, LED) por dentro funcionan con continua: su cargador o su fuente convierte la alterna del enchufe en continua.

**Datos de la pizarra:** Potencia cargador de móvil

**En el juego:** En el banco del lavadero: clasifica cada cosa en continua o alterna → (objetivo variable)

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Entonces, ¿en qué se diferencian la pila y el enchufe? | La pila da continua; el enchufe, alterna de 230 V que cambia de sentido |
| El enchufe es de 50 Hz: hace 50 vaivenes completos cada segundo, y en cada vaivén la corriente cambia de sentido 2 veces. ¿Cuántas veces cambia de sentido en un segundo? | 100 veces (exacta) |
| Mira la etiqueta del cargador. ¿Qué hace? | Entra alterna de 230 V y sale continua de 5 V |
| ¿Por qué el polímetro tiene dos posiciones distintas, V⎓ y V~? | Una mide continua (pilas) y otra alterna (enchufes) |

🦺 **En la vida real:** Nunca metas nada en los agujeros de un enchufe. En clase se miden pilas y baterías pequeñas; el enchufe de 230 V, no.

### 4 · El técnico de la tele dijo 325 V

**Quién:** Abuela Maruja · **Enseña:** 230 V eficaces

**Apunte «230 V o 325 V»:** La alterna no se queda quieta: sube hasta un pico de unos 325 V , baja a 0, se va al otro lado y vuelve, 50 veces por segundo. Como casi nunca está en el pico, una estufa enchufada no calienta como con 325 V: calienta igual que con 230 V de continua . Ese 230 es el valor eficaz . El valor eficaz es el que pone en las etiquetas, el que miden los polímetros en V~ y el que usamos en todas las cuentas de casa.

**Datos de la pizarra:** Potencia tele · Continua que calienta igual que el enchufe

**En el juego:** (objetivo variable) → En el banco: iguala el calor de las dos estufas

**Ejercicio del cuaderno («230 V eficaces»):** Completa lo que llega por el enchufe. → huecos: 325 · 230 · eficaz

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Qué tensión pone en la etiqueta de la tele? | 230 V~ |
| ¿Con cuántos voltios de continua calienta igual que el enchufe? | 230,000 V (±2 %) |
| Entonces, ¿qué son los 325 V del técnico? | El pico: el punto más alto de cada vaivén |
| Para las cuentas de casa (P = V × I), ¿qué tensión usamos? | 230 V, el valor eficaz |
| Una estufa pone «230 V~ · 3.450 W». ¿Cuántos amperios pasan? | 15,00 A (±2 %) |

🦺 **En la vida real:** Los 230 V de casa son peligrosos aunque «solo» sean 230. Medir en un enchufe es cosa de profesionales con el equipo adecuado.

### 5 · La guerra de las corrientes

**Quién:** Lola · **Enseña:** Transporte en alta tensión, De la central a tu casa

**Apunte «De la central a tu enchufe»:** Los cables, por buenos que sean, tienen algo de resistencia. Ya lo sabes: en el cable caen V = I × R voltios, y la potencia que se pierde calentándolo es P = V × I , es decir, I × I × R . Crece muchísimo con la corriente: el doble de corriente, cuatro veces más pérdidas. Por eso la electricidad viaja en alta tensión : para la misma potencia (P = V × I), si la tensión es muy alta, la corriente es pequeña y casi no se pierde nada. El transformador sube y baja la tensión de la alterna. Camino: central → alta tensión → transformador del barrio → caja general del edificio → contador → cuadro → enchufes. A cada enchufe llegan dos cables: la fase , que trae la tensión, y el neutro , por el que vuelve la corriente. (Y un tercero, la tierra, que verás más adelante.)

**Datos de la pizarra:** Pérdidas con 230 V · Tensión de transporte que lo consigue

**En el juego:** En el banco: lleva 100 kW de la central al pueblo perdiendo menos de 1.000 W → En el pasillo: lee el contador (E) y abre el cuadro (E)

**Ejercicio del cuaderno («Transporte en alta tensión»):** Un cable de 1 Ω lleva primero 20 A y luego 2 A. → huecos: 400 · 4 · 100

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Para llevar 100 kW a 230 V, ¿cuánta corriente tendría que ir por la línea? | 435 A (±2 %) |
| ¿Por qué la electricidad viaja por el campo en alta tensión? | Misma potencia con menos corriente: los cables casi no se calientan |
| Ordena el camino de la electricidad desde la central hasta tu enchufe. | Central eléctrica > Línea de alta tensión > Transformador del barrio > Contador de tu casa > Cuadro de tu casa > Enchufe |
| Al enchufe llegan dos cables. ¿Cuáles son? | La fase, que trae la tensión, y el neutro, por donde vuelve |
| ¿Quién ganó la guerra de las corrientes y por qué? | La alterna, porque con transformadores se sube y se baja de tensión |

🦺 **En la vida real:** Las líneas de alta tensión y los transformadores son peligrosísimos incluso sin tocarlos: no te acerques, no vueles cometas ni drones cerca y nunca subas a una torre.

### 0 · A prueba tu cuadro

**Quién:** Lola · **Enseña:** El cuadro eléctrico, Potencia contratada

**Apunte «Tu cuadro y tu contador»:** El contador corta si pides más potencia de la contratada durante un rato (aquí, 5,75 kW durante más de 5 minutos). Se rearma solo cuando ya no ve tanta carga. En el cuadro: el IGA es el interruptor general. El ID (diferencial) protege a las personas : salta si hay una fuga de 30 mA. Los PIA (C1 a C5) protegen los cables de cada circuito. Mantén pulsada la tecla R para que el tiempo vaya 5 veces más rápido.

**En el juego:** 

**Ejercicio del cuaderno («Potencia contratada»):** Una casa con 4,6 kW contratados. → huecos: 4600 · 20

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Si hay una fuga de corriente que podría pasar por una persona, ¿qué la protege? | El diferencial (ID), que salta con 30 mA de fuga |
| Repaso 1/3 · El enchufe de casa da… | Alterna de 230 V y 50 Hz |
| Repaso 2/3 · ¿Por qué la electricidad viaja en alta tensión? | Para que, con menos corriente, se pierda menos en los cables |
| Repaso 3/3 · Un horno pone «230 V~ · 2.300 W». ¿Cuántos amperios pasan? | 10 A (±2 %) |

🦺 **En la vida real:** En casa de verdad no se juega con el cuadro: el botón T del diferencial sí se puede pulsar para probarlo, pero si algo salta y no sabes por qué, llama a un electricista.

## Capítulo 4 · Los vecinos llaman

_Aliados_

### 1 · El secador de la abuela

**Quién:** Abuela Maruja · **Enseña:** Energía (kWh)

**Apunte «Potencia y energía»:** Potencia es la rapidez con la que un aparato hace un trabajo. Se mide en vatios (W): 1 W = 1 V × 1 A. Por eso P = V × I , y en casa I = P ÷ 230 . Energía es la capacidad de hacer un trabajo . El contador mide la energía y eso es lo que pagas (además de la potencia contratada): E = P × t , en kWh si pones la potencia en kW y el tiempo en horas. Como con un coche: km recorridos = km/h × horas. La potencia es la «velocidad» y la energía, los «km».

**Datos de la pizarra:** Potencia secador · Corriente del C5 (medida en el cuadro) · Uso del secador

**En el juego:** (objetivo variable) → Enciende el secador y apunta la corriente del C5 (E en la pantalla del cuadro) → Apaga el secador

**Ejercicio del cuaderno («Energía (kWh)»):** Un horno de 2.000 W encendido 45 minutos. → huecos: 2 · 0,75 · 1,5

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Y cuántos amperios gasta? No lo enciendas todavía, que me da cosa 😅 | 8,26 A (±2 %) |
| Entonces, ¿cuánta energía gasta en una semana? En kWh, que es lo que viene en la factura. Redondea a 2 decimales. | 2,22 kWh (±3 %) |
| Oye, y si lo uso el doble de tiempo, ¿gasta el doble de potencia? | No: sigue con 1.900 W; lo que se dobla son los kWh |

🦺 **En la vida real:** El secador, siempre lejos del agua de la bañera y del lavabo. Y si el cable se ve pelado o se calienta, al punto limpio.

### 2 · ¿Por qué la factura es tan alta?

**Quién:** Mamá · **Enseña:** W frente a Wh, La factura

**Apunte «W frente a Wh»:** Los W (vatios) son potencia : la rapidez con la que el aparato gasta energía. Los Wh y kWh son energía : lo que marca el contador y lo que pagas. E (kWh) = P (kW) × t (h) y luego € = kWh × precio . Un aparato con mucha potencia que funciona poco rato puede gastar menos que uno flojito que está encendido todo el día. ¡Hay que multiplicar! Precio de ejemplo: 0,15 €/kWh.

**Datos de la pizarra:** Potencia nevera · Potencia hervidor · Potencia tele · Potencia router wifi · Potencia estufa · Horas de uso al día · Contador al empezar · Contador 1 h después

**En el juego:** (objetivo variable) → Lee el contador (E sobre el contador del pasillo) → Enciende la estufa del dormitorio y deja pasar 1 hora de juego (mantén R para ir más rápido) → Vuelve a leer el contador → Apaga la estufa

**Ejercicio del cuaderno («W frente a Wh»):** Una tele de 100 W encendida 5 horas. → huecos: 100 · W · 500 · 0,5

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Ordénalos de MÁS a MENOS energía gastada al mes. | Estufa > Nevera > Tele > Hervidor > Router |
| ¿Cuántos kWh ha gastado la casa en esa hora? Resta las dos lecturas del contador. | Depende de lo que mida el alumno · Lectura de después menos lectura de antes. Sale un poco más que la estufa sola: la nevera, el router y las luces también gastan. |
| ¿Y cuánto nos cuesta la estufa al mes (30 días) con 4 h al día? Precio de ejemplo: 0,15 €/kWh. | 28,80 € (±0,01 €) |
| La etiqueta de la estufa pone 1.600 W. ¿Qué significa? | Que es su potencia: si está encendida 1 hora, gasta 1.600 Wh, es decir, 1,6 kWh |

🦺 **En la vida real:** Las estufas son de lo que más gasta en casa. Ahorrar de verdad es cerrar puertas, bajar persianas por la noche y no dejarla encendida en una habitación vacía.

### 7 · La lectura del contador

**Quién:** Mamá · **Enseña:** El contador

**Apunte «El contador»:** El contador va sumando sin parar la energía que gasta la casa, en kWh, desde que se instaló. Para saber lo gastado en un mes se restan dos lecturas: lectura de ahora − lectura anterior . En su pantalla también sale la potencia que pide la casa en este momento, en kW. Si enciendes algo, sube. Si nadie lee el contador, la compañía pone una lectura estimada (inventada según otros meses). Puedes mandarles la lectura real para que corrijan la factura.

**Datos de la pizarra:** Lectura anterior (factura) · Lectura actual estimada (factura) · Lectura real del contador · Potencia que marca el contador

**En el juego:** Lee el contador del pasillo (E) → Enciende el hervidor de la cocina y vuelve a leer el contador → Apaga el hervidor

**Ejercicio del cuaderno («El contador»):** El día 1 el contador marcaba 7.250,4 kWh y el día 30, 7.512,9 kWh. → huecos: 262,5

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Cuántos kWh hemos gastado de verdad desde la lectura anterior? | Depende de lo que mida el alumno · Lectura real de ahora − lectura anterior. |
| A 0,15 €/kWh (precio de ejemplo), ¿cuántos euros de más nos cobrarían con la lectura estimada? | Depende de lo que mida el alumno · Primero los kWh de más: lectura estimada − lectura real. Después multiplica por 0,15 €/kWh. |
| Entonces, ¿qué hacemos? | Mandar a la compañía la lectura real del contador para que corrijan |
| En la pantalla del contador hay un número en kWh y otro en kW. ¿Qué es cada uno? | kWh: energía gastada desde que se instaló; kW: potencia de ahora |
| Si el mes que viene el contador pasa de 24.265 a 24.585 kWh, ¿cuánto pagaremos de energía a 0,15 €/kWh (precio de ejemplo)? | 48,00 € (±0,01 €) |

🦺 **En la vida real:** El contador es de la compañía y está precintado: se lee, pero no se abre ni se toca. Si una factura no cuadra, se reclama con una foto de la lectura.

### 8 · Se va la luz al poner la lavadora

**Quién:** Carmen (portera) · **Enseña:** — (práctica y repaso)

**Apunte «La potencia contratada»:** Con la compañía contratas una potencia máxima : los kW que tu casa puede pedir a la vez. Aquí, 3,45 kW. Si la pasas durante un rato (en el juego, más de 5 minutos), el contador corta la luz de toda la casa, aunque el cuadro esté todo arriba. Se rearma cuando la casa ya no pide tanto. Subir la potencia contratada cuesta dinero todos los meses: se paga por cada kW y cada día, se use o no. A veces sale mejor repartir : no encender a la vez los aparatos que más gastan.

**Datos de la pizarra:** Potencia lavadora · Potencia horno · Potencia contratada

**En el juego:** (objetivo variable) → Pon la lavadora (lavadero) y el horno (cocina) a la vez y espera (R acelera el tiempo) → Recupera la luz: apaga el horno y espera a que el contador se rearme con la lavadora en marcha

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Cuántos kW suman la lavadora y el horno juntos? | 4,4 kW (±2 %) |
| Con eso, más la nevera y las luces, ¿qué pasará si los pone a la vez? | Se pasa de los 3,45 kW y el contador corta a los pocos minutos |
| ¿Quién ha cortado la luz? | El contador: la casa pidió más potencia de la contratada |
| Para poder ponerlo todo a la vez, Carmen podría subir la potencia contratada de 3,45 a 5,75 kW. A 0,10 € por kW y día (precio de ejemplo), ¿cuántos euros más pagaría al mes (30 días)? | 6,90 € (±0,01 €) |
| Carmen solo junta lavadora y horno un par de veces por semana. ¿Qué le recomiendas? | No poner la lavadora mientras usa el horno: no cuesta nada |
| Repaso 1/3 · W y Wh: ¿cuál es potencia y cuál energía? | W es potencia (rapidez); Wh es energía (potencia × tiempo) |
| Repaso 2/3 · Una estufa de 2.000 W encendida 3 horas, ¿cuántos kWh gasta? | 6 kWh (±2 %) |
| Repaso 3/3 · Si la casa pide más de la potencia contratada durante un rato, ¿qué pasa? | Corta el contador |

🦺 **En la vida real:** La potencia contratada se cambia pidiéndolo a la comercializadora, y a veces hay que pagar un trámite. El contador es de la compañía: nunca se manipula ni se puentea.

## Capítulo 5 · El corazón del PC

_Nuevas habilidades_

### 6 · ¿Qué come mi PC?

**Quién:** Iker · **Enseña:** Fuente de alimentación ATX, Raíles de la fuente

**Apunte «La fuente de alimentación (ATX)»:** Las piezas del PC no pueden usar los 230 V de alterna del enchufe: necesitan continua y a tensiones bajas. La fuente de alimentación (fuente ATX) hace esa conversión. Da tres tensiones principales, los raíles : 12 V (amarillo) para lo que más consume, como la CPU, la gráfica, los ventiladores y los motores; 5 V (rojo) para USB y discos; y 3,3 V (naranja) para la memoria y los SSD M.2. Los vatios que pone en la fuente (por ejemplo, 750 W) son lo máximo que puede dar, no lo que gasta: el PC pide solo lo que necesita en cada momento.

**Datos de la pizarra:** Amperios del C2 con el PC encendido

**En el juego:** En el banco: lleva cada componente a su raíl de la fuente → Enciende el PC del dormitorio y apunta los amperios del C2 en la pantalla del cuadro (E) → Apaga el PC

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Qué hace la fuente de alimentación del PC? | Convierte la alterna de 230 V en continua de 12, 5 y 3,3 V |
| ¿Qué raíl alimenta lo que más consume, como la CPU y la gráfica? | 12 V |
| ¿Cuántos vatios pide de verdad? Multiplica 230 × los amperios del C2. | Depende de lo que mida el alumno · P = V × I. 230 × lo que marca el C2. Incluye también los 10 W del router, que va por el mismo circuito. |
| Entonces, ¿qué significan los 750 W de la fuente? | Lo máximo que puede dar; el PC pide solo lo que necesita |

🦺 **En la vida real:** Una fuente ATX no se abre nunca: por dentro tiene condensadores que guardan tensión peligrosa aunque esté desenchufada.

### 62 · El probador de fuentes

**Quién:** Iker · **Enseña:** PS_ON y PWR_OK, Tolerancia ±5 %

**Apunte «Probar una fuente ATX»:** El probador de fuentes se conecta al conector de 24 pines y deja medir cada cable con el polímetro, con la fuente cerrada. La punta negra va a un cable negro (masa). 5VSB (morado): 5 V que hay aunque el PC esté apagado , siempre que la fuente esté enchufada (y con su interruptor de atrás en I). Con ellos, la placa vigila el botón de encendido y, al pulsarlo, despierta a la fuente. Es el modo de espera o standby (SB). PS_ON (verde): cuando la placa lo une con masa (al pulsar el botón), la fuente enciende los raíles de 12, 5 y 3,3 V. El probador hace lo mismo. Tolerancia : la norma ATX admite ±5 %. Por ejemplo, el de 12 V vale entre 11,40 y 12,60 V. Si un raíl se sale, el PC se cuelga o se apaga solo.

**Datos de la pizarra:** 5VSB con el probador apagado · 12 V con el probador apagado · Raíl de 12 V · Raíl de 5 V · Raíl de 3,3 V

**En el juego:** En el banco: mide la fuente de Iker en el probador (negra siempre a un cable negro)

**Ejercicio del cuaderno («Tolerancia ±5 %»):** El raíl de 12 V de una fuente marca 11,70 V. → huecos: 0,6 · 11,4 · 12,6 · bien

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Con el probador apagado, solo el cable morado tenía tensión. ¿Por qué? | Es el 5VSB: 5 V de reposo para que la placa vigile el botón |
| ¿Qué hace el probador cuando lo enciendes? | Une el verde (PS_ON) a masa, como la placa al pulsar el botón |
| Con la tolerancia ATX de ±5 %, ¿entre qué valores tiene que estar el raíl de 5 V? | Entre 4,75 y 5,25 V |
| ¿Qué raíl de la fuente de Iker está fuera de tolerancia? | 12 V (amarillo) |
| ¿Cuántos voltios le faltan a ese raíl para llegar a sus 12 V? | Depende de lo que mida el alumno · Tensión nominal − tensión medida. |
| ¿Qué le dices a Iker? | Que cambie la fuente entera: está fuera de tolerancia y no se abre |

🦺 **En la vida real:** Las fuentes se prueban con un probador, sin abrirlas y sin trucos con clips. Por dentro guardan tensiones peligrosas aunque estén desenchufadas.

### 63 · Cada cable a su sitio

**Quién:** Iker · **Enseña:** Conectores ATX

**Apunte «Los conectores de la fuente»:** 24 pines (20+4) : el grande, a la placa base. Lleva todos los raíles, el 5VSB y el PS_ON. EPS 4+4 pines : a la CPU, arriba a la izquierda de la placa. 12 V. PCIe 6+2 pines : a la tarjeta gráfica. También 12 V. Se parece al EPS, pero no son iguales . SATA : plano y en forma de L, para discos y SSD SATA. Molex : antiguo, para ventiladores y aparatos viejos. Un conector bien elegido entra sin forzar. Si hay que apretar mucho, no es el suyo.

**En el juego:** En el banco: conecta cada cable de la fuente en su sitio

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Qué conector alimenta la CPU? | El EPS 4+4 pines |
| Un conector no entra a la primera. ¿Qué haces? | No forzar: mirar su forma y sus pines y buscar su sitio |
| El Molex no iba en ningún sitio. ¿Para qué sirve? | Conector antiguo, para ventiladores y aparatos viejos |
| ¿Qué tensión llevan sobre todo el EPS de la CPU y el PCIe de la gráfica? | 12 V |

🦺 **En la vida real:** Antes de conectar o desconectar nada dentro del PC, se apaga y se desenchufa de la pared.

### 64 · ¿Qué fuente compro?

**Quién:** Iker · **Enseña:** Eficiencia (80 PLUS)

**Apunte «Elegir una fuente»:** 1. Suma lo que consume cada pieza a tope. 2. Añade un 30 % de margen (× 1,3): la fuente trabaja más fresca y aguanta los picos. 3. Elige la primera fuente que llegue a esa cifra. Rendimiento : ninguna fuente convierte el 100 %. Una 80 PLUS Gold aprovecha un 90 %: para dar 450 W a las piezas, pide al enchufe 450 ÷ 0,9 = 500 W. Los 50 W que faltan se convierten en calor dentro de la fuente. Lo que pide al enchufe = lo que da a las piezas ÷ rendimiento.

**Datos de la pizarra:** CPU a tope · Gráfica a tope · Placa, RAM, discos y ventiladores · Amperios del C2 jugando

**En el juego:** Enciende el PC del dormitorio (está jugando) y apunta los amperios del C2 en el cuadro → Apaga el PC

**Ejercicio del cuaderno («Eficiencia (80 PLUS)»):** Un PC de 360 W con una fuente Bronze (85 %). → huecos: 0,85 · 424 · 64

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Cuántos vatios suman todas las piezas a tope? | 505 W (±2 %) |
| Con un 30 % de margen, ¿cuántos vatios debería poder dar la fuente? | 657 W (±2 %) |
| ¿Qué fuente le recomiendas? | 750 W |
| ¿Cuántos vatios pedirá la fuente al enchufe mientras juego? | 444 W (±2 %) |
| Multiplica 230 × los amperios del C2. ¿Cuántos vatios salen? | Depende de lo que mida el alumno · P = V × I. |
| La fuente pide al enchufe más vatios de los que da a las piezas. ¿Dónde van los que faltan? | Se vuelven calor dentro de la fuente: por eso lleva ventilador |
| Repaso 1/3 · ¿Qué raíl de la fuente usan los puertos USB? | 5 V |
| Repaso 2/3 · Con el PC apagado pero enchufado, ¿qué cable de la fuente sigue con tensión? | El morado (5VSB) |
| Repaso 3/3 · Una fuente con rendimiento del 90 % da 270 W a las piezas. ¿Cuántos vatios pide al enchufe? | 300 W (±2 %) |

🦺 **En la vida real:** Una fuente barata sin certificación puede no dar lo que promete y llevarse por delante el PC. Mejor una con certificación 80 PLUS de una marca conocida.

## Capítulo 6 · El cuadro

_Nuevas habilidades_

### 9 · Mudanza: ¿dónde enchufo cada cosa?

**Quién:** Carmen (portera) · **Enseña:** Circuitos C1 a C5

**Apunte «Los 5 circuitos de una vivienda»:** El reglamento (ITC-BT-25) reparte la casa en circuitos. Cada uno lleva su PIA y un cable de la sección justa: Circuito Para qué PIA Cable C1 Iluminación 10 A 1,5 mm² C2 Enchufes de uso general 16 A 2,5 mm² C3 Cocina y horno 25 A 6 mm² C4 Lavadora, lavavajillas y termo 20 A 4 mm² C5 Baño y enchufes de cocina 16 A 2,5 mm² Cada enchufe lleva el color y la etiqueta de su circuito. Si te equivocas, toca empezar la mudanza de cero.

**En el juego:** (objetivo variable) → Enciende el horno y la vitro a la vez: el C3 tiene que aguantar → Apaga el horno y la vitro

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Antes de nada, para que me quede tranquila: el horno y la vitro van juntos en el C3. ¿De cuántos amperios es su PIA? | 25 A (exacta) |
| ¿Por qué la lavadora y el termo van en su propio circuito (C4) y no en los enchufes normales del C2? | Gastan mucha potencia mucho rato: cable de 4 mm² y PIA de 20 A |

🦺 **En la vida real:** En una mudanza de verdad no hay que tocar el cuadro: basta con enchufar cada aparato en su sitio. Si una toma está suelta o quemada, se avisa a un electricista.

### 10 · La habitación gamer

**Quién:** Iker · **Enseña:** Sobrecarga (parte térmica)

**Apunte «Sobrecarga y parte térmica»:** Todos los enchufes del salón y del dormitorio son del mismo circuito: el C2 , con PIA de 16 A . Sus corrientes se suman: I = suma de W ÷ 230 . Si pasa un poco más de la cuenta (una sobrecarga ), salta la parte térmica del PIA. Es lenta : por encima de 1,13 veces la In tarda un rato (en el juego, de 20 a 30 min si te pasas poco). Barra verde: por debajo del 80 %. Amarilla: del 80 al 100 %. Roja: te estás pasando.

**Datos de la pizarra:** Potencia PC gamer · Potencia monitor · Potencia estufa · Potencia radiador de aceite · Potencia tele · Potencia router wifi

**En el juego:** (objetivo variable) → Enciende PC, monitor y estufa (dormitorio), y radiador y tele (salón) → Mira el amperímetro del C2 y espera… (unos 20-30 min de juego; R acelera) → Apaga lo que sobre para que el C2 baje de 16 A, pero con el PC encendido → (objetivo variable)

**Ejercicio del cuaderno («Sobrecarga (parte térmica)»):** En el C2 (PIA de 16 A) se encienden un radiador de 2.000 W y un secador de 2.300 W. → huecos: 4300 · 18,7 · Sí: saltará al cabo de un rato

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Con todo eso encendido, ¿cuántos amperios pasarán por el C2? | 20,87 A (±2 %) |
| Con esa corriente y un PIA de 16 A, ¿qué va a pasar? | Salta, pero tras un rato: es una sobrecarga |
| Para mi blog de gamer: ¿qué parte del magnetotérmico ha saltado y por qué? | La parte térmica, porque había una sobrecarga |

🦺 **En la vida real:** Nada de regletas en cascada (una enchufada en otra) para enchufar más cosas: el cable de la regleta se calienta. Si el PIA salta, se reparte la carga; no se cambia por uno más grande.

### 11 · Chispazo con la lámpara vieja

**Quién:** Pili · **Enseña:** Cortocircuito (parte magnética), Continuidad

**Apunte «Cortocircuito y parte magnética»:** En un cortocircuito la fase y el neutro se tocan sin pasar por el aparato. La resistencia es casi cero, así que la corriente se dispara a cientos de amperios. Lo detecta la parte magnética del PIA, que salta al instante . En los PIA de curva C, salta seguro cuando la corriente llega a 10 × In . Con el polímetro en continuidad (🔊), un cable sano entre las dos patillas de una lámpara no pita: la bombilla tiene resistencia. Si pita (casi 0 Ω), hay cortocircuito.

**Datos de la pizarra:** Resistencia entre las patillas

**En el juego:** Mide con el polímetro entre las dos patillas del enchufe de la lámpara (E sobre la lámpara) → Enchufa la lámpara (E) y sube el C2 en el cuadro: mira cómo salta al instante → Desenchufa y retira la lámpara (E sobre ella) → Sube el C2 en el cuadro → Comprueba que la tele vuelve a funcionar

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¡Ha pitado! ¿Qué le pasa a mi lámpara? | La fase y el neutro se tocan: hay un cortocircuito |
| Por eso saltó el PIA del C2. ¿Cómo saltó? | Al instante, por la parte magnética |
| El PIA del C2 es de 16 A y curva C. ¿A partir de cuántos amperios salta seguro la parte magnética? | 160 A (±2 %) |
| Para que no se me olvide: una sobrecarga y un cortocircuito, ¿cuál hace saltar la parte térmica, la lenta? | La sobrecarga |

🦺 **En la vida real:** Si un aparato da un chispazo, no se vuelve a enchufar. Y si al subir el PIA vuelve a saltar, se deja bajado y se llama a un electricista.

### 12 · El vecino quiere poner un PIA de 25 A

**Quién:** Raúl · **Enseña:** El PIA protege el cable

**Apunte «El PIA protege el cable»:** El magnetotérmico (PIA) protege los cables de la instalación, no a las personas. Se elige según lo que aguanta el cable. El cable de 2,5 mm² del C2 aguanta de forma continua unos 20 A sin pasar de 70 °C , el máximo para su aislante de PVC (valor orientativo: depende de cómo esté instalado). Por eso lleva un PIA de 16 A , con margen. Con un PIA de 25 A podrían pasar 22, 23 o 24 A durante horas sin que salte nada… y el cable se cuece dentro de la pared.

**Datos de la pizarra:** Potencia estufa · Potencia radiador de aceite · Potencia calefactor · Potencia PC gamer · Potencia monitor · Potencia tele · Potencia router wifi

**En el juego:** (objetivo variable) → Enciende estufa, calefactor y PC (dormitorio), y radiador y tele (salón) → Mira el termómetro del cable en la caja de registro del dormitorio y espera a que pase de 70 °C → Baja el IGA en el cuadro para trabajar sin tensión → Cambia el PIA del C2 por uno de 16 A (apunta al C2 y pulsa E) → Sube el IGA, déjalo todo encendido y comprueba que ahora el PIA corta

| Pregunta | Respuesta (ejemplo) |
|---|---|
| A ver, tú que sabes tanto: con todo encendido, ¿cuántos amperios pasan por mi C2? | 24,13 A (±2 %) |
| Con mi PIA de 25 A y esa corriente, ¿qué pasa? | No salta, y el cable se calienta más de lo que aguanta |
| Para que se lo explique a mi cuñado: ¿a quién protege el magnetotérmico? | A los cables de la instalación, para que no se calienten |
| Repaso 1/3 · ¿Qué protege el magnetotérmico (PIA) de cada circuito? | El cable de ese circuito |
| Repaso 2/3 · En el C2 (PIA de 16 A) enciendes aparatos que suman 4.500 W. ¿Cuántos amperios pasan por el cable? | 19,57 A (±2 %) |
| Repaso 3/3 · Con esos 19,6 A en un PIA de 16 A, ¿qué pasa? | Salta la parte térmica al cabo de unos minutos |

🦺 **En la vida real:** Cambiar un PIA es trabajo de un electricista: se corta, se comprueba que no hay tensión, y nunca se pone un PIA más grande de lo que aguanta el cable.

## Capítulo 7 · Lo que te puede matar

_Nuevas habilidades_

### 13 · La lavadora da calambre

**Quién:** Pili · **Enseña:** Toma de tierra, Resistencia del cuerpo, Colores de los cables

**Apunte «La toma de tierra»:** Los aparatos con carcasa de metal llevan un tercer cable: la tierra , verde y amarillo. Une la carcasa con unas picas clavadas en el suelo del edificio. Colores : fase, marrón (o negro o gris); neutro, azul; tierra, verde y amarillo. Si por una avería la fase toca la carcasa, con tierra la corriente se va por el cable verde-amarillo y el diferencial salta al instante. Sin tierra , la carcasa se queda con tensión esperando a que alguien la toque. El cuerpo tiene resistencia, pero no mucha (valores orientativos): unos 5.000 Ω o más con la piel seca y unos 1.000 Ω mojado. Mojado, con 230 V pasarían 230 ÷ 1.000 = 0,23 A = 230 mA: muy peligroso.

**En el juego:** Corta: baja el C4 en el cuadro → En el banco: simula la avería con el maniquí de pruebas → Sube el C4 en el cuadro y mira qué pasa → Desenchufa la lavadora (E sobre ella) y rearma el diferencial

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Sin tierra y con el suelo mojado (1.000 Ω), ¿cuántos mA pasarían por una persona que toca la carcasa? | 230 mA (±2 %) |
| Con la tierra conectada (80 Ω), ¿cuántos amperios se van por el cable de tierra? | 2,88 A (±2 %) |
| ¿Por qué le hacía cosquillas la lavadora a Pili? | La fase tocaba la carcasa y la tierra estaba suelta |
| ¿Qué ha pasado al subir el C4? | La fuga se va por la tierra y salta el diferencial al instante |
| ¿Qué tiene que hacer Pili ahora? | No usarla y llamar al servicio técnico: la avería sigue ahí |

🦺 **En la vida real:** Si un aparato da calambre, no se toca: se corta en el cuadro y se llama al servicio técnico o a un electricista. Nunca se quita la tierra ni se usan adaptadores sin ella.

### 14 · El portero de la discoteca

**Quién:** Lola · **Enseña:** Diferencial (ID)

**Apunte «El diferencial»:** El diferencial (ID) es como el portero de una discoteca: cuenta la gente que entra y la que sale. Si entran 100 y salen 97, ¡faltan 3! Compara la corriente que va por la fase con la que vuelve por el neutro. Si vuelve menos, es que una parte se escapa por otro camino (por la tierra… o por una persona): fuga = va − vuelve . El de casa salta seguro con 30 mA de fuga, en milésimas de segundo. (En la realidad puede saltar ya entre 15 y 30 mA; en el juego, el límite es 30 mA.) Los aparatos normales tienen fugas pequeñitas (1 o 2 mA). Muchos juntos pueden sumar bastante.

**Datos de la pizarra:** Fuga con tele, PC y lavadora · Fuga del calefactor viejo (taller)

**En el juego:** Enciende la tele, el PC y la lavadora, y apunta la fuga del ID en la pantalla del cuadro (E) → Enciende el calefactor del dormitorio y comprueba que todo sigue funcionando

**Ejercicio del cuaderno («Diferencial (ID)»):** Por la fase van 3,000 A y por el neutro vuelven 2,985 A. → huecos: 0,015 · 15 · no salta

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Con esa fuga, ¿salta el diferencial? | No: es mucho menos de 30 mA |
| Si enciendes el calefactor con lo demás encendido, ¿saltará el diferencial? | No |
| Una lavadora pierde 15 mA y un termo, 25 mA, y están los dos encendidos. ¿Cuántos mA de fuga ve el diferencial? | 40 mA (exacta) |
| Y con esa fuga, ¿salta? | Sí: pasa de 30 mA |
| ¿Qué compara el diferencial? | La corriente que va por la fase y la que vuelve por el neutro |
| ¿Por qué el magnetotérmico (PIA) no protege a las personas de una fuga? | El PIA salta con amperios; 30 mA por una persona ni lo nota |

🦺 **En la vida real:** Pulsa el botón T del diferencial una vez al mes: si no salta, llama a un electricista. Y si salta y no sabes por qué, no lo fuerces: busca el aparato que pierde o llama a un profesional.

### 15 · La trampa

**Quién:** Raúl · **Enseña:** La trampa del diferencial

**Apunte «La trampa del diferencial»:** El diferencial solo ve las corrientes que se escapan (las que van y no vuelven). Si una persona toca la fase y algo conectado a tierra (una tubería, el suelo), la corriente se escapa por ella: hay fuga y el ID salta. Pero si toca la fase y el neutro a la vez , estando aislada del suelo, la corriente va por una mano y vuelve por la otra: no falta nada y el ID no salta. Para el circuito, esa persona es un aparato más. Y el PIA tampoco salta: 230 mA es poquísimo para él. Por eso la regla de oro no es «tengo diferencial», sino cortar y comprobar antes de tocar.

**En el juego:** En el banco: prueba los dos casos con el maniquí aislado del suelo → Pulsa el botón T del diferencial y vuelve a subirlo

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Tocando la fase y el neutro, la corriente que va es 230 mA y la que vuelve, 230 mA. ¿Cuánta fuga ve el diferencial? | 0 mA (exacta) |
| Entonces, en ese caso, ¿salta el diferencial? | No: no hay fuga, va y vuelve lo mismo |
| ¿Y el magnetotérmico de 16 A? | Tampoco salta: 0,23 A es poquísimo para él |
| ¿Qué le dices a Raúl? | Que corte en el cuadro, compruebe sin tensión y, si duda, llame a un electricista |
| ¿Cada cuánto conviene pulsar el botón T del diferencial? | Una vez al mes, más o menos |

🦺 **En la vida real:** El diferencial salva vidas, pero no protege de todo. Antes de tocar una instalación: cortar en el cuadro, comprobar que no hay tensión y, si hay dudas, llamar a un electricista.

### 16 · Cambia la lámpara del pasillo

**Quién:** Abuela Maruja · **Enseña:** Cortar y comprobar

**Apunte «Cortar y comprobar»:** Antes de tocar cualquier cosa de la instalación: 1. Cortar el circuito en el cuadro (bajar su PIA). Apagar el interruptor de la pared no basta: a veces corta el neutro y la fase sigue llegando. 2. Avisar : una nota en el cuadro para que nadie lo vuelva a subir. 3. Comprobar con un buscapolos o un polímetro que de verdad no hay tensión. 4. Trabajar o, si hay la más mínima duda, llamar a un electricista . Nunca: puentear el diferencial, enchufar regletas unas en otras ni trabajar con tensión «con cuidado».

**En el juego:** Corta: baja el C1 (alumbrado) en el cuadro → Comprueba con el buscapolos que no hay tensión: E en el interruptor del pasillo → Quita la nota, sube el C1 y comprueba que la luz del pasillo funciona

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Ordena los pasos para cambiar la lámpara con seguridad. | Bajar el PIA del circuito en el cuadro > Poner una nota en el cuadro para que nadie lo suba > Comprobar con el buscapolos que no hay tensión > Cambiar la lámpara (o llamar al electricista si hay dudas) |
| ¿Por qué no basta con apagar el interruptor del pasillo? | Puede cortar solo el neutro y dejar la fase; y alguien lo encendería |
| ¿Cuál de estas cosas NO se hace nunca? | Puentear el diferencial porque salta mucho |
| Repaso 1/3 · ¿De qué color es el cable de tierra? | Verde y amarillo |
| Repaso 2/3 · Hay una fuga de 45 mA. ¿Salta el diferencial? | Sí |
| Repaso 3/3 · Ordena: ¿qué va primero antes de tocar una instalación? | Cortar en el cuadro |

🦺 **En la vida real:** Cortar, comprobar y, si hay dudas, llamar a un electricista. Si eres menor, nunca trabajes en la instalación sin un profesional al lado.

## Capítulo 8 · Que no se apague nunca

_La recompensa_

### 81 · Un apagón de 2 segundos

**Quién:** Carmen (portera) · **Enseña:** SAI, Inversor

**Apunte «El SAI»:** Un SAI (sistema de alimentación ininterrumpida) se enchufa a la pared, y los aparatos delicados se enchufan a él. Por dentro tiene tres partes: 🔋 Una batería , que guarda energía en continua. 🔌 Un cargador , que la mantiene llena mientras hay red. 🔁 Un inversor , que convierte la continua de la batería en alterna de 230 V. Hace lo contrario que la fuente del PC. Si se va la luz, el SAI sigue dando 230 V a lo que tiene enchufado y pita para avisar.

**En el juego:** Baja el C2 en el cuadro y mira el router y la grabadora del salón → Vuelve a subir el C2 → Baja otra vez el C2: ¿siguen encendidos el router y la grabadora? → Sube el C2: el SAI vuelve a cargar su batería

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Qué les ha pasado al router y a la grabadora? | Se han apagado: sin red, no tienen de dónde sacar electricidad |
| Sin red, ¿de dónde sacan ahora la electricidad? | De la batería del SAI |
| La batería da continua, pero el router necesita 230 V de alterna. ¿Quién hace la conversión? | El inversor del SAI: convierte continua en alterna |
| ¿Qué tres partes tiene un SAI? | Batería, cargador e inversor |

🦺 **En la vida real:** Un SAI se enchufa a un enchufe normal y los aparatos a él. No se abre: su batería y su inversor tienen tensiones peligrosas aunque esté desenchufado.

### 82 · ¿Cuánto aguanta?

**Quién:** Carmen (portera) · **Enseña:** Energía de una batería, Autonomía

**Apunte «Energía de la batería y autonomía»:** La energía que guarda una batería: Wh = V × Ah . Una de 12 V y 9 Ah guarda 108 Wh. Con dos baterías en serie (como las pilas), se suman los voltios: 24 V × 9 Ah = 216 Wh. El inversor pierde algo por el camino (rendimiento de ejemplo: 85 %). La autonomía es: minutos = Wh × 0,85 ÷ W de la carga × 60 Cuanto menos enchufes al SAI, más aguanta.

**Datos de la pizarra:** Potencia router wifi · Potencia grabadora de cámaras · Potencia tele · Baterías del SAI · Autonomía medida

**En el juego:** (objetivo variable) → Baja el C2 y espera a que se agote la batería del SAI (mantén R para ir más rápido) → Sube el C2 para que el SAI recargue la batería

**Ejercicio del cuaderno («Autonomía»):** Un SAI con una batería de 12 V y 7 Ah alimenta un router y una grabadora: 60 W. Rendimiento 85 %. → huecos: 84 · 1,19 · 71

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Cuántos Wh de energía guardan las baterías del SAI? | 168 Wh (±2 %) |
| ¿Cuántos vatios suman los aparatos enchufados al SAI? | 148 W (±2 %) |
| ¿Cuántos minutos aguantará? (rendimiento del 85 %) | 57,9 min (±2 %) |
| Carmen necesita que aguante al menos 45 minutos. Si quita la tele del SAI y deja solo el router y la grabadora, ¿cuántos minutos aguantaría? | 306 min (±2 %) |
| En la etiqueta del SAI pone «600 VA / 360 W». ¿Qué cifra miras para saber cuánto le puedes enchufar? | Los 360 W |

🦺 **En la vida real:** Las baterías de los SAI se gastan con los años (unos 3 a 5). Si pita sin motivo o aguanta poco, toca cambiarlas: lo hace el servicio técnico.

### 83 · ¿Qué enchufo al SAI?

**Quién:** Raúl · **Enseña:** Tipos de SAI, Qué se enchufa a un SAI

**Apunte «Qué SAI y para qué»:** Qué se enchufa : equipos delicados que no deben apagarse de golpe (PC, router, grabadoras, servidores). Nunca estufas, radiadores ni impresoras láser: piden muchísimos vatios. Tipos de SAI : Off-line : deja pasar la red tal cual y, si se corta, pasa a batería. Barato. Para casa. Interactivo : además corrige las subidas y bajadas de tensión. Para zonas con red inestable. Online (doble conversión): todo pasa siempre por el inversor, sin ningún corte. Para servidores y hospitales.

**En el juego:** Enciende el radiador del salón y mira qué hace el SAI → Apaga el radiador para que el SAI vuelva a funcionar

| Pregunta | Respuesta (ejemplo) |
|---|---|
| El radiador gasta unos 1.800 W. ¿Qué pasará si lo enciendes enchufado al SAI? | El SAI se sobrecarga y corta: 1.800 W es mucho más que 360 W |
| ¿Qué les ha pasado al router y a la grabadora? | Se han apagado también: el SAI ha cortado toda su salida |
| Para el router y la grabadora de Carmen, contra microcortes y apagones, ¿qué tipo de SAI basta? | Off-line (o interactivo) |
| Para los servidores de un hospital, que no pueden tener ni un instante de corte, ¿qué tipo de SAI? | Online (doble conversión) |
| En una aldea donde la tensión sube y baja a menudo, ¿cuál? | Interactivo: corrige subidas y bajadas |
| ¿Cuál de estas listas se puede enchufar a un SAI? | PC, router y grabadora de cámaras |
| Repaso 1/3 · Una batería de 12 V y 7 Ah, ¿cuántos Wh guarda? | 84 Wh (±2 %) |
| Repaso 2/3 · ¿Se puede enchufar una estufa a un SAI? | No: pide demasiados vatios y lo sobrecarga |
| Repaso 3/3 · Un SAI con 100 Wh alimenta 85 W. Con rendimiento del 85 %, ¿cuántos minutos aguanta? | 60 min (±2 %) |

🦺 **En la vida real:** Nunca se enchufan estufas, radiadores ni impresoras láser a un SAI. Y no se enchufa un SAI a otro SAI ni a una regleta en cascada.

## Capítulo 9 · Energía del sol

_La recompensa_

### 17 · Placas en el tejado

**Quién:** Lola · **Enseña:** Placas solares, kWp y producción

**Apunte «Placas solares»:** Una placa solar da continua cuando le da el sol. Unidas en serie (como las pilas) suman su tensión: unos 30 V cada una. Un inversor convierte esa continua en alterna de 230 V para la casa. Wp (vatios pico): lo que da una placa a pleno sol. kWp = n.º de placas × Wp ÷ 1.000 Energía al día (aproximada): kWh/día = kWp × horas de sol . En una zona nublada, unas 3,5 h de media; en una media, 4,5; en una muy soleada, 5. Lo que no se gasta en casa en ese momento se entrega a la red como excedente , y se compensa a un precio mucho menor (0,05 €/kWh, precio de ejemplo). De noche, cero. Por eso la casa sigue conectada a la red (o necesita baterías).

**Datos de la pizarra:** Placas elegidas · Producción a las 3:00

**En el juego:** En el banco: elige cuántas placas y mira la producción a lo largo del día

**Ejercicio del cuaderno («kWp y producción»):** 6 paneles de 450 Wp en una zona con 4,5 h de sol. → huecos: 2,7 · 12,15

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Las placas en serie suman su tensión. Con unos 30 V cada una, ¿cuántos voltios de continua llegan al inversor? | Depende de lo que mida el alumno · Como las pilas en serie: se suman. n.º de placas × 30 V. |
| ¿Cuántos kWp tiene la instalación que has elegido? | Depende de lo que mida el alumno · kWp = n.º de placas × Wp ÷ 1.000. |
| Con 3,5 horas de sol al día de media, ¿cuántos kWh producirán al día? | Depende de lo que mida el alumno · kWh/día = kWp × horas de sol. |
| Si toda esa energía se gasta en casa (sin excedentes), a 0,15 €/kWh (precio de ejemplo), ¿cuánto se ahorra al año (365 días)? | Depende de lo que mida el alumno · kWh/día × 365 × precio. |
| Las placas dan continua. ¿Qué aparato la convierte en alterna de 230 V para la casa? | El inversor |
| A las 3 de la madrugada, ¿cuánto producen las placas, y de dónde sale entonces la luz de casa? | Nada: la luz sale de la red (o de baterías, si las hay) |
| Repaso 1/2 · ¿Qué tipo de corriente dan las placas solares? | Continua |
| Repaso 2/2 · 8 placas de 400 Wp, ¿cuántos kWp son? | 3,2 kWp (±2 %) |

🦺 **En la vida real:** Las placas y el inversor tienen tensiones de continua peligrosas incluso de día con todo «apagado»: la instalación y el mantenimiento son cosa de instaladores autorizados.

## Final · La noche de la tormenta

_La prueba final y el regreso_

### 90 · El examen de Lola

**Quién:** Lola · **Enseña:** — (práctica y repaso)

**Datos de la pizarra:** P2 · Resistencia · P2 · Tensión de la batería · P4 · Raíl de 12 V · P4 · Raíl de 5 V · P4 · Raíl de 3,3 V

**En el juego:** Prueba 2/10 · En el banco: mide la resistencia R (sin tensión) y la tensión de la batería → Prueba 4/10 · En el banco: enciende el probador y mide los tres raíles de la fuente

| Pregunta | Respuesta (ejemplo) |
|---|---|
| Prueba 1/10 · ¿Cuántos amperios son 2.300 mA? | 2,3 A (±2 %) |
| Prueba 3/10 · ¿Cuántos mA pasarán por R cuando se cierre el interruptor? | 40,9 mA (±2 %) |
| Prueba 4/10 · ¿Qué raíl está fuera de la tolerancia del ±5 %? | 5 V (rojo) |
| Prueba 5/10 · En el C2 (PIA de 16 A) se encienden un aparato de 2.500 W y otro de 2.000 W. ¿Cuántos amperios pasan? | 19,57 A (±2 %) |
| Prueba 5/10 · Y con esa corriente, ¿qué hace el PIA de 16 A? | Salta la parte térmica al cabo de unos minutos |
| Prueba 6/10 · Una carcasa tiene la fase tocando y está bien conectada a una tierra de 50 Ω. ¿Cuántos amperios se van por la tierra? | 4,60 A (±2 %) |
| Prueba 7/10 · Dos aparatos pierden 20 mA y 22 mA. ¿Cuántos mA de fuga ve el diferencial? | 42 mA (exacta) |
| Prueba 7/10 · ¿Salta el diferencial de 30 mA? | Sí |
| Prueba 8/10 · Un SAI con dos baterías de 12 V y 9 Ah en serie alimenta 150 W. Con rendimiento del 85 %, ¿cuántos minutos aguanta? | 73,4 min (±2 %) |
| Prueba 9/10 · 8 placas de 400 Wp, con 3,5 h de sol al día. ¿Cuántos kWh producen al día? | 11,2 kWh (±2 %) |
| Prueba 10/10 · Ordena los pasos antes de trabajar en un circuito. | Bajar el PIA del circuito > Poner una nota en el cuadro > Comprobar que no hay tensión > Trabajar, o llamar a un electricista si hay dudas |

🦺 **En la vida real:** Un certificado de juego no habilita para trabajar en instalaciones reales: para eso hacen falta la formación y la habilitación oficiales. ¡Pero es un gran comienzo!

### 91 · La noche de la tormenta

**Quién:** Lola (grupo del bloque) · **Enseña:** — (práctica y repaso)

**Datos de la pizarra:** SAI: router + grabadora + tele · SAI: batería · PC de Iker: 5VSB · PC de Iker: 12 V

**En el juego:** Apaga la tele del salón (va enchufada al SAI) → En el banco: prueba la fuente de Iker → Espera a que vuelva la luz (mantén R para ir más rápido) → Baja los cinco PIA (C1 a C5) y sube el diferencial → Sube los PIA de uno en uno hasta que salte el diferencial → Con el diferencial bajado (sin tensión), busca en el C2 lo que se ha mojado y desenchúfalo. Pista: está fuera → Sube el diferencial y todos los PIA

| Pregunta | Respuesta (ejemplo) |
|---|---|
| ¿Cuántos minutos aguantará el SAI con todo eso? (rendimiento del 85 %) | 29,8 min (±2 %) |
| ¿Qué le dices a Carmen? | Que apague la tele del portal: con menos carga aguanta más |
| Y ahora, solo con el router y la grabadora, ¿cuántos minutos aguanta? | 157 min (±2 %) |
| ¿Qué le pasa a mi fuente? | Solo da el 5VSB: los raíles no arrancan; hay que cambiarla |
| Mis piezas a tope: CPU 65 W, gráfica 160 W y el resto 70 W. Con el 30 % de margen, ¿qué fuente compro? | 450 W |
| ¿En qué circuito está la fuga? | C2 (enchufes) |
| Con el agua, el foco perdía 50 mA, más 1 mA de la nevera. ¿Cuántos mA de fuga veía el diferencial? | 51 mA (exacta) |
| ¿Qué le contestas a Raúl? | Ni hablar: desenchufa lo que pierde y que lo revise un electricista |
| ¿Cuántos kW están produciendo ahora mismo las placas del tejado? | 0 kW (exacta) |
| Última pregunta de la noche: antes de tocar cualquier cosa de una instalación, ¿qué es lo primero? | Cortar en el cuadro y comprobar que no hay tensión |

🦺 **En la vida real:** Con tormenta, nada mojado que tenga electricidad se toca con tensión: primero se corta en el cuadro. Y el diferencial no se puentea nunca.
