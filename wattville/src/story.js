// La investigación. Cada misión existe porque el caso la necesita:
//   at: dónde ocurre · why: para qué sirve en el caso · intro: antes · end: después, en la calle · clue: pista que se apunta
// En una línea de diálogo, el tercer valor es una señal para la escena (off, on, water, sign, bench).

export const NIGHTS = ['Faltan 9 noches', 'Faltan 8 noches', 'Faltan 6 noches', 'Faltan 5 noches', 'Faltan 4 noches', 'Faltan 2 noches', 'Falta 1 noche', 'Nochevieja'];

export const STORY = {
  // ── 0 · La primera noche ──
  '0.1': { at: 'amparo', why: 'Sin linterna no podemos ir a mirar el cuadro de la plaza.',
    intro: [
      ['narr', 'Wattville. Acabas de llegar al pueblo y duermes en el cuarto que hay encima de la ferretería.'],
      ['narr', '22:10. Las tiendas, las casas y todas las farolas se apagan de golpe.', 'off'],
      ['amparo', 'Tranquilidad. Soy Amparo: llevo la ferretería y soy la electricista del pueblo. Esto pasa todas las noches a la misma hora, desde la tormenta de octubre.'],
      ['amparo', 'Hay que ir al cuadro de la plaza a dar la luz otra vez, y mi linterna no funciona. Está ahí, desmontada en la mesa. Arrastra de un borne a otro para tender un cable.'],
    ] },
  '0.2': { at: 'cuadro', why: 'La linterna ha fallado a medio camino y hay que repararla con lo que llevamos encima.',
    intro: [
      ['narr', 'Llegáis al armario amarillo, el cuadro que da luz a medio pueblo. Encima duerme un gato. La linterna parpadea y se apaga.'],
      ['amparo', 'Se ha partido la lengüeta que une la pila con la bombilla. Vacía los bolsillos: necesitamos algo que deje pasar la corriente. Prueba uno por uno.'],
    ],
    end: [
      ['narr', 'Con luz, Amparo abre el armario. Hay una fila de palancas y una está bajada: la más ancha, la que tiene un botón con una T.'],
      ['amparo', 'Siempre es esta. La subo y…', 'on'],
      ['amparo', 'Luz hasta mañana a las 22:10. Este cuadro es provisional y la compañía se lo lleva el 1 de enero. Si para entonces no sabemos qué lo hace saltar, el pueblo pasa el invierno a oscuras.'],
      ['amparo', 'Yo tengo cuarenta años de oficio y las rodillas fatal. Tú tienes buenas rodillas. Te quedas en el cuarto, te enseño el oficio y lo investigamos entre los dos. ¿Trato? En la puerta tienes una bici.'],
    ],
    clue: { t: 'Cada noche a las 22:10 salta siempre la misma palanca del cuadro de la plaza: la más ancha, con un botón T.' } },

  // ── 1 · Preparar la guardia ──
  '1.1': { at: 'amparo', why: 'Esta noche vigilaremos el cuadro. A las 22:10 se irá la luz, así que hace falta un farol que no dependa de ella.',
    intro: [
      ['amparo', 'Plan para hoy: esta noche nos plantamos delante del cuadro y miramos qué pasa. Pero no quiero estar a oscuras justo en el momento importante.'],
      ['amparo', 'Este farol es de 4,5 voltios y mis pilas son de 1,5. Empieza con una sola, a ver qué tal alumbra.'],
    ] },
  '1.2': { at: 'amparo', why: 'El farol se ha quedado flojo. Hay que saber qué pila falla antes de la guardia.',
    intro: [
      ['narr', 'Una hora después, el farol casi no alumbra. Amparo saca otras pilas de un cajón.'],
      ['amparo', 'Una de estas cuatro está gastada, y por fuera son iguales. No vamos a adivinar: vamos a medir. Arrastra las puntas del polímetro, la roja al + y la negra al −.'],
    ] },
  '1.3': { at: 'amparo', why: 'Esta noche mediremos la corriente que sale del cuadro. Primero hay que entender qué significa ese número.',
    intro: [
      ['amparo', 'Farol listo. Ahora, la herramienta de esta noche: la pinza. Abraza un cable y dice cuánta corriente pasa por él.'],
      ['amparo', 'De poco sirve un número si no sabes de qué depende. Practica con esta batería: los voltios empujan, los ohmios frenan y los amperios son lo que pasa.'],
    ] },
  '1.4': { at: 'amparo', why: 'Montamos un chivato: una lucecita que está encendida mientras hay luz y se apaga en el momento exacto del corte.',
    intro: [
      ['amparo', 'Quiero saber a quién se le va la luz primero. Pondremos una lucecita roja en seis edificios, un chivato en cada uno. La que antes se apague nos dirá por dónde empezar.'],
      ['amparo', 'Un LED es perfecto porque gasta poquísimo. Pero casi no frena la corriente, así que sin una resistencia delante se quema. Lo quiero brillante, entre 10 y 22 mA. Tengo de sobra: experimenta.'],
    ] },
  '1.5': { at: 'cuadro', why: 'Hay que conectar los chivatos de forma que uno estropeado no apague los demás. Si no, no sabremos quién cayó primero.',
    intro: [
      ['amparo', 'Los chivatos se conectan aquí, junto al cuadro. Vamos a ensayar con tres bombillas de la guirnalda de Navidad, que las veremos mejor.'],
      ['amparo', 'Mal empezamos: hay una fundida y no se enciende ninguna. El polímetro está en ohmios. Si marca OL, por ahí no pasa nada.'],
    ],
    end: [
      ['narr', '22:09. Seis chivatos encendidos, uno por edificio. Amparo mira el reloj. Tú miras las luces.'],
      ['narr', '22:10. Se apagan los seis. A la vez.', 'off'],
      ['amparo', 'Ninguno antes que otro. Interesante… La subo y nos vamos a dormir. Mañana, a pensar.', 'on'],
    ],
    clue: { t: 'Los seis edificios se apagan a la vez, ninguno antes que otro.' } },

  // ── 2 · Walter ──
  '2.1': { at: 'walter', why: 'Walter toca su propia instalación. Para revisarla hay que saber qué hace cada cable de la pared.',
    intro: [
      ['walter', '¿Yo, sospechoso? Vale, la instalación la hice yo. Y vale, a las 22:10 subo a dormir y enciendo la luz de la escalera. ¡Pero es casualidad!'],
      ['amparo', 'Pues lo comprobamos. Tú y yo, primero al panel de prácticas. Aquí ya son 230 voltios: con corriente no se toca un cable.'],
      ['amparo', 'Marrón, la fase, la que trae la tensión. Azul, el neutro, el camino de vuelta. Verde y amarillo, la tierra, el camino de emergencia.'],
    ] },
  '2.2': { at: 'walter', why: 'Walter enciende la luz de la escalera justo a las 22:10. ¿Será eso?',
    intro: [
      ['walter', 'Esta es la luz de las 22:10. La enciendo abajo, subo, y arriba no la puedo apagar. Bajo, apago y subo a oscuras. Todas las noches.'],
      ['amparo', 'Primero la dejamos bien y luego probamos si apaga el pueblo. Necesitas dos conmutadores. No cortan: eligen. La patilla C se une con la 1 o con la 2.'],
    ],
    end: [['narr', 'Encendéis y apagáis la luz de la escalera veinte veces. Las farolas ni se inmutan.'], ['amparo', 'La escalera no es. Pero en este cuadro hay más cosas raras.']],
    clue: { t: 'La luz de la escalera de Walter no apaga el pueblo.' } },
  '2.3': { at: 'walter', why: '¿Y si Walter enciende demasiadas cosas a la vez? Veamos qué salta cuando pasa eso.',
    intro: [
      ['walter', 'Bueno, por la noche también pongo la estufa. Y el hervidor. Y la tele, y el ordenador… Todo en el mismo circuito, que queda más limpio.'],
      ['amparo', 'Este es tu cuadro, en la maqueta. Cada palanca es un magnetotérmico, un PIA. Los tuyos aguantan 16 amperios. A ver qué pasa si lo encendemos todo.'],
    ] },
  '2.4': { at: 'walter', why: 'Si el PIA de Walter no salta cuando debe, el exceso de corriente podría llegar hasta el cuadro de la plaza.',
    intro: [
      ['walter', 'El del horno ya no salta nunca. En octubre le puse uno de 25 amperios en vez del de 10 y se acabó el problema.'],
      ['amparo', '¿En octubre? ¿Cuando empezaron los apagones? Walter, si tu protección no corta, el problema puede subir hasta el cuadro de la plaza. ¿Y qué cable hay detrás?'],
      ['walter', '¿Qué cable?'],
      ['amparo', 'Ay, madre.'],
    ] },
  '2.5': { at: 'walter', why: 'Lo último que queda en casa de Walter: un circuito que salta al instante, como el de la plaza.',
    intro: [
      ['walter', 'Ya que estáis: el de las luces salta nada más subirlo. Y son tres bombillas de nada.'],
      ['amparo', 'Al instante… igual que en la plaza. Esto me interesa. Súbelo una vez, solo una, y fíjate en cómo salta.'],
    ],
    end: [
      ['narr', 'Esa noche, la casa de Walter está arreglada de arriba abajo. Todos miráis el reloj.'],
      ['narr', '22:10. A oscuras.', 'off'],
      ['walter', '¡Ajá! ¡Inocente!'],
      ['amparo', 'Inocente. Y hemos aprendido algo mejor: lo que falla en una casa hace saltar lo de esa casa. Nunca llegó a la plaza.', 'on'],
    ],
    clue: { t: 'Una sobrecarga o un cortocircuito en una casa hacen saltar el PIA de esa casa, no el cuadro de la plaza.', out: 'walter' } },

  // ── 3 · Julia ──
  '3.1': { at: 'julia', why: 'Si no es una avería en una casa, quizá sea la suma de todas. Empezamos por quien más gasta: el horno de Julia.',
    intro: [
      ['julia', 'Ya sé que todo el mundo mira mi horno. A las diez de la noche dejo la masa lista para el día siguiente, sí. ¿Eso es delito?'],
      ['amparo', 'No, pero puede que entre todos pidamos demasiado a esa hora. Vamos a medir. ¿Cuánto pide ese horno?'],
      ['julia', 'La etiqueta se quemó en 2009.'],
    ] },
  '3.2': { at: 'julia', why: 'Hacemos la prueba: quitar todo el consumo de Julia de las 22:10. Si es por gastar mucho, esta noche no habrá apagón.',
    intro: [
      ['amparo', 'Experimento: hoy, a las 22:10, aquí no puede haber nada encendido salvo la cámara fría. Si el cuadro aguanta, era por exceso de consumo.'],
      ['julia', '¿Y mi pan? Tiene que estar a las 8. Y ya que movemos las cosas de hora, que me salga barato.'],
      ['amparo', 'Vatios es la velocidad a la que gastas. Lo que pagas son vatios por horas, kilovatios hora, y cada hora tiene su precio. Organízale el día sin pasar de 4,6 kW.'],
    ],
    end: [
      ['julia', '¡Me sale casi a la mitad! Aunque esta noche no haya apagón, yo ya he ganado.'],
      ['narr', '22:09. Amparo pone la pinza en el cable del cuadro: entre todos piden 13 amperios. El cuadro aguanta 170.'],
      ['narr', '22:10.', 'off'],
      ['amparo', 'Trece amperios de ciento setenta. No es por gastar mucho. Julia, te debo una disculpa y tú me debes un cruasán.', 'on'],
    ],
    clue: { t: 'A las 22:10 el centro solo pide 13 A de los 170 que aguanta el cuadro. No es exceso de consumo.', out: 'julia' } },

  // ── 4 · Farah ──
  '4.1': { at: 'farah', why: 'Una lavadora que da calambre es corriente que se escapa. Ni sobrecarga ni cortocircuito: algo que aún no hemos visto.',
    intro: [
      ['farah', 'A las diez pongo la lavadora de la clínica, con las batas del día, y me da calambre. Le he puesto un cartel de «no tocar». ¿Es grave?'],
      ['amparo', 'Lo bastante para que de aquí en adelante la toque Paco.'],
      ['narr', 'Paco es el maniquí de prácticas de la clínica. Lleva mil ohmios dentro, como una persona con las manos mojadas.'],
      ['amparo', 'Un cable suelto toca la chapa por dentro. Y tu PIA no salta. O sea que hay averías que un PIA no ve… Eso me da una idea.'],
    ] },
  '4.2': { at: 'farah', why: 'El aparato que detecta fugas es ancho y tiene un botón T. ¿A qué te suena?',
    intro: [
      ['amparo', 'Mira bien el diferencial que acabamos de poner. Es ancho. Y tiene un botón con una T.'],
      ['farah', 'Pues no hay quien lo suba. Se cae solo.'],
      ['amparo', 'Porque hace su trabajo. Es un portero que cuenta los que entran y los que salen. Si faltan 30 miliamperios, cierra. Uno de tus aparatos pierde corriente. ¿Cuál?'],
    ],
    end: [
      ['narr', 'Esa noche, 22:10. En la clínica no salta nada. En la plaza, sí.', 'off'],
      ['farah', 'Entonces, ¿yo tampoco soy?'],
      ['amparo', 'Tú tampoco. Pero nos has dado la clave.', 'on'],
    ],
    clue: { t: 'La palanca ancha con botón T es un diferencial: salta cuando la corriente se escapa a tierra.', out: 'farah' } },
  '4.3': { at: 'farola', why: 'La fuga está fuera de los edificios. Empezamos por las farolas, y para abrir una hay que trabajar sin tensión.',
    intro: [
      ['amparo', 'Si la fuga está fuera de los edificios, lo primero son las farolas. Esta lleva fundida desde la tormenta: buena candidata. Hay que abrirla.'],
      ['farah', 'En el quirófano tenemos una lista de pasos y nadie se la salta, ni el jefe. ¿Vosotros?'],
      ['amparo', 'Igual. Y la aprendimos igual: por sustos ajenos. A ver si la sacas tú.'],
    ],
    end: [['narr', 'Dentro de la farola, todo seco y limpio. Ni rastro de fuga.'], ['amparo', 'Farolas descartadas. Algo pasa ahí fuera a las 22:10, y no sabemos qué. Necesitamos a alguien que estuviera escuchando.']],
    clue: { t: 'La fuga está fuera de los edificios. Las farolas están secas y bien.' } },

  // ── 5 · Hertha ──
  '5.1': { at: 'hertha', why: 'Hertha, la de la radio, graba el pueblo cada noche, pero un zumbido tapa todo lo demás. Para quitarlo hay que saber de dónde sale.',
    intro: [
      ['hertha', '¡Pasad! Bienvenidos a Radio Wattville. A las 22:00 en punto grabo los sonidos del pueblo para mi programa. Tengo las 60 noches del apagón. Pero hay un zumbido encima que no deja oír nada.'],
      ['amparo', 'Si está ahí, está en los cables. Es el sonido de la corriente del enchufe.'],
      ['hertha', '¿La corriente suena? Tengo aquí un imán, una bobina y una manivela. Enseñadme.'],
    ] },
  '5.2': { at: 'hertha', why: 'Las cintas solo se oyen en un magnetófono antiguo que va con continua. Hay que darle lo mismo que daría el enchufe, ni más ni menos.',
    intro: [
      ['hertha', 'Ahora sé qué nota hay que filtrar. Pero mi magnetófono bueno, el antiguo, solo funciona con corriente continua. ¿Cuántos voltios le doy? El enchufe dice 230 y mi osciloscopio dibuja picos de 325.'],
      ['amparo', 'Si te equivocas, lo quemas con las cintas dentro. Compruébalo antes con dos bombillas iguales: una al enchufe y otra a la continua. Cuando brillen igual, ese es el número.'],
    ],
    end: [['narr', 'El magnetófono gira. Hertha quita el zumbido y sube el volumen: 21 de diciembre, 22:09.'], ['narr', 'Un clic. Un siseo. Y agua. Diez segundos después, silencio.'], ['hertha', 'Está en las sesenta noches. Siempre igual. Clic, siseo, agua… y se va la luz.'], ['amparo', '¿Agua? ¿En diciembre?']],
    clue: { t: 'Diez segundos antes del corte se oye un clic, un siseo y agua en la plaza.', out: 'hertha' } },
  '5.3': { at: 'caseta', why: 'La compañía dice que el fallo no viene de fuera. Lo comprobamos siguiendo la luz hasta donde entra en el pueblo.',
    intro: [
      ['amparo', 'Antes de ir a por el agua, cerremos una puerta. ¿Y si el corte viene de fuera? Aquí llega la electricidad de la central, a kilómetros.'],
      ['hertha', 'Mi abuela decía que en su pueblo la luz llegaba amarilla y triste, por lo lejos que estaba la central.'],
      ['amparo', 'Porque el cable también frena. Mira la maqueta: así entenderás qué hace esta caseta.'],
    ],
    end: [['narr', 'En la puerta de la caseta hay un registro de la compañía. Ni un solo corte desde octubre.'], ['amparo', 'De fuera llega perfecta. El problema está entre esta caseta y los edificios. O sea, en el pueblo, delante de nuestras narices.']],
    clue: { t: 'La luz llega bien desde fuera: la caseta no registra ningún corte.' } },

  // ── 6 · Omar ──
  '6.1': { at: 'omar', why: 'La cámara de los recreativos apunta a la plaza, pero su PC se apaga al abrir el vídeo. Hay que entender su fuente para arreglarlo.',
    intro: [
      ['omar', 'Hago directos desde aquí y tengo todas las noches grabadas. La cámara de la puerta apunta justo a la plaza. Pero abro el vídeo, la gráfica se pone a trabajar y… se apaga el PC.'],
      ['amparo', 'Eso huele a fuente de alimentación: la caja que convierte los 230 de alterna del enchufe en 12 de continua. Si falla, se apaga justo cuando el PC le pide más.'],
      ['amparo', 'Las de verdad no se abren jamás, y ahora verás por qué. Construiremos una en pequeño, a 12 voltios, para saber qué buscar.'],
    ] },
  '6.2': { at: 'omar', why: 'La salida del puente sube y baja. Un PC no aguanta eso: hay que alisarla.',
    intro: [['omar', 'Vale, el puente ya viene en una sola pieza. Pero con esas montañas mi PC no arranca. ¿Cómo las aplanamos?'], ['amparo', 'Con un embalse. Se llena cuando llueve y suelta agua cuando no. En electricidad se llama condensador.']] },
  '6.3': { at: 'omar', why: 'Falta bajar la tensión hasta 12 V y que no se mueva aunque la gráfica pida el doble. Justo lo que a Omar le falla.',
    intro: [
      ['omar', 'Ya es casi plana, pero son demasiados voltios. La gráfica quiere 12. ¿Una resistencia que se coma el resto?'],
      ['amparo', 'Tendrías una estufa. En vez de frenar, se conmuta: un interruptor electrónico que abre y cierra tan rápido que lo que cuenta es la media.'],
      ['amparo', 'En una fuente real, decenas de miles de veces por segundo o más. Aquí va a cámara lenta para que lo veas.'],
    ] },
  '6.4': { at: 'omar', why: 'Ahora que sabes qué debe salir de una fuente, buscamos el fallo en la de Omar.',
    intro: [['omar', 'Esta es la mía, conectada a un probador. ¿Por qué se me apaga?'], ['amparo', 'Por fuera sí se puede medir: 12 voltios como mucho. Está enchufada y el PC apagado. ¿Seguro que no hay nada vivo?']] },
  '6.5': { at: 'omar', why: 'Con una fuente nueva, el PC aguantará y por fin veremos el vídeo.',
    intro: [['omar', 'Fuente nueva. He pillado una de 450 vatios en oferta.'], ['amparo', '¿Has sumado lo que piden las piezas?'], ['omar', '…¿Había que sumar?']],
    end: [
      ['narr', 'El PC arranca. El vídeo se abre. La gráfica acelera y no se apaga.'],
      ['narr', 'En la pantalla, la plaza a las 22:09:50. De entre los setos salen chorros de agua. A las 22:10, todo negro.', 'water'],
      ['omar', '¿Tenemos riego automático?'],
      ['amparo', 'Lo programó el ayuntamiento hace veinte años. Nadie se acordaba. Agua, y una fuga fuera de los edificios. Mañana es 31: montamos guardia.'],
    ],
    clue: { t: 'En el vídeo de Omar, el riego de la plaza arranca a las 22:09:50, diez segundos antes del corte.', out: 'omar' } },

  // ── 7 · Nochevieja ──
  '7.1': { at: 'cartel', why: 'A las 22:10 nos quedaremos sin enchufes. El farol y la cámara necesitan una batería que aguante la guardia.',
    intro: [['narr', '31 de diciembre. Mañana retiran el cuadro.'], ['omar', 'La cámara pide 10 vatios y el farol grande, 14. Cuando salte el cuadro, adiós enchufes.'], ['amparo', 'Guardia de nueve de la noche a dos de la mañana. Cinco horas. Ya sabes hacer esta cuenta.']],
    end: [
      ['narr', '21:58. Mantas, chocolate de Julia y medio pueblo en la plaza. Paco también ha venido.'],
      ['narr', '22:09:50. Clic. Un siseo entre los setos. Y agua.', 'water'],
      ['hertha', '¡Ese es mi siseo!'],
      ['narr', '22:10.', 'off'],
      ['amparo', 'El agua moja algo que no debería. ¡Al cuadro!'],
    ],
    clue: { t: 'Comprobado en directo: arranca el riego y, diez segundos después, salta el diferencial.' } },
  '7.2': { at: 'cuadro', why: 'Sabemos que es una fuga, que está en la plaza y que tiene que ver con el agua. Falta el sitio exacto.',
    intro: [['amparo', 'Una fuga, en la plaza, con agua. Yo pongo las manos y tú, la cabeza. Tú mandas.']],
    end: [['narr', '22:41. El agua corre por la plaza y el pueblo sigue encendido.', 'on'], ['farah', '¡No se va! ¡Está regando y no se va!'], ['walter', 'Yo siempre dije que era el riego.'], ['narr', 'Todos miran a Walter.', 'mirar'], ['amparo', 'Queda una cosa. El cartel de la plaza. Esa caja era la suya, y lleva a oscuras desde octubre. Lo puso mi marido. Me gustaría que lo encendieras tú.']],
    clue: { t: 'CASO RESUELTO: la tormenta arrancó la tapa de la caja del cartel. El riego la inundaba y la corriente se escapaba a tierra.' } },
  '7.3': { at: 'cartel', why: 'Una instalación nueva y completa para el cartel. Todo lo que has aprendido, en un solo montaje.',
    intro: [['amparo', 'Sin ayudas. Diferencial, magnetotérmico, interruptor en la fase, tierra al metal y cada cable con su color. Como si fuera para siempre. Porque lo es.']],
    end: [
      ['narr', 'Las letras parpadean, se lo piensan y se encienden. Son las 23:58.', 'sign'],
      ['amparo', 'Lo pintó mi marido. Decía que en este pueblo vivían todas las unidades de medida.'],
      ['narr', '¿Todas las unidades?'],
      ['amparo', 'Amparo, amperios. Walter, vatios: en inglés, watt. Julia, julios. Farah, faradios. Hertha, hercios. Omar, ohmios. Candela, candelas. Kelvin, Pascual, Newton, Celsa, Becky… búscalos en tu libro de física. Y el gato…'],
      ['narr', 'El gato se llama Voltio. Lleva toda la historia durmiendo encima del cuadro, que es donde menos frío hace.'],
      ['amparo', 'Solo faltaba alguien que lo conectara todo. Feliz año, aprendiz.'],
    ] },
};

/** Lo que cuentan los vecinos si te paras a hablar. [antes de investigarlos, después] */
export const CHATTER = {
  cine: [['Una película sin luces de fuera no es una película.'], ['¿Has visto mi letrero? Se ve desde el depósito.']],
  barberia: [['Mi poste solo sabe girar hacia un lado. Como yo.'], ['Izquierda, abierto. Derecha, cerrado. Ahora mismo, siesta.']],
  gasolinera: [['¿Bici o minimoto? A pedales no me compras gasolina.'], ['El botón rojo es precioso. No lo pulses.']],
  cafeteria: [['A mediodía esto es una locura.'], ['Freidora, plancha y hervidor. Me lo sé de memoria.']],
  escuela: [['Los niños preguntan mucho. Menos mal.'], ['Voltaje, el robot, ya sabe saludar.']],
  taller: [['Aquí arreglo motores. Los enchufes, mejor tú.'], ['¿Qué tal corre la minimoto?']],
  deposito: [['Ciento doce escalones. Los he contado muchas veces.'], ['Desde arriba se ve todo el pueblo encendido.']],
  amparo: [['Primero medir, luego opinar.', 'Si te pierdes, abre la libreta: ahí está todo lo que sabemos del caso.'], ['Mira este pueblo encendido. Ha valido la pena.']],
  walter: [['A las 22:10 estoy subiendo a dormir. Eso no es delito, ¿no?', 'La casa la hice yo. Se nota, ¿verdad?'], ['Dos conmutadores. ¡Dos! Subo y bajo solo por gusto.', 'Desde que me arreglasteis el horno duermo mucho mejor.']],
  julia: [['A las diez dejo la masa y me acuesto. Me levanto a las cuatro, así que no me miréis así.'], ['Ahora horneo en hora barata. ¿Un cruasán?']],
  farah: [['A las diez pongo la lavadora de la clínica y cierro.'], ['Paco vuelve a estar en la sala de espera. Asusta un poco, pero le tenemos cariño.']],
  hertha: [['Shhh. A las 22:00 empiezo a grabar. Todas las noches, el pueblo entero.'], ['Clic, siseo, agua. Es casi una canción. La pongo en la radio.']],
  omar: [['A las diez estoy en directo y se me corta siempre. Mis seguidores ya lo cuentan en voz alta.'], ['Vídeo arreglado, PC arreglado y encima no era yo. Que conste.']],
};
