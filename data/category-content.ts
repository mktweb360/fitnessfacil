// Contenido editorial propio por categoría. Sin cifras, precios ni valoraciones.
// Lo usan la página de categoría (guía de compra) y las fichas (qué revisar y para quién encaja).
export type CategoryContent = {
  guide: { intro: string; middle: string; conclusion: string };
  fit: string;
  check: string[];
};

export const categoryContent: Record<string, CategoryContent> = {
  "bancos-racks-estructuras": {
    guide: {
      intro:
        "Un banco, un rack o una torre de dominadas son el esqueleto de un gimnasio en casa: sobre ellos se apoya casi todo el trabajo de fuerza. Por eso conviene elegir primero el espacio disponible y el tipo de entrenamiento, y después el modelo. Un banco plegable resuelve el press y el trabajo con mancuernas en poco sitio; un rack permite sentadilla y press con barra con seguridad; una torre combina dominadas, fondos y elevaciones de piernas.",
      middle:
        "Mira tres cosas antes que cualquier otra: la carga máxima que declara el fabricante (deja un margen sobre tu peso más el de la barra), la estabilidad del conjunto (patas anchas, apoyos antideslizantes, ausencia de holguras) y los ajustes reales de respaldo y asiento. En un rack, comprueba que los soportes y los seguros de la barra encajan con el diámetro de la barra que vas a usar. Si entrenas en un piso, una base que reparta el peso y una esterilla debajo evitan ruido y marcas en el suelo.",
      conclusion:
        "Si empiezas, un buen banco ajustable y unas mancuernas cubren muchísimo. Cuando ya trabajes con barra, el rack con seguros es la mejora que más seguridad aporta. Compra el montaje más sencillo que se ajuste a tu espacio y revisa los tornillos de vez en cuando.",
    },
    fit: "Encaja si quieres montar una zona de fuerza fija en casa o en un trastero y prefieres estructuras que aguanten cargas progresivas en lugar de accesorios sueltos.",
    check: [
      "Carga máxima declarada y si incluye o no el peso de la barra",
      "Ajustes disponibles (inclinación, altura, posiciones de seguros) y si se manejan con una sola mano",
      "Medidas de la estructura montada frente al hueco que tienes, incluida la altura del techo",
      "Estabilidad: anchura de la base, apoyos antideslizantes y holguras en las uniones",
      "Tornillería y montaje: manual en español y herramientas necesarias",
    ],
  },
  "barras-discos-halteras": {
    guide: {
      intro:
        "Barras, discos y mancuernas ajustables son la forma más eficiente de aumentar la carga con el tiempo sin llenar la casa de material. Antes de comprar, decide el diámetro de la barra: el estándar de gimnasio permite discos olímpicos, mientras que los discos de agujero pequeño van en barras más finas y suelen venderse en packs de iniciación.",
      middle:
        "Comprueba que barra, discos y cierres son compatibles entre sí: diámetro del agujero, longitud útil de manguito y tipo de cierre. En discos, los de caucho (bumper) soportan mejor los golpes y el suelo; los de hierro ocupan menos. Las mancuernas ajustables ahorran espacio, pero revisa cómo se cambia el peso y si el sistema de bloqueo inspira confianza. Si tienes poco sitio, un conjunto de mancuernas con barra intercambiable sirve para ambas cosas.",
      conclusion:
        "Compra pensando en la progresión: una barra y unos discos que admitan ir sumando peso duran más que un pack cerrado. Y no ahorres en los cierres, que son lo que evita que un disco se mueva en pleno movimiento.",
    },
    fit: "Pensado para quien quiere progresar en carga con el tiempo: entrenamiento de fuerza con barra o mancuernas ajustables en casa.",
    check: [
      "Diámetro de la barra y del agujero de los discos (deben coincidir)",
      "Peso total del conjunto y posibilidad de ampliarlo con más discos",
      "Tipo de cierre y firmeza del bloqueo",
      "Material de los discos: caucho, hierro o vinilo, según el suelo donde entrenes",
      "Longitud útil de la barra frente a tu espacio",
    ],
  },
  "kettlebells-pesas-rusas": {
    guide: {
      intro:
        "La kettlebell es una de las herramientas más versátiles para entrenar en casa: sirve para balanceos, sentadillas con carga, peso muerto y trabajo de agarre con un solo objeto. Su asa y su centro de masas alejado de la mano la hacen distinta a una mancuerna, y eso cambia los ejercicios que puedes hacer.",
      middle:
        "Elige el peso según tu nivel y los ejercicios que vayas a hacer: para balanceos suele convenir más peso que para press o trabajo unilateral. Fíjate en el asa (que quepan una o dos manos, sin rugosidades que te rocen), en la base plana para apoyarla y en el acabado: el hierro fundido sin recubrimiento es resistente, el vinilo o neopreno protegen el suelo y las manos. Las kettlebells de peso fijo son más robustas; las ajustables ocupan menos, pero tienen más piezas.",
      conclusion:
        "Si no sabes por dónde empezar, una kettlebell de peso moderado y buena técnica rinden más que una muy pesada. Aprende el balanceo con una carga que puedas controlar y ve subiendo después.",
    },
    fit: "Encaja si buscas trabajo de fuerza y condición física completo con poco material y poco espacio.",
    check: [
      "Peso: que puedas controlarlo en balanceos con buena técnica",
      "Asa: diámetro, acabado y espacio para una o dos manos",
      "Base plana y estable para apoyarla sin que ruede",
      "Recubrimiento: hierro, vinilo o neopreno según tu suelo",
      "Si es ajustable, cómo se cambian los pesos y la solidez del cierre",
    ],
  },
  "abdominales-core": {
    guide: {
      intro:
        "El core no son solo los abdominales: incluye también la zona lumbar, los oblicuos y los estabilizadores de la cadera. El material para trabajarlo va desde la rueda abdominal hasta bancos de abdominales, lastres o discos giratorios, y no todos exigen lo mismo de la espalda.",
      middle:
        "Empieza por ejercicios que controles bien y añade dificultad poco a poco. La rueda abdominal es exigente: si notas que arqueas la zona lumbar, acorta el recorrido. En bancos y aparatos, comprueba que el respaldo y los apoyos sean cómodos y estables. Los accesorios con lastre (chalecos, tobilleras, cinturones) cambian la carga de forma notable, así que añádelos de a poco. Si tienes molestias de espalda o alguna lesión, consulta antes con un profesional sanitario.",
      conclusion:
        "Unos abdominales fuertes se construyen con constancia y técnica, no con aparatos milagro. Elige material que te resulte cómodo de usar a menudo y evita promesas de resultados rápidos o de pérdida de grasa localizada.",
    },
    fit: "Útil si quieres variar tu trabajo de core en casa; no sustituye a una pauta de un profesional si tienes molestias de espalda.",
    check: [
      "Comodidad de agarres, apoyos y respaldo",
      "Estabilidad del aparato durante el movimiento",
      "Si lleva carga extra, que sea ajustable y progresiva",
      "Espacio necesario para usarlo y para guardarlo",
      "Que no prometa resultados de pérdida de grasa localizada",
    ],
  },
  "pilates-equilibrio": {
    guide: {
      intro:
        "El pilates y el trabajo de equilibrio se apoyan en material ligero: pelotas, aros, tablas de equilibrio, cojines inestables o pequeñas máquinas. Son útiles para mejorar el control del cuerpo, la estabilidad y la movilidad, y suelen ser fáciles de guardar.",
      middle:
        "Para pelotas, elige el diámetro según tu altura y el uso: las grandes sirven para sentarse o apoyar el cuerpo, las pequeñas para ejercicios de precisión. Si buscas algo antideslizante, mira el material de la superficie. En tablas de equilibrio y cojines inestables, la carga máxima declarada y un buen agarre del suelo importan más que el aspecto. Con los aros de pilates, comprueba que las empuñaduras sean cómodas y que el material no se deforme con el uso.",
      conclusion:
        "Empieza con un solo accesorio que te anime a entrenar a menudo y, si te gusta, amplía. Para personas con lesiones o mayores, conviene empezar con supervisión profesional.",
    },
    fit: "Encaja si quieres trabajo suave de control, equilibrio y movilidad, con material que ocupa poco.",
    check: [
      "Tamaño o diámetro adecuado a tu altura y al ejercicio",
      "Superficie antideslizante y carga máxima declarada",
      "Material y facilidad de limpieza",
      "Si es hinchable, que incluya bomba o sea fácil de inflar",
      "Facilidad para guardarlo",
    ],
  },
  "recuperacion-masaje": {
    guide: {
      intro:
        "El material de recuperación (rodillos de espuma, bolas de masaje, pistolas de masaje) se usa para aliviar la sensación de tensión muscular después de entrenar. Es una ayuda de confort, no un tratamiento médico, y no sustituye el descanso ni la valoración de un profesional si hay dolor persistente.",
      middle:
        "En rodillos de espuma, la dureza marca la intensidad: los blandos son más tolerables al empezar y los firmes dan más presión. Las bolas de masaje permiten trabajar puntos concretos. En pistolas de masaje, mira el número de cabezales, la autonomía de la batería, el nivel de ruido y cómo de cómodo es el agarre. Evita usarlas sobre articulaciones, zonas lesionadas o con varices, y no las apliques más tiempo del recomendado por el fabricante.",
      conclusion:
        "Si dudas, empieza por un rodillo de dureza media y una bola pequeña; son baratos de probar y fáciles de usar en casa. Si notas dolor agudo o persistente, consulta con un fisioterapeuta o médico.",
    },
    fit: "Útil como complemento para relajar la musculatura tras entrenar; no es un tratamiento ni sustituye la consulta médica.",
    check: [
      "Dureza o intensidad regulable y si se adapta a tu tolerancia",
      "En pistolas: autonomía, ruido, cabezales y comodidad de agarre",
      "Materiales: que no desprendan olor ni se deformen",
      "Tamaño y portabilidad si lo vas a llevar al gimnasio",
      "Advertencias del fabricante y contraindicaciones de uso",
    ],
  },
  "estiramientos-movilidad": {
    guide: {
      intro:
        "Trabajar la movilidad y los estiramientos ayuda a moverse con más comodidad y a llegar mejor a ciertas posturas. El material (bandas, correas, bloques de yoga, ruedas, cuñas) es sencillo y barato, y se adapta a cualquier nivel.",
      middle:
        "Los bloques de yoga de corcho o espuma son estables y sirven de apoyo en posturas difíciles; las correas ayudan a alargar el brazo sin forzar. Las ruedas de yoga y las cuñas permiten abrir la espalda y las caderas de forma progresiva. Fíjate en que el material no resbale, en que la costura de las correas sea firme y en que las dimensiones se ajusten a tu cuerpo. Estira con control, sin rebotes, y detente si notas dolor.",
      conclusion:
        "Un par de bloques y una correa cubren la mayoría de necesidades. Si tienes una lesión o limitaciones, pide una pauta a un profesional antes de forzar rangos de movimiento.",
    },
    fit: "Encaja si quieres mejorar la movilidad y practicar yoga o estiramientos en casa con poco gasto.",
    check: [
      "Material antideslizante y estabilidad del apoyo",
      "Resistencia de costuras y hebillas en correas",
      "Dimensiones y densidad (en bloques y ruedas)",
      "Facilidad para limpiarlo",
      "Que se adapte a tu nivel de flexibilidad",
    ],
  },
  "steppers-cardio-compacto": {
    guide: {
      intro:
        "El cardio compacto reúne steppers, mini bicicletas de pedales, trampolines, cuerdas de saltar o máquinas de escalada plegables. Son opciones para activarse en casa sin ocupar el espacio de una cinta o una elíptica, y se pueden guardar bajo un sofá o en un armario.",
      middle:
        "Elige según tu nivel de impacto: los pedales estáticos y los steppers son más suaves para las articulaciones que saltar a la comba o un trampolín. Mira la estabilidad, el ajuste de la resistencia y el ruido, sobre todo si vives en un piso. En los pedaleadores para mayores, la comodidad del asiento y la estabilidad del aparato pesan más que el número de niveles. Un monitor sencillo que muestre tiempo y esfuerzo es suficiente.",
      conclusion:
        "El mejor aparato es el que usas varias veces por semana. Empieza con sesiones cortas y sube la duración con el tiempo. Si tienes una condición de salud o tomas medicación, consulta antes con tu médico.",
    },
    fit: "Pensado para quien tiene poco espacio y busca actividad cardiovascular suave o intermedia en casa.",
    check: [
      "Nivel de impacto en rodillas, tobillos y espalda",
      "Estabilidad y anclaje al suelo durante el uso",
      "Ajuste de la resistencia y rango disponible",
      "Ruido y espacio que ocupa en uso y guardado",
      "Pantalla o monitor y su facilidad de lectura",
    ],
  },
  "boxeo-artes-marciales": {
    guide: {
      intro:
        "El boxeo y las artes marciales son un buen entrenamiento de cuerpo entero y se pueden practicar en casa con un saco, guantes y protección. Antes de comprar, decide si quieres golpear a un saco, trabajar con manoplas o simplemente saltar a la comba y hacer técnica.",
      middle:
        "Los guantes deben ajustarse bien a la mano y a la muñeca; el peso en onzas se elige según tu peso corporal y el uso (saco o sparring). Con las vendas y las protecciones evitas lesiones en muñecas y nudillos. Para el saco, fíjate en el anclaje (techo, pared o base autoportante), el relleno y la altura. Si vas a hacer sparring, usa siempre casco, protector bucal y guantes adecuados, y entrena con supervisión de un monitor.",
      conclusion:
        "La técnica es más importante que la potencia. Empieza con material básico y buena protección, y consulta a un entrenador antes de hacer contacto con otras personas.",
    },
    fit: "Encaja si quieres trabajo cardiovascular y de coordinación con golpeo, en casa o complementario a clases.",
    check: [
      "Talla y peso en onzas de los guantes, según uso",
      "Calidad de costuras, cierres y acolchado",
      "Anclaje y estabilidad del saco (techo, pared o base)",
      "Protecciones incluidas: vendas, bucal, casco",
      "Ventilación y facilidad de limpieza del material",
    ],
  },
  "hidratacion-botellas-shakers": {
    guide: {
      intro:
        "Beber a lo largo del entrenamiento es sencillo si tienes una botella cómoda. Hay botellas deportivas de plástico libre de BPA, de acero inoxidable, plegables, mochilas de hidratación y shakers para mezclar proteína o creatina en polvo.",
      middle:
        "Elige capacidad y material según el uso: el acero mantiene mejor la temperatura y es más duradero, el plástico pesa menos y es más barato, las plegables ocupan poco y son cómodas para correr. En shakers, la bola mezcladora o la rejilla ayudan a disolver sin grumos, y la tapa debe cerrar bien. Comprueba que la boquilla sea cómoda y que se pueda lavar por completo; muchas son aptas para lavavajillas.",
      conclusion:
        "Una buena botella se usa a diario, así que prioriza la comodidad y la limpieza antes que el diseño. Para mezclas de proteína, enjuaga el shaker justo después de usarlo.",
    },
    fit: "Útil para llevar agua o batidos al gimnasio, a la montaña o a la oficina de forma cómoda y segura.",
    check: [
      "Capacidad y material (acero, plástico sin BPA, silicona)",
      "Cierre hermético y boquilla cómoda",
      "Facilidad de limpieza y apto para lavavajillas",
      "En shakers: mezclador y compartimento si los lleva",
      "Peso y ajuste a un portabotellas o mochila",
    ],
  },
  "bolsas-mochilas-deporte": {
    guide: {
      intro:
        "Una bolsa de deporte bien pensada evita que la ropa húmeda y el calzado se mezclen con el resto. Las hay con compartimento independiente para zapatos, bolsillos para la botella y la llave y formatos tipo mochila o riñonera para correr.",
      middle:
        "Fíjate en la capacidad en litros, en la calidad de las costuras y las cremalleras, y en si el material es resistente al agua. Un compartimento ventilado o separado para el calzado y la ropa mojada es muy práctico. Las riñoneras y chalecos de running deben ajustarse bien al cuerpo para no rebotar. Revisa el reparto del peso en los tirantes y la comodidad del asa.",
      conclusion:
        "Elige el tamaño según lo que realmente llevas: una bolsa demasiado grande se llena de cosas innecesarias. Y si la vas a usar a diario, prioriza cremalleras y costuras sólidas.",
    },
    fit: "Pensado para llevar el equipo al gimnasio o al entrenamiento de forma ordenada y cómoda.",
    check: [
      "Capacidad en litros y reparto de compartimentos",
      "Compartimento para zapatos o ropa húmeda",
      "Cremalleras, costuras y resistencia al agua",
      "Comodidad de asas y tirantes",
      "En riñoneras y chalecos: ajuste sin rebotes",
    ],
  },
  "basculas-medicion": {
    guide: {
      intro:
        "Las básculas inteligentes, las cintas métricas y los podómetros sirven para seguir tu evolución con datos sencillos. Lo importante no es la cifra de un día, sino la tendencia a lo largo de semanas medida en las mismas condiciones.",
      middle:
        "Las básculas con bioimpedancia estiman la composición corporal con un margen de error considerable y varían según la hidratación y la hora del día, así que úsalas como referencia orientativa y no como diagnóstico. Una cinta métrica corporal es más barata y suficiente para controlar perímetros. Los podómetros cuentan pasos; compara su comodidad y la precisión con otro dispositivo que ya tengas. Si te preocupa tu peso o composición corporal, consulta con un profesional sanitario.",
      conclusion:
        "Mídete siempre a la misma hora y en las mismas condiciones, y centra la atención en la tendencia. Estos aparatos no deben generar ansiedad: si empiezan a hacerlo, es mejor dejar de usarlos.",
    },
    fit: "Útil para registrar tu evolución con datos sencillos; no sustituye la valoración de un profesional.",
    check: [
      "Si ofrece app y si es compatible con tu móvil",
      "Capacidad máxima y precisión declaradas",
      "Alimentación: pilas o recargable",
      "Claridad de la pantalla y facilidad de lectura",
      "Que no se presente como diagnóstico médico",
    ],
  },
  "auriculares-deportivos": {
    guide: {
      intro:
        "Unos auriculares deportivos tienen que mantenerse en su sitio, resistir el sudor y permitirte oír el entorno si corres por la calle. Los hay con gancho, con banda para el cuello, de conducción ósea o de oreja abierta, y también sumergibles para natación.",
      middle:
        "Fíjate en la certificación de resistencia al agua y al sudor (IPX), en la autonomía declarada y en la comodidad tras un rato de uso. Los de oreja abierta o conducción ósea te dejan oír el tráfico, algo importante al aire libre, aunque el aislamiento del ruido es menor. Con los de banda al cuello suele haber más autonomía; los de gancho se sujetan mejor al correr. Comprueba la versión de Bluetooth y si la conexión es estable.",
      conclusion:
        "Pruébalos en tu actividad habitual: lo que va bien en el gimnasio puede no ir bien para correr. Si corres por la calle, deja siempre una forma de oír tu entorno.",
    },
    fit: "Encaja si entrenas con música o podcasts y necesitas auriculares resistentes al sudor y cómodos.",
    check: [
      "Certificación IPX frente al sudor y al agua",
      "Sujeción (gancho, banda, oreja abierta)",
      "Autonomía declarada y tipo de carga",
      "Versión de Bluetooth y estabilidad de conexión",
      "Si permite oír el entorno al correr",
    ],
  },
  "suelos-tatamis-gimnasio": {
    guide: {
      intro:
        "El suelo es la base de un gimnasio en casa: protege la superficie, reduce el ruido y da estabilidad. Hay esterillas de fitness, piezas de puzle de EVA, losetas de caucho y alfombrillas para bicicleta estática o cinta.",
      middle:
        "Para ejercicios en el suelo, elige grosor y densidad según el impacto: más grosor amortigua, pero puede restar estabilidad en ejercicios de equilibrio. Las piezas encajables de EVA son fáciles de montar y cubrir; las losetas de caucho aguantan peso y golpes de mancuernas. Debajo de máquinas, una alfombrilla evita marcas y reduce el ruido. Comprueba que el material no tenga olor fuerte y que sea fácil de limpiar.",
      conclusion:
        "Mide la zona antes de comprar y elige el material según lo que vayas a hacer: yoga, fuerza o máquinas. Un buen suelo alarga la vida de todo lo demás.",
    },
    fit: "Pensado para proteger el suelo y dar una base cómoda y estable donde entrenas.",
    check: [
      "Grosor y densidad según el ejercicio",
      "Medidas totales de la zona que quieres cubrir",
      "Antideslizante y firmeza de las piezas encajables",
      "Olor y facilidad de limpieza del material",
      "Capacidad de soportar peso y golpes",
    ],
  },
  "packs-gimnasio-en-casa": {
    guide: {
      intro:
        "Un pack de gimnasio en casa reúne varios accesorios en una sola compra: bandas, bloques de yoga, kits de pilates, cuerdas de batalla o mancuernas ajustables. Es una forma práctica de empezar sin comprar pieza a pieza.",
      middle:
        "Comprueba qué incluye exactamente y compáralo con lo que necesitas: a veces el pack lleva piezas que no usarás. Fíjate en la calidad de los materiales y en que haya variedad de resistencias o tamaños. Un pack con mancuernas ajustables ahorra mucho espacio, y uno de pilates o yoga cubre movilidad y trabajo suave. Mira también si incluye una guía o una app, aunque no es imprescindible.",
      conclusion:
        "Compra el pack que se adapte a la actividad que ya practicas o quieres empezar, no el más grande. Si en unas semanas echas en falta algo concreto, lo amplías.",
    },
    fit: "Encaja si empiezas a entrenar en casa y quieres una solución rápida con varios accesorios.",
    check: [
      "Piezas incluidas y si realmente las vas a usar",
      "Calidad del material en cada accesorio",
      "Rango de resistencias o tamaños disponible",
      "Espacio que ocupa guardado",
      "Que incluya funda o bolsa de transporte si la necesitas",
    ],
  },
  "calistenia-crossfit": {
    guide: {
      intro:
        "La calistenia y el entrenamiento funcional usan sobre todo el peso corporal: anillas, cajones pliométricos, cuerdas, rodilleras, magnesio o conos y escaleras de agilidad. Es un campo en el que el material es sencillo y la progresión depende de la técnica.",
      middle:
        "Las anillas deben tener correas largas, buena sujeción y ser ajustables en altura; las cajas pliométricas, una base amplia y antideslizante. Para saltos y trabajo de agilidad, una escalera ligera y unos conos bastan. Si usas rodilleras para trabajo de rodillas, comprueba que permiten el movimiento. El magnesio y el polvo de tiza mejoran el agarre; el líquido es más limpio en casa.",
      conclusion:
        "Empieza con ejercicios básicos y asegura el anclaje antes de colgarte de nada. Progresa de forma gradual: más intensidad no significa más técnica.",
    },
    fit: "Encaja si prefieres entrenar con tu propio peso y material ligero, en casa o al aire libre.",
    check: [
      "Anclaje seguro y carga máxima declarada",
      "Longitud y ajuste de correas en anillas",
      "Base amplia y antideslizante en cajas",
      "Comodidad y libertad de movimiento",
      "Facilidad para llevarlo y guardarlo",
    ],
  },
  "barras-dominadas-suspension": {
    guide: {
      intro:
        "Las barras de dominadas, las paralelas y las asas para flexiones son la base del entrenamiento de tren superior con el peso corporal. Existen modelos de puerta, de pared, de techo y torres independientes, cada uno con un tipo de instalación distinto.",
      middle:
        "Lo primero es el anclaje: una barra de puerta se apoya en el marco sin taladrar, pero depende de que el marco aguante; una de pared o techo exige tornillos y una estructura firme. Comprueba la carga máxima, el tipo de agarre (neutro, pronado) y la altura del techo para tener recorrido libre. Las bandas elásticas de ayuda sirven para progresar hacia las dominadas completas, y las anillas o sistemas de suspensión añaden inestabilidad útil.",
      conclusion:
        "Instala con cuidado y comprueba el anclaje antes de cada sesión. Si no llegas todavía a una dominada, empieza con bandas de asistencia o con ejercicios de remo.",
    },
    fit: "Encaja si quieres trabajar espalda, brazos y core con tu propio peso y poco espacio.",
    check: [
      "Tipo de anclaje (puerta, pared, techo) y si requiere taladrar",
      "Carga máxima declarada",
      "Tipos de agarre disponibles",
      "Altura mínima del techo o del marco necesaria",
      "Comodidad de los agarres y acabado antideslizante",
    ],
  },
  "guantes-munequeras-proteccion": {
    guide: {
      intro:
        "Guantes, muñequeras, straps y cinturones de levantamiento mejoran el agarre y la comodidad al entrenar con peso. Su función es de apoyo: no sustituyen una buena técnica ni la progresión gradual de la carga.",
      middle:
        "Los guantes deben ajustarse bien para no arrugarse ni ampollar. Los straps ayudan en tirones pesados cuando el agarre es el límite, pero conviene entrenar también el agarre sin ellos. Los cinturones de levantamiento dan un apoyo abdominal en cargas altas, y la talla depende de la cintura. En el caso de las protecciones articulares, no las uses para tapar un dolor persistente: consulta con un profesional si hay molestias. Comprueba tallas y materiales transpirables.",
      conclusion:
        "Elige la talla con cuidado y empieza por lo básico (guantes o straps) antes de pasar a cinturones. Si sientes dolor en una articulación, mejor parar y consultar que forzar con una protección.",
    },
    fit: "Útil si entrenas con peso y quieres mejorar el agarre y la comodidad; no sustituye a la técnica ni al consejo médico.",
    check: [
      "Talla y ajuste según la guía del fabricante",
      "Materiales transpirables y resistencia de costuras",
      "Cierre o velcro firme",
      "Espesor del acolchado frente a sensibilidad al agarrar",
      "Que no se promocione como tratamiento médico",
    ],
  },
  "ropa-fitness": {
    guide: {
      intro:
        "La ropa de fitness se elige por comodidad y por el tipo de entrenamiento: mallas y pantalones para moverse con libertad, camisetas que no retengan el sudor y prendas de abrigo para antes y después de la sesión. Aquí recogemos prendas de Domyos, la marca de fitness de Decathlon, según su ficha.",
      middle:
        "Mira la composición: el poliéster seca antes y el algodón es más suave, y el elastano aporta elasticidad. Comprueba el corte y la altura de cintura, los bolsillos si necesitas llevar llaves o el móvil, y la guía de tallas del fabricante, porque cada modelo ajusta distinto. Las fichas indican lo que dice el fabricante; no hemos probado las prendas.",
      conclusion:
        "Elige la prenda según lo que vayas a hacer y revisa talla y stock en Decathlon antes de comprar. Si dudas entre dos tallas, la guía de tallas de cada ficha es la referencia.",
    },
    fit: "Útil si buscas ropa básica de entrenamiento y quieres comparar lo que dice la ficha de cada prenda; no sustituye a probártela.",
    check: [
      "Composición del tejido (algodón, poliéster, elastano)",
      "Corte, longitud y altura de cintura",
      "Bolsillos y sujeción según el uso",
      "Talla según la guía del fabricante",
      "Que la ficha no contradiga la composición",
    ],
  },
  "maquinas-remo": {
    guide: {
      intro:
        "El remo trabaja piernas, espalda, brazos y core a la vez, con poco impacto en las articulaciones. Las máquinas se diferencian por el tipo de resistencia: aire, magnética, agua o hidráulica, y cada una cambia el tacto, el ruido y el mantenimiento.",
      middle:
        "Fíjate en el espacio que ocupa montada y plegada, la altura del asiento, la longitud del raíl para tu estatura y la carga máxima. Los modelos de resistencia magnética son silenciosos, los de aire tienen un tacto más natural, y los plegables facilitan el almacenaje. Un monitor con tiempo, distancia y ritmo es suficiente al empezar. Comprueba que los pedales se ajusten a tu pie y que el asiento sea cómodo en sesiones largas.",
      conclusion:
        "Aprende la técnica antes de subir la intensidad: la fuerza viene de las piernas, no de los brazos. Y elige el tipo de resistencia según el ruido que puedas permitirte en casa.",
    },
    fit: "Encaja si buscas cardio de cuerpo entero con poco impacto y estás dispuesto a aprender la técnica.",
    check: [
      "Tipo de resistencia (aire, magnética, agua, hidráulica)",
      "Longitud del raíl y altura del asiento",
      "Dimensiones montada y plegada",
      "Ruido y mantenimiento",
      "Monitor y métricas disponibles",
    ],
  },
  "accesorios-gimnasio": {
    guide: {
      intro:
        "Los accesorios (cuerdas, guantes, tobilleras, ruedas, bandas o fundas) completan el entrenamiento y ayudan a variarlo. Son compras pequeñas que cambian la comodidad y la variedad.",
      middle:
        "Prioriza la calidad en lo que está en contacto con tu cuerpo (guantes, agarres, tobilleras) y en lo que soporta carga (anclajes, correas). Evita comprar muchos accesorios a la vez: elige los que correspondan al tipo de entrenamiento que ya haces. Comprueba medidas y ajustes antes de pedirlos.",
      conclusion:
        "Pocos accesorios bien elegidos rinden más que una caja llena de cosas que no usas.",
    },
    fit: "Pensado para completar tu equipo con piezas pequeñas y variar el entrenamiento.",
    check: [
      "Calidad de costuras y materiales",
      "Medidas y ajustes",
      "Compatibilidad con tu equipo actual",
      "Facilidad para guardarlo",
      "Uso real frente a tu rutina",
    ],
  },
  "pulsometros-relojes-deportivos": {
    guide: {
      intro:
        "Un pulsómetro, una banda o un reloj deportivo sirven para controlar la intensidad del ejercicio. La medición con banda en el pecho suele ser más fiable que la óptica de muñeca, sobre todo en intervalos y en ejercicios con movimiento de brazos.",
      middle:
        "Elige según el uso: con GPS si corres o sales en bici al aire libre, sin GPS si entrenas en interior. Fíjate en la autonomía, la comodidad en la muñeca, la compatibilidad con tu móvil y en las métricas que realmente vas a mirar. Los datos de salud que ofrecen estos dispositivos son orientativos y no sirven como diagnóstico.",
      conclusion:
        "Compra el dispositivo que vayas a usar a diario; las funciones avanzadas solo importan si las usas. Consulta con tu médico si tienes una condición cardíaca antes de entrenar a intensidades altas.",
    },
    fit: "Encaja si quieres medir la intensidad del entrenamiento y llevar un registro de tu actividad.",
    check: [
      "Tipo de medición (banda o muñeca) y precisión esperable",
      "GPS, autonomía y resistencia al agua",
      "Compatibilidad con tu móvil y la app",
      "Comodidad y pantalla",
      "Que los datos de salud se presenten como orientativos",
    ],
  },
  "ciclismo-indoor-accesorios": {
    guide: {
      intro:
        "Una bicicleta estática o un rodillo rinden más con los accesorios adecuados: una alfombrilla que proteja el suelo y amortigüe el ruido, un sillín cómodo, unos pedales compatibles o un ventilador para las sesiones largas.",
      middle:
        "Antes de comprar, comprueba la compatibilidad: el tipo de rosca de los pedales, el ancho y la sujeción del sillín, y las medidas de tu bicicleta o rodillo. Un sensor de cadencia solo sirve si tu app o ciclocomputador lo reconoce.",
      conclusion:
        "Empieza por lo que más molesta en tus sesiones, normalmente el sillín o el ruido, y deja los sensores para cuando ya entrenes con constancia.",
    },
    fit: "Encaja si ya tienes bicicleta estática o rodillo y quieres entrenar con más comodidad.",
    check: [
      "Compatibilidad con tu bicicleta o rodillo",
      "Medidas y rosca de los pedales",
      "Comodidad del sillín en sesiones largas",
      "Protección del suelo y ruido",
      "Compatibilidad del sensor con tu app",
    ],
  },
  "natacion": {
    guide: {
      intro:
        "El material de natación se divide en protección (gorro, tapones), ayudas de técnica (pull buoy, tabla) y herramientas de resistencia (palas, aletas). No hace falta todo desde el primer día.",
      middle:
        "Elige la talla con cuidado en aletas y palas, porque un ajuste malo cambia el movimiento y puede dar molestias. El gorro de silicona aguanta más y es más cómodo con pelo largo; el de látex o tela es más ligero. Las aletas cortas de entrenamiento son más adecuadas para mejorar la técnica que las largas de buceo.",
      conclusion:
        "Empieza por gorro y una tabla o un pull buoy; añade palas y aletas cuando domines la técnica básica.",
    },
    fit: "Encaja si nadas con regularidad en piscina y quieres trabajar técnica o resistencia.",
    check: [
      "Talla y ajuste",
      "Material (silicona o látex) y posibles alergias",
      "Para qué parte de la técnica sirve cada pieza",
      "Comodidad en la mano o el pie",
      "Facilidad para secarlo y guardarlo",
    ],
  },
  "futbol-entrenamiento": {
    guide: {
      intro:
        "El material para entrenar fútbol va desde lo básico, un balón y unos conos, hasta ayudas de agilidad como escaleras o porterías plegables para practicar en el jardín o el parque.",
      middle:
        "Fíjate en la talla del balón según la edad del jugador, en la estabilidad de la portería frente al viento y en la protección de las espinilleras. Las espinilleras deben cubrir bien la espinilla y sujetarse sin molestar al correr.",
      conclusion:
        "Un balón adecuado a la edad y unos conos permiten montar muchos ejercicios; el resto depende del espacio que tengas.",
    },
    fit: "Encaja si entrenas por tu cuenta o con niños y quieres ejercicios de control, agilidad y tiro.",
    check: [
      "Talla del balón según la edad",
      "Estabilidad y montaje de la portería",
      "Protección y ajuste de las espinilleras",
      "Resistencia al uso en exterior",
      "Facilidad para transportarlo",
    ],
  },
  "padel-tenis": {
    guide: {
      intro:
        "En pádel y tenis el material cambia mucho el resultado: la pala o la raqueta, las pelotas y los accesorios de agarre. No hace falta el modelo más caro para empezar a jugar.",
      middle:
        "En una pala de pádel mira el peso, el balance y la forma; las redondas dan control y las de diamante, potencia. En una raqueta de tenis, fíjate en el tamaño del grip y el peso. Los overgrips y los protectores alargan la vida del material y mejoran el agarre.",
      conclusion:
        "Para empezar, elige una pala o raqueta cómoda y ligera; el nivel de juego decide si luego conviene cambiar.",
    },
    fit: "Encaja si juegas de forma habitual o estás empezando y quieres material adecuado a tu nivel.",
    check: [
      "Peso y balance",
      "Tamaño del grip",
      "Forma de la pala o tamaño de la cabeza",
      "Tipo de pelota según la pista",
      "Protección del marco y agarre",
    ],
  },
  "escalada-entrenamiento": {
    guide: {
      intro:
        "Fuera de la pared, la escalada se entrena con magnesio, regletas y cepillos. Este material mejora el agarre y la fuerza de dedos, pero no sustituye al equipo de seguridad, que no está en esta tienda.",
      middle:
        "El magnesio se usa en polvo, en bola o líquido, según el entorno; la bolsa debe cerrarse bien. Las regletas exigen una progresión muy gradual, porque los tendones de los dedos se adaptan más despacio que el músculo. Si tienes dolor en los dedos, para y consulta con un fisioterapeuta.",
      conclusion:
        "Empieza por magnesio y cepillo; usa la regleta solo con calentamiento y progresión conservadora, y pide consejo a un entrenador si eres principiante.",
    },
    fit: "Encaja si ya escalas y quieres complementar el entrenamiento en casa.",
    check: [
      "Formato del magnesio y cierre de la bolsa",
      "Agarres y dimensiones de la regleta",
      "Anclaje seguro en la pared o el marco",
      "Cerdas del cepillo",
      "Nivel de experiencia necesario",
    ],
  },
};
