# Simplificaciones de la física

El simulador resuelve el circuito por análisis nodal en cada instante. Lo que se ha simplificado:

- **Instalación de 230 V:** se calcula con valores eficaces, como si fuera continua. Sin factor de potencia. El movimiento de vaivén de los electrones es solo dibujo.
- **Capítulos 5 y 6:** la onda se calcula de verdad en el tiempo, a cámara lenta. El conmutador de la fuente va a 1 kHz en vez de a decenas o cientos de kHz.
- **Diodos y LED:** caída fija (0,7 V y unos 2 V) y una resistencia pequeña.
- **Bombillas:** resistencia constante. En una de filamento sube al calentarse.
- **Magnetotérmico:** el disparo térmico ocurre en segundos en vez de en minutos. No dispara por debajo de 1,13 veces su calibre; el magnético actúa a partir de 7 veces.
- **Diferencial:** salta justo por encima de su valor nominal. Los reales pueden saltar desde la mitad.
- **Temperatura del cable:** 25 °C más un término con el cuadrado de la corriente. Los amperios admisibles (15, 21, 27 y 36 A) son del orden de los de la ITC-BT-19 para cobre bajo tubo.
- **Paco:** 1.000 Ω entre dos puntos cualesquiera, orden de magnitud de una persona con la piel mojada.
- **Tierra:** 15 Ω la pica de la casa y 2 Ω la del transformador, en esquema TT.
- **Transformadores:** ideales, con una pequeña resistencia.
- **Precios de la luz:** de ejemplo.
- **Contador:** corta a los dos segundos de pasarse de la potencia contratada. Uno real tarda más.
