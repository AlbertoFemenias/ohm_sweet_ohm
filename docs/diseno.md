# Ohm Sweet Ohm · Documento de diseño

Este documento describe el juego completo: qué enseña, cómo se juega, cómo está construido y qué reglas sigue. Con él (más `docs/historia_completa.txt` para los textos) se puede rehacer el juego desde cero.

## 1. Visión

Un juego 3D de navegador, en español, que lleva a alguien **sin ningún conocimiento** hasta entender la instalación eléctrica de su casa y la fuente de alimentación de un PC, y a tomar decisiones seguras.

- **Público:** quien empieza con la electricidad (estudiantes de un primer curso de electricidad, informática o tecnología, o cualquiera con curiosidad), a partir de unos 15 años.
- **Duración:** unas 8 sesiones de 50 minutos para jugarlo entero.
- **Plataforma:** un único archivo HTML que funciona sin conexión, en ordenadores modestos, con teclado y ratón. En pantallas táctiles funciona lo esencial del banco y el cuaderno.
- **Tono:** cercano, con humor suave, personajes de barrio y problemas reales («se va la luz al poner la lavadora»).

### Pilares

1. **Aprender haciendo:** cada concepto se usa enseguida en algo concreto (leer una etiqueta, medir, subir un PIA, repartir aparatos por circuitos).
2. **Nunca antes de explicarlo:** ningún concepto aparece en una pregunta antes de su apunte. Se comprueba automáticamente.
3. **Seguridad real:** el juego nunca anima a tocar 230 V. Cada misión acaba con un consejo para la vida real.
4. **Nadie se queda atascado:** pistas graduadas, guía paso a paso, respuesta revelada tras varios intentos, calculadora y cuaderno siempre a mano.
5. **Números distintos para cada jugador** (semilla por jugador): copiar no sirve; entender, sí.

## 2. Historia y personajes

El protagonista (sin género fijo; el jugador escribe su nombre) se acaba de mudar con su madre a un bloque de pisos. La primera noche se va la luz en todo el bloque. Así conoce a **Lola**, la electricista del bloque, que lo toma como aprendiz. A partir de ahí, los vecinos le escriben por el móvil con sus problemas:

- **Lola** · electricista del bloque y mentora. Explica cada concepto con un apunte, pone retos en el banco de trabajo y examina al final.
- **Mamá** · la factura de la luz y la lectura del contador.
- **Abuela Maruja** (3.º B) · el secador viejo, el técnico de la tele que dijo 325 V, la lámpara del pasillo.
- **Carmen** (la portera) · se va la luz al poner la lavadora, la mudanza, el SAI de la portería.
- **Iker** (2.º A) · vecino gamer: el enchufe y la pila, la fuente del PC, la habitación gamer.
- **Pili** (1.º C) · el chispazo de la lámpara vieja, la lavadora que da calambre.
- **Raúl** (4.º A) · quiere «poner un PIA más grande», la trampa del diferencial, qué enchufar al SAI.
- **Noa** (compañera de clase) y el **grupo del bloque** · el final y el epílogo.

Estructura en «viaje del héroe»: la llamada (prólogo), la mentora (cap. 1), primeras pruebas (2), cruzar el umbral (3), aliados (4), nuevas habilidades (5–7), la recompensa (8–9), la prueba final y el regreso (final). En el epílogo el protagonista recibe el **multímetro dorado** y un diploma.

## 3. Contenidos: capítulos y misiones

| Código | Misión | Concepto principal | Mecánica principal |
|---|---|---|---|
| Prólogo | Se fue la luz | Electricidad, electrón, circuito, conductor/aislante | Paseo por el piso a oscuras con linterna; preguntas en el móvil |
| 1.1 | Las magnitudes | Tensión, corriente, resistencia, potencia, prefijos | Leer etiquetas (Q), leer amperios en la pantalla del cuadro, P = V × I |
| 1.2 | El polímetro de Lola | Uso del polímetro | Banco: medir tensión de pilas y resistencias, selector y bornes |
| 2.1 | La ley de Ohm | V = I × R, amperímetro en serie | Banco: calcular y luego medir la corriente |
| 2.2 | Resistencias en serie y en paralelo | Serie y paralelo | Banco: montar y medir; fórmula 1/R |
| 2.3 | Pilas en serie y en paralelo | Suma de tensiones, autonomía, pila invertida | Banco |
| 3.1 | Mi primo dice que el enchufe y la pila son lo mismo | Continua y alterna, 50 Hz | Preguntas; dibujos de ondas |
| 3.2 | El técnico de la tele dijo 325 V | Valor eficaz y pico | Banco: osciloscopio simplificado |
| 3.3 | La guerra de las corrientes | Transporte en alta tensión, pérdidas P = I × I × R | Banco: red de transporte con transformadores |
| 3.4 | A prueba tu cuadro | El cuadro: IGA, ID, PIA, circuitos C1–C5 | Panel del cuadro en 3D (palancas con el ratón), botón de prueba del ID |
| 4.1 | El secador de la abuela | Potencia y corriente de un circuito, E = P × t | Leer etiquetas, amperios del C5 |
| 4.2 | ¿Por qué la factura es tan alta? | W frente a Wh, energía, factura | Ordenar aparatos por energía; leer el contador antes y después |
| 4.3 | La lectura del contador | Contador, lecturas, término de energía y de potencia | Leer el contador, calcular la factura |
| 4.4 | Se va la luz al poner la lavadora | Potencia contratada, IGA | Reproducir el corte; elegir la potencia contratada |
| 5.1 | ¿Qué come mi PC? | Fuente ATX, raíles 12/5/3,3 V, PS_ON, 5VSB | Banco: conector de 24 pines |
| 5.2 | El probador de fuentes | Tolerancias (±5 %) | Banco: probador de fuentes, decidir si una fuente vale |
| 5.3 | Cada cable a su sitio | Conectores (24 pines, EPS, PCIe, SATA) | Banco: conectar cada cable |
| 5.4 | ¿Qué fuente compro? | Eficiencia, 80 PLUS, margen de potencia | Preguntas con cálculo |
| 6.1 | Mudanza: ¿dónde enchufo cada cosa? | Circuitos de la vivienda (C1 luces, C2 enchufes, C3 cocina/horno, C4 lavadora/termo, C5 baño/cocina) | Llevar cajas a su enchufe; si te equivocas, avería e inspección suspendida |
| 6.2 | La habitación gamer | Sobrecarga, curva de disparo | Repartir la carga para que el PIA de 16 A no salte |
| 6.3 | Chispazo con la lámpara vieja | Cortocircuito, disparo magnético, continuidad | Banco: buscar el corto midiendo continuidad |
| 6.4 | El vecino quiere poner un PIA de 25 A | Sección del cable y PIA | Temperatura del cable con PIA incorrecto (simulado) |
| 7.1 | La lavadora da calambre | Toma de tierra | Banco: tierra y fuga |
| 7.2 | El portero de la discoteca | Efectos de la corriente en el cuerpo, colores de los cables, diferencial | Simulación del diferencial (va/vuelve/fuga) |
| 7.3 | La trampa | Lo que el diferencial no protege (fase-neutro) | Banco: maniquí aislado sobre un taburete |
| 7.4 | Cambia la lámpara del pasillo | Protocolo de seguridad | Cortar, comprobar, cambiar, en orden |
| 8.1 | Un apagón de 2 segundos | SAI, inversor | Aparatos en el SAI durante un corte |
| 8.2 | ¿Cuánto aguanta? | Energía de la batería (Wh), autonomía | Cálculo y comprobación en tiempo simulado |
| 8.3 | ¿Qué enchufo al SAI? | Tipos de SAI (off-line, interactivo, on-line) y usos | Clasificar aparatos |
| 9.1 | Placas en el tejado | Placas en serie, kWp, producción diaria | Banco: cuántas placas y cuánta energía |
| F.1 | El examen de Lola | Repaso de todo | 10 pruebas sin pistas; nota |
| F.2 | La noche de la tormenta | Aplicar todo sin ayuda | Varias averías encadenadas; final y epílogo |

El texto completo de cada misión (diálogos, preguntas, opciones, pistas, apuntes y consejo real) está en `docs/historia_completa.txt`. Cada misión tiene:

- **Apunte** (tarjeta con el concepto; se abre con H). Cuando es nuevo, el móvil no se cierra hasta abrirlo una vez.
- **Pizarra:** los datos que el jugador va apuntando (lecturas de etiquetas, del cuadro, del contador).
- **Preguntas** numéricas (con unidad), de opciones o de ordenar, con 2–3 pistas graduadas. Tras agotar las pistas y fallar 3 veces más, Lola da la respuesta (salvo en el examen).
- **Consejo real** al terminar.
- **Estrellas:** 3 sin fallos, 2 con 1–2 fallos, 1 con más.

Repasos: al cerrar ciertos capítulos, Lola hace un repaso corto de lo anterior.

## 4. Mecánicas

### 4.1 Piso 3D en primera persona

- Moverse con WASD/flechas y mirar con el ratón (pointer lock). Colisiones contra paredes y muebles.
- **E** usa lo que apuntas: encender/apagar aparatos, enchufar, abrir el cuadro, el contador, la pizarra, el banco, coger cajas.
- **Q** lee la etiqueta de un aparato (potencia, tensión).
- **V** visión eléctrica: cada aparato muestra el color de su circuito.
- **F** linterna (automática cuando se va la luz).
- Al apuntar algo aparece un rótulo con la acción («Encender estufa», «Poner aquí: Bombilla LED»).
- **Distribución del piso:** salón, cocina, pasillo con el cuadro y el contador, dormitorio (habitación gamer), baño, lavadero con el banco de trabajo, terraza. Coordenadas en `AGENTS.md`.
- Los aparatos tienen potencia, circuito y habitación (`CATALOG` en `src/sim.js`); cada misión decide cuáles están (`present`) y cuáles están encendidos.

### 4.2 HUD

- Arriba: potencia ahora / contratada (con barra), lectura del contador, hora, coste (precio de ejemplo).
- Izquierda: misión, objetivo actual (▶) y siguientes, botón «¿Perdido? Guía G», pizarra.
- Derecha: mini cuadro con la corriente de cada circuito, estado del diferencial (va, vuelve, fuga).
- Abajo: móvil (T), sitio actual, botonera (guía, apunte, cuaderno, calculadora, visión, linterna, música, sonido, pausa).

### 4.3 Móvil

Chat estilo mensajería con cada personaje y un grupo. Mensajes con efecto de «escribiendo», dibujos en el chat, apuntes, preguntas con campo de respuesta o botones, y avisos cuando llega algo con el móvil cerrado. Desde el móvil se abren el cuaderno (N), el apunte (H) y la guía (G).

### 4.4 Cuadro eléctrico

Vista de frente del cuadro: IGA 40 A, ID 40 A/30 mA con botón de prueba T, PIA C1 10 A (luces), C2 16 A (enchufes), C3 25 A (cocina/horno), C4 20 A (lavadora/termo), C5 16 A (baño y cocina). Pantalla con la corriente de cada circuito y la fuga. Las palancas se suben y bajan con el ratón; los disparos se animan («¡SALTÓ!»).

### 4.5 Banco de trabajo (2D)

Tablero de madera con componentes en SVG y un **polímetro** con selector giratorio (V⎓, V~, Ω, A⎓, OFF) y bornes COM, VΩ y A. Las puntas roja y negra se arrastran a los bornes de los componentes. Si mides corriente en paralelo, cortocircuitas; si mides al revés, sale negativo. Puzzles: pilas, resistencias, ley de Ohm, serie/paralelo, osciloscopio, red de transporte, conector ATX y probador, cables y conectores, lámpara con corto, tierra, diferencial, maniquí, solar. Cada puzzle tiene semilla y se prueba con 200 semillas.

### 4.6 Cuaderno del electricista

Libro a doble página con 54 conceptos. Cada página: texto, analogía, dibujo SVG, cuadro de fórmulas, «ojo» (error típico), ejemplo resuelto paso a paso y ejercicio con huecos que se rellenan (se corrigen al momento). Las divisiones se dibujan como fracción. Índice por capítulos; las páginas se desbloquean al ver el concepto. Con el cuaderno abierto se abre la calculadora, y su resultado se puede enviar al hueco activo.

### 4.7 Calculadora CATIO

Calculadora con pantalla LCD y teclado propio (AC, DEL, paréntesis, operaciones). Acepta expresiones con paréntesis sin cerrar («5)*5», como las calculadoras reales), multiplicación implícita y coma decimal. Se arrastra por su barra superior.

### 4.8 Guía paso a paso (G)

Para quien se pierde: explica dónde está cada cosa («al salón: es la primera puerta a la derecha…»), qué hacer y en qué orden, con un plano del piso que marca dónde estás y adónde ir. Nunca da las soluciones. Si hay mensajes sin leer o un apunte nuevo, lo primero que pide es leer el móvil. Si el jugador lleva un rato sin avanzar, se le recuerda que existe.

### 4.9 Respuestas tolerantes

El jugador puede escribir «1.150», «1150 W», «2,5 kW», «0.75» o una expresión. Si se equivoca solo en la magnitud (W en vez de kW, minutos en vez de horas, signo), Lola le da una pista específica en vez de marcarlo como fallo directo.

### 4.10 Progreso, logros y final

- Menú por capítulos con estrellas. Las misiones se desbloquean en orden.
- 19 logros (primera misión, a la primera, carné de polímetro, mudanzas express, cuaderno completo, polímetro de oro…).
- Examen final con nota; noche de la tormenta sin ayuda; epílogo con el grupo del bloque; **diploma en PDF** con código de verificación.
- Guardado automático en el navegador; archivo de progreso para llevarlo a otro ordenador (firmado: si se manipula, se rechaza).

### 4.11 Modo profesor

Se activa tecleando la contraseña en el menú (solo se guarda su hash). Permite: ver las soluciones de cada misión con los números de ese jugador, cambiar precios de ejemplo, potencia contratada y horas de sol, desbloquear capítulos e imprimir un informe en PDF. Hay además una **versión de clase** que solo deja jugar hasta el capítulo 3.

## 5. Modelo eléctrico (`src/sim.js`)

- Cada aparato: potencia W, circuito, encendido, presente. Corriente I = P ÷ 230.
- Circuitos C1–C5 con su PIA; IGA general; potencia contratada: si la potencia total la supera durante 5 minutos de juego, el contador corta el suministro, que vuelve solo cuando baja la carga (como los contadores inteligentes).
- **PIA:** curva térmica simplificada (por encima de 1,13 × In, tiempo de disparo decreciente con la sobrecarga) y disparo magnético instantáneo en cortocircuito.
- **Diferencial:** compara corriente que va y que vuelve; salta con fuga ≥ 30 mA. Las fugas de las misiones son ≤ 15 mA o ≥ 40 mA.
- **Cable:** temperatura que sube con la sobrecarga (para la misión del PIA de 25 A en cable de 2,5 mm²).
- **Contador:** lectura en kWh que avanza con el tiempo simulado; energía por aparato.
- **SAI:** batería en Wh, autonomía = Wh × eficiencia (0,85) ÷ W.
- El tiempo de juego se acelera para las esperas (contador, SAI).
- Todo en continua a 230 V; sin factor de potencia.

## 6. Dirección artística

- Estilo «cartoon» limpio: colores planos, contornos marcados en la interfaz, sombras de contacto suaves en 3D.
- Interfaz con bordes negros gruesos y sombra desplazada (estilo cómic), amarillo de electricidad como color principal.
- Letra del cuaderno y la pizarra: Comic Neue (incrustada); resto, sans-serif del sistema.
- Iluminación por hora del día: amanecer, día, tarde, noche (farolas y ventanas encendidas); cortes de luz con linterna.
- Sonidos sintetizados (clics, chispazos, disparos del PIA, notificaciones) y música de fondo opcional.

## 7. Requisitos técnicos

- Un HTML, unos 1,1 MB, sin peticiones externas.
- 60 fps en un portátil normal; calidad adaptativa (resolución interna y sombras) si baja de ~40 fps.
- Accesibilidad: textos grandes, contraste, `prefers-reduced-motion`, todo usable con teclado.
- Pruebas automáticas descritas en `AGENTS.md` (currículo, semillas, autojugador, alcanzabilidad, textos, solapes, guía, aparatos).
