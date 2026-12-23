// Lote 2 de datos (v1.8): Ingeniería eléctrica, Electrónica e Instalaciones eléctricas.
// Investigación con ChatGPT, revisada antes de cargarla.
import type { FactType } from '../types/facts';

export interface BatchFact {
  slug: string;
  titulo: string;
  texto: string;
  tema: string | null;
  origen: string | null;
  categoria: string;
  tipo: FactType;
}

export const BATCH_2: BatchFact[] = [
  {
    "slug": "ley-de-ohm-relacion-voltaje-corriente-resistencia",
    "titulo": "La corriente depende del voltaje y la resistencia",
    "texto": "La Ley de Ohm establece que la corriente eléctrica aumenta cuando aumenta el voltaje, siempre que la resistencia permanezca constante. Sin embargo, en componentes no lineales, como diodos y ciertos dispositivos electrónicos, la relación entre voltaje y corriente no es constante y debe analizarse mediante sus curvas características.",
    "tema": "Ley de Ohm",
    "origen": "Investigación con ChatGPT",
    "categoria": "ingenieria-electrica",
    "tipo": "curiosidad"
  },
  {
    "slug": "kirchhoff-conservacion-de-corriente-y-voltaje",
    "titulo": "La corriente que entra también debe salir",
    "texto": "La primera ley de Kirchhoff establece que la suma de las corrientes que entran a un nodo es igual a la suma de las que salen. Esto se fundamenta en la conservación de la carga eléctrica. Su segunda ley establece que la suma algebraica de las tensiones en una trayectoria cerrada es cero, principio fundamental para analizar circuitos complejos.",
    "tema": "Leyes de Kirchhoff",
    "origen": "Investigación con ChatGPT",
    "categoria": "ingenieria-electrica",
    "tipo": "curiosidad"
  },
  {
    "slug": "factor-de-potencia-y-corriente-electrica",
    "titulo": "Un motor puede consumir más corriente sin aumentar su potencia útil",
    "texto": "Un motor con bajo factor de potencia puede demandar más corriente para entregar la misma potencia activa. Esto ocurre porque también necesita potencia reactiva para establecer sus campos magnéticos. El resultado puede ser un mayor calentamiento de conductores y transformadores, además de una mayor ocupación de su capacidad eléctrica.",
    "tema": "Factor de potencia",
    "origen": "Investigación con ChatGPT",
    "categoria": "ingenieria-electrica",
    "tipo": "curiosidad"
  },
  {
    "slug": "sistema-trifasico-campos-magneticos-rotatorios",
    "titulo": "La alimentación trifásica permite crear campos magnéticos giratorios",
    "texto": "En un motor de inducción trifásico, las corrientes desfasadas entre sí producen un campo magnético giratorio en el estator. Este campo induce corrientes en el rotor y genera el par necesario para producir movimiento. Por esta razón, los motores trifásicos pueden arrancar sin necesitar un circuito auxiliar de arranque como muchos motores monofásicos.",
    "tema": "Sistemas trifásicos",
    "origen": "Investigación con ChatGPT",
    "categoria": "ingenieria-electrica",
    "tipo": "curiosidad"
  },
  {
    "slug": "calculo-corriente-ley-de-ohm",
    "titulo": "Cálculo de corriente mediante la Ley de Ohm",
    "texto": "La Ley de Ohm permite calcular la corriente, el voltaje o la resistencia de un circuito resistivo. Las fórmulas principales son: I = V / R, V = I · R y R = V / I. I representa la corriente en amperios (A), V el voltaje en voltios (V) y R la resistencia en ohmios (Ω). Para aplicarla directamente, debe considerarse una relación óhmica entre tensión y corriente.",
    "tema": "Ley de Ohm",
    "origen": "Investigación con ChatGPT",
    "categoria": "ingenieria-electrica",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "potencia-activa-reactiva-y-aparente",
    "titulo": "Cálculo de potencias en corriente alterna",
    "texto": "En corriente alterna se distinguen tres magnitudes: potencia activa, reactiva y aparente. Para una carga monofásica sinusoidal: P = V · I · cos φ (W), Q = V · I · sen φ (var) y S = V · I (VA). La relación entre ellas es S² = P² + Q². Estas expresiones utilizan valores eficaces de tensión y corriente y suponen condiciones sinusoidales.",
    "tema": "Potencia eléctrica",
    "origen": "Investigación con ChatGPT",
    "categoria": "ingenieria-electrica",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "calculo-corriente-motor-trifasico",
    "titulo": "Cálculo de corriente en motores trifásicos",
    "texto": "Para estimar la corriente de entrada de un motor trifásico se utiliza I = P / (√3 · V · η · cos φ), donde P es la potencia mecánica de salida en W, V es la tensión entre fases, η es el rendimiento y cos φ es el factor de potencia. Los valores deben corresponder al punto de funcionamiento considerado. Para dimensionar conductores y protecciones deben consultarse las corrientes de placa y los requisitos aplicables de NFPA 70 (NEC).",
    "tema": "Motores trifásicos",
    "origen": "Investigación con ChatGPT",
    "categoria": "ingenieria-electrica",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "compensacion-reactiva-factor-potencia",
    "titulo": "Corrección del factor de potencia con capacitores",
    "texto": "La compensación de potencia reactiva mediante capacitores permite reducir la demanda de corriente reactiva de una instalación. Para estimar la compensación requerida se utiliza Qc = P · (tan φ1 − tan φ2), donde P es la potencia activa en kW, φ1 corresponde al ángulo inicial y φ2 al ángulo objetivo. Qc se expresa en kVAr. La selección debe considerar armónicos, resonancia, tensión de operación y variaciones de carga.",
    "tema": "Compensación de energía reactiva",
    "origen": "Investigación con ChatGPT",
    "categoria": "ingenieria-electrica",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "diodo-conduce-en-una-sola-direccion",
    "titulo": "El diodo permite controlar el sentido de la corriente",
    "texto": "Un diodo semiconductor permite el paso de corriente principalmente en una dirección cuando está polarizado directamente y la bloquea en polarización inversa, dentro de sus límites de operación. Sin embargo, no es un interruptor perfecto: presenta una caída de tensión en conducción y una pequeña corriente de fuga en bloqueo.",
    "tema": "Diodos semiconductores",
    "origen": "Investigación con ChatGPT",
    "categoria": "electronica",
    "tipo": "curiosidad"
  },
  {
    "slug": "transistor-como-interruptor-electronico",
    "titulo": "Un transistor puede sustituir a un interruptor mecánico",
    "texto": "Los transistores pueden funcionar como interruptores electrónicos controlados mediante una señal eléctrica. En aplicaciones industriales se utilizan para activar relés, controlar motores y conmutar cargas mediante circuitos adecuados. A diferencia de un interruptor mecánico, no necesitan contactos móviles, aunque deben respetarse sus límites de corriente, tensión y disipación térmica.",
    "tema": "Transistores",
    "origen": "Investigación con ChatGPT",
    "categoria": "electronica",
    "tipo": "curiosidad"
  },
  {
    "slug": "capacitor-almacena-energia-en-campo-electrico",
    "titulo": "Un capacitor puede mantener energía después de desconectar la alimentación",
    "texto": "Un capacitor almacena energía en un campo eléctrico y puede conservar una carga incluso después de desconectar el equipo de la alimentación. La energía almacenada depende de su capacitancia y del voltaje aplicado. Por esta razón, las fuentes de alimentación y los variadores pueden presentar tensiones peligrosas durante un tiempo después de apagarse.",
    "tema": "Capacitores",
    "origen": "Investigación con ChatGPT",
    "categoria": "electronica",
    "tipo": "curiosidad"
  },
  {
    "slug": "puente-rectificador-utiliza-cuatro-diodos",
    "titulo": "Un puente rectificador aprovecha ambos semiciclos de corriente alterna",
    "texto": "Un puente rectificador monofásico de onda completa utiliza cuatro diodos para convertir corriente alterna en una señal unidireccional pulsante. Durante cada semiciclo conducen dos diodos diferentes, manteniendo la misma polaridad en la salida. Esto permite aprovechar ambos semiciclos y obtener una frecuencia de rizado doble respecto a la frecuencia de entrada.",
    "tema": "Rectificación de corriente alterna",
    "origen": "Investigación con ChatGPT",
    "categoria": "electronica",
    "tipo": "curiosidad"
  },
  {
    "slug": "identificacion-polaridad-diodo-semiconductor",
    "titulo": "Identificación de ánodo y cátodo en un diodo",
    "texto": "Un diodo convencional tiene dos terminales: ánodo y cátodo. En muchos diodos axiales, una banda pintada identifica el cátodo. Para comprobarlo con un multímetro en modo diodo, se conecta la punta roja al ánodo y la negra al cátodo; un diodo de silicio común suele mostrar aproximadamente entre 0.5 y 0.8 V en conducción. En sentido inverso normalmente indica circuito abierto, si el componente está en buen estado y fuera del circuito.",
    "tema": "Identificación y prueba de diodos",
    "origen": "Investigación con ChatGPT",
    "categoria": "electronica",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "transistor-bjt-terminales-y-funcionamiento",
    "titulo": "Terminales y funcionamiento de un transistor BJT",
    "texto": "Un transistor BJT tiene tres terminales: base, colector y emisor. Puede ser de tipo NPN o PNP y utilizarse como amplificador o interruptor electrónico. En un NPN de silicio, la base debe estar aproximadamente 0.6 a 0.7 V por encima del emisor para conducir en condiciones habituales. La disposición física de terminales y los límites de operación varían según el modelo.",
    "tema": "Transistores BJT",
    "origen": "Investigación con ChatGPT",
    "categoria": "electronica",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "calculo-capacitancia-energia-almacenada",
    "titulo": "Cálculo de capacitancia y energía almacenada",
    "texto": "La capacitancia indica la capacidad de un capacitor para almacenar carga eléctrica. Se calcula mediante C = Q / V, donde C se expresa en faradios, Q en culombios y V en voltios. La energía almacenada se calcula con E = ½ · C · V² y se expresa en julios. Antes de intervenir un circuito, debe verificarse la descarga del capacitor mediante un procedimiento seguro.",
    "tema": "Capacitancia y energía eléctrica",
    "origen": "Investigación con ChatGPT",
    "categoria": "electronica",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "fuente-conmutada-eficiencia-electronica",
    "titulo": "Funcionamiento de una fuente de alimentación conmutada",
    "texto": "Una fuente conmutada convierte energía eléctrica mediante dispositivos semiconductores que operan a alta frecuencia. Generalmente incorpora rectificación, filtrado, conmutación, transformación o conversión de tensión y regulación. Su eficiencia se calcula como η = (P salida / P entrada) · 100 %. Para mantenimiento deben revisarse capacitores, semiconductores, conexiones, ventilación y señales de salida, respetando los procedimientos de seguridad.",
    "tema": "Fuentes de alimentación",
    "origen": "Investigación con ChatGPT",
    "categoria": "electronica",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "caida-de-tension-afecta-rendimiento-equipos",
    "titulo": "Una caída de tensión puede provocar problemas en motores",
    "texto": "Cuando la tensión disminuye en los terminales de un motor, puede reducirse su capacidad de desarrollar par, especialmente durante el arranque. En motores de inducción, el par de arranque es aproximadamente proporcional al cuadrado de la tensión, bajo condiciones comparables. Una caída excesiva puede provocar arranques prolongados, calentamiento y disparos de protecciones.",
    "tema": "Caída de tensión",
    "origen": "Investigación con ChatGPT",
    "categoria": "instalaciones-electricas",
    "tipo": "curiosidad"
  },
  {
    "slug": "calibre-conductor-no-determina-solo-ampacidad",
    "titulo": "Dos conductores del mismo calibre pueden soportar corrientes diferentes",
    "texto": "La capacidad de conducción de corriente de un conductor no depende únicamente de su sección. También influyen el material, el aislamiento, la temperatura ambiente, la cantidad de conductores portadores de corriente y las condiciones de instalación. Por eso, dos conductores del mismo calibre pueden tener ampacidades diferentes según las tablas y factores de corrección aplicables.",
    "tema": "Ampacidad de conductores",
    "origen": "Investigación con ChatGPT",
    "categoria": "instalaciones-electricas",
    "tipo": "curiosidad"
  },
  {
    "slug": "puesta-a-tierra-no-sustituye-conductor-neutro",
    "titulo": "El conductor de tierra no debe utilizarse como neutro",
    "texto": "El conductor de protección o puesta a tierra proporciona una trayectoria para corrientes de falla y ayuda a que actúen los dispositivos de protección. El neutro, en cambio, forma parte del circuito de alimentación y puede conducir corriente durante el funcionamiento normal. Aunque ambos pueden estar conectados en un punto determinado del sistema, sus funciones son diferentes y no deben intercambiarse arbitrariamente.",
    "tema": "Puesta a tierra y conductor neutro",
    "origen": "Investigación con ChatGPT",
    "categoria": "instalaciones-electricas",
    "tipo": "curiosidad"
  },
  {
    "slug": "conexiones-flojas-generan-calentamiento-localizado",
    "titulo": "Una conexión floja puede calentarse aunque el circuito no esté sobrecargado",
    "texto": "Una conexión eléctrica con resistencia de contacto elevada puede producir calentamiento localizado incluso cuando la corriente total del circuito se encuentra dentro de los valores previstos. La potencia disipada en el punto defectuoso se calcula mediante P = I² · R. Por eso, durante el mantenimiento es importante inspeccionar terminales, barras, empalmes y conexiones, aplicando el torque especificado por el fabricante.",
    "tema": "Conexiones eléctricas y calentamiento",
    "origen": "Investigación con ChatGPT",
    "categoria": "instalaciones-electricas",
    "tipo": "curiosidad"
  },
  {
    "slug": "seleccion-conductor-ampacidad-y-temperatura",
    "titulo": "Criterios para seleccionar el calibre de un conductor",
    "texto": "La selección de un conductor requiere conocer la corriente de diseño, el material, el aislamiento y las condiciones de instalación. Debe verificarse su ampacidad, aplicando los factores de corrección por temperatura ambiente y agrupamiento cuando correspondan. También deben comprobarse la caída de tensión, la capacidad de soportar cortocircuitos y la compatibilidad con las terminales. NFPA 70 (NEC) establece criterios y tablas para realizar esta selección.",
    "tema": "Selección y dimensionamiento de conductores",
    "origen": "Investigación con ChatGPT",
    "categoria": "instalaciones-electricas",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "calculo-caida-tension-monofasica",
    "titulo": "Cálculo de caída de tensión en circuitos monofásicos",
    "texto": "Para un circuito monofásico de dos conductores, la caída aproximada de tensión en un sistema de corriente continua o resistivo puede calcularse como ΔV = 2 · L · I · R, donde L es la longitud de ida, I la corriente y R la resistencia por unidad de longitud del conductor. El porcentaje de caída se obtiene con %ΔV = (ΔV / V) · 100. En corriente alterna deben considerarse también la reactancia y el factor de potencia cuando sean relevantes.",
    "tema": "Caída de tensión monofásica",
    "origen": "Investigación con ChatGPT",
    "categoria": "instalaciones-electricas",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "proteccion-termomagnetica-seleccion-circuitos",
    "titulo": "Selección de interruptores termomagnéticos",
    "texto": "Un interruptor termomagnético proporciona protección contra sobrecargas mediante su mecanismo térmico y contra cortocircuitos mediante su mecanismo magnético. Su selección debe considerar la corriente de carga, la ampacidad del conductor, la tensión, el número de polos y la corriente de cortocircuito disponible. La capacidad interruptiva del dispositivo debe ser igual o superior a la corriente de falla prevista en su punto de instalación. NFPA 70 (NEC) establece los criterios aplicables de protección.",
    "tema": "Protecciones eléctricas",
    "origen": "Investigación con ChatGPT",
    "categoria": "instalaciones-electricas",
    "tipo": "ficha_tecnica"
  },
  {
    "slug": "dimensionamiento-cargas-electricas-instalacion",
    "titulo": "Cálculo de cargas eléctricas de una instalación",
    "texto": "Para estimar la carga de una instalación se identifican los equipos, sus potencias nominales, tensiones, fases y condiciones de funcionamiento. En circuitos monofásicos resistivos, I = P / V; en sistemas trifásicos equilibrados, I = P / (√3 · V · cos φ), utilizando potencia activa y tensión entre fases. Deben considerarse factores de demanda, cargas continuas, motores y requisitos de protección según NFPA 70 (NEC).",
    "tema": "Cálculo de cargas eléctricas",
    "origen": "Investigación con ChatGPT",
    "categoria": "instalaciones-electricas",
    "tipo": "ficha_tecnica"
  }
];
