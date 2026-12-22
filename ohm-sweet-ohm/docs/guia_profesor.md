# Ohm Sweet Ohm · Guía del profesor

Juego 3D de navegador para aprender **la electricidad de casa y las fuentes de alimentación del PC**. El alumno empieza sin saber qué es un electrón y termina con un examen práctico, una noche de tormenta que resuelve solo y un diploma en PDF.

## Cómo se reparte

Es un único archivo: `ohm_sweet_ohm.html`.

- **Moodle:** súbelo como archivo y que lo abran en el navegador.
- **Enlace:** si el repo se publica con GitHub Pages, basta con pasar la dirección.
- **Sin internet:** doble clic en el archivo. Funciona sin conexión.

Navegadores: Chrome, Edge o Firefox recientes, en ordenador. Los menús y los puzzles 2D funcionan en el móvil; el piso 3D necesita teclado y ratón.

## Plan de sesiones (55 minutos)

Cada capítulo se juega por separado y el progreso se guarda en el ordenador.

| Sesión | Capítulos | Qué se trabaja |
|---|---|---|
| 1 | Prólogo y capítulo 1 | Electricidad, circuito, conductores; V, A, Ω, W, m y k; el polímetro |
| 2 | Capítulo 2 | Ley de Ohm, serie y paralelo, pilas |
| 3 | Capítulo 3 | Continua y alterna, 230 V eficaz, transporte, el cuadro |
| 4 | Capítulo 4 | Potencia y energía, factura, contador, potencia contratada |
| 5 | Capítulo 5 | Fuente ATX: raíles, probador, conectores, elegir fuente |
| 6 | Capítulo 6 | Circuitos C1 a C5, sobrecarga, cortocircuito, el PIA protege el cable |
| 7 | Capítulo 7 | Tierra, diferencial, la trampa, cortar y comprobar |
| 8 | Capítulos 8 y 9 y final | SAI, placas, examen, tormenta y diploma |

Si va justo de tiempo, el final se puede dejar como tarea para casa: el progreso se lleva en un archivo (ver más abajo).

## Lo que ve el alumno

- Los vecinos le escriben por WhatsApp (tecla **T**). Para contestar necesita datos que se consiguen jugando: etiquetas de los aparatos (**Q**), la pantalla del cuadro, el contador o el banco del taller con el polímetro. Se apuntan solos en la pizarra.
- Los aparatos de cada problema están bloqueados hasta que el alumno hace su predicción; después la comprueba en la casa.
- Cada fallo da una pista y quita estrellas: 0 fallos, 3 estrellas; 1 o 2, 2 estrellas; más, 1.
- Cada capítulo acaba con un repaso de Lola. Lo aprendido se va escribiendo en el **cuaderno del electricista** (tecla N, 📓 en el móvil, en la pausa y en el menú): una página por concepto, con explicación, dibujo, fórmula y ejemplo resuelto, índice por capítulos y páginas que se pasan con ← →.
- Otras teclas: **H** apunte, **C** calculadora, **R** acelerar el tiempo, **F** linterna, **Esc** soltar el ratón.

## El final y el diploma

- **Examen de Lola:** 10 pruebas sin pistas. Nota según los fallos: 0, Sobresaliente; 1 o 2, Notable; 3 o 4, Bien; 5 o más, Aprobado.
- **Tormenta:** 5 avisos seguidos que se resuelven sin ayuda.
- **Epílogo:** multímetro dorado y botón «Exportar diploma (PDF)». En la ventana de imprimir se elige «Guardar como PDF».

**Para recogerlo:** pide en Moodle una tarea de entrega de archivo con el PDF. Lleva una página por misión (preguntas, intentos, pistas y fallos), la nota del examen y el diploma con un código de verificación.

## Modo profesor

Con el juego abierto, teclea la contraseña en cualquier momento (no hay ningún botón, para que los alumnos no lo vean; la contraseña está en el anexo, al final de esta guía). Aparece la insignia 🎓 y, en el menú, el botón «⚙ Profesor». Vuelve a teclearla para salir. Permite:

- ver la solución de cada pregunta en el móvil del alumno, con sus números;
- saltar misiones y completar objetivos (en el PDF sale como «saltado · modo profesor»);
- cambiar el precio de la energía, el de la potencia, la potencia contratada y las horas de sol (por defecto, 3,5 h).

Las soluciones generales, con números de ejemplo, están en [`soluciones_profesor.md`](soluciones_profesor.md). Las simplificaciones y valores orientativos están en [`revision_fisica.md`](revision_fisica.md).

## Guardado

- El progreso se guarda solo en el navegador de ese ordenador, con el nombre del alumno.
- **Cambiar de ordenador:** «Guardar progreso» descarga un .txt; en el otro ordenador, «Abrir archivo de progreso». Si alguien edita el archivo para darse estrellas, el juego lo rechaza.
- «Empezar de cero» borra el progreso (pide confirmación).
- Cada alumno tiene sus propios números (una semilla al azar al crear su perfil, que viaja en el archivo de progreso), así que copiarse las respuestas no sirve.

## Seguridad

El juego no anima nunca a tocar 230 V reales. Las pruebas peligrosas se hacen con un maniquí en simulación, y las misiones de riesgo acaban en «cortar en el cuadro, comprobar y llamar a un electricista». Al final de cada misión hay un recuadro «En la vida real» con la norma de seguridad.

## Si algo va mal

- **Va lento:** cerrar otras pestañas y usar la ventana un poco más pequeña. El juego ya agrupa los objetos 3D para que vaya bien en ordenadores modestos.
- **El ratón no gira la cámara:** clic dentro del juego (o arrastrar con el botón pulsado). **Esc** suelta el ratón.
- **Se ha perdido el progreso:** cada navegador y cada usuario de Windows guardan el suyo. Usar el archivo de progreso para llevarlo de uno a otro.


## Versión de clase (capítulos 1 a 3)

`dist/ohm_sweet_ohm_clase.html` es el mismo juego, pero solo se pueden jugar el prólogo y los capítulos 1 a 3. Los demás capítulos salen en el menú con un candado («se juega en clase») y no se pueden lanzar, ni siquiera desde la consola del navegador. Al terminar la misión 3.4, Lola anuncia que lo que queda se hace en clase.

Uso recomendado: se reparte la versión de clase para casa y la completa se abre solo en el aula. El progreso se guarda en el navegador: si la versión completa se abre después en el mismo navegador y desde el mismo sitio (la misma carpeta o la misma web), el alumno sigue donde lo dejó. Si se usa otro ordenador, sirve «💾 Guardar progreso» / «Cargar progreso».

Ojo con GitHub Pages: el flujo publica la carpeta `dist` entera, así que la versión completa (`index.html`) también queda en la web. Si no se quiere que esté accesible desde casa, hay que publicar solo la versión de clase.


## Novedades de esta versión

- **Día y noche:** cada misión empieza a su hora (mañana, mediodía, atardecer). El prólogo y la tormenta son de noche.
- **Minijuego «Cierra el circuito»:** calentamiento al principio de la misión 1.2. Hay que girar trozos de cable de una placa hasta que la corriente salga del +, pase por la bombilla y vuelva al −. Refuerza la idea de circuito cerrado del prólogo.
- **Banco de trabajo:** se ve la corriente moverse por el circuito de la ley de Ohm. El mando a distancia muestra si funciona, y por qué no cuando falla. El probador ATX tiene luces. La placa base es más reconocible. Las estufas tienen un termómetro de calor. La gráfica solar tiene escala en kW.
- **Ejercicios del cuaderno:** en 17 misiones, después de la primera pregunta del móvil, Lola pide completar un ejercicio en el cuaderno (N). Es un ejemplo con huecos: números de la cuenta o la palabra correcta. No se sigue con la misión hasta resolverlo. Un fallo cuenta como error para las estrellas. Las soluciones están en `soluciones_profesor.md`.
- **Cuaderno revisado:** textos y dibujos ajustados para que no se corten ni se monten. El índice va a dos columnas por capítulos. Si una página tiene más contenido abajo, lo indica.
- **Pistas de unidades:** si la cuenta está bien pero en otra unidad (W en vez de kW, minutos en vez de horas, 85 en vez de 0,85…), Lola lo dice tal cual en vez de dar una pista genérica.
- **Avisos más claros:** si intentas usar algo antes de tiempo, el juego dice qué falta (contestar en el móvil, leer etiquetas, etc.).
- **Cada misión empieza en un sitio distinto del piso:** el salón frente a la tele, la cocina, el dormitorio, el baño, el pasillo frente al cuadro, la terraza… según lo que cuente la historia.
- **Calculadora CATIO:** nueva cara (pantalla LCD, teclas AC/DEL). Acepta paréntesis como una calculadora real: un «)» sin pareja abre al principio (5)×5 = 25), los «(» sin cerrar se cierran solos y 2(3) es 2×3. Mientras está abierta, el teclado escribe en ella aunque el ratón esté en el piso.
- **Pulido visual:** manillas de puerta nuevas, umbrales entre suelos, plafones con cúpula, espejo del baño, tuberías del termo hasta la pared, cocina con balda, calendario y corcho, guirnalda de la terraza encendida de noche. Las sombras de los aparatos que no están ya no aparecen en el suelo.
- **Textos 2D:** etiquetas del cuadro en dos líneas, dibujos del cuaderno sin solapes (sentido de la corriente, polímetro, valor eficaz), el maniquí del banco de tierra al lado de la lavadora, el confeti ya no tapa los botones y el aviso de objetivo no tapa el panel de misión en pantallas pequeñas.
- **Letra del cuaderno incrustada (Comic Neue):** el cuaderno y la pizarra se ven igual en Mac, Windows y Linux (antes, sin Comic Sans, salía una letra con serifa).
- **Historia más coherente:** las misiones que siguen a una escena en el instituto empiezan por la tarde. La misión 1.2 cae en sábado. Se ha quitado al «tío» y al «hermano» que no existían. La abuela Maruja es la vecina del 3.º B. Raúl quiere enchufar su radiador al SAI de la portería. Los textos ya no dan por hecho si quien juega es chico o chica («listo/a», «majo/a»…). Noa sale en la fiesta final.
- **Sobrecarga en el cuaderno:** ahora explica la regla de 1,13 × In, la misma que usa el juego. El ejemplo de antes decía que 17,4 A en un PIA de 16 A saltaba, y en el juego no salta.
- **Respuestas como las escribe el alumnado:** en el móvil y en los huecos del cuaderno valen «4,5» y «4.5», «1.150» y «1150», también con la unidad («45 mA», «2,5 mm²») o como cuenta («230 × 5»). Si ya se ha escrito la unidad, el chat no la repite.
- **Nadie se queda atascado:** cuando se acaban las pistas y se sigue fallando, Lola da la respuesta para poder seguir (cuenta como pista y baja estrellas). En el examen no. Hay pista nueva para el signo menos, y la de los porcentajes solo sale cuando la pregunta va de porcentajes.
- **Guardado a prueba de fallos:** un guardado roto ya no deja la pantalla en blanco. Se arregla o se empieza de cero, y también se comprueba al abrir un archivo de progreso.
- **Ordenadores lentos:** si el juego va a menos de unas 28 imágenes por segundo, baja solo la resolución interna (y la vuelve a subir si va sobrado).
- Epílogo más compacto (los botones del diploma se ven sin bajar); «Encender PC» y «Encender SAI» en vez de «pc» y «sai»; sin el aviso de consola de los materiales.
- **Guía paso a paso (tecla G):** también desde el botón «🧭 ¿Perdido? Guía» del panel de la misión, el botón 🧭 de abajo a la derecha o desde el móvil. Explica qué hay que hacer ahora y adónde ir, con un plano del piso que marca dónde estás y adónde ir (numerado). Dice en qué habitación está cada aparato y cómo llegar desde la puerta de la calle, qué tecla usar (E, Q, R…) y qué datos faltan en la pizarra. **Nunca da soluciones:** ni números, ni la opción buena, ni de qué circuito es cada aparato. Si alguien lleva 2 minutos atascado en un objetivo, el juego le recuerda que existe.
- **Cuaderno + calculadora:** al abrir el cuaderno con un ejercicio pendiente se abre la calculadora al lado (el cuaderno se aparta). También con C o con el botón 🧮 de la barra del cuaderno. «Usar resultado» escribe en el hueco donde estabas. Lo escrito en los huecos ya no se pierde al pasar de página.
- **Botón del cuaderno** abajo a la derecha (📓 Cuaderno N). Parpadea cuando toca un ejercicio.
- **Apunte nuevo obligatorio:** cuando Lola deja el apunte de un concepto nuevo (📘 en el chat), el móvil no se cierra hasta abrirlo una vez (tocándolo o con H, que ahora también funciona con el móvil abierto). Al repetir una misión ya superada no se exige.
- **La guía no se salta el móvil:** si hay mensajes sin leer, todavía están llegando o falta abrir el apunte nuevo, la guía (G) dice primero que se lea el móvil.
- **Cuentas del cuaderno reescritas:** todas las fórmulas, ejemplos y ejercicios van paso a paso y con la unidad («P = 2.000 W = 2 kW», «t = 45 min = 45 ÷ 60 = 0,75 h», «E = P × t = 2 × 0,75 = 1,5 kWh»). Las divisiones se escriben como fracción (numerador encima del denominador), así no se confunden con un +. Revisadas también las pistas, los apuntes y los datos de las misiones: ya no se juntan datos con «·».
- **Aparatos fantasma:** a un aparato que no está en la misión ya no se le puede apuntar (antes salía «Encender radiador» en una esquina vacía del salón, o «Encender estufa»). Nueva prueba `test/aparatos.py`: en cada misión, los aparatos presentes se ven y a los ausentes no se les puede apuntar.
- **Mudanza (6.1) revisada:** la bombilla ya se coloca en el portalámparas del pasillo (antes lo tapaba la caja invisible de la propia bombilla y la misión se quedaba atascada). El enchufe del dormitorio que quedaba debajo del escritorio se ha movido al lado. Al coger la bombilla, el aviso explica dónde está el portalámparas, y la guía dice adónde va la caja que llevas (habitación, no circuito: eso lo tiene que mirar el alumnado en el apunte).
- **5VSB:** texto más preciso. Da 5 V aunque el PC esté apagado, mientras la fuente esté enchufada (y con su interruptor trasero en I). Con eso, la placa vigila el botón de encendido.
- **Detalles:** el monitor muestra «SIN SEÑAL» si está encendido y el PC no; la pestaña del navegador tiene icono (⚡); la calculadora se mueve arrastrándola por la barra de arriba; la primera frase de la madre en el prólogo, reescrita.
- **Panel de misión y apunte:** mientras el apunte nuevo esté sin abrir, el panel de la izquierda lo pone como primer paso («📘 Abre el apunte nuevo de Lola (H)»).
- **Marcador de arriba:** «Energía» pasa a llamarse «🔢 Contador», porque es la lectura total del contador de la casa (miles de kWh), no lo gastado en la misión.
- **Avisos con el móvil abierto:** salen abajo, a la izquierda del móvil, en vez de quedar tapados por él.
- **Inicio de la misión 4.3:** se empieza mirando de frente al contador, no pegado al lateral del cuadro.
- **Farolas de la calle:** tienen poste y, de día, el globo apagado (desde la terraza parecían bolas blancas flotando en el cristal).
- **Textos:** la pista del paralelo usa puntos de miles («1.020.000 ÷ 2.180»), los tipos de SAI salen como lista y Lola nombra bien lo que no cabe en el C2 de Iker (la estufa, el radiador, el PC y la tele).

## Anexo · Acceso al modo profesor

Contraseña: `tesla1856` (se teclea con el juego abierto, sin campo de texto). En el código solo está su hash (`TEACH_HASH` en `src/main.js`); para cambiarla, calcula `cyrb53(nueva, 40417)` con `src/util.js` y sustituye el hash.
