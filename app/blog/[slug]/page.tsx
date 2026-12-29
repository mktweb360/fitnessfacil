import { productImage } from "@/lib/productImage";
import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { posts, getPostBySlug } from "@/data/posts";
import { getProductBySlug } from "@/data/products";
import { primaryOffer, offerUrl, STORE_NAME } from "@/lib/affiliate";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import BlogSidebar from "@/components/BlogSidebar";
import AdSenseAd from "@/components/AdSenseAd";
import SupplementDisclaimer from "@/components/SupplementDisclaimer";
import ProductCard from "@/components/ProductCard";
import ArticleToc from "@/components/ArticleToc";
import { anchorId } from "@/lib/anchors";
import { pickPromo, promoUrl } from "@/lib/promo";

export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  return {
    // <title> SEO propio (≤ 70 con la marca y distinto del H1); el H1 sigue usando post.title.
    title: post.seoTitle ?? post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { title: post.title, description: post.excerpt, type: "article", publishedTime: post.date, ...(post.updated ? { modifiedTime: post.updated } : {}) },
  };
}

// Enlaces internos en bloques de texto: la sintaxis [texto](/ruta) se convierte en <Link>.
// Solo rutas internas (empiezan por "/"); los artículos que no la usan se pintan igual que antes.
const INTERNAL_LINK = /\[([^\]]+)\]\((\/[^)\s]*|https:\/\/clk\.tradedoubler\.com\/click[^)\s]*)\)/g;
function richText(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INTERNAL_LINK)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    const cls = "text-green-700 hover:text-green-900 underline underline-offset-2";
    out.push(
      m[2].startsWith("http") ? (
        <a key={i} href={m[2]} target="_blank" rel="sponsored noopener" className={cls}>
          {m[1]}
        </a>
      ) : (
        <Link key={i} href={m[2]} className={cls}>
          {m[1]}
        </Link>
      ),
    );
    last = i + m[0].length;
  }
  if (out.length === 0) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// productSlug (opcional) engancha un CTA de afiliado al final de la sección;
// productSlugs (opcional) añade un botón más por cada producto destacado en el texto.
type ArticleSection = { heading: string; body: string; productSlug?: string; productSlugs?: string[] };

// Bloque opcional de recomendaciones rápidas tras la intro (producto + una frase).
type QuickPick = { productSlug: string; text: string };

function availableProducts(slugs: (string | undefined)[]) {
  return slugs
    .map((s) => (s ? getProductBySlug(s) : undefined))
    .filter((p): p is NonNullable<typeof p> => !!p && !p.unavailable && !!primaryOffer(p));
}

const articleContent: Record<string, {
  intro: string;
  quickPicks?: QuickPick[];
  sections: ArticleSection[];
  comparison?: { headers: string[]; rows: string[][] };
  comparisonHeading?: string;
  plan?: Array<{ week: string; description: string; sessions: string[] }>;
  conclusion: string;
  conclusionHeading?: string;
  faqsHeading?: string;
  sources?: { label: string; url: string }[];
  faqs: Array<{ q: string; a: string }>;
}> = {
  "ejercicio-en-casa-mayores-65-recomendaciones-oms": {
    "intro": "A partir de los 65 años la pregunta suele ser menos «cuánto puedo levantar» y más «qué es suficiente y seguro». La Organización Mundial de la Salud responde con cifras concretas de actividad aeróbica, fuerza y equilibrio, y casi todo se puede hacer en casa con material básico. Esta guía resume lo que dicen sus documentos, propone un esquema semanal que es nuestro (no de la OMS) y explica qué material encaja. No sustituye a tu médico: si tienes una enfermedad crónica, dolor o tomas medicación, consúltale antes de aumentar el ejercicio.",
    "sections": [
      {
        "heading": "Qué recomienda la OMS a partir de los 65 años",
        "body": "Según las Recomendaciones mundiales sobre actividad física para la salud de la OMS (2011), los adultos de 65 años o más deben hacer al menos 150 minutos semanales de actividad aeróbica de intensidad moderada, o al menos 75 minutos de intensidad vigorosa, o una combinación equivalente. La actividad aeróbica debe hacerse en sesiones de al menos 10 minutos. Para obtener más beneficios, se puede subir a 300 minutos semanales de intensidad moderada. El mismo documento pide actividades de fortalecimiento muscular de los grandes grupos musculares al menos 2 días por semana y, para las personas con movilidad reducida, actividades de equilibrio para prevenir caídas al menos 3 días por semana. Si por problemas de salud no se pueden alcanzar estas cantidades, la recomendación es mantenerse tan activo como las capacidades y condiciones permitan."
      },
      {
        "heading": "Por qué importan la fuerza y el equilibrio, no solo caminar",
        "body": "Las directrices de la OMS de 2020 insisten en que los adultos de 65 años o más añadan actividades que refuercen el equilibrio y la coordinación y que fortalezcan los músculos, para ayudar a prevenir las caídas y mejorar la salud. La OMS también recuerda que cualquier cantidad de actividad es mejor que ninguna: si hoy no llegas a 150 minutos, empezar con menos cuenta."
      },
      {
        "heading": "Un esquema semanal orientativo (propuesta nuestra)",
        "body": "Este esquema no procede de la OMS ni de un profesional sanitario: es una forma de repartir las cantidades que recomienda la OMS. Parte de que te encuentras bien y tu médico no te ha limitado el ejercicio. Los tiempos se pueden acumular en bloques de 10 minutos, como indica el documento citado.",
        "productSlugs": [
          "walkingpad-z1-cinta-andar-plegable"
        ]
      },
      {
        "heading": "Ejercicios de fuerza y equilibrio sencillos para casa",
        "body": "Para la fuerza, sirven movimientos con el peso del cuerpo o con carga ligera: levantarse y sentarse de una silla estable, flexiones apoyando las manos en la pared, elevaciones de talones agarrado a una superficie firme y remo con banda elástica. Para el equilibrio, practicar siempre cerca de una pared o una silla: mantenerse unos segundos sobre una pierna con apoyo de una mano, caminar apoyando talón con punta o transferir el peso de un pie al otro. Empieza con pocas repeticiones, sin dolor, y progresa solo cuando el movimiento te resulte fácil. Nuestra guía de [bandas elásticas](/blog/bandas-elasticas-musculacion-guia) explica cómo funcionan las resistencias y cuál elegir.",
        "productSlugs": [
          "theraband-banda-elastica-roja-25m",
          "fokky-bandas-elasticas-set-4-tpe",
          "domyos-nyamba-pesas-vinilo-2x2kg"
        ]
      },
      {
        "heading": "Material que encaja en casa",
        "body": "No hace falta una sala de pesas. Una banda elástica de resistencia ligera o media, un par de pesas de vinilo ligeras, una esterilla para ejercicios en el suelo si te resulta cómodo levantarte, y una silla estable cubren la fuerza. Para caminar sin salir, una cinta de andar plegable permite acumular minutos aunque haga mal tiempo; fíjate en la velocidad mínima y en que tenga espacio para guardarla. Datos de producto tomados de las fichas de los fabricantes; no hemos probado todos los modelos.",
        "productSlugs": [
          "la-mente-es-maravillosa-esterilla-tpe",
          "walkingpad-z1-cinta-andar-plegable"
        ]
      },
      {
        "heading": "Cómo medir el esfuerzo y cuándo parar",
        "body": "Una referencia práctica para la intensidad moderada es poder hablar, pero no cantar, mientras te mueves; lo explicamos en nuestra guía para [medir la intensidad sin pulsómetro](/blog/medir-intensidad-ejercicio-casa-sin-pulsometro). Si notas dolor en el pecho, mareo, falta de aire fuera de lo normal u otro síntoma que te preocupe, detente y consulta con tu médico antes de continuar. Calienta unos minutos antes y termina con movimientos suaves: la guía de [calentamiento y vuelta a la calma](/blog/calentamiento-vuelta-calma-entrenar-casa) tiene ideas."
      }
    ],
    "plan": [
      {
        "week": "Esquema semanal",
        "description": "Reparto orientativo de los 150 minutos aeróbicos, 2 días de fuerza y 3 de equilibrio. Ajústalo a lo que tu médico te permita.",
        "sessions": [
          "Lunes, miércoles y viernes: 30 minutos de caminata a ritmo moderado (en casa o fuera), en bloques de 10 minutos o más.",
          "Martes y jueves: 20 minutos de fuerza (levantarse de la silla, flexiones en la pared, remo con banda) más 10 minutos de equilibrio con apoyo.",
          "Sábado: 30 minutos de caminata suave y 10 minutos de equilibrio.",
          "Domingo: descanso o paseo tranquilo."
        ]
      }
    ],
    "conclusion": "Las cifras de la OMS son un objetivo, no un examen: 150 minutos de actividad moderada, fuerza dos días y equilibrio tres si hay riesgo de caídas. Empieza por lo que puedas sostener, deja que la rutina crezca poco a poco y consulta a tu médico ante cualquier duda. El material de casa que necesitas es poco y barato de probar.",
    "sources": [
      {
        "label": "OMS — Recomendaciones mundiales sobre actividad física para la salud (2011): adultos de 65 años o más",
        "url": "https://cdn.who.int/media/docs/default-source/physical-activity/information-sheet-global-recommendations-on-physical-activity-for-health/physical-activity-recommendations-65years.pdf?sfvrsn=9e13de36_2"
      },
      {
        "label": "OMS — Cada movimiento cuenta para mejorar la salud (directrices de 2020)",
        "url": "https://www.who.int/es/news/item/25-11-2020-every-move-counts-towards-better-health-says-who"
      },
      {
        "label": "OMS — Actividad física: nota descriptiva (consultada el 17/11/2026)",
        "url": "https://www.who.int/es/news-room/fact-sheets/detail/physical-activity"
      }
    ],
    "faqs": [
      {
        "q": "¿Cuánto ejercicio recomienda la OMS a partir de los 65 años?",
        "a": "Al menos 150 minutos semanales de actividad aeróbica moderada o 75 de intensidad vigorosa, en sesiones de al menos 10 minutos, y hasta 300 minutos de intensidad moderada para obtener más beneficios. Además, fortalecimiento muscular al menos 2 días por semana."
      },
      {
        "q": "¿Qué hago si no llego a esas cantidades?",
        "a": "La OMS indica que quienes no puedan alcanzarlas por problemas de salud deben mantenerse tan activos como sus capacidades y condiciones lo permitan. Cualquier cantidad es mejor que ninguna."
      },
      {
        "q": "¿Hace falta material para entrenar la fuerza en casa?",
        "a": "No necesariamente: levantarse de una silla o hacer flexiones en la pared trabajan la fuerza con el peso del cuerpo. Las bandas elásticas y unas pesas ligeras permiten progresar poco a poco."
      },
      {
        "q": "¿Cada cuánto se recomienda trabajar el equilibrio?",
        "a": "La OMS recomienda actividades de equilibrio para prevenir caídas al menos 3 días por semana en las personas con movilidad reducida. Practícalo siempre cerca de una pared o una silla."
      },
      {
        "q": "¿Debo consultar con el médico antes de empezar?",
        "a": "Sí, sobre todo si tienes enfermedades crónicas, dolor, mareos o tomas medicación. Esta guía es informativa y no sustituye el consejo médico."
      }
    ]
  },
  "primera-10k-san-silvestre-plan-7-semanas": {
    "intro": "El 31 de diciembre es la fecha de las San Silvestres, y desde mediados de noviembre queda algo menos de siete semanas: poco para quien parte de cero, suficiente para quien ya camina o trota con regularidad. La San Silvestre Vallecana de Madrid, según la agenda oficial de turismo de la ciudad, se celebra cada 31 de diciembre desde 1964 y en 2026 cumple su 62ª edición. Esta guía no promete marcas: explica qué recomienda el Ministerio de Sanidad sobre actividad física, propone un plan orientativo de siete semanas que es nuestro, no una pauta oficial, y señala qué comprobar antes de inscribirte. Si tienes alguna enfermedad crónica o dudas sobre tu corazón o tus articulaciones, empieza por tu médico.",
    "sections": [
      {
        "heading": "Primero, comprueba si estás en condiciones de empezar",
        "body": "El Ministerio de Sanidad señala que para mejorar la salud los adultos deben acumular al menos 150 minutos a la semana de actividad moderada, que se pueden sumar en periodos de 10 minutos o más, y que su folleto más reciente da como referencia de 150 a 300 minutos de actividad moderada, de 75 a 150 de vigorosa o una combinación equivalente. Si ahora mismo no llegas a esos 150 minutos, el objetivo de las primeras semanas es llegar a ellos caminando o trotando suave, no entrenar para la carrera. La American Heart Association recomienda, en caso de afección crónica o discapacidad, hablar con un profesional de la salud sobre qué tipo y cantidad de actividad es adecuada antes de hacer cambios importantes."
      },
      {
        "heading": "Qué es la San Silvestre Vallecana y dónde inscribirte",
        "body": "Es una prueba de 10 km que se corre en Madrid cada 31 de diciembre. La agenda de esMadrid la describe como la prueba atlética más multitudinaria de España y recuerda que existen la modalidad popular y la internacional, además de una versión infantil. Las inscripciones se gestionan en la web oficial de la carrera, donde debes comprobar si quedan dorsales, el plazo, el precio y el reglamento vigente, porque cambian cada edición. El Ayuntamiento de Madrid informó de que en la edición anterior se alcanzó la cifra de 42.000 inscritos, así que no conviene dejarlo para el último día. Si no vives en Madrid, muchas ciudades organizan su propia San Silvestre; por ejemplo, la de Zaragoza publica su reglamento en la web de la Federación Aragonesa de Atletismo. Busca la de tu zona en el calendario de tu federación autonómica."
      },
      {
        "heading": "Un plan orientativo de siete semanas (propuesta nuestra)",
        "body": "Es un plan para alguien que ya puede caminar 30 minutos seguidos sin molestias y quiere correr o trotar los 10 km sin batir ningún récord. No procede de una fuente oficial: es un esquema progresivo con tres sesiones por semana, basado en minutos y no en kilómetros, con una semana final de descarga. Los tiempos de cada sesión y las pausas caminando son orientativos y deben ajustarse a cómo te sientas; si una sesión te deja con dolor que no cede, repite la semana anterior o consulta a un profesional. La tabla siguiente resume el plan. Antes de cada sesión haz un calentamiento breve y después estira, como explican nuestras guías de [calentamiento y vuelta a la calma](/blog/calentamiento-vuelta-calma-entrenar-casa) y de [estiramientos después del ejercicio](/blog/estiramientos-despues-ejercicio)."
      },
      {
        "heading": "Cómo medir el esfuerzo sin reloj",
        "body": "En las sesiones suaves deberías poder hablar con frases cortas. Si no puedes, bajas el ritmo o intercalas más pausas caminando. Tenemos una guía para [medir la intensidad sin pulsómetro](/blog/medir-intensidad-ejercicio-casa-sin-pulsometro) que sirve igual para correr en la calle."
      },
      {
        "heading": "Fuerza, descanso y frío",
        "body": "Dos sesiones breves de fuerza a la semana con el peso corporal, como sentadillas, zancadas y planchas, complementan el trabajo de carrera; es una recomendación nuestra de entrenamiento, no una cifra de las fuentes citadas. Distribuye los días para no correr dos seguidos al empezar. A finales de diciembre hace frío: sal con capas que puedas quitar, protege manos y cabeza y calienta más tiempo. Si el tiempo o la luz te impiden salir, una [cinta de correr plegable](/blog/cinta-correr-plegable-piso-pequeno) en casa permite mantener las sesiones, aunque no es imprescindible para correr 10 km."
      },
      {
        "heading": "Zapatillas y ropa para empezar: qué mirar",
        "body": "No hace falta material caro para empezar, pero sí calzado de running que no esté gastado. Las zapatillas de iniciación de Decathlon que hemos comprobado hoy (Jogflow 100.1, en versión de hombre y de mujer) tienen botón de compra activo. Según sus fichas, la de hombre se plantea para unos 10 km semanales y la de mujer para hasta 20 km semanales. Si tu plan va a superar ese volumen, tenlo en cuenta, y si tienes molestias previas, una pisada particular o dudas de talla, consulta a un podólogo. No las hemos probado. Para completar el equipo, también tienen botón de compra activo unos calcetines finos Kiprun Run500 (lote de 2 pares) y una camiseta transpirable de hombre Kiprun Dry 500; recuerda no estrenar ropa el día de la carrera.",
        "productSlugs": ["kiprun-jogflow-100-1-zapatillas-running-hombre", "kiprun-jogflow-100-1-zapatillas-running-mujer", "kiprun-run500-calcetines-running-finos-media-cana-2-pares", "compressport-pro-racing-socks-v3-run-high", "kiprun-dry-500-camiseta-running-transpirable-hombre"]
      },
      {
        "heading": "El día de la carrera",
        "body": "Sal con un ritmo que te permita acabar con energía, sin seguir a quienes te adelantan en el primer kilómetro. Lleva ropa que ya hayas usado en tus entrenamientos y no estrenes nada ese día, ni calzado ni comida. Comprueba en el reglamento oficial qué se permite llevar, cómo es la recogida del dorsal y los horarios de salida, porque dependen de la edición. Al acabar, camina un rato y toma algo caliente."
      }
    ],
    "plan": [
      {
        "week": "Semana 1 (16–22 nov)",
        "description": "Construir la base: caminar con trote muy suave.",
        "sessions": [
          "Caminar 30 min a paso ligero",
          "Caminar 30 min con 5 bloques de 1 min de trote suave",
          "Caminar 35 min con 5 bloques de 1 min de trote suave"
        ]
      },
      {
        "week": "Semana 2 (23–29 nov)",
        "description": "Más trote, siempre conversando.",
        "sessions": [
          "Alternar 2 min de trote y 2 min caminando, 25 min",
          "Caminar 30 min con 6 bloques de 2 min de trote",
          "Alternar 3 min de trote y 2 min caminando, 30 min"
        ]
      },
      {
        "week": "Semana 3 (30 nov–6 dic)",
        "description": "Trote continuo corto.",
        "sessions": [
          "Trote suave 15 min seguidos con calentamiento caminando",
          "Alternar 5 min de trote y 1 min caminando, 30 min",
          "Trote suave 20 min seguidos"
        ]
      },
      {
        "week": "Semana 4 (7–13 dic)",
        "description": "Subir el tiempo de la sesión larga.",
        "sessions": [
          "Trote suave 20 min",
          "Alternar 8 min de trote y 1 min caminando, 36 min",
          "Trote suave 30 min"
        ]
      },
      {
        "week": "Semana 5 (14–20 dic)",
        "description": "Semana de mayor volumen.",
        "sessions": [
          "Trote suave 25 min",
          "Alternar 10 min de trote y 1 min caminando, 44 min",
          "Trote suave 40 a 50 min, con pausas caminando si las necesitas"
        ]
      },
      {
        "week": "Semana 6 (21–27 dic)",
        "description": "Empezar a descargar.",
        "sessions": [
          "Trote suave 25 min",
          "Trote suave 30 min",
          "Sesión larga más corta que la de la semana 5"
        ]
      },
      {
        "week": "Semana 7 (28–31 dic)",
        "description": "Semana de carrera: poco volumen y descanso.",
        "sessions": [
          "Trote suave 20 min el lunes o martes",
          "Descanso o caminar 20 min",
          "31 de diciembre: carrera"
        ]
      }
    ],
    "conclusion": "Siete semanas dan para llegar a la línea de salida con una base razonable si partes de caminar con regularidad, y no dan para improvisar si partes de cero absoluto. Lo prudente es confirmar con tu médico que puedes empezar, inscribirte en la web oficial antes de que se agoten los dorsales y tratar el plan de esta guía como un esquema orientativo, que ajustas a cómo respondes. Esta guía es informativa y no sustituye la valoración de un profesional sanitario o de un entrenador.",
    "faqsHeading": "Preguntas frecuentes sobre la primera 10K",
    "sources": [
      {
        "label": "esMadrid (Ayuntamiento de Madrid): San Silvestre Vallecana (consultado el 14/11/2026)",
        "url": "https://www.esmadrid.com/agenda/sansilvestre-madrid"
      },
      {
        "label": "Diario de Madrid, Puente de Vallecas: San Silvestre Vallecana, la carrera de todos (29/12/2025; consultado el 14/11/2026)",
        "url": "https://diario.madrid.es/puentevallecas/2025/12/29/san-silvestre-vallecana-la-carrera-de-todos/"
      },
      {
        "label": "Ministerio de Sanidad: recomendaciones de actividad física (estilos de vida saludable; consultado el 14/11/2026)",
        "url": "https://estilosdevidasaludable.sanidad.gob.es/eu/actividadFisica/docs/ActividadFisica.pdf"
      },
      {
        "label": "Ministerio de Sanidad: folleto de actividad física, 150-300 minutos de actividad moderada o 75-150 de vigorosa (consultado el 14/11/2026)",
        "url": "https://wwwtest.sanidad.gob.es/areas/promocionPrevencion/estrategiaSNS/materialesDeRefuerzo/docs/Folleto_ActividadFisica.pdf"
      },
      {
        "label": "American Heart Association: recomendaciones de actividad física para adultos (consultado el 14/11/2026)",
        "url": "https://goredforwomen.org/es/healthy-living/fitness/fitness-basics/aha-recs-for-physical-activity-in-adults"
      },
      {
        "label": "Federación Aragonesa de Atletismo: reglamento San Silvestre Zaragoza 2025 (consultado el 14/11/2026)",
        "url": "https://www.federacionaragonesadeatletismo.com/wp-content/uploads/2025/12/Reglamento-San-Silvestre-Zaragoza-2025.pdf"
      }
    ],
    "faqs": [
      {
        "q": "¿Cuándo es la San Silvestre Vallecana 2026?",
        "a": "El 31 de diciembre, según la agenda de esMadrid, que indica que se celebra cada 31 de diciembre desde 1964 y que en 2026 es su 62ª edición. Los horarios y las modalidades están en la web oficial de la carrera."
      },
      {
        "q": "¿Puedo preparar una 10K en siete semanas?",
        "a": "Depende de tu punto de partida. Si ya caminas 30 minutos seguidos, el plan orientativo de esta guía es una opción; si no, conviene ir más despacio o marcarte otra carrera. No es una pauta oficial."
      },
      {
        "q": "¿Cuánta actividad física recomienda Sanidad a un adulto?",
        "a": "El Ministerio de Sanidad indica un mínimo de 150 minutos semanales de actividad moderada, y en su material más reciente habla de 150 a 300 minutos moderados o 75 a 150 vigorosos, o una combinación equivalente."
      },
      {
        "q": "¿Necesito un chequeo médico antes de empezar a correr?",
        "a": "Si tienes una afección crónica o dudas sobre tu salud, la American Heart Association recomienda hablar antes con un profesional sanitario. Esta guía no puede valorar tu caso."
      },
      {
        "q": "¿Qué hago si no consigo dorsal en Madrid?",
        "a": "Muchas ciudades organizan su San Silvestre; consulta el calendario de tu federación autonómica. La preparación de esta guía sirve para cualquier 10K."
      },
      {
        "q": "¿Hace falta una cinta de correr?",
        "a": "No. Puede ayudar a mantener las sesiones cuando hace mal tiempo, pero se puede preparar una 10K en la calle."
      }
    ]
  },
  "que-llevar-camino-de-santiago-lista-mochila": {
    "intro": "Quien busca qué llevar al Camino de Santiago suele querer una lista cerrada, pero las fuentes oficiales dan pautas y no un inventario con kilos. La guía de emergencias de Protección Civil de la Xunta de Galicia (2018) recuerda que cuantas más cosas se transportan, más peso hay que soportar, propone entrenar con el equipo o un peso equivalente y da una referencia de trayectos de unos 20 o 25 km al día. Esta guía ordena el equipaje por bloques con esas pautas y las de los podólogos, y presenta cinco productos de Decathlon con stock el 14/11/2026. Para el calzado hay una [guía propia](/blog/calzado-camino-de-santiago-como-elegir).",
    "quickPicks": [
      {
        "productSlug": "quechua-mh100-mochila-trekking-35l",
        "text": "Mochila de 35 litros con cinturón acolchado, espalda ventilada y compartimento para bolsa de agua, según la ficha."
      },
      {
        "productSlug": "quechua-funda-lluvia-mochila-20-40l",
        "text": "Funda de poliéster revestido para mochilas de 20 a 40 litros, con funda de guardado impermeable."
      },
      {
        "productSlug": "forclaz-mt50-poncho-impermeable-montana",
        "text": "Poncho ligero y compacto para guardar en la mochila, en tallas S/M y L/XL."
      }
    ],
    "sections": [
      {
        "heading": "Primero el peso: lo que dice la Xunta y lo que no",
        "body": "La guía de la Xunta no fija ningún porcentaje del peso corporal ni un máximo en kilos para la mochila, así que cualquier cifra que circule por ahí no viene de esa fuente. Lo que sí dice es que conviene entrenar al menos una semana con el equipo o con un peso equivalente. En la práctica, mete en la mochila lo que piensas llevar, cárgala unos días en tus paseos largos y quita lo que no hayas usado. Si no tienes rutina de caminar, [entrenar caminando](/blog/entrenar-caminando-casa-beneficios) puede servir de base."
      },
      {
        "heading": "La mochila",
        "body": "Elige una que se ajuste bien al cuerpo y prueba el ajuste con carga. La Quechua MH100 de 35 litros tiene, según la ficha, cinturón acolchado, espalda ventilada con tecnología AirCooling, bolsillos seguros y compartimento para bolsa de agua. Cuántos litros hacen falta depende de la época, la ruta y lo que lleves: una guía de peregrinos, Albergues del Camino, apunta que a muchos les basta una mochila de tamaño medio y que una demasiado grande invita a cargar de más. Prueba el volumen con tu equipaje real antes de decidir.",
        "productSlug": "quechua-mh100-mochila-trekking-35l"
      },
      {
        "heading": "Documentación y credencial",
        "body": "Lleva tu documentación personal y la credencial del peregrino. La Oficina del Peregrino exige haber recorrido al menos los últimos 100 kilómetros a pie o a caballo, o 200 en bicicleta, acreditados con la credencial sellada. Protégela de la humedad."
      },
      {
        "heading": "Ropa y lluvia",
        "body": "La Xunta aconseja ropa ligera de algodón y gorra para el sol en verano, y ropa de abrigo, guantes, lana e impermeable en invierno, y sitúa la ropa de abrigo y para la lluvia entre el material imprescindible. Para el agua tienes dos piezas distintas: el poncho cubre a la persona y, según Decathlon, es ligero y compacto; la funda de lluvia protege solo la mochila, de 20 a 40 litros según la ficha. Cada una resuelve un problema diferente, y la decisión depende de la época en la que vayas.",
        "productSlugs": [
          "forclaz-mt50-poncho-impermeable-montana",
          "quechua-funda-lluvia-mochila-20-40l"
        ]
      },
      {
        "heading": "Pies: calzado, calcetines y chanclas",
        "body": "El calzado merece su propia guía: [calzado para el Camino de Santiago](/blog/calzado-camino-de-santiago-como-elegir) explica por qué no hay que estrenarlo, qué piden los podólogos y cómo elegir entre bota y zapatilla. En el equipaje, el Colegio de Podólogos de Castilla y León añade chanclas de baño para las duchas colectivas y calcetines que absorban la humedad, y una rutina de cuidado de los pies al terminar la etapa. Lleva más de un par de calcetines y lava y seca los usados cada día.",
        "productSlug": "quechua-hike-50-calcetines-altos-trekking-2-pares"
      },
      {
        "heading": "Agua, botiquín y protección",
        "body": "La Xunta pide llevar cantimplora con agua en las etapas y beber solo agua apta para el consumo o envasada. Para el botiquín propone uno ligero con analgésicos, tiritas y gasas, aguja e hilo y vaselina, y menciona también agua oxigenada, alcohol, povidona yodada, antiinflamatorio, antidiarreico, protector solar y repelente de insectos. Si tomas medicación, consúltala con tu médico antes de salir."
      },
      {
        "heading": "Bastones: opcional",
        "body": "Los bastones son una decisión personal; las fuentes oficiales consultadas no los incluyen entre lo imprescindible. El Forclaz MT100 de Decathlon se vende por unidad, tiene ajuste push-pin según la ficha y 3 años de garantía. Si quieres usar dos, tienes que añadir dos unidades.",
        "productSlug": "forclaz-mt100-baston-telescopico-1-unidad"
      },
      {
        "heading": "Qué dejar en casa",
        "body": "Lo que no sea imprescindible, se queda en casa. Albergues del Camino señala que todo lo accesorio se puede comprar en tiendas y farmacias a lo largo del trayecto, así que no hace falta cargar \"por si acaso\". Un buen ejercicio es hacer la lista, separar lo imprescindible de lo cómodo y llevar solo lo primero."
      }
    ],
    "comparison": {
      "headers": [
        "Producto",
        "Qué dice la ficha",
        "Ojo"
      ],
      "rows": [
        [
          "Quechua MH100 mochila 35 L",
          "Cinturón acolchado; espalda AirCooling; compartimento para bolsa de agua",
          "Probar el volumen con el equipaje real"
        ],
        [
          "Funda de lluvia 20/40 L",
          "Poliéster revestido; funda de guardado impermeable",
          "Solo protege la mochila"
        ],
        [
          "Forclaz MT50 poncho",
          "Ligero y compacto; tallas S/M y L/XL",
          "Ventila peor que una chaqueta técnica"
        ],
        [
          "Forclaz MT100 bastón",
          "Ajuste push-pin; garantía de 3 años; 1 unidad",
          "Para un par hay que comprar dos"
        ],
        [
          "Quechua Hike 50 calcetines",
          "Pack de 2 pares; costuras planas; refuerzo en talón y puntera",
          "Llevar más de dos pares o lavarlos a diario"
        ]
      ]
    },
    "comparisonHeading": "Resumen de los productos de esta guía",
    "conclusion": "Lo que las fuentes oficiales respaldan es poco y claro: lleva solo lo necesario, entrena con tu equipaje, protégete de la lluvia y del sol, bebe agua apta y lleva un botiquín ligero. El resto depende de la época y de ti. Haz la lista, cárgala en la mochila y recorta. Esta guía es informativa: si tienes una enfermedad o tomas medicación, consulta a tu médico antes de planificar el Camino.",
    "faqsHeading": "Preguntas frecuentes sobre qué llevar al Camino de Santiago",
    "sources": [
      {
        "label": "Protección Civil de la Xunta de Galicia — Guía de emergencias para la peregrinación por los Caminos de Santiago (2018; consultado el 14/11/2026)",
        "url": "https://www.turismo.gal/docs/mdaw/mzmx/~edisp/turga331848.pdf"
      },
      {
        "label": "Colegio Oficial de Podólogos de Castilla y León — Que tus pies no te dejen a medio Camino (consultado el 14/11/2026)",
        "url": "https://www.saludcastillayleon.es/en/camino-santiago/consejos-preventivos/pies-dejen-medio-camino"
      },
      {
        "label": "Oficina del Peregrino de Santiago de Compostela — requisitos de la Compostela (consultado el 14/11/2026)",
        "url": "https://oficinadelperegrino.com/en/?p=292"
      },
      {
        "label": "Albergues del Camino de Santiago — Guía de equipamiento y mochila (guía privada, consultada el 14/11/2026)",
        "url": "https://www.alberguescaminosantiago.com/consejos/equipamiento-mochila/"
      }
    ],
    "faqs": [
      {
        "q": "¿Cuánto debe pesar la mochila del Camino de Santiago?",
        "a": "La guía de emergencias de la Xunta no da una cifra. Lo que recomienda es entrenar al menos una semana con el equipo o con un peso equivalente. Prueba tu mochila cargada en caminatas largas y quita lo que no uses."
      },
      {
        "q": "¿Qué es imprescindible llevar?",
        "a": "La Xunta incluye entre el material imprescindible la ropa de abrigo y para la lluvia, y pide llevar cantimplora con agua. Añade la credencial del peregrino, el calzado probado y un botiquín ligero."
      },
      {
        "q": "¿Qué lleva el botiquín de un peregrino?",
        "a": "Según la Xunta, uno ligero con analgésicos, tiritas y gasas, aguja e hilo y vaselina, y también agua oxigenada, alcohol, povidona yodada, antiinflamatorio, antidiarreico, protector solar y repelente de insectos."
      },
      {
        "q": "¿Hacen falta bastones?",
        "a": "No figuran entre el material imprescindible de las fuentes oficiales consultadas. Son una decisión personal: pruébalos en tus caminatas de preparación antes de comprarlos."
      },
      {
        "q": "¿Poncho o funda de lluvia para la mochila?",
        "a": "Cumplen funciones distintas: el poncho cubre a la persona y la funda protege solo la mochila y su contenido. Si vas en una época de lluvias, puedes llevar ambos."
      }
    ]
  },

  "calzado-camino-de-santiago-como-elegir": {
    "intro": "El Camino de Santiago se hace a pie y casi todo depende de lo que llevas en los pies. Los datos que mejor lo ilustran son los de un estudio de la Universidad Miguel Hernández de Elche, difundido por el Consejo General de Colegios Oficiales de Podólogos: en 315 peregrinos atendidos en dos albergues de la provincia de León, el 74 % tenía ampollas en los pies. Esta guía reúne lo que recomiendan los podólogos y la Xunta de Galicia sobre calzado, calcetines y cuidado de los pies, explica cómo decidir entre bota y zapatilla y presenta cuatro productos de Decathlon con stock el 14/11/2026.",
    "quickPicks": [
      {
        "productSlug": "quechua-mh500-zapatillas-impermeables-hombre",
        "text": "Zapatilla de trekking impermeable con tacos de 5 mm y refuerzos en puntera y talón, según la ficha."
      },
      {
        "productSlug": "quechua-mh500-botas-impermeables-hombre-gris",
        "text": "Bota de caña media con ganchos autobloqueantes y tacos de 5 mm; pensada para barro y terreno técnico."
      },
      {
        "productSlug": "quechua-hike-50-calcetines-altos-trekking-2-pares",
        "text": "Pack de dos pares con costuras planas, tejido de rizo y refuerzos en talón y puntera."
      }
    ],
    "sections": [
      {
        "heading": "Lo primero: no estrenes calzado en el Camino",
        "body": "Es el consejo en el que coinciden las dos fuentes oficiales consultadas. El Colegio Oficial de Podólogos de Castilla y León lo pone como primer punto de su decálogo para peregrinos, y la guía de emergencias de Protección Civil de la Xunta de Galicia pide calzado usado, cómodo, transpirable y no muy apretado. El Consejo General de Colegios de Podólogos añade, en declaraciones recogidas por EFE, que no conviene llevar botas de montaña nuevas, sino algo usadas por el propio peregrino para que se adapten. En la práctica: compra el calzado con semanas de margen y haz con él caminatas largas antes de la salida. Si necesitas una rutina para empezar, [entrenar caminando en casa](/blog/entrenar-caminando-casa-beneficios) sirve de base. La Xunta aconseja además entrenar al menos una semana con el equipo o con un peso equivalente."
      },
      {
        "heading": "Bota o zapatilla de trekking: cómo decidir",
        "body": "Las fuentes no zanjan el debate con una sola respuesta. El Consejo General de Colegios de Podólogos ha recomendado zapatillas de trekking con suela amortiguadora y más altura en el talón que en el antepié para evitar sobrecargas en las piernas, mientras que algunas guías de peregrinos prefieren la bota de media caña por la sujeción del tobillo. Lo que sí piden los podólogos de Castilla y León es una suela gruesa y flexible, sin contrafuertes duros o muy curvados ni punteras duras, y que ninguna goma o plástico quede en contacto con la piel. Para elegir, ten en cuenta la época, la lluvia prevista y el firme: la guía de la Xunta da trayectos de referencia de unos 20 o 25 km al día, lo que suma muchas horas de pisada, sobre todo en pista y asfalto. Si prefieres la sujeción del tobillo, la Quechua MH500 en bota tiene caña media y ganchos autobloqueantes; si prefieres un calzado bajo, la MH500 en zapatilla lleva puntera y talón reforzados. Ambas tienen tacos de 5 mm pensados para terreno de montaña, así que en un Camino mayoritariamente llano pueden ser más calzado del necesario: es una valoración nuestra, no un dato de la ficha. Prueba las dos tallas con los calcetines que vayas a usar.",
        "productSlugs": [
          "quechua-mh500-zapatillas-impermeables-hombre",
          "quechua-mh500-botas-impermeables-hombre-gris"
        ]
      },
      {
        "heading": "Calcetines: el otro calzado",
        "body": "Los podólogos de Castilla y León piden calcetines de hilo, lana o algodón que acolchen el tobillo, absorban la humedad y transpiren, y la Xunta recomienda lo mismo. Fíjate también en las costuras: unas costuras planas reducen el roce. Los Quechua Hike 50 vienen en pack de dos pares, con costuras planas, tejido de rizo y refuerzo en talón y puntera, según la ficha; comprueba la composición en la ficha de Decathlon antes de comprar. En una ruta de varios días lava y seca los calcetines cada día y lleva siempre un par seco de recambio.",
        "productSlug": "quechua-hike-50-calcetines-altos-trekking-2-pares"
      },
      {
        "heading": "Cuidado de los pies durante el Camino",
        "body": "El decálogo del Colegio de Podólogos de Castilla y León propone una rutina sencilla: cortar las uñas rectas, evitar cordones muy apretados, llevar chanclas de baño para las duchas colectivas, sumergir los pies cinco minutos en agua templada con sal (una cucharada sopera por litro), secarlos muy bien, sobre todo entre los dedos, y masajearlos desde los dedos hacia el talón. Ante una ampolla, hay que tratarla con limpieza; ante una lesión complicada, acudir a un podólogo. El propio colegio recuerda que estas precauciones son especialmente importantes con pie de riesgo, diabetes o enfermedades neurológicas o vasculares: si es tu caso, consulta antes de empezar. Para la recuperación muscular al final de la jornada, [los estiramientos tras el ejercicio](/blog/estiramientos-despues-ejercicio) y el [rodillo de espuma](/blog/rodillo-espuma-foam-roller-como-usar) ayudan a soltar las piernas."
      },
      {
        "heading": "Lluvia: un poncho en la mochila",
        "body": "La guía de la Xunta incluye la ropa de abrigo y para la lluvia entre el material imprescindible y pide llevar agua en la etapa. Un poncho como el Forclaz MT50 es ligero y compacto según la ficha y se guarda en la mochila; ventila peor que una chaqueta técnica y no abriga, así que sirve como complemento y no como sustituto del abrigo en invierno.",
        "productSlug": "forclaz-mt50-poncho-impermeable-montana"
      },
      {
        "heading": "Cuántos kilómetros y qué se exige para la Compostela",
        "body": "La Oficina del Peregrino de Santiago exige haber recorrido al menos los últimos 100 kilómetros a pie o a caballo (200 en bicicleta), acreditados con la credencial sellada. Para el primer Camino, muchas personas eligen un tramo corto con el que probar el calzado antes de plantearse una ruta más larga; esa decisión es tuya y depende de tu forma física."
      }
    ],
    "comparison": {
      "headers": [
        "Opción",
        "Qué dice la ficha",
        "Ojo"
      ],
      "rows": [
        [
          "Quechua MH500 zapatilla",
          "Tacos de 5 mm; puntera y talón reforzados; impermeable",
          "No sujeta el tobillo como una bota"
        ],
        [
          "Quechua MH500 bota",
          "Caña media; ganchos autobloqueantes; tacos de 5 mm; impermeable",
          "Pensada para montaña; más bota de la necesaria en tramos llanos"
        ],
        [
          "Quechua Hike 50 calcetines",
          "Pack de 2 pares; costuras planas; refuerzo en talón y puntera",
          "Comprobar la composición; llevar más de dos pares"
        ],
        [
          "Forclaz MT50 poncho",
          "Ligero y compacto; tallas S/M y L/XL",
          "Ventila peor que una chaqueta; no abriga"
        ]
      ]
    },
    "comparisonHeading": "Resumen de los productos de esta guía",
    "conclusion": "Para el calzado del Camino hay tres reglas con respaldo de las fuentes oficiales: nada de estrenar, calcetines que absorban la humedad y una suela gruesa y flexible que no apriete. Entre bota y zapatilla no hay una respuesta única, y lo más útil es probar el calzado en tramos largos antes de salir. Esta guía no sustituye la valoración de un podólogo: si tienes dolor, deformidades o una enfermedad que afecte a los pies, consúltalo antes de planificar la ruta.",
    "faqsHeading": "Preguntas frecuentes sobre el calzado para el Camino de Santiago",
    "sources": [
      {
        "label": "Colegio Oficial de Podólogos de Castilla y León — Que tus pies no te dejen a medio Camino (decálogo para peregrinos; consultado el 14/11/2026)",
        "url": "https://www.saludcastillayleon.es/en/camino-santiago/consejos-preventivos/pies-dejen-medio-camino"
      },
      {
        "label": "Protección Civil de la Xunta de Galicia — Guía de emergencias para la peregrinación por los Caminos de Santiago (2018; consultado el 14/11/2026)",
        "url": "https://www.turismo.gal/docs/mdaw/mzmx/~edisp/turga331848.pdf"
      },
      {
        "label": "Que.es — El 74 % de los peregrinos presenta ampollas en el pie (estudio de la Universidad Miguel Hernández difundido por el Consejo General de Colegios Oficiales de Podólogos, 2021; consultado el 14/11/2026)",
        "url": "https://www.que.es/2021/06/21/peregrinos-camino-santiago-ampollas-pie/"
      },
      {
        "label": "Alicante Plaza (EFE) — Podólogos recomiendan usar zapatillas de trekking a los peregrinos (Consejo General de Colegios Oficiales de Podólogos; consultado el 14/11/2026)",
        "url": "https://alicanteplaza.es/alicanteplaza/PodlogosrecomiendanusarzapatillasdetrekkingalosperegrinosdelCaminodeSantiago"
      },
      {
        "label": "Oficina del Peregrino de Santiago de Compostela — requisitos de la Compostela (consultado el 14/11/2026)",
        "url": "https://oficinadelperegrino.com/en/?p=292"
      }
    ],
    "faqs": [
      {
        "q": "¿Es mejor bota o zapatilla para el Camino de Santiago?",
        "a": "Las fuentes consultadas no dan una única respuesta. El Consejo General de Colegios de Podólogos ha recomendado zapatillas de trekking con suela amortiguadora; algunas guías de peregrinos prefieren la bota de media caña. Lo importante es que sea cómoda, no se estrene en la ruta y se haya probado en caminatas largas."
      },
      {
        "q": "¿Cuánto antes hay que comprar el calzado?",
        "a": "Con semanas de margen. Los podólogos y la Xunta piden no estrenar calzado al empezar el Camino, así que conviene usarlo en caminatas largas antes de salir. La Xunta aconseja además entrenar al menos una semana con el equipo o un peso equivalente."
      },
      {
        "q": "¿Qué calcetines son mejores para el Camino?",
        "a": "Los podólogos de Castilla y León piden calcetines de hilo, lana o algodón que acolchen el tobillo, absorban la humedad y transpiren. Evita los que tengan costuras gruesas y lleva siempre un par seco de recambio."
      },
      {
        "q": "¿Qué hago si me sale una ampolla?",
        "a": "Tratarla con especial limpieza y no manipularla sin higiene. El colegio de podólogos indica que, ante lesiones o heridas complicadas, hay que acudir a un podólogo."
      },
      {
        "q": "¿Cuántos kilómetros hay que hacer para la Compostela?",
        "a": "La Oficina del Peregrino exige haber recorrido al menos los últimos 100 km a pie o a caballo, o 200 km en bicicleta, con la credencial sellada."
      }
    ]
  },

  "piernas-gluteos-casa-mancuernas-bandas": {
      "intro": "Las piernas y los glúteos concentran los músculos más grandes del cuerpo y, aun así, son lo que más se descuida cuando se entrena en casa con unas mancuernas ligeras. La OMS pide fortalecimiento muscular al menos dos días por semana y los CDC incluyen expresamente piernas y caderas entre los grupos que hay que trabajar. Esta guía recoge cinco movimientos que cubren el tren inferior con material básico, explica en qué se fija la técnica según material clínico de hospitales públicos del Reino Unido, qué papel tiene cada banda o mancuerna y propone un plan de seis semanas con dos sesiones por semana que puedes ajustar a tu nivel.",
      "quickPicks": [
          {
              "productSlug": "domyos-corength-kit-mancuernas-20kg-maletin",
              "text": "Para cargar sentadillas y peso muerto rumano: dos mancuernas de disco de 28 mm, 20 kg en total, ajustables de 2 en 2 kg."
          },
          {
              "productSlug": "corength-pack-3-bandas-elasticas-textiles-gluteos",
              "text": "Para glúteo medio y caminatas laterales: tres bandas cortas de tela de 10, 14 y 22 kg, antideslizantes."
          },
          {
              "productSlug": "domyos-corength-kettlebell-12kg",
              "text": "Para la sentadilla goblet: pesa rusa de 12 kg con asa de 36 mm y base de goma."
          }
      ],
      "sections": [
          {
              "heading": "Qué músculos trabajas y por qué no basta con caminar",
              "body": "El tren inferior reúne cuádriceps, glúteos, isquiotibiales y gemelos. Caminar o pedalear los activa, pero no los carga lo suficiente como para sustituir al trabajo de fuerza: la OMS recomienda actividades de fortalecimiento muscular de intensidad moderada o mayor que trabajen todos los grandes grupos musculares al menos dos días por semana, y los CDC citan las piernas y las caderas en esa lista. Si ya sigues [la rutina de mancuernas de cuatro días](/blog/rutina-mancuernas-casa-semana), esta guía amplía el día de piernas; si empiezas de cero, es un buen punto de partida porque los movimientos son sencillos y escalables."
          },
          {
              "heading": "Calentamiento y condiciones previas",
              "body": "Antes de cargar, dedica cinco minutos a movilizar caderas, rodillas y tobillos y a hacer una serie ligera del primer ejercicio; en [esta guía de calentamiento y vuelta a la calma](/blog/calentamiento-vuelta-calma-entrenar-casa) tienes una secuencia completa. Los folletos de fisioterapia que hemos consultado advierten, con razón, de que no todos los ejercicios son adecuados para todas las personas: si tienes dolor de rodilla, de cadera o de espalda, o una lesión reciente, consulta antes con tu médico o fisioterapeuta."
          },
          {
              "heading": "Sentadilla goblet y sentadilla a silla: la base",
              "body": "Los materiales de fisioterapia del Wrightington Hospital (NHS) describen la sentadilla con los pies algo más separados que la anchura de la cadera, las puntas hacia delante o giradas unos pocos grados hacia fuera, y empujando la pelvis hacia atrás como si te fueras a sentar. En la versión con peso, el folleto indica sujetar la carga a la altura del pecho y mantener la columna neutra mientras bajas, sin dejar que la espalda se redondee. Esa es la sentadilla goblet: una mancuerna o una kettlebell pegada al pecho. Si te cuesta controlar la bajada, empieza con la variante a silla, que el RNOH (hospital ortopédico de Londres) describe como levantarse con control y con las rodillas alineadas sobre el dedo gordo del pie. Repite despacio y sin rebotar abajo.",
              "productSlug": "domyos-corength-kettlebell-12kg",
              "productSlugs": [
                  "domyos-corength-kit-mancuernas-20kg-maletin"
              ]
          },
          {
              "heading": "Peso muerto rumano: isquiotibiales y glúteo mayor",
              "body": "Es una bisagra de cadera: con una mancuerna en cada mano, las rodillas ligeramente flexionadas y la espalda recta, llevas la cadera hacia atrás hasta notar tensión en la parte posterior del muslo y vuelves empujando la cadera hacia delante. La carga se mantiene pegada a las piernas y el rango lo marca la movilidad de tus isquiotibiales, no la profundidad a toda costa. Es el ejercicio donde antes se queda corto un par de mancuernas ligeras, porque los isquiotibiales y los glúteos tienen mucha fuerza: ahí se nota tener un kit con discos o unas mancuernas de selector para subir peso poco a poco.",
              "productSlug": "jupplies-mancuernas-15-niveles-24kg",
              "productSlugs": [
                  "domyos-corength-kit-mancuernas-20kg-maletin"
              ]
          },
          {
              "heading": "Zancada estática: una pierna cada vez",
              "body": "El RNOH describe la zancada estática como dar un paso largo hacia delante y flexionar las dos rodillas, bajando hacia el suelo. Trabajar una pierna cada vez corrige diferencias entre un lado y otro y obliga a estabilizar la cadera. Empieza sin peso, con una mano en una pared o una silla si pierdes el equilibrio, y añade mancuernas cuando completes las repeticiones con control. Mantén el tronco erguido y la rodilla delantera alineada con el pie."
          },
          {
              "heading": "Puente de glúteo y caminata lateral con banda",
              "body": "El puente de glúteo (hip lift en los folletos del Wrightington) y la caminata de glúteo con banda figuran entre los ejercicios del nivel 2 de su programa de rodilla. Para el puente basta con tumbarte boca arriba, pies en el suelo y elevar la cadera sin arquear la zona lumbar; con una mancuerna sobre la pelvis o con la espalda apoyada en un banco plano se carga más. En la caminata lateral, la banda corta va sobre las rodillas o los tobillos y das pasos laterales manteniendo la tensión. Las bandas de tela no se enrollan al deslizarse, algo que agradeces en este ejercicio.",
              "productSlug": "corength-pack-3-bandas-elasticas-textiles-gluteos",
              "productSlugs": [
                  "domyos-lote-3-bandas-elasticas-musculacion-10-20-30kg",
                  "domyos-bench-100-banco-musculacion-plegable"
              ]
          },
          {
              "heading": "Cómo elegir entre bandas cortas, bandas largas y mancuernas",
              "body": "Las bandas cortas de tela son cómodas para glúteo medio y caminatas laterales; las largas de látex, como las de 10, 20 y 30 kg de Domyos, permiten sentadillas con resistencia, peso muerto con banda pisada o remos, pero no tienen asas. Las resistencias que indican los fabricantes son orientativas: la tensión real cambia con lo que estires la banda, por eso conviene probar en casa y mirar [la guía de bandas elásticas](/blog/bandas-elasticas-musculacion-guia). Las mancuernas, en cambio, dan una carga constante y fácil de medir, que es lo que permite aplicar la progresión de [esta guía de progresión de cargas](/blog/progresion-cargas-principiantes-peso-repeticiones-descanso). Si dudas entre fijas y ajustables, mira [mancuernas ajustables: si merecen la pena](/blog/mancuernas-ajustables-merece-pena)."
          },
          {
              "heading": "Cuántas series, repeticiones y descanso",
              "body": "El ACSM (2009) propone para principiantes de ocho a doce repeticiones por serie con cargas moderadas y al menos dos o tres minutos de descanso en los ejercicios principales, que aquí serían la sentadilla y el peso muerto rumano; en los complementarios, como la caminata lateral, pueden bastar uno o dos minutos. Es un punto de partida, no una norma rígida: lo importante es terminar cada serie con buena técnica. Para subir peso, aplica la regla de la guía de progresión: cuando te sobren una o dos repeticiones en dos sesiones seguidas, sube carga o, si el salto de tu material es grande, sube antes las repeticiones."
          },
          {
              "heading": "Errores que más se repiten",
              "body": "Bajar demasiado rápido y rebotar abajo, dejar que las rodillas se vayan hacia dentro en lugar de alinearlas con el dedo gordo del pie, redondear la espalda al cargar peso, usar una banda con el látex agrietado y subir peso antes de dominar la técnica. Tampoco conviene encadenar dos sesiones de piernas en días consecutivos: con dos sesiones semanales separadas por al menos un día, cumples el mínimo de la OMS y recuperas entre ambas."
          }
      ],
      "comparisonHeading": "Qué aporta cada material al entrenamiento de piernas",
      "comparison": {
          "headers": [
              "Material",
              "Para qué sirve",
              "Limitación a tener en cuenta"
          ],
          "rows": [
              [
                  "Bandas cortas de tela (10, 14 y 22 kg)",
                  "Caminatas laterales, puente de glúteo y sentadilla con banda sobre las rodillas",
                  "Solo tren inferior; contienen látex"
              ],
              [
                  "Bandas largas de látex (10, 20 y 30 kg)",
                  "Sentadilla y peso muerto con resistencia, y también tren superior",
                  "Sin asas; contienen látex"
              ],
              [
                  "Kit de mancuernas de disco (20 kg en total)",
                  "Sentadilla goblet, peso muerto rumano y zancadas",
                  "Cambiar los discos lleva tiempo y 20 kg se quedan cortos con experiencia"
              ],
              [
                  "Mancuernas de selector (2 a 24 kg por unidad)",
                  "Cambiar de peso entre ejercicios en segundos",
                  "Mayor inversión que un kit de discos"
              ],
              [
                  "Kettlebell de 12 kg",
                  "Sentadilla goblet y balanceos",
                  "Peso fijo; mejor sobre esterilla"
              ],
              [
                  "Banco plano plegable",
                  "Apoyo para el puente de glúteo con la espalda elevada",
                  "No se inclina y no tiene soporte para barra"
              ]
          ]
      },
      "plan": [
          {
              "week": "Semanas 1-2: aprender los movimientos",
              "description": "Dos sesiones por semana separadas por al menos un día, con un peso que te deje dos repeticiones de margen. Propuesta de esta web basada en las referencias de arriba.",
              "sessions": [
                  "Sesión A: sentadilla goblet 2×10, peso muerto rumano 2×10, puente de glúteo 2×12",
                  "Sesión B: zancada estática 2×8 por pierna, sentadilla a silla 2×10, caminata lateral con banda 2×10 pasos por lado",
                  "Descanso entre series: 2 minutos en sentadilla y peso muerto; 1 minuto en los demás"
              ]
          },
          {
              "week": "Semanas 3-4: más volumen",
              "description": "Añade una serie a cada ejercicio manteniendo la técnica.",
              "sessions": [
                  "Sesión A: sentadilla goblet 3×10, peso muerto rumano 3×10, puente de glúteo 3×12",
                  "Sesión B: zancada estática 3×8 por pierna, sentadilla a silla 3×10, caminata lateral con banda 3×10 pasos por lado"
              ]
          },
          {
              "week": "Semanas 5-6: subir carga",
              "description": "Aplica la regla de progresión: sube el peso o la resistencia cuando te sobren una o dos repeticiones en dos sesiones seguidas.",
              "sessions": [
                  "Sesión A: igual que semanas 3-4 con más peso en la sentadilla y el peso muerto",
                  "Sesión B: igual que semanas 3-4; pasa a una banda más dura o añade mancuernas en la zancada"
              ]
          }
      ],
      "conclusion": "Empieza con dos sesiones por semana, elige un solo material y aprende bien la sentadilla y la bisagra de cadera antes de añadir peso. Apunta qué haces cada día y revisa a las seis semanas si puedes subir carga siguiendo la regla de progresión. Si notas dolor al cargar la rodilla o la cadera, para y consulta con un profesional sanitario antes de seguir.",
      "sources": [
          {
              "label": "Wrightington, Wigan and Leigh NHS Foundation Trust — Knee Exercises Level 2, folleto de fisioterapia, versión 2, diciembre de 2023 (consultado el 11/11/2026)",
              "url": "https://wwl.nhs.uk/media/.leaflets/65783270d55bc9.24254424.pdf"
          },
          {
              "label": "Wrightington, Wigan and Leigh NHS Foundation Trust — Knee Exercises Level 3, folleto de fisioterapia (consultado el 11/11/2026)",
              "url": "https://wwl.nhs.uk/leaflets/download/wwl-61e134c85ab258.71469371"
          },
          {
              "label": "Royal National Orthopaedic Hospital NHS Trust — Functional Fitness Exercise Pack (página actualizada el 16/07/2025; consultado el 11/11/2026)",
              "url": "https://www.rnoh.nhs.uk/patients-and-visitors/patient-information-guides/functional-fitness-exercise-pack"
          },
          {
              "label": "ACSM — Progression models in resistance training for healthy adults, Medicine & Science in Sports & Exercise 2009;41(3):687-708 (consultado el 4/11/2026)",
              "url": "https://pubmed.ncbi.nlm.nih.gov/19204579/"
          },
          {
              "label": "OMS — Directrices sobre actividad física y comportamiento sedentario 2020 (Bull et al., British Journal of Sports Medicine; consultado el 4/11/2026)",
              "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/"
          },
          {
              "label": "CDC — Qué cuenta como actividad física en adultos (consultado el 4/11/2026)",
              "url": "https://www.cdc.gov/physical-activity-basics/adding-adults/what-counts.html"
          }
      ],
      "faqs": [
          {
              "q": "¿Cuántos días a la semana debo entrenar piernas?",
              "a": "La OMS pide fortalecimiento muscular al menos dos días por semana con trabajo de los grandes grupos musculares. Dos sesiones de piernas separadas por uno o más días de descanso cumplen ese mínimo y permiten recuperar."
          },
          {
              "q": "¿Puedo trabajar glúteos y piernas solo con bandas?",
              "a": "Sí, sobre todo para empezar: caminatas laterales, puentes de glúteo y sentadillas con banda. Con el tiempo, la carga constante de unas mancuernas facilita medir y aplicar la progresión."
          },
          {
              "q": "¿Qué hago si siento dolor de rodilla al sentarme en la sentadilla?",
              "a": "Reduce el recorrido, usa la variante a silla y comprueba que las rodillas siguen la línea del dedo gordo del pie. Si el dolor persiste, para y consulta con tu médico o fisioterapeuta; no es un ejercicio que haya que aguantar con molestia."
          },
          {
              "q": "¿Necesito un banco para el puente de glúteo?",
              "a": "No: se puede hacer tumbado en el suelo. Un banco plano permite apoyar la espalda en alto y aumentar el recorrido, pero es un extra, no un requisito."
          }
      ]
  },
  "entrenar-en-casa-enero-por-donde-empezar": {
    "intro": "En enero mucha gente se apunta a entrenar en casa y en febrero el material está en un rincón. Casi nunca falla la motivación: falla que se compra demasiado, demasiado pronto o algo que no cabe ni se puede usar a las diez de la noche sin molestar. Esta guía ordena la compra por fases: primero lo mínimo para empezar, después fuerza y por último cardio, siempre con productos que ya tenemos en el catálogo y con la regla de no comprar el siguiente paso hasta haber usado el anterior durante unas semanas. Como referencia de cuánto moverse, la OMS recomienda a los adultos entre 150 y 300 minutos a la semana de actividad aeróbica de intensidad moderada y ejercicios de fortalecimiento muscular al menos dos días por semana.",
    "quickPicks": [
      {
        "productSlug": "kimjaly-esterilla-yoga-suave-5mm",
        "text": "Para empezar sin gastar de más: esterilla de 185 × 61 cm y 850 g, con líneas de alineación y correa de transporte."
      },
      {
        "productSlug": "domyos-corength-kit-mancuernas-20kg-maletin",
        "text": "Fuerza con poco espacio: dos mancuernas de disco con 12 discos de hierro fundido, 20 kg en total y maletín."
      },
      {
        "productSlug": "walkingpad-z1-cinta-andar-plegable",
        "text": "Cardio sin ruido para un piso: cinta de andar plegable de 1 a 6 km/h, menos de 45 dB según el fabricante y 23 kg."
      }
    ],
    "sections": [
      {
        "heading": "Por qué se abandona en febrero y qué puedes hacer en la compra",
        "body": "Los motivos más repetidos son tres: el material no cabe y hay que montarlo y desmontarlo cada vez, el ejercicio exige un horario que no tienes o el equipo es demasiado exigente para empezar. Se arreglan con decisiones de compra: elige material que puedas dejar a mano, que no necesite montaje y que admita ir de menos a más. Una esterilla y unas bandas que viven en un cajón ganan a una máquina grande que estorba en el salón."
      },
      {
        "heading": "Tres preguntas antes de comprar nada",
        "body": "Primera: cuánto espacio libre tienes de verdad, medido en suelo y en techo si piensas en dominadas. Segunda: a qué hora vas a entrenar, porque con vecinos debajo una cinta de correr o unas pesas que caen no sirven, y una cinta de andar o las bandas sí. Tercera: qué quieres que cambie, fuerza, resistencia o simplemente moverte más. Si no lo tienes claro, empieza por el nivel 1 y deja la decisión para dentro de un mes. Si llevas mucho tiempo sin hacer ejercicio o tienes alguna dolencia, consulta con tu médico antes de empezar."
      },
      {
        "heading": "Nivel 1: esterilla y bandas, lo mínimo para empezar",
        "body": "Con una esterilla y bandas elásticas puedes hacer una rutina completa de cuerpo entero, como la que explicamos en [la rutina de entrenamiento en casa sin equipamiento](/blog/rutina-entrenamiento-casa-sin-equipamiento). Entre las esterillas del catálogo, la Kimjaly de Decathlon mide 185 × 61 cm, tiene 5 mm de grosor y pesa 850 g; la PROIRON de caucho nitrilo tiene 10 mm y 183 × 66 cm, más cómoda si tienes las rodillas sensibles. Para las bandas, el lote de tres de Domyos trae resistencias de 10, 20 y 30 kg y el set de 4 de Fokky es de TPE sin látex, útil si el látex te da problemas. Si dudas entre tipos, lo explicamos en [la guía de bandas elásticas](/blog/bandas-elasticas-musculacion-guia).",
        "productSlug": "kimjaly-esterilla-yoga-suave-5mm",
        "productSlugs": [
          "proiron-esterilla-nbr-10mm-lineas-alineacion",
          "domyos-lote-3-bandas-elasticas-musculacion-10-20-30kg",
          "fokky-bandas-elasticas-set-4-tpe"
        ]
      },
      {
        "heading": "Nivel 2: fuerza sin ocupar media habitación",
        "body": "Cuando lleves unas semanas cumpliendo, la progresión llega con peso. El kit de mancuernas de Domyos suma 20 kg con discos de 1 y 2 kg: es fácil de guardar, aunque cambiar los discos lleva su tiempo. Las JUPPLIES de selector rápido van de 2 a 24 kg por unidad en 15 niveles y se ajustan en segundos; en [mancuernas ajustables o fijas](/blog/mancuernas-ajustables-vs-fijas) comparamos las dos opciones. Si añades un banco, el Domyos Bench 100 es plano, llega montado, mide 13 cm de alto plegado y soporta 200 kg entre usuario y cargas, según la ficha. Y la barra de dominadas de puerta de 105 cm necesita un marco de 60 a 90 cm de ancho y un muro de 5,5 a 15,5 cm de grosor: mídelo antes. Para elegir con cabeza, [el equipamiento mínimo para entrenar fuerza en casa](/blog/entrenamiento-fuerza-casa-equipamiento-minimo) ordena qué comprar primero.",
        "productSlug": "domyos-corength-kit-mancuernas-20kg-maletin",
        "productSlugs": [
          "jupplies-mancuernas-15-niveles-24kg",
          "domyos-bench-100-banco-musculacion-plegable",
          "domyos-barra-dominadas-puerta-105cm"
        ]
      },
      {
        "heading": "Nivel 3: cardio en casa, cinta o bicicleta",
        "body": "Es la compra que más espacio pide, así que va la última. Para caminar a diario, la WalkingPad Z1 se pliega 180°, va de 1 a 6 km/h y pesa 23 kg. Si quieres correr, la Domyos Run500 llega a 16 km/h con inclinación motorizada, pero pesa 58 kg y plegada mide 162 × 75 × 27 cm, así que necesita sitio y un suelo firme. En bicicleta, la Domyos X-Bike 100 V2 se pliega a 57 cm de largo y admite usuarios de 1,45 a 1,78 m según la ficha; la Domyos Essential no se pliega pero es la más sencilla de las bicicletas de Decathlon del catálogo. Para decidir con calma, mira [cinta de correr plegable para piso pequeño](/blog/cinta-correr-plegable-piso-pequeno) y [bicicleta estática plegable](/blog/bicicleta-estatica-plegable-como-elegir).",
        "productSlug": "walkingpad-z1-cinta-andar-plegable",
        "productSlugs": [
          "domyos-run500-cinta-correr-plegable-compacta",
          "domyos-x-bike-100-v2-bicicleta-plegable",
          "domyos-essential-bicicleta-estatica"
        ]
      },
      {
        "heading": "Cómo repartir la compra a lo largo de enero",
        "body": "Una pauta práctica es comprar el nivel 1 la primera semana, esperar tres o cuatro semanas con la rutina y solo entonces decidir si el siguiente paso es fuerza o cardio. Así no pagas por un material que acabarás sin usar, y si cambias de idea no tienes nada en el trastero. Si entrenas en pareja o en familia, compra primero lo que se pueda compartir, como mancuernas ajustables y bandas."
      },
      {
        "heading": "Errores que se repiten cada enero",
        "body": "Empezar con cinco días a la semana en lugar de tres, comprar una máquina sin medir el espacio plegado, elegir peso por lo que se ve bien en la foto en lugar de por la técnica y no dejar un día de descanso. Si notas que tu rendimiento baja y duermes peor, repasa [los síntomas de sobreentrenamiento](/blog/sobreentrenamiento-sintomas-como-recuperarte)."
      }
    ],
    "comparisonHeading": "Qué comprar según tu espacio y tu objetivo",
    "comparison": {
      "headers": [
        "Material",
        "Espacio",
        "Para qué sirve",
        "Dato de la ficha"
      ],
      "rows": [
        [
          "Esterilla Kimjaly",
          "Un rollo guardado en un armario",
          "Suelo, estiramientos y core",
          "185 × 61 cm, 5 mm, 850 g"
        ],
        [
          "Bandas Domyos (lote de 3)",
          "Cabe en un cajón",
          "Fuerza de todo el cuerpo",
          "10, 20 y 30 kg de resistencia"
        ],
        [
          "Kit de mancuernas Domyos",
          "Maletín en un rincón",
          "Progresar en fuerza",
          "20 kg en total, discos de 1 y 2 kg"
        ],
        [
          "Banco Domyos Bench 100",
          "Plegado, 13 cm de alto",
          "Press y trabajo de brazo con apoyo",
          "200 kg entre usuario y cargas"
        ],
        [
          "Barra de puerta Domyos",
          "Marco de puerta de 60 a 90 cm",
          "Dominadas",
          "Usuarios de hasta 130 kg"
        ],
        [
          "WalkingPad Z1",
          "Se guarda plegada, 23 kg",
          "Caminar a diario",
          "1-6 km/h, menos de 45 dB"
        ],
        [
          "Domyos Run500",
          "Plegada 162 × 75 × 27 cm, 58 kg",
          "Correr en casa",
          "Hasta 16 km/h, inclinación motorizada"
        ],
        [
          "Domyos X-Bike 100 V2",
          "57 cm de largo plegada",
          "Cardio sentado y sin impacto",
          "10 niveles de resistencia magnética"
        ]
      ]
    },
    "conclusion": "Si solo vas a comprar una cosa en enero, que sea el nivel 1: una esterilla y unas bandas. Si tras un mes sigues entrenando, escoge entre fuerza y cardio según tu espacio y tus horarios, y deja la máquina grande para el final. Antes de pagar, comprueba en cada ficha las medidas plegadas y el límite de peso del usuario, y mira si el producto está disponible el día que lo vayas a comprar.",
    "sources": [
      {
        "label": "Organización Mundial de la Salud — Actividad física (nota descriptiva)",
        "url": "https://www.who.int/es/news-room/fact-sheets/detail/physical-activity"
      }
    ],
    "faqs": [
      {
        "q": "¿Qué es lo mínimo que necesito para entrenar en casa?",
        "a": "Una esterilla y unas bandas elásticas bastan para una rutina completa de cuerpo entero. Después puedes añadir mancuernas ajustables si quieres progresar en fuerza."
      },
      {
        "q": "¿Cuánto ejercicio recomienda la OMS a un adulto?",
        "a": "Entre 150 y 300 minutos semanales de actividad aeróbica moderada y fortalecimiento muscular al menos dos días a la semana. Si tienes dudas sobre tu estado de salud, consulta antes con tu médico."
      },
      {
        "q": "¿Cinta de correr o bicicleta estática para un piso?",
        "a": "La bicicleta suele ser más silenciosa y no impacta en las articulaciones; la cinta de andar plegable cabe bajo la cama o detrás de una puerta. Una cinta de correr grande exige sitio y un suelo que aguante su peso."
      },
      {
        "q": "¿Cuándo es buen momento para comprar el material?",
        "a": "Cuando sepas qué espacio tienes y cuándo vas a entrenar. Compra por fases y no el nivel siguiente hasta haber usado durante unas semanas el anterior."
      }
    ]
  },
  "medir-intensidad-ejercicio-casa-sin-pulsometro": {
    "intro": "Casi todas las recomendaciones de ejercicio hablan de intensidad moderada o vigorosa, y casi nadie en casa sabe qué significa eso en su salón. Sin pulsómetro ni gimnasio con monitor, se puede medir con dos herramientas que dan las propias autoridades sanitarias: el test del habla y una escala de esfuerzo de 0 a 10. Esta guía explica cómo usarlas, qué sensación corresponde a cada nivel y cómo convertir tus sesiones en minutos que cuentan para la recomendación de la OMS, que para adultos fija entre 150 y 300 minutos semanales de actividad aeróbica moderada, o entre 75 y 150 de vigorosa, o una combinación equivalente. Si tienes una enfermedad cardiaca, tomas medicación que afecta al pulso o llevas tiempo sin hacer ejercicio, consulta con tu médico antes de subir la intensidad.",
    "sections": [
      {
        "heading": "Por qué importa la intensidad, no solo el tiempo",
        "body": "Media hora de paseo tranquilo y media hora de carrera suave no son lo mismo para el cuerpo, y las guías lo reflejan: la OMS y los CDC estadounidenses cuentan un minuto de actividad vigorosa como equivalente a unos dos de actividad moderada. Por eso saber en qué nivel estás decide si una semana de ejercicio cumple o se queda corta. Hay un detalle que suele tranquilizar: la OMS eliminó en 2020 el requisito de que la actividad se acumulara en bloques de al menos diez minutos, así que cualquier minuto cuenta. Y para quien parte de cero, la propia guía insiste en empezar con poco y aumentar poco a poco la frecuencia, la intensidad y la duración."
      },
      {
        "heading": "El test del habla: la regla que cabe en una frase",
        "body": "Es la herramienta más simple y la describen igual los CDC y el NHS británico. En intensidad moderada puedes hablar pero no cantar la letra de una canción. En intensidad vigorosa no puedes decir más que unas pocas palabras sin parar a respirar. Para usarlo en casa, mientras caminas rápido en una cinta de andar o pedaleas, recita en voz alta una frase corta, como el principio de un poema o la lista de la compra. Si te sale con fluidez, estás por debajo de moderado; si la dices entera pero sin ganas de cantar, estás en moderado; si hay que trocearla, estás en vigoroso. Funciona mejor en ejercicios continuos de cardio que en series de fuerza, donde la respiración depende de la pausa entre repeticiones."
      },
      {
        "heading": "La escala de esfuerzo de 0 a 10",
        "body": "Los CDC proponen una escala en la que 0 es el esfuerzo de estar sentado y 10 es el esfuerzo máximo. Según su página, la intensidad moderada se sitúa en un 5 o 6 y la vigorosa empieza en un 7 u 8. Se pregunta uno a mitad de sesión: ¿en qué número estoy ahora? La escala tiene una ventaja sobre el pulso: refleja cómo vas hoy, con el sueño que traes, el calor de la habitación o los días acumulados de entreno. Si un trote que ayer era un 6 hoy te parece un 8, no es un fallo de la medición, es una señal para bajar el ritmo; si ese patrón se repite durante semanas, repasa [los síntomas de sobreentrenamiento](/blog/sobreentrenamiento-sintomas-como-recuperarte). Conviene practicarla un par de semanas hasta que tu 6 de hoy se parezca a tu 6 del mes que viene."
      },
      {
        "heading": "Del esfuerzo a los minutos: cuánto cuenta cada sesión",
        "body": "Con la equivalencia de uno a dos se puede hacer la cuenta sin hojas de cálculo. Cinco caminatas rápidas de 30 minutos suman 150 minutos moderados y cumplen el mínimo. Tres sesiones de 30 minutos de intensidad moderada más dos de 20 minutos vigorosas dan 90 minutos moderados más 40 vigorosos; como cada vigoroso vale por dos, son 90 más 80, es decir 170 minutos equivalentes, por encima de 150. Un [HIIT de principiante](/blog/hiit-en-casa-principiantes) con 15 minutos de trabajo vigoroso real, sin contar calentamiento ni descansos lentos, aporta el equivalente a 30 minutos moderados. La cuenta es orientativa, pero evita dos errores comunes: contar como vigoroso un ejercicio que en realidad es moderado y no contar los minutos de paseo rápido diario, que sumados a lo largo de la semana pesan más de lo que parece. Si lo tuyo es caminar, [entrenar caminando en casa](/blog/entrenar-caminando-casa-beneficios) explica cómo hacerlo con intensidad útil."
      },
      {
        "heading": "Fuerza: dos días a la semana, también con criterio de intensidad",
        "body": "La OMS pide fortalecimiento muscular al menos dos días a la semana, con intensidad moderada o mayor y trabajando todos los grandes grupos musculares. Los CDC dan una pauta de partida para casa: ocho a doce repeticiones de cada ejercicio, una serie, y ejemplos que no exigen máquinas: bandas elásticas, flexiones y sentadillas con el propio peso, posturas de yoga o pesas. Aquí la señal de intensidad es otra: si la serie de ocho a doce repeticiones sale sin esfuerzo, el peso es bajo; si no llegas a ocho con buena técnica, es alto. Cómo subir carga con método lo detallamos en [la progresión de cargas para principiantes](/blog/progresion-cargas-principiantes-peso-repeticiones-descanso), y puedes montar la semana con [la rutina de mancuernas en casa](/blog/rutina-mancuernas-casa-semana)."
      },
      {
        "heading": "Cuando ayuda tener el ritmo controlado: el caso de la cinta de andar",
        "body": "Si caminas en cinta, el mando fija un ritmo constante y es fácil relacionar la velocidad con tu número de esfuerzo. La WalkingPad Z1 del catálogo va de 1 a 6 km/h, pesa 23 kg y tiene un motor de menos de 45 dB según el fabricante, algo que importa en un piso. Prueba una velocidad durante cinco minutos y apunta dos datos: el número que le das de 0 a 10 y si pasas el test del habla. Con dos o tres sesiones tendrás una tabla personal: a tal velocidad, tal esfuerzo. Si buscas ese uso, mira también [la cinta de andar bajo el escritorio](/blog/cinta-andar-casa-bajo-escritorio). Y recuerda: si notas dolor en el pecho, mareo o una falta de aire que no es normal para ti, para y consulta con un profesional sanitario.",
        "productSlug": "walkingpad-z1-cinta-andar-plegable"
      }
    ],
    "comparisonHeading": "Cómo se relacionan el esfuerzo, el habla y el recuento de minutos",
    "comparison": {
      "headers": [
        "Escala 0 a 10",
        "Test del habla",
        "Ejemplo de la guía de los CDC",
        "Cómo cuenta"
      ],
      "rows": [
        [
          "0",
          "Hablas sin esfuerzo",
          "Estar sentado",
          "No suma como actividad"
        ],
        [
          "5 a 6",
          "Puedes hablar, no cantar",
          "Caminar rápido o pedalear en llano",
          "Minuto moderado: 1 minuto"
        ],
        [
          "7 a 8",
          "Solo unas pocas palabras seguidas",
          "Correr o pedalear deprisa o en cuesta",
          "Minuto vigoroso: vale por 2 moderados"
        ],
        [
          "10",
          "Esfuerzo máximo",
          "Esfuerzo máximo según la escala",
          "Se reserva para casos concretos y con control médico si hay dudas"
        ]
      ]
    },
    "conclusion": "Esta semana, elige una de tus sesiones habituales y al minuto diez hazte las dos preguntas: qué número de 0 a 10 le pongo y puedo cantar o solo hablar. Anota las respuestas durante dos semanas y suma los minutos con la equivalencia de uno a dos. Si te quedas por debajo de 150 minutos moderados equivalentes, añade diez minutos a las sesiones que ya haces antes de apuntarte a nada nuevo.",
    "sources": [
      {
        "label": "OMS — Directrices sobre actividad física y comportamiento sedentario 2020 (Bull et al., British Journal of Sports Medicine; consultado el 4/11/2026)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/"
      },
      {
        "label": "CDC — Cómo medir la intensidad de la actividad física (consultado el 4/11/2026)",
        "url": "https://www.cdc.gov/physical-activity-basics/measuring/index.html"
      },
      {
        "label": "CDC — Qué cuenta como actividad física en adultos (consultado el 4/11/2026)",
        "url": "https://www.cdc.gov/physical-activity-basics/adding-adults/what-counts.html"
      },
      {
        "label": "NHS — Beneficios del ejercicio y cómo notar la intensidad (consultado el 4/11/2026)",
        "url": "https://www.nhs.uk/live-well/exercise/exercise-health-benefits/"
      }
    ],
    "faqs": [
      {
        "q": "¿Necesito un pulsómetro para saber si entreno a la intensidad correcta?",
        "a": "No. El test del habla y la escala de esfuerzo de 0 a 10 que usan los CDC y el NHS permiten ubicarte sin aparatos. Un pulsómetro puede servir de apoyo, pero la sensación manda, sobre todo si tomas medicación que altera el pulso: en ese caso consulta con tu médico."
      },
      {
        "q": "¿Cuántos minutos de ejercicio recomienda la OMS a un adulto?",
        "a": "Entre 150 y 300 minutos semanales de actividad aeróbica moderada, o entre 75 y 150 de vigorosa, o una mezcla equivalente, más fortalecimiento muscular al menos dos días por semana."
      },
      {
        "q": "¿Un minuto de HIIT vale por dos de caminata rápida?",
        "a": "Como regla orientativa de la OMS y los CDC, un minuto de actividad vigorosa equivale a unos dos de moderada. Lo que cuenta es el tiempo en intensidad vigorosa, no la duración total de la sesión con descansos."
      },
      {
        "q": "¿Tengo que acumular los minutos en bloques de diez?",
        "a": "No. La OMS retiró ese requisito en sus directrices de 2020: toda actividad cuenta, incluso en tramos cortos."
      }
    ]
  },
  "calentamiento-vuelta-calma-entrenar-casa": {
    "intro": "Cuando entrenas en casa y tienes veinte minutos libres, lo primero que se recorta es el calentamiento y la vuelta a la calma. Es comprensible, pero conviene saber qué se pierde. Harvard Health recomienda calentar entre cinco y diez minutos trabajando los grandes grupos musculares, y enfriar otros cinco a diez con movimientos lentos. El NHS británico ofrece incluso una rutina de vuelta a la calma de diez minutos pensada para todos los niveles. Aquí tienes cómo hacerlo sin material, cómo ajustarlo según vayas a hacer fuerza, HIIT, cardio en máquina o yoga, y qué errores se repiten cuando el tiempo aprieta. Si tienes una lesión o una dolencia, consulta con tu médico o fisioterapeuta qué movimientos te convienen.",
    "sections": [
      {
        "heading": "Qué hace un calentamiento y qué no puedes pedirle",
        "body": "Según Harvard Health, calentar aumenta el flujo de sangre a los músculos y sube poco a poco la frecuencia cardiaca y la respiración, y empezar con los músculos fríos puede llevar a lesiones. Conviene leerlo con cuidado: calentar reduce el riesgo, no lo elimina, y tampoco hace falta convertirlo en una sesión aparte. Su función práctica es otra que se nota enseguida: llegar a la primera serie con las articulaciones móviles y con la cabeza en el entrenamiento. Si notas una molestia que no desaparece al calentar, no es momento de entrenar esa zona."
      },
      {
        "heading": "Un calentamiento de ocho minutos que sirve para casi todo",
        "body": "Harvard propone empezar suave y subir la intensidad, con movimientos de cardio y de rango articular; una opción sencilla es caminar en el sitio moviendo los brazos. Con esa base se puede armar una secuencia dentro del rango de cinco a diez minutos: tres minutos de marcha en el sitio con balanceo de brazos, que suben de ritmo en el último minuto; tres minutos de movilidad articular con círculos de hombros, de cadera y de tobillos, rotaciones de tronco y bisagras de cadera con la espalda recta; y dos minutos con una versión ligera del primer ejercicio que vas a hacer, como sentadillas sin peso o flexiones inclinadas apoyando las manos en un sofá. Los tiempos son una propuesta práctica; lo que respaldan las fuentes es el rango total y la idea de trabajar todos los grandes grupos musculares."
      },
      {
        "heading": "Según el entrenamiento: fuerza, HIIT, cardio y yoga",
        "body": "Para fuerza, además del calentamiento general, es habitual hacer una o dos series de aproximación con poco peso del primer ejercicio, antes de la serie de trabajo; así la técnica se asienta con carga ligera. Si entrenas con [mancuernas](/blog/rutina-mancuernas-casa-semana), eso significa empezar con las más ligeras de tu juego. En un [HIIT](/blog/hiit-en-casa-principiantes), donde vas a pasar de golpe a esfuerzos altos, tiene sentido ir al extremo largo del rango, diez minutos, y terminar el calentamiento con una o dos progresiones cortas que se acerquen a la intensidad de los intervalos. En cardio con máquina, como una cinta de andar o una bicicleta, el propio ejercicio es el calentamiento: cinco minutos a un ritmo cómodo en el que puedas hablar sin esfuerzo. Para yoga o pilates basta con movilidad suave, como gato-vaca, círculos de columna y respiraciones amplias."
      },
      {
        "heading": "La vuelta a la calma: cinco a diez minutos lentos",
        "body": "Harvard aconseja dedicar entre cinco y diez minutos a enfriar con una secuencia de movimientos lentos, y explica que ayuda a bajar poco a poco la respiración y el pulso y a prevenir calambres y mareos. Tras una sesión de cardio, es tan fácil como pasar a caminar lento tres o cuatro minutos. Después de fuerza, camina por la habitación sacudiendo los brazos, respira hondo y reserva los últimos minutos para estirar. Pararte en seco y sentarte de golpe en el sofá es una de las formas más habituales de acabar mareado después de un esfuerzo fuerte."
      },
      {
        "heading": "Estirar al final: cuánto mantener y cuándo",
        "body": "La misma fuente recomienda estirar durante la vuelta a la calma y mantener cada estiramiento entre 10 y 30 segundos, sin rebotes y sin llegar al dolor. El NHS lo resume así: estirar después del ejercicio ayuda a enfriarse de forma gradual, a mejorar la flexibilidad y a prevenir lesiones. Escoge un estiramiento por cada grupo que hayas trabajado: cuádriceps, isquiotibiales, glúteos, pecho y espalda. En [la guía de estiramientos después del ejercicio](/blog/estiramientos-despues-ejercicio) hay una rutina completa. Sobre una esterilla de 185 × 61 cm, como la Kimjaly de 5 mm de grosor y 850 g que figura en la ficha, tienes sitio de sobra para las posturas tumbado, y si prefieres complementar con automasaje, el rodillo blando de 38 cm de Decathlon pesa 510 g y se guarda en cualquier armario; cómo usarlo lo explicamos en [la guía del foam roller](/blog/rodillo-espuma-foam-roller-como-usar).",
        "productSlug": "kimjaly-esterilla-yoga-suave-5mm",
        "productSlugs": [
          "decathlon-foam-roller-rodillo-masaje-blando"
        ]
      },
      {
        "heading": "Si tienes poco espacio o poco tiempo",
        "body": "En un salón pequeño, el calentamiento más práctico es el que no exige desplazarse: marcha en el sitio, círculos de brazos, bisagras de cadera y sentadillas sin peso caben en un metro cuadrado, y sin saltos no se oye en el piso de abajo. Si solo tienes veinte minutos, un reparto razonable son cinco de calentamiento, diez de parte principal y cinco de vuelta a la calma. Es preferible ese equilibrio a una sesión de quince minutos de trabajo seguidos sin transición. Y si entrenas por la mañana, antes de desayunar o recién levantado, dedica un par de minutos más a la movilidad, porque el cuerpo suele estar más rígido a primera hora."
      },
      {
        "heading": "Cinco errores que se repiten cuando falta tiempo",
        "body": "Estirar a fondo en frío, cuando lo que toca es empezar suave. Calentar con el mismo ejercicio pero con el peso de trabajo, sin series ligeras. Hacer un calentamiento eterno que te cansa antes de empezar: si pasa de diez minutos, recórtalo. Parar de golpe al acabar la última serie. Y saltarte la vuelta a la calma porque ya es tarde: si estás justo de tiempo, recorta la sesión principal cinco minutos antes que eliminar los dos extremos."
      }
    ],
    "comparisonHeading": "Calentamiento y vuelta a la calma según el tipo de entrenamiento",
    "comparison": {
      "headers": [
        "Entrenamiento",
        "Calentamiento",
        "Duración orientativa",
        "Vuelta a la calma"
      ],
      "rows": [
        [
          "Fuerza con mancuernas o bandas",
          "Marcha, movilidad y series ligeras del primer ejercicio",
          "5 a 10 minutos",
          "Caminar lento y estirar los grupos trabajados"
        ],
        [
          "HIIT",
          "Marcha, movilidad y progresiones cortas cercanas a los intervalos",
          "Hacia los 10 minutos",
          "Caminar lento hasta bajar el pulso y estirar"
        ],
        [
          "Cardio en cinta o bicicleta",
          "Los primeros minutos a ritmo cómodo",
          "5 minutos",
          "Reducir la velocidad poco a poco unos minutos"
        ],
        [
          "Yoga o pilates",
          "Movilidad suave y respiración",
          "5 minutos",
          "Postura final tumbado y estiramientos suaves"
        ]
      ]
    },
    "conclusion": "Prueba esta semana el esquema más corto posible: ocho minutos antes y cinco después de tu entrenamiento habitual, con el temporizador del móvil. Si el tiempo total te parece demasiado, recorta primero la parte principal y respeta los extremos. Y si tras calentar sigues notando dolor en una articulación, déjalo para otro día y consúltalo con un profesional sanitario.",
    "sources": [
      {
        "label": "Harvard Health Publishing — Exercise 101: Don't skip the warm-up or cool-down (20/07/2020; consultado el 4/11/2026)",
        "url": "https://www.health.harvard.edu/staying-healthy/exercise-101-dont-skip-the-warm-up-or-cool-down"
      },
      {
        "label": "NHS — Body blast cool down, rutina de vuelta a la calma de 10 minutos (consultado el 4/11/2026)",
        "url": "https://www.nhs.uk/live-well/exercise/strength-and-resistance/body-blast-cool-down/"
      },
      {
        "label": "NHS — Beneficios del ejercicio y cómo notar la intensidad (consultado el 4/11/2026)",
        "url": "https://www.nhs.uk/live-well/exercise/exercise-health-benefits/"
      }
    ],
    "faqs": [
      {
        "q": "¿Cuánto debe durar un calentamiento antes de entrenar en casa?",
        "a": "Harvard Health indica entre cinco y diez minutos, trabajando todos los grandes grupos musculares y empezando de forma suave. Cuanto más intenso sea el entrenamiento que sigue, más cerca del extremo largo del rango conviene quedarse."
      },
      {
        "q": "¿Hay que estirar antes de entrenar?",
        "a": "Las fuentes consultadas sitúan los estiramientos mantenidos en la vuelta a la calma, entre 10 y 30 segundos por postura. Antes del ejercicio es mejor la movilidad articular y los movimientos de rango suave."
      },
      {
        "q": "¿Es obligatoria la vuelta a la calma si he hecho una sesión corta?",
        "a": "No hay una regla que lo exija, pero Harvard y el NHS la recomiendan porque baja de forma gradual la respiración y el pulso y ayuda a evitar mareos y calambres. Con sesiones cortas bastan cinco minutos."
      },
      {
        "q": "¿Qué hago si calentando noto dolor en una articulación?",
        "a": "Detén ese ejercicio y no fuerces. Si el dolor persiste o se repite en varias sesiones, consúltalo con tu médico o fisioterapeuta antes de seguir entrenando esa zona."
      }
    ]
  },
  "rincon-entrenamiento-casa-poco-espacio-medidas-ruido": {
    "intro": "Un rincón de entrenamiento no necesita una habitación libre: necesita un rectángulo de suelo bien medido, un par de objetos que se guarden rápido y un plan para no molestar al vecino de abajo. La clave es decidir primero el espacio y el horario, y solo después qué comprar. Esta guía parte de medidas reales de las fichas del catálogo para que puedas comprobar si tu salón, tu dormitorio o tu pasillo sirven, y reparte el material en tres niveles según el espacio que tengas. Como referencia de lo que necesitas para cumplir lo básico, los CDC citan como ejercicios de fortalecimiento válidos las bandas elásticas, los ejercicios con el propio peso, el yoga y las pesas, y la OMS pide trabajar la fuerza al menos dos días a la semana; ninguna de las dos fuentes exige una máquina.",
    "sections": [
      {
        "heading": "Mide primero: el rectángulo mínimo y la altura libre",
        "body": "Tumba una esterilla en el suelo, o usa cinta de carrocero, y marca el hueco. Las esterillas del catálogo miden entre 183 y 185 centímetros de largo y entre 61 y 66 de ancho, de modo que un rectángulo libre de unos 2,2 por 1,2 metros te da una esterilla entera y margen para los brazos abiertos. Es una propuesta práctica, no una norma: lo que importa es que puedas tumbarte, extender brazos y piernas y girar sin tocar muebles. Después mira hacia arriba. Si vas a hacer press sobre la cabeza con mancuernas, ponte de pie con los brazos estirados y comprueba que queda holgura hasta el techo o la lámpara. Y si el rincón está junto a una puerta, que abra sin chocar con tu material."
      },
      {
        "heading": "El suelo: esterilla, grosor y protección",
        "body": "La esterilla hace tres trabajos: amortigua el apoyo de rodillas y espalda, evita que resbales y reparte el peso sobre el suelo. La Kimjaly de Decathlon mide 185 × 61 cm, tiene 5 mm de grosor y pesa 850 g, con líneas de alineación y correa; la propia ficha avisa de que 5 mm pueden quedarse cortos si tienes las rodillas sensibles. La PROIRON de caucho nitrilo mide 183 × 66 cm y 10 mm, con bordes reforzados y textura antideslizante por las dos caras, aunque la ficha señala que es menos estable para posturas de equilibrio y que la vende y envía un vendedor externo. Si dudas entre materiales, [la comparativa de esterillas TPE y PVC](/blog/esterilla-tpe-vs-pvc-diferencias) y [la guía de la mejor esterilla de yoga](/blog/mejor-esterilla-yoga-casa-2025) explican las diferencias. Para parquet o tarima flotante, coloca la esterilla bajo cualquier peso que apoyes en el suelo y deja siempre el material pesado sobre ella.",
        "productSlug": "kimjaly-esterilla-yoga-suave-5mm",
        "productSlugs": [
          "proiron-esterilla-nbr-10mm-lineas-alineacion"
        ]
      },
      {
        "heading": "Ruido y vecinos: dónde está el problema de verdad",
        "body": "Lo que se oye abajo no es el ejercicio, son los impactos: saltos, pesas que se sueltan en el suelo, una cinta de correr con zancada fuerte. Por eso la primera regla es elegir ejercicios sin salto y bajar el peso con control en lugar de soltarlo. Con bandas, mancuernas bien controladas y movimientos de suelo el ruido es mínimo. Si piensas en cardio, una cinta de andar silenciosa encaja mejor que una de correr: la WalkingPad Z1 declara menos de 45 dB según el fabricante, mientras que las de correr necesitan [revisar sus medidas y su impacto en un piso pequeño](/blog/cinta-correr-plegable-piso-pequeno). Además, antes de fijar horarios, consulta los estatutos de tu comunidad y la ordenanza de tu ayuntamiento sobre ruidos, que varían de un sitio a otro, y valora avisar a los vecinos. Y entrena a una hora razonable: lo que pesa para ellos son las noches y los domingos por la mañana."
      },
      {
        "heading": "Guardar sin montar: plegable, maletín y a la vista",
        "body": "Un rincón se mantiene si recoger no cuesta más de un minuto. El banco Domyos Bench 100 llega montado, se despliega en 15 segundos y plegado mide 13 centímetros de alto, así que cabe bajo un sofá o tras una puerta; la ficha lo da para 200 kg entre usuario y carga y avisa de que es solo plano, sin inclinación ni soporte para barra. El kit de mancuernas de Domyos suma 20 kilos con 12 discos de hierro fundido y viene con maletín, lo que permite guardarlo cerrado en un armario; el contrapunto, según la ficha, es que cambiar los discos lleva más tiempo que en una mancuerna de selector. Para decidir con calma qué banco necesitas, está [la guía del banco de pesas para casa](/blog/banco-de-pesas-casa-como-elegir), y para elegir el tipo de peso, [los tipos de pesas para casa y gimnasio](/blog/tipos-de-pesas-cual-elegir-casa-gimnasio).",
        "productSlug": "domyos-bench-100-banco-musculacion-plegable",
        "productSlugs": [
          "domyos-corength-kit-mancuernas-20kg-maletin"
        ]
      },
      {
        "heading": "Tres rincones según el espacio que tengas",
        "body": "Rincón mínimo, para un pasillo o un dormitorio: una esterilla y bandas elásticas, con las que se puede hacer una rutina completa, como la de [entrenamiento sin equipamiento](/blog/rutina-entrenamiento-casa-sin-equipamiento). Rincón medio, para un salón: esterilla, mancuernas y un banco plegable, que se despliegan cuando entrenas y desaparecen después. Rincón amplio, para una habitación libre: añade una cinta o una bicicleta, pero solo si has medido el espacio plegado y has comprobado que el suelo aguanta el peso. Si estás empezando, el primer nivel basta durante unas semanas, y [el equipamiento mínimo para entrenar fuerza en casa](/blog/entrenamiento-fuerza-casa-equipamiento-minimo) te ayuda a ordenar lo siguiente."
      },
      {
        "heading": "Seguridad: antes de colocar el primer peso",
        "body": "Practica los movimientos sin carga y comprueba que no tocas nada. Deja el suelo despejado a los lados por si tienes que soltar el peso. Revisa la iluminación y evita entrenar en una zona de paso o donde los niños o las mascotas puedan cruzarse. Respeta siempre el límite de peso que dice la ficha de cada aparato. Si tienes una lesión, problemas de espalda o de rodillas, o llevas tiempo sin hacer ejercicio, consulta con tu médico o con un fisioterapeuta antes de empezar y empieza con cargas muy ligeras."
      }
    ],
    "comparisonHeading": "Qué cabe en cada nivel de rincón",
    "comparison": {
      "headers": [
        "Nivel",
        "Material",
        "Espacio libre orientativo",
        "Dato de la ficha"
      ],
      "rows": [
        [
          "Mínimo",
          "Esterilla y bandas elásticas",
          "Unos 2,2 × 1,2 m, recogible en un cajón",
          "Esterilla Kimjaly: 185 × 61 cm, 850 g"
        ],
        [
          "Medio",
          "Esterilla, kit de mancuernas y banco plegable",
          "El mismo rectángulo más un hueco de 13 cm de altura para el banco plegado",
          "Banco Domyos Bench 100: 13 cm plegado, 200 kg entre usuario y carga"
        ],
        [
          "Medio con más almohadilla",
          "Esterilla gruesa de 10 mm",
          "El mismo rectángulo",
          "PROIRON: 183 × 66 cm, 10 mm"
        ],
        [
          "Amplio",
          "Lo anterior más cardio plegable",
          "Suelo firme y medidas plegadas comprobadas",
          "WalkingPad Z1: 23 kg, menos de 45 dB según el fabricante"
        ]
      ]
    },
    "conclusion": "Antes de comprar nada, haz esta tarea de diez minutos: marca con cinta un rectángulo de 2,2 por 1,2 metros en el rincón candidato, tiéndete dentro, haz tres sentadillas y levanta los brazos. Si todo cabe, empieza por la esterilla y las bandas, y solo añade banco y mancuernas cuando lleves unas semanas cumpliendo. Si hay vecinos debajo, deja los saltos para otra ocasión y revisa las normas de tu comunidad.",
    "sources": [
      {
        "label": "OMS — Directrices sobre actividad física y comportamiento sedentario 2020 (Bull et al., British Journal of Sports Medicine; consultado el 4/11/2026)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/"
      },
      {
        "label": "CDC — Qué cuenta como actividad física en adultos (consultado el 4/11/2026)",
        "url": "https://www.cdc.gov/physical-activity-basics/adding-adults/what-counts.html"
      }
    ],
    "faqs": [
      {
        "q": "¿Cuánto espacio mínimo hace falta para entrenar en casa?",
        "a": "Para una rutina de suelo conviene un rectángulo libre algo mayor que una esterilla. Las del catálogo miden entre 183 y 185 cm de largo, así que unos 2,2 por 1,2 metros dan margen para tumbarse y mover brazos y piernas."
      },
      {
        "q": "¿Se puede entrenar fuerza en casa sin hacer ruido?",
        "a": "Sí, si evitas saltos y no sueltas las pesas. Las bandas elásticas, los ejercicios con el propio peso y las mancuernas bien controladas sobre una esterilla generan muy poco ruido de impacto."
      },
      {
        "q": "¿Qué esterilla va mejor para un rincón pequeño?",
        "a": "Una esterilla ligera y fácil de enrollar, de entre 5 y 10 mm según lo sensibles que tengas las rodillas. Las fichas del catálogo recogen grosor, largo y peso para comparar."
      },
      {
        "q": "¿Necesito permiso de la comunidad para entrenar en casa?",
        "a": "Depende de los estatutos de tu comunidad y de la ordenanza municipal sobre ruidos, que pueden fijar horarios o límites. Revisa ambos y, si tienes dudas, consulta con el administrador de fincas."
      }
    ]
  },
  "progresion-cargas-principiantes-peso-repeticiones-descanso": {
    "intro": "Entrenar con peso sin una regla de progresión suele acabar en una de dos situaciones: te quedas meses con las mismas mancuernas porque nunca te atreves a subir, o subes tanto de golpe que la técnica se deshace. La guía de 2009 del American College of Sports Medicine sobre progresión en entrenamiento de fuerza para adultos sanos ofrece una regla concreta, y vale la pena traducirla a lo que de verdad tienes en casa: unas mancuernas con discos, bandas o una kettlebell. Aquí tienes qué repeticiones, cuántas series, cuánto descanso y cuándo subir el peso, con un ejemplo con números. También recogemos qué cambió con la posición del ACSM de 2026. Si tienes alguna enfermedad, una lesión o llevas tiempo sin entrenar, consulta con tu médico antes de empezar.",
    "sections": [
      {
        "heading": "Qué dicen las guías para empezar",
        "body": "La OMS recomienda a los adultos fortalecimiento muscular al menos dos días por semana, con intensidad moderada o mayor y trabajando todos los grandes grupos. Los CDC dan una pauta de entrada de ocho a doce repeticiones por ejercicio, con una serie. La posición del ACSM de 2009 concreta algo más para principiantes: dos o tres días por semana con entrenamientos de cuerpo entero, cargas en torno al 60 y el 70 por ciento de la repetición máxima para entre ocho y doce repeticiones, y una a tres series por ejercicio, dando prioridad a los ejercicios que mueven varias articulaciones, como sentadillas, press y remos. Dicho en llano: pesos con los que puedas completar ocho a doce repeticiones con buena técnica, sin llegar al límite."
      },
      {
        "heading": "Frecuencia y descanso entre sesiones",
        "body": "El ACSM (2009) señala que dos o tres días por semana, alternos, son una frecuencia eficaz de partida en personas sin experiencia previa. En la práctica: lunes, miércoles y viernes con entrenamiento de cuerpo entero, o dos sesiones si la semana viene apretada. Si quieres una semana tipo, está en [la rutina de mancuernas en casa](/blog/rutina-mancuernas-casa-semana). Y presta atención a las señales de fatiga acumulada: [el artículo sobre sobreentrenamiento](/blog/sobreentrenamiento-sintomas-como-recuperarte) explica cuándo conviene bajar el ritmo."
      },
      {
        "heading": "Descanso entre series: más largo de lo que parece",
        "body": "El ACSM (2009) recomienda descansos de al menos dos o tres minutos entre series en los ejercicios principales con cargas más pesadas, como la sentadilla o el press de banca, y apunta que en ejercicios de asistencia, los que complementan a los principales, puede bastar entre uno y dos minutos. Muchos principiantes descansan treinta segundos para ahorrar tiempo y ven que en la tercera serie hacen cinco repeticiones en lugar de diez. Si el tiempo es limitado, es mejor hacer menos ejercicios con descansos adecuados que muchos con prisa. Un truco útil: aprovecha el descanso del ejercicio grande para hacer una movilidad o un estiramiento suave, sin que sea otro esfuerzo."
      },
      {
        "heading": "La regla para subir peso: dos sesiones seguidas con repeticiones de sobra",
        "body": "Aquí está el criterio más útil del documento: cuando puedas hacer la carga actual una o dos repeticiones por encima del número que te habías marcado en dos sesiones consecutivas, súbela entre un 2 y un 10 por ciento, con porcentajes más bajos en los ejercicios de músculos pequeños y más altos en los de músculos grandes. Un ejemplo: tu objetivo en la sentadilla goblet es diez repeticiones con 12 kg. Si en una sesión haces once o doce y en la siguiente también, toca subir. Un 10 por ciento de 12 kg son 1,2 kg: el salto real depende de lo que permita tu material. Si no llegas a las diez repeticiones, no subas; repite hasta que lo consigas."
      },
      {
        "heading": "El problema del material: saltos de peso demasiado grandes",
        "body": "La regla del 2 al 10 por ciento choca con la realidad de las pesas. El kit de mancuernas Domyos de 20 kg se ajusta de 2 en 2 kg según la ficha, con 12 discos de hierro fundido y maletín. En un ejercicio de brazos con 6 kg por mancuerna, dos kilos más es un 33 por ciento: demasiado. Ahí progresas primero en repeticiones, de ocho a doce, y solo después en peso, o añades una serie. Para piernas, donde las cargas son mayores, 2 kg sobre 14 es un 14 por ciento, más razonable. Si buscas una sola mancuerna que crezca con tu fuerza, el kit individual de Domyos va de 2 a 10 kg y admite discos de 28 mm hasta 30 kg por barra, aunque la ficha recuerda que para un par hay que comprar dos. Para ejercicios con bandas, el lote de tres de Domyos ofrece resistencias de 10, 20 y 30 kg según la ficha: los escalones son grandes, así que acércate a ellos con tempo lento, pausas o más repeticiones. Para valorar qué peso conviene en cada ejercicio, mira también [mancuernas ajustables o fijas](/blog/mancuernas-ajustables-vs-fijas).",
        "productSlug": "domyos-corength-kit-mancuernas-20kg-maletin",
        "productSlugs": [
          "domyos-corength-kit-mancuerna-10kg",
          "domyos-lote-3-bandas-elasticas-musculacion-10-20-30kg"
        ]
      },
      {
        "heading": "Qué cambió con la posición del ACSM de 2026",
        "body": "Las pautas de arriba salen de la posición del ACSM de 2009. En 2026 el ACSM publicó otra que la actualiza, basada en una revisión de revisiones: 137 revisiones sistemáticas con más de 30.000 participantes. Conviene leerla con matices, porque no sustituye cifra por cifra a la anterior. Recomienda entrenar con esfuerzo alto al menos dos veces por semana, con todos los grandes grupos musculares, y no da un bloque de recomendaciones aparte para principiantes. Para ganar músculo encuentra más efecto con volúmenes de al menos 10 series por grupo muscular a la semana. Sobre el fallo muscular, indica que llegar al límite en cada serie no mejora las ganancias de fuerza ni de hipertrofia, así que no necesitas acabar cada serie sin poder hacer una repetición más. Entre los métodos que mejoran la fuerza recoge el entrenamiento en casa y con bandas elásticas, aunque con menos revisiones detrás que el entrenamiento estándar. Y sobre la progresión, no propone ningún porcentaje de subida: señala que no hace falta para obtener beneficios, pero sí probablemente para seguir avanzando a largo plazo, y añade que, en personas sin experiencia, las cargas empiezan siendo necesariamente bajas y progresar es un requisito para lograr un beneficio relevante. Por eso la regla del 2 al 10 por ciento de este artículo es una referencia práctica de 2009, no una norma de la posición actual: úsala como punto de partida y ajusta el salto según cómo responda tu cuerpo y qué permita tu material."
      },
      {
        "heading": "Un registro de cuatro columnas y un plan de ocho semanas",
        "body": "Apunta en el móvil, para cada ejercicio, el peso, las series, las repeticiones y una nota de esfuerzo; para esa nota te sirve [la escala de 0 a 10 que explicamos en la guía de intensidad](/blog/medir-intensidad-ejercicio-casa-sin-pulsometro). Un esquema razonable para el primer mes y medio: semanas uno y dos, una serie por ejercicio con peso cómodo; semanas tres y cuatro, dos series; semanas cinco a ocho, hasta tres series y revisión del peso con la regla anterior. Cuando un ejercicio como las dominadas es el objetivo, [el plan de progresión de la primera dominada](/blog/primera-dominada-banda-asistencia-progresion) aplica la misma lógica con bandas. Si llegas a un estancamiento de varias semanas, revisa antes el sueño, el descanso y la técnica que el material."
      }
    ],
    "comparisonHeading": "Resumen de la pauta para principiantes",
    "comparison": {
      "headers": [
        "Variable",
        "Pauta del ACSM (2009) o de las guías",
        "Cómo aplicarlo en casa"
      ],
      "rows": [
        [
          "Frecuencia",
          "2 o 3 días por semana, cuerpo entero (ACSM); al menos 2 (OMS)",
          "Lunes, miércoles y viernes, o dos sesiones si la semana es corta"
        ],
        [
          "Repeticiones",
          "8 a 12 con cargas de alrededor del 60 al 70 % de la repetición máxima",
          "Un peso que te deje 8 a 12 repeticiones con buena técnica"
        ],
        [
          "Series",
          "1 a 3 por ejercicio",
          "Empieza con 1 y sube a 2 o 3 en las semanas siguientes"
        ],
        [
          "Descanso",
          "2 a 3 minutos en ejercicios principales; 1 a 2 en los de asistencia",
          "Cronometra el descanso en la sentadilla y el press"
        ],
        [
          "Subir peso",
          "2 a 10 % tras 1 o 2 repeticiones de sobra en dos sesiones seguidas",
          "Si el salto de tu material es mayor, sube antes las repeticiones"
        ]
      ]
    },
    "conclusion": "Elige tres ejercicios de cuerpo entero, fija un número objetivo de repeticiones entre ocho y doce y apunta tus resultados las próximas dos semanas. Cuando en dos sesiones seguidas te sobren una o dos repeticiones, sube el peso lo que permita tu material; si el salto es demasiado grande, sube antes las repeticiones. Revisa el progreso a las ocho semanas y, si tienes dudas sobre tu estado de salud, consúltalas antes con tu médico.",
    "sources": [
      {
        "label": "ACSM — Progression models in resistance training for healthy adults, Medicine & Science in Sports & Exercise 2009;41(3):687-708 (consultado el 4/11/2026)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19204579/"
      },
      {
        "label": "ACSM — Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults: An Overview of Reviews, Medicine & Science in Sports & Exercise 2026;58(4):851-872 (consultado el 11/11/2026)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/"
      },
      {
        "label": "OMS — Directrices sobre actividad física y comportamiento sedentario 2020 (Bull et al., British Journal of Sports Medicine; consultado el 4/11/2026)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/"
      },
      {
        "label": "CDC — Qué cuenta como actividad física en adultos (consultado el 4/11/2026)",
        "url": "https://www.cdc.gov/physical-activity-basics/adding-adults/what-counts.html"
      }
    ],
    "faqs": [
      {
        "q": "¿Cuántas repeticiones debe hacer un principiante?",
        "a": "El ACSM (2009) recomienda entre ocho y doce repeticiones con cargas de alrededor del 60 al 70 por ciento de la repetición máxima, y los CDC dan la misma horquilla de ocho a doce para empezar. Lo importante es terminar la serie con buena técnica."
      },
      {
        "q": "¿Cuánto descanso necesito entre series?",
        "a": "En los ejercicios principales con más carga, el ACSM (2009) recomienda al menos dos o tres minutos; en los complementarios, uno o dos pueden bastar. Descansar poco suele reducir las repeticiones de las series siguientes."
      },
      {
        "q": "¿Cuándo toca subir el peso?",
        "a": "Cuando puedas hacer el peso actual una o dos repeticiones por encima de tu objetivo en dos sesiones consecutivas. Entonces el ACSM (2009) sugiere subir entre un 2 y un 10 por ciento, una referencia que su posición de 2026 ya no fija como porcentaje, según el tamaño del músculo."
      },
      {
        "q": "¿Cuántos días a la semana debo entrenar fuerza al empezar?",
        "a": "La OMS pide al menos dos días por semana, y el ACSM coincide en ese mínimo: en 2009 hablaba de dos o tres días no consecutivos en principiantes y en 2026 pide entrenar al menos dos veces por semana con esfuerzo alto. Más días no son necesariamente mejores si no te recuperas."
      }
    ]
  },
  "rack-o-multipower-casa-como-elegir": {
    "intro": "Un rack, una jaula de potencia y un multipower sirven para lo mismo, entrenar con barra y mucho peso en casa, pero no se usan igual. En el rack y en la jaula la barra va libre y tú controlas el movimiento; en el multipower, o máquina Smith, la barra sube y baja guiada por dos raíles y se bloquea con un giro de muñeca. Esta guía explica qué cambia entre ellos, cuánto espacio y cuánto techo necesitas, qué mirar para entrenar solo con seguridad y compara los seis modelos del catálogo. Si todavía no tienes banco, empieza por [la guía de bancos de pesas para casa](/blog/banco-de-pesas-casa-como-elegir).",
    "quickPicks": [
      {
        "productSlug": "yaheetech-soporte-sentadillas-250kg",
        "text": "Para empezar con barra en poco espacio: dos soportes independientes de 102,5 a 167,5 cm y hasta 250 kg, vendidos por Amazon."
      },
      {
        "productSlug": "ultrasport-power-rack-jalon-polea",
        "text": "La jaula más completa: topes de seguridad para entrenar solo, dominadas, fondos y polea de jalón y remo."
      },
      {
        "productSlug": "powerline-psm144x-maquina-smith-multipower",
        "text": "Si prefieres barra guiada: multipower de Body-Solid con 14 bloqueos y topes de recorrido, que cabe con 203 cm de techo."
      }
    ],
    "sections": [
      {
        "heading": "Soportes, jaula o multipower: la diferencia",
        "body": "Los soportes de sentadillas son dos postes, sueltos o unidos por la base, donde apoyas la barra. Son baratos y ocupan poco, pero no tienen barras de seguridad. La jaula de potencia, o power rack, encierra la zona de trabajo entre cuatro postes y suele añadir topes de seguridad, barra de dominadas y, a veces, poleas: es lo más parecido a entrenar en un gimnasio. El multipower guía la barra en vertical, así que no tienes que estabilizarla y puedes bloquearla en cualquier punto del recorrido. A cambio, el movimiento siempre es recto, y en sentadilla y press de banca el cuerpo deja de trabajar el equilibrio que exige una barra libre."
      },
      {
        "heading": "Cuánto espacio y cuánto techo necesitas",
        "body": "Mide el techo antes que nada. La jaula SPORTNOW mide 215 cm de alto, la Ultrasport 213,5 cm, la Marcy 218 cm y el multipower Powerline 203 cm. Para hacer dominadas en una jaula necesitas además espacio para la cabeza por encima de la barra. A lo ancho, cuenta la barra: una olímpica mide unos 2,20 m, así que deja margen a los lados para cargar los discos. Y a lo largo, deja sitio para el banco si vas a hacer press. Los soportes independientes son la excepción: cada Yaheetech ocupa 54,5 × 50,5 cm y se guardan en un rincón."
      },
      {
        "heading": "Seguridad para entrenar solo",
        "body": "Si entrenas sin nadie que te ayude, el punto clave es poder soltar la barra sin que caiga sobre ti. En una jaula, eso lo hacen los topes de seguridad: colócalos justo por debajo del punto más bajo del ejercicio. La Ultrasport lleva dos topes regulables. En un multipower, la barra se bloquea con un giro en cualquiera de sus posiciones y los pines de tope limitan hasta dónde puede bajar; el Powerline tiene 14 bloqueos y la Marcy, 9. Con soportes independientes no hay topes: úsalos con cargas que puedas controlar o con alguien al lado."
      },
      {
        "heading": "Carga máxima y discos",
        "body": "La carga que da el fabricante es la de la estructura, no la que vas a levantar, pero conviene ir sobrados. Los soportes Yaheetech y K-Sport admiten 250 kg; la jaula SPORTNOW, 460 kg de carga estructural; la Ultrasport, 200 kg en los soportes; y la Marcy, 135 kg en el rack y 90 kg en las poleas. Comprueba también el diámetro de los discos: los estándar tienen agujero de 25 o 30 mm y los olímpicos, de 50 mm. La jaula SPORTNOW tiene perchas para los dos y el Powerline admite olímpicos con adaptadores que se venden aparte. Si todavía no tienes barra y discos, en [la guía de tipos de pesas](/blog/tipos-de-pesas-cual-elegir-casa-gimnasio) explicamos cuáles elegir."
      },
      {
        "heading": "El suelo",
        "body": "Una jaula cargada y una barra que cae al suelo concentran mucho peso en poco espacio. Pon losetas de caucho bajo la zona de trabajo: protegen el suelo, reducen el ruido y evitan que la estructura resbale. En un piso alto, piensa en los vecinos de abajo y evita soltar la barra desde arriba."
      },
      {
        "heading": "Cuánto entrenar la fuerza",
        "body": "La Organización Mundial de la Salud recomienda a los adultos actividades de fortalecimiento muscular que trabajen los grandes grupos musculares dos o más días a la semana, además de la actividad aeróbica. Con un rack y un banco puedes cubrirlo con tres o cuatro ejercicios básicos, como sentadilla, press de banca, remo y peso muerto. Si empiezas desde cero, en [la guía de entrenamiento de fuerza con equipamiento mínimo](/blog/entrenamiento-fuerza-casa-equipamiento-minimo) tienes una rutina para arrancar."
      },
      {
        "heading": "Yaheetech: soportes para empezar",
        "body": "Dos soportes independientes que se regulan en 14 alturas, de 102,5 a 167,5 cm, así que valen para sentadilla y para press de banca. El fabricante indica hasta 250 kg y los vende y envía Amazon. No tienen barras de seguridad.",
        "productSlug": "yaheetech-soporte-sentadillas-250kg"
      },
      {
        "heading": "K-Sport: el más compacto",
        "body": "Soporte de acero con 7 alturas, de 94 a 153 cm, 250 kg de carga y una base de 44 × 51 cm. Lleva tacos de goma y apoyos que amortiguan el ruido. Como los Yaheetech, no tiene topes de seguridad.",
        "productSlug": "k-sport-soporte-sentadillas-ajustable-250kg"
      },
      {
        "heading": "SPORTNOW: jaula con dominadas y fondos",
        "body": "Jaula de tubo de 50 × 50 mm con 460 kg de carga estructural, 11 alturas de 24 a 184 cm, barra de dominadas con varios agarres, estación de fondos y cuatro perchas para discos de 25 y 50 mm. Mide 160 × 112 × 215 cm. Es un modelo reciente y todavía tiene pocas opiniones.",
        "productSlug": "sportnow-jaula-potencia-460kg"
      },
      {
        "heading": "Ultrasport Power Rack: la más completa",
        "body": "Dos topes de seguridad regulables, barra de dominadas, fondos y polea alta y baja para jalón al pecho y remo. Mide 145,5 × 141 × 213,5 cm por fuera y admite barra estándar u olímpica, con hasta 200 kg en los soportes. Barra y discos se compran aparte.",
        "productSlug": "ultrasport-power-rack-jalon-polea"
      },
      {
        "heading": "Powerline PSM144X: multipower de marca especializada",
        "body": "Máquina Smith de Body-Solid con guías cromadas, 14 posiciones de bloqueo con giro de 15° y pines de tope. Mide 113 × 192,5 × 203 cm y pesa 72 kg. Es solo multipower: no tiene poleas ni barra de dominadas.",
        "productSlug": "powerline-psm144x-maquina-smith-multipower"
      },
      {
        "heading": "Marcy MD-9010G: el gimnasio entero",
        "body": "Barra Smith con 9 bloqueos, poleas alta y baja independientes, banco y desarrollador de piernas. Es la opción si quieres una sola máquina para todo, pero ocupa 2,54 × 2,02 m, mide 2,18 m de alto y pesa 160 kg. El fabricante indica 135 kg en el rack.",
        "productSlug": "marcy-md-9010g-maquina-smith-poleas"
      },
      {
        "heading": "Errores frecuentes",
        "body": "El primero es comprar la jaula sin medir el techo: hay que sumar la altura de la estructura y el espacio para la cabeza en dominadas. El segundo, entrenar solo sin topes de seguridad o con los topes demasiado bajos. El tercero, olvidar el diámetro de los discos que ya tienes. Y el cuarto, montar la estructura sobre un suelo blando sin losetas, que deja marcas y transmite el ruido."
      }
    ],
    "comparisonHeading": "Comparativa de racks y multipower del catálogo",
    "comparison": {
      "headers": [
        "Modelo",
        "Tipo",
        "Medidas (alto)",
        "Carga según el fabricante",
        "Seguridad"
      ],
      "rows": [
        [
          "Yaheetech",
          "Soportes independientes",
          "102,5-167,5 cm",
          "250 kg",
          "Sin topes"
        ],
        [
          "K-Sport",
          "Soporte de sentadillas",
          "94-153 cm",
          "250 kg",
          "Sin topes"
        ],
        [
          "SPORTNOW",
          "Jaula con dominadas y fondos",
          "215 cm",
          "460 kg estructural",
          "Consultar en la ficha"
        ],
        [
          "Ultrasport",
          "Power rack con polea",
          "213,5 cm",
          "200 kg en soportes",
          "2 topes regulables"
        ],
        [
          "Powerline PSM144X",
          "Multipower",
          "203 cm",
          "No indicada en la ficha",
          "14 bloqueos y pines de tope"
        ],
        [
          "Marcy MD-9010G",
          "Multipower con poleas y banco",
          "218 cm",
          "135 kg en el rack",
          "9 bloqueos"
        ]
      ]
    },
    "conclusion": "Si empiezas y tienes poco espacio, unos soportes como los Yaheetech bastan para sentadilla y press de banca con cargas controladas. Si vas a entrenar solo con mucho peso, elige una jaula con topes de seguridad como la Ultrasport. Y si prefieres la barra guiada, el Powerline es el multipower más compacto del catálogo; la Marcy, el que trae más. Antes de comprar, mide el techo y el hueco con la barra puesta.",
    "sources": [
      {
        "label": "Organización Mundial de la Salud — Actividad física (nota descriptiva)",
        "url": "https://www.who.int/es/news-room/fact-sheets/detail/physical-activity"
      }
    ],
    "faqs": [
      {
        "q": "¿Qué es mejor para casa, un rack o un multipower?",
        "a": "Depende de cómo entrenes. El rack o la jaula dejan la barra libre y trabajan también el equilibrio; el multipower guía la barra y se bloquea en cualquier punto, lo que da más tranquilidad entrenando solo. Para entrenar solo con barra libre, elige una jaula con topes de seguridad."
      },
      {
        "q": "¿Cuánto techo necesito para una jaula de potencia?",
        "a": "La altura de la jaula más el espacio para la cabeza si haces dominadas. Las del catálogo miden entre 203 y 218 cm."
      },
      {
        "q": "¿Puedo entrenar solo en un rack?",
        "a": "Sí, si tiene topes de seguridad y los colocas justo por debajo del punto más bajo del ejercicio. Con soportes independientes sin topes, usa cargas que puedas controlar."
      },
      {
        "q": "¿Qué discos sirven en un rack o multipower?",
        "a": "Depende del modelo. Los discos estándar tienen agujero de 25 o 30 mm y los olímpicos, de 50 mm. Comprueba en la ficha qué diámetro admite y si necesita adaptadores."
      }
    ]
  },
  "bicicleta-estatica-plegable-como-elegir": {
    "intro": "Una bicicleta estática plegable es la que se cierra en forma de X o de V para guardarla detrás de una puerta o en un armario cuando no se usa. A cambio de ocupar poco, suele ser más ligera y menos robusta que una bicicleta fija, con un volante de inercia más pequeño y un límite de peso y de estatura más bajo. Esta guía explica cuándo compensa, qué datos de la ficha hay que comprobar antes de comprarla y compara las plegables del catálogo con los datos que da cada fabricante. Si todavía dudas entre tipos de bicicleta, empieza por [nuestra guía de tipos de bicicleta estática](/blog/bicicleta-estatica-o-eliptica).",
    "quickPicks": [
      {
        "productSlug": "vannect-bicicleta-estatica-plegable-16-niveles",
        "text": "La más completa de las plegables: 16 niveles de resistencia magnética, pantalla con pulso, soporte para tableta y 5 años de garantía de piezas."
      },
      {
        "productSlug": "merach-bicicleta-plegable-resistencia-magnetica",
        "text": "Resistencia magnética silenciosa y 136 kg de peso máximo de usuario."
      },
      {
        "productSlug": "domyos-x-bike-100-v2-bicicleta-plegable",
        "text": "La de Decathlon: 10 niveles, Bluetooth compatible con Kinomap y 57 cm de largo plegada."
      }
    ],
    "sections": [
      {
        "heading": "Plegable o fija: qué ganas y qué pierdes",
        "body": "Ganas espacio: plegada, una bicicleta de este tipo se queda en una huella pequeña y se mueve con las ruedas delanteras. Pierdes estabilidad y suavidad: el volante de inercia suele ser ligero (en la Cecotec X-Bike, de 1,5 a 3 kg según la variante), así que el pedaleo es menos continuo que en una bicicleta de spinning, y el peso máximo y el rango de estaturas son más ajustados. Para pedalear a ritmo suave o moderado mientras ves una serie, sobra. Para series intensas de pie, mejor una bicicleta fija o de spinning, que comparamos en [la guía de la mejor bicicleta estática para casa](/blog/mejor-bicicleta-estatica-casa-2025)."
      },
      {
        "heading": "Qué comprobar en la ficha antes de comprar",
        "body": "Estos son los datos que separan una plegable que se usa de una que acaba en el trastero. Primero, la estatura del usuario: las plegables tienen menos recorrido de sillín y la Domyos X-Bike 100 V2, por ejemplo, está pensada para estaturas de 1,45 a 1,78 m; si mides más, busca el dato en la ficha o elige una fija. Segundo, el peso máximo, que va de 110 kg en la Domyos a 136 kg en la MERACH; es el límite del fabricante, no una recomendación, así que conviene quedar por debajo. Tercero, el tipo de resistencia: magnética mejor que por fricción, porque no roza, apenas hace ruido y no se desgasta; todas las de esta comparativa son magnéticas. Cuarto, los niveles, de 8 a 16 en el catálogo: más niveles no significa más dureza, sino saltos más pequeños entre uno y otro. Quinto, el uso previsto: algunos fabricantes indican cuántas horas a la semana está pensada, y la Domyos X-Bike 100 V2 lo está para unas 3 horas. Y por último, las medidas plegada y desplegada: mide el hueco donde la vas a guardar y el espacio para usarla, con margen para subir y bajar."
      },
      {
        "heading": "Cuánto conviene pedalear",
        "body": "La Organización Mundial de la Salud recomienda a los adultos al menos 150 minutos semanales de actividad física moderada. Una plegable lo pone fácil precisamente porque está a mano: tres o cuatro sesiones de 30 a 45 minutos a ritmo cómodo ya cubren esa cifra. Si tu objetivo es perder peso, en [la guía de bicicleta estática para adelgazar](/blog/bicicleta-estatica-adelgazar-resultados) explicamos qué resultados son realistas."
      },
      {
        "heading": "VANNECT 16 niveles: la más completa",
        "body": "Tipo X-Bike con 16 niveles de resistencia magnética, pantalla LCD con pulso en el manillar y soporte para tableta. Llega montada en un 70 % y el fabricante da 5 años de garantía de piezas. Como todas las plegables, es menos robusta que una de spinning, y el pulso del manillar es menos preciso que una banda de pecho.",
        "productSlug": "vannect-bicicleta-estatica-plegable-16-niveles"
      },
      {
        "heading": "MERACH plegable: silenciosa y para usuarios de hasta 136 kg",
        "body": "Resistencia magnética silenciosa, sillín acolchado y un peso máximo de usuario de 136 kg, el más alto de las plegables del catálogo.",
        "productSlug": "merach-bicicleta-plegable-resistencia-magnetica"
      },
      {
        "heading": "Cecotec X-Bike: la de marca española",
        "body": "Ocho niveles de resistencia magnética y un volante de inercia de 1,5 a 3 kg según la variante. Comprueba la versión exacta antes de comprar, porque cambian el volante y las prestaciones.",
        "productSlug": "cecotec-bicicleta-xbike-plegable"
      },
      {
        "heading": "Sportstech X150: ergómetro plegable",
        "body": "Ocho niveles de resistencia magnética y asiento ajustable, en formato ergómetro. No tiene app, así que es para quien quiere pedalear sin pantallas ni suscripciones.",
        "productSlug": "sportstech-x150-ergometro-plegable"
      },
      {
        "heading": "Domyos X-Bike 100 V2: la de Decathlon",
        "body": "Diez niveles de resistencia magnética, Bluetooth compatible con Kinomap y soporte para tableta. Desplegada mide 103 × 59 × 113 cm y plegada, 57 cm de largo. Está pensada para estaturas de 1,45 a 1,78 m, hasta 110 kg y unas 3 horas de uso a la semana.",
        "productSlug": "domyos-x-bike-100-v2-bicicleta-plegable"
      },
      {
        "heading": "Errores frecuentes",
        "body": "El primero es comprarla sin mirar la estatura máxima: si las rodillas suben demasiado, la acabarás dejando. El segundo, ponerla sobre parqué sin alfombrilla, que protege el suelo y reduce vibraciones. El tercero, pedalear siempre en el nivel más bajo: si no notas esfuerzo, sube un nivel. Y el cuarto, plegarla y no volver a desplegarla: déjala a la vista los primeros meses, hasta que pedalear sea costumbre."
      }
    ],
    "comparisonHeading": "Comparativa de bicicletas estáticas plegables del catálogo",
    "comparison": {
      "headers": [
        "Modelo",
        "Resistencia",
        "Dato destacado",
        "Dónde se vende"
      ],
      "rows": [
        [
          "VANNECT 16 niveles",
          "Magnética, 16 niveles",
          "Pantalla con pulso, soporte para tableta, 5 años de garantía de piezas",
          "Amazon"
        ],
        [
          "MERACH plegable",
          "Magnética",
          "Hasta 136 kg",
          "Amazon"
        ],
        [
          "Cecotec X-Bike",
          "Magnética, 8 niveles",
          "Volante de 1,5 a 3 kg según variante",
          "Amazon"
        ],
        [
          "Sportstech X150",
          "Magnética, 8 niveles",
          "Ergómetro sin app",
          "Amazon"
        ],
        [
          "Domyos X-Bike 100 V2",
          "Magnética, 10 niveles",
          "Bluetooth y Kinomap; 1,45-1,78 m; hasta 110 kg; 57 cm plegada",
          "Decathlon"
        ]
      ]
    },
    "conclusion": "Si el problema es el espacio y vas a pedalear a ritmo moderado, una plegable con resistencia magnética cumple. Antes de comprar, comprueba que tu estatura y tu peso están dentro de lo que indica el fabricante y mide dónde la vas a guardar. La VANNECT es la más completa del catálogo; la MERACH, la que admite más peso; y la Domyos, la opción si prefieres comprar en Decathlon.",
    "sources": [
      {
        "label": "Organización Mundial de la Salud — Actividad física (nota descriptiva)",
        "url": "https://www.who.int/es/news-room/fact-sheets/detail/physical-activity"
      }
    ],
    "faqs": [
      {
        "q": "¿Merece la pena una bicicleta estática plegable?",
        "a": "Sí, si el espacio es el problema y vas a pedalear a ritmo suave o moderado. Para entrenamientos intensos o usuarios muy altos o pesados, mejor una bicicleta fija."
      },
      {
        "q": "¿Cuánto peso aguanta una bicicleta plegable?",
        "a": "Depende del modelo. En el catálogo va de 110 kg (Domyos X-Bike 100 V2) a 136 kg (MERACH plegable). Consulta siempre el dato del fabricante."
      },
      {
        "q": "¿Hacen ruido las bicicletas estáticas plegables?",
        "a": "Las de resistencia magnética son de las más silenciosas, porque la resistencia no se produce por rozamiento."
      },
      {
        "q": "¿Qué estatura máxima admite una bicicleta plegable?",
        "a": "Cada fabricante da su rango. La Domyos X-Bike 100 V2, por ejemplo, está pensada para estaturas de 1,45 a 1,78 m."
      }
    ]
  },
  "black-friday-fitness-en-casa": {
    intro: "El Black Friday cae este año el viernes 27 de noviembre de 2026 y el Cyber Monday, el lunes 30. Para quien entrena en casa es un buen momento para hacer la compra grande que lleva meses posponiendo (una cinta, una bicicleta, unas mancuernas ajustables) o para reponer los suplementos que ya toma. También es el momento en que más fácil resulta comprar algo que acaba sin usarse. En esta guía no vas a encontrar porcentajes ni precios: cambian cada día y lo que cuenta es el que veas en Amazon al comprar. Lo que sí encontrarás es qué material merece la pena, qué datos revisar en cada ficha y qué compras conviene evitar.",
    quickPicks: [
      { productSlug: "toputure-cinta-correr-plegable-12-inclinacion-16kmh", text: "Para correr de verdad en casa: hasta 16 km/h, inclinación regulable, 130 kg de carga y llega montada." },
      { productSlug: "toputure-bicicleta-estatica-volante-15kg-app", text: "Bicicleta con volante de 15 kg, transmisión por correa y compatible con Zwift, Kinomap y FitShow." },
      { productSlug: "jupplies-mancuernas-15-niveles-24kg", text: "Mancuernas ajustables de 2 a 24 kg por unidad en 15 niveles, con selector rápido y bloqueo de seguridad." },
    ],
    sections: [
      {
        heading: "Cómo aprovechar el Black Friday sin comprar de más",
        body: "Haz la lista antes de que empiecen las ofertas, no durante. Decide qué necesitas según cómo entrenas y cuánto espacio tienes, y busca en la ficha los datos que importan: carga máxima, velocidad, rango de peso, medidas plegado. Un descuento alto no convierte en buena compra un producto que no encaja contigo, y un porcentaje llamativo no siempre significa un buen precio: si puedes, sigue el producto unas semanas antes para saber en qué rango se mueve. Revisa también quién lo vende y lo envía y las condiciones de devolución, sobre todo en material voluminoso. Si dudas entre categorías, empieza por [nuestro catálogo de material para entrenar en casa](/tienda), ordenado por tipo.",
      },
      {
        heading: "Cintas de correr y de andar: primero decide si vas a correr",
        body: "Es la compra en la que más se acierta o se falla, porque una cinta de andar y una de correr no son intercambiables. Si quieres caminar mientras trabajas o sumar pasos en casa, una cinta de andar como la WalkingPad Z1 (de 1 a 6 km/h, plegado de 180°, menos de 45 dB y llega montada) o la MERACH T21 (de 2 a 6 km/h, 13 kg de peso y hasta 120 kg de usuario) cubren ese uso y ocupan poco. Si vas a correr de verdad, necesitas más velocidad y más banda: la TOPUTURE plegable llega a 16 km/h, tiene inclinación de hasta el 12 %, motor de 2,5 CV, banda de 104 × 42 cm y soporta 130 kg. Antes de comprar, compara la carga máxima con tu peso dejando margen y mide el sitio donde la vas a usar y donde la vas a guardar. Tienes más detalle en [la guía de la mejor cinta de correr para casa](/blog/mejor-cinta-correr-casa-2025) y en [la de cintas de andar bajo el escritorio](/blog/cinta-andar-casa-bajo-escritorio).",
        productSlug: "walkingpad-z1-cinta-andar-plegable",
        productSlugs: ["walkingpad-r1-pro-cinta-plegable"],
      },
      {
        heading: "Bicicletas estáticas: plegable o con volante pesado",
        body: "Aquí la decisión es entre espacio y sensación de pedaleo. Una bicicleta plegable tipo X-Bike como la VANNECT (16 niveles de resistencia magnética, pantalla LCD con pulso y soporte para tablet) se guarda en un rincón y es suficiente para cardio suave o moderado. Si vas a hacer sesiones largas o clases tipo spinning, una bicicleta con volante pesado da un pedaleo más continuo: la Toputure con volante de 15 kg, transmisión por correa y compatibilidad con Zwift, Kinomap y FitShow, o la MERACH con volante de hierro fundido, app propia gratuita y ajuste para alturas de 1,50 a 1,95 m. Comprueba siempre el rango de altura de usuario y si llega montada o hay que montarla. Más criterios en [la guía de la mejor bicicleta estática para casa](/blog/mejor-bicicleta-estatica-casa-2025) y en [ergómetro frente a bicicleta estática](/blog/ergometro-vs-bicicleta-estatica).",
        productSlug: "vannect-bicicleta-estatica-plegable-16-niveles",
        productSlugs: ["merach-bicicleta-estatica-volante-hierro-app"],
      },
      {
        heading: "Mancuernas ajustables y banco: la compra de fuerza con más recorrido",
        body: "Unas mancuernas ajustables sustituyen a varios pares fijos y son de lo que más uso da en casa, por eso suelen ser una compra sensata en estas fechas. Fíjate en el rango por unidad y en cómo se cambia el peso: las JUPPLIES van de 2 a 24 kg por unidad en 15 niveles con selector rápido y bloqueo de seguridad; las PowerBlock Sport 24, de 2,3 a 11 kg por unidad en 9 ajustes y estructura de acero; y el kit Yaheetech, con 16 discos y 2 barras cortas, llega a 30 kg en total con el formato clásico de rosca. Si ya tienes mancuernas, el siguiente paso lógico es un banco: el PASYOU es plegable, tiene 10 posiciones de respaldo y pesa 11 kg. Para elegir bien, consulta [mancuernas ajustables o fijas](/blog/mancuernas-ajustables-vs-fijas), [los tipos de pesas](/blog/tipos-de-pesas-cual-elegir-casa-gimnasio) y [el equipamiento mínimo para fuerza en casa](/blog/entrenamiento-fuerza-casa-equipamiento-minimo).",
        productSlug: "powerblock-sport-24-mancuernas-ajustables",
        productSlugs: ["pasyou-banco-pesas-plegable-10-posiciones"],
      },
      {
        heading: "Decathlon también entra en la lista",
        body: "Si comparas, mira también Decathlon, que vende material de su marca para todas estas categorías. Para correr en casa, la cinta Domyos Run500 llega a 16 km/h con inclinación motorizada del 10 % y viene montada. Para pedalear sin enchufe, la bicicleta EB520 B es autoalimentada, con 15 niveles de resistencia motorizada. Y para fuerza, el banco Bench 500 se pliega a 19 cm de alto con 4 posiciones de respaldo, y el kit Corength de 20 kg trae dos mancuernas de discos con maletín. Aplica los mismos criterios que en Amazon: mira el precio que veas el día que compres y comprueba que hay stock. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-run500-cinta-correr-plegable-compacta",
        productSlugs: ["domyos-eb520-bicicleta-estatica-autoalimentada","domyos-bench-500-banco-musculacion-plegable-inclinable","domyos-corength-kit-mancuernas-20kg-maletin"],
      },
      {
        heading: "Suplementos: reponer lo que ya tomas, no probar a lo grande",
        body: "Si ya tomas creatina o proteína y te sienta bien, el Black Friday es buen momento para reponer en formato grande. Si nunca la has probado, empieza por un formato pequeño. En creatina, busca monohidrato y mira la dosis por servicio: la HSN 200 mesh (500 g, 3 g de dosis diaria, sin aditivos y fabricada en España) o la Optimum Nutrition micronizada (634 g, 3,4 g por cacito, sin sabor). En proteína, la HSN Whey Protein Isolate de 2 kg es una aislada sin sabor con un 93 % de proteína y menos lactosa que una concentrada. Antes de comprar en cantidad, revisa la fecha de consumo preferente al recibirlo. Si tienes dudas sobre cuánto necesitas, lee [cuánta proteína tomar al día](/blog/cuanta-proteina-al-dia-segun-objetivo) y [la guía de creatina monohidrato](/blog/creatina-monohidrato-guia-completa), y consulta con un profesional sanitario si tienes alguna condición médica.",
        productSlug: "hsn-creatina-monohidrato-200-mesh-500g",
        productSlugs: ["optimum-nutrition-creatina-micronizada-634g", "hsn-whey-protein-isolate-sin-sabor-2kg"],
      },
      {
        heading: "Qué conviene evitar estos días",
        body: "Cintas y bicicletas sin carga máxima ni medidas claras en la ficha. Packs con decenas de accesorios que no vas a usar, cuando lo que necesitas es una sola pieza buena. Máquinas grandes compradas sin medir el espacio ni pensar dónde se guardarán. Suplementos con mezclas de muchos ingredientes comprados por impulso, en lugar de productos de un solo ingrediente que ya conoces. Y, en general, cualquier compra cuyo único argumento sea el porcentaje de descuento. Si lo que quieres es empezar con poco, unas [bandas de resistencia](/tienda/bandas-resistencia) y una [esterilla](/tienda/esterillas-yoga) dan para mucho antes de pensar en máquinas.",
      },
      {
        heading: "Del Cyber Monday a Navidad y Reyes",
        body: "El Cyber Monday cierra la semana el 30 de noviembre, y a partir de ahí empieza la carrera de los regalos. Si vas a comprar material para regalar, adelantarlo a estas fechas te deja margen de envío y de cambio. Hemos preparado [una guía de regalos para quien entrena en casa](/blog/regalos-fitness-navidad) ordenada por presupuesto y por nivel, con ideas desde pequeños accesorios de recuperación hasta cintas y bicicletas.",
      },
    ],
    comparisonHeading: "Qué revisar en la ficha antes de comprar",
    comparison: {
      headers: ["Material", "Dato clave", "Por qué importa", "Ejemplo del catálogo"],
      rows: [
        ["Cinta de andar", "Velocidad máxima y carga máxima", "Una cinta de 6 km/h no sirve para correr", "WalkingPad Z1 (1-6 km/h, llega montada)"],
        ["Cinta de correr", "Velocidad, medidas de la banda y motor", "Determinan si podrás correr con comodidad", "TOPUTURE plegable (hasta 16 km/h, banda de 104 × 42 cm)"],
        ["Bicicleta estática", "Rango de altura de usuario y tipo de volante", "Una mala postura acaba con las ganas de pedalear", "Toputure con volante de 15 kg (158-195 cm)"],
        ["Mancuernas ajustables", "Rango por unidad y sistema de cambio", "Marcan cuánto tiempo te servirán al progresar", "JUPPLIES (2-24 kg por unidad, 15 niveles)"],
        ["Banco", "Posiciones del respaldo y si se pliega", "Más posiciones, más ejercicios posibles", "PASYOU (10 posiciones, plegable)"],
        ["Creatina", "Tipo (monohidrato) y dosis por servicio", "Permite saber cuánto dura el envase", "HSN 200 mesh (500 g, 3 g diarios)"],
      ],
    },
    conclusion: "La mejor compra de Black Friday para entrenar en casa es la que ya tenías decidida antes de ver la oferta: una cinta o una bicicleta elegidas por tus medidas y tu uso, unas mancuernas ajustables con un rango que te dure, o la reposición de un suplemento que ya tomas. Revisa la ficha, comprueba el precio actual en Amazon y no te dejes llevar por el porcentaje. Si buscas algo para regalar, sigue con [nuestra guía de regalos de Navidad y Reyes](/blog/regalos-fitness-navidad).",
    conclusionHeading: "Nuestra recomendación para este Black Friday",
    faqsHeading: "Preguntas frecuentes sobre el Black Friday de material fitness",
    faqs: [
      { q: "¿Cuándo es el Black Friday 2026?", a: "El Black Friday es el viernes 27 de noviembre de 2026 y el Cyber Monday, el lunes 30 de noviembre. Conviene revisar también los días previos, porque muchas tiendas no limitan sus promociones a un solo día." },
      { q: "¿Por qué no indicáis precios ni descuentos?", a: "Porque cambian constantemente y cualquier cifra que publiquemos podría estar desactualizada al leerla. El precio válido es el que aparece en Amazon en el momento de la compra." },
      { q: "¿Compro la cinta de correr ahora o espero a enero?", a: "Si ya sabes qué modelo encaja con tu espacio y tu uso, y el precio te parece razonable, no hay motivo para esperar. Lo importante es que la cinta tenga la velocidad y la carga máxima que necesitas, no la fecha en que la compras." },
      { q: "¿Merece la pena comprar creatina en formato grande?", a: "Solo si ya la tomas y te sienta bien. Si es la primera vez, empieza con un envase pequeño. Ante cualquier duda de salud, consulta con un profesional sanitario." },
      { q: "¿Qué hago si el producto que quería no está disponible?", a: "Revisa la categoría correspondiente de nuestra tienda: en cada una hay varias alternativas con datos comparables, como la carga máxima, el rango de peso o las medidas." },
    ],
  },
  "regalos-fitness-navidad": {
    intro: "Regalar material de deporte a alguien que entrena en casa parece fácil hasta que toca elegir: no sabes qué tiene, cuánto espacio le queda ni si de verdad lo va a usar. Esta guía reúne ideas para Navidad (25 de diciembre) y Reyes (6 de enero) ordenadas de dos formas: por presupuesto, del detalle pequeño al regalo grande, y por perfil, según la persona empiece, entrene fuerza, practique yoga o pilates o haga cardio. Todos los productos están en nuestro catálogo con su ficha y su enlace a Amazon.",
    quickPicks: [
      { productSlug: "portentum-gomas-set-10-anclaje-puerta", text: "Sirve para cualquier nivel: 10 piezas con asas, anclaje de puerta y bolsa, y 4 niveles de resistencia." },
      { productSlug: "bodymate-rodillo-miofascial-45cm-dureza-media", text: "Rodillo de dureza media para iniciarse en el automasaje, con guía de ejercicios en PDF." },
      { productSlug: "jupplies-mancuernas-15-niveles-24kg", text: "Para quien ya entrena fuerza: de 2 a 24 kg por unidad, con cambio de peso en segundos." },
    ],
    sections: [
      {
        heading: "Antes de elegir: tres preguntas que evitan un regalo inútil",
        body: "Primero, el espacio: una cinta o un banco necesitan sitio para usarse y para guardarse; una banda elástica, no. Segundo, qué entrena: quien hace yoga no necesita mancuernas, y quien entrena fuerza ya suele tener esterilla. Tercero, su nivel: a quien empieza le conviene material versátil y ligero; a quien lleva tiempo, algo que le permita progresar. Si tienes dudas, los accesorios de recuperación y las bandas casi nunca sobran. Para orientarte por tipo de material, echa un vistazo a [la tienda por categorías](/tienda) o a [la guía de tipos de pesas](/blog/tipos-de-pesas-cual-elegir-casa-gimnasio).",
      },
      {
        heading: "Detalles pequeños que sí se usan",
        body: "Para un amigo invisible o un detalle, lo más seguro es material de recuperación y accesorios. El set de 2 pelotas de masaje Acupoint, del tamaño de una pelota de lacrosse, llega a zonas donde un rodillo no es práctico: planta del pie, glúteo medio y la zona entre los omóplatos. Los guantes flintronic tienen muñequera ajustable con velcro y se venden en varias tallas (M, L, NEW L y XL), así que conviene saber la talla. Y las mini bandas de tela PORTENTUM, un set de 3 niveles de resistencia, sirven para activar cadera y glúteo antes de entrenar. Si quieres saber cómo se usan, tienes [la guía del rodillo de espuma](/blog/rodillo-espuma-foam-roller-como-usar) y [las bandas de resistencia del catálogo](/tienda/bandas-resistencia).",
        productSlug: "acupoint-pelotas-masaje-miofascial-set-2",
        productSlugs: ["flintronic-guantes-entrenamiento-munequeras", "portentum-cintas-elasticas-tela-set-3"],
      },
      {
        heading: "Para quien empieza: material versátil que ocupa poco",
        body: "Quien está empezando a entrenar en casa agradece material que sirva para muchos ejercicios. El set de 10 gomas PORTENTUM incluye asas, anclaje de puerta y bolsa, con 4 niveles de resistencia, y permite imitar ejercicios de polea de gimnasio. La esterilla YOGATI, de 6 mm, lleva líneas de alineación impresas que ayudan a colocar bien el cuerpo y se guarda con su correa. Y una kettlebell de 8 kg como la de Amazon Basics, de hierro fundido de una pieza con asa ancha, es un buen punto de partida. Para sacarles partido, lee [la guía de bandas elásticas para musculación](/blog/bandas-elasticas-musculacion-guia) y [qué peso de kettlebell elegir para empezar](/blog/kettlebell-para-empezar-peso).",
        productSlug: "yogati-esterilla-lineas-alineacion",
        productSlugs: ["amazon-basics-kettlebell-hierro-fundido-8kg"],
      },
      {
        heading: "Para quien entrena fuerza",
        body: "Si ya entrena con pesas, el regalo con más recorrido son unas mancuernas ajustables: las JUPPLIES van de 2 a 24 kg por unidad en 15 niveles, con selector rápido y bloqueo de seguridad. Si ya tiene mancuernas, el banco PASYOU, plegable y con 10 posiciones de respaldo, multiplica los ejercicios posibles. Para quien quiere hacer dominadas, la barra AthleticPro se cuelga del marco de la puerta sin taladrar, pero solo sirve para marcos de 70 a 92 cm: mídelo antes. Como regalo medio, la kettlebell PROIRON de 12 kg está forrada de neopreno, hace menos ruido y protege el suelo; y el chaleco lastrado PROIRON permite añadir hasta 10 kg con bolsitas extraíbles. Más contexto en [si merecen la pena las mancuernas ajustables](/blog/mancuernas-ajustables-merece-pena) y en [cómo conseguir la primera dominada](/blog/primera-dominada-banda-asistencia-progresion).",
        productSlug: "pasyou-banco-pesas-plegable-10-posiciones",
        productSlugs: ["athleticpro-barra-dominadas-marco-puerta", "proiron-kettlebell-neopreno-12kg"],
      },
      {
        heading: "Para yoga, pilates y movilidad",
        body: "Una buena esterilla es el regalo clásico, pero conviene elegir según el uso. Para pilates y ejercicios de suelo, la ProsourceFit de 13 mm de espuma NBR protege rodillas y columna. Para yoga, la DIVASYA de corcho natural y caucho, sin PVC ni TPE, tiene formato extra ancho de 183 × 66 cm y un agarre que mejora con el sudor. Y para completar, el rodillo BODYMATE de 45 × 15 cm y dureza media es una opción cómoda para iniciarse en el automasaje e incluye una guía de ejercicios en PDF. Compara modelos en [la guía de la mejor esterilla de yoga](/blog/mejor-esterilla-yoga-casa-2025) y en [la guía de pilates en casa para principiantes](/blog/pilates-casa-principiantes-guia).",
        productSlug: "divasya-esterilla-yoga-corcho-caucho-natural",
        productSlugs: ["prosourcefit-esterilla-extra-gruesa-13mm"],
      },
      {
        heading: "Regalos grandes para hacer cardio en casa",
        body: "Una cinta o una bicicleta son regalos para hacer en común o con la persona al tanto, nunca por sorpresa: ocupan espacio y hay que elegirlas por medidas. Para caminar en casa o bajo el escritorio, la WalkingPad Z1 (de 1 a 6 km/h, plegado de 180°, menos de 45 dB y mando a distancia) o la MERACH T21, más ligera (13 kg) y con hasta 120 kg de usuario. Para pedalear, la VANNECT plegable con 16 niveles de resistencia magnética ocupa muy poco guardada, y la Toputure con volante de 15 kg y compatibilidad con Zwift y Kinomap está pensada para sesiones más exigentes. Antes de decidir, revisa [las cintas de andar bajo el escritorio](/blog/cinta-andar-casa-bajo-escritorio), [la guía de bicicletas estáticas](/blog/mejor-bicicleta-estatica-casa-2025) y las categorías de [cintas](/tienda/cintas-correr) y [bicicletas](/tienda/bicicletas-estaticas).",
        productSlug: "walkingpad-z1-cinta-andar-plegable",
        productSlugs: ["walkingpad-r1-pro-cinta-plegable", "vannect-bicicleta-estatica-plegable-16-niveles"],
      },
      {
        heading: "Regalos de Decathlon para cada presupuesto",
        body: "Decathlon tiene opciones de su marca para casi todos los apartados de esta guía. Como detalle pequeño, la rueda abdominal Corength (modo estable o inestable, desmontable y para usuarios de hasta 130 kg), el set de tres minibands de 5, 6 y 7 kg o un foam roller blando de 38 cm. Para quien entrena fuerza, una kettlebell Corength de 8 kg o el chaleco lastrado Domyos de 6 kg ampliable a 10 kg. Para yoga, la esterilla Kimjaly suave de 5 mm con líneas de alineación. Y como regalo grande, la bicicleta plegable X-Bike 100 V2, con 10 niveles magnéticos y Kinomap. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "corength-rueda-abdominal-doble-modo",
        productSlugs: ["domyos-chaleco-lastrado-ajustable-6-10kg","domyos-x-bike-100-v2-bicicleta-plegable"],
      },
      {
        heading: "Suplementos: mejor no como regalo sorpresa",
        body: "Proteínas y creatina pueden parecer un buen regalo para quien entrena, pero cada persona tiene sus preferencias, sus intolerancias y, a veces, indicaciones de su médico. Regálalos solo si sabes exactamente qué toma y en qué formato. Si es el caso, en [la sección de suplementos y proteínas](/tienda/suplementos-proteinas) encontrarás las referencias del catálogo, y en [la guía de creatina](/blog/creatina-monohidrato-guia-completa) cómo se diferencia cada formato.",
      },
      {
        heading: "Cuándo comprar para Navidad y Reyes",
        body: "Cuanto antes, mejor: el material voluminoso tarda más en llegar y, si hay que cambiar una talla o un peso, necesitas margen antes del 25 de diciembre o del 6 de enero. El Black Friday (27 de noviembre) y el Cyber Monday (30 de noviembre) son buenas fechas para adelantar los regalos; te contamos qué revisar en [nuestra guía de Black Friday para entrenar en casa](/blog/black-friday-fitness-en-casa). Comprueba el plazo de entrega y las condiciones de devolución en la página de cada producto antes de comprar.",
      },
    ],
    comparisonHeading: "Ideas de regalo según el perfil y el presupuesto",
    comparison: {
      headers: ["Perfil", "Detalle", "Regalo medio", "Regalo grande"],
      rows: [
        ["Empieza desde cero", "Mini bandas de tela PORTENTUM", "Esterilla YOGATI o kettlebell Amazon Basics de 8 kg", "Set de 10 gomas PORTENTUM con anclaje de puerta"],
        ["Entrena fuerza", "Guantes flintronic con muñequera", "Kettlebell PROIRON de 12 kg o chaleco lastrado", "Mancuernas JUPPLIES 2-24 kg o banco PASYOU"],
        ["Quiere hacer dominadas", "Banda PULLUP & DIP de nivel medio", "Barra AthleticPro para marco de puerta", "Chaleco lastrado PROIRON, para cuando ya las hace"],
        ["Yoga y pilates", "Pelotas de masaje Acupoint", "Rodillo BODYMATE de dureza media", "Esterilla DIVASYA de corcho o ProsourceFit de 13 mm"],
        ["Cardio en casa", "Rodillo TriggerPoint GRID de 33 cm", "Bicicleta plegable VANNECT", "WalkingPad Z1 o bicicleta Toputure con volante de 15 kg"],
      ],
    },
    conclusion: "Si no sabes qué material tiene, acierta con algo de recuperación o unas bandas. Si conoces su forma de entrenar, elige por perfil: mancuernas ajustables o banco para fuerza, una buena esterilla para yoga y pilates, y deja las cintas y bicicletas para decidirlas con la persona. Compra con margen, revisa la talla, el peso o las medidas, y consulta el precio actual en Amazon. Si quieres adelantar las compras, empieza por [la guía de Black Friday](/blog/black-friday-fitness-en-casa) o recorre [la tienda por categorías](/tienda).",
    conclusionHeading: "Nuestra recomendación para acertar con el regalo",
    faqsHeading: "Preguntas frecuentes sobre regalos para quien entrena en casa",
    faqs: [
      { q: "¿Qué regalar a alguien que entrena en casa si no sé qué material tiene?", a: "Material de recuperación, como unas pelotas de masaje o un rodillo de espuma, o un set de bandas elásticas. Ocupan poco, sirven para casi cualquier forma de entrenar y es poco probable que los tenga repetidos." },
      { q: "¿Es buena idea regalar una cinta o una bicicleta estática por sorpresa?", a: "Mejor no. Necesitan espacio para usarse y guardarse, y hay que elegirlas por la carga máxima, la velocidad o el rango de altura de usuario. Si quieres regalar una, decide el modelo con la persona." },
      { q: "¿Qué peso de kettlebell regalar?", a: "Como orientación general, 8 kg es un peso habitual para empezar y 12 kg para quien ya entrena con regularidad. Si conoces su nivel, ajústalo a lo que ya mueve." },
      { q: "¿Cuándo conviene comprar los regalos de Reyes?", a: "Con margen suficiente para el envío y un posible cambio antes del 6 de enero. Adelantarlos al Black Friday (27 de noviembre) o al Cyber Monday (30 de noviembre) es una buena opción." },
      { q: "¿Se pueden regalar suplementos?", a: "Solo si sabes exactamente qué toma y en qué formato. Cada persona tiene preferencias e intolerancias distintas, y ante cualquier condición de salud debe consultarlo con un profesional sanitario." },
    ],
  },
  "tipos-de-pesas-cual-elegir-casa-gimnasio": {
    intro: "Cuando alguien busca «tipos de pesas» suele estar a punto de comprar su primer material o de montar un rincón de fuerza en casa. Hay muchas opciones y no todas encajan en un piso: unas ocupan poco y sirven para casi todo, otras exigen espacio o un banco. Esta guía repasa los tipos principales, qué permite cada uno y cuál tiene más sentido según tu objetivo, tu espacio y tu presupuesto.",
    sections: [
      {
        heading: "Mancuernas fijas: hexagonales, recubiertas y cromadas",
        body: "Son pesas de un solo peso, listas para usar sin montar nada. Las hexagonales no ruedan por el suelo y suelen ir recubiertas de goma o neopreno, lo que protege el suelo y reduce el ruido; las cromadas o de hierro son más compactas pero más ruidosas. Su ventaja es la rapidez: cambias de peso cogiendo otra pareja. Su inconveniente es que para progresar necesitas varias parejas, y eso ocupa espacio y dinero. Para empezar en casa, una o dos parejas ligeras cubren muchos ejercicios de brazos, hombros y piernas.",
      },
      {
        heading: "Mancuernas ajustables de discos",
        body: "Una barra corta con discos que se fijan con cierres de rosca o de estrella. Con un solo kit puedes montar distintos pesos, y muchos kits incluyen una barra de unión para usarlas como barra larga. Son la opción más económica para tener mucho rango de peso en poco espacio. El precio es la comodidad: cambiar de peso lleva un minuto, así que encajan mejor en rutinas con pocos cambios por sesión.",
        productSlug: "yaheetech-kit-mancuernas-16-discos",
      },
      {
        heading: "Mancuernas ajustables de selector",
        body: "El peso se elige girando un dial o moviendo un pasador, y la mancuerna coge solo los discos necesarios de su base. Sustituyen a muchas parejas de mancuernas fijas en el espacio de una sola, y el cambio de peso es inmediato. Son las más caras y algo más voluminosas en la mano que una fija del mismo peso, y conviene no dejarlas caer. Si entrenas a menudo en casa y vas a progresar, son la opción más cómoda.",
      },
      {
        heading: "Barras y discos",
        body: "La barra larga permite mover más peso en ejercicios como sentadilla, peso muerto o press de banca. Hay dos sistemas que no son compatibles entre sí: las barras olímpicas, las de los gimnasios (la masculina pesa normalmente 20 kg), que usan discos con agujero de unos 50 mm, y las barras «estándar» para casa, que usan discos de agujero más pequeño. Antes de comprar discos sueltos, comprueba el diámetro de tu barra. Para entrenar con barra en casa con seguridad hace falta además espacio, [un banco de pesas](/blog/banco-de-pesas-casa-como-elegir) y, para sentadilla o press pesado, soportes o un rack.",
      },
      {
        heading: "Kettlebells o pesas rusas",
        body: "Una bola con asa en la que el peso queda descentrado respecto a la mano. Eso las hace ideales para ejercicios balísticos como el swing, el clean o el snatch, y para trabajar agarre, cadera y core. Con una o dos kettlebells se puede hacer un entrenamiento completo en muy poco espacio. Elegir bien el primer peso es clave; lo explicamos en nuestra guía de qué kettlebell elegir para empezar.",
      },
      {
        heading: "Mazas (clubbells) y macebells",
        body: "Son pesas alargadas con el peso concentrado en un extremo. Se usan sobre todo en movimientos circulares y de rotación que trabajan hombros, agarre y estabilidad del tronco. Requieren técnica y espacio a tu alrededor, así que no son la primera compra para quien empieza, pero sí un buen complemento cuando ya entrenas con mancuernas o kettlebells.",
      },
      {
        heading: "Lastres: tobilleras, muñequeras y chalecos",
        body: "Añaden peso al propio cuerpo. Las tobilleras y muñequeras lastradas, de poco peso, sirven para ejercicios de glúteo, pierna y movilidad, y son habituales en rutinas de tonificación. El chaleco lastrado aumenta la dificultad de dominadas, flexiones, sentadillas o caminatas sin ocupar las manos. No sustituyen a las mancuernas para ganar fuerza, pero aportan variedad.",
      },
    ],
    comparisonHeading: "Qué tipo de pesa elegir según tu caso",
    comparison: {
      headers: ["Tipo", "Espacio", "Rango de peso", "Ideal para"],
      rows: [
        ["Mancuernas fijas", "Medio (crece con cada pareja)", "Uno por pareja", "Empezar, circuitos rápidos"],
        ["Ajustables de discos", "Poco", "Amplio", "Presupuesto ajustado y mucho rango"],
        ["Ajustables de selector", "Poco", "Amplio, cambio inmediato", "Entrenar a menudo en casa"],
        ["Barra y discos", "Mucho (con banco o rack)", "Muy amplio", "Fuerza máxima, básicos con barra"],
        ["Kettlebell", "Muy poco", "Uno por pesa", "Ejercicios balísticos, cuerpo completo"],
        ["Mazas", "Espacio libre alrededor", "Uno por maza", "Hombros, agarre y rotaciones"],
        ["Lastres", "Muy poco", "Bajo", "Complemento y variedad"],
      ],
    },
    conclusion: "Para la mayoría de personas que empiezan en casa, la mejor primera compra es un juego de mancuernas: ajustables si quieres progresar sin llenar la casa de pesas, o una o dos parejas fijas si prefieres sencillez. Una kettlebell es el mejor complemento por lo poco que ocupa. La barra con discos tiene sentido cuando ya tienes espacio, banco y técnica. Nuestra valoración: compra pensando en el entrenamiento que vas a hacer de verdad, no en el que harás algún día.",
    conclusionHeading: "Nuestra valoración: por dónde empezar",
    faqsHeading: "Preguntas sobre los tipos de pesas",
    faqs: [
      { q: "¿Qué tipo de pesas es mejor para entrenar en casa?", a: "Las mancuernas, porque permiten trabajar todo el cuerpo con poco espacio. Las ajustables ofrecen mucho rango de peso en el espacio de una sola pareja; las fijas son más rápidas de usar." },
      { q: "¿Son compatibles los discos de cualquier barra?", a: "No. Las barras olímpicas usan discos con agujero de unos 50 mm y las barras estándar para casa, discos con agujero más pequeño. Comprueba el diámetro de tu barra antes de comprar discos sueltos." },
      { q: "¿Mancuernas o kettlebell para empezar?", a: "Para la mayoría, mancuernas: sirven para más ejercicios y la técnica es más sencilla. La kettlebell es un gran complemento para ejercicios balísticos como el swing." },
      { q: "¿Para qué sirven las mazas o clubbells?", a: "Para movimientos circulares y de rotación que trabajan hombros, agarre y estabilidad del tronco. Requieren técnica y espacio, por lo que suelen añadirse cuando ya se entrena con otro material." },
      { q: "¿Las tobilleras lastradas sirven para ganar músculo?", a: "Aportan poca carga, así que sirven más para variedad, tonificación y ejercicios de glúteo o movilidad que para ganar fuerza. Para progresar en fuerza necesitas mancuernas, kettlebells o barra." },
    ],
  },
  "banco-de-pesas-casa-como-elegir": {
    intro: "Un banco de pesas es la compra que más ejercicios añade a unas mancuernas: press plano e inclinado, remo con apoyo, press de hombro sentado o sentadilla búlgara. Pero no todos sirven para lo mismo ni caben en cualquier casa. Esta guía repasa los tipos, los datos de la ficha que conviene comprobar, cómo combinarlo con mancuernas ajustables y los errores de compra más comunes, y cierra con una comparativa de los bancos del catálogo con los datos que declara cada fabricante.",
    quickPicks: [
      { productSlug: "flybird-banco-pesas-ajustable-plegable-363kg", text: "El más completo: respaldo de -30° a 90°, 363 kg de carga máxima, respaldo de 76,7 cm y plegado de 23 cm de ancho." },
      { productSlug: "yoleo-banco-pesas-plegable-7-posiciones", text: "Plegable y ligero: 10 kg, respaldo de 7 posiciones (plano, inclinado y declinado) y 300 kg de carga máxima." },
      { productSlug: "flybird-banco-pesas-plano-plegable-300kg", text: "Banco plano estable de 300 kg, cojín de 104 × 28 cm, patas niveladoras y plegable." },
    ],
    sections: [
      {
        heading: "¿Necesitas un banco de pesas para entrenar en casa?",
        body: "No es imprescindible para empezar. El press de suelo y el remo apoyado en una silla resuelven lo básico, como explicamos en [la guía de equipamiento mínimo para fuerza en casa](/blog/entrenamiento-fuerza-casa-equipamiento-minimo). El banco empieza a compensar cuando ya entrenas con mancuernas de forma regular y quieres más: press inclinado para la parte alta del pecho, más recorrido en el press, press de hombro sentado con la espalda apoyada, remo con apoyo o ejercicios de pierna como la búlgara o el step-up. A partir de ese punto, un banco para pesas multiplica los ejercicios posibles con el mismo material.",
      },
      {
        heading: "Banco plano: el más estable y el más sencillo",
        body: "El banco plano es un tablero fijo sobre patas, sin respaldo regulable. Al no tener articulaciones es el tipo más estable, y sirve para press de banca con mancuernas o barra, remo a una mano, step-up, hip thrust y fondos de tríceps. Su límite es que no permite press inclinado ni declinado. Encaja si entrenas sobre todo press plano o con barra. Un ejemplo es la banca plana FLYBIRD: el fabricante declara 300 kg de carga máxima, un cojín de 104,1 × 27,9 cm con 6,5 cm de grosor, una altura de 45,7 cm y cuatro taponeras que se giran para nivelarla en suelos irregulares. Se pliega con un botón y un pasador a cada lado, algo poco habitual en los bancos planos.",
        productSlug: "flybird-banco-pesas-plano-plegable-300kg",
      },
      {
        heading: "Banco ajustable FID: plano, inclinado y declinado",
        body: "FID son las siglas en inglés de flat, incline y decline: plano, inclinado y declinado. Es el banco más versátil para casa, porque con el respaldo inclinado haces press inclinado y press de hombro sentado, y con el declinado, abdominales y press declinado. A cambio tiene más piezas móviles, así que fíjate en el sistema de bloqueo y en el hueco entre asiento y respaldo, que no debe molestar en la zona lumbar. El FLYBIRD ajustable lleva el respaldo de -30° a 90° (13 ángulos sumando los del asiento), declara 363 kg de carga, tiene un respaldo de 76,7 cm y se pliega en tres pasos hasta 23 cm de ancho. El PASYOU de 10 posiciones es una alternativa más ligera, con 230 kg de carga, respaldo de 75 cm y recomendado para usuarios de hasta 185 cm.",
        productSlug: "flybird-banco-pesas-ajustable-plegable-363kg",
        productSlugs: ["pasyou-banco-pesas-plegable-10-posiciones"],
      },
      {
        heading: "Banco de pesas plegable: para pisos donde cada metro cuenta",
        body: "Un banco de pesas plegable reduce su huella cuando no lo usas y se guarda de pie contra la pared, bajo la cama o en un armario. Casi todos los ajustables domésticos se pliegan, así que la pregunta útil es otra: cuánto ocupa plegado, cuánto pesa para moverlo y si hay que quitar pasadores cada vez. El YOLEO es un buen ejemplo de banco plegable ligero: pesa 10 kg, el respaldo tiene 7 posiciones (plano, inclinado y declinado), declara 300 kg de carga e incluye cuerdas elásticas para trabajar brazos. Su fabricante no indica la medida plegado; el PASYOU sí la da: 90 × 40 × 25 cm.",
        productSlug: "yoleo-banco-pesas-plegable-7-posiciones",
      },
      {
        heading: "Banco con soporte de barra: solo si vas a entrenar con barra larga",
        body: "Algunos bancos incorporan soportes para apoyar una barra larga y, a veces, un predicador para curl de bíceps y una palanca para extensión y curl de piernas. Son la versión doméstica del banco de press del gimnasio y tienen sentido si quieres hacer press de banca con barra. Ocupan y pesan bastante más que un banco suelto. El ManiBoom con soporte para barra es un ejemplo: el fabricante indica hasta 300 kg en la barra, 45 kg en el predicador y 50 kg en la palanca de piernas, un respaldo regulable de 145° a 180° (plano e inclinado, sin declinado) y un semiplegado para guardarlo; montado mide 168 × 135 × 125 cm y pesa 24 kg. La ficha no menciona barra ni discos incluidos, así que cuéntalos aparte. Y para press pesado con barra sin compañero, lo prudente es un rack con barras de seguridad.",
        productSlug: "maniboom-banco-musculacion-soporte-barra",
      },
      {
        heading: "Los bancos de Decathlon: Bench 100, 500 y 900",
        body: "Decathlon vende tres bancos de su marca Domyos que cubren el plano, el ajustable y el plegable. El Bench 100 es plano y plegable, llega montado, se despliega en unos 15 segundos y plegado mide 13 cm de alto; pesa 7 kg y soporta 200 kg. El Bench 500 también llega montado y se pliega a 19 cm de alto, pero añade 4 posiciones de respaldo, 2 de asiento y una declinada para abdominales, con 220 kg de carga. El Bench 900 es el más robusto: tiene 7 inclinaciones de –15° a 80°, ruedas y 300 kg de carga máxima, con un límite de 130 kg de usuario. En los tres, la carga máxima suma tu peso y el de las pesas. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-bench-500-banco-musculacion-plegable-inclinable",
        productSlugs: ["domyos-bench-100-banco-musculacion-plegable","domyos-bench-900-banco-musculacion-inclinable-declinable"],
      },
      {
        heading: "Qué medir antes de comprar: carga máxima, posiciones y respaldo",
        body: "La carga máxima es el peso total que soporta el banco, y tiene que cubrir tu peso corporal más el de las mancuernas o la barra, con margen: una persona de 80 kg con dos mancuernas de 24 kg ya pone 128 kg sobre el banco, sin contar el impulso al sentarse o levantarse. En cuanto a posiciones, lo útil es tener plano, un par de inclinaciones intermedias para press inclinado, vertical para press de hombro y declinado si quieres abdominales. Compara el ancho del cojín (el del FLYBIRD plano mide 27,9 cm), porque un respaldo estrecho sujeta peor los omóplatos en el press con carga. Mira también la longitud del respaldo si eres alto: los fabricantes que la indican, como FLYBIRD (76,7 cm) o PASYOU (75 cm, para usuarios de hasta 185 cm), te permiten comprobar que apoyas cabeza y espalda. Y revisa la altura del asiento, que debe dejarte apoyar los pies planos en el suelo.",
      },
      {
        heading: "Estabilidad, plegado y espacio que ocupa",
        body: "La estabilidad depende de la base, del grosor del tubo y de que el banco no baile en un suelo irregular. Busca patas anchas con tacos de goma y, si puede ser, niveladores regulables como los de los dos FLYBIRD. Cuando lo recibas, pruébalo antes de cargar peso: siéntate, túmbate y empuja de lado; si cojea, nivélalo o devuélvelo dentro de plazo. Para el espacio, mide dos zonas: la de uso, con holgura a los lados para bajar las mancuernas sin golpear muebles, y la de almacenaje, con la medida plegado. Un banco con soporte de barra necesita además el ancho de la barra.",
      },
      {
        heading: "Cómo combinar el banco con mancuernas ajustables",
        body: "Banco y mancuernas ajustables son la combinación más eficiente para entrenar fuerza en casa: entre los dos ocupan poco y cubren casi todos los patrones de movimiento. Para que encajen, comprueba tres cosas. Primera, que la carga máxima del banco cubra tu peso más las dos mancuernas a su máximo. Segunda, que tengas espacio a los lados: las ajustables de selector son más voluminosas que una fija del mismo peso. Tercera, que el cambio de peso sea rápido si alternas ejercicios en el banco: las JUPPLIES van de 2 a 24 kg por unidad en 15 niveles con selector, y las PowerBlock Sport 24, de 2,3 a 11 kg por unidad en 9 ajustes. Si aún no tienes mancuernas, lee [mancuernas ajustables o fijas](/blog/mancuernas-ajustables-vs-fijas) y [si merecen la pena las ajustables](/blog/mancuernas-ajustables-merece-pena).",
        productSlugs: ["jupplies-mancuernas-15-niveles-24kg", "powerblock-sport-24-mancuernas-ajustables"],
      },
      {
        heading: "Ejercicios básicos que permite un banco de pesas",
        body: "Con banco y un par de mancuernas puedes entrenar el cuerpo entero. Para pecho: press plano, press inclinado y aperturas. Para hombro: press sentado con el respaldo vertical, que mantiene la espalda apoyada. Para espalda: remo a una mano apoyando rodilla y mano en el banco, y remo con el pecho apoyado en el respaldo inclinado. Para pierna y glúteo: sentadilla búlgara con el pie trasero sobre el banco, step-up y hip thrust con la espalda apoyada en el lateral. Para brazos y core: extensión de tríceps tumbado, curl inclinado, fondos de tríceps y abdominales en declinado. Para organizarlos en la semana, parte de [nuestra rutina de mancuernas en casa](/blog/rutina-mancuernas-casa-semana) y sustituye el press de suelo por el press en banco.",
      },
      {
        heading: "Errores habituales al comprar un banco de pesas",
        body: "Elegir por el número de posiciones sin mirar la carga máxima ni el bloqueo. Comparar la carga máxima con tu peso sin sumar el de las pesas. Comprar un banco con soporte de barra sin tener barra, discos ni espacio, cuando un ajustable cubre lo mismo con mancuernas. No medir dónde se guardará plegado. Elegir un respaldo corto siendo alto. Comprar bancos con pesas en pack sin mirar qué barra y discos incluyen: los estándar y los olímpicos no son compatibles, como explicamos en [los tipos de pesas](/blog/tipos-de-pesas-cual-elegir-casa-gimnasio). Y no revisar quién lo vende y lo envía ni las condiciones de devolución, clave en un producto voluminoso.",
      },
    ],
    comparisonHeading: "Comparativa de los bancos de pesas del catálogo",
    comparison: {
      headers: ["Banco", "Tipo", "Carga máx.", "Ajustes", "Plegado", "Peso"],
      rows: [
        ["FLYBIRD ajustable", "FID (plano, inclinado, declinado)", "363 kg", "Respaldo de -30° a 90°, 13 ángulos", "Sí, 23 cm de ancho", "12,93 kg"],
        ["PASYOU 10 posiciones", "FID (plano, inclinado, declinado)", "230 kg", "10 posiciones de respaldo", "Sí, 90 × 40 × 25 cm", "11 kg"],
        ["YOLEO 7 posiciones", "FID plegable", "300 kg", "7 posiciones de respaldo", "Sí (medida no indicada)", "10 kg"],
        ["FLYBIRD plano", "Plano", "300 kg", "Sin ajustes", "Sí", "8,48 kg"],
        ["ManiBoom con soporte", "Con soporte de barra, predicador y piernas", "300 kg en la barra", "Respaldo de 145° a 180°", "Semiplegable", "24 kg"],
      ],
    },
    conclusion: "Para la mayoría de personas que entrenan en casa con mancuernas, la mejor compra es un banco ajustable FID que se pliegue y cuya carga máxima cubra con margen tu peso más el de las pesas. En nuestro catálogo, el FLYBIRD ajustable es el más completo por rango de ángulos, carga y longitud de respaldo; el PASYOU y el YOLEO son alternativas más ligeras. Si solo vas a hacer press plano o entrenas con barra, un banco plano como el FLYBIRD es más estable y sencillo. El banco con soporte de barra solo compensa si ya tienes barra y discos, o vas a comprarlos, y dispones de espacio. Consulta el precio actual y quién lo vende en Amazon antes de decidir, y si quieres ver el resto del material de fuerza, entra en [la tienda de pesas y mancuernas](/tienda/pesas-mancuernas).",
    conclusionHeading: "Nuestra valoración: qué banco de pesas elegir",
    faqsHeading: "Preguntas frecuentes sobre bancos de pesas",
    faqs: [
      { q: "¿Qué banco de pesas comprar para casa?", a: "Para la mayoría, un banco ajustable FID (plano, inclinado y declinado) y plegable, con una carga máxima que cubra tu peso más el de las mancuernas con margen. Un banco plano basta si solo haces press plano." },
      { q: "¿Cuánto peso debe soportar un banco de pesas?", a: "Suma tu peso corporal y el de las pesas que vas a usar y deja margen: 80 kg de persona y dos mancuernas de 24 kg ya son 128 kg. Los bancos del catálogo declaran entre 230 y 363 kg." },
      { q: "¿Merece la pena un banco de pesas plegable?", a: "Sí, si entrenas en un piso y no puedes dejarlo montado. Antes de comprar, comprueba la medida plegado y el peso del banco, porque lo vas a mover a menudo." },
      { q: "¿Es mejor comprar un banco con pesas incluidas?", a: "Solo si el pack encaja con lo que vas a entrenar. Muchos incluyen barra y discos de un sistema concreto: comprueba si son estándar u olímpicos, porque no son compatibles entre sí. Si entrenas con mancuernas, suele salir mejor comprar banco y mancuernas ajustables por separado." },
      { q: "¿Banco de pesas o banca de pesas: es lo mismo?", a: "Sí. En España se dice sobre todo banco de pesas o banco de musculación, y banca de pesas o banca plana es habitual en otros países hispanohablantes y en algunas fichas de producto. Se refieren al mismo aparato." },
    ],
  },
  "mejor-cinta-correr-casa-2025": {
    intro: "Una cinta de correr plegable resuelve el problema real de entrenar en casa en España: el espacio. Antes de mirar marcas conviene tener claros cuatro criterios: cuánto ocupa plegada, cuánto ruido transmite al suelo (decisivo en un piso), qué velocidad máxima alcanza y qué peso máximo soporta. Esta guía compara las dos cintas plegables WalkingPad y repasa las tres de Decathlon para quien quiera correr más rápido, para que elijas según tu perfil y no según el marketing.",
    sections: [
      {
        heading: "WalkingPad R2: la más rápida de las dos",
        body: "La R2 llega hasta 12 km/h, lo que la sitúa en territorio de carrera suave y no solo de caminata. Su motor brushless es el argumento fuerte: al no tener escobillas, funciona con menos ruido y menos mantenimiento que un motor convencional, algo que importa mucho si entrenas en un piso o a última hora. El sistema de plegado patentado deja el conjunto en unos 0,2 m² guardado, y soporta hasta 110 kg de carga. Incluye tres modos de entrenamiento (adaptativo, automático y manual), control desde la app KS Fit y mando a distancia. A favor: los 12 km/h, el motor silencioso y el plegado. En contra: es la opción más cara de las dos y el montaje inicial requiere algo de paciencia.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "WalkingPad R1 Pro: la más asequible",
        body: "La R1 Pro plantea un enfoque 2 en 1: con la barandilla plegada funciona como cinta de andar bajo el escritorio hasta 6 km/h, y desplegada como cinta de correr hasta 10 km/h. Su motor de 918 W mueve bien ambos modos. La diferencia práctica más útil frente a la R2 es que no requiere montaje: llega lista para usar, se pliega 180° y trae ruedas para moverla. A favor: un precio más contenido, el doble uso andar/correr y la ausencia de montaje. En contra: el tope de 10 km/h la deja corta si tu plan es correr series de velocidad, y su ficha no publica el dato de carga máxima, así que conviene consultarlo antes de comprar si superas los 100 kg.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "Si quieres más velocidad: las cintas plegables de Decathlon",
        body: "Las dos WalkingPad se quedan en 10 y 12 km/h y no tienen inclinación. Si vas a correr a ritmo o quieres entrenar en cuesta, Decathlon vende tres cintas plegables de su marca Domyos que cubren ese hueco, todas con inclinación motorizada de hasta el 10 % y 130 kg de peso máximo de usuario. La T520 llega a 13 km/h, tiene una superficie de carrera de 43 × 123 cm y se pliega en vertical (98 × 73 × 146 cm) con ruedas. La Run500 sube a 16 km/h, con superficie de 45 × 130 cm, consola táctil de 30 programas y Kinomap; llega montada y plegada queda tumbada con 27 cm de alto. La T900D es la más completa: 18 km/h, 50 × 143 cm de superficie y 32 programas, a cambio de pesar 89 kg y medir 185 cm de largo en uso. Los datos son de sus fichas en decathlon.es, comprobadas el 26 de octubre de 2026; están todas en [la categoría de cintas de correr](/tienda/cintas-correr).",
        productSlug: "domyos-run500-cinta-correr-plegable-compacta",
        productSlugs: ["domyos-t520-cinta-correr-plegable","domyos-t900d-cinta-correr-plegable-18kmh"],
      },
      {
        heading: "¿Cuál elegir según tu perfil?",
        body: "Si tu objetivo es caminar: sumar pasos mientras teletrabajas o hacer 30-40 minutos a ritmo tranquilo, la R1 Pro cubre todo lo que necesitas y cuesta menos. Si tu objetivo es correr, aunque sea de forma suave, la diferencia entre 10 y 12 km/h es más relevante de lo que parece: a 10 km/h ya vas al límite del aparato, y trabajar constantemente en el tope de una máquina acorta su vida útil. En ese caso, la R2 es la compra correcta. Si el factor decisivo es el espacio o el ruido, ambas cumplen, pero el motor brushless de la R2 tiene ventaja objetiva. Y si nunca has usado una cinta, empieza por la R1 Pro: sin montaje y con menos inversión, es la forma más barata de comprobar si el hábito se te queda. Si lo que te frena de la cinta es el impacto en las rodillas o el ruido de las pisadas en un piso, valora una elíptica: lo explicamos en [cómo elegir una elíptica para casa](/blog/mejor-eliptica-casa-2025).",
      },
    ],
    comparison: {
      headers: ["Criterio", "WalkingPad R2", "WalkingPad R1 Pro"],
      rows: [
        ["Velocidad máx.", "12 km/h", "10 km/h (6 km/h en modo andar)"],
        ["Potencia", "Motor brushless silencioso", "918 W"],
        ["Plegado", "Patentado, 0,2 m² guardada", "180°, sin montaje, con ruedas"],
        ["Mejor para", "Correr suave y caminar", "Caminar y trotar con presupuesto ajustado"],
      ],
    },
    conclusion: "Las dos son buenas cintas plegables y la elección se reduce a una pregunta: ¿vas a correr o vas a caminar? Para caminar y trotar ocasionalmente, la WalkingPad R1 Pro ofrece lo mismo por menos dinero y sin montaje. Para correr con regularidad, los 12 km/h y el motor brushless de la R2 justifican la diferencia. Ninguna de las dos sustituye a una cinta de gimnasio para entrenamientos exigentes, pero ambas cumplen de sobra el objetivo de moverse más en casa.",
    faqs: [
      { q: "¿Cuánto ocupa plegada una WalkingPad?", a: "La R2 declara unos 0,2 m² en posición guardada gracias a su sistema de plegado patentado, lo que permite apoyarla contra una pared o deslizarla bajo un mueble. La R1 Pro se pliega 180° y trae ruedas de transporte. En ambos casos, ten en cuenta que el espacio de almacenamiento no es el mismo que el espacio de uso: para entrenar con seguridad necesitas al menos un metro libre por detrás." },
      { q: "¿Aguantan personas de más de 100 kg?", a: "La WalkingPad R2 declara una carga máxima de 110 kg, así que sí dentro de ese límite. La ficha de la R1 Pro no publica el dato de carga máxima, por lo que conviene consultarlo con el fabricante antes de comprar si ese es tu caso. Como norma general, usar una cinta cerca de su límite de carga acelera el desgaste del motor y de la banda." },
      { q: "¿Se puede usar en un piso de madera?", a: "Sí, pero conviene poner una alfombrilla de amortiguación debajo. Protege el parquet de las marcas de apoyo y, sobre todo, reduce la vibración que se transmite a la estructura del edificio. El ruido que molesta a los vecinos de abajo casi nunca es el motor: son las pisadas. Una alfombrilla de 6-8 mm reduce notablemente esa transmisión." },
      { q: "¿Cuánto consume en electricidad?", a: "Depende de la velocidad y del peso del usuario, porque el motor solo consume la potencia que necesita. La R1 Pro tiene un motor de 918 W, que es su consumo máximo teórico: en uso real, caminando a ritmo suave, el consumo es bastante menor. A modo orientativo, incluso funcionando cerca de su máximo durante una hora diaria, el gasto eléctrico mensual es pequeño con las tarifas domésticas habituales." },
    ],
  },

  "bicicleta-estatica-o-eliptica": {
    intro: "Bajo la etiqueta bicicleta estática caben aparatos muy distintos, y comprar el tipo equivocado es la razón más común por la que acaban arrinconados a los tres meses. No es lo mismo una bicicleta vertical pensada para sesiones de cardio serias, que un ergómetro plegable pensado para pisos sin espacio, que una mini bicicleta de pedales para usar bajo el escritorio. Esta guía compara los tres tipos con un modelo representativo de cada uno para que identifiques cuál encaja con tu espacio, tu presupuesto y tu forma real de entrenar.",
    sections: [
      {
        heading: "MERACH: para quien quiere resultados serios",
        body: "Es la opción más completa de las tres y la única pensada para entrenar de verdad, no solo para moverse. Su resistencia magnética es prácticamente silenciosa, lo que permite usarla a cualquier hora sin conflictos vecinales, y el monitor LED muestra velocidad, distancia, tiempo y calorías. Incluye app propia para seguir la evolución de los entrenamientos, algo que marca la diferencia a la hora de mantener la constancia: ver la progresión registrada es uno de los factores que más ayuda a no abandonar. Soporta hasta 136 kg, la capacidad más alta del catálogo, y el asiento acolchado permite sesiones largas sin incomodidad. A favor: silencio, app, capacidad y comodidad. En contra: no es plegable y la app es más básica que la de marcas premium.",
        productSlug: "merach-bicicleta-plegable-resistencia-magnetica",
      },
      {
        heading: "Sportstech X150: para espacios pequeños",
        body: "El X150 es un ergómetro plegable, y ahí está toda su razón de ser: se guarda cuando no se usa. Si vives en un piso donde una bicicleta fija permanente no es viable, esta es la categoría que necesitas. Ofrece 8 niveles de resistencia magnética, suficientes para progresar durante bastante tiempo en un uso doméstico, con asiento ajustable y funcionamiento silencioso. Sportstech es una marca alemana con recorrido en equipamiento doméstico, lo que aporta cierta garantía de repuestos y soporte. A favor: se pliega, es silenciosa y es algo más económica que la MERACH. En contra: no tiene conectividad con app y los 8 niveles de resistencia pueden quedarse cortos si progresas mucho.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
      {
        heading: "Sportstech DFX70: para trabajar y pedalear",
        body: "La DFX70 no es una bicicleta estática en sentido estricto: es un pedalier, un bloque de pedales que se coloca bajo el escritorio o delante de cualquier silla. Su propósito no es sustituir a una sesión de cardio, sino combatir el sedentarismo de ocho horas sentado. Su ángulo de pedaleo permite usarla con una mesa normal, sin necesidad de escritorio elevable, y la transmisión por correa es muy silenciosa, lo que la hace viable incluso en videollamada. Trae 8 niveles de resistencia magnética, asa integrada y ruedas. A favor: es de gama de entrada, ocupa muy poco y se usa mientras haces otra cosa. En contra: solo trabaja el tren inferior y no permite entrenamientos de intensidad real.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
      {
        heading: "Las equivalentes de Decathlon",
        body: "Si prefieres comprar en Decathlon, su marca Domyos tiene una opción para cada perfil. Para espacios pequeños, la X-Bike 100 V2 es plegable (57 cm de largo plegada), con 10 niveles magnéticos y Kinomap, para estaturas de 1,45 a 1,78 m. Para entrenar en serio sin enchufe, la EB520 B es autoalimentada, con 15 niveles de resistencia motorizada y 12 programas. Y si lo tuyo son las clases de ciclo indoor, la Biking 500 lleva una rueda de inercia de 18 kg y transmisión por correa. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-x-bike-100-v2-bicicleta-plegable",
        productSlugs: ["domyos-eb520-bicicleta-estatica-autoalimentada","domyos-biking-500-bicicleta-ciclo-indoor"],
      },
      {
        heading: "¿Cuál es la tuya?",
        body: "Si eres principiante y tu objetivo es perder grasa o mejorar el fondo con sesiones de 30-45 minutos varias veces por semana, la MERACH es la elección: es la única de las tres que permite entrenar con intensidad progresiva y registrar la evolución. Si tu limitación principal es el espacio, y guardar el aparato entre sesión y sesión es condición para que el plan funcione, el ergómetro plegable X150 es la respuesta, aceptando que renuncias a la conectividad. Y si tu problema no es entrenar sino pasar demasiadas horas sentado, la DFX70 resuelve un problema distinto y no compite con las otras dos: con una inversión pequeña añade movimiento a la jornada laboral, pero no esperes de ella una sesión de cardio. Un error frecuente es comprar el pedalier esperando resultados de bicicleta estática; son categorías diferentes. Y si además de las piernas quieres trabajar brazos y espalda sin impacto, la alternativa es una elíptica: te explicamos cómo elegirla en [la guía de la elíptica para casa](/blog/mejor-eliptica-casa-2025) y tienes los modelos en [la categoría de elípticas](/tienda/elipticas).",
      },
    ],
    comparison: {
      headers: ["Criterio", "MERACH", "Sportstech X150", "Sportstech DFX70"],
      rows: [
        ["Tipo", "Estática vertical", "Ergómetro plegable", "Mini bici de escritorio"],
        ["Plegable", "No, es fija", "Sí", "Compacta, con asa y ruedas"],
        ["App / conectividad", "App propia + monitor LED", "Sin app, consola básica", "Sin app"],
        ["Mejor para", "Entrenar en serio en casa", "Pisos sin espacio", "Pedalear mientras trabajas"],
      ],
    },
    conclusion: "No hay una bicicleta estática mejor que otra: hay tres categorías que resuelven tres problemas distintos. La MERACH es la compra correcta si vas a entrenar de verdad y tienes sitio donde dejarla. El Sportstech X150 es la opción si el espacio manda y necesitas plegarla. Y la DFX70 no compite con ninguna de las dos: es la respuesta al sedentarismo del teletrabajo, no a un plan de entrenamiento. Identifica primero cuál de esos tres problemas es el tuyo y la elección se vuelve evidente.",
    faqs: [
      { q: "¿Cuántas calorías quema una bicicleta estática en 30 minutos?", a: "A intensidad moderada, una persona de unos 75 kg quema aproximadamente entre 200 y 250 kcal en 30 minutos. A intensidad alta puede superar las 300 kcal. Son cifras orientativas: el gasto real depende del peso, del nivel de forma y de la intensidad sostenida. Los contadores de calorías de las consolas suelen sobreestimar, porque no conocen tu peso real ni tu frecuencia cardíaca." },
      { q: "¿Es mejor bici estática o cinta de correr para adelgazar?", a: "A igualdad de intensidad y tiempo, la cinta suele quemar algo más porque implica soportar el peso corporal y activa más musculatura. Pero esa ventaja teórica importa poco frente al factor decisivo: cuál vas a usar de forma constante. La bicicleta tiene menos impacto articular, hace menos ruido y suele ocupar menos, así que para muchas personas es la opción que realmente se mantiene en el tiempo. El mejor aparato para adelgazar es el que sigues usando en el mes seis." },
      { q: "¿Cuánto ruido hace una bicicleta estática magnética?", a: "Muy poco. La resistencia magnética no genera fricción física entre piezas, así que el sonido dominante es el del propio pedaleo y el de la transmisión por correa. En la práctica permite ver la televisión a volumen normal o mantener una conversación mientras pedaleas. Es notablemente más silenciosa que una cinta de correr, donde el ruido de las pisadas se transmite al suelo." },
      { q: "¿Merece la pena la conectividad con app?", a: "Depende de tu perfil. La app no mejora el entrenamiento en sí, pero registra la progresión, y para bastantes personas ver esa evolución es justo lo que sostiene el hábito los primeros meses. Si sabes que te motiva el seguimiento de datos, es un extra que se aprovecha. Si nunca has usado apps de fitness o sabes que no vas a abrirlas, no pagues por ello: un ergómetro sin conectividad como el X150 entrena exactamente igual." },
    ],
  },

  "rutina-entrenamiento-casa-sin-equipamiento": {
    intro: "La falta de material es la excusa más repetida y la más fácil de desmontar: con el peso del propio cuerpo se puede construir una base de fuerza sólida sin comprar absolutamente nada. Lo que sigue es una rutina estructurada de cinco días con dos de descanso, pensada para alguien que empieza desde cero y necesita un plan concreto en lugar de una lista de ejercicios sueltos. Al final encontrarás cuándo tiene sentido añadir el primer equipamiento y cuál conviene que sea.",
    sections: [
      {
        heading: "Los tres errores que arruinan el progreso",
        body: "El primero es entrenar en frío. Cinco o diez minutos de movilidad articular y activación suave reducen el riesgo de lesión y mejoran el rendimiento de la sesión; saltárselos para ganar tiempo es la peor economía posible. El segundo es no progresar: si llevas dos meses haciendo las mismas 4 series de 12 sentadillas, tu cuerpo dejó de recibir un estímulo de adaptación hace semanas. La progresión con peso corporal se consigue añadiendo repeticiones, reduciendo el descanso, ralentizando la fase excéntrica o pasando a una variante más difícil. El tercero es no descansar: el músculo no crece durante el entrenamiento sino durante la recuperación, y encadenar días sin descanso produce estancamiento y lesiones, no resultados más rápidos.",
      },
      {
        heading: "Cuándo añadir equipamiento",
        body: "El momento llega cuando el propio peso deja de suponer un desafío: cuando completas todas las series al máximo de repeticiones con técnica limpia y sin llegar cerca del fallo. En ese punto tienes dos caminos: complicar los ejercicios o añadir resistencia externa. Las bandas elásticas son el paso natural más económico, y con diferencia. Un set de cuatro bandas con niveles progresivos cubre desde asistencia en dominadas hasta resistencia en sentadillas, press y remo, ocupa lo que un puño y cuesta menos que una sola mancuerna. Las de TPE sin látex tienen la ventaja añadida de ser aptas para personas con alergia al látex, un detalle que se pasa por alto hasta que es un problema.",
        productSlug: "fokky-bandas-elasticas-set-4-tpe",
      },
      {
        heading: "La esterilla: el único extra que notarás desde el primer día",
        body: "Si vas a comprar una sola cosa antes que ninguna otra, que sea una esterilla. Las planchas, los abdominales, el puente de glúteo y cualquier trabajo de suelo sobre parquet o baldosa son incómodos hasta el punto de que se acaban evitando, y un ejercicio que se evita es un ejercicio que no existe en tu rutina. Una esterilla de TPE de 6 mm resuelve el problema con una inversión pequeña, y el TPE tiene la ventaja de no llevar PVC ni látex y pesar poco. Si además la vas a mover por casa o llevarla fuera, valora que incluya bolsa y correa de transporte: parece un detalle menor y determina si acaba guardada en un armario o siempre a mano.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
    ],
    comparison: {
      headers: ["Día", "Ejercicios", "Series × repeticiones"],
      rows: [
        ["Día 1 — Pierna y glúteo", "Sentadillas · Zancadas · Puente de glúteo · Sentadilla sumo", "4×12 · 3×10 por lado · 4×15 · 3×12"],
        ["Día 2 — Empuje", "Flexiones · Flexiones diamante · Fondos en silla · Plancha", "4×10 · 3×8 · 3×12 · 3×30 s"],
        ["Día 3 — Descanso activo", "Caminata suave o sesión de estiramientos", "30 min"],
        ["Día 4 — Tirón y core", "Remo invertido en mesa · Superman · Plancha lateral · Mountain climbers", "3×10 · 4×12 · 3×20 s por lado · 3×20"],
        ["Día 5 — Full body", "Burpees · Jumping jacks · Sentadilla con press · Plancha", "3×8 · 3×30 s · 3×10 · 3×45 s"],
        ["Días 6 y 7 — Descanso", "Recuperación completa", "—"],
      ],
    },
    conclusion: "Esta rutina cubre los cinco patrones de movimiento fundamentales (sentadilla, empuje, tirón, bisagra de cadera y core) sin necesitar nada más que suelo y una silla. Mantenla cuatro u ocho semanas aplicando progresión real y notarás cambios claros en fuerza y resistencia. Cuando el peso corporal deje de suponer un reto, unas bandas elásticas, una de las compras más económicas, multiplican las posibilidades sin ocupar espacio. Y si vas a entrenar en suelo duro, la esterilla es la primera compra, no la última.",
    faqs: [
      { q: "¿Cuántas veces a la semana entrenar en casa sin equipamiento?", a: "Entre tres y cinco sesiones semanales es el rango donde está el equilibrio para la mayoría de personas. Menos de tres hace difícil consolidar el hábito y el estímulo se diluye; más de cinco sin experiencia previa suele llevar a fatiga acumulada y abandono. La rutina de este artículo propone cuatro días de trabajo, uno de descanso activo y dos de descanso completo, que es una distribución sostenible para empezar." },
      { q: "¿Se puede ganar músculo sin pesas?", a: "Sí, sobre todo en los primeros meses, cuando el cuerpo responde con rapidez a cualquier estímulo nuevo. La hipertrofia depende de tensión mecánica, volumen y progresión, y el peso corporal puede aportar los tres si se manejan bien las variantes y las repeticiones. El límite aparece más adelante: llega un punto en el que resulta difícil seguir aumentando la dificultad solo con el propio cuerpo, y ahí la resistencia externa (bandas o mancuernas) pasa de opcional a necesaria." },
      { q: "¿Cuánto tiempo tarda en notarse el entrenamiento en casa?", a: "Las primeras mejoras son neuronales y se notan pronto: en dos o tres semanas harás más repeticiones con mejor técnica, aunque el espejo no muestre nada todavía. Los cambios visibles en composición corporal suelen empezar a apreciarse entre la cuarta y la octava semana, siempre que la alimentación acompañe. Conviene medir progreso por repeticiones completadas y por cómo sienta la ropa, no solo por la báscula." },
      { q: "¿Qué es mejor: HIIT o entrenamiento de fuerza en casa?", a: "Resuelven objetivos distintos y no son excluyentes. El HIIT genera un gasto calórico alto en poco tiempo y mejora la capacidad cardiovascular; el entrenamiento de fuerza construye y preserva masa muscular, que es lo que sostiene el metabolismo a largo plazo. Si el objetivo es perder grasa manteniendo músculo, la combinación de ambos supera claramente a cualquiera de los dos por separado. Si solo puedes elegir uno y partes de cero, empieza por la fuerza." },
    ],
  },

  "mancuernas-ajustables-merece-pena": {
    intro: "Las mancuernas ajustables prometen sustituir una estantería entera de hierro por un solo par, y el argumento es real, pero el precio de entrada hace dudar con razón. Este análisis responde a la pregunta de forma honesta: no hay una respuesta universal, hay dos variables que deciden por ti. Cuánto espacio tienes y durante cuánto tiempo piensas seguir entrenando. Según cómo respondas a esas dos, la compra correcta cambia por completo.",
    sections: [
      {
        heading: "Cuándo SÍ merece la pena una mancuerna ajustable",
        body: "Hay tres escenarios donde la inversión se justifica sin discusión. El primero es la progresión: si vas a entrenar durante años, necesitarás pesos cada vez mayores, y comprar pares fijos sucesivos acaba costando más que un ajustable y llenando la casa de hierro que ya no usas. El segundo es el espacio: un par de ajustables ocupa lo que un par fijo y cubre el rango de quince, algo determinante en un piso. El tercero es la variedad: si entrenas cuerpo completo, necesitas cargas distintas para press de hombro y para remo o sentadilla, y cambiar de peso en segundos es lo que permite encadenar ejercicios sin romper el ritmo de la sesión. Si además quieres press inclinado, remo con apoyo o sentadilla búlgara, súmales un banco; lo explicamos en [la guía para elegir banco de pesas](/blog/banco-de-pesas-casa-como-elegir).",
      },
      {
        heading: "Cuándo NO merece la pena",
        body: "También hay casos claros en contra. Si vas a usar siempre el mismo peso, para un circuito fijo o para rehabilitación, estás pagando un mecanismo que no aprovechas: un par fijo cuesta una fracción. Si tu entrenamiento es funcional, con swings, cargadas o movimientos balísticos, las ajustables no son la herramienta: no se pueden soltar contra el suelo sin dañar el mecanismo y su forma no acompaña esos gestos; ahí la kettlebell es superior. Y si tu presupuesto es ajustado, la comparación ni siquiera se plantea: es mejor un par de mancuernas fijas de calidad que un ajustable barato con un sistema de bloqueo en el que no confiarías con carga alta sobre la cara.",
      },
      {
        heading: "LULLAX NEO36: para quien quiere crecer a largo plazo",
        body: "Son las ajustables premium del catálogo y su planteamiento va más allá del rango de peso. Cubren de 2,5 a 36 kg por mancuerna en 14 posiciones, de modo que el par equivale a quince juegos de mancuernas tradicionales. El detalle que las diferencia del resto: al seleccionar un peso inferior al máximo, la mancuerna reduce su longitud física, lo que mejora la maniobrabilidad en ejercicios de brazo donde una mancuerna larga estorba. Incluyen base de almacenamiento. A favor: 36 kg por mano dan margen de progresión para años, el cambio de peso es rápido y la construcción es sólida. En contra: su precio, de gama alta, es una barrera de entrada real, y para un usuario avanzado con años de fuerza acumulados, 36 kg pueden acabar quedándose cortos en tirón.",
        productSlug: "lullax-neo36-mancuernas-ajustables",
      },
      {
        heading: "ManiBoom 15 kg: la entrada equilibrada",
        body: "Si las NEO36 son la inversión a largo plazo, las ManiBoom son la puerta de entrada sensata. Su diseño hexagonal evita que rueden por el suelo, un detalle práctico que se agradece cada sesión y que las mancuernas cilíndricas no resuelven. El sistema es de discos con cierre de seguridad, e incluyen una barra que permite unir ambas mancuernas y convertirlas en barra larga, ampliando el repertorio a press de banca, remo con barra o sentadilla frontal. Las empuñaduras son antideslizantes. A favor: con un precio de gama de entrada cubren la mayoría de ejercicios de un principiante o intermedio, y el 2 en 1 con barra multiplica opciones. En contra: 15 kg por mancuerna es un techo que se alcanza antes de lo que parece en ejercicios de pierna y espalda, y cambiar discos manualmente lleva su tiempo.",
        productSlug: "maniboom-mancuernas-hexagonales-15kg",
      },
      {
        heading: "JOWY Kettlebell 16 kg: para entrenamiento funcional",
        body: "La kettlebell no compite con las mancuernas: hace otra cosa. Su centro de gravedad desplazado respecto al asa es justo lo que permite los movimientos balísticos (swing, snatch, clean) que ninguna mancuerna reproduce bien, y esos gestos trabajan la cadena posterior y el sistema cardiovascular a la vez. Los 16 kg son el peso de entrada estándar para hombres adultos y un peso de trabajo sólido para mujeres con algo de experiencia. Esta es de PVC relleno de arena de acero, lo que significa que no daña el suelo al apoyarla, una diferencia importante frente al hierro fundido si entrenas en casa sin plataforma. A favor: precio de gama de entrada, no marca el parquet y abre toda la familia de ejercicios funcionales. En contra: un solo peso fijo, y su volumen es mayor que el de una kettlebell de hierro equivalente.",
        productSlug: "jowy-kettlebell-pvc-16kg",
      },
    ],
    comparison: {
      headers: ["Criterio", "LULLAX NEO36", "ManiBoom 15 kg", "JOWY Kettlebell 16 kg"],
      rows: [
        ["Peso máximo", "36 kg por mancuerna (14 posiciones)", "15 kg por mancuerna", "16 kg fijo"],
        ["Tipo", "Ajustable de selección rápida", "Ajustable por discos, hexagonal", "Kettlebell de PVC"],
        ["Mejor ejercicio", "Press y remo con progresión", "Curl, press y remo con barra 2 en 1", "Swing, goblet squat, turkish get-up"],
        ["Para quién", "Progresión a años vista", "Empezar sin gastar de más", "Entrenamiento funcional y cardio"],
      ],
    },
    conclusion: "Si vas a entrenar de forma sostenida durante años y el espacio manda, las LULLAX NEO36 son la compra que no repetirás: 36 kg por mano cubren prácticamente cualquier progresión doméstica. Si estás empezando y no quieres hacer una inversión de gama alta en un hábito sin consolidar, las ManiBoom, de gama de entrada, hacen el trabajo y la barra 2 en 1 añade recorrido. Y si lo que buscas es entrenamiento funcional y acondicionamiento, la kettlebell JOWY no es una alternativa a las anteriores sino un complemento: muchos home gyms acaban teniendo ambas cosas.",
    faqs: [
      { q: "¿Qué peso de mancuernas es bueno para empezar?", a: "Para una persona adulta sin experiencia previa, un rango de 5 a 10 kg por mancuerna cubre la mayoría de ejercicios de tren superior las primeras semanas, y de 10 a 15 kg para tren inferior y espalda. La referencia práctica no es un número absoluto sino la técnica: el peso correcto es el que te permite completar todas las repeticiones de la última serie con buena forma y algo de margen. Si la técnica se rompe antes de terminar, sobra peso." },
      { q: "¿Es mejor kettlebell o mancuernas para quemar grasa?", a: "La kettlebell tiene ventaja en gasto calórico por sesión porque sus movimientos balísticos implican todo el cuerpo y elevan la frecuencia cardíaca de forma sostenida: un circuito de swings se parece más a un HIIT que a una serie de fuerza. Las mancuernas son superiores para construir y mantener masa muscular con trabajo analítico. Como la masa muscular es lo que sostiene el metabolismo a largo plazo, la respuesta útil vuelve a ser la combinación de ambas." },
      { q: "¿Cuánto duran las mancuernas ajustables?", a: "Con uso doméstico y cuidado razonable, muchos años. El punto débil no es el hierro sino el mecanismo de selección, y su enemigo número uno es soltarlas contra el suelo: están diseñadas para posarse, no para dejarse caer. Conviene revisar periódicamente que el sistema de bloqueo encaja con firmeza antes de cada serie, sobre todo en ejercicios por encima de la cabeza." },
      { q: "¿Se pueden hacer sentadillas con mancuernas en casa?", a: "Sí, y son uno de los ejercicios donde mejor rinden. La sentadilla goblet, sujetando una mancuerna vertical contra el pecho, es especialmente recomendable para principiantes porque la posición del peso ayuda a mantener el torso erguido y corrige la técnica de forma natural. También funcionan bien las sentadillas búlgaras con una mancuerna en cada mano. La limitación aparece cuando tus piernas son lo bastante fuertes como para necesitar más carga de la que puedes sostener con las manos." },
    ],
  },

  "proteina-whey-guia-completa": {
    intro: "La proteína whey es uno de los suplementos deportivos más conocidos y también de los más rodeados de mitos, desde el supuesto daño renal hasta la obsesión con la ventana anabólica. Esta guía reúne lo que respalda la evidencia científica actual para que decidas con criterio si la necesitas y cuál comprar. Como con cualquier suplemento, consulta con tu médico o con un dietista-nutricionista antes de incorporarla, especialmente si tienes alguna patología previa.",
    sections: [
      {
        heading: "Qué es la proteína whey y de dónde viene",
        body: "La proteína whey (suero de leche) es un subproducto de la fabricación del queso. Cuando la leche se corta, el líquido sobrante contiene proteínas de alto valor biológico que se filtran, concentran y secan hasta obtener el polvo. Existen tres formas principales. El concentrado ronda el 70-80 % de proteína y conserva algo de lactosa y grasa. El aislado supera el 90 % y elimina casi toda la lactosa, lo que lo hace apto para la mayoría de intolerantes. El hidrolizado está predigerido para una absorción más rápida, una ventaja marginal que rara vez justifica su precio. Para la inmensa mayoría de personas, un buen concentrado cumple exactamente el mismo objetivo que una fórmula más cara.",
      },
      {
        heading: "Optimum Nutrition Gold Standard: la referencia del mercado",
        body: "Lleva más de tres décadas siendo el estándar contra el que se comparan las demás, y no por casualidad. Su fórmula combina concentrado y aislado de suero, con el aislado como ingrediente principal, lo que da un perfil completo de aminoácidos con BCAA y glutamina naturalmente presentes. Aporta 24 g de proteína por servicio y el bote de 2,26 kg rinde 73 servicios. El punto que más se valora en el uso diario es que se disuelve sin grumos en agua, algo que muchas proteínas más baratas no consiguen y que determina si acabas tomándola o no. Está certificada por Informed Choice, el programa de análisis antidopaje que verifica la ausencia de sustancias prohibidas, un dato relevante si compites en federación.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
      {
        heading: "Myprotein Impact Whey: la mejor relación calidad-precio",
        body: "Myprotein hizo accesible la proteína de calidad en España y su Impact Whey sigue siendo la referencia en la relación entre precio y calidad. Aporta 21 g de proteína por servicio en un formato de 1 kg que rinde 40 raciones, es baja en grasa y carbohidratos, y está disponible en múltiples sabores, de los que el de galletas y crema es uno de los más populares. Es un concentrado, no un aislado: la diferencia práctica está en que conserva algo más de lactosa, así que si tienes intolerancia notable te sentará mejor un aislado. A cambio, el coste por kilo es sensiblemente inferior al de las opciones premium, lo que la convierte en la entrada lógica para quien empieza a suplementarse.",
        productSlug: "myprotein-impact-whey-1kg-galletas",
      },
    ],
    comparison: {
      headers: ["Característica", "ON Gold Standard", "Myprotein Impact Whey"],
      rows: [
        ["Proteína por servicio", "24 g", "21 g"],
        ["Servicios por envase", "73", "40"],
        ["Tipo de whey", "Concentrado + aislado", "Concentrado"],
        ["Lactosa", "Contiene", "Contiene"],
        ["Certificación antidopaje", "Informed Choice", "No especificada en ficha"],
        ["Mejor para", "Calidad y certificación", "Máximo ahorro por servicio"],
      ],
    },
    conclusion: "Para la mayoría de personas, Myprotein Impact Whey ofrece la mejor relación calidad-precio y cumple de sobra el objetivo de completar la ingesta proteica diaria. Si compites en federación y necesitas certificación antidopaje, o simplemente valoras el historial y la disolución sin grumos, Optimum Nutrition Gold Standard justifica su precio superior. Lo esencial no cambia con la marca: ningún suplemento sustituye a una dieta equilibrada, y la proteína en polvo solo tiene sentido si no llegas a tu objetivo diario con comida real.",
    conclusionHeading: "¿Qué proteína elegir entonces?",
    faqsHeading: "Dudas frecuentes sobre la proteína whey",
    sources: [
      { label: "International Society of Sports Nutrition — Position Stand: Protein and Exercise", url: "https://link.springer.com/article/10.1186/s12970-017-0177-8" },
    ],
    faqs: [
      { q: "¿La proteína whey engorda?", a: "No por sí sola. La proteína whey es proteína en polvo: 1 g aporta 4 kcal, igual que la de cualquier alimento. El peso se gana o se pierde según el balance calórico total del día. Integrada en una dieta equilibrada no engorda; si la añades por encima de las calorías que necesitas, sumará como sumaría cualquier otro alimento." },
      { q: "¿La proteína daña los riñones?", a: "En personas sanas, la evidencia acumulada durante décadas no ha encontrado relación entre una ingesta alta de proteína y daño renal. La situación es distinta en personas con enfermedad renal previa, donde sí suele estar indicado limitar la ingesta proteica bajo control médico. Si tienes cualquier patología renal o dudas sobre tu función renal, consulta con tu médico antes de suplementarte." },
      { q: "¿Necesito tomar proteína justo después de entrenar?", a: "La llamada ventana anabólica es bastante más amplia de lo que se creía: se habla de varias horas, no de treinta minutos. Lo que determina la síntesis muscular es la ingesta proteica total del día repartida de forma razonable, no el minuto exacto del batido. Tomarla después de entrenar es cómodo y funciona, pero no es imprescindible si ya alcanzas tu objetivo diario con comida." },
      { q: "¿Cuánta proteína necesito al día si entreno?", a: "La evidencia actual sitúa el rango óptimo entre 1,6 y 2,2 g de proteína por kilo de peso corporal al día para personas que entrenan con el objetivo de ganar o mantener masa muscular. Para alguien de 70 kg son entre 112 y 154 g diarios. Si llegas a esa cifra con comida, no necesitas suplemento; si no llegas, el batido es una forma práctica y económica de completar." },
      { q: "¿Los veganos pueden tomar proteína whey?", a: "No, porque procede del suero de la leche y es de origen animal. Las alternativas vegetales son perfectamente válidas: la proteína de guisante tiene un perfil de aminoácidos notablemente completo, y las mezclas de guisante con arroz cubren muy bien las carencias de cada una por separado. La proteína de soja es otra opción con perfil completo." },
    ],
  },

  "yoga-en-casa-principiantes": {
    intro: "Para empezar a practicar yoga en casa no hacen falta ni un estudio ni una clase presencial: bastan unos dos metros cuadrados de suelo libre, una esterilla y algo de constancia. El yoga combina movimiento, respiración y atención en una misma práctica, y por eso mejora a la vez flexibilidad, fuerza, equilibrio y gestión del estrés. Esta guía explica qué esterilla necesitas realmente, en qué fijarte al comprarla y con qué diez posturas conviene empezar.",
    sections: [
      {
        heading: "¿Qué esterilla necesitas para yoga en casa?",
        body: "Cuatro criterios deciden la compra. El grosor: entre 4 y 6 mm es el rango estándar para yoga, porque amortigua sin comprometer la estabilidad; por encima de 8 mm gana comodidad en trabajo de suelo pero se vuelve inestable en posturas de equilibrio como el árbol. El material: el TPE es ligero, no lleva PVC ni látex y resulta más ecológico que el PVC tradicional, que a cambio dura más y agarra algo mejor con sudor. Las medidas: 183 × 61 cm es el estándar y cubre a la mayoría de personas; si mides más de 1,80 m, comprueba que la longitud te sirva. Y la adherencia: que sea antideslizante por ambas caras importa tanto como el grosor, porque una esterilla que se desplaza sobre el parquet arruina cualquier secuencia.",
      },
      {
        heading: "La Mente Es Maravillosa: la más completa por precio",
        body: "Es una esterilla muy conocida en su categoría y su argumento es el conjunto, no una característica aislada. Mide 183 × 61 cm en TPE con certificación SGS, que acredita la ausencia de PVC, PER y sustancias tóxicas, un dato relevante si vas a pasar horas con la cara a centímetros del material. Es antideslizante por ambas caras y de alta densidad, lo que reduce el desgarro con el uso continuado. Lo que la distingue es lo que incluye: bolsa de transporte, correa de hombro y un e-book de ejercicios en español, algo poco habitual en su gama. A favor: el paquete completo y la certificación del material. En contra: su ficha no especifica el grosor, así que si buscas una amortiguación concreta es un dato que tendrás que confirmar.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "TOPLUS 6 mm: la más gruesa y con grosor confirmado",
        body: "La TOPLUS juega la carta contraria: menos accesorios y más especificación técnica. Sus 6 mm de TPE en estructura de doble capa están en el límite superior del rango recomendado para yoga, lo que la hace especialmente cómoda para posturas de rodillas y trabajo de suelo sobre superficies duras sin llegar al exceso de las esterillas de 10 mm. La textura antideslizante es patentada y mantiene el agarre incluso con sudor, algo que importa si practicas estilos dinámicos como vinyasa. Está libre de PVC, látex, ftalatos y químicos tóxicos, e incluye correa de hombro. A favor: 6 mm confirmados, doble capa y buen agarre en práctica intensa. En contra: cuesta prácticamente lo mismo que la anterior sin incluir bolsa ni e-book, y el grosor puede resultar excesivo para quien priorice el equilibrio.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "Diez posturas básicas para empezar",
        body: "Montaña (mountain / tadasana): la postura de referencia, de pie, para alinear el cuerpo y encontrar la respiración. Guerrero I (warrior I / virabhadrasana I): fuerza de piernas y apertura de cadera y pecho. Árbol (tree / vrksasana): equilibrio y concentración sobre una pierna. Perro boca abajo (downward dog / adho mukha svanasana): estira toda la cadena posterior y fortalece hombros. Cobra (cobra / bhujangasana): extensión suave de columna, ideal tras horas sentado. Postura del niño (child's pose / balasana): descanso activo y alargamiento lumbar, la postura a la que volver siempre que necesites parar. Gato-vaca (cat-cow / marjaryasana-bitilasana): moviliza la columna vértebra a vértebra y es el mejor calentamiento posible. Mariposa (butterfly / baddha konasana): apertura de cadera e ingles sentado. Torsión sentada (seated twist / ardha matsyendrasana): rotación de columna y masaje abdominal. Savasana: tumbado, inmóvil, cinco minutos de cierre; parece la más fácil y es la que más se salta, aunque es donde se integra todo el trabajo anterior.",
      },
    ],
    comparison: {
      headers: ["Criterio", "La Mente Es Maravillosa", "TOPLUS 6 mm", "Qué valorar"],
      rows: [
        ["Grosor", "No especificado en ficha", "6 mm", "4-6 mm para yoga; más de 8 resta estabilidad"],
        ["Material", "TPE certificado SGS", "TPE de doble capa", "TPE: ligero, sin PVC ni látex"],
        ["Extras", "Bolsa + correa + e-book", "Correa de hombro", "La bolsa importa si la transportas"],
        ["Mejor para", "Empezar con todo incluido", "Suelo duro y práctica dinámica", "—"],
      ],
    },
    conclusion: "Están en la misma gama de precio y ninguna es mala compra. La de La Mente Es Maravillosa gana si valoras llevarte el conjunto resuelto: bolsa, correa y guía de ejercicios en español. La TOPLUS gana si te importa saber exactamente qué grosor estás comprando y vas a practicar sobre suelo duro o con estilos que hacen sudar. Lo que no conviene es empezar sin esterilla: practicar sobre parquet o baldosa hace incómodas justo las posturas de suelo que más benefician a un principiante.",
    faqs: [
      { q: "¿Cuánto dura una sesión de yoga para principiantes?", a: "Entre 20 y 30 minutos es un buen punto de partida: suficiente para trabajar de verdad y lo bastante corto como para no convertirse en una barrera los días de poca motivación. Una estructura que funciona: cinco minutos de respiración y movilidad, quince o veinte de secuencia con las posturas básicas y cinco de savasana. Con el tiempo, las sesiones de 45 a 60 minutos llegan solas." },
      { q: "¿Necesito ser flexible para hacer yoga?", a: "No, y es probablemente el malentendido más extendido. La flexibilidad es un resultado de la práctica, no un requisito para empezar; esperar a ser flexible para hacer yoga es como esperar a estar en forma para empezar a entrenar. Todas las posturas admiten variantes adaptadas, y elementos como un bloque o una correa permiten ejecutar correctamente cualquier postura desde el primer día." },
      { q: "¿Cuántas veces a la semana practicar yoga?", a: "Tres o cuatro sesiones semanales producen mejoras claras en flexibilidad, fuerza y postura en pocas semanas. Dicho eso, el yoga es de las prácticas que mejor toleran la frecuencia diaria si las sesiones son suaves: quince minutos cada mañana rinden más que una sesión larga y aislada el domingo. La regularidad pesa más que la duración." },
      { q: "¿Qué diferencia hay entre yoga y pilates?", a: "Comparten el trabajo cuerpo-mente, la esterilla y la atención a la respiración, pero tienen orígenes y objetivos distintos. El yoga es una práctica milenaria de raíz filosófica, con gran variedad de estilos y más énfasis en flexibilidad, equilibrio y componente meditativo. El pilates es un método del siglo XX centrado en el fortalecimiento del core y la corrección postural. Para ganar flexibilidad y gestionar el estrés, yoga; para reforzar el centro y trabajar la postura, pilates." },
    ],
  },

  "perder-peso-ejercicio-casa": {
    intro: "Perder peso requiere un déficit calórico sostenido y ejercicio regular, y ninguna de las dos cosas exige un gimnasio caro ni dos horas al día. Con el equipamiento adecuado y un plan estructurado se puede perder grasa de forma eficiente desde casa. Este plan de ocho semanas combina cardio y fuerza deliberadamente: el cardio maximiza el gasto durante la sesión y la fuerza preserva la masa muscular, que es lo que evita que el metabolismo se hunda a mitad del proceso.",
    sections: [
      {
        heading: "La ciencia de la pérdida de peso con ejercicio",
        body: "El ejercicio contribuye por dos vías. La directa: quema calorías durante la actividad. La indirecta, y más importante a largo plazo: el entrenamiento de fuerza aumenta la masa muscular, y el músculo consume más energía en reposo que la grasa, de modo que eleva el gasto basal las veinticuatro horas del día. Por eso la combinación de cardio y fuerza supera de forma consistente al cardio aislado en los estudios sobre composición corporal. Un déficit de 300 a 500 kcal diarias produce una pérdida sostenible de entre 0,5 y 1 kg por semana; déficits mayores aceleran la báscula a corto plazo pero sacrifican músculo y son mucho más difíciles de mantener.",
      },
      {
        heading: "Semanas 1-4: base cardiovascular y técnica",
        body: "El primer bloque construye el hábito, no el resultado. Tres sesiones semanales de 30 minutos de cardio a intensidad moderada, entendiendo por moderada aquella en la que aún puedes mantener una conversación, más dos días de fuerza con peso corporal. Una cinta plegable resuelve bien esta fase porque elimina la variable meteorológica y la del horario: la WalkingPad R1 Pro permite caminar a 6 km/h bajo el escritorio o trotar hasta 10 km/h cuando toca sesión, y al no necesitar montaje está operativa desde el primer día. El objetivo de estas cuatro semanas es llegar a la quinta sin molestias articulares y con la rutina ya instalada en el calendario. Si tienes molestias de rodilla o mucho peso que perder, una [elíptica para casa](/blog/mejor-eliptica-casa-2025) permite hacer el mismo cardio sin impacto, y una [máquina de remo](/blog/maquina-de-remo-casa-como-elegir) también, con más trabajo de espalda y brazos.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "Semanas 5-8: intensificación con HIIT",
        body: "El segundo bloque sube la intensidad. Dos sesiones semanales de HIIT de 20 minutos en formato de intervalos (un minuto fuerte, un minuto de recuperación), una sesión de cardio continuo de 40 minutos y tres días de fuerza. La bicicleta estática es la herramienta ideal para el HIIT doméstico porque permite cambiar de intensidad al instante y sin impacto articular, algo que la carrera no ofrece: una bicicleta con resistencia magnética y seguimiento por app como la MERACH facilita controlar los intervalos y registrar la progresión, que es justo lo que sostiene la motivación en esta fase.",
        productSlug: "merach-bicicleta-plegable-resistencia-magnetica",
      },
      {
        heading: "Añadir resistencia sin llenar la casa de hierro",
        body: "A partir de la quinta semana el trabajo de fuerza necesita más estímulo del que da el peso corporal, y no hace falta montar un gimnasio para conseguirlo. Un set de bandas elásticas con varios niveles de resistencia cubre press, remo, sentadilla y trabajo de glúteo, se guarda en un cajón y permite además añadir resistencia a los circuitos de HIIT sin aumentar el impacto sobre las articulaciones, algo especialmente relevante si partes de un peso elevado. Es la forma más económica de introducir carga progresiva en un plan de pérdida de peso doméstico.",
        productSlug: "fokky-bandas-elasticas-set-4-tpe",
      },
    ],
    plan: [
      {
        week: "Semanas 1-4: base",
        description: "5 días de actividad y 2 de descanso. Intensidad moderada, prioridad a la técnica.",
        sessions: [
          "Lunes: cardio 30 min (cinta a 6-9 km/h o bicicleta a nivel medio)",
          "Martes: fuerza — sentadillas, flexiones, zancadas y plancha",
          "Miércoles: cardio 30 min a ritmo constante",
          "Jueves: descanso activo — estiramientos o yoga suave",
          "Viernes: fuerza — circuito de peso corporal",
          "Sábado: cardio 30 min",
          "Domingo: descanso completo",
        ],
      },
      {
        week: "Semanas 5-8: intensificación",
        description: "5-6 días. Se añaden HIIT y resistencia con bandas elásticas.",
        sessions: [
          "Lunes: HIIT 20 min en bicicleta (1 min fuerte / 1 min recuperación)",
          "Martes: fuerza con bandas — press, remo, curl y sentadilla",
          "Miércoles: cardio continuo 40 min a intensidad media",
          "Jueves: fuerza con bandas o kettlebell — swing, goblet squat y press",
          "Viernes: HIIT 20 min",
          "Sábado: cardio ligero 30 min y estiramientos",
          "Domingo: descanso completo",
        ],
      },
    ],
    conclusion: "Ocho semanas con este plan producen resultados visibles si el déficit calórico acompaña, y la clave está en no abandonar la fuerza para hacer solo cardio: es el error más común y el que explica que mucha gente pierda peso y siga viéndose igual. Una cinta plegable o una bicicleta estática resuelven el cardio en casa sin depender del tiempo ni del horario, y unas bandas elásticas cubren la parte de resistencia con una inversión mínima. El ejercicio, en cualquier caso, solo funciona acompañado de una alimentación adecuada.",
    faqs: [
      { q: "¿Es mejor hacer cardio o pesas para perder peso?", a: "La combinación supera a cualquiera de los dos por separado, y la evidencia es bastante consistente en esto. El cardio quema más calorías durante la sesión; la fuerza aumenta el gasto en reposo al construir músculo y, sobre todo, evita que pierdas masa muscular junto con la grasa. Si haces solo cardio en déficit, una parte de lo que pierdes será músculo, y eso hace más difícil mantener el resultado después." },
      { q: "¿Cuánto tiempo lleva perder 10 kg haciendo ejercicio en casa?", a: "Con un déficit de 400 a 500 kcal diarias combinando ejercicio y ajuste de la dieta, la pérdida sostenible ronda los 0,5-1 kg por semana, de modo que 10 kg suponen entre diez y veinte semanas. El ritmo varía según el punto de partida: quien parte de un peso más alto suele perder más rápido al principio. Desconfía de cualquier plan que prometa esa cifra en cuatro semanas." },
      { q: "¿A qué hora es mejor hacer ejercicio para perder peso?", a: "A la hora en la que vayas a hacerlo de forma consistente. El entrenamiento en ayunas puede aumentar ligeramente la oxidación de grasas durante la sesión, pero la diferencia en pérdida de grasa a medio plazo es prácticamente irrelevante frente al balance calórico total. Elige el hueco que puedas sostener durante meses y olvida la optimización horaria." },
      { q: "¿Necesito seguir una dieta específica con este plan?", a: "No hace falta una dieta restrictiva, pero sí controlar el balance calórico. Un déficit moderado de 300 a 500 kcal sobre tu gasto diario, con prioridad a la proteína (entre 1,6 y 2 g por kilo de peso) para preservar músculo, y con verduras, fruta y carbohidratos complejos como base. Las dietas muy restrictivas producen pérdidas rápidas que se recuperan igual de rápido." },
      { q: "¿Es normal que las primeras semanas no baje el peso en la báscula?", a: "Sí, y es una de las razones más frecuentes de abandono temprano. Al empezar a entrenar, el músculo almacena más glucógeno y el glucógeno retiene agua, así que puedes estar perdiendo grasa mientras la báscula no se mueve o incluso sube. Mide también el contorno de cintura y observa cómo te queda la ropa: son mejores indicadores que el peso durante las primeras semanas." },
    ],
  },

  "creatina-para-que-sirve": {
    intro: "La creatina monohidrato es el suplemento deportivo con más respaldo científico que existe. Con centenares de estudios publicados y décadas de uso documentado, es de los pocos que los organismos científicos del ámbito deportivo recomiendan sin reservas para el rendimiento en esfuerzos de alta intensidad. Aun así, sigue arrastrando mitos que no se sostienen. Esta guía separa lo que dice la evidencia de lo que dice el marketing. Consulta con tu médico antes de incorporar cualquier suplemento, especialmente si tienes alguna patología previa.",
    sections: [
      {
        heading: "Qué es la creatina y cómo funciona",
        body: "La creatina es un compuesto que el propio cuerpo produce en hígado, riñones y páncreas a partir de tres aminoácidos: arginina, glicina y metionina. Se almacena sobre todo en el músculo en forma de fosfocreatina, que actúa como reserva rápida para regenerar ATP, la moneda energética de la célula, durante esfuerzos máximos de entre cinco y treinta segundos. Suplementarse satura esos depósitos por encima del nivel que se alcanza solo con la dieta, y esa saturación se traduce en poder hacer una o dos repeticiones más por serie, o mantener la potencia en el último sprint. No es un efecto espectacular sesión a sesión, pero acumulado en meses de entrenamiento produce una diferencia real en fuerza y masa muscular.",
      },
      {
        heading: "Myprotein Creatina Monohidrato: monohidrato puro sin adornos",
        body: "El monohidrato es la forma más estudiada, la más barata y la más eficaz, y ninguna de las variantes que se venden como avanzadas ha demostrado superarlo. La opción de Myprotein es monohidrato 100 % puro sin sabor, lo que permite mezclarla con agua, leche o el batido de proteína sin alterarlo. El envase de 250 gramos rinde unos 83 servicios de 3 gramos, es decir, cerca de tres meses de uso continuado, lo que la convierte en uno de los suplementos con menor coste por uso. A favor: pureza, precio y que no hay que confiar en ninguna promesa de formulación exótica. En contra: al no tener sabor requiere mezclarla con algo, y conviene remover bien porque no se disuelve del todo en agua fría.",
        productSlug: "myprotein-creatina-monohidrato-250g",
      },
      {
        heading: "Protocolo: carga frente a mantenimiento",
        body: "Existen dos formas de empezar. Con carga: 20 gramos diarios repartidos en cuatro tomas durante cinco a siete días, y después 3-5 gramos diarios de mantenimiento. Sin carga: 3-5 gramos diarios desde el primer día. La diferencia está solo en la velocidad de saturación de los depósitos musculares, una semana frente a tres o cuatro. El nivel final alcanzado es idéntico con ambos protocolos, y la fase de carga es la que concentra las molestias digestivas que algunas personas refieren. Para la inmensa mayoría, el protocolo sin carga es más práctico, mejor tolerado y desperdicia menos producto.",
      },
      {
        heading: "Creatina y proteína: cómo se complementan",
        body: "Son suplementos con funciones distintas que se llevan bien. La creatina mejora el rendimiento durante el entrenamiento, permitiendo un estímulo mayor; la proteína aporta el material con el que el músculo se reconstruye después. Ninguna sustituye a la otra y ninguna sustituye a la comida. En la práctica, mezclar los 3 gramos de creatina en el batido de proteína posterior al entrenamiento resuelve las dos tomas de una vez, y la presencia de carbohidratos y proteína favorece ligeramente el transporte de creatina al músculo por la respuesta de insulina. Si solo vas a tomar uno de los dos y tu dieta ya cubre la proteína, la creatina es el que más rendimiento aporta en relación con lo que cuesta.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
    ],
    comparison: {
      headers: ["Característica", "Monohidrato", "Creatina HCL", "Buffered (Kre-Alkalyn)"],
      rows: [
        ["Evidencia científica", "Muy alta, centenares de estudios", "Limitada", "Limitada"],
        ["Eficacia demostrada", "Sí", "Similar o inferior", "Similar"],
        ["Retención de agua", "Ligera e intramuscular", "Menor", "Menor"],
        ["Requiere fase de carga", "Opcional", "No", "No"],
        ["Veredicto", "La única necesaria", "No justifica el precio", "No justifica el precio"],
      ],
    },
    conclusion: "La creatina monohidrato pura es todo lo que necesitas: cualquier otra forma es más cara sin ofrecer una ventaja demostrada. De 3 a 5 gramos al día, de forma constante y sin ciclar, con la comida o dentro del batido posterior al entrenamiento. Combinada con un plan de fuerza bien estructurado y una ingesta proteica suficiente, es el suplemento con mejor relación entre evidencia científica, seguridad y precio del mercado.",
    conclusionHeading: "Lo que debes recordar sobre la creatina",
    faqsHeading: "Preguntas sobre la creatina",
    sources: [
      { label: "International Society of Sports Nutrition — Position Stand: safety and efficacy of creatine supplementation", url: "https://link.springer.com/article/10.1186/s12970-017-0173-z" },
    ],
    faqs: [
      { q: "¿La creatina retiene líquidos y hace parecer hinchado?", a: "La creatina produce retención de agua intramuscular, es decir, dentro de la célula muscular y no bajo la piel. Eso puede suponer uno o dos kilos de peso en agua durante los primeros días, pero el efecto visual es de músculo más lleno, no de hinchazón. La retención subcutánea que da aspecto blando es un efecto de otras causas y no está documentada como consecuencia de la creatina." },
      { q: "¿La creatina es solo para hombres que quieren ganar volumen?", a: "No. Los beneficios están documentados en hombres y mujeres, en jóvenes y en personas mayores. En mujeres, mejora igualmente el rendimiento en esfuerzos de alta intensidad sin producir el aumento de volumen que se teme, porque el perfil hormonal es distinto. En personas mayores, la investigación apunta además a beneficios en el mantenimiento de masa muscular y en función cognitiva." },
      { q: "¿Cuándo veré resultados con creatina?", a: "El efecto de llenado muscular se aprecia en pocos días. Las mejoras de fuerza y potencia empiezan a notarse entre la primera y la segunda semana con protocolo de carga, o hacia la tercera o cuarta sin carga. Los resultados en masa muscular son consecuencia de meses de entrenamiento con ese rendimiento extra, no de la creatina en sí: sin entrenar, no hay efecto." },
      { q: "¿Hay que ciclar la creatina o hacer descansos?", a: "No existe evidencia que respalde la necesidad de ciclarla. Puede tomarse de forma continuada con seguridad, y así lo recogen las revisiones sobre el tema. Interrumpir solo consigue que pierdas la saturación muscular y que tardes varias semanas en recuperarla, sin ningún beneficio a cambio." },
      { q: "¿Con qué tomar la creatina para mejor absorción?", a: "Con agua y, si es posible, junto a una comida o bebida que contenga carbohidratos, porque la respuesta de insulina favorece el transporte de creatina al músculo. La opción más cómoda es mezclarla en el batido posterior al entrenamiento o tomarla con una de las comidas principales. Al no tener sabor, el monohidrato se integra en cualquier bebida sin alterarla." },
    ],
  },

  "walkingpad-r2-vs-r1-pro": {
    intro: "La WalkingPad R2 y la R1 Pro son las dos únicas cintas plegables del mercado español que combinan calidad y precio razonable. La diferencia entre ambas es concreta y decide cuál comprar: el precio, 2 km/h y el tipo de motor. Esta guía desmonta cada diferencia para que elijas sin dudas.",
    sections: [
      {
        heading: "Motor brushless frente a motor convencional: qué significa en la práctica",
        body: "La R2 monta un motor brushless, es decir, sin escobillas. La ausencia de esas piezas de fricción se traduce en tres ventajas concretas: menos ruido de funcionamiento, menos mantenimiento a lo largo del tiempo y una vida útil más larga, porque no hay componentes que se desgasten por rozamiento. La R1 Pro usa un motor convencional de 918 W, perfectamente solvente, pero con las escobillas como punto de desgaste habitual. En una casa unifamiliar la diferencia es menor, pero en un piso, donde el ruido se transmite a los vecinos y a las propias paredes, el motor brushless de la R2 marca una diferencia real que se nota desde el primer uso.",
      },
      {
        heading: "12 km/h frente a 10 km/h: ¿importa la diferencia?",
        body: "Sobre el papel son solo 2 km/h, pero el matiz importante es otro: a 10 km/h ya vas al límite de la R1 Pro, y trabajar constantemente en el tope de cualquier máquina acelera su desgaste. La R2, con margen hasta 12 km/h, permite trotar a 9-10 km/h sin exprimir el motor. Si tu plan incluye trotar de forma regular, esa holgura es la compra correcta. Si en cambio vas a caminar o, como mucho, a hacer series cortas de mayor ritmo de forma ocasional, la R1 Pro cubre ese uso sin problema y no tiene sentido pagar por una velocidad que no vas a aprovechar.",
      },
      {
        heading: "Instalación y plegado",
        body: "Aquí la R1 Pro se toma la revancha. La R2 requiere un montaje inicial y, una vez plegada, ocupa unos 0,2 m² gracias a su sistema patentado. La R1 Pro llega lista para usar, sin montaje, se pliega 180° y trae ruedas de transporte incorporadas. Si vas a dejar la cinta fija en un sitio, el montaje de la R2 es un trámite de una sola vez y su plegado compacto gana. Pero si prevés cambiarla de sitio a menudo o guardarla tras cada sesión, la ausencia de montaje y las ruedas de la R1 Pro son una ventaja práctica que se agradece cada día.",
      },
      {
        heading: "Cuándo la R2 es la respuesta correcta",
        body: "La R2 es la elección si el silencio es una prioridad, algo casi inevitable en un piso, o si vas a trotar con cierta regularidad y quieres un motor con margen por encima de tu ritmo habitual. También si valoras la carga máxima declarada de 110 kg, un dato que la R1 Pro no publica. Es la opción más completa de las dos y su precio, más alto, se justifica precisamente por el motor brushless y los 12 km/h, que son sus dos argumentos diferenciales frente a la hermana pequeña.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "Cuándo la R1 Pro es suficiente",
        body: "La R1 Pro es la respuesta si tu uso principal es caminar, con algún trote suave ocasional, y quieres gastar algo menos y ahorrarte el montaje inicial. Su doble modo andar/correr, sus ruedas y el plegado 180° sin herramientas la convierten en la opción más cómoda de mover y guardar. Para el perfil mayoritario de comprador de cinta plegable, que la usa para sumar pasos y hacer cardio ligero en casa, la R1 Pro entrega prácticamente la misma experiencia por menos dinero.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
    ],
    comparison: {
      headers: ["Criterio", "WalkingPad R2", "WalkingPad R1 Pro"],
      rows: [
        ["Velocidad máx.", "12 km/h", "10 km/h"],
        ["Motor", "Brushless silencioso", "Convencional 918 W"],
        ["Plegado", "Patentado, 0,2 m²", "180° con ruedas"],
        ["Montaje", "Requiere montaje", "Lista para usar"],
        ["Carga máx.", "110 kg", "No publicada"],
        ["Mejor para", "Trotar regularmente", "Caminar y presupuesto ajustado"],
      ],
    },
    conclusion: "No hay una respuesta universal. La R2 es la compra correcta para quien va a trotar con regularidad o valora el silencio del motor brushless en un piso. La R1 Pro es la respuesta para quien va a usar la cinta principalmente para caminar y quiere gastar algo menos y ahorrarse el montaje inicial. Identifica cuál de esos dos usos es el tuyo y la elección deja de tener misterio.",
    faqs: [
      { q: "¿La WalkingPad R2 hace mucho ruido?", a: "El motor brushless es notablemente más silencioso que un motor convencional. Conviene recordar, además, que el ruido dominante en cualquier cinta son las pisadas, no el motor. Con una alfombrilla de amortiguación bajo la cinta se reduce la transmisión de vibración al suelo y, con ella, el ruido que llega a los vecinos de abajo." },
      { q: "¿Cuánto pesa la WalkingPad R2?", a: "La R2 pesa aproximadamente 28 kg. Es manejable para una persona, pero conviene tener claro dónde va a quedar instalada antes de desembalarla, porque moverla a menudo de una habitación a otra puede resultar incómodo si no está pensado de antemano." },
      { q: "¿Se puede usar la WalkingPad R1 Pro bajo el escritorio?", a: "Sí. Con la barandilla plegada funciona en modo andar hasta 6 km/h, lo que la hace compatible con el uso bajo un escritorio elevable o uno estándar de altura suficiente para trabajar de pie. Es una de las razones por las que este modelo es tan popular entre quienes teletrabajan." },
      { q: "¿Las WalkingPad funcionan en pisos?", a: "Sí, son las cintas más usadas en pisos precisamente por su perfil bajo y su diseño silencioso. Conviene colocar una alfombrilla de amortiguación para reducir la transmisión de vibración a la estructura del edificio, un detalle que marca la diferencia en la convivencia con los vecinos." },
    ],
  },

  "cinta-correr-plegable-piso-pequeno": {
    intro: "Vivir en un piso pequeño no significa renunciar a entrenar en casa. Significa elegir el equipamiento correcto. Una cinta de correr plegable bien elegida ocupa menos de 1 m² guardada y se puede usar en cualquier habitación con 2 metros de largo libre. Esta guía explica qué mirar antes de comprar para no acabar con un aparato que estorba más de lo que se usa.",
    sections: [
      {
        heading: "Los cuatro criterios que importan en un piso pequeño",
        body: "El primero es el tamaño plegado, que no es lo mismo que el tamaño de uso: lo que decide si la cinta cabe en tu vida es cuánto ocupa guardada, no desplegada. El segundo es el ruido, que llega por dos vías, el motor y las pisadas; las cintas de motor brushless son más silenciosas en la parte que depende del aparato. El tercero es el peso: si vas a moverla con frecuencia, superar los 30 kg se vuelve incómodo rápido. Y el cuarto es el perfil: las WalkingPad tienen un perfil muy bajo que permite guardarlas bajo una cama o un sofá, algo que una cinta convencional plegada, que queda de pie y alta, no ofrece.",
      },
      {
        heading: "Lo que NO hay que mirar",
        body: "Igual de importante es saber qué ignorar. La velocidad máxima es irrelevante si solo vas a caminar: pagar por una cinta de 18 km/h para andar a 5 es tirar el dinero. El número de programas de entrenamiento preinstalados tampoco importa si controlas la cinta desde la app, que es lo habitual en estos modelos. Y las funciones de inclinación motorizada, que encarecen y añaden volumen, sobran para un uso de caminata o trote suave. En un piso pequeño, cada característica que no vas a usar es espacio y dinero desperdiciados.",
      },
      {
        heading: "WalkingPad R2 para pisos: análisis",
        body: "La R2 es la opción más silenciosa de las dos, gracias a su motor brushless, lo que la hace especialmente adecuada para pisos con vecinos sensibles al ruido o para entrenar a última hora. Plegada ocupa unos 0,2 m², alcanza 12 km/h por si en algún momento quieres trotar, y declara una carga máxima de 110 kg. Su perfil bajo permite deslizarla bajo un mueble cuando no se usa. Es la elección si el silencio y la holgura de velocidad pesan más que el precio.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "WalkingPad R1 Pro para pisos: análisis",
        body: "La R1 Pro es la más fácil de mover y guardar: se pliega 180°, trae ruedas de transporte y llega lista para usar sin montaje, así que desde el minuto uno la puedes recolocar según la necesidad de cada día. Alcanza 10 km/h, suficiente para caminar y trotar de forma ligera, y es más económica que la R2. Para un piso donde la cinta tiene que aparecer y desaparecer constantemente entre sesiones, esa movilidad es su mayor argumento.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "Otra opción para pisos: Domyos T520 y Run500 de Decathlon",
        body: "Si las WalkingPad se te quedan cortas para correr, Decathlon tiene dos cintas plegables de su marca Domyos que también se pueden guardar en un piso, aunque ocupan y pesan más. La T520 se pliega en vertical y queda en 98 × 73 × 146 cm, con ruedas para moverla; llega a 13 km/h, con inclinación motorizada del 10 % y una superficie de 43 × 123 cm. La Run500 se pliega en horizontal y queda en 162 × 75 × 27 cm, así que cabe en huecos bajos; llega a 16 km/h y su superficie es de 45 × 130 cm. Pesan 62 y 58 kg, así que antes de comprar decide dónde se va a quedar guardada y cómo llegará hasta allí. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-t520-cinta-correr-plegable",
        productSlugs: ["domyos-run500-cinta-correr-plegable-compacta"],
      },
    ],
    comparison: {
      headers: ["Criterio", "WalkingPad R2", "WalkingPad R1 Pro"],
      rows: [
        ["Tamaño plegado", "≈0,2 m²", "Plegado 180°"],
        ["Ruido motor", "Muy bajo — brushless", "Bajo"],
        ["Peso", "≈28 kg", "Consultar ficha"],
        ["Perfil bajo", "Sí", "Sí"],
      ],
    },
    conclusion: "Para un piso pequeño, las dos WalkingPad son buenas opciones. La R1 Pro gana en facilidad de movimiento, con sus ruedas integradas y la ausencia de montaje. La R2 gana en silencio, por el motor brushless, y en carga máxima declarada. Si el ruido es tu preocupación principal, la R2. Si lo son la movilidad y el precio, la R1 Pro.",
    faqs: [
      { q: "¿Cuánto espacio necesito para usar una WalkingPad?", a: "Para usarla necesitas la superficie de la banda más al menos 1 metro libre por detrás por seguridad. El espacio de almacenamiento es mucho menor, pero el espacio de uso no cambia: es un error frecuente fijarse solo en lo compacta que queda guardada y olvidar el hueco que hace falta para caminar con seguridad." },
      { q: "¿Se puede usar una cinta de correr en un piso de alquiler?", a: "Sí, siempre que el suelo lo permita y se use con una alfombrilla de amortiguación que proteja el parquet y reduzca la vibración transmitida a los vecinos de abajo. La alfombrilla es, de hecho, el accesorio que más conflictos de convivencia evita." },
      { q: "¿Las cintas plegables duran menos que las fijas?", a: "No necesariamente. La durabilidad depende más de la calidad del motor y de la banda que del mecanismo de plegado en sí. Las WalkingPad tienen buena reputación de durabilidad en uso doméstico, que es el escenario para el que están diseñadas." },
      { q: "¿Puedo usar la cinta en el balcón?", a: "Técnicamente sí, si el balcón tiene espacio suficiente y aguanta el peso, pero no es recomendable: la exposición a la humedad y a los cambios de temperatura deteriora la banda y los componentes electrónicos con rapidez. Una cinta es un aparato de interior y conviene tratarla como tal." },
    ],
  },

  "cinta-andar-casa-bajo-escritorio": {
    intro: "Trabajar caminando lentamente no afecta a la concentración ni a la calidad del trabajo en tareas cognitivas; varios estudios lo han medido. Y sumar 5.000 pasos diarios sin salir de casa cambia por completo el balance energético de un trabajador sedentario. La cinta bajo el escritorio es la herramienta más práctica para conseguirlo, y esta guía explica cómo empezar sin que el intento acabe en frustración.",
    sections: [
      {
        heading: "A qué velocidad se trabaja en una cinta",
        body: "El rango útil está entre 1 y 3 km/h. A esa velocidad se puede escribir, leer, atender videollamadas y concentrarse sin problema, porque el gesto de caminar despacio es lo bastante automático como para no competir por la atención. Por encima de 4 km/h la cosa cambia: la concentración empieza a resentirse en tareas que requieren precisión manual, como la mecanografía rápida o el trabajo de detalle. La regla práctica es sencilla: si notas que tu escritura se degrada, baja la velocidad. El objetivo no es entrenar, es moverse mientras trabajas.",
      },
      {
        heading: "Qué escritorio necesitas",
        body: "No hace falta un escritorio elevable de gama alta. Cualquier mesa a la altura correcta funciona si la cinta tiene un perfil bajo, y las WalkingPad lo tienen. La clave es la ergonomía: la altura del escritorio debe permitir que tus codos queden a 90 grados mientras caminas, no mientras estás de pie parado, porque al caminar el cuerpo sube unos centímetros con cada paso. Si ya tienes un escritorio elevable, ajústalo a esa posición; si no, una mesa alta o un soporte para el portátil pueden resolver la altura sin una inversión grande.",
      },
      {
        heading: "WalkingPad R1 Pro: el modelo diseñado para esto",
        body: "La R1 Pro es la opción natural para el uso bajo escritorio. Su modo andar, con la barandilla plegada, llega hasta 6 km/h, y todo el rango bajo de esa escala es exactamente la velocidad ideal para trabajar caminando. Llega lista para usar sin montaje, así que puedes colocarla bajo la mesa el mismo día que llega, y sus ruedas permiten retirarla al terminar la jornada. Es una forma sencilla de empezar con el escritorio activo.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "WalkingPad R2: la opción si también quieres correr",
        body: "Si además del uso bajo escritorio quieres poder hacer sesiones de trote de verdad, la R2 cubre ambos escenarios. Llega hasta 12 km/h, de modo que sirve tanto para caminar a 2 km/h mientras trabajas como para trotar a 9-10 km/h cuando cierras el portátil. Su motor brushless mantiene el silencio en las velocidades bajas de oficina, que es donde más importa no molestar en una videollamada. Es la elección de quien no quiere dos aparatos, sino uno que valga para las dos cosas.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "Cómo empezar sin que sea incómodo",
        body: "El error más común es empezar demasiado deprisa y demasiado tiempo. Arranca con 20-30 minutos al día a 1,5-2 km/h. El cuerpo tarda unos días en acostumbrarse a la coordinación entre caminar y escribir, y forzar ese periodo solo genera frustración. En una semana, para la mayoría de las personas, la sensación pasa a ser completamente natural y dejas de notar que estás caminando. A partir de ahí puedes ir alargando las sesiones según te pida el cuerpo, alternando con ratos sentado para no cargar las piernas.",
      },
    ],
    comparison: {
      headers: ["Criterio", "R1 Pro (modo andar)", "R2"],
      rows: [
        ["Velocidad modo escritorio", "Hasta 6 km/h", "Hasta 12 km/h"],
        ["Modo exclusivo andar", "Sí — barandilla plegable", "No diferenciado"],
        ["Lista para usar", "Sí, sin montaje", "Requiere montaje"],
        ["Mejor uso combinado", "Escritorio + trote suave", "Escritorio + correr"],
      ],
    },
    conclusion: "Para usar exclusivamente bajo el escritorio, la R1 Pro es la elección más práctica y también la más económica de las dos. Si quieres también poder hacer sesiones de trote reales sin comprar un segundo aparato, la R2 cubre ambos usos sin comprometer ninguno. La pregunta que decide es si vas a correr de verdad o solo a caminar mientras trabajas.",
    faqs: [
      { q: "¿Afecta caminar a la concentración mientras se trabaja?", a: "Para tareas de lectura, reuniones y trabajo cognitivo general, no. Para tareas que requieren máxima precisión manual, como el diseño de detalle o la edición de vídeo fotograma a fotograma, conviene parar. La mayoría de los trabajos de conocimiento son perfectamente compatibles con caminar a 2 km/h, y la clave es bajar la velocidad en cuanto la tarea lo pida." },
      { q: "¿Cuántos pasos se hacen en una hora caminando a 2 km/h?", a: "Aproximadamente entre 2.000 y 2.500 pasos por hora. En una jornada laboral de 8 horas con 3 o 4 horas de uso de la cinta, se pueden sumar con facilidad entre 7.000 y 9.000 pasos sin salir de casa ni dedicar tiempo extra al ejercicio." },
      { q: "¿Se puede usar una cinta de andar con cualquier silla de escritorio?", a: "La cinta reemplaza a la silla, no se usa sentado: se usa de pie, caminando. Por eso el escritorio debe estar a la altura correcta para trabajar de pie, con los codos a 90 grados. No es un accesorio que se combine con la silla, sino una alternativa a estar sentado." },
      { q: "¿Cuánto tiempo al día es recomendable usar la cinta bajo el escritorio?", a: "Empieza con 30-60 minutos y aumenta progresivamente. Muchas personas llegan a 3 o 4 horas diarias sin molestias, pero lo importante es alternar la caminata con periodos sentado o de pie estático para no sobrecargar las piernas. No se trata de caminar toda la jornada, sino de romper el sedentarismo continuo." },
    ],
  },

  "walkingpad-opiniones-analisis": {
    intro: "WalkingPad es una de las marcas de cintas plegables más conocidas en España y sus modelos aparecen con frecuencia en listas de recomendaciones. Esta guía analiza las opiniones de los usuarios: qué elogian, qué critican y qué expectativas no se cumplen, para que compres sabiendo exactamente lo que vas a recibir.",
    sections: [
      {
        heading: "Lo que más valoran los usuarios de WalkingPad",
        body: "Cuatro elogios se repiten por encima del resto. El primero, y más frecuente, es el espacio que ahorra: para quien vive en un piso, que la cinta desaparezca bajo un mueble es el argumento decisivo. El segundo es el silencio, especialmente en la R2 con su motor brushless, que permite usarla sin molestar. El tercero es la facilidad de uso: no hay configuración compleja, se enciende y funciona, algo que se agradece frente a las cintas domésticas tradicionales llenas de menús. Y el cuarto es el diseño, estéticamente más cuidado que el de una cinta convencional, lo que ayuda a que no desentone en un salón.",
      },
      {
        heading: "Las críticas más repetidas",
        body: "Las quejas también son concretas y conviene conocerlas antes de comprar. La primera es el precio, de gama media-alta para una cinta sin inclinación motorizada ni programas avanzados. La segunda es la superficie de la banda, más estrecha y corta que la de una cinta de gimnasio, lo que puede resultar limitante para zancadas largas a alta velocidad. La tercera es la app, que funciona pero no es de las más pulidas del mercado. Y la cuarta, específica de la R1 Pro, es que no publica la carga máxima, lo que genera incertidumbre en usuarios de mayor peso que no saben si el aparato es adecuado para ellos.",
      },
      {
        heading: "WalkingPad R2: qué destacan los usuarios",
        body: "En la R2 el patrón es claro: lo que más se elogia es el silencio del motor brushless y la holgura de los 12 km/h. Los usuarios que viven en pisos la destacan de forma especial, precisamente porque el ruido es su mayor preocupación y este modelo lo resuelve mejor que ninguno de su rango. Las críticas que recibe son las generales de la marca, sobre todo el precio, más que defectos propios del modelo.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "WalkingPad R1 Pro: qué destacan los usuarios",
        body: "De la R1 Pro se destaca sobre todo la facilidad de instalación, al llegar lista para usar, y por el doble uso andar/correr, que la hace versátil. La crítica más frecuente es previsible: el tope de 10 km/h se queda corto para los usuarios que quieren correr a un ritmo real, no solo trotar. Es una queja justa, pero también una cuestión de expectativas: quien compra la R1 Pro para caminar y trotar suave rara vez la menciona como problema.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
    ],
    comparison: {
      headers: ["Aspecto", "WalkingPad R2", "WalkingPad R1 Pro"],
      rows: [
        ["Silencio", "Muy silenciosa (motor brushless)", "Silenciosa (motor convencional)"],
        ["Facilidad instalación", "Requiere montaje", "Lista para usar"],
        ["Velocidad", "12 km/h", "10 km/h"],
        ["App", "Sí (KS Fit)", "Sí (KS Fit)"],
      ],
    },
    conclusion: "Las opiniones positivas sobre las WalkingPad responden a razones concretas, no al marketing. Cumplen lo que prometen: plegarse de verdad, hacer poco ruido y funcionar sin complicaciones. Sus limitaciones son reales pero conocidas: no son cintas de gimnasio y no pretenden serlo. Si tus expectativas están bien calibradas, son una compra que no defrauda.",
    faqs: [
      { q: "¿Dónde se compra la WalkingPad en España?", a: "Los modelos que analizamos se venden en Amazon.es. Antes de comprar, revisa en la ficha de cada producto quién lo vende y lo envía, el plazo de entrega y las condiciones de devolución que indica Amazon, porque pueden variar según el vendedor y el momento." },
      { q: "¿La garantía de WalkingPad cubre España?", a: "Sí. Los modelos vendidos en España incluyen la garantía del fabricante. Conviene guardar el comprobante de compra para cualquier reclamación posterior, ya que es el documento que acredita la fecha de inicio de la cobertura." },
      { q: "¿Cuánto tarda en llegar una WalkingPad tras comprarla?", a: "Depende del vendedor, de la disponibilidad y de tu dirección de entrega. El plazo estimado aparece en la ficha de Amazon antes de confirmar el pedido; consúltalo allí, porque es el único dato fiable en cada momento." },
      { q: "¿Merece la pena WalkingPad frente a otras marcas?", a: "Para el segmento de cintas plegables silenciosas para piso, sí. Las alternativas en ese rango de precio suelen tener más ruido o peor calidad de construcción. Para cintas de entrenamiento serio, con inclinación motorizada y programas avanzados, hay opciones más completas, pero también más caras y voluminosas, que juegan en otra categoría." },
    ],
  },

  "entrenar-caminando-casa-beneficios": {
    intro: "Caminar es el ejercicio más infravalorado que existe. A ritmos de 5-6 km/h, el consumo calórico por kilómetro recorrido no es muy diferente al de correr. La diferencia está en el impacto articular, que al caminar es casi nulo, y en la sostenibilidad: casi cualquier persona puede caminar 45 minutos al día indefinidamente, mientras que muy pocas mantienen una rutina de carrera durante años.",
    sections: [
      {
        heading: "Qué dice la evidencia científica sobre caminar",
        body: "Los beneficios documentados de caminar con regularidad son amplios: mejora la salud cardiovascular, reduce la presión arterial, mejora el perfil lipídico, disminuye el riesgo de diabetes tipo 2 y beneficia tanto el estado de ánimo como la función cognitiva. Y lo más relevante para quien empieza: estos efectos aparecen con tan solo 7.000-8.000 pasos diarios, según la evidencia más reciente. El célebre objetivo de los 10.000 pasos no tiene una base científica sólida; nació de una campaña de marketing japonesa de los años sesenta, no de un estudio. La buena noticia es que la meta real es más accesible de lo que se cree.",
      },
      {
        heading: "Caminar en casa frente a caminar al aire libre: diferencias reales",
        body: "El gasto calórico es similar en ambos casos. Al aire libre, el viento y el terreno irregular hacen que se active ligeramente más la musculatura estabilizadora, una diferencia menor. A cambio, la cinta elimina variables que en la práctica son las que hacen abandonar: el clima, el tráfico, la oscuridad del invierno, la contaminación. Para la mayoría de las personas, la regularidad importa mucho más que la modalidad, y la cinta gana justamente porque no depende de que las condiciones acompañen. El mejor paseo es el que das, no el que planeabas dar si no lloviera.",
      },
      {
        heading: "Cuántas calorías se queman caminando en cinta",
        body: "Una persona de 70 kg caminando a 5 km/h durante 45 minutos quema aproximadamente entre 200 y 250 kcal; a 6 km/h, entre 230 y 280 kcal. No es una cifra espectacular por sesión, y ahí está la trampa mental que lleva a menospreciar el caminar. Pero el cálculo interesante es el acumulado: cinco sesiones semanales durante un año suman entre 50.000 y 70.000 kcal, equivalente a quemar entre 6 y 9 kg de grasa, sin cambiar absolutamente nada más. El poder de caminar no está en la sesión, está en la repetición sostenida.",
      },
      {
        heading: "Cómo empezar si llevas tiempo sin hacer ejercicio",
        body: "La progresión evita las lesiones y, sobre todo, el abandono. Semanas 1 y 2: entre 20 y 30 minutos a 4-5 km/h, con el único objetivo de crear el hábito. Semanas 3 y 4: entre 30 y 40 minutos a 5-6 km/h, cuando el cuerpo ya pide algo más. A partir del segundo mes: 40-45 minutos, o bien introducir intervalos cortos de mayor velocidad para añadir intensidad sin alargar la sesión. La clave es no quemar etapas: empezar suave es lo que garantiza llegar a la semana ocho todavía caminando.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
      {
        heading: "El paso siguiente: combinar caminar con trabajo",
        body: "Si trabajas desde casa, existe una palanca extra que no cuesta tiempo adicional: usar la cinta bajo el escritorio durante 2 o 3 horas al día, caminando a 2 km/h mientras trabajas. Eso suma entre 4.000 y 6.000 pasos adicionales sin dedicar un solo minuto extra al ejercicio, porque el tiempo ya lo estabas gastando trabajando. Es la forma más eficiente de aumentar la actividad diaria para quien tiene una jornada sedentaria, y convierte horas muertas de silla en movimiento.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
    ],
    comparison: {
      headers: ["Beneficio", "Caminar 30 min/día", "Caminar 45 min/día"],
      rows: [
        ["Calorías aprox.", "150-180 kcal", "220-260 kcal"],
        ["Pasos aprox.", "2.500-3.000", "3.500-4.500"],
        ["Impacto articular", "Mínimo", "Mínimo"],
        ["Sostenibilidad", "Muy alta", "Alta"],
        ["Adecuado para principiantes", "Sí", "Sí"],
      ],
    },
    conclusion: "Caminar en casa en cinta no sustituye al entrenamiento de fuerza ni al cardio intenso, pero es el hábito de actividad física con mayor ratio de beneficio sobre esfuerzo percibido. Para alguien que no hace ejercicio regular, pasar de cero a 30-45 minutos de caminata diaria es el cambio más impactante que puede hacer sin riesgo de lesión ni de abandono en las primeras semanas.",
    faqs: [
      { q: "¿Es suficiente caminar para perder peso?", a: "Caminar crea un déficit calórico real, especialmente si partes de una actividad muy baja. Combinado con una alimentación razonable, sin necesidad de dieta estricta, es perfectamente suficiente para perder peso de forma gradual. Es más lento que el cardio intenso, pero mucho más sostenible, y la sostenibilidad es lo que determina el resultado a largo plazo." },
      { q: "¿Cuántos días a la semana hay que caminar para ver beneficios?", a: "La OMS recomienda entre 150 y 300 minutos de actividad moderada a la semana. Cinco días de 30-45 minutos de caminata a paso rápido cumplen esa recomendación con holgura. Los beneficios cardiovasculares empiezan a aparecer incluso con 3 o 4 días semanales, así que no hace falta la perfección para notar mejoras." },
      { q: "¿Es mejor caminar rápido o despacio?", a: "A mayor velocidad, mayor gasto calórico por minuto, pero la velocidad óptima es la que puedes mantener de forma constante. Para la mayoría de las personas sin forma física de base, caminar a 5-6 km/h durante 40-45 minutos es más efectivo que ir a 7-8 km/h durante 15 minutos, porque permite acumular más volumen sin agotarse ni arriesgar una lesión." },
      { q: "¿Se puede perder barriga caminando?", a: "La pérdida de grasa abdominal depende del déficit calórico total, no del ejercicio localizado: no existe la quema de grasa por zonas. Caminar contribuye a ese déficit y, con tiempo y constancia, sí produce una reducción de la grasa visceral, que es la que rodea los órganos y la más peligrosa para la salud." },
    ],
  },

  "perder-peso-cinta-andar-casa-plan": {
    intro: "Caminar en cinta de forma estructurada y progresiva durante 8 semanas produce resultados visibles sin lesiones, sin abandono y sin necesidad de cambiar radicalmente la dieta. Este plan está diseñado para personas que llevan tiempo sin hacer ejercicio regular y quieren perder entre 3 y 6 kg en dos meses con un enfoque realista, no con promesas imposibles.",
    sections: [
      {
        heading: "Antes de empezar: lo que necesitas saber",
        body: "El déficit calórico que crea este plan ronda las 200-300 kcal al día. Conviene tener presente la aritmética real de la pérdida de grasa: para perder 1 kg hace falta un déficit acumulado de unas 7.700 kcal. Con este plan y sin cambiar nada de la dieta, la pérdida realista es de 0,3-0,5 kg por semana. Si además ajustas ligeramente la alimentación, reduciendo unas 200 kcal diarias, puedes llegar a 0,5-0,8 kg semanales. Son cifras modestas por semana, pero sostenidas ocho semanas suponen un cambio claro, y sobre todo son cifras que no se recuperan a la primera de cambio como ocurre con las dietas agresivas.",
      },
      {
        heading: "Alimentación: lo mínimo que necesitas ajustar",
        body: "No hace falta una dieta. Tres cambios simples producen la mayor parte de la diferencia. El primero: eliminar las bebidas azucaradas, que aportan muchas calorías líquidas sin saciar. El segundo: añadir proteína en cada comida principal, porque sacia, preserva la masa muscular durante el déficit y tiene un coste calórico de digestión mayor. El tercero, y el que más gente pasa por alto: no compensar el ejercicio con comida extra, ese premio mental de \"me lo he ganado\" que borra en cinco minutos el déficit de una sesión entera. Con estos tres ajustes, sin contar calorías, la mayoría de las personas ya nota resultados.",
      },
      {
        heading: "Cómo saber si estás progresando",
        body: "Usa el contorno de cintura además de la báscula, y no dependas solo del peso. Durante las primeras 2 semanas es normal que la báscula no baje, o incluso que suba ligeramente, por la retención de agua asociada a la adaptación muscular al ejercicio. Eso no significa que no estés perdiendo grasa. Si el contorno de cintura baja mientras el peso se mantiene, estás perdiendo grasa y ganando algo de músculo, que es exactamente el resultado que buscas. Mídete una vez por semana, siempre en las mismas condiciones, y fíate de la tendencia de varias semanas, no del dato de un día.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
    ],
    plan: [
      {
        week: "Semanas 1-2: Base",
        description: "3 días/semana, 25 min a 5 km/h. Objetivo: crear el hábito sin sobrecarga.",
        sessions: [
          "Lunes: 25 min a 5 km/h",
          "Miércoles: 25 min a 5 km/h",
          "Viernes: 25 min a 5 km/h",
          "Resto: descanso activo (estiramientos o caminata suave)",
        ],
      },
      {
        week: "Semanas 3-4: Progresión",
        description: "4 días/semana, 35 min a 5,5 km/h.",
        sessions: [
          "Lunes: 35 min a 5,5 km/h",
          "Martes: descanso",
          "Miércoles: 35 min a 5,5 km/h",
          "Jueves: descanso",
          "Viernes: 35 min a 5,5 km/h",
          "Sábado: 35 min a 5 km/h (ritmo suave)",
          "Domingo: descanso",
        ],
      },
      {
        week: "Semanas 5-6: Intensificación",
        description: "4 días/semana, 40 min. Añadir 5 min de intervalos.",
        sessions: [
          "Lunes: 35 min a 5,5 km/h + 5 min a 7 km/h al final",
          "Miércoles: 40 min a 5,5 km/h",
          "Viernes: 35 min a 5,5 km/h + 5 min a 7 km/h",
          "Sábado: 40 min a 5 km/h",
        ],
      },
      {
        week: "Semanas 7-8: Consolidación",
        description: "5 días/semana, 45 min. Intervalos en todas las sesiones.",
        sessions: [
          "Lunes: 35 min a 5,5 km/h + 10 min intervalos (1 min a 7-8 km/h / 2 min a 5 km/h)",
          "Martes: 45 min a 5 km/h",
          "Miércoles: 35 min a 5,5 km/h + 10 min intervalos",
          "Jueves: 45 min a 5 km/h",
          "Viernes: 35 min a 5,5 km/h + 10 min intervalos",
          "Sábado-domingo: descanso",
        ],
      },
    ],
    comparison: {
      headers: ["Semana", "Días/semana", "Duración", "Velocidad", "Calorías aprox./sesión"],
      rows: [
        ["1-2", "3", "25 min", "5 km/h", "120-140 kcal"],
        ["3-4", "4", "35 min", "5,5 km/h", "175-200 kcal"],
        ["5-6", "4", "40 min", "5,5 + intervalos", "200-240 kcal"],
        ["7-8", "5", "45 min", "5,5 + intervalos", "230-270 kcal"],
      ],
    },
    conclusion: "Este plan funciona porque es progresivo, no porque sea intenso. El mayor error en la pérdida de peso es empezar demasiado fuerte y abandonar en la tercera semana. Con este enfoque llegarás a la semana 8 con el hábito instalado y los primeros resultados visibles, que es justo lo que hace que la semana 9 no necesite un plan: para entonces, caminar ya forma parte de tu rutina.",
    faqs: [
      { q: "¿Cuánto peso puedo perder en 8 semanas caminando?", a: "De forma realista, entre 2 y 5 kg, dependiendo del punto de partida, la consistencia y los ajustes de alimentación. El rango inferior corresponde a hacer solo el ejercicio del plan; el superior, a añadir pequeños ajustes en la dieta. Desconfía de cualquier plan que prometa cifras muy superiores en el mismo tiempo: o son insostenibles o no son solo grasa." },
      { q: "¿Necesito seguir el plan al pie de la letra?", a: "No. Es una guía de progresión, no un protocolo rígido. Si un día fallas, simplemente retomas donde lo dejaste sin dramatizar. Lo único que conviene no hacer es saltarse semanas enteras, porque la progresión se construye sobre la carga de la semana anterior y saltar tramos rompe esa base." },
      { q: "¿Se puede hacer este plan sin cinta, caminando al aire libre?", a: "Sí, los principios son exactamente los mismos. La cinta facilita el control preciso de la velocidad y elimina la dependencia del clima, pero el plan es perfectamente válido caminando al aire libre a los mismos ritmos. Si optas por el exterior, un reloj o el móvil te ayudan a controlar el ritmo para respetar las velocidades de cada fase." },
      { q: "¿Qué pasa después de la semana 8?", a: "El objetivo es que en la semana 8 caminar 45 minutos sea algo completamente normal, no un esfuerzo. A partir de ahí puedes mantener esa base y añadir sesiones de mayor intensidad si buscas seguir progresando, o simplemente mantener el hábito de forma indefinida si tu objetivo es la salud y no el rendimiento deportivo." },
    ],
  },

  "mejor-bicicleta-estatica-casa-2025": {
    intro: "Elegir la bicicleta estática correcta para casa no es cuestión de buscar la más barata ni la más cara: es cuestión de identificar qué problema resuelve cada modelo. Esta guía compara las tres opciones principales del mercado español, de gama de entrada a gama media, para que identifiques cuál encaja con tu espacio, tu uso y tu presupuesto.",
    sections: [
      {
        heading: "Qué tipo de bicicleta estática necesitas",
        body: "Antes de mirar precios conviene identificar tu perfil, porque cada modelo resuelve un problema distinto y comprar el equivocado es la causa más frecuente de que la bicicleta acabe arrinconada. Hay tres perfiles claros. Si quieres entrenar de verdad y registrar tu progresión, la MERACH con app es tu opción. Si tu limitación es el espacio y necesitas guardarla entre sesiones, el Sportstech X150, un ergómetro plegable, resuelve eso. Y si lo que buscas es moverte sin interrumpir el trabajo, el Sportstech DFX70, una mini bicicleta de escritorio, juega en otra categoría y en una gama de precio más baja. Identifica el tuyo y la comparativa se simplifica sola. Si lo que buscas es cardio sin impacto que trabaje también brazos y espalda, compara antes con [la guía para elegir elíptica para casa](/blog/mejor-eliptica-casa-2025).",
      },
      {
        heading: "MERACH — para resultados serios",
        body: "Es la opción más completa del catálogo y la única pensada para entrenar de verdad. Su resistencia magnética es prácticamente silenciosa, lo que permite usarla a cualquier hora, y su app propia registra cada sesión para que veas la progresión semana a semana, uno de los factores que más ayuda a no abandonar en las primeras semanas. El monitor LED muestra velocidad, distancia, tiempo y calorías sin necesidad del teléfono, soporta hasta 136 kg (la carga más alta del catálogo) y el asiento acolchado hace cómodas las sesiones largas. Su única pega frente a las otras es que no se pliega: necesita un sitio fijo.",
        productSlug: "merach-bicicleta-plegable-resistencia-magnetica",
      },
      {
        heading: "Sportstech X150 — para espacios pequeños",
        body: "El X150 es un ergómetro plegable, y ahí está toda su razón de ser: se guarda cuando no se usa. Ofrece 8 niveles de resistencia magnética, suficientes para progresar durante bastante tiempo en un uso doméstico, funcionamiento silencioso y el respaldo de una marca alemana con recorrido, lo que aporta cierta garantía de repuestos. Es algo más económica que la MERACH y su gran ventaja es precisamente la que la MERACH no tiene: si vives en un piso donde una bicicleta fija permanente no es viable, esta es la categoría que necesitas. A cambio renuncias a la conectividad con app.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
      {
        heading: "Sportstech X100-C — con cuerdas de fuerza",
        body: "El X100-C es el más original de los tres y uno de los más asequibles. Es una bicicleta plegable con display LCD, pero su diferencial son las cuerdas de fuerza incluidas, que permiten trabajar el tren superior mientras pedaleas. No sustituyen a unas mancuernas para un trabajo de fuerza serio, pero añaden activación de brazos y hombros durante el cardio, útil para quien quiere aprovechar una sesión corta al máximo. Es la opción con más accesorios por menos dinero: cardio, algo de fuerza y plegado, todo en un solo aparato.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
      {
        heading: "Las bicicletas estáticas de Decathlon, por tipo",
        body: "Decathlon vende bicicletas de su marca Domyos para cada uno de los tipos de esta guía. Para espacios pequeños, la X-Bike 100 V2 se pliega hasta 57 cm de largo, tiene 10 niveles de resistencia magnética y Bluetooth compatible con Kinomap; está pensada para estaturas de 1,45 a 1,78 m y hasta 110 kg. Para entrenar sin enchufe, la EB520 B es autoalimentada, con resistencia motorizada de 15 niveles, rueda de inercia de 6 kg, 12 programas y hasta 130 kg. Y para clases tipo spinning, la Biking 500 lleva una rueda de inercia de 18 kg, transmisión por correa y ajustes para estaturas de 1,55 a 1,90 m. Las Essential y Bike 120, con ruedas de 3 y 4 kg y resistencia manual, son de iniciación y se quedan cortas para sesiones largas. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-eb520-bicicleta-estatica-autoalimentada",
        productSlugs: ["domyos-x-bike-100-v2-bicicleta-plegable","domyos-biking-500-bicicleta-ciclo-indoor"],
      },
    ],
    comparison: {
      headers: ["Criterio", "MERACH", "X150 Ergómetro", "X100-C"],
      rows: [
        ["Plegable", "No", "Sí", "Sí"],
        ["App", "Sí — app propia", "No", "No"],
        ["Resistencia", "Magnética", "Magnética 8 niveles", "Magnética"],
        ["Carga máx.", "136 kg", "Consultar ficha", "Consultar ficha"],
        ["Cuerdas de fuerza", "No", "No", "Sí"],
        ["Mejor para", "Entrenar con seguimiento", "Espacio limitado", "Cardio + tren superior"],
      ],
    },
    conclusion: "No hay una bicicleta mejor que las demás en absoluto: hay una mejor para cada perfil. Si el espacio no es un problema y vas a entrenar con regularidad, la MERACH es la compra correcta. Si necesitas guardarla, el X150 resuelve eso sin sacrificar demasiado. Y si buscas una opción de gama de entrada con el mayor número de accesorios, el X100-C con cuerdas cubre ambas cosas.",
    faqs: [
      { q: "¿Cuántas calorías quema una bicicleta estática en 30 minutos?", a: "A intensidad moderada, una persona de unos 75 kg quema aproximadamente entre 200 y 250 kcal en 30 minutos. A intensidad alta puede superar las 300 kcal. Conviene tomar estas cifras como orientativas: los contadores de la consola suelen sobreestimar, porque no conocen el peso real ni la frecuencia cardíaca del usuario." },
      { q: "¿Es mejor la bicicleta estática o la cinta de correr para adelgazar?", a: "A igualdad de intensidad, la cinta quema algo más porque implica soportar el peso corporal. Pero la bicicleta tiene menos impacto articular, hace menos ruido y ocupa menos, factores que la hacen más sostenible para mucha gente. El mejor aparato para adelgazar es el que vas a usar de forma constante durante meses, no el que quema más calorías en teoría." },
      { q: "¿Cuánto ruido hace una bicicleta estática magnética?", a: "Muy poco. La resistencia magnética no genera fricción física entre piezas, así que el sonido dominante es el del pedaleo y el de la transmisión. Permite ver la televisión a volumen normal o mantener una conversación mientras pedaleas, y es notablemente más silenciosa que una cinta de correr." },
      { q: "¿Merece la pena la conectividad con app en una bicicleta estática?", a: "Depende de si eres del tipo de persona que mira los datos de entrenamiento. Si el seguimiento de la progresión te motiva, la app marca la diferencia en la constancia, sobre todo al principio. Si sabes que no vas a abrirla, no pagues por ella: un modelo sin app entrena exactamente igual." },
    ],
  },

  "sportstech-x100c-analisis": {
    intro: "La Sportstech X100-C es la bicicleta estática más original del catálogo: incluye cuerdas de fuerza para trabajar el tren superior mientras pedaleas, algo que ninguna otra bicicleta doméstica en su rango de precio ofrece. Esta guía analiza si ese diferencial realmente aporta valor o es solo un reclamo de marketing.",
    sections: [
      {
        heading: "Qué incluye y cómo funciona",
        body: "El X100-C es una bicicleta plegable con resistencia magnética y un display LCD que muestra velocidad, distancia, tiempo y calorías. Incorpora ruedas de transporte para moverla con facilidad y, como elemento diferencial, unas cuerdas de fuerza con asas que permiten trabajar bíceps, hombros y espalda mientras se pedalea. Su propuesta de valor es combinar cardio y algo de trabajo de fuerza en un solo aparato, para quien quiere aprovechar al máximo una sesión corta sin comprar equipamiento adicional.",
      },
      {
        heading: "Las cuerdas de fuerza: ¿realmente funcionan?",
        body: "Con honestidad: para un entrenamiento de fuerza serio, no. Las cuerdas no ofrecen la resistencia progresiva de unas mancuernas ni el rango de movimiento que exige la hipertrofia, así que quien busque construir músculo no lo conseguirá con ellas. Pero para añadir activación del tren superior durante el cardio, o para personas que quieren tocar varios grupos musculares en una única sesión corta, sí aportan valor real. La clave es entender qué son: un complemento del cardio, no un sustituto de las pesas. Con esa expectativa, cumplen; con la de reemplazar un entrenamiento de fuerza, decepcionan.",
      },
      {
        heading: "Para quién es ideal",
        body: "El X100-C encaja con tres perfiles concretos. Primero, quien quiere muchos accesorios en una bicicleta de gama de entrada: es la más equipada de su rango. Segundo, quien busca una solución completa en un único aparato para sesiones de 30-40 minutos, sin llenar la casa de material. Y tercero, quien tiene poco tiempo y quiere combinar cardio con algo de trabajo de brazos en la misma sesión. Si te reconoces en alguno de los tres, es una compra sensata.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
      {
        heading: "Comparativa con el X150 ergómetro",
        body: "El X150 es algo más caro y no incluye cuerdas de fuerza. A cambio, como ergómetro plegable tiene un diseño más orientado al cardio puro y, probablemente, una experiencia de pedaleo más refinada para ese uso concreto. La decisión es sencilla: si solo quieres cardio y valoras la postura del ergómetro, el X150; si quieres el pack completo con cuerdas en una gama de entrada, el X100-C. No es que uno sea mejor, es que responden a prioridades distintas.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
    ],
    comparison: {
      headers: ["Característica", "Sportstech X100-C", "Sportstech X150"],
      rows: [
        ["Tipo", "Bicicleta plegable", "Ergómetro plegable"],
        ["Cuerdas de fuerza", "Sí", "No"],
        ["Display", "LCD", "Consola básica"],
        ["Marca", "Alemana", "Alemana"],
        ["Mejor para", "Cardio + tren superior", "Cardio puro compacto"],
      ],
    },
    conclusion: "La Sportstech X100-C es una compra interesante si valoras el pack completo: cardio, algo de trabajo de brazos y precio contenido en un aparato plegable. Si buscas la bicicleta más efectiva para cardio puro sin extras, el X150 ergómetro es la opción más específica para eso. Y si quieres conectividad con app y el mejor seguimiento, la MERACH es el siguiente escalón.",
    faqs: [
      { q: "¿La Sportstech X100-C aguanta usuarios de mucho peso?", a: "Sportstech no publica la carga máxima del X100-C de forma destacada en su ficha. Conviene consultarlo con el vendedor antes de comprar si superas los 100 kg, ya que usar cualquier bicicleta cerca de su límite de carga acelera el desgaste de la estructura." },
      { q: "¿Las cuerdas de la X100-C son suficientes para tonificar los brazos?", a: "Para una tonificación básica y activación, sí. Para un trabajo de fuerza progresivo y crecimiento muscular real, no: la resistencia no es ajustable con la precisión necesaria. Su función es complementar el cardio, no sustituir un entrenamiento de fuerza con pesas." },
      { q: "¿La Sportstech X100-C es silenciosa?", a: "Sí. La resistencia magnética es inherentemente silenciosa, y el único ruido que genera es el del pedaleo y la transmisión, no el del sistema de resistencia. Es perfectamente compatible con ver la televisión o trabajar en la misma habitación mientras alguien pedalea." },
      { q: "¿Cada cuánto hay que hacer mantenimiento a una bicicleta estática doméstica?", a: "Las bicicletas de resistencia magnética requieren poco mantenimiento: basta con limpiar el sillín y el cuadro con regularidad y verificar que los tornillos estén apretados cada pocas semanas. A diferencia de las de fricción, no tienen cable de tensión ni zapatas que se desgasten con el uso." },
    ],
  },

  "merach-bicicleta-estatica-analisis": {
    intro: "La MERACH es la bicicleta estática más completa del catálogo por precio. Su propuesta es clara: resistencia magnética silenciosa, app con seguimiento de entrenamiento, soporte para tablet y 136 kg de carga máxima. Esta guía analiza qué significa cada característica en la práctica y para quién es la compra correcta.",
    sections: [
      {
        heading: "La app de MERACH: qué ofrece realmente",
        body: "La app registra velocidad, distancia, tiempo, calorías y cadencia, permite seguir la evolución de cada sesión e incluye modos de entrenamiento preconfigurados. Conviene ser honesto: no es de las apps más pulidas del mercado, con interfaces menos refinadas que las de marcas premium. Pero hace bien su función principal, que es registrar la progresión para que veas cómo mejoras semana a semana. Y ese registro no es un adorno: la evidencia sobre adherencia al ejercicio señala que ver el propio avance es uno de los factores que más sostiene la constancia durante las primeras semanas, que es justo cuando más gente abandona.",
      },
      {
        heading: "136 kg de carga máxima: por qué importa",
        body: "La mayoría de las bicicletas domésticas declaran entre 100 y 110 kg de carga máxima. Los 136 kg de la MERACH amplían el rango de usuarios que pueden usarla con seguridad, algo relevante para personas de mayor peso que a menudo se quedan fuera de las especificaciones de los modelos económicos. Pero el dato importa incluso si pesas mucho menos: una carga máxima más alta suele ser indicador de una construcción más robusta en general, con un cuadro y unos apoyos dimensionados con más margen, lo que se traduce en mayor estabilidad y durabilidad.",
      },
      {
        heading: "Silencio y uso en piso",
        body: "La resistencia magnética de la MERACH no genera fricción entre piezas, así que el ruido dominante durante el uso es el de los pedales y el de la transmisión por correa, ambos muy contenidos. En la práctica esto significa que es perfectamente compatible con ver la televisión, atender videollamadas o entrenar a cualquier hora sin molestar a nadie en casa ni a los vecinos. Para quien vive en un piso, este silencio es a menudo la diferencia entre usar la bicicleta con regularidad o dejarla aparcada por no querer generar ruido.",
        productSlug: "merach-bicicleta-plegable-resistencia-magnetica",
      },
      {
        heading: "MERACH frente a Sportstech X150: cuál elegir",
        body: "La MERACH tiene app con seguimiento, mayor carga máxima declarada y un asiento pensado para sesiones largas. El X150, en cambio, se pliega, que es exactamente lo que la MERACH no hace. La decisión se reduce al espacio: si tienes un sitio donde dejar la bicicleta fija, la MERACH entrega más prestaciones por algo más de dinero. Si necesitas guardarla entre sesiones porque el espacio no da para tenerla siempre montada, el X150 resuelve ese problema y la MERACH deja de ser opción por muy completa que sea.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
    ],
    comparison: {
      headers: ["Característica", "MERACH", "Sportstech X150"],
      rows: [
        ["Plegable", "No", "Sí"],
        ["App con seguimiento", "Sí", "No"],
        ["Carga máxima", "136 kg", "Consultar ficha"],
        ["Silencio", "Magnética silenciosa", "Magnética silenciosa"],
        ["Mejor para", "Entrenar con progresión", "Guardar entre sesiones"],
      ],
    },
    conclusion: "La MERACH es la bicicleta correcta si vas a entrenar con regularidad, quieres registrar tu progresión y tienes espacio para dejarla fija. Si el espacio es tu limitación principal, el X150 resuelve ese problema por algo menos de dinero. Y si buscas una opción de gama de entrada con algún extra, el X100-C es la tercera opción. Cada una resuelve un problema distinto.",
    faqs: [
      { q: "¿Cuánto espacio ocupa la MERACH bicicleta estática?", a: "La MERACH no es plegable, así que el espacio que ocupa es su huella real de uso permanente. Conviene consultar las dimensiones exactas en la ficha del producto antes de comprar y medirlas en tu espacio, asegurándote de dejar hueco para montar y bajar de la bicicleta con comodidad." },
      { q: "¿La MERACH funciona sin la app?", a: "Sí. El monitor LED incorporado muestra velocidad, distancia, tiempo y calorías de forma autónoma, sin necesidad de conectar el teléfono. La app añade el seguimiento histórico y los programas de entrenamiento, pero no es imprescindible para usar la bicicleta con normalidad." },
      { q: "¿Cada cuánto hay que ajustar el sillín de la MERACH?", a: "El sillín se ajusta según el usuario, así que hay que revisarlo antes de cada sesión si la bicicleta la comparten varias personas. La altura correcta es aquella en la que la rodilla queda ligeramente flexionada en el punto más bajo del pedaleo; una altura incorrecta puede generar molestias en las rodillas a medio plazo." },
      { q: "¿La MERACH aguanta sesiones largas de más de una hora?", a: "Sí. Su asiento acolchado y la robustez de la estructura están pensados para ese uso. Las resistencias magnéticas no se calientan ni se degradan con el uso prolongado como las de fricción, así que no hay ninguna limitación técnica para sesiones largas más allá de tu propia resistencia." },
    ],
  },

  "mini-bicicleta-escritorio-trabajar": {
    intro: "La mini bicicleta de escritorio no es una bicicleta estática y no pretende serlo. Es un pedalier: un bloque de pedales que se coloca bajo la mesa para mover las piernas mientras se trabaja sentado o de pie. Su propuesta de valor es concreta, combatir el sedentarismo de horas sentado, y tiene un límite igual de claro: no sustituye a una sesión de cardio.",
    sections: [
      {
        heading: "Para qué sirve realmente una mini bicicleta de escritorio",
        body: "Su función principal es romper el sedentarismo continuo, ese que se acumula en jornadas de ocho horas sin apenas levantarse. Aporta una quema calórica modesta durante las horas de trabajo y ayuda a mejorar la circulación en las piernas, contrarrestando la sensación de piernas cargadas al final del día. Lo que no hace, y conviene tenerlo claro antes de comprar, es servir para perder peso de forma significativa ni para mejorar el rendimiento cardiovascular: para eso hace falta una intensidad que un pedalier bajo la mesa, pensado para pasar desapercibido mientras trabajas, no permite alcanzar.",
      },
      {
        heading: "Sportstech DFX70: análisis",
        body: "El DFX70 ofrece 8 niveles de resistencia magnética, funcionamiento silencioso, asa integrada y ruedas de transporte, con transmisión por correa. Es una opción de gama de entrada para empezar a mover las piernas durante la jornada laboral, y su diseño es compatible con una silla estándar y un escritorio normal, sin necesidad de mobiliario especial. Es la puerta de entrada al escritorio activo para quien quiere probar el concepto sin una gran inversión, y su bajo perfil permite guardarlo en cualquier rincón cuando no se usa.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
      {
        heading: "¿Se puede usar de pie con un escritorio elevable?",
        body: "Sí, pero hay que tener en cuenta el ángulo de pedaleo. Con el escritorio a la altura de pie estándar, el ángulo de la cadera mientras pedaleas puede resultar incómodo, porque el gesto de pedalear de pie es distinto al de hacerlo sentado. Funciona mejor con escritorios ligeramente más altos, o con la persona de pie y las piernas algo separadas para acomodar el movimiento. Antes de asumir que lo usarás de pie, conviene probar la postura, porque para la mayoría de la gente el pedalier rinde mejor en posición sentada.",
      },
      {
        heading: "Mini bicicleta frente a cinta bajo escritorio: cuál elegir",
        body: "Son dos soluciones al mismo problema con enfoques opuestos. La cinta permite trabajar caminando de pie, lo que es más natural desde el punto de vista ergonómico y más activo, con mayor gasto calórico. El pedalier permite seguir sentado, que para algunas personas y ciertos tipos de trabajo resulta más compatible con la tarea. La cinta genera más actividad pero cuesta más y ocupa más; el pedalier es más discreto, más silencioso y mucho más barato. La elección depende de si tu trabajo y tu cuerpo llevan mejor estar de pie caminando o sentado pedaleando.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
    ],
    comparison: {
      headers: ["Criterio", "DFX70 mini bicicleta", "Cinta bajo escritorio"],
      rows: [
        ["Posición de uso", "Sentado o de pie", "De pie"],
        ["Gasto calórico", "Bajo-moderado", "Moderado"],
        ["Ruido", "Muy bajo", "Bajo"],
        ["Ergonomía", "Requiere ajuste", "Más natural de pie"],
        ["Ocupa espacio", "Mínimo", "Más"],
      ],
    },
    conclusion: "La mini bicicleta de escritorio es la solución más económica y discreta para romper el sedentarismo durante la jornada laboral. No es un sustituto del ejercicio real, pero si trabajas ocho horas sentado, añadir 2 o 3 horas de pedaleo suave mejora la circulación y suma calorías de forma pasiva. Si quieres más actividad y puedes trabajar de pie, una cinta bajo el escritorio es más efectiva, aunque más cara y más grande.",
    faqs: [
      { q: "¿Sirve realmente la mini bicicleta de escritorio para perder peso?", a: "Contribuye de forma modesta. Pedalear suave durante dos horas quema aproximadamente entre 100 y 150 kcal, según el peso y la resistencia. No es una cifra que cambie la composición corporal por sí sola, pero combinada con una dieta razonable sí suma a lo largo del tiempo, sobre todo si partes de una actividad muy baja." },
      { q: "¿Molesta la mini bicicleta a los compañeros si trabajo en oficina?", a: "La transmisión por correa y la resistencia magnética hacen que el DFX70 sea muy silencioso. En una oficina abierta, el sonido es prácticamente imperceptible a más de un metro de distancia, así que no debería suponer una molestia para quienes trabajan cerca." },
      { q: "¿Se puede usar la mini bicicleta con cualquier silla?", a: "Sí, siempre que la altura de la silla permita un ángulo de rodilla cómodo al pedalear. Las sillas muy bajas pueden generar molestias en las rodillas. La posición ideal es con las rodillas a unos 90 grados cuando los pedales están en el punto medio del recorrido." },
      { q: "¿Cuánto tiempo al día se recomienda usar la mini bicicleta?", a: "No hay un límite establecido. Muchas personas la usan de forma intermitente durante toda la jornada, parando cuando necesitan concentración máxima y reanudando en tareas más rutinarias. Lo razonable es empezar con 30-60 minutos y observar cómo responden tus piernas y caderas antes de aumentar." },
    ],
  },

  "ergometro-vs-bicicleta-estatica": {
    intro: "Ergómetro y bicicleta estática se usan a menudo como sinónimos, pero no son lo mismo. La diferencia no es solo de nombre: afecta a la postura, a los músculos trabajados y a la experiencia de pedaleo. Esta guía explica qué es cada uno y cuándo elegir uno sobre el otro según tu objetivo y tu estado físico.",
    sections: [
      {
        heading: "Qué es un ergómetro",
        body: "El ergómetro, también llamado bicicleta reclinada o semirreclinada, tiene la postura más tumbada de las dos: el respaldo va más hacia atrás y los pedales quedan más adelantados respecto al cuerpo, en lugar de justo debajo. Esa geometría reduce la carga sobre la zona lumbar y el cuello, lo que lo hace especialmente recomendable para personas con dolores de espalda o que buscan una sesión de cardio más relajada y confortable. En cuanto a la musculatura, la potencia se genera más desde los glúteos y algo menos desde los cuádriceps que en una bicicleta vertical.",
      },
      {
        heading: "Qué es una bicicleta estática vertical",
        body: "La bicicleta estática clásica tiene una postura más erguida, similar a la de una bicicleta de carretera, con el sillín encima de los pedales. Esa posición activa más los cuádriceps y el core para mantener la estabilidad, y permite alcanzar mayor intensidad por la propia mecánica del gesto. Por eso la vertical es la opción más adecuada para el entrenamiento cardiovascular serio y para quien quiera acercarse a la experiencia del spinning, donde la inclinación hacia adelante es parte del ejercicio.",
      },
      {
        heading: "Sportstech X150: el ergómetro plegable",
        body: "El X150 es la representación de ergómetro en el catálogo: 8 niveles de resistencia magnética, plegable y con el respaldo de una marca alemana. Es la opción para quien busca hacer cardio con el menor estrés lumbar posible y, además, necesita poder guardar el aparato entre sesiones. Combina las dos ventajas del formato ergómetro (postura cómoda y menor carga en la espalda) con la practicidad del plegado, un conjunto poco habitual en su rango de precio.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
      {
        heading: "MERACH: la bicicleta estática vertical con app",
        body: "La MERACH representa el formato vertical: postura erguida, app con seguimiento de la progresión y 136 kg de carga máxima. Es la elección para quien busca un cardio más intenso y quiere registrar su evolución sesión a sesión, aprovechando que la postura vertical permite exigirse más. A cambio no se pliega, así que requiere un espacio fijo. Para quien prioriza la intensidad y el seguimiento sobre la comodidad postural, es la opción más completa.",
        productSlug: "merach-bicicleta-plegable-resistencia-magnetica",
      },
    ],
    comparison: {
      headers: ["Criterio", "Ergómetro (X150)", "Bicicleta vertical (MERACH)"],
      rows: [
        ["Postura", "Semirreclinada", "Erguida"],
        ["Músculos principales", "Glúteos y cuádriceps", "Cuádriceps y core"],
        ["Estrés lumbar", "Bajo", "Moderado"],
        ["Plegable", "Sí", "No"],
        ["App", "No", "Sí"],
        ["Mejor para", "Espalda sensible", "Cardio intenso con seguimiento"],
      ],
    },
    conclusion: "Si tienes la espalda sensible o buscas una sesión de cardio más relajada y confortable, el ergómetro X150 es la elección correcta. Si quieres entrenar con mayor intensidad, registrar tu progresión con app y tienes espacio para una bicicleta fija, la MERACH es la opción más completa.",
    faqs: [
      { q: "¿El ergómetro trabaja lo mismo que la bicicleta estática?", a: "Trabaja los mismos músculos principales, pero con un énfasis diferente. El ergómetro activa más los glúteos por la postura reclinada; la bicicleta vertical activa más los cuádriceps por la postura erguida. El gasto calórico es similar a igual intensidad, así que la elección va más por comodidad y objetivo que por eficacia." },
      { q: "¿Es el ergómetro mejor para personas con problemas de rodilla?", a: "La postura más reclinada reduce algo el ángulo de flexión de la rodilla, lo que puede resultar más cómodo para algunas personas. Pero la recomendación depende del tipo concreto de lesión, así que conviene consultar con tu médico o fisioterapeuta antes de elegir, en lugar de asumir que siempre es la mejor opción." },
      { q: "¿Se puede hacer spinning en un ergómetro?", a: "No en el sentido clásico. El spinning requiere la postura inclinada hacia adelante y la capacidad de ponerse de pie sobre los pedales, algo que un ergómetro, por su geometría reclinada, no permite. Para hacer spinning en casa necesitas una bicicleta vertical o una específica de spinning." },
      { q: "¿El ergómetro Sportstech X150 es fácil de montar?", a: "Los ergómetros plegables suelen requerir un montaje inicial de unos 30-45 minutos siguiendo las instrucciones. Una vez montado, el plegado y desplegado del día a día es rápido. Sportstech incluye las instrucciones y el hardware necesario, así que no hace falta comprar nada aparte para el montaje." },
    ],
  },

  "bicicleta-estatica-adelgazar-resultados": {
    intro: "La bicicleta estática puede ser una herramienta eficaz para adelgazar, pero sus resultados dependen de cómo se use. Esta guía explica qué dice la evidencia sobre las calorías que quema, qué frecuencia e intensidad son necesarias para ver resultados reales, y qué errores comunes bloquean el progreso.",
    sections: [
      {
        heading: "Cuántas calorías quema la bicicleta estática",
        body: "A intensidad moderada, entendida como el 65-75 % de la frecuencia cardíaca máxima, una persona de 75 kg quema entre 400 y 500 kcal por hora. A intensidad alta, en torno al 80-85 %, puede superar las 600 kcal por hora. Traducido a sesiones reales, que rara vez duran una hora completa: en 30 minutos hablamos de 200-300 kcal a intensidad moderada y de 300-400 kcal a intensidad alta. Son cifras que, acumuladas a lo largo de semanas, marcan la diferencia, aunque una sesión aislada no parezca gran cosa.",
      },
      {
        heading: "Cuánto tiempo para ver resultados",
        body: "Con 3 o 4 sesiones semanales de 30-45 minutos a intensidad moderada, las mejoras cardiovasculares se notan en 2-3 semanas: menos fatiga, mejor recuperación, más resistencia. La pérdida de peso visible, acompañada de una alimentación adecuada, suele aparecer entre la cuarta y la sexta semana. Sin ningún ajuste de la dieta, la bicicleta por sí sola produce una pérdida lenta pero real, del orden de 0,2-0,4 kg por semana en la mayoría de los casos. No es espectacular, pero es sostenible, que es lo que importa a medio plazo.",
      },
      {
        heading: "El error más común: solo cardio",
        body: "El fallo más extendido es hacer únicamente bicicleta. El entrenamiento de fuerza preserva la masa muscular durante la pérdida de peso y mantiene elevado el metabolismo basal, de modo que quien hace solo cardio puede adelgazar, pero arriesgándose a que parte de lo que pierde sea músculo, no grasa. Y perder músculo hace más difícil mantener el resultado después. La combinación de bicicleta con algo de trabajo de fuerza, aunque sea con bandas elásticas en casa, produce una composición corporal claramente mejor que el cardio aislado.",
      },
      {
        heading: "MERACH para seguimiento de progresión",
        body: "La app de la MERACH registra calorías, velocidad y distancia sesión a sesión, lo que permite ver la progresión en datos concretos. Esto importa más de lo que parece: ver la evolución reflejada en números es uno de los factores que más impacta en la constancia durante las primeras semanas, que es precisamente cuando se producen la mayoría de los abandonos. Convertir una sensación difusa de \"estoy mejorando\" en un gráfico que lo confirma ayuda a sostener el hábito el tiempo suficiente para que los resultados aparezcan.",
        productSlug: "merach-bicicleta-plegable-resistencia-magnetica",
      },
      {
        heading: "Plan de 4 semanas para empezar",
        body: "Para arrancar sin lesiones ni abandono, conviene una progresión suave. Semanas 1 y 2: tres sesiones de 25 minutos a intensidad baja-moderada, con el objetivo de crear el hábito más que de exigirse. Semanas 3 y 4: cuatro sesiones de 35 minutos, añadiendo 5 minutos de mayor intensidad al final de cada sesión para empezar a introducir el estímulo que acelera la quema. A partir de la quinta semana, con la base ya construida, se puede subir la duración o la intensidad según cómo responda el cuerpo.",
        productSlug: "sportstech-x150-ergometro-plegable",
      },
    ],
    comparison: {
      headers: ["Intensidad", "Calorías/hora aprox. (75 kg)", "Sensación de esfuerzo", "Para quién"],
      rows: [
        ["Baja", "250-350 kcal", "Puede mantener una conversación larga", "Principiantes"],
        ["Moderada", "400-500 kcal", "Puede hablar con frases cortas", "Intermedio"],
        ["Alta", "550-650 kcal", "Difícil hablar", "Avanzado"],
      ],
    },
    conclusion: "La bicicleta estática funciona para adelgazar si se usa con regularidad, con suficiente intensidad y combinada con una alimentación razonable. No esperes resultados espectaculares en dos semanas, pero sí resultados reales y sostenibles en 4-8 semanas. El factor decisivo no es el modelo de bicicleta sino la constancia: cualquier bicicleta buena usada regularmente supera a la mejor bicicleta usada dos veces al mes.",
    faqs: [
      { q: "¿Cuánto tiempo en bicicleta estática para perder 1 kg?", a: "Para perder 1 kg de grasa se necesita un déficit acumulado de unas 7.700 kcal. Con sesiones de unas 400 kcal por hora y 4 sesiones semanales, se alcanza ese déficit solo con el ejercicio en 3-4 semanas. Combinado con un pequeño ajuste de la alimentación, el plazo puede reducirse a 2-3 semanas." },
      { q: "¿Es mejor pedalear rápido o con mucha resistencia para adelgazar?", a: "Lo que determina el gasto calórico es la intensidad total, es decir, la combinación de velocidad y resistencia, no una de las dos por separado. Lo importante es mantenerse en la zona de esfuerzo adecuada: suficiente para que cueste, pero no tanto como para no poder sostener la sesión completa. Ese equilibrio es el que maximiza las calorías quemadas." },
      { q: "¿La bicicleta estática adelgaza las piernas?", a: "La pérdida de grasa localizada no existe: el cuerpo pierde grasa de forma general, no en la zona que se trabaja. La bicicleta tonifica la musculatura de las piernas, lo que puede hacer que se vean más definidas, pero la reducción de grasa en esa zona concreta depende del déficit calórico total del cuerpo, no del ejercicio localizado." },
      { q: "¿Cuánto tiempo al día hay que usar la bicicleta para adelgazar?", a: "Entre 30 y 45 minutos de pedaleo a intensidad moderada, 3 o 4 veces por semana, es suficiente para producir resultados. Más tiempo no es necesariamente mejor: la calidad y la consistencia de las sesiones importan más que la cantidad total de minutos, y alargar en exceso cada sesión suele llevar al abandono." },
    ],
  },

  "mancuernas-ajustables-vs-fijas": {
    intro: "La decisión entre mancuernas ajustables y fijas es más sencilla de lo que parece si tienes claros dos datos: cuánto espacio tienes y cuánto tiempo llevas o piensas llevar entrenando. Esta guía responde la pregunta de forma honesta, sin empujarte hacia la opción más cara solo porque lo sea.",
    sections: [
      {
        heading: "Cuándo las fijas son la respuesta correcta",
        body: "Si vas a usar siempre el mismo peso, ya sea para un circuito fijo, para rehabilitación o para ejercicios muy concretos, las fijas son más baratas, más duraderas y más simples. No tienen partes móviles que puedan romperse ni un mecanismo del que fiarse con carga alta sobre la cara. Las ManiBoom hexagonales son el ejemplo perfecto: un par de mancuernas sólidas, con forma que evita que rueden por el suelo, que cumplen su función sin complicaciones y sin el sobreprecio de un sistema que quizá no vas a aprovechar.",
      },
      {
        heading: "Cuándo las ajustables justifican el precio",
        body: "Hay tres escenarios donde la inversión tiene sentido. El primero es la progresión a largo plazo: si vas a entrenar durante años, necesitarás pesos cada vez mayores, y comprar pares fijos sucesivos acaba costando más que un ajustable y llenando la casa de hierro. El segundo es el espacio limitado: un par de ajustables ocupa lo mismo que un par fijo y cubre el rango de quince. El tercero es la variedad de ejercicios: si entrenas cuerpo completo con cargas distintas para cada músculo, el cambio de peso en segundos es lo que permite encadenar ejercicios sin romper el ritmo de la sesión. Cuando ya tengas las ajustables, el siguiente paso con más recorrido es un banco: en [cómo elegir un banco de pesas para casa](/blog/banco-de-pesas-casa-como-elegir) explicamos qué tipo encaja con ellas.",
        productSlug: "lullax-neo36-mancuernas-ajustables",
      },
      {
        heading: "ManiBoom 15 kg — la entrada equilibrada",
        body: "Las ManiBoom son la puerta de entrada sensata al entrenamiento de fuerza en casa. Su diseño hexagonal evita que rueden, un detalle práctico que se agradece cada sesión, e incluyen una barra que las convierte en barra larga para ampliar el repertorio de ejercicios. Con un precio de gama de entrada, son la opción para quien empieza y no quiere hacer una inversión de gama alta en un hábito que todavía no ha consolidado. Cubren la mayoría de los ejercicios de un principiante o intermedio sin que la inversión duela si al final el entrenamiento no cuaja.",
        productSlug: "maniboom-mancuernas-hexagonales-15kg",
      },
      {
        heading: "Mancuernas de discos de Decathlon: el término medio",
        body: "Entre las fijas y las de selector están las mancuernas de discos de toda la vida, y Decathlon vende varias de su marca Domyos. El kit Corength de 20 kg trae dos barras roscadas de 35 cm, 8 discos de 1 kg y 4 de 2 kg de hierro fundido y un maletín para guardarlo todo. Si prefieres ir por unidades, el kit de mancuerna de 10 kg es una sola mancuerna ajustable de 2 a 10 kg, así que para trabajar con las dos manos hay que comprar dos. Y el kit de 50 kg añade una barra larga de 1,55 m a las dos mancuernas, para quien también quiera hacer sentadilla o press con barra. Todos usan discos de 28 mm. La pega frente a las de selector es el tiempo: para cambiar de peso hay que quitar la tuerca y mover discos. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-corength-kit-mancuernas-20kg-maletin",
        productSlugs: ["domyos-corength-kit-mancuerna-10kg","domyos-kit-musculacion-50kg-barra-mancuernas-discos"],
      },
      {
        heading: "La alternativa más económica: bandas elásticas",
        body: "Si ni siquiera quieres comprometerte con unas mancuernas, las bandas elásticas son el primer paso más barato posible. Con una inversión mínima, un set de bandas cubre press, remo, sentadilla y trabajo de glúteo, ocupa lo que un puño y no daña nada al usarse. No son lo mismo que unas mancuernas (no replican la sensación de peso libre ni su progresión precisa de carga), pero para arrancar y comprobar si el hábito se te queda son una inversión mínima e inteligente. Muchos home gyms empiezan exactamente aquí.",
        productSlug: "fokky-bandas-elasticas-set-4-tpe",
      },
    ],
    comparison: {
      headers: ["Criterio", "Ajustables (LULLAX)", "Fijas (ManiBoom)", "Bandas (Fokky)"],
      rows: [
        ["Rango de peso", "2,5-36 kg", "15 kg fijo", "4 niveles de resistencia"],
        ["Cambio de peso", "Segundos", "Manual", "Segundos"],
        ["Espacio", "Mínimo", "Mínimo", "Casi nulo"],
        ["Ideal para", "Progresión a años", "Empezar sin gastar", "Primer equipamiento"],
      ],
    },
    conclusion: "Si llevas menos de seis meses entrenando o no sabes si el hábito se te va a quedar, empieza con las ManiBoom o las Fokky. Si ya tienes el hábito consolidado y la progresión te lo pide, las LULLAX NEO36 son la inversión que no repetirás. La pregunta no es cuál es mejor en abstracto, sino en qué punto de tu camino estás.",
    faqs: [
      { q: "¿Qué peso de mancuernas necesito para empezar?", a: "Para el tren superior (curl, press, extensiones), un principiante adulto suele empezar con 4-8 kg. Para el tren inferior y la espalda, entre 8 y 15 kg. Las ManiBoom a 15 kg cubren holgadamente el rango inicial para la mayoría de las personas, y la referencia real no es un número fijo sino la técnica: el peso correcto es el que te permite completar las series con buena forma y algo de margen." },
      { q: "¿Las mancuernas ajustables se rompen más fácilmente?", a: "El mecanismo de selección es su punto débil, y su enemigo número uno es soltarlas contra el suelo: están diseñadas para posarse, no para dejarse caer. Con ese cuidado, duran muchos años en uso doméstico. Conviene revisar de vez en cuando que el sistema de bloqueo encaja con firmeza antes de cada serie, sobre todo en ejercicios por encima de la cabeza." },
      { q: "¿Se puede hacer todo el cuerpo con solo mancuernas?", a: "Sí, prácticamente. Curl, press, remo, sentadilla, zancada, peso muerto rumano y press de hombro se hacen todos con mancuernas. La limitación principal aparece en los ejercicios de tirón vertical, como las dominadas, donde necesitas una barra u otro tipo de equipamiento para colgarte. Para el resto de patrones, las mancuernas bastan." },
      { q: "¿Las bandas elásticas pueden sustituir a las mancuernas?", a: "Parcialmente. Las bandas cubren bien los movimientos de empuje y tracción, pero no replican la sensación del peso libre ni la progresión precisa de carga que ofrecen las mancuernas. Son un complemento excelente y una primera inversión muy sensata, pero para un usuario que progresa acaban quedándose cortas como herramienta única." },
    ],
  },

  "lullax-neo36-analisis-opinion": {
    intro: "Las LULLAX NEO36 son las mancuernas ajustables más completas del catálogo: 36 kg por mancuerna en 14 posiciones, con base de almacenamiento incluida. Esta guía analiza qué significa eso en la práctica, qué las diferencia de otras ajustables del mercado y para quién son realmente la compra correcta.",
    sections: [
      {
        heading: "36 kg por mancuerna: cuánto es eso realmente",
        body: "36 kg por mancuerna cubren prácticamente cualquier ejercicio de fuerza doméstico durante años. Para poner el dato en contexto: el press de banca con mancuernas de un usuario intermedio masculino ronda los 20-30 kg por mano, y el remo con mancuerna puede superar los 30 kg con experiencia. Para mujeres, el rango de trabajo habitual está entre 8 y 20 kg. En ambos casos, 36 kg dan margen para años de progresión antes de tocar techo, lo que significa que no vas a necesitar comprar nada más por mucho que avances.",
      },
      {
        heading: "El mecanismo de selección rápida: cómo funciona",
        body: "Girar el dial selecciona solo los discos que se acoplan al mango, de modo que el cambio de peso lleva entre 2 y 5 segundos, frente a los 30-60 segundos de cambiar discos manualmente. Las NEO36 tienen además una particularidad útil: al seleccionar un peso inferior al máximo, la mancuerna se acorta físicamente, lo que mejora la maniobrabilidad en ejercicios donde una mancuerna larga estorba, como el curl de bíceps o las extensiones de tríceps. Es un detalle que las mancuernas ajustables de longitud fija no resuelven.",
      },
      {
        heading: "Lo que más valoran los usuarios",
        body: "Tres elogios se repiten. El primero es la solidez de la construcción, más robusta que la media de las ajustables económicas, lo que transmite confianza al manejar cargas altas. El segundo es el rango de 36 kg, que da margen real para años y evita la sensación de haber comprado algo que se quedará pequeño pronto. Y el tercero es la base de almacenamiento incluida, que evita tener que buscar por separado una solución para guardarlas ordenadas y accesibles, un problema que muchas ajustables dejan sin resolver.",
      },
      {
        heading: "Lo que hay que saber antes de comprar",
        body: "Con honestidad, tres advertencias. La primera: no se pueden soltar contra el suelo, porque el mecanismo de selección se daña; hay que posarlas con cuidado. La segunda: son más anchas que las mancuernas fijas del mismo peso, algo que se nota en ejercicios de agarre neutro cercano al cuerpo. Y la tercera, la más importante: su precio, de gama alta, es una barrera de entrada real, y esta compra solo tiene sentido si ya llevas tiempo entrenando y sabes que vas a seguir haciéndolo. Para un hábito sin consolidar, es mucho dinero en juego.",
        productSlug: "lullax-neo36-mancuernas-ajustables",
      },
      {
        heading: "LULLAX frente a ManiBoom: para quién es cada una",
        body: "Si llevas menos de un año entrenando, las ManiBoom, de gama de entrada, tienen más sentido: cumplen la misma función básica sin una inversión de gama alta en algo que quizá no uses. Las LULLAX, en cambio, son para el usuario que ya sabe que el hábito se ha quedado y quiere el equipamiento definitivo, ese que no tendrá que sustituir ni ampliar en años. No compiten en la misma liga: una es la entrada prudente y la otra la inversión de quien ya tiene claro su compromiso.",
        productSlug: "maniboom-mancuernas-hexagonales-15kg",
      },
    ],
    comparison: {
      headers: ["Criterio", "LULLAX NEO36", "ManiBoom 15 kg"],
      rows: [
        ["Peso máximo", "36 kg por mancuerna", "15 kg fijo"],
        ["Cambio de peso", "2-5 segundos", "Manual con discos"],
        ["Longitud variable", "Sí — se acorta", "No"],
        ["Base incluida", "Sí", "No"],
        ["Mejor para", "Usuarios consolidados", "Empezar sin gastar de más"],
      ],
    },
    conclusion: "Las LULLAX NEO36 son la mancuerna definitiva para el home gym, el par que no repetirás en años. Su precio se justifica si llevas tiempo entrenando y la progresión lo pide. Si no estás en ese punto, las ManiBoom son la compra más inteligente: mismo objetivo básico, sin arriesgar de más.",
    faqs: [
      { q: "¿Las LULLAX NEO36 son compatibles con cualquier ejercicio?", a: "Sí para la mayoría. La excepción son los ejercicios donde las mancuernas se sueltan al suelo, como los levantamientos olímpicos o el snatch: el mecanismo no está diseñado para ese trato. Para la fuerza clásica y la hipertrofia, que es lo que hace la inmensa mayoría de la gente en casa, cubren absolutamente todo." },
      { q: "¿Cuánto pesan las LULLAX NEO36 en su configuración mínima?", a: "El mango más los discos mínimos pesa aproximadamente 2,5 kg por mancuerna, que es el punto de partida del rango ajustable. Conviene consultar la ficha del producto para el dato exacto actualizado, ya que el peso mínimo determina si sirven también para ejercicios de aislamiento ligeros como las elevaciones laterales." },
      { q: "¿Las LULLAX NEO36 caben en un piso pequeño?", a: "Con la base incluida, el par ocupa el equivalente a una caja de zapatos grande. Es probablemente el equipamiento de fuerza con mejor relación entre peso útil y espacio ocupado del mercado: 36 kg de carga por mano en el hueco que ocuparía un solo par de mancuernas fijas ligeras." },
      { q: "¿Merecen la pena unas mancuernas ajustables de gama alta?", a: "Si las vas a usar durante tres a cinco años, sí. El coste repartido por año es inferior al de la cuota anual de la mayoría de los gimnasios, y el equipamiento es tuyo para siempre, sin desplazamientos ni esperas. Si no tienes claro que el hábito vaya a durar, empieza con algo más económico y da el salto cuando la progresión lo pida." },
    ],
  },

  "kettlebell-para-empezar-peso": {
    intro: "La kettlebell no es una mancuerna con otra forma. Su centro de gravedad, desplazado respecto al asa, activa músculos estabilizadores que las mancuernas no trabajan de la misma manera, y permite movimientos balísticos como los swings o los snatches, que son a la vez ejercicio de fuerza y de cardio. Esta guía explica qué peso elegir para empezar y por qué la kettlebell merece un sitio en tu casa.",
    sections: [
      {
        heading: "Qué peso de kettlebell elegir para empezar",
        body: "Para hombres adultos sin experiencia, el rango estándar de entrada es de 12 a 16 kg: 12 kg si partes de cero o tienes poca base de fuerza, y 16 kg si ya haces algo de ejercicio con regularidad, aunque no sea con pesas. Para mujeres, el rango es de 8 a 12 kg: 8 kg para empezar desde cero y 12 kg si ya entrenas. Puede sorprender que se recomiende un peso relativamente alto para empezar, pero es lógico: el swing, el ejercicio central, es un movimiento de cadera potente que necesita algo de carga para ejecutarse bien. La JOWY a 16 kg es el peso de entrada estándar masculino.",
      },
      {
        heading: "Por qué la kettlebell es diferente a las mancuernas",
        body: "Las mancuernas trabajan patrones de fuerza analíticos, aislados músculo a músculo. La kettlebell trabaja patrones de movimiento funcionales: el swing activa a la vez glúteos, isquiotibiales, core y espalda; el turkish get-up implica prácticamente todo el cuerpo en un solo gesto. El resultado es una mayor eficiencia por tiempo de sesión y un trabajo cardiovascular integrado que las mancuernas, por su naturaleza más estática, no ofrecen del mismo modo. No es que una sea mejor que la otra: hacen cosas distintas y se complementan.",
      },
      {
        heading: "Los cuatro ejercicios básicos para empezar",
        body: "Cuatro movimientos cubren los patrones fundamentales. El swing ruso es el ejercicio insignia de la kettlebell: una bisagra de cadera potente que trabaja glúteos, isquios y core. El goblet squat, sujetando la kettlebell contra el pecho, es una sentadilla frontal ideal para aprender la técnica correcta porque la posición del peso corrige el gesto de forma natural. El press de hombro, vertical y unilateral, trabaja el hombro y el core estabilizador. Y el remo unilateral, un tirón horizontal, trabaja la espalda y el bíceps. Con estos cuatro tienes un entrenamiento de cuerpo completo.",
      },
      {
        heading: "JOWY Kettlebell 16 kg: análisis",
        body: "La JOWY es de PVC relleno de arena de acero, un detalle que importa más de lo que parece en casa: no daña el suelo al apoyarla, algo determinante si entrenas sobre parquet o baldosa sin una plataforma protectora. Su asa es ergonómica y antideslizante para un agarre seguro incluso con las manos sudadas. Es una de las opciones más asequibles del catálogo y corresponde al peso de entrada masculino estándar, lo que la convierte en una forma económica de empezar con la kettlebell sin renunciar a la calidad de construcción.",
        productSlug: "jowy-kettlebell-pvc-16kg",
      },
      {
        heading: "Kettlebells Corength de Decathlon: 8, 12 y 16 kg",
        body: "Si quieres elegir el peso con la orientación del principio, Decathlon vende la kettlebell Corength de su marca en los tres pesos de entrada: 8, 12 y 16 kg. Son de hierro fundido con base de goma, que protege el suelo, y fondo plano para que no rueden; las de 12 y 16 kg tienen un asa de 36 mm que se puede coger con una o dos manos. Así puedes empezar con una y añadir la siguiente cuando el swing se te quede corto. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-corength-kettlebell-12kg",
        productSlugs: ["domyos-corength-kettlebell-8kg","domyos-corength-kettlebell-16kg"],
      },
      {
        heading: "Cuándo pasar a mancuernas ajustables",
        body: "La kettlebell y las mancuernas no compiten: se complementan. La kettlebell brilla en los movimientos funcionales y en el cardio integrado; las mancuernas, en la fuerza y la hipertrofia analítica, donde poder ajustar la carga con precisión para cada ejercicio marca la diferencia. Un home gym completo acaba teniendo las dos cosas. Si empiezas por la kettlebell, el momento de añadir unas mancuernas ajustables llega cuando quieras trabajar músculos concretos con progresión fina, algo que un solo peso fijo no permite.",
        productSlug: "lullax-neo36-mancuernas-ajustables",
      },
    ],
    comparison: {
      headers: ["Perfil", "Peso recomendado", "Por qué"],
      rows: [
        ["Mujer sin base", "8 kg", "Swing y goblet squat con técnica correcta"],
        ["Mujer con base", "12 kg", "Permite progresar en press y remo"],
        ["Hombre sin base", "12 kg", "Rango funcional sin abrumar"],
        ["Hombre con base", "16 kg", "Estándar de entrada para adulto activo"],
        ["Avanzado/a", "20-24 kg", "Progresión tras dominar los básicos"],
      ],
    },
    conclusion: "Para la mayoría de los hombres adultos que empiezan, 16 kg es el peso correcto: suficiente para aprender los movimientos con técnica y con margen para progresar durante meses. Para mujeres, entre 8 y 12 kg según el punto de partida. La JOWY es una forma económica de entrar en el mundo de la kettlebell sin comprometer la calidad.",
    faqs: [
      { q: "¿Es mejor la kettlebell de hierro o la de PVC?", a: "La de hierro es el formato clásico y el preferido para uso intensivo, pero daña el suelo si se apoya sin cuidado. La de PVC con relleno de arena, como la JOWY, es más suave con las superficies del hogar y perfectamente válida para el entrenamiento doméstico. La diferencia de rendimiento entre ambas es nula; la diferencia práctica en casa, con un parquet de por medio, es importante." },
      { q: "¿Se puede entrenar solo con kettlebell?", a: "Sí, perfectamente. Muchos programas de fuerza y acondicionamiento se estructuran enteramente alrededor de la kettlebell: sus movimientos balísticos aportan el cardio y los de fuerza trabajan los patrones fundamentales. La única limitación es la variedad de carga: con un solo peso, la progresión tiene un techo que tarde o temprano pide añadir otra kettlebell más pesada o mancuernas." },
      { q: "¿La kettlebell sirve para perder grasa?", a: "Sí, especialmente los circuitos de swings e intervalos. La densidad de trabajo que permite en poco tiempo genera un gasto calórico similar al de un HIIT, pero con mucho menor impacto articular. Es una de las herramientas más eficientes por minuto de entrenamiento para perder grasa preservando la masa muscular, que es justo lo que interesa en un proceso de definición." },
      { q: "¿Cuánto tiempo al día hay que entrenar con kettlebell para ver resultados?", a: "Sesiones de 20-30 minutos, 3 o 4 veces por semana, bastan para notar mejoras en fuerza y resistencia en 3-4 semanas. La kettlebell permite sesiones cortas e intensas gracias a su carácter funcional, lo que la hace especialmente adecuada para quienes disponen de poco tiempo y necesitan aprovechar cada minuto de entrenamiento." },
    ],
  },

  "bandas-elasticas-musculacion-guia": {
    intro: "Las bandas elásticas son el equipamiento de fuerza con mejor relación entre precio y versatilidad del mercado. Con una inversión mínima puedes trabajar prácticamente todos los grupos musculares, añadir resistencia a los ejercicios de peso corporal y hacer movilidad y rehabilitación. Esta guía explica cómo elegirlas y cómo usarlas bien para sacarles todo el partido.",
    sections: [
      {
        heading: "Tipos de bandas elásticas",
        body: "Hay tres tipos principales y conviene no confundirlos. Las bandas de loop o bucle son un aro cerrado de distintos grosores, que se usan para sentadillas, hip thrusts, dominadas asistidas y trabajo de glúteo. Las bandas de resistencia con asas, del tipo tubo, incluyen mangos y sirven para imitar los movimientos de máquina, como el curl, el press o el remo; las Fokky son de este tipo. Y las minibands son pequeños aros pensados para la activación de glúteo y cadera, habituales en el calentamiento. Elegir el tipo correcto depende de qué ejercicios quieras priorizar.",
      },
      {
        heading: "Niveles de resistencia: cómo elegir",
        body: "Las Fokky incluyen cuatro niveles diferenciados por color: amarillo (3,6-4,5 kg), rojo (6,8-9 kg), azul (11,3-13,6 kg) y púrpura (13,6-15,9 kg). La lógica de uso es escalonada: el amarillo, para calentamiento y ejercicios de movilidad; el rojo, para curl y press ligero; el azul, para remo y curl pesado; y el púrpura, para añadir resistencia a la sentadilla o al peso muerto. Tener el rango completo permite ajustar la carga a cada ejercicio y a cada grupo muscular, igual que se haría cambiando el peso de una mancuerna.",
      },
      {
        heading: "Fokky bandas elásticas: análisis",
        body: "Las Fokky son de TPE sin látex, lo que las hace aptas para personas con alergia al látex, un argumento que a menudo se pasa por alto hasta que es un problema. Miden 1,8 metros, incluyen los cuatro niveles de resistencia y una bolsa de transporte. Son el primer paso de equipamiento más económico y razonable que existe: cubren un espectro de trabajo amplio por el precio de un par de cafés, y su material aguanta bien los ciclos de estiramiento del uso doméstico.",
        productSlug: "fokky-bandas-elasticas-set-4-tpe",
      },
      {
        heading: "Ejercicios principales con bandas",
        body: "Cinco ejercicios cubren lo esencial. El curl de bíceps: pisa la banda con un pie y flexiona el brazo. El press de hombro: coloca la banda bajo ambos pies y empuja hacia arriba. El remo de pie: engancha la banda a una superficie fija a la altura del pecho y tira hacia ti. La sentadilla con resistencia: pasa la banda por debajo de los pies y por encima de los hombros para añadir carga al gesto. Y el hip thrust con banda: coloca la banda sobre las caderas con la espalda apoyada en un sofá. Con estos cinco tocas empuje, tracción, pierna y glúteo.",
      },
      {
        heading: "Bandas de Decathlon: largas, minibands y de tela",
        body: "Decathlon vende los tres formatos más habituales. El lote Domyos de bandas largas trae tres de látex de 10, 20 y 30 kg para tren superior e inferior. Las minibands Domyos son tres bandas cortas de látex de 5, 6 y 7 kg (25 × 4 cm cerradas) para glúteos, piernas y brazos. Y el pack Corength de bandas de tela, de 10, 14 y 22 kg, es antideslizante, no se enrolla en el muslo y trae 15 ejercicios en un código QR. Las tres llevan látex, así que no son una opción si tienes alergia. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-lote-3-bandas-elasticas-musculacion-10-20-30kg",
        productSlugs: ["domyos-set-3-minibands","corength-pack-3-bandas-elasticas-textiles-gluteos"],
      },
      {
        heading: "Cuándo añadir kettlebell o mancuernas",
        body: "Las bandas son el primer paso, no el último. La señal de que has llegado a su límite es concreta: cuando el nivel azul o el púrpura ya no te suponen un desafío en los ejercicios principales, has alcanzado el techo de lo que la banda puede darte en ese movimiento. Ese es el momento de añadir una kettlebell o unas mancuernas, que aportan una resistencia mayor y, en el caso de la kettlebell, el componente balístico y de cardio que las bandas no replican. La base que construiste con las bandas sigue siendo válida; simplemente el cuerpo pide más.",
        productSlug: "jowy-kettlebell-pvc-16kg",
      },
    ],
    comparison: {
      headers: ["Nivel banda", "Resistencia aprox.", "Ejercicios ideales"],
      rows: [
        ["Amarillo", "3,6-4,5 kg", "Calentamiento, movilidad, hombro ligero"],
        ["Rojo", "6,8-9 kg", "Curl, press ligero, activación de glúteo"],
        ["Azul", "11,3-13,6 kg", "Remo, curl pesado, face pull"],
        ["Púrpura", "13,6-15,9 kg", "Sentadilla, peso muerto y dominadas asistidas"],
      ],
    },
    conclusion: "Las bandas elásticas son la forma más barata de empezar a entrenar con resistencia en casa. Las Fokky cubren todo el espectro inicial y pueden acompañarte durante meses. Cuando las superes, el siguiente paso natural son las mancuernas o la kettlebell, pero la base que construyes con las bandas es completamente válida y no tiempo perdido.",
    faqs: [
      { q: "¿Las bandas elásticas sirven para ganar músculo?", a: "Sí, especialmente al principio. El músculo responde a la tensión mecánica, y la banda la genera perfectamente en todo el recorrido del movimiento. La limitación aparece en usuarios avanzados, donde la resistencia máxima de la banda puede quedarse corta para seguir imponiendo un estímulo suficiente. Para los primeros meses de entrenamiento, sin embargo, son plenamente eficaces." },
      { q: "¿Se pueden romper las bandas elásticas?", a: "Sí, si se deterioran. Las de TPE, como las Fokky, tienen mejor resistencia al desgarro que las de látex y aguantan más ciclos de estiramiento. Para alargar su vida conviene no exponerlas al sol directo, no mantenerlas a tensión máxima de forma constante y sustituirlas en cuanto aparezcan grietas en el material, porque una banda que se rompe en tensión puede provocar un golpe." },
      { q: "¿Las bandas Fokky son aptas para personas con alergia al látex?", a: "Sí. Son de TPE, un elastómero termoplástico sintético que no contiene látex, y ese es precisamente uno de sus argumentos principales frente a las bandas de goma natural. Para quien tiene alergia al látex, es una diferencia que convierte un producto inutilizable en uno perfectamente seguro." },
      { q: "¿Cuántas bandas necesito para empezar?", a: "Con dos bandas ya puedes hacer un entrenamiento completo: una de resistencia ligera para el calentamiento y los ejercicios de hombro, y una de resistencia media-alta para el trabajo principal. El set de cuatro de las Fokky resulta conveniente porque te da la progresión completa desde el principio, sin tener que comprar niveles adicionales a medida que avanzas." },
    ],
  },

  "regalos-fitness-navidad-entrenar-en-casa": {
    intro: "Acertar con un regalo para alguien que entrena en casa es más fácil si piensas en cómo entrena y no en el aparato más llamativo. Aquí van cinco ideas del catálogo, con quién encaja cada una y qué conviene comprobar antes de comprar. Ninguno de los productos ha sido probado por nosotros: los datos proceden de la descripción del fabricante en Amazon, y en cada ficha puedes ver la disponibilidad actual.",
    quickPicks: [
      { productSlug: "lullax-neo36-mancuernas-ajustables", text: "Par de mancuernas ajustables de 2,5 a 36 kg con base, para quien ya entrena fuerza." },
      { productSlug: "jowy-kettlebell-pvc-16kg", text: "Kettlebell de 16 kg de PVC relleno de arena de acero, que no daña los suelos." },
      { productSlug: "fokky-bandas-elasticas-set-4-tpe", text: "Set de 4 bandas elásticas de TPE, un regalo económico y fácil de guardar." },
      { productSlug: "la-mente-es-maravillosa-esterilla-tpe", text: "Esterilla de TPE para yoga, estiramientos y trabajo de suelo." },
      { productSlug: "walkingpad-r1-pro-cinta-plegable", text: "Cinta plegable para andar bajo el escritorio, hasta 6 km/h, con control por app o mando." },
    ],
    sections: [
      {
        heading: "Cómo elegir el regalo según cómo entrena la persona",
        body: "Antes de comprar, tres preguntas ayudan a acertar. Primera: ¿dónde entrena y de cuánto espacio dispone? Una cinta o unas mancuernas con base ocupan más que unas bandas. Segunda: ¿qué material tiene ya? Regalar algo que ya posee es el error más habitual, así que merece la pena preguntar de forma discreta. Tercera: ¿cuál es su nivel? A quien empieza le conviene algo sencillo y versátil; a quien lleva tiempo entrenando le sirve más un complemento que le permita progresar. Si dudas, un regalo pequeño y útil suele funcionar mejor que uno grande y poco adecuado.",
      },
      {
        heading: "Para quien entrena fuerza: mancuernas ajustables y kettlebell",
        body: "Las mancuernas ajustables LULLAX NEO36 cubren, según el fabricante, un rango de 2,5 a 36 kg en 14 posiciones, vienen en par y con base, y equivalen a varias parejas de mancuernas tradicionales en un solo espacio. Son una opción para quien quiere progresar sin llenar la casa de pesas. La kettlebell JOWY de 16 kg es de PVC relleno de arena de acero, con mango ergonómico y sin dañar los suelos; encaja en quien ya tiene una base de fuerza y quiere ejercicios de cuerpo completo. Antes de regalar una kettlebell, conviene que la persona sepa qué peso maneja con comodidad.",
        productSlugs: ["lullax-neo36-mancuernas-ajustables", "jowy-kettlebell-pvc-16kg"],
      },
      {
        heading: "Regalos pequeños y fáciles de guardar: bandas y esterilla",
        body: "Un set de bandas elásticas es una idea económica para quien empieza o para quien viaja, porque ocupa muy poco y sirve para trabajo de fuerza y movilidad. La esterilla de TPE es un clásico útil para yoga, estiramientos y ejercicios de suelo. En ambos casos conviene fijarse en que el material y el grosor se ajusten al uso que va a tener, y en que la persona no tenga ya una.",
        productSlugs: ["fokky-bandas-elasticas-set-4-tpe", "la-mente-es-maravillosa-esterilla-tpe"],
      },
      {
        heading: "Para quien pasa el día sentado: cinta plegable bajo el escritorio",
        body: "La cinta plegable WalkingPad C2 está pensada para andar, no para correr: llega hasta 6 km/h, monta un motor de 2,0 HP, se controla con la app KS Fit o con mando a distancia, no necesita montaje y pesa 25 kg. Es una opción para quien teletrabaja y quiere moverse más durante el día. Es un regalo de mayor tamaño, así que comprueba que haya sitio para guardarla y que la persona la vaya a usar.",
        productSlug: "walkingpad-r1-pro-cinta-plegable",
      },
    ],
    comparisonHeading: "Comparativa rápida de los cinco regalos",
    comparison: {
      headers: ["Regalo", "Para quién encaja", "Espacio que ocupa", "Qué comprobar"],
      rows: [
        ["LULLAX NEO36 mancuernas ajustables", "Quien entrena fuerza y quiere progresar", "Medio: par con base", "Que no tenga ya mancuernas ajustables"],
        ["JOWY kettlebell 16 kg", "Quien ya tiene base de fuerza", "Pequeño", "Que el peso se ajuste a su nivel"],
        ["FOKKY set de 4 bandas", "Quien empieza o viaja", "Muy pequeño", "Que no tenga ya bandas"],
        ["Esterilla de TPE", "Yoga, estiramientos y suelo", "Pequeño (enrollada)", "Grosor y tamaño adecuados"],
        ["WalkingPad C2 plegable", "Quien teletrabaja y quiere moverse", "Grande: plegada ocupa menos", "Sitio para guardarla y uso real"],
      ],
    },
    conclusionHeading: "Conclusión",
    conclusion: "El mejor regalo es el que encaja con cómo y dónde entrena la persona. Si dudas, una opción pequeña y versátil como las bandas o la esterilla acierta con más facilidad que un aparato grande. Antes de comprar, comprueba en Amazon la disponibilidad, los plazos de entrega y las valoraciones de otros compradores, porque nosotros no hemos probado estos productos.",
    faqsHeading: "Preguntas frecuentes",
    sources: [
      { label: "ACSM — American College of Sports Medicine", url: "https://www.acsm.org/" },
      { label: "ACE — American Council on Exercise", url: "https://www.acefitness.org/" },
    ],
    faqs: [
      { q: "¿Qué regalo fitness es más seguro si no sé qué tiene ya la persona?", a: "Una opción pequeña y versátil, como un set de bandas elásticas o una esterilla, suele ser la más segura. Si puedes, pregunta de forma discreta qué material usa." },
      { q: "¿Conviene regalar una cinta de andar plegable?", a: "Solo si la persona la va a usar y tiene sitio para guardarla. Es un regalo de mayor tamaño y la cinta que revisamos está pensada para andar, no para correr." },
      { q: "¿Las mancuernas ajustables sirven para principiantes?", a: "Sí, porque permiten empezar con poco peso y subir poco a poco. Aun así, conviene que la persona aprenda primero la técnica de los ejercicios." },
      { q: "¿Dónde comprobar si el producto está disponible y llega a tiempo?", a: "En la ficha de Amazon de cada producto, donde aparecen la disponibilidad y la fecha estimada de entrega en ese momento." },
    ],
  },
  "entrenamiento-fuerza-casa-equipamiento-minimo": {
    intro: "Un home gym eficaz no requiere mucho espacio ni mucho dinero. Requiere elegir bien. Con tres piezas de equipamiento bien seleccionadas, con un presupuesto total contenido, puedes cubrir todos los patrones de movimiento fundamentales y entrenar durante años sin necesitar nada más. Esta guía explica qué comprar y por qué esa combinación concreta funciona.",
    sections: [
      {
        heading: "Los cinco patrones de movimiento que necesitas cubrir",
        body: "Todo el cuerpo se entrena con cinco patrones. La sentadilla trabaja cuádriceps y glúteos. El empuje horizontal (como las flexiones o el press de banca) trabaja pecho, hombro frontal y tríceps. El empuje vertical (el press de hombro) trabaja hombro y tríceps. El tirón horizontal (el remo) trabaja espalda y bíceps. Y la bisagra de cadera (el peso muerto o el swing) trabaja glúteos e isquiotibiales. Si tu equipamiento te permite ejecutar bien estos cinco patrones, tienes cubierto el cuerpo entero; lo demás son variantes y matices.",
      },
      {
        heading: "El equipamiento mínimo eficaz",
        body: "La combinación que cubre los cinco patrones con un presupuesto contenido es concreta: las bandas Fokky, las mancuernas ManiBoom de 15 kg y la kettlebell JOWY de 16 kg, tres compras de gama de entrada. Las bandas se encargan de los ejercicios de activación, la movilidad y el trabajo de hombro ligero. Las mancuernas cubren el press, el curl, el remo y todo el trabajo unilateral con progresión. Y la kettlebell aporta los swings, el goblet squat y el cardio integrado. Cada pieza tapa un hueco que las otras dos no cubren bien.",
        productSlug: "maniboom-mancuernas-hexagonales-15kg",
      },
      {
        heading: "Lo que no necesitas",
        body: "Igual de importante es saber en qué no gastar. No necesitas una barra con pesas: las mancuernas cubren los mismos patrones con más versatilidad y menos volumen para el hogar. No necesitas un banco de pesas: el suelo sirve para el press (el press de suelo incluso protege el hombro) y un sofá para el remo inclinado. Y no necesitas máquinas de cables: las bandas elásticas las sustituyen para el trabajo de tracción y de aislamiento. Evitar estas tres compras te ahorra mucho dinero y varios metros cuadrados sin perder nada relevante.",
        productSlug: "fokky-bandas-elasticas-set-4-tpe",
      },
      {
        heading: "Rutina de 3 días con este equipamiento",
        body: "Con las tres piezas se monta una rutina completa de tres días. Día A, empuje y core: press de hombro con mancuernas, flexiones con banda de resistencia, extensión de tríceps con banda y plancha. Día B, tirón y bisagra: remo con mancuerna, curl de bíceps con banda, swing con kettlebell y peso muerto rumano con mancuernas. Día C, pierna y cuerpo completo: goblet squat con kettlebell, zancada con mancuernas, hip thrust con banda y burpees con kettlebell. Tres sesiones que, alternadas con descanso, cubren todo el cuerpo cada semana.",
        productSlug: "jowy-kettlebell-pvc-16kg",
      },
    ],
    comparison: {
      headers: ["Equipamiento", "Patrones que cubre", "Imprescindible"],
      rows: [
        ["Fokky bandas", "Empuje ligero, tirón y activación", "Para empezar"],
        ["ManiBoom 15 kg", "Empuje, tirón y sentadilla", "Sí"],
        ["JOWY Kettlebell 16 kg", "Bisagra, cardio y sentadilla", "Complemento clave"],
      ],
    },
    conclusion: "Con un presupuesto contenido tienes equipamiento para cubrir los patrones de movimiento fundamentales durante años. El truco no está en tener mucho, sino en elegir tres piezas que se complementen bien. Cuando ese equipamiento se te quede pequeño, será señal de que has avanzado lo suficiente como para justificar una inversión mayor, como unas mancuernas ajustables.",
    faqs: [
      { q: "¿Cuánto espacio necesito para este equipamiento?", a: "Las tres piezas juntas caben en una bolsa mediana y se guardan en cualquier armario. Durante el entrenamiento, con 2 por 2 metros de suelo libre es suficiente para ejecutar todos los ejercicios sin problemas. Es una de las grandes ventajas de esta combinación frente a una máquina o una barra: el espacio de almacenamiento es casi nulo." },
      { q: "¿Puedo ganar músculo con poco equipamiento y poco presupuesto?", a: "Sí, especialmente en los primeros 6 a 12 meses, cuando el cuerpo responde de forma notable a cualquier estímulo de resistencia nuevo. Las ganancias iniciales de fuerza y masa muscular no requieren pesos máximos, sino progresión constante y buena técnica, y eso se consigue de sobra con bandas, mancuernas y una kettlebell." },
      { q: "¿Hay un orden recomendado para comprar el equipamiento?", a: "Sí: primero las bandas, que cubren bastante por muy poco y permiten empezar de inmediato. Luego las mancuernas, que amplían el rango de ejercicios con peso libre y progresión. Y por último la kettlebell, que añade el componente funcional y el cardio integrado. Ese orden reparte el gasto y prioriza lo que más rendimiento da por lo que cuesta al principio." },
      { q: "¿Qué pasa cuando este equipamiento se queda pequeño?", a: "Es la señal de que has progresado. El siguiente paso natural son unas mancuernas ajustables, como las LULLAX NEO36, que permiten continuar la progresión de carga sin que el espacio ocupado crezca en proporción al peso disponible. Es la evolución lógica del home gym mínimo hacia uno con más recorrido." },
    ],
  },

  "rutina-mancuernas-casa-semana": {
    intro: "Una rutina bien estructurada con mancuernas puede darte resultados similares a los de un gimnasio, sin desplazamientos y con una inversión mínima en equipamiento. Esta rutina de cuatro días de trabajo cubre todos los grupos musculares con dos días de descanso, y funciona tanto para principiantes como para intermedios ajustando el volumen y la carga.",
    sections: [
      {
        heading: "Principios de la rutina",
        body: "La rutina se organiza con una división empuje/tirón que optimiza la recuperación: los músculos de empuje descansan mientras trabajan los de tirón, y viceversa. La progresión es semanal: añade una o dos repeticiones, o aumenta el peso, cuando completes todas las series al máximo con buena técnica. El descanso entre series es de 60-90 segundos para principiantes y de 45-60 para intermedios. Estos tres principios (división inteligente, progresión y descanso adecuado) son los que convierten una lista de ejercicios en un programa que de verdad produce adaptaciones.",
      },
      {
        heading: "Día 1 — Pecho y tríceps",
        body: "El primer día trabaja el empuje horizontal y la extensión de codo. Press de mancuernas tumbado en el suelo, 4 series de 10; apertura de mancuernas, 3 de 12; press de hombro neutro, 3 de 10; extensión de tríceps, 3 de 12; y fondos en silla, 3 de 10. El press de suelo, además de no requerir banco, protege el hombro al limitar el rango en el punto de mayor tensión, lo que lo hace especialmente adecuado para entrenar en casa sin supervisión.",
        productSlug: "maniboom-mancuernas-hexagonales-15kg",
      },
      {
        heading: "Día 2 — Espalda y bíceps",
        body: "El segundo día trabaja el tirón horizontal y la flexión de codo. Remo con mancuerna unilateral, 4 series de 10 por lado; remo con ambas mancuernas inclinado, 3 de 12; curl de martillo, 3 de 12; curl de bíceps clásico, 3 de 10; y remo con agarre prono, 3 de 12. El trabajo unilateral del remo a una mano permite corregir descompensaciones entre los dos lados del cuerpo, algo que las máquinas de gimnasio con carga bilateral tienden a enmascarar.",
      },
      {
        heading: "Día 3 — Descanso activo",
        body: "El tercer día no es de entrenamiento de fuerza, pero tampoco de sofá. Movilidad articular, estiramientos o entre 20 y 30 minutos de caminata suave mantienen el cuerpo activo y favorecen la recuperación entre las sesiones de tren superior de los primeros dos días y las que vienen después. El descanso activo mejora el flujo sanguíneo a los músculos trabajados sin añadir fatiga, lo que ayuda a llegar al día 4 en mejores condiciones.",
      },
      {
        heading: "Día 4 — Hombros y core",
        body: "El cuarto día se centra en el empuje vertical y el trabajo del centro. Press de hombro bilateral, 4 series de 10; elevaciones laterales, 3 de 15; elevaciones frontales, 3 de 12; press Arnold, 3 de 10; plancha, 3 de 45 segundos; y crunch con mancuerna, 3 de 15. Las elevaciones laterales y frontales, con su alto número de repeticiones y peso ligero, complementan el trabajo pesado de press para desarrollar el hombro de forma completa en sus distintos ángulos.",
      },
      {
        heading: "Día 5 — Piernas y glúteos",
        body: "El quinto día trabaja el tren inferior al completo. Sentadilla goblet, 4 series de 12; zancada alternada, 3 de 10 por pierna; peso muerto rumano, 4 de 10; sentadilla búlgara, 3 de 8 por pierna; y hip thrust con mancuerna, 3 de 15. El tren inferior es donde antes se queda corta una mancuerna de peso fijo, porque las piernas son fuertes: aquí es donde unas mancuernas ajustables como las LULLAX NEO36 muestran su valor, al permitir cargar lo suficiente para que el estímulo siga siendo efectivo.",
        productSlug: "lullax-neo36-mancuernas-ajustables",
      },
      {
        heading: "Días 6 y 7 — Descanso",
        body: "El fin de semana es de recuperación completa. Tras cuatro días de trabajo de fuerza y uno de descanso activo, el cuerpo necesita dos días sin estímulo para completar la adaptación y reponer el sistema nervioso, no solo los músculos. Resistir la tentación de entrenar estos días es parte del programa: el músculo crece durante el descanso, y encadenar sesiones sin pausa produce estancamiento antes que progreso.",
      },
    ],
    plan: [
      {
        week: "Semanas 1-2: Adaptación",
        description: "Aprende la técnica de cada ejercicio. Elige el peso con el que completas las series sin llegar al fallo absoluto.",
        sessions: [
          "Día 1: Pecho y tríceps — press suelo 3×10, apertura 3×12, extensión tríceps 3×12, fondos silla 3×10",
          "Día 2: Espalda y bíceps — remo unilateral 3×10, curl martillo 3×12, curl bíceps 3×10",
          "Día 3: Descanso activo",
          "Día 4: Hombros y core — press hombro 3×10, laterales 3×15, plancha 3×40 s",
          "Día 5: Piernas — goblet squat 3×12, zancada 3×10, peso muerto rumano 3×10",
          "Días 6-7: Descanso",
        ],
      },
      {
        week: "Semanas 3-4: Volumen",
        description: "Añade una serie a cada ejercicio y aumenta el peso si completaste las series de las semanas anteriores.",
        sessions: [
          "Día 1: Pecho y tríceps — press suelo 4×10, apertura 4×12, press Arnold 3×10, fondos silla 4×10",
          "Día 2: Espalda y bíceps — remo unilateral 4×10, remo bilateral 3×12, curl martillo 4×12, curl bíceps 4×10",
          "Día 3: Descanso activo",
          "Día 4: Hombros y core — press hombro 4×10, laterales 3×15, frontales 3×12, plancha 3×45 s, crunch 3×15",
          "Día 5: Piernas — goblet squat 4×12, zancada 4×10, peso muerto rumano 4×10, sentadilla búlgara 3×8, hip thrust 3×15",
          "Días 6-7: Descanso",
        ],
      },
    ],
    conclusion: "Con esta rutina y un par de mancuernas tienes un programa de entrenamiento completo que puede acompañarte durante meses. La clave es la progresión: añadir carga o repeticiones semana a semana es lo que produce las adaptaciones. Sin progresión, el cuerpo se estanca por muy bien diseñada que esté la rutina.",
    faqs: [
      { q: "¿Puedo hacer esta rutina si solo tengo un par de mancuernas de peso fijo?", a: "Sí, con adaptaciones. Si el peso resulta bajo para algunos ejercicios, sobre todo los de pierna, añade repeticiones o reduce el descanso para mantener el estímulo suficiente. Las mancuernas ajustables, como las LULLAX NEO36, resuelven este problema de raíz al permitir cambiar el peso en segundos según lo que pida cada ejercicio." },
      { q: "¿Es necesario un banco de pesas para esta rutina?", a: "No. El press de pecho se hace en el suelo, en la variante llamada press de suelo, que además protege el hombro al limitar el rango en el punto de mayor tensión. El remo inclinado se puede hacer apoyado en el sofá o en una silla. La rutina está diseñada precisamente para no depender de un banco, que ocupa espacio y encarece el equipamiento." },
      { q: "¿Cuánto tiempo dura cada sesión?", a: "Entre 35 y 50 minutos, según los descansos y la velocidad de ejecución. Con descansos de 60 segundos, las sesiones de los días de tren superior rondan los 40 minutos, mientras que las de piernas, con más ejercicios compuestos y descansos algo más largos, pueden llegar a los 50. Es un tiempo perfectamente compatible con una rutina diaria ocupada." },
      { q: "¿Cuándo debo aumentar el peso?", a: "Cuando completas todas las series y repeticiones indicadas con la última repetición limpia pero desafiante, ni fácil ni al fallo. Si terminas las series con claramente más margen, sube el peso. Si no llegas a las repeticiones indicadas con buena técnica, bájalo. Esa autorregulación sesión a sesión es lo que mantiene la progresión sin lesiones." },
    ],
  },

  "mejor-esterilla-yoga-casa-2025": {
    intro: "Elegir una esterilla de yoga no es complicado si sabes qué criterios importan realmente. Esta guía compara dos esterillas de Amazon — TOPLUS y La Mente Es Maravillosa — y las de yoga y pilates de Decathlon para que elijas según tu práctica, no según el precio.",
    sections: [
      {
        heading: "Los 4 criterios que determinan una buena esterilla",
        body: "Cuatro factores concentran casi toda la decisión. Grosor: el rango de 4 a 6 mm es el ideal para yoga. Menos de 4 mm es incómodo en las posturas de rodillas; más de 8 mm compromete la estabilidad en los equilibrios. Material: el TPE es ligero, no lleva PVC ni látex y es más ecológico; el PVC dura más y agarra mejor con sudor, pero tiene peor perfil medioambiental. Adherencia: el antideslizante por ambas caras es imprescindible, porque una esterilla que se mueve sobre el parquet arruina cualquier secuencia. Medidas: 183x61 cm es el estándar, y si mides más de 1,80 m conviene verificar que la longitud te cubre.",
      },
      {
        heading: "TOPLUS 6mm — la más gruesa y específica",
        body: "La TOPLUS ofrece 6 mm confirmados de TPE de doble capa con una textura antideslizante patentada que agarra incluso con sudor, e incluye correa de hombro para el transporte. No lleva PVC, látex, ftalatos ni químicos tóxicos. Es la opción si practicas sobre suelo duro o si tu estilo es dinámico y hace sudar.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "La Mente Es Maravillosa — la más completa por precio",
        body: "La esterilla de La Mente Es Maravillosa está fabricada en TPE con certificación SGS (sin PVC, PER ni tóxicos), es antideslizante por ambas caras y de alta densidad. Incluye bolsa de transporte, correa y un e-book de ejercicios en español. El conjunto completo la convierte en la opción llave en mano para empezar.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "Esterillas de Decathlon para yoga y para pilates",
        body: "Decathlon separa las esterillas de yoga de las de pilates, y conviene hacer lo mismo al elegir. Para yoga, la Kimjaly suave de 5 mm mide 185 × 61 cm, es de EVA, pesa 850 g y trae líneas de alineación y correa; la Kimjaly ultraadherente, de 4 mm y 185 × 65 cm, combina base de caucho natural y una capa de poliuretano que agarra más en yoga dinámico (si tienes alergia al látex, el caucho natural es un dato a tener en cuenta). Para pilates y ejercicios en el suelo, las Domyos de espuma son más gruesas: 15 mm en 170 × 58 cm o 10 mm en 160 × 55 cm, y están pensadas para usarlas descalzo. Una esterilla tan gruesa amortigua mejor rodillas y columna, pero resulta inestable en posturas de equilibrio. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "kimjaly-esterilla-yoga-suave-5mm",
        productSlugs: ["kimjaly-esterilla-yoga-ultraadherente-4mm","domyos-esterilla-pilates-500-15mm"],
      },
    ],
    comparison: {
      headers: ["Criterio", "TOPLUS 6mm", "La Mente Es Maravillosa"],
      rows: [
        ["Grosor", "6mm confirmados", "No especificado en ficha"],
        ["Material", "TPE doble capa", "TPE certificado SGS"],
        ["Antideslizante", "Patentado ambas caras", "Sí ambas caras"],
        ["Extras", "Correa de hombro", "Bolsa + correa + e-book"],
        ["Mejor para", "Suelo duro y práctica intensa", "Empezar con todo incluido"],
      ],
    },
    conclusion: "Misma gama de precio y ninguna es mala compra. La TOPLUS gana si quieres saber exactamente qué grosor tienes y practicas sobre suelo duro o con estilos que hacen sudar. La Mente Es Maravillosa gana si quieres llevarte el conjunto resuelto — bolsa, correa y guía en español — desde el primer día.",
    faqs: [
      { q: "¿Qué grosor de esterilla es mejor para yoga?", a: "Entre 4 y 6 mm es el rango estándar. Con menos de 4 mm las posturas de rodillas son incómodas; con más de 8 mm la esterilla es demasiado blanda para los equilibrios. La TOPLUS de 6 mm está en el límite superior del rango recomendado, lo que la hace especialmente cómoda para trabajo de suelo." },
      { q: "¿Se puede usar la esterilla de yoga para pilates?", a: "Sí. Las esterillas de yoga y pilates son prácticamente intercambiables para uso doméstico. La diferencia está en que el pilates a veces usa accesorios específicos (foam roller, aro) que se usan sobre la esterilla." },
      { q: "¿Cuánto dura una esterilla de yoga de TPE?", a: "Con uso regular (3-4 sesiones semanales) y almacenamiento correcto (enrollada, fuera del sol directo), entre 3 y 5 años. El TPE no tiene la durabilidad del PVC puro, pero su menor impacto ambiental y su ausencia de tóxicos son argumentos relevantes para muchas personas." },
      { q: "¿Cómo se limpia una esterilla de yoga?", a: "Con un paño húmedo y jabón neutro después de cada sesión intensa. Para una limpieza más profunda, agua y vinagre blanco en partes iguales. Deja secar al aire completamente antes de enrollarla — guardarla húmeda favorece el moho y el deterioro del material." },
    ],
  },

  "esterilla-tpe-vs-pvc-diferencias": {
    intro: "TPE y PVC son los dos materiales más comunes en esterillas de yoga domésticas. La diferencia no es solo de precio: afecta al agarre, la durabilidad, el impacto ambiental y la seguridad del material. Esta guía explica cuál conviene según el uso.",
    sections: [
      {
        heading: "PVC: el material clásico",
        body: "El PVC es un polímero sintético muy duradero, capaz de aguantar más de 10 años con buen cuidado, y ofrece un excelente agarre incluso con sudor, motivo por el que ha sido el estándar durante décadas. Sus desventajas son ambientales y de composición: puede contener ftalatos y otros aditivos, no es biodegradable y suele desprender un olor intenso cuando es nuevo.",
      },
      {
        heading: "TPE: la alternativa moderna",
        body: "El TPE es un elastómero termoplástico sin PVC, sin látex y sin ftalatos, más ligero que el PVC y con menor impacto ambiental; algunas variantes son incluso reciclables. Su agarre en seco es muy bueno, aunque ligeramente inferior al del PVC cuando hay mucho sudor en práctica intensa. Su vida útil es algo menor que la del PVC de calidad (3-5 años frente a los 8-10 años de un buen PVC).",
      },
      {
        heading: "TOPLUS TPE 6mm — agarre optimizado para práctica intensa",
        body: "La textura antideslizante patentada de la TOPLUS compensa la desventaja habitual del TPE con sudor. Es la esterilla para quien practica estilos dinámicos como vinyasa o power yoga y no quiere renunciar a los beneficios del TPE: ligereza, ausencia de tóxicos y menor impacto ambiental.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "La Mente Es Maravillosa — TPE certificado SGS",
        body: "La certificación SGS verifica la ausencia de PVC, PER y sustancias tóxicas, un nivel de garantía que muchas esterillas no ofrecen. Para práctica de yoga estático, meditación o pilates, donde el sudor no es el factor crítico, es la opción con mejor ratio precio/valor, y además llega con bolsa, correa y e-book en español.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
    ],
    comparison: {
      headers: ["Criterio", "TPE", "PVC"],
      rows: [
        ["Toxicidad", "Sin PVC ni ftalatos", "Puede contener aditivos"],
        ["Agarre en seco", "Muy bueno", "Muy bueno"],
        ["Agarre con sudor", "Bueno", "Excelente"],
        ["Durabilidad", "3-5 años", "8-10 años"],
        ["Peso", "Más ligero", "Más pesado"],
        ["Impacto ambiental", "Menor", "Mayor"],
      ],
    },
    conclusion: "Si practicas estilos dinámicos con mucho sudor y priorizas la durabilidad máxima, el PVC tiene ventajas objetivas. Para todo lo demás — yoga estático, pilates, estiramientos, meditación — el TPE es la opción más recomendable por su perfil de seguridad y su menor impacto ambiental.",
    faqs: [
      { q: "¿Es el TPE tóxico?", a: "No. El TPE no contiene PVC, ftalatos ni látex. Las esterillas con certificación SGS, como la de La Mente Es Maravillosa, han sido analizadas por un laboratorio independiente para verificar la ausencia de sustancias tóxicas." },
      { q: "¿Las esterillas de PVC huelen mucho?", a: "Las nuevas sí suelen tener un olor químico notable que desaparece con el tiempo y la ventilación. Las de TPE generalmente huelen menos. Si eres sensible a los olores, el TPE es más conveniente." },
      { q: "¿Puedo reciclar una esterilla de yoga de TPE?", a: "Depende de las instalaciones locales y del fabricante. Algunas marcas tienen programas de reciclaje. El TPE es técnicamente reciclable, pero no siempre hay infraestructura local para hacerlo. El PVC es mucho más difícil de reciclar." },
      { q: "¿Cuál es más barata a largo plazo, la TPE o la PVC?", a: "A igualdad de calidad, el PVC puede durar el doble que el TPE, así que el coste por año de uso puede ser similar o incluso inferior para el PVC. Pero la diferencia de durabilidad solo se produce con esterillas de PVC de buena calidad; las baratas se deterioran igual de rápido que las de TPE medianas." },
    ],
  },

  "toplus-esterilla-analisis": {
    intro: "La TOPLUS es la esterilla de yoga con la especificación técnica más clara del catálogo: 6 mm de TPE doble capa, textura antideslizante patentada y libre de PVC, látex y ftalatos. Esta guía analiza qué significa cada característica en la práctica y para quién es la compra correcta.",
    sections: [
      {
        heading: "6mm de grosor: qué aporta",
        body: "Los 6 mm sitúan a la TOPLUS en el límite superior del rango recomendado para yoga (4-6 mm). Es más cómoda que una esterilla estándar de 4 mm en las posturas de rodillas y en el trabajo de suelo extenso. Es también el punto en el que algunos practicantes avanzados perciben que pierde algo de estabilidad en equilibrios muy exigentes, aunque para el 95% de las sesiones domésticas eso no supone ninguna diferencia.",
      },
      {
        heading: "La textura antideslizante patentada: en qué se diferencia",
        body: "La mayoría de esterillas de TPE ofrecen buen agarre en seco pero flojean con sudor en comparación con el PVC. La textura patentada de la TOPLUS busca compensar eso, y los usuarios de estilos dinámicos (vinyasa, flow) son los que más la valoran en comparación con otras esterillas de TPE que no incorporan esa textura.",
      },
      {
        heading: "TPE doble capa: por qué importa",
        body: "La estructura de doble capa combina una capa superior más blanda para el confort y una inferior más firme para la estabilidad. Aporta mayor densidad y durabilidad que el TPE de capa única, y mejora la resistencia al desgarro con el uso continuado, un factor que influye directamente en cuántos años dura la esterilla.",
      },
      {
        heading: "Para quién es la TOPLUS",
        body: "La TOPLUS encaja con practicantes de yoga dinámico que buscan agarre con sudor, con personas que entrenan sobre suelo muy duro (baldosa, parquet frío), con quienes tienen rodillas sensibles y necesitan el amortiguamiento extra de 6 mm, y con quien quiere saber exactamente qué grosor está comprando, porque la ficha especifica el dato.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "TOPLUS vs La Mente Es Maravillosa",
        body: "La TOPLUS gana en grosor confirmado y en textura específica para práctica intensa. La Mente Es Maravillosa gana en el paquete completo (bolsa + correa + e-book) y en la certificación SGS del material. A casi el mismo precio, la elección depende de si priorizas la especificación técnica o el conjunto llave en mano.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
    ],
    comparison: {
      headers: ["Aspecto", "TOPLUS 6mm", "La Mente Es Maravillosa"],
      rows: [
        ["Grosor", "6mm especificado", "No especificado"],
        ["Textura antideslizante", "Patentada", "Estándar"],
        ["Material", "TPE doble capa", "TPE cert. SGS"],
        ["Bolsa incluida", "No", "Sí"],
        ["E-book ejercicios", "No", "Sí en español"],
      ],
    },
    conclusion: "La TOPLUS es la esterilla para quien tiene claro que va a practicar yoga de forma regular y quiere la mejor especificación técnica posible en la gama de entrada. Si lo que buscas es empezar con todo lo necesario incluido, La Mente Es Maravillosa te da eso en un rango de precio muy parecido.",
    faqs: [
      { q: "¿La TOPLUS se desliza sobre el parquet?", a: "La textura antideslizante de la cara inferior está diseñada específicamente para suelos duros. Los usuarios la valoran especialmente en parquet y baldosa, donde las esterillas sin esa textura tienden a resbalar." },
      { q: "¿La TOPLUS es buena para pilates además de yoga?", a: "Sí. Sus 6 mm de grosor la hacen especialmente cómoda para el trabajo de suelo del pilates, donde muchos ejercicios se ejecutan sobre rodillas y espalda. El agarre es también adecuado para los movimientos de pilates." },
      { q: "¿Se puede enrollar la TOPLUS con facilidad?", a: "Sí. El TPE doble capa es lo suficientemente flexible para enrollarse con facilidad, aunque algo más rígido que el TPE de capa única. La correa de hombro incluida facilita el transporte una vez enrollada." },
      { q: "¿Cuánto pesa la TOPLUS?", a: "Las esterillas de TPE de 6 mm suelen pesar entre 1 y 1,5 kg. Consulta la ficha del producto para el dato exacto, ya que el peso es relevante si vas a transportarla regularmente." },
    ],
  },

  "pilates-casa-principiantes-guia": {
    intro: "El pilates en casa no requiere reformer ni ninguna máquina. Con una esterilla, 20 minutos y la guía correcta, puedes hacer una sesión completa de pilates de suelo que trabaja el core, la postura y la flexibilidad. Esta guía explica cómo empezar sin conocimientos previos.",
    sections: [
      {
        heading: "Qué es el pilates y en qué se diferencia del yoga",
        body: "El pilates es un método desarrollado por Joseph Pilates a principios del siglo XX centrado en el fortalecimiento del core (el centro del cuerpo), la alineación postural y el control del movimiento. A diferencia del yoga, no tiene componente filosófico o espiritual: es puro trabajo de cuerpo con énfasis en la precisión y la respiración. Para quien busca mejorar la postura, aliviar el dolor lumbar o fortalecer el centro del cuerpo, el pilates tiene ventajas específicas sobre el yoga.",
      },
      {
        heading: "Los beneficios reales del pilates",
        body: "El pilates mejora la postura reduciendo la cifosis y la lordosis excesivas, alivia el dolor lumbar porque el fortalecimiento del core descarga la columna, mejora el control corporal y la propiocepción, y aporta flexibilidad sin el componente de estiramiento extremo del yoga. Se usa además mucho en rehabilitación y fisioterapia, precisamente por su bajo impacto y su énfasis en el control.",
      },
      {
        heading: "Equipamiento mínimo para pilates en casa",
        body: "Una esterilla es todo lo que necesitas para empezar. La de La Mente Es Maravillosa, con su e-book incluido en español, es especialmente adecuada para principiantes porque trae material de referencia desde el primer día, además de bolsa y correa para guardarla y transportarla.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "Rutina de pilates de 20 minutos para principiantes",
        body: "Empieza con respiración lateral durante 2 minutos y con imprinting (contacto de la zona lumbar con el suelo) otros 2 minutos. Continúa con curl de cabeza en 3 series de 10, el hundred modificado con las piernas en mesa en 3 series de 10 respiraciones, y el roll up modificado en 3 series de 5. Sigue con single leg stretch en 3 series de 10 por pierna, puente de glúteos en 3 series de 12 y natación (Superman) en 3 series de 10. Cierra con el cat stretch durante 2 minutos.",
      },
      {
        heading: "La esterilla en pilates: por qué el grosor importa más que en yoga",
        body: "Muchos ejercicios de pilates se ejecutan tumbado sobre la columna vertebral o sobre las rodillas. Un grosor mínimo de 6 mm, como el de la TOPLUS, hace que esas posiciones sean cómodas durante los 20-30 minutos de una sesión, donde una esterilla fina acaba siendo molesta sobre la columna.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
    ],
    comparison: {
      headers: ["Ejercicio", "Músculos", "Series x Reps"],
      rows: [
        ["Hundred modificado", "Core, respiración", "3×10 resp."],
        ["Curl de cabeza", "Abdominales", "3×10"],
        ["Roll up modificado", "Core y espalda", "3×5"],
        ["Single leg stretch", "Core + piernas", "3×10 por pierna"],
        ["Puente de glúteos", "Glúteos + lumbar", "3×12"],
        ["Natación", "Espalda y glúteos", "3×10"],
      ],
    },
    conclusion: "El pilates en casa es una práctica con beneficios muy concretos para la postura, el dolor lumbar y el control corporal, y no necesita más que una esterilla para empezar. Con 20 minutos tres veces por semana, los beneficios se notan en 3-4 semanas de práctica regular.",
    faqs: [
      { q: "¿Cuántas veces por semana hay que hacer pilates para ver resultados?", a: "Con tres sesiones semanales de 20-30 minutos se notan mejoras en postura y fuerza de core en 3-4 semanas. Con dos sesiones ya hay beneficio, aunque la progresión es más lenta. Lo importante es la regularidad." },
      { q: "¿El pilates ayuda a perder peso?", a: "No es su función principal, aunque sí quema calorías. El pilates está más orientado a la composición corporal (tonificación y postura) que a la pérdida de grasa. Combinado con ejercicio cardiovascular, produce mejores resultados globales que cada uno por separado." },
      { q: "¿Puedo hacer pilates con dolor de espalda?", a: "El pilates de suelo bien ejecutado suele aliviar el dolor lumbar al fortalecer el core. Pero si el dolor es agudo o tiene una causa diagnosticada, consulta con tu médico o fisioterapeuta antes de empezar." },
      { q: "¿Necesito un reformer para hacer pilates en casa?", a: "No. El pilates de suelo (mat pilates) no necesita ninguna máquina. El reformer añade variedad y resistencia, pero los ejercicios de suelo son completamente efectivos y son los que practicaba el propio Joseph Pilates originalmente." },
    ],
  },

  "estiramientos-despues-ejercicio": {
    intro: "El estiramiento post-entrenamiento es la parte que más se salta y la que más se agradece a largo plazo. No mejora el rendimiento de forma directa, pero sí la recuperación, la flexibilidad acumulada y la sensación de bienestar posterior a la sesión. Esta guía explica qué hacer, cuánto tiempo y por qué.",
    sections: [
      {
        heading: "Qué dice la evidencia sobre estirar post-entrenamiento",
        body: "El estiramiento estático post-entrenamiento no previene el dolor muscular tardío (DOMS) de forma significativa: eso es un mito extendido. Lo que sí hace es mantener y mejorar la flexibilidad con el tiempo, porque el músculo cálido es más receptivo al estiramiento, mejorar la amplitud de movimiento articular a largo plazo, y favorecer la recuperación del sistema nervioso al reducir la activación simpática tras el esfuerzo. En resumen: no es magia, pero tiene valor real si se hace con consistencia.",
      },
      {
        heading: "Cuánto tiempo estirar",
        body: "Entre 10 y 15 minutos es suficiente si los estiramientos están bien elegidos, con 30-60 segundos por postura. No hay que forzar hasta el dolor: la sensación debe ser de tensión tolerable, no de dolor. El dolor en estiramiento es señal de que estás al límite del tejido, no de que estás progresando.",
      },
      {
        heading: "Los 6 estiramientos más importantes post-entrenamiento",
        body: "Prioriza seis estiramientos que cubren las zonas que más se tensan al entrenar. Estiramiento de isquiotibiales tumbado (con banda o toalla); la paloma para glúteos y piriforme, crucial si haces sentadillas o ciclismo; el flexor de cadera en zancada baja, que trabaja el iliopsoas, lo más tenso en corredores y ciclistas; el pecho en el suelo para el pectoral mayor, tras press y flexiones; el estiramiento de espalda en la postura del niño; y la rotación de columna tumbado.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "Usar bandas elásticas para estirar",
        body: "Las bandas permiten estirar isquiotibiales, cuádriceps y flexores de cadera con mayor control y menor riesgo que forzar el estiramiento sin asistencia. El nivel amarillo o rojo de las Fokky es ideal para este uso, porque aporta la tensión justa para asistir el estiramiento sin tirar en exceso.",
        productSlug: "fokky-bandas-elasticas-set-4-tpe",
      },
    ],
    comparison: {
      headers: ["Estiramiento", "Músculo objetivo", "Tiempo"],
      rows: [
        ["Isquiotibiales tumbado", "Isquiotibiales", "45s cada pierna"],
        ["Paloma", "Glúteo y piriforme", "60s cada lado"],
        ["Flexor de cadera", "Iliopsoas", "45s cada lado"],
        ["Pecho suelo", "Pectoral mayor", "45s cada lado"],
        ["Postura del niño", "Espalda y lumbares", "60s"],
        ["Rotación columna", "Espalda y oblicuos", "30s cada lado"],
      ],
    },
    conclusion: "10 minutos de estiramientos bien elegidos después de cada sesión es una inversión que se nota en semanas, no en días. No elimina el dolor muscular inmediato, pero sí mejora la flexibilidad acumulada y hace que las sesiones siguientes empiecen con el cuerpo más preparado.",
    faqs: [
      { q: "¿Se puede estirar antes de entrenar?", a: "Los estiramientos estáticos (mantener la postura) están mejor después. Antes del entrenamiento, el calentamiento dinámico (movilidad articular, activación) es más efectivo y seguro. El estiramiento estático pre-entrenamiento puede reducir temporalmente la fuerza muscular en los ejercicios que siguen." },
      { q: "¿Cuánto tiempo hay que mantener cada estiramiento?", a: "Entre 30 y 60 segundos por postura es el rango donde la evidencia muestra mejoras en flexibilidad. Menos de 20 segundos tiene poco efecto acumulado; más de 60 no añade beneficio adicional en la mayoría de los casos." },
      { q: "¿El estiramiento duele?", a: "No debe doler. La sensación correcta es de tensión tolerable. Si hay dolor agudo, has llegado al límite del tejido y hay riesgo de lesión. La flexibilidad mejora con consistencia, no con forzar." },
      { q: "¿Hay que estirar después de cada entrenamiento?", a: "Idealmente sí, aunque sea 5-10 minutos. Saltárselo una vez no pasa nada, pero saltárselo habitualmente acumula rigidez con el tiempo, especialmente en quienes ya son poco flexibles de base." },
    ],
  },

  "yoga-adelgazar-funciona": {
    intro: "El yoga no es la herramienta más eficiente para perder peso si lo comparamos con el cardio o el entrenamiento de fuerza en términos de calorías quemadas por hora. Pero eso no significa que no contribuya a la pérdida de peso — simplemente lo hace de formas más indirectas y sostenibles que el cardio puro.",
    sections: [
      {
        heading: "Cuántas calorías quema el yoga",
        body: "El gasto depende mucho del estilo. El hatha yoga, el más estático y meditativo, quema entre 150 y 250 kcal por hora. El vinyasa o power yoga, fluido y dinámico, entre 300 y 450 kcal por hora. El ashtanga, el más intenso, entre 400 y 600 kcal por hora. Para comparar, caminar quema 250-350 kcal por hora y correr a ritmo moderado entre 500 y 700. El yoga no es un quemador de calorías eficiente, pero tampoco es irrelevante.",
      },
      {
        heading: "Cómo contribuye el yoga a perder peso de forma indirecta",
        body: "El yoga ayuda a perder peso por tres vías indirectas. Reduce el cortisol: el estrés crónico eleva esta hormona, que promueve la acumulación de grasa abdominal, y el yoga la reduce de forma demostrada. Mejora la conciencia corporal: los practicantes tienden a tomar mejores decisiones alimentarias porque la práctica desarrolla la atención plena hacia las señales del cuerpo. Y mejora el sueño: el descanso insuficiente altera las hormonas del apetito (grelina y leptina) y aumenta el hambre, mientras que el yoga mejora la calidad del sueño.",
      },
      {
        heading: "Qué estilo de yoga es más efectivo para perder peso",
        body: "Para maximizar el gasto calórico, vinyasa, power yoga o ashtanga. Para los efectos indirectos (cortisol, sueño, consciencia corporal), cualquier estilo sirve. Para quien no tiene forma física de base, el hatha yoga o el yin yoga es la entrada sin riesgo de lesión.",
      },
      {
        heading: "La esterilla correcta para una práctica constante",
        body: "La constancia es el factor más importante en cualquier objetivo de pérdida de peso. Una esterilla que viene con un e-book de ejercicios en español, como la de La Mente Es Maravillosa, reduce la barrera de entrada para mantener la práctica, porque tienes desde el primer día una guía de qué hacer.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "Combinación óptima: yoga + cardio",
        body: "El yoga funciona como herramienta de recuperación, gestión del estrés y mejora de la consciencia corporal, y combinado con cardio (cinta o bicicleta) para el gasto calórico da lo mejor de ambos mundos. Esta combinación supera a cualquiera de las dos por separado para la pérdida de peso sostenida, y una esterilla como la TOPLUS de 6 mm te cubre la parte de yoga y estiramientos.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
    ],
    comparison: {
      headers: ["Estilo de yoga", "Calorías/hora aprox.", "Intensidad", "Mejor para"],
      rows: [
        ["Hatha", "150-250 kcal", "Baja", "Principiantes y recuperación"],
        ["Vinyasa", "300-450 kcal", "Media", "Pérdida de peso activa"],
        ["Power yoga", "350-500 kcal", "Media-alta", "Fuerza + pérdida de peso"],
        ["Ashtanga", "400-600 kcal", "Alta", "Practicantes avanzados"],
      ],
    },
    conclusion: "El yoga puede contribuir a la pérdida de peso, pero no principalmente por las calorías que quema. Lo hace reduciendo el cortisol, mejorando el sueño y desarrollando la conciencia corporal que lleva a mejores hábitos alimentarios. Combinado con cardio regular, es una herramienta muy eficaz. Como sustituto del cardio para adelgazar, no lo es.",
    faqs: [
      { q: "¿Cuánto tiempo hay que hacer yoga para perder peso?", a: "El yoga por sí solo necesita sesiones frecuentes (5-6 días por semana) para contribuir de forma significativa al déficit calórico. Combinado con cardio, con 3 sesiones semanales de yoga ya se obtienen los beneficios indirectos (cortisol, sueño, consciencia corporal) que apoyan la pérdida de peso." },
      { q: "¿El yoga de YouTube es igual de efectivo que el presencial?", a: "Para los efectos de pérdida de peso, sí. La respiración, el movimiento y la reducción del estrés no dependen de estar en un estudio. La diferencia está en la corrección postural: un profesor puede corregir la técnica en tiempo real, lo que importa más para evitar lesiones que para la pérdida de peso." },
      { q: "¿El yoga tensa o relaja los músculos?", a: "Ambas cosas: los estira (relaja la tensión crónica) y los fortalece (las posturas de equilibrio y fuerza como el perro boca abajo o el guerrero activan y fortalecen los músculos estabilizadores). El resultado neto es más tono muscular con más flexibilidad." },
      { q: "¿Es mejor el yoga hot para adelgazar?", a: "El yoga hot (en sala calentada a 38-40 °C) quema algo más de calorías por la mayor temperatura y el sudor. Pero la mayor parte de la diferencia es pérdida de agua, no de grasa. Para personas sanas sin contraindicaciones puede ser una opción válida; no es adecuado para embarazadas, personas con problemas cardiovasculares o hipotensión." },
    ],
  },

  "on-gold-standard-whey-analisis": {
    intro: "El Gold Standard Whey de Optimum Nutrition lleva más de tres décadas siendo la proteína de referencia mundial. No es el precio — hay proteínas más baratas. No es la proteína por servicio — hay fórmulas con cifras más altas en el etiquetado. Es la consistencia: sabor que disuelve sin grumos, calidad auditada y certificación antidopaje que justifican su precio a quien tiene criterio.",
    sections: [
      {
        heading: "Qué contiene realmente",
        body: "El Gold Standard es una mezcla de concentrado y aislado de suero con el aislado como ingrediente principal, lo que sitúa la calidad de la fuente proteica por encima de un concentrado puro. Aporta 24 g de proteína por servicio y 5,5 g de BCAAs naturales. Cuenta además con certificación Informed Choice, un análisis independiente que verifica la ausencia de sustancias prohibidas en el deporte de competición.",
      },
      {
        heading: "Por qué se disuelve sin grumos",
        body: "La textura es uno de los argumentos más mencionados por los usuarios. El procesado de ON elimina más sólidos no proteicos que la mayoría de concentrados estándar, lo que produce una solución más limpia al mezclarlo con agua. Para quien ha probado proteínas baratas que dejan grumos o textura arenosa, la diferencia es notable.",
      },
      {
        heading: "El bote de 2,26kg: análisis del formato",
        body: "El formato grande de 2,26 kg equivale a 73 servicios de 30 g. El bote grande compensa si el hábito ya está consolidado y se consume de forma regular, porque el coste por servicio baja frente a los formatos pequeños.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
      {
        heading: "ON Gold Standard vs Myprotein Impact Whey: cuál elegir",
        body: "El Gold Standard aporta certificación antidopaje (Informed Choice), un bote grande de 2,26 kg y mejor textura al mezclarse. La Myprotein Impact Whey es más barata por kilo y su formato de 1 kg supone menos compromiso si se empieza. Para quien compite en federación o valora la certificación, ON; para quien empieza o prioriza el coste, Myprotein.",
        productSlug: "myprotein-impact-whey-1kg-galletas",
      },
    ],
    comparison: {
      headers: ["Criterio", "ON Gold Standard 2,26kg", "Myprotein Impact 1kg"],
      rows: [
        ["Proteína/servicio", "24g", "21g"],
        ["Servicios", "73", "40"],
        ["Tipo de whey", "Concentrado + aislado", "Concentrado"],
        ["Certificación antidopaje", "Informed Choice", "No especificada"],
        ["Mejor para", "Calidad y certificación", "Ajustar el coste por servicio"],
      ],
    },
    conclusion: "El Gold Standard es la proteína para quien ya tiene claro que va a suplementarse regularmente y quiere la mejor combinación de calidad, textura y certificación del mercado. Si estás empezando o el precio es el criterio principal, Myprotein Impact Whey entrega calidad suficiente por mucho menos.",
    faqs: [
      { q: "¿El Gold Standard Whey engorda?", a: "No por sí solo. Es proteína en polvo: 1 g aporta 4 kcal como cualquier otro alimento. Integrada en una dieta equilibrada no engorda; si la añades por encima de las calorías que necesitas, sumará como cualquier otro alimento." },
      { q: "¿La certificación Informed Choice es importante?", a: "Solo si practicas deporte de competición bajo normas antidopaje. Para uso recreativo, la certificación no cambia el rendimiento ni la calidad de la proteína. Para un atleta federado, puede marcar la diferencia entre una sanción y no tenerla." },
      { q: "¿El sabor Doble Chocolate es el mejor?", a: "Es uno de los sabores más habituales y suele gustar a la mayoría. Pero el gusto es subjetivo. Si puedes, prueba el formato pequeño de otro sabor antes de comprar el bote grande." },
      { q: "¿Cuántos batidos da el bote de 2,26kg?", a: "73 servicios de 30 g. Con un batido diario, el bote dura aproximadamente 2,5 meses." },
    ],
  },

  "proteina-whey-antes-despues-entreno": {
    intro: "La pregunta de cuándo tomar la proteína whey ha generado más debate del que merece. La evidencia actual es clara: el momento importa mucho menos de lo que el marketing deportivo ha hecho creer. Lo que importa es la ingesta total del día.",
    sections: [
      {
        heading: "El mito de la ventana anabólica de 30 minutos",
        body: "Durante años se creyó que había una ventana de 30 minutos post-entrenamiento donde la proteína se absorbía de forma óptima. La investigación posterior ha demostrado que esa ventana es mucho más amplia: el efecto dura varias horas. Tomar el batido 2 horas después de entrenar produce prácticamente el mismo resultado que tomarlo inmediatamente.",
      },
      {
        heading: "Lo que sí importa: la distribución proteica del día",
        body: "La evidencia sí muestra beneficio en distribuir la proteína en 3-4 tomas a lo largo del día en lugar de consumirla toda en una comida. El músculo puede sintetizar proteína de forma más eficiente con aportes distribuidos (20-40 g por toma) que con una única ingesta grande concentrada en un solo momento.",
      },
      {
        heading: "Cuándo tomar el batido: recomendación práctica",
        body: "El mejor momento para tomar el batido es aquel en el que es más probable que lo hagas de forma consistente. Para la mayoría, eso significa después del entrenamiento (por costumbre y practicidad) o como snack entre comidas si no llegas a tu objetivo proteico con la dieta. Una whey de calidad como el Gold Standard cumple igual de bien en cualquiera de esos momentos.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
      {
        heading: "Proteína antes de dormir: ¿tiene sentido?",
        body: "Algunos estudios muestran que tomar proteína antes de dormir puede mejorar la síntesis muscular nocturna. La caseína (proteína de digestión lenta) tiene ventaja teórica aquí sobre el whey. Para uso práctico: si no llegas a tu ingesta proteica diaria, tomar el batido antes de dormir es mejor que no tomarlo, y una opción económica como la Impact Whey lo hace más sostenible.",
        productSlug: "myprotein-impact-whey-1kg-galletas",
      },
    ],
    comparison: {
      headers: ["Momento", "Evidencia", "Recomendación práctica"],
      rows: [
        ["Inmediatamente post-entreno", "Moderada — ventana más amplia de lo creído", "Práctico y conveniente, no imprescindible"],
        ["1-2 horas post-entreno", "Igual de efectivo", "Perfectamente válido"],
        ["Entre comidas", "Ayuda a distribuir la ingesta diaria", "Muy recomendable si no llegas con dieta"],
        ["Antes de dormir", "Moderada para caseína", "Válido si falta ingesta diaria"],
      ],
    },
    conclusion: "Toma la proteína cuando puedas hacerlo de forma consistente. La ventana anabólica existe pero es amplia. Lo único que demuestra impacto real en la síntesis muscular es llegar a tu objetivo proteico diario (1,6-2,2 g/kg). El momento exacto es un detalle menor comparado con la regularidad.",
    faqs: [
      { q: "¿Se puede tomar proteína whey sin entrenar?", a: "Sí. La proteína whey es simplemente proteína en polvo y se puede consumir cualquier día para completar la ingesta proteica diaria, independientemente de si has entrenado. No tiene ningún efecto negativo en días de descanso." },
      { q: "¿La proteína whey se puede mezclar con leche en lugar de agua?", a: "Sí, y el sabor mejora notablemente con leche. A cambio, añade calorías y lactosa. Para intolerantes, mejor con agua o bebida vegetal sin lactosa." },
      { q: "¿Cuánto tiempo dura la proteína whey abierta?", a: "La mayoría de fabricantes recomienda consumirla en 3-6 meses tras abrir. Guárdala en un lugar fresco y seco, bien cerrada. La humedad es el mayor enemigo del polvo de proteína." },
      { q: "¿La proteína whey produce acné?", a: "Algunos estudios sugieren una posible relación entre el consumo de proteína láctea y el acné en personas predispuestas, por el efecto insulinotrópico del suero. Si notas un empeoramiento del acné coincidiendo con el inicio de la suplementación, consulta con un dermatólogo." },
    ],
  },

  "creatina-monohidrato-guia-completa": {
    intro: "La creatina monohidrato es el suplemento deportivo con más respaldo científico de todos los existentes. Centenares de estudios publicados, uso documentado durante décadas, y recomendación sin reservas de la mayoría de organismos científicos del ámbito deportivo. Esta guía explica todo lo que necesitas saber para empezar.",
    sections: [
      {
        heading: "Cómo funciona la creatina en el músculo",
        body: "La creatina se almacena en el músculo como fosfocreatina, que actúa como reserva rápida de energía (ATP) para esfuerzos máximos de 5 a 30 segundos: una serie de sentadillas, un sprint, un salto. La suplementación satura esas reservas por encima del nivel que se alcanza con la dieta, lo que se traduce en poder hacer 1-2 repeticiones más por serie o mantener más potencia en el último sprint.",
      },
      {
        heading: "Protocolo de toma: con carga vs sin carga",
        body: "Con carga (20 g al día repartidos en 4 tomas durante 5-7 días, y luego 3-5 g diarios de mantenimiento) se saturan los depósitos en una semana, pero puede causar molestias digestivas. Sin carga (3-5 g al día desde el inicio) se alcanza el mismo nivel de saturación en 3-4 semanas sin efectos digestivos. Para la mayoría, el protocolo sin carga es más cómodo y produce el mismo resultado final.",
      },
      {
        heading: "Myprotein Creatina Monohidrato: análisis",
        body: "La Myprotein Creatina Monohidrato es monohidrato 100% puro sin sabor, con 83 servicios de 3 g, suficiente para casi tres meses a la dosis de mantenimiento habitual. Se mezcla en cualquier bebida sin alterar el sabor. Es la forma de creatina con más estudios detrás y la más eficaz por precio.",
        productSlug: "myprotein-creatina-monohidrato-250g",
      },
      {
        heading: "Creatina + proteína: cómo combinarlas",
        body: "La creatina mejora el rendimiento durante el entrenamiento; la proteína aporta el material con el que el músculo se reconstruye. Se complementan sin interferirse. La forma más práctica de tomarlas es mezclar los 3 g de creatina directamente en el batido de proteína post-entrenamiento.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
    ],
    comparison: {
      headers: ["Variante de creatina", "Evidencia", "Precio relativo", "Veredicto"],
      rows: [
        ["Monohidrato", "Muy alta — centenares de estudios", "Bajo", "La única necesaria"],
        ["HCL", "Limitada", "Alto", "No justifica el precio"],
        ["Buffered Kre-Alkalyn", "Limitada", "Alto", "No justifica el precio"],
        ["Micronizada", "Similar al monohidrato", "Ligeramente mayor", "Se disuelve mejor pero mismo efecto"],
      ],
    },
    conclusion: "La creatina monohidrato pura es todo lo que necesitas. Las variantes más caras (HCL, buffered) no han demostrado ventajas superiores al monohidrato en estudios de calidad. 3-5 g diarios de forma constante, sin ciclar, es el protocolo más efectivo y seguro.",
    conclusionHeading: "El protocolo que funciona",
    faqsHeading: "Dudas sobre el protocolo de creatina",
    sources: [
      { label: "International Society of Sports Nutrition — Position Stand: safety and efficacy of creatine supplementation", url: "https://link.springer.com/article/10.1186/s12970-017-0173-z" },
    ],
    faqs: [
      { q: "¿La creatina es segura para los riñones?", a: "En personas sanas, los estudios a largo plazo no han encontrado daño renal con la suplementación de creatina. Si tienes una patología renal previa, consulta con tu médico antes de suplementarte." },
      { q: "¿Hay que ciclar la creatina?", a: "No existe evidencia que respalde la necesidad de hacer ciclos o descansos. Se puede tomar de forma continua. Interrumpirla solo significa perder la saturación muscular y tardar semanas en recuperarla." },
      { q: "¿La creatina retiene líquidos?", a: "Produce retención de agua intramuscular (dentro del músculo), no subcutánea. Eso puede suponer 1-2 kg de peso en los primeros días, pero el efecto visual es de músculo más lleno, no de hinchazón bajo la piel." },
      { q: "¿La creatina funciona en mujeres?", a: "Sí, con los mismos beneficios documentados que en hombres. El perfil hormonal diferente hace que las mujeres no experimenten el mismo aumento de volumen muscular, pero los beneficios de rendimiento (más fuerza, mejor recuperación) son equivalentes." },
    ],
  },

  "myprotein-impact-whey-opinion": {
    intro: "La Myprotein Impact Whey democratizó la proteína de calidad en España. Ofrece 21 g de proteína por servicio, baja en grasa y carbohidratos, con una variedad de sabores muy amplia. Esta guía analiza qué hay detrás del precio y si la calidad justifica la popularidad.",
    sections: [
      {
        heading: "21g de proteína por servicio: qué significa",
        body: "La Impact Whey es un concentrado de suero, lo que significa que ronda el 70-80% de proteína en composición. La diferencia con un aislado (90% o más) es que conserva algo más de lactosa y grasa. Para la mayoría de personas es indiferente; los intolerantes a la lactosa pueden notar algo más la digestión.",
      },
      {
        heading: "El precio: cómo se compara con el mercado",
        body: "La Impact Whey es de las proteínas de calidad verificada más económicas por servicio disponibles en España: el bote de 1 kg da para unos 40 servicios de 21 g. Las marcas premium en el mismo formato suelen costar bastante más, lo que explica buena parte de su popularidad entre quienes empiezan.",
      },
      {
        heading: "El sabor galletas y crema: por qué gusta tanto",
        body: "Entre los usuarios de Myprotein, el sabor galletas y crema es uno de los que más se repiten. Se mezcla bien tanto con agua como con leche. Para quien no tiene mucha experiencia con proteínas, es una entrada fácil sin el sabor artificial que tienen algunas marcas.",
        productSlug: "myprotein-impact-whey-1kg-galletas",
      },
      {
        heading: "Impact Whey vs ON Gold Standard: cuál elegir",
        body: "Myprotein gana en precio por servicio y en variedad de sabores. ON gana en certificación antidopaje (Informed Choice), en un bote de mayor capacidad y en la textura al mezclarse. Para principiantes o quienes priorizan el precio, Myprotein; para uso avanzado o con motivaciones de certificación, ON.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
    ],
    comparison: {
      headers: ["Criterio", "Myprotein Impact 1kg", "ON Gold Standard 2,26kg"],
      rows: [
        ["Proteína/servicio", "21g", "24g"],
        ["Tipo", "Concentrado", "Concentrado + aislado"],
        ["Certificación", "No especificada", "Informed Choice"],
        ["Variedad sabores", "Muy amplia", "Moderada"],
        ["Mejor para", "Empezar, máximo ahorro", "Calidad premium y certificación"],
      ],
    },
    conclusion: "La Myprotein Impact Whey es la mejor opción relación calidad-precio del mercado español para quien empieza a suplementarse o prioriza el coste. Si buscas certificación antidopaje o el mejor perfil de textura, el Gold Standard de ON justifica pagar más.",
    faqs: [
      { q: "¿La Myprotein Impact Whey tiene lactosa?", a: "Sí, al ser un concentrado conserva algo de lactosa. Si tienes intolerancia significativa, puede causarte molestias digestivas. Myprotein ofrece versiones sin lactosa en su catálogo. La cantidad es menor que en un vaso de leche, así que la tolerancia varía por persona." },
      { q: "¿Myprotein es una marca de confianza?", a: "Sí. Es una de las marcas de nutrición deportiva más grandes de Europa, con fábricas propias en el Reino Unido y certificaciones de calidad. No tiene la antigüedad de ON pero sí un track record sólido." },
      { q: "¿Se puede comprar Myprotein en España?", a: "Sí, disponible online con entrega rápida, además de su propia web con frecuentes promociones y descuentos." },
      { q: "¿La Impact Whey sirve si no entreno de forma intensa?", a: "Sí. Es proteína en polvo, no un estimulante ni un quemador de grasa. Si no llegas a tu ingesta proteica diaria con la dieta, la whey la complementa perfectamente independientemente de la intensidad del entrenamiento." },
    ],
  },

  "suplementos-fitness-casa-necesarios": {
    intro: "El mercado de suplementos está lleno de productos que prometen más de lo que pueden cumplir. Esta guía separa lo que tiene respaldo científico de lo que es principalmente marketing, y establece el orden correcto de prioridades para alguien que entrena en casa.",
    sections: [
      {
        heading: "Nivel 0: lo que importa antes que cualquier suplemento",
        body: "Antes de gastar dinero en suplementos, tres cosas mandan: dormir 7-9 horas, una alimentación equilibrada con suficiente proteína, y constancia en el entrenamiento. Si alguno de estos tres falla, ningún suplemento compensará la diferencia. Los suplementos son el 5% del resultado — el resto es esta base.",
      },
      {
        heading: "Nivel 1 — creatina: el único suplemento con evidencia sólida para fuerza",
        body: "La creatina es el suplemento con mayor respaldo científico para mejorar el rendimiento en fuerza y potencia. Es barata, segura y efectiva. Si solo vas a tomar un suplemento, que sea este: su relación entre coste y beneficio no la iguala ningún otro producto. Si quieres comparar con otra marca especializada en suplementación deportiva, puedes mirar también la creatina de [Vitastrong](https://clk.tradedoubler.com/click?p=405503&a=3505836). Sea cual sea la marca, comprueba que el envase indique los gramos de creatina monohidrato por ración y que la lista de ingredientes no incluya añadidos innecesarios.",
        productSlug: "myprotein-creatina-monohidrato-250g",
      },
      {
        heading: "Nivel 2 — proteína whey: útil si no llegas con la dieta",
        body: "La proteína whey no es mágica: es simplemente proteína en polvo. Solo tiene sentido si no llegas a tu objetivo proteico diario (1,6-2,2 g/kg) con la dieta. Si ya lo cubres con la comida, la whey no aporta nada adicional. Como opción de calidad tienes el ON Gold Standard, y como opción económica la Myprotein Impact Whey.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
      {
        heading: "La whey económica para completar la proteína diaria",
        body: "Si el objetivo es simplemente llegar a la ingesta proteica sin gastar de más, la Myprotein Impact Whey cumple sobradamente con un coste por servicio contenido. Cualquier whey de calidad sirve para este propósito; lo que determina el resultado no es la marca, sino llegar al total de proteína del día. Si prefieres comparar con otra tienda especializada, también puedes mirar el catálogo de [Sportlive Nutrition](https://clk.tradedoubler.com/click?p=362254&a=3505836). Sea cual sea la marca, fíjate en lo mismo: los gramos de proteína por ración, la lista de ingredientes y el tamaño del envase. Como dice el apartado anterior, lo importante no es la marca, sino llegar al total de proteína del día.",
        productSlug: "myprotein-impact-whey-1kg-galletas",
      },
      {
        heading: "Nivel 3 — todo lo demás: leer con escepticismo",
        body: "El resto del mercado exige escepticismo. Los quemadores de grasa tienen evidencia débil y riesgos potenciales; los pre-entrenos funcionan por la cafeína, mientras que el resto de sus ingredientes tiene evidencia débil; los BCAAs son innecesarios si consumes suficiente proteína completa; y la glutamina carece de evidencia para usuarios recreativos. Mucho gasto para muy poco retorno.",
      },
    ],
    comparison: {
      headers: ["Suplemento", "Evidencia", "Para quién", "Prioridad"],
      rows: [
        ["Creatina monohidrato", "Muy alta", "Quien entrena fuerza o potencia", "1ª"],
        ["Proteína whey", "Alta si déficit proteico", "Quien no llega a 1,6g/kg con dieta", "2ª"],
        ["Cafeína", "Alta para rendimiento", "Quien tolera bien la cafeína", "Opcional"],
        ["BCAAs", "Baja si ingesta proteica suficiente", "Generalmente innecesarios", "No recomendado"],
        ["Quemadores de grasa", "Muy baja", "Nadie sin supervisión médica", "No recomendado"],
      ],
    },
    conclusion: "Para la mayoría de personas que entrenan en casa, creatina + proteína whey (si la dieta no cubre la proteína) es todo lo que necesitan. Empezar por la creatina. Añadir la whey solo si hay un déficit proteico real. Todo lo demás es opcional en el mejor caso e inútil en el peor.",
    conclusionHeading: "Por dónde empezar de verdad",
    faqsHeading: "Preguntas sobre suplementación básica",
    sources: [
      { label: "International Society of Sports Nutrition — Position Stand: safety and efficacy of creatine supplementation", url: "https://link.springer.com/article/10.1186/s12970-017-0173-z" },
      { label: "International Society of Sports Nutrition — Position Stand: Protein and Exercise", url: "https://link.springer.com/article/10.1186/s12970-017-0177-8" },
    ],
    faqs: [
      { q: "¿Los suplementos son peligrosos?", a: "Los suplementos básicos (creatina, proteína whey) son seguros para personas sanas con las dosis recomendadas y respaldo científico sólido. Otros productos (quemadores de grasa, pre-entrenos complejos) tienen evidencia mucho más débil y potenciales efectos secundarios. Consulta siempre con tu médico si tienes alguna patología." },
      { q: "¿A qué edad se pueden tomar suplementos?", a: "La proteína whey y la creatina no tienen restricciones de edad formales para adultos. Para menores de 18 años, consulta siempre con un médico o nutricionista antes de suplementarse." },
      { q: "¿Cuánto me voy a gastar en suplementos al mes?", a: "Depende del formato y de las ofertas del momento, así que consulta siempre el precio actual. Como referencia, la creatina monohidrato es de los suplementos más baratos por dosis (3-5 g al día) y la proteína whey es el mayor gasto si tomas una ración diaria. Juntos siguen siendo un presupuesto razonable para los dos suplementos con mayor respaldo científico." },
      { q: "¿Los suplementos sustituyen a una buena dieta?", a: "No. Los suplementos son complementos, no sustitutos. Una dieta equilibrada con suficiente proteína produce prácticamente los mismos resultados que la misma dieta más suplementos en principiantes. El margen de mejora que añaden los suplementos es real pero modesto." },
    ],
  },

  "proteina-vegana-vs-whey": {
    intro: "La proteína vegana ha mejorado notablemente en los últimos años. Ya no es solo una alternativa para veganos — tiene argumentos propios que la hacen interesante para cualquier persona. Esta guía compara ambas de forma honesta, sin el sesgo de la dieta de moda.",
    sections: [
      {
        heading: "El perfil de aminoácidos: la diferencia clave",
        body: "La proteína whey tiene un perfil completo de aminoácidos esenciales con alta concentración de leucina, el aminoácido que más activa la síntesis proteica muscular. La mayoría de proteínas vegetales son deficientes en uno o más aminoácidos esenciales. La excepción importante es la mezcla de guisante y arroz, que tiene un perfil bastante completo y es la referencia de la proteína vegana para deportistas.",
      },
      {
        heading: "Digestión y tolerancia",
        body: "La whey se digiere rápido (absorción en 1-2 horas), lo que la hace ideal post-entrenamiento, aunque puede causar molestias en intolerantes a la lactosa (concentrado) o sensibles a la proteína láctea. Las proteínas vegetales suelen digerirse más despacio y generalmente tienen mejor tolerancia digestiva; algunas personas con sensibilidad a los lácteos notan mejora al cambiar a proteína vegana.",
      },
      {
        heading: "Precio: whey sigue siendo más barata",
        body: "La proteína vegana de calidad suele costar entre un 20 y un 50% más que la whey de calidad equivalente. La Impact Whey de Myprotein es difícil de igualar en precio para proteínas vegetales de similar calidad, lo que sigue siendo un factor decisivo para muchos.",
        productSlug: "myprotein-impact-whey-1kg-galletas",
      },
      {
        heading: "¿Cuándo tiene sentido la proteína vegana?",
        body: "La proteína vegana tiene sentido para veganos y vegetarianos (que no tienen alternativa), para personas con intolerancia a la lactosa o sensibilidad a las proteínas lácteas, y para quienes prefieren reducir el consumo de productos animales por razones éticas o medioambientales. Para el resto, una whey como el Gold Standard sigue siendo más eficiente y económica.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
    ],
    comparison: {
      headers: ["Criterio", "Proteína whey", "Proteína vegana (guisante+arroz)"],
      rows: [
        ["Perfil aminoácidos", "Completo, rica en leucina", "Bastante completo en mezcla"],
        ["Digestión", "Rápida", "Más lenta"],
        ["Lactosa", "Sí (concentrado)", "No"],
        ["Precio típico", "Bajo", "Medio-alto"],
        ["Respaldo científico", "Muy alto", "Alto y creciente"],
        ["Mejor para", "Mayoría de deportistas", "Veganos, intolerantes, preferencia ética"],
      ],
    },
    conclusion: "La whey sigue siendo la opción más eficiente y económica para la mayoría de personas. La proteína vegana de calidad (mezcla guisante + arroz) es una alternativa completamente válida para veganos, intolerantes a la lactosa o quienes prefieren reducir el consumo animal, aunque a mayor precio. No es la dieta lo que determina los resultados — es la ingesta total de proteína diaria.",
    conclusionHeading: "La decisión, resumida",
    faqsHeading: "Dudas sobre proteína vegana vs whey",
    sources: [
      { label: "International Society of Sports Nutrition — Position Stand: Protein and Exercise", url: "https://link.springer.com/article/10.1186/s12970-017-0177-8" },
    ],
    faqs: [
      { q: "¿La proteína de guisante es completa?", a: "El guisante solo es deficiente en metionina. Por eso la proteína vegana de calidad combina guisante con arroz (rico en metionina), obteniendo un perfil más completo. La soja también tiene un perfil bastante completo por sí sola." },
      { q: "¿La proteína vegana produce los mismos resultados que la whey?", a: "Cuando la ingesta total de proteína y calorías es equivalente, los estudios recientes muestran diferencias mínimas en ganancia muscular entre whey y proteína de guisante. La diferencia práctica es pequeña si se consigue el objetivo proteico diario." },
      { q: "¿La proteína vegana tiene peor sabor?", a: "Históricamente sí. Las formulaciones actuales han mejorado mucho, pero en general la whey sigue siendo más fácil de hacer palatable. Los sabores de fruta y vainilla suelen funcionar mejor en proteínas vegetales que el chocolate." },
      { q: "¿Se puede mezclar proteína whey con proteína vegana?", a: "Sí, no hay ninguna incompatibilidad. Algunos deportistas mezclan ambas para diversificar el perfil de aminoácidos y la velocidad de digestión. No es necesario, pero tampoco contraproducente." },
    ],
  },

  "mejor-suplemento-pre-entreno": {
    intro: "El mercado de pre-entrenos mueve muchísimo dinero cada año. Muchos productos prometen energía explosiva, fuerza sobrehumana y concentración máxima. La realidad es más simple y más barata: hay dos ingredientes con evidencia real, el resto es mezcla de cafeína y marketing. Esta guía separa lo que funciona de lo que no.",
    sections: [
      {
        heading: "Los ingredientes con evidencia real",
        body: "Solo dos ingredientes de los pre-entrenos tienen respaldo científico sólido para mejorar el rendimiento: (1) Cafeína — el estimulante más estudiado del mundo. 3-6 mg por kg de peso corporal tomados 30-60 minutos antes del entrenamiento mejoran la fuerza, la resistencia y la concentración de forma demostrada. Una taza de café espresso tiene aproximadamente 60-80 mg. Un pre-entreno típico tiene 150-300 mg. (2) Creatina monohidrato — cuando se incluye en el pre-entreno, aporta el mismo beneficio que tomarla en cualquier otro momento. Ya analizamos en detalle la creatina: es el suplemento más respaldado para fuerza y potencia.",
        productSlug: "myprotein-creatina-monohidrato-250g",
      },
      {
        heading: "Los ingredientes con evidencia débil o nula",
        body: "Beta-alanina — produce hormigueo (parestesia) que muchos confunden con efecto. La evidencia sobre mejora real del rendimiento es mixta y los estudios positivos son en atletas de resistencia de alta intensidad, no en entrenamiento de fuerza doméstico. L-citrulina y arginina — mejora teórica del flujo sanguíneo ('pump'). Los estudios muestran efectos pequeños y variables. No justifican el precio premium de los pre-entrenos que los incluyen. BCAAs en el pre-entreno — si consumes suficiente proteína completa (whey, carne, huevos), los BCAAs adicionales no aportan nada adicional. Vitaminas del grupo B en megadosis — las vitaminas B tienen funciones esenciales en el metabolismo energético, pero tomar 10 veces la dosis diaria recomendada no produce 10 veces más energía.",
      },
      {
        heading: "El pre-entreno más barato y efectivo del mercado",
        body: "Un café expreso 30 minutos antes de entrenar + 3-5 g de creatina monohidrato mezclados en agua. Coste por sesión: muy bajo. Evidencia: la misma que cualquier pre-entreno premium. La cafeína del café funciona igual que la del bote de pre-entreno. La creatina es creatina independientemente del envase. Lo que pagas de más en un pre-entreno comercial es principalmente el marketing, el envase, los ingredientes secundarios sin evidencia y el sabor.",
        productSlug: "myprotein-creatina-monohidrato-250g",
      },
      {
        heading: "Cuándo SÍ tiene sentido un pre-entreno comercial",
        body: "Hay situaciones donde un pre-entreno comercial puede tener sentido: (1) Comodidad — si prefieres tomar un solo producto en lugar de preparar café + creatina por separado. (2) Entrenamiento muy temprano — si entrenas antes de poder tomar café, el pre-entreno en polvo puede ser más práctico. (3) Gusto personal — si el sabor y el ritual de preparación te motiva a entrenar, ese valor psicológico es real aunque no sea farmacológico. Lo que nunca justifica el precio: los ingredientes secundarios (beta-alanina, citrulina, vitaminas B) cuyo efecto adicional sobre cafeína + creatina es mínimo o nulo.",
      },
      {
        heading: "Proteína después del entreno: lo que sí importa",
        body: "Mientras el pre-entreno tiene impacto marginal en el rendimiento, la proteína post-entrenamiento tiene impacto real en la recuperación y la síntesis muscular. Un batido de proteína después de entrenar, con creatina mezclada, cubre las dos necesidades con evidencia real al menor coste posible.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
    ],
    comparison: {
      headers: ["Ingrediente", "Evidencia", "Veredicto"],
      rows: [
        ["Cafeína", "Muy alta", "Funciona — tómala en café si puedes"],
        ["Creatina monohidrato", "Muy alta", "Funciona — tómala siempre, no solo pre-entreno"],
        ["Beta-alanina", "Mixta", "Efecto marginal en resistencia, innecesario para fuerza"],
        ["L-citrulina / Arginina", "Baja-media", "Pump cosmético, no justifica el precio"],
        ["BCAAs", "Baja (si hay suficiente proteína)", "Innecesarios con dieta proteica suficiente"],
        ["Vitaminas B en megadosis", "Muy baja", "Marketing — no producen más energía"],
      ],
    },
    conclusion: "El mejor pre-entreno para la mayoría de personas que entrenan en casa es el más barato: café + creatina. Si quieres la comodidad de un producto único, busca uno que tenga cafeína y creatina como ingredientes principales y evita pagar de más por los rellenos sin evidencia. Y recuerda: el pre-entreno más efectivo de todos es el que te hace entrenar cuando no tienes ganas — sea cual sea.",
    conclusionHeading: "El pre-entreno que de verdad funciona",
    faqsHeading: "Preguntas sobre pre-entrenos",
    sources: [
      { label: "International Society of Sports Nutrition — Position Stand: cafeína y rendimiento deportivo", url: "https://link.springer.com/article/10.1186/s12970-020-00383-4" },
      { label: "International Society of Sports Nutrition — Position Stand: safety and efficacy of creatine supplementation", url: "https://link.springer.com/article/10.1186/s12970-017-0173-z" },
    ],
    faqs: [
      { q: "¿Es malo tomar pre-entreno todos los días?", a: "La cafeína genera tolerancia con el uso diario — necesitarás más cantidad para el mismo efecto. Se recomienda no superar 400 mg de cafeína al día (límite de seguridad para adultos sanos) y hacer descansos periódicos si consumes pre-entreno a diario. Para quienes ya toman café regularmente, el pre-entreno puede no añadir prácticamente ningún efecto estimulante." },
      { q: "¿A qué hora es mejor tomar el pre-entreno?", a: "30-60 minutos antes del entrenamiento para la cafeína. Si entrenas por la tarde-noche, ten en cuenta que la cafeína tiene una vida media de 5-7 horas — una dosis de 200 mg tomada a las 18:00 todavía tiene 100 mg activos a las 23:00-00:00, lo que puede afectar al sueño." },
      { q: "¿Los pre-entrenos son seguros?", a: "Los que contienen solo cafeína y creatina en dosis normales son seguros para adultos sanos. Los que incluyen estimulantes adicionales (sinefrina, DMAA — ya ilegal en Europa, yohimbina) tienen más riesgos cardiovasculares. Lee siempre la composición antes de comprar. Personas con problemas cardíacos, hipertensión o sensibilidad a la cafeína deben consultar con su médico." },
      { q: "¿Se puede hacer pre-entreno casero?", a: "Sí y es la opción más inteligente económicamente: café espresso (60-80 mg cafeína) + 3-5 g creatina monohidrato en polvo sin sabor mezclada en agua o zumo. El coste por sesión es mucho menor que el de un pre-entreno comercial, que lleva los mismos ingredientes activos y mucho relleno adicional." },
    ],
  },

  "mejor-eliptica-casa-2025": {
    intro:
      "Una elíptica para casa es la máquina de cardio que mejor combina trabajo de cuerpo completo y cuidado de las articulaciones: los pies no se separan de los pedales, así que no hay impacto, y al empujar y tirar de los brazos trabajas también el tren superior. Pero no todas sirven para todo el mundo. La longitud de zancada, el peso del volante, el tipo de resistencia, el peso máximo de usuario y las medidas deciden si la usarás tres veces por semana durante años o si acabará de perchero. En esta guía te explicamos cómo elegir elíptica dato a dato y comparamos seis de [nuestra categoría de elípticas](/tienda/elipticas), todas comprobadas en Amazon.es en octubre de 2026 y con las especificaciones de su ficha.",
    quickPicks: [
      { productSlug: "merach-eliptica-magnetica-autoalimentada-app", text: "La más equilibrada: zancada de 47 cm, 16 niveles magnéticos, hasta 180 kg, app por Bluetooth y sin enchufe." },
      { productSlug: "bh-iquantum-ii-eliptica-volante-20kg-kinomap", text: "Para entrenar casi a diario: volante de 20 kg, zancada de 45 cm, 24 niveles y Kinomap. BH la indica para 7 a 20 horas semanales." },
      { productSlug: "niceday-ct11-eliptica-compacta-180kg", text: "Para pisos pequeños: base de 114 × 54 cm, 16 niveles magnéticos y hasta 180 kg de usuario." },
    ],
    sections: [
      {
        heading: "Para quién tiene sentido una elíptica en casa",
        body: "La elíptica encaja en tres perfiles: quien tiene molestias de rodilla, cadera o espalda, o mucho peso que perder, y necesita cardio sin el golpe de cada zancada; quien quiere un trabajo más completo que el de la bicicleta, porque las palancas obligan a usar brazos, hombros y espalda; y quien vive en un piso, porque sin pisadas y con freno magnético es de las máquinas más silenciosas. No es la mejor opción si quieres preparar carreras ni si tienes muy poco espacio: ocupa más que una bicicleta y no suele plegarse.",
      },
      {
        heading: "Zancada: el dato que más importa",
        body: "La zancada es la distancia que recorre el pedal de delante atrás, y es lo primero que hay que mirar: si es corta, el paso se queda encogido y la sesión se vuelve incómoda. Como orientación, hasta 1,60 m de altura bastan 35-40 cm; entre 1,60 y 1,75 m, 40-45 cm; y por encima de 1,75-1,80 m, 45 cm o más. Si la van a usar varias personas, elige por la más alta. En el catálogo va de los 34 cm de la BH Munich a los 47 cm de la MERACH; en medio están la BH i.Quantum II (45 cm), la Sportstech CX700 (42 cm), la Niceday CT11 (40 cm) y la Capital Sports Helix Pro (38 cm). Mira también la distancia entre pedales: cuanto más juntos, más natural es el gesto; la BH i.Quantum II la deja en 16 cm.",
        productSlug: "merach-eliptica-magnetica-autoalimentada-app",
      },
      {
        heading: "Peso del volante de inercia",
        body: "El volante es el disco que gira mientras pedaleas y da continuidad al movimiento. Con uno ligero se nota un pequeño tirón en cada vuelta, sobre todo a ritmo lento; con uno pesado el movimiento es redondo. Como regla práctica, 6-8 kg sirven para sesiones moderadas, unos 12 kg ya dan una sensación fluida y 15-20 kg es lo propio de máquinas para uso diario. La BH i.Quantum II y la Capital Sports Helix Pro llevan 20 kg; la BH Munich, 12 kg, y la MERACH y la Niceday, 8 kg. La contrapartida es que la máquina pesa más, aunque muchas llevan ruedas de transporte.",
        productSlug: "bh-iquantum-ii-eliptica-volante-20kg-kinomap",
      },
      {
        heading: "Resistencia magnética frente a otros sistemas",
        body: "Hay cuatro sistemas. La resistencia por fricción usa una zapata que roza el volante: es la más barata, pero se desgasta, hace más ruido y la intensidad cambia con el uso. La magnética manual acerca imanes al volante sin tocarlo y se regula con una rueda: es silenciosa, no se desgasta y es la habitual en gama media, como en la MERACH, la Niceday CT11 o la BH Munich. La magnética de ajuste eléctrico mueve los imanes con un pequeño motor, de modo que la consola cambia la resistencia sola dentro de un programa: es lo que hace la Sportstech CX700 y lo que permite entrenar por vatios o por pulso. Y en las autogeneradas, como la MERACH, el propio pedaleo alimenta la consola y no necesitan enchufe. Más niveles no significa más intensidad máxima, sino saltos más finos entre un nivel y otro.",
      },
      {
        heading: "Peso máximo de usuario y estabilidad",
        body: "El peso máximo de usuario conviene leerlo como un límite: una máquina que trabaja siempre cerca de su tope se desgasta antes y vibra más, así que deja un margen de 15 a 20 kg sobre tu peso. La MERACH y la Niceday CT11 llegan a 180 kg, la BH i.Quantum II a 150 kg, la Capital Sports Helix Pro a 130 kg y la Sportstech CX700 y la BH Munich a 120 kg. El peso de la propia máquina indica su estabilidad: la BH i.Quantum II pesa 57 kg y la MERACH, 59,6 kg.",
        productSlug: "niceday-ct11-eliptica-compacta-180kg",
      },
      {
        heading: "Espacio y medidas: qué medir antes de comprar",
        body: "Las elípticas del catálogo miden entre 122 y 170 cm de largo, 46 y 64 cm de ancho y 157 y 167 cm de alto. A las medidas de la ficha suma unos 50 cm por detrás para subir y bajar y unos 30 cm a cada lado para los brazos. Mide también el techo: sobre los pedales estás bastante más alto que en el suelo. La más corta es la Sportstech CX700 (122 cm), la más estrecha la BH Munich (46 cm) y la más larga la BH i.Quantum II (170 cm); la Niceday CT11 anuncia una base de 114 × 54 cm. Las plegables ahorran sitio guardadas, pero durante el uso ocupan lo mismo.",
      },
      {
        heading: "Ruido: cómo usar la elíptica en un piso",
        body: "Con freno magnético, el freno apenas suena: lo que se oye es el roce de articulaciones y rodamientos y, sobre todo, la vibración que pasa al suelo. Para que no llegue al vecino de abajo, pon la máquina sobre una alfombrilla o base de goma, nivela las patas y aprieta los tornillos tras las primeras semanas. Un volante pesado también ayuda, porque el movimiento es más uniforme. La MERACH, por ejemplo, declara funcionar por debajo de 20 dB.",
      },
      {
        heading: "App, consola y conectividad",
        body: "La consola básica (tiempo, velocidad, distancia, calorías estimadas y pulso) basta para entrenar; la app aporta motivación con rutas en vídeo, clases y registro de sesiones. La BH i.Quantum II y la Capital Sports Helix Pro se conectan con Kinomap; la Sportstech CX700, con Sportstech Live, y la MERACH, con su propia app. La Niceday CT11 y la BH Munich no tienen app. Muchas apps de terceros son de pago, y el pulso de las empuñaduras es orientativo: para datos fiables, usa una banda de pecho.",
        productSlug: "sportstech-cx700-eliptica-24-niveles-app",
      },
      {
        heading: "Mantenimiento: poco, pero constante",
        body: "Una elíptica magnética necesita poco mantenimiento. Limpia el sudor del manillar y la consola después de cada uso. Una vez al mes, aprieta los tornillos de articulaciones y palancas y limpia los raíles de los pedales, si los tiene. Un chirrido suele ser un tornillo flojo o un eje seco: consulta el manual antes de lubricar. Y antes de comprar, mira qué garantía y servicio técnico ofrece la marca en España, porque es una máquina pesada y difícil de devolver.",
      },
      {
        heading: "Elíptica, bicicleta estática o cinta: cuál elegir",
        body: "La elíptica no tiene impacto y trabaja a la vez brazos y piernas. La bicicleta estática tampoco tiene impacto, ocupa menos y es más cómoda para sesiones largas, pero apenas trabaja el tren superior: si dudas, revisa [los tipos de bicicleta estática](/blog/bicicleta-estatica-o-eliptica) y [la guía de la mejor bicicleta estática para casa](/blog/mejor-bicicleta-estatica-casa-2025). La cinta es la única que reproduce la carrera real, pero tiene impacto, necesita enchufe y las pisadas se oyen abajo; la analizamos en [la guía de la mejor cinta de correr para casa](/blog/mejor-cinta-correr-casa-2025). Con molestias articulares o si buscas trabajo de cuerpo completo, elíptica; con poco espacio, bicicleta; si el objetivo es correr, cinta. Hay una cuarta opción sin impacto que mete más espalda y brazos en cada repetición: el remo, que repasamos en [la guía para elegir máquina de remo para casa](/blog/maquina-de-remo-casa-como-elegir).",
      },
      {
        heading: "Las 6 elípticas del catálogo, por perfil",
        body: "Para la mayoría, la MERACH autoalimentada es la más equilibrada (su punto débil, el volante de 8 kg). Para entrenar casi a diario o si sois varios en casa, la BH i.Quantum II es la más sólida, a cambio de 170 cm de largo. La Capital Sports Helix Pro también tiene volante de 20 kg y Kinomap, pero su zancada de 38 cm la limita a estaturas medias. La Sportstech CX700 es la de los programas, con ajuste eléctrico, modo vatios y app en 122 cm de largo. La BH Munich, con volante de 12 kg y 18 programas, es una opción sencilla para tallas medias que no necesitan app. Y la Niceday CT11 es la más compacta.",
        productSlug: "merach-eliptica-magnetica-autoalimentada-app",
        productSlugs: ["bh-munich-eliptica-magnetica-volante-12kg"],
      },
      {
        heading: "Las elípticas de Decathlon: EL540 e Initial Elliptical 100",
        body: "Fuera de las seis de la comparativa, Decathlon vende dos elípticas de su marca Domyos. La EL540 es autoalimentada, como la MERACH, con volante de 9 kg, zancada de 39 cm, 15 niveles de resistencia, 24 programas y Kinomap, y mide 146 × 63 × 159 cm; por zancada, según la orientación de arriba, encaja mejor en estaturas de hasta 1,60-1,65 m. La Initial Elliptical 100 es de iniciación: resistencia manual de 10 niveles, zancada de 33 cm, volante equivalente a 4 kg y hasta 110 kg de usuario, así que sirve para sesiones suaves de personas de estatura baja. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-el540-eliptica-autoalimentada-conectada",
        productSlugs: ["domyos-initial-elliptical-100-eliptica"],
      },
      {
        heading: "Errores frecuentes al comprar una elíptica",
        body: "El más común es elegir por precio sin mirar la zancada: 34-38 cm pueden ir bien a alguien de 1,60 m y resultar incómodos a alguien de 1,85 m. Otros: apurar el peso máximo de usuario sin dejar margen; medir solo la máquina y olvidar el espacio para subir y bajar y la altura del techo; pagar por programas y app cuando lo que sostiene la constancia es que el movimiento sea cómodo; no revisar quién vende y envía ni las condiciones de devolución, clave en un aparato de 40 a 60 kg; y empezar con sesiones largas y resistencia alta en vez de 15-20 minutos a ritmo suave.",
      },
    ],
    comparisonHeading: "Comparativa de las elípticas del catálogo",
    comparison: {
      headers: ["Modelo", "Zancada", "Volante", "Resistencia", "Peso máx.", "App", "Medidas (cm)"],
      rows: [
        ["MERACH autoalimentada", "47 cm", "8 kg", "Magnética, 16 niveles", "180 kg", "Sí (Bluetooth)", "150 × 57 × 165"],
        ["BH i.Quantum II", "45 cm", "20 kg", "Magnética, 24 niveles", "150 kg", "Kinomap", "170 × 64 × 167"],
        ["Sportstech CX700", "42 cm", "No indicado", "Magnética, 24 niveles (eléctrica)", "120 kg", "Sportstech Live", "122 × 62 × 164"],
        ["Niceday CT11", "40 cm", "8 kg", "Magnética, 16 niveles", "180 kg", "No", "122 × 63,5 × 157,5"],
        ["Capital Sports Helix Pro", "38 cm", "20 kg", "Magnética, 32 niveles", "130 kg", "Kinomap", "154 × 60 × 167"],
        ["BH Munich", "34 cm", "12 kg", "Magnética, 12 niveles", "120 kg", "No", "141 × 46 × 165"],
      ],
    },
    conclusion:
      "La mejor elíptica para casa es la que tiene la zancada adecuada para la persona más alta que la va a usar, un peso máximo con margen sobre el tuyo y unas medidas que caben en tu habitación con espacio para subir y bajar. A partir de ahí, el volante y el tipo de resistencia marcan la suavidad, y la app es un extra. Para la mayoría, la MERACH autoalimentada es la elección más equilibrada; para uso casi diario, la BH i.Quantum II; y para pisos pequeños, la Niceday CT11. Puedes ver las seis con sus fichas completas en [la categoría de elípticas](/tienda/elipticas) y, si quieres un plan para sacarles partido, sigue con [cómo perder peso entrenando en casa](/blog/perder-peso-ejercicio-casa).",
    conclusionHeading: "Qué elíptica para casa elegir",
    faqsHeading: "Preguntas frecuentes sobre elípticas para casa",
    sources: [
      { label: "OMS — Actividad física: recomendaciones para adultos", url: "https://www.who.int/es/news-room/fact-sheets/detail/physical-activity" },
    ],
    faqs: [
      {
        q: "¿Qué zancada debe tener una elíptica para casa?",
        a: "Depende de tu altura. Como orientación, de 35 a 40 cm hasta 1,60 m, de 40 a 45 cm entre 1,60 y 1,75 m, y 45 cm o más por encima de 1,75-1,80 m. Si la van a usar varias personas, elige según la más alta.",
      },
      {
        q: "¿Cuánto tiempo hay que usar la elíptica para notar resultados?",
        a: "La OMS recomienda a los adultos entre 150 y 300 minutos semanales de actividad aeróbica moderada. En la práctica, 30-40 minutos de elíptica entre 4 y 5 días a la semana cubren esa recomendación. Si empiezas de cero, arranca con 15-20 minutos a ritmo suave y ve subiendo.",
      },
      {
        q: "¿La elíptica sirve para adelgazar?",
        a: "Sí, como parte de un plan: el ejercicio aumenta el gasto de energía, pero perder grasa depende del balance total con la alimentación. La ventaja de la elíptica es que, al no tener impacto, permite entrenar con regularidad sin las molestias articulares que a veces provoca correr, y la regularidad es lo que da resultados.",
      },
      {
        q: "¿Qué es mejor, elíptica o bicicleta estática?",
        a: "Ninguna de las dos tiene impacto. La elíptica trabaja también brazos y espalda y se parece más a caminar o correr; la bicicleta ocupa menos espacio y es más cómoda para sesiones largas. Si tienes poco sitio, bicicleta; si quieres un trabajo más completo, elíptica.",
      },
      {
        q: "¿Se puede usar una elíptica en un piso sin molestar a los vecinos?",
        a: "Sí, si es de resistencia magnética y la colocas sobre una alfombrilla o base de goma, bien nivelada y con los tornillos apretados. El ruido que llega abajo es sobre todo vibración, no el freno, así que la base y la estabilidad importan más que el número de niveles.",
      },
    ],
  },

  "maquina-de-remo-casa-como-elegir": {
    intro:
      "Una máquina de remo para casa da un entrenamiento de cuerpo completo sin impacto: empujas con las piernas, abres la cadera y terminas tirando con la espalda y los brazos, todo sentado y con los pies sujetos. Antes de elegir modelo hay cinco datos que deciden la compra: el tipo de resistencia (agua, magnética, aire o hidráulica), el espacio que ocupa y si se pliega, la longitud del raíl según tu altura, el peso máximo de usuario y el ruido. En esta guía explicamos cada uno, cómo es la técnica básica de la remada y comparamos seis máquinas de [nuestra categoría de máquinas de remo](/tienda/maquinas-remo), comprobadas en Amazon.es el 19 de octubre de 2026 y con los datos de su ficha.",
    quickPicks: [
      { productSlug: "merach-q1s-maquina-remo-magnetica-16-niveles-app", text: "Para un piso: remo magnético silencioso con 16 niveles, doble raíl de 165 cm apto hasta 1,93 m según la marca, hasta 158 kg y app." },
      { productSlug: "concept2-remo-indoor-model-d-pm5", text: "El remo de aire de referencia: monitor PM5, hasta 227 kg y se separa en dos piezas para guardarlo. Necesita 274 × 122 cm de espacio de uso." },
      { productSlug: "merach-q1s-maquina-remo-magnetica-16-niveles-app", text: "Remo de agua plegable: roble macizo, hasta 150 kg y, plegado en vertical, 54 × 44,5 × 91 cm." },
    ],
    sections: [
      {
        heading: "Qué músculos trabaja la máquina de remo",
        body: "Cada remada empieza en las piernas: cuádriceps, glúteos e isquiotibiales empujan la plataforma y llevan el asiento hacia atrás. Después el tronco se abre ligeramente hacia atrás, con los extensores de la espalda y el abdomen manteniendo la postura, y al final los brazos tiran del agarre hacia las costillas: dorsales, romboides, trapecio, parte posterior del hombro, bíceps y antebrazos. Por eso el remo se considera ejercicio de cuerpo completo, a diferencia de la bicicleta estática. Es, sobre todo, ejercicio aeróbico: la OMS recomienda a los adultos entre 150 y 300 minutos semanales de actividad aeróbica moderada, o entre 75 y 150 de actividad intensa, y el remo sirve para cumplirlo sin el impacto de correr. La misma recomendación pide trabajo de fuerza al menos dos días por semana, algo que el remo no sustituye.",
      },
      {
        heading: "Tipos de resistencia: remo de agua, magnético, de aire o hidráulico",
        body: "En el remo de agua, unas palas giran dentro de un depósito: cuanto más fuerte y rápido remas, más resistencia notas, y la intensidad base se ajusta con la cantidad de agua. La sensación es la más parecida a un bote y el sonido es un chapoteo suave, como en la JOROTO MR280PRO. El remo magnético frena un volante con imanes que no lo tocan: es el más silencioso, se regula por niveles con una rueda o un botón y no tiene piezas que se desgasten, como la MERACH Q1s o la Cecotec DrumFit Rower 5500 Regatta. El remo de aire usa un ventilador que también responde a tu fuerza, da una tirada muy fluida y es el sistema de los remoergómetros de gimnasio y club, como el Concept2 Model D o la MERACH R50, pero se oye más. El remo hidráulico usa pistones: es el más compacto y ligero, como el Sunny Smart Rower de 10,2 kg, a cambio de una remada menos continua. Si entrenas de noche o tienes vecinos debajo, magnético; si buscas sensación de remo real, agua o aire.",
        productSlug: "merach-q1s-maquina-remo-magnetica-16-niveles-app",
      },
      {
        heading: "Espacio y plegado: qué medir antes de comprar",
        body: "Una máquina de remo es larga: las del catálogo cuya ficha da la medida van de 148 cm (Sunny) a 244 cm (Concept2), y a eso hay que sumar sitio para sentarte y para que el agarre no choque con nada. Concept2 indica un espacio de uso de 274 × 122 cm, una buena referencia para cualquier modelo de raíl largo. Si no puedes dejarla montada, busca un remo plegable o que se guarde en vertical. La JOROTO se pliega 180° y queda en 54 × 44,5 × 91 cm, sin vaciar el depósito según la marca; la MERACH R50 se pliega en dos secciones; la Cecotec se apoya en vertical, y el Concept2 se separa en dos piezas. La MERACH Q1s no se pliega. Comprueba también que tenga ruedas y cuánto pesa, porque vas a moverla a menudo: de los 10,2 kg del Sunny a los 33,3 kg de la MERACH R50.",
        productSlug: "merach-q1s-maquina-remo-magnetica-16-niveles-app",
      },
      {
        heading: "Longitud del raíl según tu altura",
        body: "El raíl tiene que dejarte estirar las piernas del todo al final de la remada sin que el asiento llegue al tope. Si es corto, acabas la remada con las rodillas dobladas o golpeando el final del carril. No hay una tabla universal, así que fíate de lo que declara el fabricante y compáralo con tu altura y con tu longitud de pierna (la entrepierna, medida descalzo desde el suelo). En el catálogo, la MERACH Q1s tiene una pista de 165 cm que la marca declara apta hasta 1,93 m; la Cecotec recomienda una altura máxima de 1,90 m, y la JOROTO está pensada para piernas de hasta 99 cm. La MERACH R50 anuncia una pista alargada para usuarios altos sin dar la cifra, y la ficha del Sunny no indica ni raíl ni altura. Si la vais a usar varias personas, elige por la más alta y deja margen.",
      },
      {
        heading: "Peso máximo de usuario y estabilidad",
        body: "El peso máximo de usuario es un límite de la estructura, no una meta: una máquina que trabaja siempre al tope vibra más y se desgasta antes, así que deja un margen de 15 a 20 kg sobre tu peso. El Concept2 admite 227 kg; la MERACH Q1s y la MERACH R50, 158 kg; la JOROTO, 150 kg; el Sunny, 300 libras (unos 136 kg), y la Cecotec, 120 kg. El raíl también cuenta: MERACH presenta el doble raíl de la Q1s como más estable y duradero que uno solo.",
        productSlug: "concept2-remo-indoor-model-d-pm5",
      },
      {
        heading: "Monitor, app y ruido",
        body: "Para entrenar basta un monitor que muestre tiempo, distancia, ritmo por 500 m o remadas por minuto y calorías estimadas. El monitor PM5 del Concept2 da datos comparables entre sesiones, algo útil si quieres medir tu progreso con pruebas de 500 o 2.000 m. Las apps añaden recorridos y planes: la MERACH Q1s y la R50 usan la app de MERACH; la JOROTO se conecta a Kinomap, que incluye 30 días de prueba; el Sunny trae la app SunnyFit sin cuota, y la Cecotec no tiene app. En cuanto al ruido, el freno magnético es el más discreto, el agua suena a chapoteo y el ventilador del aire es el que más se oye a ritmo alto. En un piso, pon una alfombrilla de goma bajo la máquina para cortar la vibración.",
        productSlug: "merach-r50-maquina-remo-aire-plegable-app",
      },
      {
        heading: "Técnica básica: las fases de la remada",
        body: "La remada tiene cuatro fases. En el ataque, sentado al principio del raíl, tienes las espinillas casi verticales, los brazos estirados y el tronco algo inclinado hacia delante desde la cadera, con la espalda recta. En el impulso empujas primero con las piernas, luego abres la cadera llevando el tronco un poco hacia atrás y solo al final tiras con los brazos. En el final, las piernas quedan estiradas, el agarre a la altura de las costillas bajas y los codos pegados al cuerpo. En la recuperación vuelves en orden inverso: brazos, tronco y, por último, piernas. Una revisión sistemática de 2021 en el British Journal of Sports Medicine encontró que, con el cansancio, la zona lumbar se flexiona más en el ataque, y más en el remoergómetro que en el agua. Por eso conviene empezar con sesiones cortas, cuidar la postura y no subir la resistencia hasta que el gesto sea fluido. Otra revisión, de 2020, señala que la potencia sale de las piernas y se transmite por la cadera y el tronco hasta el agarre.",
      },
      {
        heading: "Errores frecuentes al comprar y al remar",
        body: "Al comprar, el error más habitual es no medir: ni la longitud de la máquina con el espacio de uso ni tu entrepierna frente al raíl. También es frecuente elegir un remo de aire para un piso con vecinos y descubrir después cuánto suena, apurar el peso máximo y no mirar quién vende y envía el aparato ni las condiciones de devolución. Al remar, el fallo típico es tirar con los brazos antes de que las piernas terminen de empujar, encorvar la espalda en el ataque y poner la resistencia al máximo creyendo que así se entrena más. Con una intensidad media se aprende antes el gesto y se cuida la espalda.",
      },
      {
        heading: "Máquina de remo, elíptica o bicicleta estática",
        body: "Las tres son cardio sin impacto. El remo es la que más trabajo de espalda y brazos añade y la que más exige técnica; ocupa mucho de largo, pero varios modelos se pliegan o se guardan en vertical. La elíptica también mueve brazos y piernas, con un gesto parecido a caminar que casi no hay que aprender; la comparamos modelo a modelo en [la guía para elegir elíptica para casa](/blog/mejor-eliptica-casa-2025). La bicicleta estática es la que menos sitio ocupa y la más cómoda para sesiones largas, aunque apenas trabaja el tren superior; la tienes en [la guía de la mejor bicicleta estática para casa](/blog/mejor-bicicleta-estatica-casa-2025). Si te duele la espalda al flexionar el tronco, empieza por la elíptica o la bicicleta y consulta con un profesional antes de remar.",
      },
      {
        heading: "Las 6 máquinas de remo del catálogo, por perfil",
        body: "Para un piso donde el silencio manda, la MERACH Q1s es la opción más equilibrada: magnética, ligera, con doble raíl y app, aunque no se pliega. Si quieres el remoergómetro de los gimnasios y tienes sitio, el Concept2 Model D es la referencia, con el monitor PM5 y la carga máxima más alta del catálogo. Para quien busca la sensación del agua y poder guardarla en una esquina, la JOROTO MR280PRO de roble se pliega en vertical. La MERACH R50 ofrece resistencia de aire en un formato plegable. La Cecotec DrumFit Rower 5500 Regatta es la magnética sencilla, vendida por Amazon y sin app. Y el Sunny Smart Rower hidráulico es el más compacto y ligero, pensado para quien tiene muy poco espacio o quiere moverlo de habitación.",
        productSlug: "sunny-smart-rower-remo-hidraulico-compacto",
        productSlugs: ["cecotec-drumfit-rower-5500-regatta-remo-magnetico"],
      },
      {
        heading: "Las máquinas de remo de Decathlon",
        body: "Decathlon tiene tres remos de su marca Domyos, los tres magnéticos y compatibles con Kinomap. El Initial Rower 100 es el de iniciación: 10 niveles, consola de 6 indicadores, hasta 110 kg y 184 × 40 × 53 cm en uso, y se guarda en vertical. El 500B no necesita enchufe: lleva volante de 6 kg, 15 niveles y 9 programas, y se pliega a 80 × 60 × 145 cm. El Woodrower es el de gama alta, de madera y también autoalimentado, con volante de 9 kg, 15 niveles, compatibilidad con Kinomap y Zwift, raíl para estaturas de 1,50 a 1,90 m y hasta 130 kg; en uso mide 210 cm de largo y plegado, 106 × 48 × 48 cm. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-500b-maquina-remo-plegable-autoalimentada",
        productSlugs: ["domyos-woodrower-maquina-remo-madera-autoalimentada","domyos-initial-rower-100-maquina-remo"],
      },
    ],
    comparisonHeading: "Comparativa de las máquinas de remo del catálogo",
    comparison: {
      headers: ["Modelo", "Resistencia", "Peso máx.", "Altura o pierna máx.", "Plegado o almacenaje", "App", "Peso"],
      rows: [
        ["MERACH Q1s", "Magnética, 16 niveles", "158 kg", "1,93 m (pista de 165 cm)", "No se pliega", "MERACH", "19,49 kg"],
        ["Concept2 Model D", "Aire", "227 kg", "No indicado en la ficha", "Se separa en dos piezas", "Monitor PM5", "26 kg"],
        ["JOROTO MR280PRO", "Agua", "150 kg", "Pierna de 99 cm", "Plegable en vertical (54 × 44,5 × 91 cm)", "Kinomap", "24 kg"],
        ["MERACH R50", "Aire, 10 niveles", "158 kg", "Pista alargada (sin cifra)", "Plegable en dos secciones", "MERACH", "33,3 kg"],
        ["Cecotec DrumFit Rower 5500", "Magnética", "120 kg", "1,90 m", "En vertical, con ruedas", "No", "23,75 kg"],
        ["Sunny Smart Rower", "Hidráulica, 12 niveles", "Unos 136 kg (300 lb)", "No indicado", "Compacta (148 × 51 × 63 cm)", "SunnyFit", "10,2 kg"],
      ],
    },
    conclusion:
      "La máquina de remo que conviene es la que cabe en tu casa con su espacio de uso, tiene un raíl suficiente para la persona más alta que la vaya a usar y un peso máximo con margen sobre el tuyo. Después decide el tipo de resistencia: magnética si importa el silencio, agua si buscas la sensación de un bote y aire si quieres el gesto de un remoergómetro de club. Para la mayoría, la MERACH Q1s es la compra más equilibrada; con espacio y sin problemas de ruido, el Concept2 Model D; y para guardarla plegada, la JOROTO MR280PRO. Tienes las seis con sus fichas en [la categoría de máquinas de remo](/tienda/maquinas-remo) y, si quieres un plan para usarla, sigue con [cómo perder peso entrenando en casa](/blog/perder-peso-ejercicio-casa).",
    conclusionHeading: "Qué máquina de remo para casa elegir",
    faqsHeading: "Preguntas frecuentes sobre máquinas de remo",
    sources: [
      { label: "OMS — Actividad física: recomendaciones para adultos", url: "https://www.who.int/es/news-room/fact-sheets/detail/physical-activity" },
      { label: "Nugent FJ et al. (2021). The relationship between rowing-related low back pain and rowing biomechanics: a systematic review. Br J Sports Med (PubMed)", url: "https://pubmed.ncbi.nlm.nih.gov/33397675/" },
      { label: "Arumugam S et al. (2020). Rowing Injuries in Elite Athletes: A Review of Incidence with Risk Factors and the Role of Biomechanics in Its Management. Indian J Orthop (PMC)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7205948/" },
    ],
    faqs: [
      {
        q: "¿Qué músculos trabaja la máquina de remo?",
        a: "Las piernas (cuádriceps, glúteos e isquiotibiales) inician cada remada; el tronco (extensores de la espalda y abdomen) sostiene la postura y transmite la fuerza, y la espalda y los brazos (dorsales, romboides, hombro posterior, bíceps y antebrazos) terminan el tirón. Por eso se considera un ejercicio de cuerpo completo.",
      },
      {
        q: "¿Qué es mejor, remo de agua o magnético?",
        a: "El remo de agua da una sensación más parecida a remar en un bote y la resistencia crece con tu esfuerzo; suena a chapoteo. El magnético es más silencioso, se regula por niveles y casi no necesita mantenimiento. Para un piso con vecinos, magnético; si prima la sensación de remada, agua.",
      },
      {
        q: "¿Cuánto espacio necesita una máquina de remo?",
        a: "Más del que parece: las máquinas de raíl largo del catálogo miden entre 165 y 244 cm, y Concept2 indica un espacio de uso de 274 × 122 cm para el suyo. Si no puedes dejarla montada, elige un remo plegable o que se guarde en vertical, y comprueba que tenga ruedas.",
      },
      {
        q: "¿Cuánto tiempo hay que remar al día?",
        a: "La OMS recomienda a los adultos entre 150 y 300 minutos semanales de actividad aeróbica moderada. En la práctica, unos 30 minutos cinco días a la semana la cubren. Si empiezas de cero, arranca con 10-15 minutos a ritmo suave, cuidando la técnica, y ve alargando.",
      },
      {
        q: "¿Es mala la máquina de remo para la espalda?",
        a: "Con buena técnica, no tiene por qué. El riesgo aparece al encorvar la zona lumbar en el ataque, sobre todo con cansancio, como recoge una revisión de 2021 en el British Journal of Sports Medicine. Empuja primero con las piernas, mantén la espalda recta y no subas la resistencia hasta dominar el gesto. Si ya tienes dolor lumbar, consulta antes con un profesional.",
      },
    ],
  },

  "hiit-en-casa-principiantes": {
    intro:
      "HIIT son las siglas de High Intensity Interval Training: entrenamiento que alterna períodos cortos de esfuerzo máximo con períodos de recuperación. La razón por la que funciona tan bien es el efecto EPOC — el cuerpo sigue quemando calorías a mayor ritmo durante horas después de terminar, no solo durante la sesión. En 20-30 minutos consigues el efecto cardiovascular de 45-60 minutos de cardio continuo, sin necesitar ninguna máquina. Pero hay una condición: hacerlo bien. El HIIT mal ejecutado es la forma más rápida de lesionarse en el entrenamiento doméstico.",
    sections: [
      {
        heading: "Beneficios del HIIT frente al cardio tradicional",
        body: "El argumento más citado es la eficiencia en tiempo, y es real: la misma mejora cardiovascular en la mitad de minutos. Pero hay otros menos conocidos. El primero es el efecto EPOC (Excess Post-exercise Oxygen Consumption): el metabolismo permanece elevado entre 12 y 24 horas después de una sesión de HIIT intensa, algo que no ocurre en cardio continuo a ritmo moderado. El segundo es la preservación muscular: el cardio de larga duración puede degradar masa muscular cuando el cuerpo busca energía; el HIIT, al ser corto, no genera ese efecto en la misma medida. El tercero es la mejora de la sensibilidad a la insulina, con implicaciones directas en la gestión del peso y la energía diaria. Y el cuarto, que no suele aparecer en los estudios pero sí en la práctica: las sesiones cortas tienen mucho menos abandono que las de 60 minutos.",
      },
      {
        heading: "Estructura básica de una sesión HIIT",
        body: "Toda sesión HIIT tiene tres partes obligatorias. El calentamiento: 5 minutos de movilidad articular y cardio suave (marcha en el sitio, rotaciones de cadera, hombros y tobillos). Saltarse el calentamiento es el error que más lesiones genera en el entrenamiento doméstico. El bloque de trabajo: series de esfuerzo máximo intercaladas con recuperación. Para principiantes, el ratio recomendado es 20 segundos de trabajo / 40 segundos de descanso. Para nivel intermedio, 30 / 30. Para nivel avanzado, 40 / 20. La vuelta a la calma: 5 minutos de estiramientos suaves. No es opcional: reduce la rigidez del día siguiente y ayuda a la recuperación del sistema nervioso, que en el HIIT trabaja tan fuerte como los músculos.",
      },
      {
        heading: "Rutina HIIT de 20 minutos para principiantes (sin material)",
        body: "Calentamiento 5 min: marcha en el sitio + rotaciones de cadera + círculos de hombros + movilidad de tobillos.\n\nBloque de trabajo — 4 rondas de los siguientes 5 ejercicios (20 s trabajo / 40 s descanso). Descansa 90 segundos entre rondas.\n\n1. Sentadillas: pies a la anchura de los hombros, rodillas en la dirección de los pies, sin que el talón se levante. Baja hasta que los muslos queden paralelos al suelo. No dejes que las rodillas se vayan hacia dentro.\n\n2. Flexiones de rodillas: manos a la anchura de los hombros, cuerpo en línea recta desde rodillas hasta cabeza. Si son demasiado fáciles, pasa a flexiones completas. Si son demasiado difíciles con rodillas, hazlas contra la pared.\n\n3. Mountain climbers: posición de plancha alta, lleva las rodillas alternando al pecho a la máxima velocidad posible manteniendo la cadera baja. El error más frecuente es subir la cadera; mantén el abdomen activo.\n\n4. Jumping jacks: versión de bajo impacto si vives en un piso: pasos laterales alternados en lugar de saltos. Mueve los brazos igual para mantener la intensidad cardiovascular.\n\n5. Plancha: posición de plancha sobre antebrazos, caderas en línea con el cuerpo. Si el tiempo se hace muy largo, aguanta lo que puedas y descansa brevemente sin salir de posición.\n\nVuelta a la calma 5 min: estiramiento de cuádriceps, isquiotibiales, gemelos, pecho y hombros. 30 segundos por posición.",
        productSlug: "la-mente-es-maravillosa-esterilla-tpe",
      },
      {
        heading: "Errores que lesionan a principiantes",
        body: "Saltarse el calentamiento es el primero y el más costoso. El segundo es sacrificar la técnica por la velocidad: en HIIT se supone que vas al máximo, pero el máximo debe ser el máximo con la técnica correcta, no el caos. Una sentadilla rápida con rodillas hacia dentro o una flexión con la cadera por las nubes no entrena más, lesiona antes. El tercero es hacer HIIT todos los días: el sistema nervioso central necesita entre 48 y 72 horas para recuperarse de una sesión de alta intensidad. Hacer HIIT a diario no acelera los resultados, produce sobreentrenamiento y aumenta el riesgo de lesión. El cuarto es no hidratarse: durante el esfuerzo máximo la sudoración es alta; toma agua antes, durante (si la sesión supera 20 min) y después.",
      },
      {
        heading: "Cuándo tiene sentido añadir material",
        body: "El HIIT sin material tiene un límite natural: llega un momento en que el cuerpo se adapta y la intensidad no sube más sin añadir resistencia externa. Las bandas elásticas son el primer paso más sensato: añaden resistencia a las sentadillas, flexiones y movimientos de tirón sin ocupar espacio ni costar mucho. Una esterilla de calidad, si aún no tienes una, debería ser la primera compra de cualquier entrenamiento doméstico: protege las muñecas en los apoyos, las rodillas en el suelo y reduce la vibración que se transmite al piso de abajo. Si más adelante quieres hacer intervalos sin saltos, el remo se presta bien a series cortas de esfuerzo y pausa; en [la guía para elegir máquina de remo en casa](/blog/maquina-de-remo-casa-como-elegir) tienes los tipos y la técnica.",
        productSlug: "fokky-bandas-elasticas-set-4-tpe",
      },
    ],
    comparison: {
      headers: ["Nivel", "Ratio trabajo/descanso", "Rondas", "Descanso entre rondas", "Duración total"],
      rows: [
        ["Principiante", "20 s / 40 s", "3-4 rondas", "90 segundos", "20-25 min con calentamiento"],
        ["Intermedio", "30 s / 30 s", "4-5 rondas", "60 segundos", "25-30 min con calentamiento"],
        ["Avanzado", "40 s / 20 s", "5-6 rondas", "45 segundos", "30-35 min con calentamiento"],
      ],
    },
    conclusion:
      "El HIIT en casa es probablemente el método de entrenamiento con la mejor relación entre tiempo invertido y resultado cardiovascular. La rutina de este artículo cubre lo fundamental para un principiante: cinco ejercicios básicos, ratio de 20/40 para empezar con margen, y la estructura de calentamiento y vuelta a la calma que marca la diferencia entre progresar sin lesiones o pararte a las tres semanas. No necesitas material. Necesitas consistencia: 2-3 sesiones semanales con al menos 48 horas entre ellas. Cuando el 20/40 se quede corto, pasa a 30/30. Cuando el 30/30 sea cómodo, añade una ronda o incorpora bandas elásticas para subir la dificultad.",
    faqs: [
      {
        q: "¿Cada cuánto se debe hacer HIIT?",
        a: "El máximo recomendado para la mayoría de personas es 2-3 veces por semana, con al menos 48 horas de separación entre sesiones. El HIIT estresa el sistema nervioso central de forma significativa, y sin recuperación suficiente los resultados se estancan en lugar de mejorar. Si quieres entrenar más días, alterna HIIT con fuerza o con cardio de baja intensidad.",
      },
      {
        q: "¿El HIIT sirve para ganar músculo?",
        a: "El HIIT mejora la resistencia muscular y puede generar algo de hipertrofia en principiantes absolutos, pero no es la herramienta más eficiente para ganar masa muscular. Para eso, el entrenamiento de fuerza con resistencia progresiva es claramente superior. La combinación más efectiva para la composición corporal es HIIT 2 veces por semana para el cardiovascular y fuerza 2-3 veces para el músculo.",
      },
      {
        q: "¿Puedo hacer HIIT si tengo sobrepeso?",
        a: "Sí, con la versión de bajo impacto: sustituye los saltos por pasos, los jumping jacks por pasos laterales, y las flexiones por versiones en pared o de rodillas. La intensidad la marca el esfuerzo percibido, no el tipo de ejercicio. Empieza con el ratio 20/40 y solo 2 rondas si es la primera vez. El bajo impacto también protege las articulaciones mientras el peso va disminuyendo.",
      },
      {
        q: "¿Cuándo se ven los resultados del HIIT?",
        a: "Los primeros cambios en capacidad cardiovascular se notan en 2-3 semanas: el mismo esfuerzo que antes te dejaba sin aire se vuelve manejable. Los cambios visibles en composición corporal, con la alimentación acompañando, suelen empezar a apreciarse entre las semanas 4 y 6. La báscula no es el mejor indicador en las primeras semanas porque el entrenamiento de alta intensidad puede generar retención de agua por inflamación muscular; mide mejor cómo sienta la ropa.",
      },
    ],
  },

  "ejercicio-mujeres-40-anos-casa": {
    intro:
      "A partir de los 40, el cuerpo de una mujer cambia de formas concretas y medibles: el metabolismo basal disminuye entre un 1 y un 2 % por año, los niveles de estrógeno empiezan a fluctuar y la masa muscular se pierde más rápido si no se trabaja activamente. No significa que sea más difícil estar en forma después de los 40 — significa que la estrategia tiene que ser distinta. El entrenamiento que funcionaba a los 25 ya no da los mismos resultados, no porque el cuerpo haya capitulado, sino porque sus necesidades han cambiado. Esta guía explica qué cambia, por qué y qué hacer al respecto de forma concreta.",
    sections: [
      {
        heading: "Por qué cambia el cuerpo después de los 40",
        body: "La sarcopenia, que es la pérdida progresiva de masa muscular relacionada con la edad, empieza antes de lo que la mayoría espera: alrededor de los 30, aunque se acelera notablemente en la cuarta década. Sin músculo suficiente, el metabolismo basal cae, el cuerpo quema menos en reposo y la grasa se redistribuye preferentemente hacia el abdomen. Al mismo tiempo, los cambios hormonales del perimenopausia afectan a la calidad del sueño y a la recuperación: el cuerpo tarda más en repararse después del esfuerzo, y eso cambia cómo hay que planificar la frecuencia y la intensidad del entrenamiento. Los huesos también entran en la ecuación: la densidad ósea empieza a disminuir, y el entrenamiento de fuerza es una de las pocas intervenciones no farmacológicas con evidencia sólida para frenarla. La respuesta a todo esto no es entrenar más, es entrenar mejor.",
      },
      {
        heading: "El error más frecuente: confiar solo en el cardio",
        body: "El cardio está sobrevalorado como herramienta de pérdida de peso a largo plazo. Una sesión de 45 minutos en elíptica quema calorías durante esos 45 minutos y algunas pocas más en las horas siguientes. El entrenamiento de fuerza, en cambio, aumenta la masa muscular activa, y más músculo significa mayor gasto calórico en reposo las 24 horas del día, incluso durmiendo. Una mujer de 45 años que lleva meses corriendo y no ve resultados en la báscula casi siempre está cometiendo el mismo error: no está perdiendo grasa, está perdiendo músculo junto con la grasa, y el cardio no compensa esa pérdida. La evidencia es consistente: el entrenamiento de fuerza combinado con cardio produce mejores resultados en composición corporal que el cardio solo, especialmente en mujeres a partir de los 40. Añadir fuerza al programa no significa renunciar al cardio: significa que el cardio pasa a ser complementario, no protagonista.",
      },
      {
        heading: "Rutina semanal recomendada",
        body: "La distribución que mejor funciona para este perfil en la práctica: 3 días de entrenamiento de fuerza, 2 días de cardio de baja o media intensidad y 2 días de descanso o movilidad. Los días de fuerza no necesitan ser días de agotamiento total: la clave es la progresión gradual en carga y en volumen, no la extenuación.\n\nEjemplo de semana tipo:\nLunes — Fuerza (tren inferior + core)\nMartes — Cardio suave 30-40 min (caminata rápida, bicicleta estática o elíptica)\nMiércoles — Fuerza (tren superior + core)\nJueves — Descanso o yoga / movilidad\nViernes — Fuerza (full body con énfasis en cadena posterior)\nSábado — Cardio suave 30-40 min\nDomingo — Descanso completo\n\nEl descanso no es opcional. La recuperación es donde ocurre la adaptación, y a partir de los 40 el sistema nervioso central necesita más tiempo para recuperarse de sesiones intensas. Forzar más días de entreno sin descanso suficiente produce estancamiento y aumenta el riesgo de lesión.",
      },
      {
        heading: "Ejercicios de fuerza más eficaces para esta etapa",
        body: "Sentadillas y variantes (goblet squat, sentadilla sumo): el ejercicio de tren inferior con mayor retorno. Activa cuádriceps, glúteos e isquiotibiales, trabaja el core de forma estabilizadora y puede cargarse progresivamente con mancuernas o kettlebell. Error más frecuente: dejar que las rodillas vayan hacia dentro en la bajada.\n\nPeso muerto con mancuernas: el mejor ejercicio para la cadena posterior (glúteos, isquiotibiales, lumbares y espalda media). Una de las herramientas más potentes para la prevención de la pérdida de densidad ósea. Error más frecuente: redondear la espalda baja al bajar las mancuernas; mantén la columna neutra durante todo el recorrido.\n\nRemo con banda elástica o mancuerna: trabaja espalda media, romboides y bíceps. Fundamental para compensar la postura de quien trabaja muchas horas sentada. Error más frecuente: tirar con el codo en lugar de retraer el omóplato primero.\n\nPress de hombros con mancuernas: activa deltoides, tríceps y el core estabilizador. Contribuye a la salud del manguito de los rotadores, una zona frecuentemente débil y lesionada en mujeres después de los 40. Error más frecuente: hiperextender la zona lumbar al presionar arriba.\n\nPlancha y variantes (plancha lateral, plancha con extensión de brazo): el trabajo de core más completo para una sola posición. Protege la zona lumbar en todos los demás ejercicios y mejora la estabilidad general. Prefiere la plancha sobre antebrazos si hay molestias en las muñecas.",
        productSlug: "lullax-neo36-mancuernas-ajustables",
      },
      {
        heading: "Material mínimo y material óptimo",
        body: "Material mínimo para empezar: una esterilla de calidad (imprescindible para el trabajo de suelo) y un set de bandas elásticas con al menos tres niveles de resistencia. Con eso puedes hacer el 80 % de la rutina descrita. Es una inversión pequeña y ocupa el espacio de una mochila.\n\nMaterial óptimo para progresar: añade mancuernas ajustables en el rango de 2,5 a 15 kg (o hasta 36 kg si prevés una progresión larga) y, para el cardio, una bicicleta estática o una elíptica. La bicicleta y la elíptica son preferibles a la cinta para este perfil porque eliminan el impacto articular que la rodilla y la cadera empiezan a acusar después de los 40.",
        productSlug: "fokky-bandas-elasticas-set-4-tpe",
      },
      {
        heading: "Alimentación y recuperación: lo que cambia después de los 40",
        body: "La proteína es el nutriente más subestimado en mujeres a partir de los 40. La recomendación general de 0,8 g/kg de peso corporal es insuficiente cuando el objetivo es preservar o ganar masa muscular: la evidencia apunta a un rango de 1,6 a 2 g/kg como más efectivo para este objetivo. En la práctica, para una mujer de 65 kg significa entre 104 y 130 g de proteína diaria, distribuidos en 3-4 ingestas para optimizar la síntesis proteica. El calcio y la vitamina D son también prioritarios en esta etapa: la vitamina D mejora la absorción del calcio y tiene un papel directo en la función muscular. Conviene revisar los niveles con una analítica anual. En cuanto al sueño: hay una relación directa entre horas de sueño de calidad y composición corporal. La privación de sueño eleva el cortisol, que promueve el almacenamiento de grasa abdominal y dificulta la recuperación muscular. Ocho horas bien dormidas mejoran la composición corporal más que muchos entrenamientos adicionales.",
      },
    ],
    comparison: {
      headers: ["", "Solo cardio", "Fuerza + cardio"],
      rows: [
        ["Pérdida de grasa", "Sí, durante la sesión", "Sí, durante y hasta 24h después"],
        ["Masa muscular", "Se mantiene o pierde", "Se preserva o aumenta"],
        ["Metabolismo en reposo", "Sin cambio significativo", "Aumenta con más músculo activo"],
        ["Densidad ósea", "Beneficio moderado", "Beneficio alto (fuerza con carga)"],
        ["Riesgo articular", "Moderado-alto (impacto)", "Bajo si la técnica es correcta"],
        ["Tiempo semanal necesario", "5-6 h para resultados reales", "4-5 h combinando ambos"],
      ],
    },
    conclusion:
      "Después de los 40, el entrenamiento de fuerza pasa de ser un extra a ser el eje del programa. No porque el cardio no sirva — sirve, y tiene su lugar — sino porque el músculo es el activo más importante para el metabolismo, la composición corporal y la salud ósea en esta etapa. La buena noticia es que el cuerpo responde bien al entrenamiento a cualquier edad: la sarcopenia no es inevitable, es prevenible. La rutina de este artículo, con tres días de fuerza y dos de cardio suave, más proteína suficiente y sueño de calidad, es el punto de partida más sólido para ver cambios reales en 4-8 semanas.",
    faqs: [
      {
        q: "¿Se puede perder barriga después de los 40?",
        a: "Sí, pero requiere una combinación de entrenamiento de fuerza, cardio moderado y un déficit calórico sostenible. La grasa abdominal que se acumula en la perimenopausia responde especialmente bien al entrenamiento de fuerza combinado con proteína suficiente. La clave es que el déficit sea moderado: los déficits agresivos en esta etapa aceleran la pérdida de masa muscular, lo que a largo plazo hace más difícil perder grasa.",
      },
      {
        q: "¿Cuándo se empezarán a ver cambios?",
        a: "Los primeros cambios funcionales, como más fuerza y menos fatiga en las escaleras, se notan en 2-3 semanas. Los cambios visuales en composición corporal suelen empezar a apreciarse entre las semanas 4 y 8, con consistencia en el entrenamiento y la alimentación. La báscula puede no moverse, o incluso subir ligeramente, porque el músculo pesa más que la grasa: el mejor indicador son las medidas y cómo sienta la ropa.",
      },
      {
        q: "¿La menopausia impide perder peso?",
        a: "No impide, pero sí dificulta y requiere ajustar la estrategia. Los cambios hormonales reducen la respuesta al entrenamiento y pueden aumentar el apetito, pero el cuerpo sigue respondiendo al déficit calórico y al estímulo del ejercicio. Lo que cambia es que el margen de error es menor: la estrategia tiene que ser más precisa en proteína, en recuperación y en la composición del entrenamiento.",
      },
      {
        q: "¿Necesito un entrenador personal?",
        a: "No es imprescindible, pero acelera el proceso. Un entrenador te ayuda a corregir la técnica antes de que los errores se conviertan en lesiones y a progresar la carga de forma inteligente. Si no es viable económicamente, hay una alternativa: aprende los cinco movimientos básicos descritos en este artículo con vídeos de referencia de calidad, empieza con pesos ligeros y grábate ocasionalmente para revisar la técnica. El tiempo que inviertes en aprender bien al principio es mucho menor que el que pierdes recuperándote de una lesión.",
      },
    ],
  },

  "primera-dominada-banda-asistencia-progresion": {
    intro:
      "La dominada es el ejercicio de tren superior con peor tasa de éxito entre quienes entrenan en casa: requiere mover el 100% del peso corporal contra la gravedad tirando de un solo punto de apoyo, y la mayoría de personas —especialmente mujeres, por diferencias de fuerza relativa de tren superior— no pueden hacer ni una sola repetición sin haber entrenado específicamente para ello antes. La banda de asistencia es la herramienta con más evidencia práctica para resolver ese problema: no sustituye el trabajo, pero permite practicar el patrón de movimiento completo desde el primer día, en lugar de limitarte a ejercicios auxiliares que nunca llegan a parecerse a una dominada real.",
    sections: [
      {
        heading: "Por qué la banda funciona mejor que las alternativas",
        body: "Las alternativas más comunes para progresar hacia la dominada —jalones en polea, remo con mancuernas, dominadas negativas sueltas— entrenan músculos parecidos pero no el patrón motor completo. La banda de asistencia, en cambio, te permite ejecutar el gesto íntegro (tirar desde el cuelgue hasta la barbilla sobre la barra) con menos peso corporal efectivo. Cuanto más gruesa y ancha es la banda, más se estira al colgarte de ella y más empuje hacia arriba genera en la parte baja del recorrido, que es justo donde la mayoría de personas fallan. La curva de asistencia no es uniforme: ayuda más al principio del tirón y menos cerca de la barra, lo cual coincide con el punto donde el movimiento es objetivamente más difícil.",
        productSlug: "pullup-dip-banda-resistencia-elastica-media",
      },
      {
        heading: "Cómo elegir el nivel de banda según tu punto de partida",
        body: "Si hoy no puedes hacer ni una negativa controlada de 5 segundos (bajar despacio desde la posición alta), empieza con el nivel medio: notarás una asistencia clara y podrás acumular varias repeticiones completas por serie. Si ya haces negativas controladas y alguna repetición parcial pero te falta rango, el nivel extra ligero es el paso siguiente: la asistencia es mínima y el estímulo se acerca mucho al de la dominada libre. Un error frecuente es quedarse demasiado tiempo en el nivel más asistido por comodidad: la banda debe sentirse ligeramente incómoda en las últimas repeticiones de cada serie, no fácil. Si completas todas las series con margen de sobra dos entrenamientos seguidos, es la señal de bajar de nivel de asistencia.",
        productSlug: "pullup-dip-banda-resistencia-elastica-ligera",
      },
      {
        heading: "Plan de progresión de 6 semanas",
        body: "Semanas 1-2: 4 series de 4-6 repeticiones con banda nivel medio, descanso de 90 segundos, dos sesiones por semana no consecutivas. Semanas 3-4: mismo volumen pero alternando una serie sin banda al fallo (aunque sea una negativa parcial) al final de cada sesión, para acostumbrar al sistema nervioso al peso completo. Semanas 5-6: cambio a banda extra ligera, 4 series de 4-6 repeticiones, y sustitución progresiva de series con banda por series sin banda a medida que el rendimiento lo permita. No es un calendario rígido: si en la semana 4 todavía te cuesta la negativa parcial sin banda, repite las semanas 3-4 una vez más antes de avanzar. La progresión de fuerza en un ejercicio nuevo raramente es lineal, y forzar el calendario suele provocar estancamiento o sobrecarga en hombro y codo.",
      },
      {
        heading: "Dónde colgarte en casa: barra de puerta",
        body: "Para seguir el plan en casa necesitas una barra. La barra de dominadas de puerta de Domyos (Decathlon) mide 105 cm, se apoya en el marco sin taladrar y tiene agarres martillo, ancho y estándar, para usuarios de hasta 130 kg. Antes de comprarla, mide tu puerta: vale para huecos de 60 a 90 cm y muros de 5,5 a 15,5 cm de grosor. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "domyos-barra-dominadas-puerta-105cm",
      },
      {
        heading: "Errores que frenan el progreso",
        body: "El más común es entrenar dominadas todos los días esperando acelerar el proceso: el tirón vertical exige mucha recuperación de hombro, codo y antebrazo, y entrenarlo más de 2-3 veces por semana sin experiencia previa suele traducirse en dolor de codo (epicondilitis) antes que en progreso. El segundo error es usar solo la banda sin nunca probar el peso completo: el sistema nervioso necesita exponerse periódicamente a la carga real, aunque sea en forma de negativa parcial, para adaptarse. El tercero es descuidar el agarre y la espalda alta: reforzar dorsal ancho y romboides con remo (con mancuernas o banda) dos veces por semana acelera la progresión más que añadir series de dominadas asistidas.",
      },
    ],
    comparison: {
      headers: ["Criterio", "Banda nivel medio", "Banda nivel extra ligero"],
      rows: [
        ["Asistencia", "Alta — para quien no completa negativas", "Mínima — fase final antes de la dominada libre"],
        ["Cuándo usarla", "Semanas 1-4 del plan, o hasta dominar la negativa", "Semanas 5-6, cuando el nivel medio se queda corto"],
        ["También sirve para", "Estiramiento de banda larga, movilidad de hombro", "Movilidad de hombro, rotadores externos"],
        ["Requiere", "Barra de dominadas o anclaje de puerta", "Barra de dominadas o anclaje de puerta"],
      ],
    },
    conclusion:
      "La banda de asistencia no es un atajo ni una muleta permanente: es la forma más eficaz de practicar el patrón motor completo de la dominada desde el primer entrenamiento, en lugar de esperar semanas a tener fuerza suficiente para intentarla sin ayuda. Nuestra valoración, tras revisar la evidencia disponible y la lógica de progresión de fuerza aplicada a este ejercicio: es la herramienta más eficiente en relación coste-resultado de todo el catálogo de fuerza para este objetivo concreto, siempre que se combine con paciencia y sin saltarse la fase de negativas sin banda. Seis semanas es una referencia realista para progresar un nivel de asistencia, no para llegar a la dominada libre desde cero: para eso, cuenta con 3-6 meses según tu punto de partida.",
    conclusionHeading: "Nuestra valoración sobre las bandas de asistencia",
    faqsHeading: "Dudas sobre la progresión a la dominada",
    sources: [
      { label: "National Strength and Conditioning Association (NSCA) — Essentials of Strength Training and Conditioning", url: "https://www.nsca.com/" },
      { label: "American Council on Exercise (ACE) — Guía de progresión de dominadas", url: "https://www.acefitness.org/" },
    ],
    faqs: [
      {
        q: "¿Cuánto tiempo se tarda en hacer la primera dominada sin ayuda?",
        a: "Depende mucho del punto de partida y de la fuerza relativa previa (peso corporal frente a fuerza de tirón). Con dos entrenamientos semanales consistentes, un rango realista está entre 2 y 6 meses. Quien ya tiene experiencia en remo o jalones suele estar en el extremo corto de ese rango; alguien sin ningún entrenamiento de tirón previo, en el extremo largo.",
      },
      {
        q: "¿Puedo usar una banda de resistencia normal en vez de una banda específica para dominadas?",
        a: "Técnicamente sí, pero las bandas cortas tipo loop para glúteos no tienen la longitud necesaria para colgarse de una barra y apoyar el pie o la rodilla con seguridad. Las bandas continuas y largas, como las de este artículo, están dimensionadas específicamente para ese uso.",
      },
      {
        q: "¿La banda de asistencia sirve también para dominadas con agarre supino (chin-ups)?",
        a: "Sí, el mismo principio de asistencia progresiva aplica igual al agarre supino, que además suele ser algo más accesible al principio por la mayor implicación del bíceps. Es una buena variante para alternar dentro del mismo plan de progresión.",
      },
      {
        q: "¿Es necesario un anclaje de puerta si no tengo barra de dominadas?",
        a: "Sí, si no dispones de una barra fija o un marco de dominadas, necesitas un anclaje de puerta compatible o cualquier estructura firme por encima de tu altura capaz de soportar tu peso corporal más la tensión de la banda. Nunca uses un soporte no diseñado para carga dinámica: el riesgo de caída es real.",
      },
    ],
  },
  "guantes-gimnasio-como-elegir-alternativas": {
    intro: "Los guantes de gimnasio dividen opiniones: hay quien no entrena sin ellos y quien los considera un estorbo. La respuesta honesta depende de lo que te moleste al entrenar y de los ejercicios que hagas. Aquí repasamos cuándo tienen sentido, qué mirar antes de comprar y qué alternativas existen, con cuatro modelos para comparar. Ninguno de los productos ha sido probado por nosotros: los datos proceden de la descripción del fabricante en Amazon.",
    quickPicks: [
      { productSlug: "atercel-guantes-gimnasio-transpirables", text: "Guante ligero y ajustado, pensado para pesas y entrenamiento general." },
      { productSlug: "fitgriff-guantes-gimnasio-acolchados", text: "Guante con acolchado en la palma, para quien lo que más le molesta son las rozaduras." },
      { productSlug: "adidas-guantes-entrenamiento-esenciales", text: "Guante unisex de una marca deportiva conocida, de uso general." },
      { productSlug: "pullup-dip-grip-pads-agarre-fitness", text: "Almohadillas de agarre: alternativa para quien no quiere cubrir toda la mano." },
    ],
    sections: [
      {
        heading: "Cuándo sirven los guantes y cuándo estorban",
        body: "Los guantes tienen sentido sobre todo para proteger la palma de las manos: reducen las rozaduras y las callosidades que aparecen al agarrar barras, mancuernas o la barra de dominadas con frecuencia. También pueden dar algo más de comodidad en sesiones largas de tracción. En cambio, estorban cuando restan sensibilidad con la barra, cuando se humedecen con el sudor o cuando se usan en ejercicios en los que necesitas notar bien el agarre, como el peso muerto pesado. Si no tienes molestias en las manos, puedes entrenar sin ellos sin ningún problema. Si entrenas con cargas que te exigen mucho agarre, la referencia habitual de las guías de entrenamiento de fuerza es trabajar el agarre con el propio contacto directo y recurrir a accesorios específicos solo cuando haga falta.",
      },
      {
        heading: "Qué mirar al elegir unos guantes",
        body: "Hay cuatro criterios prácticos. Primero, la talla: un guante grande se desplaza y pierde agarre, y uno pequeño aprieta y molesta, así que conviene seguir la tabla de tallas del fabricante. Segundo, la palma: más acolchado protege más, pero resta tacto con la barra; menos acolchado da más sensibilidad pero protege menos. Tercero, la ventilación: un tejido transpirable ayuda a que la mano no se humedezca tanto durante la sesión. Cuarto, el cierre: algunos modelos incluyen muñequera o cierre ajustable, que aporta sujeción pero no sustituye a una buena técnica. Elige según tu uso: pesas libres, dominadas o entrenamiento mixto.",
        productSlugs: ["atercel-guantes-gimnasio-transpirables", "fitgriff-guantes-gimnasio-acolchados", "adidas-guantes-entrenamiento-esenciales"],
      },
      {
        heading: "Alternativas a los guantes: almohadillas de agarre",
        body: "Si los guantes completos no te convencen, las almohadillas de agarre se colocan solo entre la palma y la barra. Protegen la zona de presión y dejan los dedos y el dorso de la mano libres, lo que algunas personas prefieren en dominadas y ejercicios de tracción. Requieren un poco de práctica para colocarlas bien y no son tan versátiles como un guante, pero son una opción razonable. Otras alternativas habituales son las muñequeras de sujeción y las correas de agarre, que se usan sobre todo cuando el agarre es el factor limitante en tracciones con carga alta; son accesorios distintos y se eligen por separado.",
        productSlug: "pullup-dip-grip-pads-agarre-fitness",
      },
    ],
    comparisonHeading: "Comparativa rápida de los cuatro modelos",
    comparison: {
      headers: ["Modelo", "Tipo", "Lo que destaca según el fabricante", "Para quién encaja"],
      rows: [
        ["ATERCEL transpirables", "Guante completo", "Tejido transpirable y ajuste ajustado", "Quien busca un guante ligero para pesas y entrenamiento"],
        ["Fitgriff acolchados", "Guante con acolchado", "Acolchado en la palma", "Quien sufre rozaduras en la palma"],
        ["adidas esenciales", "Guante unisex", "Marca deportiva conocida, uso general", "Quien prefiere un modelo sencillo de marca conocida"],
        ["PULLUP & DIP grip pads", "Almohadillas de agarre", "Protegen solo la zona de presión", "Quien prefiere no cubrir toda la mano"],
      ],
    },
    conclusionHeading: "Conclusión",
    conclusion: "Los guantes no son imprescindibles: sirven si te molestan las manos al entrenar y estorban si te quitan sensibilidad. Elige la talla con cuidado, decide cuánto acolchado necesitas y, si no te convence un guante completo, prueba unas almohadillas de agarre. Antes de comprar, comprueba en la ficha de Amazon la talla, la disponibilidad y las valoraciones de otros compradores, porque nosotros no hemos probado estos productos.",
    faqsHeading: "Preguntas frecuentes",
    sources: [
      { label: "NSCA — National Strength and Conditioning Association", url: "https://www.nsca.com/" },
      { label: "ACE — American Council on Exercise", url: "https://www.acefitness.org/" },
    ],
    faqs: [
      { q: "¿Son necesarios los guantes para entrenar con pesas?", a: "No. Son un accesorio opcional que puede ayudar a evitar rozaduras y callosidades. Si no tienes molestias en las manos, puedes entrenar sin ellos." },
      { q: "¿Los guantes quitan fuerza de agarre?", a: "Pueden restar sensibilidad con la barra, sobre todo si son muy acolchados. Si el agarre es clave en tu ejercicio, puede convenir un modelo fino o entrenar sin guantes." },
      { q: "¿Cómo elijo la talla de unos guantes de gimnasio?", a: "Sigue la tabla de tallas del fabricante, normalmente basada en la medida de la mano. Un guante que se mueve pierde agarre y uno demasiado ajustado resulta incómodo." },
      { q: "¿Qué diferencia hay entre guantes y almohadillas de agarre?", a: "El guante cubre la mano; la almohadilla se coloca solo entre la palma y la barra. La almohadilla deja los dedos libres, pero requiere algo de práctica." },
    ],
  },
  "accesorios-gimnasio-cuales-merecen-la-pena": {
    intro: "Casi todo lo que se vende como accesorio de gimnasio es opcional, y algunos productos prometen más de lo que hacen. Aquí repasamos cuatro de los más buscados (cinturón lumbar, guantes, rueda abdominal y comba), qué se sabe de cada uno y en qué orden tiene sentido comprarlos. Para el cinturón nos apoyamos en la revisión que la NSCA encargó al biomecánico Stuart McGill. Ninguno de los productos ha sido probado por nosotros: los datos proceden de las fichas de Amazon.",
    quickPicks: [
      { productSlug: "fitgriff-cinturon-lumbar-gimnasio-neopreno", text: "Cinturón de neopreno con malla y velcro, para quien ya levanta cargas altas y quiere probarlo." },
      { productSlug: "atercel-guantes-gimnasio-transpirables", text: "Guantes ligeros, si las manos se te rozan al agarrar barras y mancuernas." },
      { productSlug: "amonax-rueda-abdominales-alfombrilla", text: "Rueda abdominal con alfombrilla para las rodillas: poco espacio y poco coste." },
      { productSlug: "grifema-ga5004-comba-cuerda-acero-rodamientos", text: "Comba con rodamientos para calentar o añadir trabajo cardiovascular en casa." },
    ],
    sections: [
      {
        heading: "Cinturón lumbar: útil con cargas muy altas, prescindible casi siempre",
        body: "El cinturón es el accesorio sobre el que más se ha discutido. La revisión que McGill escribió en 2005 para la NSCA concluye que los cinturones no se recomiendan a personas sanas en el ejercicio rutinario, porque sus desventajas pesan más que sus ventajas. La excepción que admite son los levantamientos atléticos extremos, donde un cinturón puede aumentar la estabilidad del tronco, y aun así deja la decisión al deportista. Entre las desventajas cita que dan una falsa sensación de seguridad y pueden llevar a cargar más peso (un estudio que recoge habla de un 19 % más), que elevan la presión arterial y que su uso continuado puede dificultar volver a entrenar sin él. Por eso recomienda cribado cardiovascular antes de usarlo y trabajar el tronco como alternativa. Otro estudio de biomecánica publicado en Spine midió que un cinturón rígido, con una inspiración previa al levantamiento, reduce la carga sobre la columna, y lo atribuye al propio cinturón más que a la presión abdominal. En resumen: si empiezas, no lo necesitas; si ya levantas cargas muy altas, puede tener sentido en las series más pesadas y no en todas.",
        productSlug: "fitgriff-cinturon-lumbar-gimnasio-neopreno",
      },
      {
        heading: "Guantes y agarre: según lo que te moleste",
        body: "Los guantes sirven para evitar rozaduras y callos, y estorban cuando restan sensibilidad con la barra. Si no tienes molestias en las manos, puedes entrenar sin ellos. Si te molesta la palma pero no quieres cubrir toda la mano, existen almohadillas de agarre. Tienes la comparación completa, con cuatro modelos, en nuestra guía de guantes de gimnasio.",
        productSlugs: ["atercel-guantes-gimnasio-transpirables", "fitgriff-guantes-gimnasio-acolchados"],
      },
      {
        heading: "Rueda abdominal: barata, pero exige control del tronco",
        body: "La rueda es un accesorio sencillo y ocupa poco, y por eso aparece en casi todas las listas de material básico para entrenar en casa. Pide más control del tronco de lo que parece: conviene empezar rodando una distancia corta e ir aumentando, y mantener la zona lumbar firme. Si tienes dolor lumbar o has tenido lesiones de espalda, consúltalo antes con un profesional sanitario. La ficha que hemos consultado incluye una alfombrilla para apoyar las rodillas.",
        productSlug: "amonax-rueda-abdominales-alfombrilla",
      },
      {
        heading: "Comba: la más versátil para calentar y para cardio",
        body: "Una comba cuesta poco, no ocupa nada y sirve para calentar o para añadir trabajo cardiovascular a una rutina de fuerza. Hay dos tipos de uso. Para saltos básicos basta una comba sencilla con cuerda ajustable. Si quieres practicar saltos rápidos o dobles, tiene sentido un modelo con rodamientos y mangos largos. Elige la longitud de cuerda según tu altura y empieza con series cortas para que las pantorrillas se adapten.",
        productSlugs: ["grifema-ga5004-comba-cuerda-acero-rodamientos", "domyos-comba-velocidad-cross-training-negra"],
      },
      {
        heading: "En qué orden comprarlos",
        body: "Si solo vas a gastar en un accesorio, la comba es la compra con más usos para el menor gasto y espacio. Los guantes van después, solo si notas rozaduras. La rueda abdominal es útil si ya controlas planchas y quieres una progresión. El cinturón es el último: tiene sentido únicamente si ya trabajas con cargas altas y tu técnica está consolidada. En la guía de progresión de cargas explicamos cómo subir peso sin saltarse pasos.",
      },
    ],
    comparisonHeading: "Comparativa rápida de los cuatro accesorios",
    comparison: {
      headers: ["Accesorio", "Para qué sirve", "Cuándo tiene sentido", "Cuándo puedes saltártelo"],
      rows: [
        ["Cinturón lumbar", "Estabilidad del tronco con cargas muy altas", "Series pesadas de sentadilla o peso muerto con técnica consolidada", "Si empiezas o entrenas con cargas moderadas"],
        ["Guantes", "Evitar rozaduras y callos", "Si se te irrita la palma con barras y mancuernas", "Si no tienes molestias en las manos"],
        ["Rueda abdominal", "Trabajo de tronco con poco espacio", "Si ya dominas las planchas y quieres progresar", "Si tienes dolor lumbar sin valoración previa"],
        ["Comba", "Calentamiento y cardio", "Casi siempre: es el accesorio más versátil", "Si tienes problemas de rodilla o tobillo que lo desaconsejen"],
      ],
    },
    conclusionHeading: "Conclusión",
    conclusion: "De los cuatro, el único que cuenta con una revisión científica que desaconseja el uso rutinario es el cinturón, que queda para cargas muy altas. El resto son opcionales y dependen de lo que te moleste o de lo que busques: la comba es la compra más versátil, los guantes son para quien se roza, y la rueda abdominal exige una técnica que conviene aprender poco a poco. Antes de comprar, comprueba en la ficha de Amazon la talla, las medidas y quién vende el producto, porque nosotros no los hemos probado.",
    faqsHeading: "Preguntas frecuentes",
    sources: [
      { label: "McGill, S. — On the Use of Weight Belts (revisión invitada por la NSCA, 2005)", url: "https://www.backfitpro.com/medical-scientific-articles/2007/NSCA-weight-belt-use.pdf" },
      { label: "Effect of a stiff lifting belt on spine compression during lifting (Spine), PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/17047531/" },
      { label: "NSCA — National Strength and Conditioning Association", url: "https://www.nsca.com/" },
    ],
    faqs: [
      { q: "¿Es necesario un cinturón para hacer sentadillas o peso muerto?", a: "No. La revisión de McGill para la NSCA no lo recomienda a personas sanas en el ejercicio rutinario y lo deja como opción en levantamientos extremos. Si estás empezando, trabaja primero la técnica y la fuerza del tronco." },
      { q: "¿El cinturón puede dar problemas de tensión arterial?", a: "La misma revisión señala que el cinturón aumenta la presión arterial y la frecuencia cardiaca durante el ejercicio, y recomienda cribado cardiovascular antes de usarlo. Si tienes hipertensión o problemas cardiovasculares, consúltalo con tu médico." },
      { q: "¿Me sirve una rueda abdominal si tengo dolor de espalda?", a: "Consulta antes con un profesional sanitario. Es un ejercicio que exige mucho control del tronco y no es el más indicado para empezar con una molestia lumbar sin valorar." },
      { q: "¿Qué accesorio compro primero?", a: "La comba es la más versátil para el espacio y el coste: sirve para calentar y para cardio. Los demás dependen de lo que busques." },
    ],
  },
  "suplementos-recuperacion-muscular-magnesio-omega3-bcaa": {
    intro:
      "La sección de suplementos de cualquier tienda de nutrición deportiva está llena de productos con promesas de \"recuperación acelerada\". La mayoría no tiene evidencia sólida detrás. Este artículo se centra en tres que sí la tienen en distinto grado —magnesio, omega-3 y BCAA— y en ser honestos sobre qué puede esperarse realmente de cada uno, para qué perfil de persona tiene sentido y en qué orden de prioridad conviene comprarlos si el presupuesto es limitado.",
    sections: [
      {
        heading: "Magnesio: el que más falta cuando entrenas fuerte",
        body: "El magnesio interviene en más de 300 reacciones enzimáticas, incluida la contracción muscular y la síntesis de proteína, y se pierde en cantidades notables con el sudor en sesiones intensas o en climas cálidos. Un déficit leve —muy común y rara vez diagnosticado— se asocia a calambres nocturnos, peor calidad de sueño y mayor sensación de fatiga acumulada. Las fórmulas ZMA (zinc + magnesio + B6) son las más habituales en el mercado deportivo; el zinc y la B6 aportan un papel de apoyo, pero es el magnesio el ingrediente con la relación evidencia-coste más favorable de los tres suplementos de este artículo, especialmente para quien entrena por la tarde-noche y nota que le cuesta conciliar el sueño.",
        productSlug: "hsn-evozma-magnesio-zinc-b6-120caps",
      },
      {
        heading: "Omega-3: el suplemento de fondo, no el de resultados inmediatos",
        body: "El omega-3 (EPA y DHA del aceite de pescado) es de los suplementos con más estudios acumulados en nutrición deportiva general, con un papel documentado en la reducción de marcadores inflamatorios tras el ejercicio intenso y en el mantenimiento de la función cardiovascular. La diferencia clave frente al magnesio o el BCAA es el horizonte temporal: no se nota entrenamiento a entrenamiento, sino en bloques de varias semanas de toma constante. Tiene más sentido para quien entrena de forma regular y sostenida en el tiempo que para quien busca un efecto puntual antes de una competición o evento concreto.",
        productSlug: "amix-super-omega-3-90-capsulas",
      },
      {
        heading: "BCAA + glutamina: útiles en un escenario concreto, prescindibles en otro",
        body: "Aquí está el suplemento más sobrevalorado por el marketing del sector de los tres. Si ya consumes suficiente proteína completa a lo largo del día (1,6-2,2 g/kg, el rango que respalda la evidencia para hipertrofia), los BCAA añaden poco: la leucina, isoleucina y valina que aportan ya están presentes en cualquier fuente proteica completa. Donde sí tienen sentido es en entrenamientos en ayunas, sesiones de más de 60-90 minutos, o como forma práctica de tomar algo durante el entrenamiento sin recurrir a una comida sólida. La glutamina añadida no tiene evidencia sólida de mejorar el rendimiento en población entrenada de forma recreativa, aunque no es perjudicial.",
        productSlug: "best-protein-bcaa-glutamina-500g-sandia",
      },
      {
        heading: "Cómo priorizar si el presupuesto no da para los tres",
        body: "Si solo puedes permitirte uno, empieza por el magnesio: es el más barato de los tres, el que más gente tiene deficitario sin saberlo, y el que tiene un efecto más perceptible en el día a día (sueño, calambres, sensación de fatiga). El omega-3 es la segunda prioridad razonable si tu dieta no incluye pescado azul al menos dos veces por semana. Los BCAA quedan en tercer lugar salvo que entrenes en ayunas o en sesiones muy largas, en cuyo caso puedes adelantarlos. Ningún suplemento de esta lista sustituye a dormir lo suficiente, comer proteína completa a diario y planificar el descanso entre sesiones: son el 10% que ayuda cuando el 90% de base ya está resuelto.",
      },
    ],
    comparison: {
      headers: ["Criterio", "Magnesio (ZMA)", "Omega-3", "BCAA + glutamina"],
      rows: [
        ["Evidencia científica", "Sólida para déficit y sueño/calambres", "Sólida, efecto acumulativo", "Limitada si la dieta ya cubre proteína"],
        ["Cuándo se nota", "Días-semanas (sueño, calambres)", "Semanas de toma constante", "Durante la sesión, si aplica el escenario"],
        ["Mejor para", "Entrenos intensos, sudoración alta, mal descanso", "Entrenamiento regular y sostenido en el tiempo", "Ayunas o sesiones largas (+60-90 min)"],
        ["Prioridad de compra", "1ª — mejor relación evidencia/coste", "2ª si no comes pescado azul 2x/semana", "3ª, solo en el escenario concreto"],
      ],
    },
    conclusion:
      "Nuestra valoración editorial, después de revisar la evidencia disponible para los tres: ninguno es imprescindible, pero el magnesio es el que ofrece más probabilidad de beneficio real para más gente al menor coste, seguido del omega-3 como suplemento de fondo si la dieta no lo cubre. Los BCAA son el más prescindible salvo en el escenario concreto de entrenar en ayunas o en sesiones muy largas — no es que no funcionen, es que casi nunca resuelven un problema que la proteína completa de la dieta no resuelva ya. Antes de gastar en los tres a la vez, revisa si duermes lo suficiente y comes proteína completa a diario: sin esa base, ningún suplemento de esta lista compensa la diferencia.",
    conclusionHeading: "Qué suplementos merecen la pena",
    faqsHeading: "Preguntas sobre recuperación muscular",
    sources: [
      { label: "International Society of Sports Nutrition (ISSN) — Position Stand: Protein and Exercise", url: "https://jissn.biomedcentral.com/" },
      { label: "Examine.com — Base de datos de evidencia científica sobre suplementos (Magnesio, Omega-3, BCAA)", url: "https://examine.com/" },
    ],
    faqs: [
      {
        q: "¿Puedo tomar magnesio, omega-3 y BCAA a la vez sin problema?",
        a: "En general sí, no hay interacción relevante conocida entre los tres a las dosis habituales de suplementación deportiva. La única precaución real es con el omega-3 si tomas medicación anticoagulante, en cuyo caso conviene consultarlo con tu médico antes de empezar.",
      },
      {
        q: "¿El magnesio en suplemento sustituye a una dieta rica en magnesio?",
        a: "No debería ser la primera opción. Frutos secos, legumbres, verdura de hoja verde y cereales integrales aportan magnesio de forma natural. El suplemento tiene más sentido como refuerzo cuando la dieta no lo cubre bien o las pérdidas por sudor son altas, no como sustituto de partida.",
      },
      {
        q: "¿Los BCAA engordan o tienen muchas calorías?",
        a: "El aporte calórico de una dosis de BCAA en polvo es mínimo (unas pocas kcal por servicio), muy por debajo de un batido de proteína completo. No es un factor relevante para el objetivo de perder o ganar peso.",
      },
      {
        q: "¿Cuánto tiempo hay que tomar omega-3 para notar el efecto antiinflamatorio?",
        a: "La mayoría de estudios que muestran efectos sobre marcadores inflamatorios usan periodos de toma de al menos 4-6 semanas continuadas. No es un suplemento de efecto puntual: si lo tomas de forma irregular, es poco probable que notes ninguna diferencia.",
      },
    ],
  },

  "mobiclinic-extenfit-mancuernas-analisis": {
    intro: "El Mobiclinic ExtenFit es uno de los kits de mancuernas ajustables 2 en 1 más conocidos en Amazon.es. Analizamos qué hace especial a este kit 2 en 1 y para quién tiene sentido frente a otras alternativas ajustables del catálogo.",
    sections: [
      {
        heading: "El sistema 2 en 1: mancuernas + barra",
        body: "La particularidad del ExtenFit es la barra de extensión acolchada que conecta las dos mancuernas para convertirlas en una barra corta, ampliando el repertorio de ejercicios (curl con barra, press francés, remo a dos manos) sin comprar equipo adicional. Las tuercas antideslizantes de seguridad evitan que los discos se suelten durante el ejercicio, un fallo habitual en kits más baratos.",
        productSlug: "mobiclinic-extenfit-mancuernas-2en1",
      },
      {
        heading: "Rango de peso: de 2 a 30 kg",
        body: "El rango de 2 a 30 kg cubre tanto el inicio (mujeres o principiantes empezando con pesos ligeros) como una progresión de fuerza razonable para ejercicios de tren superior en casa. Para sentadillas o pesos muertos con cargas más altas, sigue siendo insuficiente — ahí conviene mirar un kit de mayor rango o un banco con barra olímpica.",
      },
      {
        heading: "Comparado con el sistema de discos tradicional",
        body: "Frente al kit Yaheetech de 16 discos y 2 barras (más tradicional, cambio de peso más lento), el ExtenFit prioriza la practicidad del 2 en 1 sobre la personalización fina del peso exacto. Si vas a usar principalmente las mancuernas sueltas y solo ocasionalmente la barra, el ExtenFit es más cómodo del día a día.",
        productSlug: "yaheetech-kit-mancuernas-16-discos",
      },
      {
        heading: "¿Y si prefieres selector rápido en lugar de discos?",
        body: "Si lo que buscas es cambiar de peso en segundos sin tocar discos ni tuercas, los sistemas de selector rápido (como el JUPPLIES de 15 niveles) resuelven ese problema, a cambio de un precio bastante más alto. El ExtenFit sigue siendo la opción más razonable en precio para quien no le importa invertir unos segundos más en cada cambio de peso.",
        productSlug: "jupplies-mancuernas-15-niveles-24kg",
      },
    ],
    comparison: {
      headers: ["Criterio", "Mobiclinic ExtenFit", "JUPPLIES selector rápido"],
      rows: [
        ["Posicionamiento de precio", "Económico", "Alto"],
        ["Rango de peso", "2-30 kg", "2-24 kg por unidad"],
        ["Cambio de peso", "Manual (discos + tuercas)", "Selector rápido (segundos)"],
        ["Extra incluido", "Barra de extensión 2 en 1", "Base antideslizante + bloqueo"],
        ["Mejor para", "Presupuesto ajustado, uso ocasional de barra", "Entrenamiento frecuente, comodidad máxima"],
      ],
    },
    conclusion: "El Mobiclinic ExtenFit es una compra muy equilibrada dentro de las mancuernas ajustables del catálogo: un sistema 2 en 1 sólido, con buena seguridad de sujeción y un precio accesible. Si el presupuesto es la prioridad, esta es la opción correcta. Si el tiempo entrenando es muy frecuente y la comodidad del cambio de peso pesa más que el precio, el JUPPLIES con selector rápido justifica su coste superior.",
    faqs: [
      { q: "¿El ExtenFit sirve para hacer sentadillas con barra?", a: "La barra de extensión es corta y pensada para ejercicios de tren superior (curl, press, remo). No es una barra olímpica larga apta para sentadillas o peso muerto con carga alta; para eso necesitas un equipo específico." },
      { q: "¿Cuánto tarda en cambiarse el peso?", a: "Requiere aflojar y apretar las tuercas antideslizantes en cada mancuerna para añadir o quitar discos, unos 30-60 segundos por cambio, más lento que un sistema de selector rápido pero mucho más económico." },
      { q: "¿Es ruidoso al usarlo?", a: "Los discos recubiertos reducen el ruido de impacto si se dejan caer, pero como cualquier mancuerna de disco metálico conviene apoyarla con cuidado en pisos con vecinos debajo." },
      { q: "¿Necesito guantes para usarlo?", a: "No es imprescindible, pero unos guantes o muñequeras de entrenamiento (como los que hay en la categoría de pesas y mancuernas del catálogo) mejoran el agarre y protegen las manos en sesiones largas." },
    ],
  },

  "proteina-soja-vegana-hsn-analisis": {
    intro: "Hasta ahora el catálogo solo tenía proteínas de origen animal (whey). La proteína de soja aislada de HSN cubre un hueco real: es la primera opción 100% vegana, con la ventaja añadida de un aminograma completo, algo que no todas las proteínas vegetales individuales ofrecen. Analizamos si es una alternativa seria a la whey o solo una opción de nicho.",
    sections: [
      {
        heading: "Por qué el aminograma completo importa",
        body: "La mayoría de proteínas vegetales de una sola fuente (arroz, guisante, cáñamo) son deficientes en algún aminoácido esencial — el arroz en lisina, el guisante en metionina. La soja es una de las pocas proteínas vegetales que aporta los 9 aminoácidos esenciales en proporciones cercanas a las de la proteína animal, lo que la convierte en la opción vegana individual más completa sin necesidad de combinar varias fuentes.",
        productSlug: "hsn-proteina-soja-vegana-2kg",
      },
      {
        heading: "Digestión y textura: qué esperar frente a la whey",
        body: "La proteína de soja aislada tiende a tener una textura algo más densa y menos cremosa que la whey al mezclarse, y para algunas personas resulta algo más pesada de digerir en cantidades grandes. Al ser sin sabor, se recomienda combinarla con fruta, cacao en polvo o leche vegetal para mejorar la palatabilidad — sola en agua, el sabor es notablemente más neutro-amargo que una whey aromatizada.",
      },
      {
        heading: "¿Sustituye a la whey en resultados de entrenamiento?",
        body: "La evidencia científica muestra que la proteína de soja produce una respuesta de síntesis muscular algo menor que la whey en igualdad de gramos, aunque la diferencia se reduce significativamente si se ingiere una cantidad ligeramente mayor por toma. Para quien no puede o no quiere consumir lácteos, es una alternativa funcional, no una opción inferior sin matices.",
      },
      {
        heading: "HSN EvoWhey vs proteína de soja: cuándo elegir cada una",
        body: "Si no hay restricción dietética, la EvoWhey de la misma marca (ya presente en el catálogo) sigue siendo la opción con mejor perfil de aminoácidos y textura para la mayoría. La proteína de soja tiene sentido concreto para veganos, intolerantes a la lactosa que prefieren evitar aislados de whey, o quien simplemente quiere variar la fuente proteica.",
        productSlug: "hsn-evowhey-protein-2kg",
      },
    ],
    comparison: {
      headers: ["Criterio", "Proteína de soja HSN", "HSN EvoWhey (whey)"],
      rows: [
        ["Apta vegana", "Sí", "No"],
        ["Aminograma", "Completo (9 esenciales)", "Completo, mayor biodisponibilidad"],
        ["Digestión", "Algo más densa", "Rápida absorción"],
        ["Formato", "2 kg, sin sabor", "2 kg, +15 sabores"],
        ["Mejor para", "Veganos e intolerantes a lactosa", "Uso general sin restricciones"],
      ],
    },
    conclusion: "La proteína de soja de HSN no pretende ser mejor que la whey en términos absolutos, sino cubrir a quien no puede o no quiere tomarla. Con aminograma completo y precio de entrada accesible, es la opción vegana más razonable del catálogo. Si no tienes ninguna restricción dietética, la whey sigue siendo la opción de referencia por textura y velocidad de absorción.",
    faqs: [
      { q: "¿La proteína de soja tiene efectos hormonales por las isoflavonas?", a: "La evidencia científica actual en humanos no respalda que las isoflavonas de la soja en las cantidades de un suplemento deportivo tengan un efecto hormonal relevante ni en hombres ni en mujeres. Es un mito que persiste pese a los estudios que lo han descartado repetidamente." },
      { q: "¿Puedo mezclar proteína de soja con whey?", a: "Sí, no hay ninguna incompatibilidad. Algunas personas combinan ambas fuentes para variar el perfil de aminoácidos y la textura, especialmente en dietas flexitarianas." },
      { q: "¿La proteína de soja engorda más que la whey?", a: "No, el aporte calórico por gramo de proteína es prácticamente el mismo entre ambas fuentes. Lo que engorda es el exceso calórico total de la dieta, no el tipo de proteína elegido." },
      { q: "¿Es apta para personas con alergia a la soja?", a: "No. Si tienes alergia diagnosticada a la soja, esta proteína está completamente contraindicada; en ese caso, busca alternativas como proteína de guisante o de arroz." },
    ],
  },

  "toputure-bicicleta-respaldo-analisis": {
    intro: "Todas las bicicletas estáticas del catálogo, hasta ahora, tenían formato vertical de spinning. La Toputure con respaldo introduce un formato distinto — más cercano a la bicicleta reclinada o recumbent — pensado para quien busca comodidad por encima de la intensidad de entrenamiento tipo spinning. Analizamos cuándo tiene sentido esta elección.",
    sections: [
      {
        heading: "Qué cambia con el respaldo",
        body: "El respaldo reparte el peso del cuerpo entre el sillín y la espalda, reduciendo la presión sobre la zona lumbar y las muñecas frente a una bici de spinning vertical, donde buena parte del peso recae sobre el manillar y el sillín estrecho. Es una diferencia relevante para personas con molestias de espalda, mayores de 50 años, o quien simplemente prioriza sesiones largas y cómodas sobre entrenamiento de alta intensidad.",
        productSlug: "toputure-bicicleta-5en1-respaldo",
      },
      {
        heading: "16 niveles de resistencia y app: sigue siendo entrenamiento serio",
        body: "El respaldo no significa renunciar a intensidad: mantiene 16 niveles de resistencia magnética y conectividad con app, por lo que se puede programar un entrenamiento exigente igualmente, solo que en una postura más protegida. El pulsómetro integrado permite controlar zonas de frecuencia cardíaca sin depender de un dispositivo externo.",
      },
      {
        heading: "El coste de la comodidad: tamaño y precio",
        body: "El respaldo añade tamaño total al equipo — algo a tener en cuenta si el espacio es limitado — y el precio es sensiblemente superior a las bicicletas plegables de entrada del catálogo. Es una inversión que solo se justifica si el criterio de comodidad realmente pesa en la decisión.",
      },
      {
        heading: "Alternativas si el espacio es la prioridad",
        body: "Si lo que prima es el espacio y no la comodidad postural, tanto la MERACH plegable como la CURSOR de spinning ocupan menos guardadas y cuestan menos. La Toputure con respaldo tiene sentido específico para quien ha descartado ya el formato vertical por molestias físicas.",
        productSlug: "merach-bicicleta-plegable-resistencia-magnetica",
      },
    ],
    comparison: {
      headers: ["Criterio", "Toputure con respaldo", "CURSOR spinning vertical"],
      rows: [
        ["Posicionamiento de precio", "Alto", "Medio"],
        ["Postura", "Reclinada con respaldo", "Vertical tipo spinning"],
        ["Resistencia", "16 niveles + app", "16 niveles magnéticos"],
        ["Espacio ocupado", "Mayor (por el respaldo)", "Compacta"],
        ["Mejor para", "Comodidad, espalda sensible", "Entrenamiento intenso, poco espacio"],
      ],
    },
    conclusion: "La Toputure con respaldo no es la bicicleta más barata ni la más compacta del catálogo, pero resuelve un problema real que ninguna otra bici de la tienda aborda: la comodidad postural en sesiones largas. Si tu prioridad es la espalda o simplemente prefieres una postura más relajada, es la elección correcta pese al precio superior.",
    faqs: [
      { q: "¿Se puede hacer spinning de alta intensidad en una bici con respaldo?", a: "Sí, mantiene 16 niveles de resistencia que permiten entrenamientos exigentes, pero la postura reclinada reduce ligeramente la capacidad de generar potencia máxima comparado con una posición de spinning vertical erguida." },
      { q: "¿Ocupa mucho más espacio que una bici normal?", a: "Sí, el respaldo añade longitud y profundidad al conjunto. Si el espacio disponible es muy reducido, conviene medir bien antes de comprar y comparar con las dimensiones de modelos plegables sin respaldo." },
      { q: "¿Es adecuada para personas mayores?", a: "Es una de las opciones más recomendables del catálogo para personas mayores o con movilidad reducida, precisamente por la postura reclinada y el menor estrés sobre articulaciones y zona lumbar." },
      { q: "¿Incluye pulsómetro o hay que comprarlo aparte?", a: "Incluye pulsómetro integrado en el propio equipo, no requiere ningún accesorio adicional para controlar la frecuencia cardíaca durante el entrenamiento." },
    ],
  },

  "portentum-bandas-anclaje-puerta-analisis": {
    intro: "El catálogo tenía varios sets de bandas elásticas, pero ninguno pensado para simular ejercicios de polea de gimnasio en casa. El kit PORTENTUM de 10 piezas con asas y anclaje de puerta cubre ese hueco. Analizamos qué se puede entrenar realmente con este kit y sus limitaciones frente a una polea de gimnasio de verdad.",
    sections: [
      {
        heading: "Qué trae el kit y qué ejercicios permite",
        body: "El set incluye 10 piezas: bandas de distintos niveles de resistencia, asas acolchadas y un anclaje de puerta, además de bolsa de transporte. Con esta combinación se pueden replicar en casa ejercicios que normalmente requieren máquina de polea: remo sentado, jalones, press de pecho horizontal, extensiones de tríceps y curl de bíceps con recorrido controlado.",
        productSlug: "portentum-gomas-set-10-anclaje-puerta",
      },
      {
        heading: "El anclaje de puerta: la pieza clave y su limitación",
        body: "El anclaje de puerta es lo que diferencia a este kit de un simple set de bandas loop: permite fijar la resistencia por encima o a la altura de la puerta para simular el ángulo de tiro de una polea. La limitación real es que requiere una puerta lo bastante robusta (marco sólido, no puertas de armario o tabiques ligeros) — antes de comprar conviene comprobar que se dispone de una puerta apta.",
      },
      {
        heading: "Comparado con un set de bandas loop simple",
        body: "Frente a las bandas Fokky (loop, sin asas ni anclaje), el PORTENTUM ofrece mucha más versatilidad de ejercicios de tren superior tipo polea, a cambio de ser un kit más voluminoso y con más piezas que gestionar. Para quien solo quiere trabajar piernas y glúteos, las bandas loop simples siguen siendo más prácticas.",
        productSlug: "fokky-gomas-elasticas-set-5-latex",
      },
      {
        heading: "¿Sustituye a una polea de gimnasio de verdad?",
        body: "No completamente: la resistencia de una banda elástica aumenta progresivamente al estirarla (más difícil al final del recorrido), mientras que una polea con peso mantiene una resistencia más constante en todo el recorrido. Para entrenamiento en casa sin acceso a gimnasio, sigue siendo la alternativa más completa y barata disponible.",
      },
    ],
    comparison: {
      headers: ["Criterio", "PORTENTUM (10 piezas)", "Fokky (5 bandas loop)"],
      rows: [
        ["Posicionamiento de precio", "Medio", "Económico"],
        ["Incluye asas", "Sí", "No"],
        ["Anclaje de puerta", "Sí", "No"],
        ["Ejercicios tipo polea", "Sí (remo, press, jalones)", "No, solo tren inferior/loop"],
        ["Mejor para", "Simular gimnasio completo en casa", "Glúteos y piernas, presupuesto mínimo"],
      ],
    },
    conclusion: "El PORTENTUM es el kit de bandas más completo del catálogo para quien quiere entrenar tren superior e inferior en casa con una sensación lo más parecida posible a una máquina de polea. No sustituye a un gimnasio bien equipado, pero para entrenar en casa de forma seria sin comprar máquinas, es la opción más versátil disponible.",
    faqs: [
      { q: "¿Cualquier puerta sirve para el anclaje?", a: "No. Necesitas una puerta con marco sólido (madera maciza o metal), no paneles ligeros de aglomerado o mamparas. Prueba siempre con poca resistencia primero para comprobar que el anclaje aguanta antes de tirar con fuerza." },
      { q: "¿Las bandas pierden elasticidad con el tiempo?", a: "Sí, como cualquier elástico, con el uso continuado y la exposición a la luz solar. La vida útil habitual con uso regular ronda los 1-2 años antes de notar pérdida de tensión, más si se guardan estiradas en lugar de sueltas." },
      { q: "¿Puedo hacer dominadas asistidas con este kit?", a: "No con este set en concreto — el anclaje de puerta no está pensado para soportar el peso corporal completo. Para dominadas asistidas, el catálogo tiene bandas continuas específicas de mayor grosor pensadas para colgar de una barra." },
      { q: "¿Cuántos niveles de resistencia trae el set?", a: "4 niveles de resistencia distintos, combinables entre sí (usando varias bandas a la vez) para ajustar la dificultad de cada ejercicio de forma progresiva." },
    ],
  },

  "sobreentrenamiento-sintomas-como-recuperarte": {
    intro: "Entrenar más y rendir peor es la contradicción que más confunde a quien se toma el fitness en serio. La respuesta casi automática es \"necesito esforzarme más\", y es precisamente el error que perpetúa el problema. El sobreentrenamiento (overtraining) es un desequilibrio real entre el estrés del ejercicio y la capacidad de recuperación del cuerpo, no una cuestión de fuerza de voluntad. Esta guía explica las señales que lo diferencian de la fatiga normal, por qué ocurre y un plan de recuperación en tres fases para volver a progresar sin perder meses de trabajo.",
    sections: [
      {
        heading: "Las señales que casi nadie relaciona con el entrenamiento",
        body: "El síntoma que se busca en Google es \"me canso mucho\", pero las señales más fiables del sobreentrenamiento rara vez aparecen dentro del gimnasio. Insomnio o sueño poco reparador pese al cansancio físico, irritabilidad o cambios de ánimo que no encajan con tu carácter habitual, frecuencia cardíaca en reposo elevada varias mañanas seguidas, resfriados o infecciones más frecuentes de lo normal (la inmunidad baja con el estrés físico crónico), y pérdida de apetito o del interés por entrenar que normalmente disfrutas. Ninguna de estas señales por sí sola confirma nada: el patrón que importa es que varias coincidan durante más de una o dos semanas.",
      },
      {
        heading: "La señal que sí ves en el entrenamiento: el estancamiento que empeora",
        body: "Dentro de la sesión, la señal más objetiva es el rendimiento que retrocede pese a mantener o aumentar el volumen: menos repeticiones con el mismo peso, series que antes completabas con margen y ahora fallas, o sensación de piernas \"vacías\" en ejercicios que dominas. Un mal día aislado no significa nada; tres o cuatro sesiones seguidas con esa misma sensación, sin cambios en sueño o alimentación que lo expliquen, sí es una señal de que el volumen de entrenamiento ha superado la capacidad de recuperación durante un periodo sostenido.",
      },
      {
        heading: "Por qué ocurre: no es solo \"demasiado ejercicio\"",
        body: "El sobreentrenamiento rara vez tiene una sola causa. Los factores que más se repiten son: aumentar el volumen o la intensidad demasiado rápido sin fase de adaptación, dormir menos de 7 horas de forma sostenida (el sueño es donde ocurre la mayor parte de la reparación muscular y hormonal), déficit calórico agresivo combinado con entrenamiento exigente, estrés no relacionado con el deporte (laboral, personal) que se suma al estrés físico sin que el cuerpo distinga el origen, y ausencia total de días de descanso o de semanas de descarga durante meses. El error de cálculo habitual es tratar el descanso como tiempo perdido, cuando es la fase donde realmente se produce la adaptación al esfuerzo.",
      },
      {
        heading: "Fase 1: cortar el volumen antes que la intensidad",
        body: "Ante señales claras, la primera medida no es parar por completo (salvo indicación médica), sino reducir el volumen entre un 40 % y 60 % durante 7-10 días manteniendo cierta intensidad y frecuencia. Dejar de moverse del todo puede empeorar el sueño y el ánimo en algunos casos; moverse menos, mejor. En esta fase, priorizar 7-9 horas de sueño y revisar que la ingesta calórica no esté en déficit son las dos palancas con más impacto, muy por delante de cualquier suplemento.",
      },
      {
        heading: "Fase 2: apoyo nutricional específico para la recuperación",
        body: "El magnesio es uno de los minerales que más se pierde con el sudor en entrenamientos intensos, y su déficit se asocia a peor calidad de sueño y calambres, precisamente los dos frentes que hay que cuidar en esta fase. Una fórmula que combine magnesio, zinc y B6 cubre ese hueco nutricional de forma más específica que un multivitamínico genérico. El omega 3 aporta un efecto antiinflamatorio de fondo, de acción acumulativa (semanas, no días), útil durante todo el bloque de recuperación y no solo en el pico de sobreentrenamiento.",
        productSlug: "hsn-evozma-magnesio-zinc-b6-120caps",
      },
      {
        heading: "Fase 3: reintroducción progresiva, no vuelta de golpe",
        body: "El error más común al sentirse mejor es volver directamente al volumen previo. La reintroducción correcta añade aproximadamente un 10 % de volumen por semana durante 2-3 semanas, vigilando que las señales de la fase 1 no reaparezcan. Mantener un aporte proteico y de aminoácidos ramificados (BCAA) adecuado en esta fase ayuda a sostener la síntesis muscular mientras el volumen todavía es menor que antes del episodio, especialmente en entrenamientos de más de una hora donde la proteína de la comida previa ya se ha metabolizado.",
        productSlug: "best-protein-bcaa-glutamina-500g-sandia",
      },
    ],
    comparison: {
      headers: ["Señal", "Fatiga normal (post-entreno)", "Sobreentrenamiento (sostenido)"],
      rows: [
        ["Duración", "24-48 horas tras la sesión", "Persiste más de 1-2 semanas"],
        ["Sueño", "Normal o incluso mejor esa noche", "Insomnio pese al cansancio físico"],
        ["Rendimiento", "Vuelve a la normalidad al día siguiente", "Retrocede sesión tras sesión"],
        ["Estado de ánimo", "Sin cambios relevantes", "Irritabilidad o apatía inusual"],
        ["Respuesta correcta", "Un día de descanso basta", "Reducir volumen 7-10 días mínimo"],
      ],
    },
    conclusion: "El sobreentrenamiento no se resuelve entrenando más duro ni se evita solo con \"fuerza de voluntad\": es una señal de que el volumen ha superado, durante un tiempo sostenido, la capacidad real de recuperación. La solución con más evidencia sigue siendo la más aburrida: dormir más, no entrenar en déficit calórico agresivo, y programar semanas de descarga antes de que el cuerpo las imponga por la fuerza. El apoyo nutricional (magnesio, omega 3, proteína y BCAA suficientes) acelera la recuperación, pero no sustituye a corregir la causa de fondo. Detectarlo dos semanas antes es la diferencia entre perder un microciclo o perder un mes entero de progreso.",
    conclusionHeading: "Cómo salir del sobreentrenamiento",
    faqsHeading: "Preguntas sobre el sobreentrenamiento",
    sources: [
      { label: "European College of Sport Science / American College of Sports Medicine — Consenso conjunto sobre prevención, diagnóstico y tratamiento del síndrome de sobreentrenamiento", url: "https://onlinelibrary.wiley.com/doi/10.1080/17461391.2012.730061" },
    ],
    faqs: [
      { q: "¿Cuánto tiempo se tarda en recuperarse de un sobreentrenamiento?", a: "Depende de la gravedad y del tiempo que se haya prolongado antes de actuar. Un caso detectado pronto y tratado con reducción de volumen suele resolverse en 1-2 semanas. Un caso ignorado durante meses puede requerir 4-6 semanas de recuperación activa antes de volver al nivel previo. Cuanto antes se actúa sobre las señales, más corta es la recuperación." },
      { q: "¿Se puede tener sobreentrenamiento entrenando solo 3 veces por semana?", a: "Sí. El volumen semanal de entrenamiento es solo una variable entre varias: dormir mal, comer en déficit agresivo o acumular estrés laboral pueden provocar sobreentrenamiento incluso con una frecuencia moderada, porque lo que cuenta es el balance entre estrés total (físico y no físico) y recuperación, no solo las horas de gimnasio." },
      { q: "¿La frecuencia cardíaca en reposo elevada es un indicador fiable?", a: "Es uno de los indicadores objetivos más citados en la literatura deportiva, junto con la variabilidad de la frecuencia cardíaca (HRV). Un aumento sostenido de 5-10 pulsaciones por encima de tu valor habitual durante varias mañanas seguidas, sin otra causa aparente (enfermedad, alcohol, mala noche puntual), es una señal temprana razonable de que el sistema nervioso no se está recuperando entre sesiones." },
      { q: "¿Los suplementos de recuperación curan el sobreentrenamiento por sí solos?", a: "No. El magnesio, el omega 3 o los BCAA apoyan procesos concretos (sueño, inflamación, síntesis proteica) pero no compensan un déficit de sueño sostenido ni un volumen de entrenamiento que sigue siendo excesivo. Son un complemento útil durante la fase de recuperación, nunca un sustituto de reducir el volumen y dormir más." },
    ],
  },
  "rodillo-espuma-foam-roller-como-usar": {
    intro: "El rodillo de espuma (foam roller) se ha convertido en uno de los accesorios de recuperación más populares para entrenar en casa, y también en uno de los más sobrevendidos. Se le atribuye de todo: eliminar toxinas, romper adherencias, deshacer nudos o prevenir lesiones. La investigación dibuja un cuadro más modesto pero útil: el rodillo mejora de forma temporal la movilidad y reduce la sensación de dolor muscular tras entrenar, con efectos pequeños sobre el rendimiento. Esta guía resume qué dicen los metaanálisis, cómo usarlo antes y después de entrenar, los errores más habituales y qué tipo de rodillo encaja con cada perfil.",
    sections: [
      {
        heading: "Qué hace realmente un rodillo de espuma (y qué no)",
        body: "El foam rolling es una forma de automasaje: apoyas una zona muscular sobre el cilindro y usas tu propio peso para aplicar presión mientras rueda. El mecanismo exacto sigue en estudio y la explicación más citada hoy es neurofisiológica: la presión modifica temporalmente la tolerancia al estiramiento y la percepción del dolor, más que cambiar la estructura del tejido. Lo que no hace, según la evidencia disponible, es «romper» la fascia, eliminar ácido láctico ni desintoxicar el músculo. Tampoco sustituye al entrenamiento de fuerza ni al sueño como pilares de la recuperación. Entendido así, el rodillo es una herramienta de apoyo barata y segura para moverte mejor y sentirte menos cargado, no un tratamiento.",
      },
      {
        heading: "Qué dice la evidencia: efectos pequeños pero reales",
        body: "El metaanálisis de Wiewelhove y colaboradores (Frontiers in Physiology, 2019) reunió los estudios que medían el rodillo antes y después del ejercicio. Usado como calentamiento, mejoró de media la flexibilidad un 4,0 % y el sprint un 0,7 %, con efecto despreciable sobre salto y fuerza. Usado tras el entrenamiento, redujo la percepción de dolor muscular un 6,0 % y atenuó ligeramente la caída de rendimiento en sprint (3,1 %) y fuerza (3,9 %) en los días siguientes. Los autores concluyen que los efectos son en general menores, aunque relevantes en casos concretos. Otro metaanálisis (Wilke y colaboradores, Sports Medicine, 2020) confirmó que una sola sesión aumenta el rango de movimiento a corto plazo, con una magnitud similar a la del estiramiento estático o dinámico.",
        productSlug: "triggerpoint-grid-rodillo-espuma-33cm",
      },
      {
        heading: "Cómo usarlo antes de entrenar: movilidad sin perder fuerza",
        body: "Antes de una sesión, el objetivo es ganar rango de movimiento sin «apagar» el músculo. Una pauta práctica es dedicar entre 30 y 60 segundos por zona a las que vas a trabajar ese día (cuádriceps y glúteos antes de sentadillas, dorsal alto antes de dominadas), con pasadas lentas y presión moderada. A diferencia de los estiramientos estáticos largos, el metaanálisis de 2019 no encontró pérdidas de fuerza o salto tras el rodillo, por lo que encaja bien al inicio del calentamiento. Después, completa con movilidad dinámica y series de aproximación: el rodillo prepara, pero no sustituye al calentamiento específico del ejercicio.",
      },
      {
        heading: "Cómo usarlo después de entrenar: menos agujetas percibidas",
        body: "Tras el entrenamiento, o el día siguiente a una sesión dura, el rodillo sirve sobre todo para reducir la sensación de dolor muscular de aparición tardía (agujetas). Aquí puedes alargar algo más: entre 60 y 90 segundos por grupo muscular, rodando despacio y deteniéndote unos segundos en los puntos más sensibles sin llegar a un dolor agudo. La presión debe ser tolerable, en torno a un 6-7 sobre 10 de incomodidad; más presión no equivale a más efecto. Combinarlo con un paseo suave o bicicleta a baja intensidad es una forma sencilla de recuperación activa en casa.",
        productSlug: "bodymate-rodillo-miofascial-45cm-dureza-media",
      },
      {
        heading: "Errores frecuentes y zonas que conviene evitar",
        body: "El error más común es rodar demasiado rápido: las pasadas veloces apenas generan estímulo. El segundo es buscar el dolor, apretando hasta tensar todo el cuerpo, lo que contradice el objetivo de relajación. Conviene evitar rodar directamente sobre la zona lumbar (sin estructura ósea que reparta la presión, mejor trabajar glúteos y dorsal), sobre articulaciones, prominencias óseas o la cara lateral de la rodilla. Tampoco se debe usar sobre una lesión reciente, hematomas, varices o zonas inflamadas. Si una molestia persiste varios días o aparece dolor punzante, el rodillo no es la respuesta: consulta con un fisioterapeuta o médico.",
      },
      {
        heading: "Qué rodillo elegir: densidad, textura y tamaño",
        body: "La variable que más importa es la dureza. Un rodillo liso de dureza media es la mejor elección para empezar y para piernas grandes, porque reparte la presión y permite dosificarla. Los rodillos texturizados y más firmes, con núcleo rígido, concentran la presión y suelen preferirlos quienes ya están habituados. El tamaño cuenta: un rodillo largo (unos 45 cm) es más estable para la espalda alta y permite trabajar ambas piernas, mientras que uno corto (unos 30-33 cm) es más fácil de guardar y transportar. Para zonas pequeñas o de difícil acceso, como la planta del pie, el glúteo medio o la zona entre omóplatos, una pelota de masaje llega donde el cilindro no alcanza.",
        productSlug: "acupoint-pelotas-masaje-miofascial-set-2",
      },
      {
        heading: "Un rodillo blando para empezar",
        body: "Si nunca has usado un rodillo, empieza por uno blando: molesta menos y te deja aprender la técnica. El foam roller blando de Decathlon mide 38 × 12 cm, pesa 510 g y es de espuma de poliuretano, un tamaño que sirve para muslos, gemelos, glúteos y espalda y que cabe en la bolsa del gimnasio. Datos de decathlon.es, comprobados el 26/10/2026.",
        productSlug: "decathlon-foam-roller-rodillo-masaje-blando",
      },
    ],
    comparisonHeading: "Rodillo liso, texturizado o pelota: cuál elegir",
    comparison: {
      headers: ["Tipo", "Presión", "Mejor para", "Perfil"],
      rows: [
        ["Rodillo liso dureza media (unos 45 cm)", "Moderada y repartida", "Piernas, espalda alta, uso diario", "Principiantes"],
        ["Rodillo texturizado firme (unos 33 cm)", "Más intensa y localizada", "Cuádriceps, gemelos, glúteos", "Usuarios habituales"],
        ["Pelota de masaje", "Muy localizada", "Planta del pie, glúteo medio, entre omóplatos", "Complemento para zonas pequeñas"],
      ],
    },
    conclusion: "El rodillo de espuma no hace milagros, pero cumple bien un papel concreto: mejorar la movilidad de forma temporal antes de entrenar y reducir la sensación de agujetas después, sin coste en fuerza y con un precio de entrada bajo. Nuestra valoración: para la mayoría, un rodillo liso de dureza media es la compra más sensata; el texturizado firme tiene sentido cuando ya lo usas a diario y el liso se queda corto, y la pelota de masaje es el complemento ideal para pies y zonas pequeñas. Úsalo 5-10 minutos, con pasadas lentas y presión tolerable, y recuerda que dormir bien y dosificar el volumen de entrenamiento siguen siendo lo que más acelera la recuperación.",
    conclusionHeading: "Nuestra valoración sobre el rodillo de espuma",
    faqsHeading: "Preguntas sobre el rodillo de espuma",
    sources: [
      { label: "Wiewelhove T. et al. (2019). A Meta-Analysis of the Effects of Foam Rolling on Performance and Recovery. Frontiers in Physiology, 10:376", url: "https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2019.00376/full" },
      { label: "Wilke J. et al. (2020). Acute Effects of Foam Rolling on Range of Motion in Healthy Adults: A Systematic Review with Multilevel Meta-analysis. Sports Medicine, 50:387-402", url: "https://link.springer.com/article/10.1007/s40279-019-01205-7" },
    ],
    faqs: [
      { q: "¿Cuánto tiempo hay que usar el rodillo de espuma por músculo?", a: "No hay una dosis única validada: los estudios usan protocolos muy distintos. Una pauta práctica es 30-60 segundos por zona antes de entrenar y 60-90 segundos después. Una sesión completa de 5 a 10 minutos es suficiente para la mayoría de personas que entrenan en casa." },
      { q: "¿Es mejor el rodillo de espuma o estirar?", a: "Para ganar rango de movimiento a corto plazo, el metaanálisis de Wilke y colaboradores (2020) encontró efectos de magnitud similar entre rodillo y estiramiento. La ventaja del rodillo antes de entrenar es que no se ha asociado a pérdidas de fuerza, algo que sí ocurre con estiramientos estáticos largos. Pueden combinarse sin problema." },
      { q: "¿Se puede usar el rodillo en la zona lumbar?", a: "Es preferible no rodar directamente sobre la zona lumbar, porque no hay costillas ni estructura ósea que reparta la presión. Para aliviar la carga en la parte baja de la espalda suele funcionar mejor trabajar glúteos, isquiotibiales y la zona dorsal. Si tienes dolor lumbar persistente, consulta con un profesional sanitario." },
      { q: "¿El rodillo de espuma previene lesiones?", a: "No hay evidencia sólida de que el rodillo por sí solo reduzca el riesgo de lesión. Sus efectos demostrados son mejorar la movilidad de forma temporal y reducir la percepción de dolor muscular. La prevención de lesiones depende sobre todo de una progresión adecuada de la carga, fuerza y descanso suficientes." },
    ],
  },
  "cuanta-proteina-al-dia-segun-objetivo": {
    intro: "«¿Cuánta proteína tengo que tomar?» es la duda nutricional más frecuente entre quienes entrenan en casa, y las respuestas que circulan van desde 0,8 g por kilo hasta 3 g o más. La evidencia es bastante más concreta de lo que parece: para ganar músculo, el beneficio de aumentar la proteína deja de crecer de forma apreciable a partir de aproximadamente 1,6 g por kilo de peso y día, y el consenso de la Sociedad Internacional de Nutrición Deportiva sitúa el rango práctico para personas que entrenan entre 1,4 y 2,0 g/kg. Esta guía te explica cómo calcular tu cifra según tu objetivo, cómo repartirla durante el día, cuánta proteína aportan los alimentos habituales y cuándo tiene sentido (o no) añadir un batido.",
    sections: [
      {
        heading: "La respuesta corta: cuánta proteína al día",
        body: "Para una persona sana que entrena fuerza con regularidad, la cifra de referencia es 1,6 g de proteína por kg de peso corporal y día, con un margen razonable de 1,4 a 2,0 g/kg. Ese número procede del metaanálisis de Morton y colaboradores (British Journal of Sports Medicine, 2018), que reunió 49 estudios con 1.863 participantes: la suplementación con proteína mejoró la ganancia de masa magra y de fuerza en entrenamiento de resistencia, y el beneficio se estabilizaba alrededor de 1,6 g/kg/día, con un límite superior del intervalo de confianza en 2,2 g/kg. Por debajo de esa cifra puedes progresar igualmente, pero más despacio; por encima, la evidencia no muestra ventajas medias claras. Como referencia de población general sedentaria, la Autoridad Europea de Seguridad Alimentaria fija la ingesta de referencia en 0,83 g/kg/día: es un mínimo para cubrir necesidades, no un objetivo para quien entrena.",
      },
      {
        heading: "Cómo calcular tu cifra según el objetivo",
        body: "La fórmula es sencilla: peso corporal en kilos multiplicado por los gramos por kilo de tu objetivo. Una persona de 70 kg que busca ganar músculo apuntaría a unos 112 g diarios (1,6 g/kg), con un rango cómodo de 98 a 140 g (1,4-2,0 g/kg). Si el objetivo es perder grasa conservando músculo, conviene situarse en la mitad alta del rango: la proteína sacia más y ayuda a mantener la masa magra durante el déficit calórico. Si entrenas poco y tu objetivo es simplemente mantenerte sano, 1,0-1,2 g/kg ya queda por encima del mínimo. En personas con mucho sobrepeso, usar el peso total puede sobreestimar la cifra; una referencia práctica es calcularla sobre un peso objetivo razonable.",
      },
      {
        heading: "Cómo repartirla: 3-4 tomas de 20-40 g",
        body: "La ingesta total del día es lo primero; el reparto es un ajuste fino. La postura oficial de la ISSN (Jäger y colaboradores, Journal of the International Society of Sports Nutrition, 2017) apunta a dosis de unos 0,25 g/kg por comida, o 20-40 g de proteína de calidad por toma, repetidas cada 3-4 horas. En la práctica, con 112 g diarios basta con 3 o 4 tomas de 25-35 g: desayuno, comida, merienda o post-entreno, y cena. No hace falta cronometrar una «ventana anabólica» de 30 minutos tras entrenar; lo que más importa es llegar a la cifra diaria con regularidad.",
        productSlug: "optimum-nutrition-gold-standard-whey-226kg",
      },
      {
        heading: "Cuánta proteína aportan los alimentos de siempre",
        body: "Antes de pensar en suplementos, conviene medir cuánta proteína aporta tu dieta. Como valores orientativos (varían según marca y cocinado): 100 g de pechuga de pollo cruda aportan unos 22 g, una lata de atún al natural (unos 80 g escurridos) cerca de 20 g, un huevo grande unos 7 g, 100 g de lentejas cocidas unos 8-9 g, y un yogur de 125 g entre 4 y 12 g (el «estilo griego» habitual se queda en la parte baja; el griego colado o tipo skyr, en la alta). Con tres comidas principales que incluyan una ración proteica de 100-150 g de carne, pescado o legumbres más lácteos y huevos, muchas personas se acercan a 90-110 g sin esfuerzo. Si tu cifra objetivo supera con claridad lo que consigues comiendo, ahí es donde entra el batido.",
      },
      {
        heading: "¿Necesito batido de proteínas? Cuándo sí y cuándo no",
        body: "El batido no es obligatorio: es un alimento más, cómodo y de digestión rápida, que sirve para completar lo que la dieta no cubre. Tiene sentido si tu cifra diaria queda lejos de lo que comes, si tienes poco apetito tras entrenar o si necesitas una opción rápida fuera de casa. Una medida de whey suele aportar entre 20 y 25 g de proteína. Si no tomas lácteos o sigues una dieta vegetal, la proteína de soja aislada es una alternativa con buen perfil de aminoácidos, y puede alcanzar los mismos objetivos si se ajusta la cantidad. Si ya llegas a tu cifra con comida real, añadir batido no aporta ventaja adicional demostrada.",
        productSlug: "hsn-proteina-soja-vegana-2kg",
      },
      {
        heading: "Seguridad: ¿demasiada proteína daña los riñones?",
        body: "En personas sanas, las ingestas de hasta 2 g/kg/día no se han asociado a daño renal en los estudios disponibles, y la ISSN lo recoge en su postura oficial. La precaución es distinta si tienes enfermedad renal diagnosticada, diabetes con afectación renal u otra condición que obligue a controlar la proteína: en ese caso, consulta con tu médico o un dietista-nutricionista antes de aumentar la ingesta. Tampoco conviene aumentar la proteína a costa de la fibra, la fruta y la verdura. Ten en cuenta también que estas cifras son orientativas y no sustituyen el consejo individualizado de un profesional sanitario.",
      },
    ],
    comparisonHeading: "Cuánta proteína al día según tu perfil (g por kg de peso)",
    comparison: {
      headers: ["Perfil", "Rango orientativo", "Ejemplo con 70 kg", "Base"],
      rows: [
        ["Adulto sedentario sano", "0,83 g/kg", "Unos 58 g", "Referencia EFSA (mínimo, no objetivo)"],
        ["Entrena de forma regular", "1,4-2,0 g/kg", "98-140 g", "Postura ISSN 2017"],
        ["Ganar músculo (fuerza)", "Alrededor de 1,6 g/kg", "Unos 112 g", "Morton et al. 2018 (hasta 2,2 g/kg en el límite superior)"],
        ["Perder grasa conservando músculo", "Mitad alta del rango (1,6-2,0 g/kg)", "112-140 g", "Recomendación práctica a partir de ISSN 2017"],
      ],
    },
    conclusion: "Para la mayoría de personas que entrenan en casa, la regla es clara: calcula 1,6 g de proteína por kilo de peso, muévete entre 1,4 y 2,0 g/kg según tu objetivo, reparte la ingesta en 3-4 tomas de 20-40 g y usa el batido solo para cubrir lo que la comida no alcanza. Nuestra valoración: lo más rentable no es subir la cifra por encima de 2 g/kg, sino ser constante cada día, entrenar con progresión y dormir bien. Si decides añadir batido, un whey de calidad contrastada o una proteína de soja aislada si evitas lácteos cubren perfectamente la necesidad, sin pagar de más por mezclas con ingredientes superfluos.",
    conclusionHeading: "Nuestra valoración: cuánta proteína tomar",
    faqsHeading: "Preguntas sobre cuánta proteína tomar al día",
    sources: [
      { label: "Morton R.W. et al. (2018). A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. British Journal of Sports Medicine, 52:376-384", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/" },
      { label: "Jäger R. et al. (2017). International Society of Sports Nutrition Position Stand: protein and exercise. Journal of the International Society of Sports Nutrition, 14:20", url: "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8" },
      { label: "EFSA Panel on Dietetic Products, Nutrition and Allergies (2012). Scientific Opinion on Dietary Reference Values for protein. EFSA Journal, 10(2):2557", url: "https://www.efsa.europa.eu/en/efsajournal/pub/2557" },
    ],
    faqs: [
      { q: "¿Cuánta proteína necesito para ganar músculo?", a: "La referencia es de unos 1,6 g por kg de peso y día, con un margen práctico de 1,4 a 2,0 g/kg. Para una persona de 70 kg son unos 112 g diarios, con un rango de 98 a 140 g. Más allá de 2,0-2,2 g/kg la evidencia no muestra ventajas medias claras." },
      { q: "¿Cuánta proteína puedo absorber en una sola comida?", a: "No existe un tope de absorción: el organismo digiere y absorbe prácticamente toda la proteína que ingieres. Lo que sí se ha observado es que dosis de unos 20-40 g por toma estimulan bien la síntesis muscular, por lo que repartir la ingesta en 3-4 tomas es una pauta práctica." },
      { q: "¿Se puede llegar a la cifra sin batido de proteínas?", a: "Sí. Con raciones de carne, pescado, huevos, lácteos y legumbres en las comidas principales, muchas personas alcanzan 90-110 g diarios. El batido es una comodidad para cubrir lo que falta, no una necesidad." },
      { q: "¿Necesito más proteína si quiero perder peso?", a: "Durante un déficit calórico conviene situarse en la mitad alta del rango (1,6-2,0 g/kg), porque la proteína sacia más y ayuda a conservar la masa magra. Es una pauta práctica basada en el consenso ISSN, no una cifra individualizada." },
      { q: "¿Es peligroso tomar mucha proteína?", a: "En personas sanas, ingestas de hasta unos 2 g/kg/día no se han asociado a daño renal en los estudios disponibles. Si tienes enfermedad renal u otra condición que requiera controlar la proteína, consulta con tu médico o un dietista-nutricionista antes de aumentarla." },
    ],
  },
  "pulsometro-banda-reloj-gps-pulsera-cual-elegir": {
      "intro": "Medir la frecuencia cardiaca deja de ser un lujo cuando el entrenamiento se vuelve regular: sirve para ajustar el ritmo en una sesión de cardio, comprobar que un rodaje suave lo es de verdad y ver cómo respondes semana a semana. El mercado ofrece tres formatos distintos, y cada uno resuelve un problema diferente: la banda de pecho, el reloj deportivo con GPS y la pulsera sin pantalla. Aquí los comparamos con los datos que publican las fichas de Amazon de cinco modelos, sin pruebas propias ni cifras inventadas.",
      "quickPicks": [
        {
          "productSlug": "garmin-hrm-200-banda-frecuencia-cardiaca",
          "text": "Banda de pecho con correa lavable, resistente al agua y hasta un año de batería."
        },
        {
          "productSlug": "polar-h9-sensor-frecuencia-cardiaca-pecho",
          "text": "Banda de pecho con Bluetooth y ANT+, compatible con relojes, máquinas de gimnasio y apps."
        },
        {
          "productSlug": "garmin-forerunner-55-reloj-gps-running",
          "text": "Reloj de running con GPS, planes de entrenamiento y pulsómetro de muñeca."
        },
        {
          "productSlug": "amazfit-active-max-reloj-gps-amoled",
          "text": "Reloj con pantalla AMOLED, mapas descargables y hasta 25 días de autonomía."
        },
        {
          "productSlug": "garmin-cirqa-banda-actividad-sin-pantalla",
          "text": "Pulsera sin pantalla ni suscripción, centrada en sueño, estrés y actividad diaria."
        }
      ],
      "sections": [
        {
          "heading": "Tres formatos, tres usos distintos",
          "body": "La diferencia de fondo es dónde se mide y qué más hace el dispositivo. La banda de pecho solo se ocupa de la frecuencia cardiaca y la envía a otro aparato: un reloj, un ciclocomputador, una máquina de gimnasio o una app en el móvil. El reloj deportivo mide en la muñeca y añade GPS, planes de entrenamiento y estadísticas. La pulsera sin pantalla registra actividad y bienestar las 24 horas, pero no te enseña datos en el momento. Antes de mirar modelos conviene decidir cuál de esos tres trabajos necesitas. Si todavía no entrenas con pulsaciones, el artículo sobre [cómo medir la intensidad sin pulsómetro](/blog/medir-intensidad-ejercicio-casa-sin-pulsometro) explica cómo empezar con la escala de esfuerzo percibido."
        },
        {
          "heading": "Banda de pecho: Garmin HRM-200 y Polar H9",
          "body": "Ambas se colocan en el pecho y transmiten los datos a otros dispositivos. Según su ficha de Amazon, la Garmin HRM-200 envía la frecuencia cardiaca y su variabilidad a smartwatches, ciclocomputadores y equipos de fitness compatibles de Garmin, tiene correa lavable a máquina, resistencia al agua de 3 ATM y una batería sustituible con hasta un año de autonomía; se vende en tallas XS-S (pecho de 60 a 85 cm) y M-XL (80 a 119 cm). La Polar H9, en talla M-XXL, cubre pechos de 75 a 115 cm, se conecta por Bluetooth y ANT+ y, según su ficha, funciona con relojes de Polar y Garmin, máquinas de gimnasio y apps como Polar Beat, Peloton o Nike Run Club. Comprueba siempre la talla de correa y que tu reloj o app admita el protocolo de la banda antes de comprar.",
          "productSlugs": [
            "garmin-hrm-200-banda-frecuencia-cardiaca",
            "polar-h9-sensor-frecuencia-cardiaca-pecho"
          ]
        },
        {
          "heading": "Reloj con GPS: Garmin Forerunner 55 y Amazfit Active Max",
          "body": "Si corres o sales en bici y quieres ritmo, distancia y ruta sin llevar el móvil, el reloj con GPS es el formato lógico. El Garmin Forerunner 55 usa GPS, GLONASS y Galileo, tiene perfiles para carrera, pista, natación, ciclismo, pilates y HIIT, planes Garmin Coach y pronóstico de tiempos para 5K, 10K, media maratón y maratón; su ficha da hasta 2 semanas de autonomía como reloj y 20 horas con GPS. El Amazfit Active Max, de 48 mm, apuesta por una pantalla AMOLED de 1,5 pulgadas, GPS de cinco sistemas, 4 GB para mapas descargables con navegación giro a giro, más de 170 modos deportivos y hasta 25 días de batería, además de llamadas Bluetooth y pago NFC. La primera opción es más sencilla y centrada en correr; la segunda reúne más funciones y mapas.",
          "productSlugs": [
            "garmin-forerunner-55-reloj-gps-running",
            "amazfit-active-max-reloj-gps-amoled"
          ]
        },
        {
          "heading": "Pulsera sin pantalla: Garmin CIRQA",
          "body": "La Garmin CIRQA es una banda sin pantalla y sin suscripción pensada para registrar el día completo. Según su ficha, ofrece hasta 10 días de autonomía y mide Body Battery, estrés, saturación de oxígeno en sangre, sueño con puntuación y fases, variabilidad de la frecuencia cardiaca y VO2 máx., con más de 80 actividades registradas. No sirve para mirar las pulsaciones en pleno esfuerzo, porque no hay pantalla, pero encaja con quien quiere controlar el descanso y la actividad diaria sin otra pantalla en la muñeca. Sus datos orientan sobre hábitos y no sustituyen la valoración de un profesional sanitario.",
          "productSlug": "garmin-cirqa-banda-actividad-sin-pantalla"
        },
        {
          "heading": "Cómo decidir en cuatro preguntas",
          "body": "Primera: ¿necesitas ver las pulsaciones durante el esfuerzo? Si la respuesta es sí, descarta la pulsera sin pantalla. Segunda: ¿entrenas con GPS en exterior? Entonces el reloj tiene sentido; si haces bici estática, elíptica o remo en casa, una banda de pecho conectada a la máquina o a una app puede bastar. Tercera: ¿qué dispositivos ya tienes? Una banda solo suma si tu reloj, tu máquina o tu app son compatibles. Cuarta: ¿cuánto te importa la batería? Las fichas van de unas horas de GPS a varias semanas como reloj, y esa diferencia cambia la rutina de carga. Si entrenas en casa con [bicicleta estática](/blog/mejor-bicicleta-estatica-casa-2025) o con [HIIT](/blog/hiit-en-casa-principiantes), la banda suele ser la opción más directa."
        }
      ],
      "comparisonHeading": "Comparativa rápida de los cinco modelos",
      "comparison": {
        "headers": [
          "Modelo",
          "Formato",
          "Dato destacado de la ficha",
          "Encaja si…"
        ],
        "rows": [
          [
            "Garmin HRM-200",
            "Banda de pecho",
            "Correa lavable, 3 ATM, hasta 1 año de batería",
            "Usas dispositivos Garmin o equipos compatibles"
          ],
          [
            "Polar H9",
            "Banda de pecho",
            "Bluetooth y ANT+, pechos de 75 a 115 cm",
            "Quieres conectarla a relojes, máquinas o apps variadas"
          ],
          [
            "Garmin Forerunner 55",
            "Reloj con GPS",
            "GPS, GLONASS y Galileo; planes Garmin Coach",
            "Corres y quieres un reloj sencillo y centrado en running"
          ],
          [
            "Amazfit Active Max",
            "Reloj con GPS",
            "AMOLED de 1,5\", mapas y hasta 25 días de batería",
            "Buscas más funciones, mapas y autonomía"
          ],
          [
            "Garmin CIRQA",
            "Pulsera sin pantalla",
            "Sin suscripción, hasta 10 días de autonomía",
            "Te interesa el descanso y la actividad diaria"
          ]
        ]
      },
      "conclusionHeading": "Conclusión",
      "conclusion": "No hay un formato mejor en abstracto: la banda de pecho resuelve la medición durante el entreno, el reloj con GPS cubre la salida al aire libre y la pulsera sin pantalla controla el día a día. Elige el que corresponda a cómo entrenas hoy, revisa la compatibilidad con lo que ya tienes y, si dudas entre dos, prioriza el que vayas a ponerte de verdad cada día.",
      "faqsHeading": "Preguntas frecuentes",
      "sources": [
        {
          "label": "Garmin España — fichas oficiales de producto",
          "url": "https://www.garmin.com/es-ES/"
        },
        {
          "label": "Polar España — fichas oficiales de producto",
          "url": "https://www.polar.com/es/"
        },
        {
          "label": "Amazfit España — fichas oficiales de producto",
          "url": "https://es.amazfit.com/"
        }
      ],
      "faqs": [
        {
          "q": "¿Necesito una banda de pecho si ya tengo un reloj con pulsómetro?",
          "a": "No es obligatorio. El reloj mide en la muñeca y basta para la mayoría de usos. La banda aporta otra forma de medir, con el sensor en el pecho, y sirve para conectar equipos que no tienen sensor propio, como algunas máquinas de gimnasio."
        },
        {
          "q": "¿Una banda de pecho funciona con cualquier reloj?",
          "a": "No siempre. Depende de que reloj, máquina o app admitan su protocolo de conexión, por ejemplo Bluetooth o ANT+. Revisa la ficha del fabricante antes de comprar."
        },
        {
          "q": "¿Qué tallas hay en las bandas de pecho?",
          "a": "Las correas dependen del contorno del pecho. En las fichas de Amazon, la Garmin HRM-200 se ofrece en XS-S (60 a 85 cm) y M-XL (80 a 119 cm) y la Polar H9 en M-XXL (75 a 115 cm)."
        },
        {
          "q": "¿Una pulsera sin pantalla sirve para entrenar?",
          "a": "Sirve para registrar la actividad y el descanso, pero no para ver las pulsaciones en directo durante el esfuerzo. Si quieres controlar el ritmo en la sesión, necesitas pantalla o una banda conectada a otro dispositivo."
        }
      ]
    },
  "domyos-500b-remo-plegable-autoalimentado-alternativas": {
      "intro": "La Domyos 500B es una de las máquinas de remo que más se buscan en Decathlon, y la pregunta habitual es si compensa frente a otras de la misma marca. Esta guía repasa sus datos de ficha, la compara con la Initial Rower 100 (la de acceso) y con la Woodrower (la de gama alta) y explica qué conviene medir en casa antes de decidir. Todas las cifras proceden de las fichas de Decathlon; no hemos probado las máquinas.",
      "quickPicks": [
        {
          "productSlug": "domyos-500b-maquina-remo-plegable-autoalimentada",
          "text": "Autoalimentada, volante de 6 kg, 15 niveles y plegado vertical de 80 × 60 × 145 cm."
        },
        {
          "productSlug": "domyos-initial-rower-100-maquina-remo",
          "text": "Modelo de iniciación con 10 niveles y guardado en vertical."
        },
        {
          "productSlug": "domyos-woodrower-maquina-remo-madera-autoalimentada",
          "text": "Gama alta de madera, volante de 9 kg y usuarios de hasta 130 kg."
        }
      ],
      "sections": [
        {
          "heading": "Qué ofrece la Domyos 500B según su ficha",
          "body": "Se alimenta con la propia remada, así que no necesita enchufe y puede ir en cualquier habitación o en la terraza. Tiene resistencia magnética con 15 niveles, un volante de inercia de 6 kg y una consola con 7 funciones y 9 programas. Se conecta con la app Kinomap y con cinturones de frecuencia cardiaca. En uso mide 198 × 67 × 90 cm; plegada, 80 × 60 × 145 cm. Pesa 37 kg y lleva ruedas. Decathlon la indica para un uso de hasta 5 horas semanales, un dato relevante si piensas entrenar a diario.",
          "productSlug": "domyos-500b-maquina-remo-plegable-autoalimentada"
        },
        {
          "heading": "Initial Rower 100: la opción de iniciación",
          "body": "Es más ligera de configuración: resistencia magnética de 10 niveles, consola LED con 6 indicadores y conexión FTMS con Kinomap. En uso mide 184 × 40 × 53 cm, se guarda en vertical, pesa 32 kg y admite hasta 110 kg. Decathlon la indica para un uso de hasta 3 horas por semana. Encaja con quien empieza, tiene poco presupuesto o quiere probar el remo antes de apostar por una máquina más completa.",
          "productSlug": "domyos-initial-rower-100-maquina-remo"
        },
        {
          "heading": "Woodrower: la de gama alta",
          "body": "Su estructura es de madera y también se alimenta con la remada. El volante es de 9 kg, con 15 niveles de resistencia, y la consola muestra 7 indicadores y se conecta con Kinomap, Zwift y EXR. Desplegada mide 210 × 48 × 62 cm y plegada, 106 × 48 × 48 cm. Pesa 61,5 kg, admite usuarios de 1,50 a 1,90 m y hasta 130 kg, y Decathlon la indica para hasta 10 horas semanales. Es la que más aguanta en uso intensivo, pero también la más cara y la más pesada de mover.",
          "productSlug": "domyos-woodrower-maquina-remo-madera-autoalimentada"
        },
        {
          "heading": "Qué medir en casa antes de comprar",
          "body": "El remo ocupa más de lo que parece: las tres máquinas necesitan entre 1,84 y 2,10 m de largo en uso. Mide el hueco, comprueba dónde la guardarás plegada y calcula si podrás moverla con su peso, que va de 32 a 61,5 kg. Piensa también en el uso: si vas a entrenar muchas horas por semana, las horas máximas indicadas por Decathlon importan más que la consola. Para ver otras opciones fuera de Decathlon, como un remo hidráulico compacto o el ergómetro de referencia de Concept2, la [guía general de máquinas de remo](/blog/maquina-de-remo-casa-como-elegir) explica los tipos de resistencia, y el artículo sobre [espacio y ruido en casa](/blog/rincon-entrenamiento-casa-poco-espacio-medidas-ruido) ayuda a planificar el hueco.",
          "productSlugs": [
            "cecotec-drumfit-rower-compactrow-remo-hidraulico",
            "concept2-remo-indoor-model-d-pm5"
          ]
        }
      ],
      "comparisonHeading": "Comparativa de las tres Domyos",
      "comparison": {
        "headers": [
          "Modelo",
          "Resistencia y volante",
          "Medidas en uso",
          "Peso y límite de usuario",
          "Uso semanal indicado"
        ],
        "rows": [
          [
            "Initial Rower 100",
            "Magnética, 10 niveles",
            "184 × 40 × 53 cm",
            "32 kg; hasta 110 kg",
            "Hasta 3 h"
          ],
          [
            "500B",
            "Magnética, 15 niveles, volante de 6 kg",
            "198 × 67 × 90 cm",
            "37 kg",
            "Hasta 5 h"
          ],
          [
            "Woodrower",
            "15 niveles, volante de 9 kg",
            "210 × 48 × 62 cm",
            "61,5 kg; hasta 130 kg",
            "Hasta 10 h"
          ]
        ]
      },
      "conclusionHeading": "Conclusión",
      "conclusion": "La Domyos 500B queda en el punto medio de la gama: más completa que la Initial Rower 100 y bastante menos exigente en espacio y peso que la Woodrower. Si vas a remar pocas horas a la semana y quieres empezar, la de iniciación puede bastar; si sabes que será un hábito de varias sesiones semanales, la 500B o la Woodrower dan más margen. En cualquier caso, mide el hueco antes de pedirla.",
      "faqsHeading": "Preguntas frecuentes",
      "sources": [
        {
          "label": "Decathlon España — fichas de producto de las máquinas de remo Domyos (consultadas el 26/10/2026)",
          "url": "https://www.decathlon.es/"
        }
      ],
      "faqs": [
        {
          "q": "¿La Domyos 500B necesita enchufe?",
          "a": "No. Según su ficha, se alimenta con la propia remada, por lo que puedes usarla en cualquier sitio de la casa."
        },
        {
          "q": "¿Cuánto mide la Domyos 500B plegada?",
          "a": "80 × 60 × 145 cm, según la ficha de Decathlon. En uso mide 198 × 67 × 90 cm."
        },
        {
          "q": "¿Qué diferencia hay entre la 500B y la Woodrower?",
          "a": "La Woodrower tiene estructura de madera, volante de 9 kg, admite hasta 130 kg y se indica para más horas semanales, pero pesa 61,5 kg frente a los 37 kg de la 500B."
        },
        {
          "q": "¿Se puede conectar a una app?",
          "a": "Sí. Según las fichas, la 500B se conecta con Kinomap y con cinturones de frecuencia cardiaca; la Woodrower, con Kinomap, Zwift y EXR."
        }
      ]
    },
  "cintas-de-correr-domyos-t520-run500-t900d-comparativa": {
      "intro": "Las cintas de correr Domyos, la marca propia de Decathlon, se mueven en tres escalones muy distintos de tamaño y capacidad. Aquí comparamos la T520, la Run500 y la T900D con los datos de sus fichas de Decathlon: velocidad máxima, superficie de carrera, plegado, peso y las horas semanales de uso que indica el fabricante. No las hemos probado; el objetivo es que sepas qué modelo encaja con tu espacio y tu forma de correr antes de comprar.",
      "quickPicks": [
        {
          "productSlug": "domyos-t520-cinta-correr-plegable",
          "text": "13 km/h, inclinación motorizada del 10 % y plegado vertical de 98 × 73 × 146 cm."
        },
        {
          "productSlug": "domyos-run500-cinta-correr-plegable-compacta",
          "text": "16 km/h, llega montada y plegada mide solo 27 cm de alto."
        },
        {
          "productSlug": "domyos-t900d-cinta-correr-plegable-18kmh",
          "text": "18 km/h y superficie de 50 × 143 cm, la más estable por su peso."
        }
      ],
      "sections": [
        {
          "heading": "Domyos T520: la de uso regular en poco espacio",
          "body": "Alcanza 13 km/h, tiene inclinación motorizada de hasta el 10 % y 10 programas (5 de salud y 5 de calorías), con conexión a Kinomap y Domyos E-Connected. La superficie de carrera mide 43 × 123 cm, admite hasta 130 kg y plegada se guarda en vertical en 98 × 73 × 146 cm. Pesa 62 kg y lleva ruedas. Decathlon la indica para hasta 5 horas semanales y recomienda montarla entre dos personas (unos 45 minutos). Con 43 cm de ancho, la superficie es justa si tu zancada es larga.",
          "productSlug": "domyos-t520-cinta-correr-plegable"
        },
        {
          "heading": "Domyos Run500: compacta y ya montada",
          "body": "Llega a 16 km/h, con inclinación motorizada del 10 % y una superficie de 45 × 130 cm. Se entrega montada, tiene consola táctil con 30 programas, Bluetooth, Kinomap y compatibilidad con pulsómetros ANT+. Plegada queda muy baja, 162 × 75 × 27 cm, y según Decathlon puede guardarse en vertical o debajo de la cama. Declara 62 dB a 16 km/h, hasta 130 kg de usuario y un uso de hasta 10 horas semanales, el doble que la T520. Pesa 58 kg y sigue ocupando 162 cm de largo plegada, un detalle que conviene medir.",
          "productSlug": "domyos-run500-cinta-correr-plegable-compacta"
        },
        {
          "heading": "Domyos T900D: la grande y estable",
          "body": "Es la más completa de las tres: 18 km/h, inclinación motorizada del 10 %, 32 programas y una superficie de 50 × 143 cm, la más cómoda para correr con zancada amplia. Tiene sensores de pulso en el manillar y es compatible con cinturón pulsómetro y Kinomap. Pesa 89 kg, lo que le da estabilidad, pero la hace difícil de mover entre plantas. En uso mide 185 × 88 × 147 cm y plegada, 133 × 88 × 150 cm. Decathlon recomienda montarla entre dos personas.",
          "productSlug": "domyos-t900d-cinta-correr-plegable-18kmh"
        },
        {
          "heading": "Cómo elegir entre las tres",
          "body": "Tres datos de ficha deciden más que la consola. El ancho de la superficie: 43, 45 o 50 cm. El peso: de 58 a 89 kg, que marca si podrás moverla tú solo. Y el uso semanal indicado: 5 horas para la T520 y 10 para la Run500. Si el objetivo es correr varias veces por semana, [planifica un plan de 10 km](/blog/primera-10k-san-silvestre-plan-7-semanas) y comprueba que la velocidad máxima te deje margen. Si vives en un piso, la [guía de cintas plegables para pisos pequeños](/blog/cinta-correr-plegable-piso-pequeno) detalla cómo medir el hueco y el ruido."
        }
      ],
      "comparisonHeading": "Comparativa de las tres cintas",
      "comparison": {
        "headers": [
          "Modelo",
          "Velocidad máx.",
          "Superficie",
          "Peso",
          "Uso semanal indicado"
        ],
        "rows": [
          [
            "T520",
            "13 km/h",
            "43 × 123 cm",
            "62 kg",
            "Hasta 5 h"
          ],
          [
            "Run500",
            "16 km/h",
            "45 × 130 cm",
            "58 kg",
            "Hasta 10 h"
          ],
          [
            "T900D",
            "18 km/h",
            "50 × 143 cm",
            "89 kg",
            "Sin dato en la ficha"
          ]
        ]
      },
      "conclusionHeading": "Conclusión",
      "conclusion": "La T520 encaja con quien corre de forma regular y tiene poco sitio, la Run500 con quien busca más velocidad y horas de uso sin montaje, y la T900D con quien prioriza la superficie amplia y la estabilidad y puede asumir su peso y su espacio. Mide el hueco, comprueba cómo la subirás a casa y elige según las horas que de verdad vas a correr.",
      "faqsHeading": "Preguntas frecuentes",
      "sources": [
        {
          "label": "Decathlon España — fichas de producto de las cintas Domyos (consultadas el 26/10/2026)",
          "url": "https://www.decathlon.es/"
        }
      ],
      "faqs": [
        {
          "q": "¿Qué cinta Domyos llega ya montada?",
          "a": "La Run500 se entrega montada, según su ficha. La T520 y la T900D requieren montaje, que Decathlon recomienda hacer entre dos personas."
        },
        {
          "q": "¿Cuál es la más rápida?",
          "a": "La T900D, con 18 km/h. La Run500 llega a 16 km/h y la T520, a 13 km/h."
        },
        {
          "q": "¿Cuánto ocupan plegadas?",
          "a": "La T520, 98 × 73 × 146 cm; la Run500, 162 × 75 × 27 cm; y la T900D, 133 × 88 × 150 cm, según las fichas."
        },
        {
          "q": "¿Admiten usuarios pesados?",
          "a": "Las tres admiten hasta 130 kg de peso de usuario, según sus fichas."
        }
      ]
    },
  "bicicletas-estaticas-domyos-cual-elegir-essential-bike-120-eb520": {
      "intro": "Decathlon vende bajo la marca Domyos desde una bicicleta estática básica hasta una de ciclo indoor con rueda de 18 kg. Las diferencias importantes no están en la consola sino en la rueda de inercia, el tipo de resistencia, si se pliega y cuántas horas semanales recomienda el fabricante. Aquí ordenamos cinco modelos con los datos de sus fichas; no los hemos probado.",
      "quickPicks": [
        {
          "productSlug": "domyos-essential-bicicleta-estatica",
          "text": "La más sencilla: inercia de 3 kg, 8 niveles manuales y 20 kg de peso."
        },
        {
          "productSlug": "domyos-bike-120-bicicleta-estatica",
          "text": "Un paso por encima: inercia de 4 kg, sensores de pulso y ruedas de transporte."
        },
        {
          "productSlug": "domyos-x-bike-100-v2-bicicleta-plegable",
          "text": "Plegable, de resistencia magnética y con Bluetooth para Kinomap."
        },
        {
          "productSlug": "domyos-eb520-bicicleta-estatica-autoalimentada",
          "text": "Sin enchufe, con resistencia motorizada de 15 niveles y 12 programas."
        },
        {
          "productSlug": "domyos-biking-500-bicicleta-ciclo-indoor",
          "text": "Ciclo indoor con rueda de 18 kg y transmisión por correa."
        }
      ],
      "sections": [
        {
          "heading": "Las dos de iniciación: Essential y Bike 120",
          "body": "La Essential tiene una rueda de inercia de 3 kg, resistencia manual con 8 niveles y una consola a pilas con calorías, distancia, tiempo y velocidad. Admite hasta 100 kg, pesa 20 kg y no se pliega; Decathlon calcula unos 30 minutos de montaje. La Bike 120 sube a 4 kg de inercia, añade sensores de pulso en el manillar y ruedas para moverla, admite hasta 110 kg y pesa 25 kg. Ninguna tiene programas ni conexión con apps, y Decathlon indica hasta 3 horas semanales para la Bike 120. Son opciones para empezar o para un uso ocasional.",
          "productSlugs": [
            "domyos-essential-bicicleta-estatica",
            "domyos-bike-120-bicicleta-estatica"
          ]
        },
        {
          "heading": "X-Bike 100 V2: para guardarla en un armario",
          "body": "Es una bicicleta tipo X-Bike que se pliega hasta 57 cm de largo. Tiene 10 niveles de resistencia magnética, transmisión por correa doble silenciosa, sensores de pulso en el manillar, consola LED con 5 funciones y Bluetooth (FTMS) con Kinomap, además de soporte para tableta. Decathlon la indica para personas de 1,45 a 1,78 m, hasta 110 kg y un uso de hasta 3 horas semanales. Para más criterios sobre este formato, consulta la [guía de bicicletas estáticas plegables](/blog/bicicleta-estatica-plegable-como-elegir).",
          "productSlug": "domyos-x-bike-100-v2-bicicleta-plegable"
        },
        {
          "heading": "EB520: autoalimentada y con más programas",
          "body": "Genera su propia electricidad al pedalear, así que no necesita enchufe. La resistencia es motorizada con 15 niveles, la rueda de inercia es de 6 kg, la consola tiene 12 programas y sensores de pulso en los puños, y se conecta con Kinomap, relojes y cinturones de frecuencia cardiaca. Admite hasta 130 kg y pesa 40 kg. Mide 98 × 63 × 164 cm y no se pliega. Decathlon la recomienda para hasta 5 horas semanales.",
          "productSlug": "domyos-eb520-bicicleta-estatica-autoalimentada"
        },
        {
          "heading": "Biking 500: ciclo indoor",
          "body": "Es una bicicleta de spinning con rueda de inercia de 18 kg, transmisión por correa y resistencia por zapata de cuero con ajuste progresivo. Sillín y manillar se regulan en altura y profundidad para personas de 1,55 a 1,90 m, la consola muestra tiempo, distancia, velocidad y cadencia y lleva soporte para tableta o móvil. Pesa 48 kg y Decathlon la indica para hasta 7 horas semanales. La zapata se desgasta con el uso y no tiene programas ni conexión propia, por lo que depende de las clases que sigas en tu tableta.",
          "productSlug": "domyos-biking-500-bicicleta-ciclo-indoor"
        },
        {
          "heading": "Cómo elegir",
          "body": "Si el espacio es el límite, la X-Bike 100 V2 es la única plegable de las cinco. Si quieres entrenar varias veces por semana, fíjate en las horas indicadas por Decathlon y en la inercia: más kilos de rueda suelen dar un pedaleo más fluido. Si prefieres seguir programas y rutas, la EB520 es la que más conectividad ofrece. Y si ya vas a clases de ciclo indoor y buscas la postura de spinning, la Biking 500 es la más cercana. Para comparar con otros formatos de cardio, el artículo [bicicleta estática o elíptica](/blog/bicicleta-estatica-o-eliptica) ayuda a decidir."
        }
      ],
      "comparisonHeading": "Comparativa de las cinco bicicletas",
      "comparison": {
        "headers": [
          "Modelo",
          "Inercia",
          "Resistencia",
          "Plegable",
          "Uso semanal indicado"
        ],
        "rows": [
          [
            "Essential",
            "3 kg",
            "Manual, 8 niveles",
            "No",
            "Sin dato en la ficha"
          ],
          [
            "Bike 120",
            "4 kg",
            "Manual",
            "No",
            "Hasta 3 h"
          ],
          [
            "X-Bike 100 V2",
            "Sin dato en la ficha",
            "Magnética, 10 niveles",
            "Sí",
            "Hasta 3 h"
          ],
          [
            "EB520",
            "6 kg",
            "Motorizada, 15 niveles",
            "No",
            "Hasta 5 h"
          ],
          [
            "Biking 500",
            "18 kg",
            "Zapata de cuero",
            "No",
            "Hasta 7 h"
          ]
        ]
      },
      "conclusionHeading": "Conclusión",
      "conclusion": "Para empezar con poco espacio y poco gasto, la Essential, la Bike 120 o la X-Bike 100 V2 son las opciones de entrada; para entrenar con más frecuencia y programas, la EB520; y para quien busca postura de spinning, la Biking 500. Mide el hueco, comprueba tu estatura y tu peso frente a los límites de cada ficha, y elige por las horas semanales que de verdad vas a pedalear.",
      "faqsHeading": "Preguntas frecuentes",
      "sources": [
        {
          "label": "Decathlon España — fichas de producto de las bicicletas Domyos (consultadas el 26/10/2026)",
          "url": "https://www.decathlon.es/"
        }
      ],
      "faqs": [
        {
          "q": "¿Cuál de estas bicicletas se pliega?",
          "a": "La X-Bike 100 V2, que plegada mide 57 cm de largo. Las otras cuatro no se pliegan, según sus fichas."
        },
        {
          "q": "¿Cuál no necesita enchufe?",
          "a": "La EB520, que genera su propia electricidad al pedalear. La Essential y la Bike 120 funcionan con pilas en la consola."
        },
        {
          "q": "¿Qué peso de usuario admiten?",
          "a": "La Essential, hasta 100 kg; la Bike 120 y la X-Bike 100 V2, hasta 110 kg; y la EB520, hasta 130 kg. La ficha de la Biking 500 recoge la estatura recomendada, de 1,55 a 1,90 m."
        },
        {
          "q": "¿Cuál es la más parecida a una bici de spinning?",
          "a": "La Biking 500, con rueda de inercia de 18 kg, transmisión por correa y resistencia por zapata."
        }
      ]
    },
  "tendencias-fitness-2027-acsm-que-material-para-casa": {
      "intro": "Cada año el Colegio Americano de Medicina del Deporte (ACSM) pregunta a profesionales del ejercicio de todo el mundo qué tendencias van a pesar más en el sector. El informe de 2027, publicado en octubre de 2026 en ACSM's Health & Fitness Journal, mantiene arriba la tecnología personal y la fuerza, y sitúa también el equilibrio y los programas para mayores. Este artículo resume lo que dice, sin añadir cifras propias, y lo traduce a material concreto para entrenar en casa.",
      "sections": [
        {
          "heading": "Qué dice el informe de 2027",
          "body": "Según el ACSM, la tecnología vestible ocupa el primer puesto por décima vez desde que entró en la encuesta en 2016, y es la única tendencia que aparece entre las tres primeras en todos los roles profesionales, entornos de trabajo y niveles de experiencia analizados. Las aplicaciones móviles de ejercicio suben al segundo puesto, que ya habían ocupado en 2025. Los programas de fitness para personas mayores llevan cinco años seguidos entre las cinco primeras, y el ejercicio para la salud mental y los programas liderados por influencers cierran el top 10, en los puestos 9 y 10. Es una encuesta de opinión de profesionales, no una medición de resultados en salud."
        },
        {
          "heading": "Tendencia 1: tecnología vestible",
          "body": "Relojes, bandas de pecho y pulseras son el formato más claro de esta tendencia. Para elegir entre ellos, la guía de [pulsómetro, reloj GPS o pulsera](/blog/pulsometro-banda-reloj-gps-pulsera-cual-elegir) compara cinco modelos con los datos de sus fichas. Si solo quieres un reloj de carrera sencillo, el Garmin Forerunner 55 es uno de ellos, y si prefieres medir con el sensor en el pecho, la Garmin HRM-200 transmite la frecuencia cardiaca a dispositivos compatibles.",
          "productSlugs": [
            "garmin-forerunner-55-reloj-gps-running",
            "garmin-hrm-200-banda-frecuencia-cardiaca"
          ]
        },
        {
          "heading": "Tendencia 3: equilibrio, flujo y core",
          "body": "El ACSM recoge el trabajo de equilibrio y de zona media entre sus diez primeras tendencias. En casa se resuelve con poco material: una tabla de equilibrio y un aro de pilates dan variedad a ejercicios como la plancha o las posturas a una pierna. El tablero de equilibrio de madera de Amazon Basics indica en su ficha una parte superior de madera maciza que soporta hasta 120 kg y unas medidas de 40 × 40 × 8 cm; la tabla de Schildkröt, de contrachapado, tiene superficie antideslizante. El aro de Sveltus mide unos 38 cm de diámetro. Si empiezas, el artículo de [pilates en casa para principiantes](/blog/pilates-casa-principiantes-guia) ordena los primeros ejercicios.",
          "productSlugs": [
            "amazon-basics-tablero-de-equilibrio-de-madera-oscilante-negro",
            "schildkrot-tabla-de-equilibrio-de-madera-autentica",
            "sveltus-anillo-de-pilates-para-adulto-unisex-negro-y-gris-diametro-apr"
          ]
        },
        {
          "heading": "Tendencia 5: entrenamiento de fuerza tradicional",
          "body": "El trabajo con barras, mancuernas y kettlebells sigue entre las prioridades del sector. Una pesa rusa es de las formas más compactas de empezar: la de Amazon Basics de 16 kg es de hierro fundido, con asa amplia, y mide unos 21,7 × 13,6 × 24,3 cm según su ficha; la de Yaheetech de PVC blando de 8 kg está pensada, según su ficha, para reducir ruido y proteger el suelo. Para elegir peso y planificar, consulta la guía de [kettlebell para empezar](/blog/kettlebell-para-empezar-peso) y la de [equipamiento mínimo de fuerza en casa](/blog/entrenamiento-fuerza-casa-equipamiento-minimo).",
          "productSlugs": [
            "amazon-basics-kettlebell-hierro-fundido-16kg",
            "yaheetech-pesa-rusa-suave-8kg-azul-kettlebell-pvc-relleno-arena-acero"
          ]
        },
        {
          "heading": "Mayores: la tendencia que más se mantiene",
          "body": "Que los programas para personas mayores lleven cinco años en el top cinco encaja con las recomendaciones de la OMS, que combinan actividad aeróbica, fuerza y equilibrio. Si es tu caso o el de un familiar, el artículo sobre [ejercicio en casa para mayores de 65 años](/blog/ejercicio-en-casa-mayores-65-recomendaciones-oms) explica qué recomienda la OMS y cómo organizarlo. Ante cualquier condición de salud, conviene consultarlo antes con un profesional sanitario."
        }
      ],
      "conclusionHeading": "Conclusión",
      "conclusion": "Las tendencias del ACSM son una brújula del sector, no una receta personal. Para casa, lo útil es quedarse con tres ideas: medir lo que entrenas si eso te motiva, mantener la fuerza como base y dedicar algo de tiempo al equilibrio y al core. Elige el material por el espacio que tienes y la regularidad con la que lo vas a usar.",
      "faqsHeading": "Preguntas frecuentes",
      "sources": [
        {
          "label": "ACSM — Wearables Hold Top Spot in ACSM's 2027 Fitness Trends (octubre de 2026)",
          "url": "https://www.acsm.org/2027-fitness-trends/"
        },
        {
          "label": "ACSM — Fitness Trends",
          "url": "https://acsm.org/education-resources/trending-topics-resources/acsm-fitness-trends/"
        },
        {
          "label": "OMS — Directrices sobre actividad física y hábitos sedentarios (2020)",
          "url": "https://www.who.int/publications/i/item/9789240015128"
        }
      ],
      "faqs": [
        {
          "q": "¿Qué es el informe de tendencias del ACSM?",
          "a": "Es una encuesta anual a profesionales del ejercicio de todo el mundo que identifica las tendencias que esperan que influyan más en el sector al año siguiente. La edición de 2027 se publicó en ACSM's Health & Fitness Journal en octubre de 2026."
        },
        {
          "q": "¿Cuál es la tendencia número uno para 2027?",
          "a": "La tecnología vestible, que encabeza el ranking por décima vez desde 2016, según el ACSM."
        },
        {
          "q": "¿Hace falta un reloj inteligente para entrenar bien?",
          "a": "No. Es una herramienta opcional para medir y seguir el entrenamiento. Se puede progresar con una buena planificación y sensaciones de esfuerzo."
        },
        {
          "q": "¿Qué material mínimo conviene para casa?",
          "a": "Depende de tus objetivos y espacio. Una pesa rusa o mancuernas para fuerza, una esterilla y una tabla de equilibrio cubren buena parte de lo anterior."
        }
      ]
    },
  "pistola-de-masaje-muscular-como-elegir-cabezales-ruido-bateria": {
      "intro": "Las pistolas de masaje se han convertido en el accesorio de recuperación más buscado, pero se compran muchas veces por el número de velocidades y no por lo que se va a usar de verdad. Esta guía va de lo contrario: qué características cambian la experiencia de uso (cabezales, ruido, batería, peso) y en qué casos un rodillo de espuma, más barato y sin batería, hace el mismo trabajo. Es material de confort para después de entrenar: no trata lesiones ni sustituye a un fisioterapeuta.",
      "quickPicks": [
        {
          "productSlug": "jupplies-pistola-de-masaje-muscular-con-30-velocidades-6-cabezales-sil",
          "text": "6 cabezales, menos de 55 dB, batería de 2600 mAh con USB-C, 0,63 kg y estuche, según la ficha."
        },
        {
          "productSlug": "aqxong-mini-pistola-de-masaje-muscular-99-velocidades-pistola-de-masaj",
          "text": "Formato mini de 480 g, motor sin escobillas de 24 W y pantalla LCD, según la ficha."
        },
        {
          "productSlug": "ovianor-set-de-foam-roller-4-en-1-on-bolsa-de-almacenamiento",
          "text": "Set de rodillos de espuma EPP con bolsa: la alternativa sin batería."
        }
      ],
      "sections": [
        {
          "heading": "Qué es y qué no es una pistola de masaje",
          "body": "Es un aparato de percusión que se pasa por el músculo para aliviar la sensación de tensión después de entrenar. Los fabricantes la presentan como ayuda de recuperación y confort; no es un tratamiento médico. Si tienes dolor persistente, una lesión reciente, varices, problemas de circulación o tomas anticoagulantes, consulta antes con un médico o fisioterapeuta, y no la apliques sobre articulaciones, huesos ni zonas inflamadas."
        },
        {
          "heading": "Cabezales: cuántos hacen falta",
          "body": "Más cabezales no significa mejor masaje. La ficha de la JUPPLIES describe seis intercambiables (esférico, de horquilla, plano, bala, pala y media luna). El esférico y el plano cubren casi todo el cuerpo; la horquilla sirve para flanquear la columna sin pasar por encima y la bala para puntos concretos. Con dos o tres que uses de verdad es suficiente.",
          "productSlug": "jupplies-pistola-de-masaje-muscular-con-30-velocidades-6-cabezales-sil"
        },
        {
          "heading": "Ruido, batería y peso: lo que se nota en casa",
          "body": "La ficha de la JUPPLIES indica menos de 55 dB, una batería de 2600 mAh con hasta 5 horas de uso continuo según el fabricante, carga por USB-C y 0,63 kg con estuche de transporte. La AQXONG mini apuesta por el tamaño: 480 g, que se sujetan con una mano, y un motor sin escobillas de 24 W. Son datos del vendedor, que no hemos medido nosotros: el ruido real y la autonomía dependen de la presión que apliques y de la velocidad elegida.",
          "productSlug": "aqxong-mini-pistola-de-masaje-muscular-99-velocidades-pistola-de-masaj"
        },
        {
          "heading": "Velocidades: 30, 99… ¿importa?",
          "body": "Las cifras de velocidades (30 en un modelo, 99 en otro) son sobre todo marketing. En la práctica se usan dos o tres niveles: uno bajo para empezar y calentar la zona, uno medio para el trabajo principal. Lo relevante es que el ajuste sea cómodo de manejar y que la velocidad más baja no resulte brusca."
        },
        {
          "heading": "Cuándo basta un rodillo de espuma",
          "body": "Si lo que buscas es soltar piernas y espalda tras entrenar, un rodillo de espuma hace un trabajo parecido sin batería ni ruido, con la ventaja de que usas tu propio peso para regular la presión. El set de OVIANOR de la tienda lleva espuma EPP de alta densidad, antideslizante y sin olor según la ficha, y viene con bolsa de almacenamiento. La pistola gana en comodidad para zonas difíciles de alcanzar con el rodillo y en portabilidad; el rodillo gana en precio y simplicidad. Para aprender a usarlo, tienes la guía del [rodillo de espuma](/blog/rodillo-espuma-foam-roller-como-usar).",
          "productSlug": "ovianor-set-de-foam-roller-4-en-1-on-bolsa-de-almacenamiento"
        },
        {
          "heading": "Cómo usarla con criterio",
          "body": "Pásala despacio sobre el vientre muscular, sin presionar de más, durante el tiempo que indique el manual del fabricante, y evita insistir en el mismo punto. No sustituye el descanso ni el sueño: si te notas cansado de forma continuada, mira nuestra guía sobre [sobreentrenamiento](/blog/sobreentrenamiento-sintomas-como-recuperarte)."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Para uso doméstico y para llevarla al gimnasio, una pistola con pocos cabezales útiles, batería recargable por USB-C y un peso manejable es suficiente. Si tu presupuesto es ajustado o no quieres batería, un rodillo de espuma cubre gran parte de lo mismo. Las dos pistolas y el set de rodillos de esta guía los venden terceros en Amazon.es, así que conviene revisar las condiciones de envío y devolución en la ficha antes de comprar.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Una pistola de masaje sirve para curar una lesión?",
          "a": "No. Es material de confort y recuperación tras el ejercicio. Si hay dolor persistente o una lesión, hay que consultar con un médico o fisioterapeuta."
        },
        {
          "q": "¿Cuántos cabezales necesito?",
          "a": "Con dos o tres que uses de verdad es suficiente. Un cabezal esférico o plano cubre la mayoría de zonas."
        },
        {
          "q": "¿Es mejor una pistola de masaje o un rodillo de espuma?",
          "a": "Depende del uso. El rodillo es más barato, no necesita batería y permite regular la presión con tu peso; la pistola es más cómoda para zonas difíciles de alcanzar y más fácil de llevar."
        }
      ]
    },
  "pedaleador-electrico-personas-mayores-como-elegir": {
      "intro": "Un pedaleador permite mover piernas (o brazos) desde una silla o un sofá, sin subirse a una bicicleta. Para personas mayores o con poca movilidad es una forma suave de mantenerse activo en casa. Esta guía explica qué conviene comprobar antes de comprar, compara tres modelos con los datos que da cada ficha y recuerda que es un complemento: no sustituye una pauta de ejercicio ni el consejo médico.",
      "quickPicks": [
        {
          "productSlug": "ortoprime-pedales-estaticos-personas-mayores-brazos-y-piernas-pedalead",
          "text": "Manual, con mando de rosca para la resistencia; sirve para piernas y para brazos sobre una mesa."
        },
        {
          "productSlug": "sweet-pedales-estaticos-para-personas-mayores-pedaleador-electrico-sil",
          "text": "Eléctrico, 12 niveles de velocidad, 6 programas y panel LCD con mando a distancia."
        },
        {
          "productSlug": "jupplies-mini-eliptica-electrica-para-personas-mayores-con-12-velocida",
          "text": "Eléctrico, 12 niveles y 12 programas, cambio de sentido de pedaleo y mando a distancia."
        }
      ],
      "sections": [
        {
          "heading": "Qué recomienda la OMS para mayores",
          "body": "Las directrices de la OMS de 2020 recomiendan que las personas de 65 o más años hagan actividad física multicomponente que ponga énfasis en el equilibrio funcional y el entrenamiento de fuerza, a intensidad moderada o mayor, tres o más días a la semana, para mejorar la capacidad funcional y prevenir caídas. Un pedaleador trabaja sobre todo la movilidad de piernas y la circulación: puede formar parte de esa rutina, pero no cubre el equilibrio ni la fuerza por sí solo. Antes de empezar, conviene consultar con el médico, sobre todo si hay problemas cardiacos, de tensión o de articulaciones."
        },
        {
          "heading": "Manual o eléctrico",
          "body": "El modelo manual obliga a hacer fuerza para mover los pedales y se regula con un mando de rosca, como el de OrtoPrime, que además permite colocar el aparato sobre una mesa estable para trabajar los brazos. Los eléctricos, como Sweet o JUPPLIES, mueven los pedales por ti con un motor y sirven para una movilización pasiva o asistida; la ficha de JUPPLIES indica que se usa exclusivamente sentado. Son opciones distintas: el manual implica más esfuerzo y el eléctrico más pasividad.",
          "productSlug": "ortoprime-pedales-estaticos-personas-mayores-brazos-y-piernas-pedalead"
        },
        {
          "heading": "Pantalla, mando y programas",
          "body": "Los dos eléctricos llevan mando a distancia para no agacharse y una pantalla con tiempo, velocidad, distancia y calorías. El de Sweet ofrece 6 programas automáticos y el de JUPPLIES 12, además de un botón para cambiar el sentido de pedaleo. El contador de OrtoPrime muestra tiempo, distancia, vueltas de la sesión, vueltas acumuladas y calorías estimadas. Las calorías que muestran estos aparatos son una estimación orientativa.",
          "productSlug": "sweet-pedales-estaticos-para-personas-mayores-pedaleador-electrico-sil"
        },
        {
          "heading": "Espacio, peso y estabilidad",
          "body": "Los tres son compactos. La ficha de JUPPLIES indica que cabe bajo la mesa y lleva asa integrada para moverlo entre estancias, y la de Sweet que cabe bajo el escritorio o junto al sofá. Colócalo sobre una superficie antideslizante, comprueba que la silla no se desplaza y que los pies no resbalan de los pedales.",
          "productSlug": "jupplies-mini-eliptica-electrica-para-personas-mayores-con-12-velocida"
        }
      ],
      "comparisonHeading": "Comparativa rápida",
      "comparison": {
        "headers": [
          "Modelo",
          "Tipo",
          "Programas y niveles",
          "Pantalla",
          "Mando"
        ],
        "rows": [
          [
            "OrtoPrime",
            "Manual",
            "Resistencia con mando de rosca",
            "Tiempo, distancia, vueltas y calorías",
            "No indicado en la ficha"
          ],
          [
            "Sweet",
            "Eléctrico",
            "12 niveles y 6 programas",
            "LCD: tiempo, velocidad, distancia y calorías",
            "Sí"
          ],
          [
            "JUPPLIES",
            "Eléctrico",
            "12 niveles y 12 programas",
            "Tiempo, distancia, velocidad y calorías",
            "Sí"
          ]
        ]
      },
      "conclusionHeading": "Qué elegir",
      "conclusion": "Si quieres que el esfuerzo lo ponga la persona, el manual con resistencia regulable es la opción más directa. Si lo que se busca es movilizar las piernas con poco esfuerzo, uno eléctrico con mando resulta más cómodo. En cualquier caso, es un complemento de una rutina más completa. Los tres modelos los venden terceros en Amazon.es: conviene revisar las condiciones de envío y devolución.",
      "faqsHeading": "Preguntas frecuentes",
      "sources": [
        {
          "label": "OMS — Directrices sobre actividad física y hábitos sedentarios (2020)",
          "url": "https://www.who.int/publications/i/item/9789240015128"
        }
      ],
      "faqs": [
        {
          "q": "¿Un pedaleador sustituye al paseo diario?",
          "a": "No. Es un complemento para mover piernas o brazos en casa. La OMS recomienda para mayores una actividad que incluya equilibrio y fuerza además del movimiento."
        },
        {
          "q": "¿Es mejor manual o eléctrico?",
          "a": "Depende del objetivo. El manual exige más esfuerzo y se regula con un mando; el eléctrico mueve los pedales con un motor y es más pasivo."
        },
        {
          "q": "¿Hay que consultar al médico antes de usarlo?",
          "a": "Sí, sobre todo si hay problemas cardiacos, de tensión arterial o de articulaciones."
        }
      ]
    },
  "boxeo-en-casa-saco-guantes-vendas-que-comprar": {
      "intro": "Golpear un saco en casa es una forma intensa y divertida de entrenar, pero el orden de compra importa: primero protección para las manos y las muñecas, después el saco y, solo si vas a hacer contacto con otras personas, el resto de protecciones. Esta guía te da ese orden y tres productos de la tienda como ejemplo, con los datos que aparecen en sus fichas.",
      "quickPicks": [
        {
          "productSlug": "shark-boxing-vendas-boxeo-5-metros-vendas-de-boxeo-vendas-para-muay-th",
          "text": "Vendas de 5 metros con pasa pulgar y cierre de velcro; lavables, según la ficha."
        },
        {
          "productSlug": "venum-contender-1-5-xt-guantes-de-boxeo-negro-dorado-16-oz",
          "text": "Guantes de 16 oz de semipiel con espuma multidensidad, vendidos y enviados por Amazon."
        },
        {
          "productSlug": "tectake-saco-de-boxeo-con-suspension-de-cadena-cierre-giratorio-para-e",
          "text": "Saco de suspensión con cadena de acero, mosquetones y saco de arena de 25 kg."
        }
      ],
      "sections": [
        {
          "heading": "1. Vendas: lo más barato y lo que más protege",
          "body": "Las vendas sujetan la muñeca y los huesos de la mano. Las de SHARK BOXING miden 5 metros, llevan un pasa pulgar para colocarlas bien y un cierre de velcro, y la ficha indica que se pueden lavar a máquina o a mano con agua fría y dejar secar al aire. Aprende a colocarlas con calma: una venda mal puesta molesta más de lo que ayuda.",
          "productSlug": "shark-boxing-vendas-boxeo-5-metros-vendas-de-boxeo-vendas-para-muay-th"
        },
        {
          "heading": "2. Guantes: peso y uso",
          "body": "El peso en onzas se elige según tu peso corporal y el uso: más onzas protegen más y pesan más. Los Venum Contender 1.5 XT de 16 oz son, según la ficha, un guante de nivel de entrada de semipiel con espuma multidensidad para absorber impactos, indicado para uso regular de 3 a 4 veces por semana y para boxeo, muay thai y kickboxing. Comprueba la talla y que el cierre ajuste bien la muñeca.",
          "productSlug": "venum-contender-1-5-xt-guantes-de-boxeo-negro-dorado-16-oz"
        },
        {
          "heading": "3. El saco: anclaje y espacio",
          "body": "Un saco colgado exige un anclaje en techo o soporte que aguante el peso y los golpes. El modelo de tectake se suspende con cadena de acero y mosquetones y, según la ficha, incluye un saco de arena de 25 kg. Si no puedes taladrar, considera un saco de pie con base; si vives en un piso, ten en cuenta ruido y vibración.",
          "productSlug": "tectake-saco-de-boxeo-con-suspension-de-cadena-cierre-giratorio-para-e"
        },
        {
          "heading": "Seguridad y técnica",
          "body": "Calienta antes (tienes una [guía de calentamiento](/blog/calentamiento-vuelta-calma-entrenar-casa)), empieza con ritmos suaves y no golpees con intensidad si no sabes colocar la muñeca. Para sparring con otra persona hacen falta casco, protector bucal y supervisión de un monitor. Si buscas cardio, el saco combina bien con intervalos como los de nuestro artículo de [HIIT en casa](/blog/hiit-en-casa-principiantes)."
        }
      ],
      "conclusionHeading": "Qué comprar primero",
      "conclusion": "Vendas y guantes primero; saco después, cuando tengas claro dónde lo vas a colgar. Todo lo de esta guía lo venden terceros en Amazon.es salvo los guantes Venum, que vende y envía Amazon; revisa en cada ficha las condiciones de envío y devolución.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Necesito vendas si uso guantes?",
          "a": "Se recomiendan: sujetan la muñeca y la mano. Aprende antes a colocarlas bien."
        },
        {
          "q": "¿Cuántas onzas elegir?",
          "a": "Depende de tu peso y del uso (saco o sparring). Los Venum de esta guía son de 16 oz; un entrenador puede orientarte sobre tu caso."
        },
        {
          "q": "¿Puedo colgar un saco en un piso?",
          "a": "Solo si el anclaje del techo aguanta el peso y los golpes; en caso de duda, usa un saco de pie con base."
        }
      ]
    },
  "kettlebell-hierro-fundido-o-neopreno-que-material-elegir": {
      "intro": "Ya sabes que quieres una kettlebell. La duda que viene después es de qué material: hierro fundido sin recubrir, hierro con revestimiento de neopreno o vinilo. No cambia el entrenamiento, pero sí el agarre, el cuidado del suelo y la comodidad. Aquí comparamos cuatro modelos de la tienda con los datos de sus fichas. Para decidir el peso, tienes antes la guía de [kettlebell para empezar](/blog/kettlebell-para-empezar-peso).",
      "quickPicks": [
        {
          "productSlug": "unycos-pesa-rusa-kettlebell-de-hierro-fundido-16-kg-negro",
          "text": "Hierro fundido de una sola pieza sin soldaduras, mango ligeramente áspero para el agarre."
        },
        {
          "productSlug": "kettlebell-hierro-fundido-16kg-viok-sport",
          "text": "Hierro fundido con base plana y asa amplia para una o dos manos; disponible en varios pesos."
        },
        {
          "productSlug": "bsfit-pesa-rusa-kettlebell-fabricada-en-espana-agarre-ergonomico-base",
          "text": "Fabricada en España, con asa ergonómica y base estable."
        },
        {
          "productSlug": "proiron-kettlebell-neopreno-12kg",
          "text": "Hierro con revestimiento de neopreno de 12 kg, más amable con el suelo."
        }
      ],
      "sections": [
        {
          "heading": "Hierro fundido: la opción clásica",
          "body": "La unycos de 16 kg está moldeada, según la ficha, en una sola pieza de fundición sin soldaduras, con mango amplio de ligera aspereza para sujetar con firmeza, con o sin guantes. La Viok Sport de 16 kg se describe como fabricada íntegramente en hierro fundido, con base plana para apoyarla sin que ruede y asa amplia y ergonómica adecuada para uno o dos manos. El hierro sin recubrir es resistente, pero puede marcar un suelo delicado y, si el mango es muy áspero, irritar las manos en series largas.",
          "productSlug": "kettlebell-hierro-fundido-16kg-viok-sport"
        },
        {
          "heading": "Fabricada en España y base estable",
          "body": "La BSFIT se presenta como diseñada y fabricada en España. Su ficha destaca el asa ergonómica para swings, sentadillas, zancadas, peso muerto o press y una base plana para apoyarla entre series. El peso de esta variante es de 12 kg según el modelo que aparece en la tienda; comprueba en la ficha el peso exacto de la variante antes de comprar.",
          "productSlug": "bsfit-pesa-rusa-kettlebell-fabricada-en-espana-agarre-ergonomico-base"
        },
        {
          "heading": "Neopreno: más cuidado para el suelo",
          "body": "El revestimiento de neopreno amortigua los golpes contra el suelo y evita marcas, y suele resultar más agradable en la mano. Es lo que ofrece el modelo de PROIRON de 12 kg de la tienda, que vende un tercero. El revestimiento puede desgastarse con el tiempo, así que si vas a golpearla mucho contra superficies duras, el hierro desnudo envejece mejor.",
          "productSlug": "proiron-kettlebell-neopreno-12kg"
        },
        {
          "heading": "Cómo decidir",
          "body": "Elige hierro fundido si priorizas durabilidad y vas a entrenar sobre un suelo protegido por una esterilla o losetas; elige neopreno si entrenas en un piso o sobre tarima y te importa el ruido y el suelo. En ambos casos, comprueba que el asa admita una y dos manos y que la base sea plana. Con una buena esterilla debajo, la diferencia de ruido se reduce mucho."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Para la mayoría, una kettlebell de hierro fundido con base plana y asa cómoda es la compra más duradera; el neopreno compensa si entrenas en un piso. Los modelos de esta guía los venden terceros en Amazon.es: revisa las condiciones de envío y devolución en cada ficha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Es mejor la kettlebell de hierro o la de neopreno?",
          "a": "El hierro fundido es más duradero; el neopreno protege el suelo y la mano. Depende de dónde vayas a entrenar."
        },
        {
          "q": "¿Marca el suelo una kettlebell de hierro?",
          "a": "Puede marcar suelos delicados. Con una esterilla gruesa o losetas debajo se evita."
        },
        {
          "q": "¿Qué peso me conviene?",
          "a": "Depende de tu nivel y ejercicios; lo explicamos en la guía de kettlebell para empezar."
        }
      ]
    },
  "banco-de-pesas-o-rack-de-sentadillas-que-comprar-primero": {
      "intro": "Un banco ajustable y un rack son las dos piezas que más cambian un gimnasio en casa, y suele haber sitio y presupuesto para una primero. La respuesta depende de qué ejercicios vas a hacer. Esta guía te da un criterio y tres productos de la tienda como ejemplo. Si quieres profundizar, tienes las guías de [banco de pesas](/blog/banco-de-pesas-casa-como-elegir) y de [rack o multipower](/blog/rack-o-multipower-casa-como-elegir).",
      "quickPicks": [
        {
          "productSlug": "maniboom-banco-musculacion-plegable-con-8-posiciones-carga-250-kg-banc",
          "text": "Banco plegable con 8 posiciones de respaldo y carga declarada de 250 kg."
        },
        {
          "productSlug": "maniboom-soporte-barra-pesas-para-sentadillas-o-press-banca-estable-ma",
          "text": "Soporte de barra ajustable a 13 alturas (85 a 135 cm) y carga máxima de 300 kg."
        },
        {
          "productSlug": "tectake-soporte-barra-pesas-rack-musculacion-ajustable-soporte-sentadi",
          "text": "Soporte de acero para press de banca, sentadillas o como organizador."
        }
      ],
      "sections": [
        {
          "heading": "Primero, qué ejercicios vas a hacer",
          "body": "Si tu base son mancuernas, un banco ajustable te da press inclinado, plano, remo apoyado y trabajo de hombros. Si vas a entrenar con barra (sentadilla, press de banca), necesitas un soporte donde colocarla con seguridad. Las directrices de la OMS recomiendan actividades de fortalecimiento muscular que impliquen todos los grandes grupos musculares al menos dos días a la semana en adultos; ambos equipos sirven para eso, pero cada uno desde un tipo de ejercicio distinto."
        },
        {
          "heading": "El banco: versatilidad con mancuernas",
          "body": "El modelo de ManiBoom tiene 8 posiciones de respaldo y una carga declarada de 250 kg, estructura de acero reforzado con almohadillas antideslizantes y un cojín predicador extraíble, e incluye 2 bandas elásticas con anclajes. Es plegable. Si compras un banco, mira primero cuánto pesa el conjunto de usuario más pesas que vas a poner encima y compáralo con la carga declarada.",
          "productSlug": "maniboom-banco-musculacion-plegable-con-8-posiciones-carga-250-kg-banc"
        },
        {
          "heading": "El rack o soporte de barra: seguridad con carga",
          "body": "Un soporte ajustable evita tener que sacar la barra del suelo y te permite colocar la barra a la altura que necesitas. El soporte de ManiBoom se ajusta a 13 alturas entre 85 y 135 cm y declara una carga máxima de 300 kg; el de tectake es de acero y se puede usar para press de banca, sentadillas o como organizador. Ninguno sustituye unos seguros laterales o un compañero: si vas a levantar cerca de tu máximo, ten un plan para soltar la barra con seguridad.",
          "productSlug": "maniboom-soporte-barra-pesas-para-sentadillas-o-press-banca-estable-ma"
        },
        {
          "heading": "Qué comprar primero",
          "body": "Si entrenas con mancuernas o vas a empezar, el banco es la compra más versátil y ocupa menos. Si ya tienes barra y discos y quieres sentadilla y press con carga, el soporte es la prioridad. Con espacio y presupuesto para ambos, banco y soporte se complementan: el banco sirve para el press de banca dentro del soporte.",
          "productSlug": "tectake-soporte-barra-pesas-rack-musculacion-ajustable-soporte-sentadi"
        },
        {
          "heading": "Antes de comprar: medidas y suelo",
          "body": "Mide la altura del techo (sobre todo para press por encima de la cabeza), el hueco libre alrededor y el suelo. Una esterilla o loseta debajo reduce ruido y protege. Para la progresión de cargas, tienes la guía de [progresión de cargas para principiantes](/blog/progresion-cargas-principiantes-peso-repeticiones-descanso)."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Banco primero si empiezas o entrenas con mancuernas; soporte de barra primero si ya trabajas con barra. Los tres productos de esta guía los venden terceros en Amazon.es: revisa las condiciones de envío y devolución en cada ficha y comprueba medidas y carga antes de comprar.",
      "faqsHeading": "Preguntas frecuentes",
      "sources": [
        {
          "label": "OMS — Directrices sobre actividad física y hábitos sedentarios (2020)",
          "url": "https://www.who.int/publications/i/item/9789240015128"
        }
      ],
      "faqs": [
        {
          "q": "¿Puedo hacer press de banca sin soporte?",
          "a": "Con mancuernas sí. Con barra necesitas un soporte o un compañero para colocarla con seguridad."
        },
        {
          "q": "¿Qué carga debo exigir?",
          "a": "Una carga declarada claramente superior a tu peso más las pesas, con margen. Revisa también cómo se calcula en el manual."
        },
        {
          "q": "¿Cuántos días a la semana debo entrenar fuerza?",
          "a": "La OMS recomienda actividades de fortalecimiento muscular de los grandes grupos al menos dos días a la semana para adultos."
        }
      ]
    },
  "barra-de-dominadas-puerta-pared-o-techo-cual-instalar": {
      "intro": "La barra de dominadas es una de las pocas piezas que trabaja espalda, bíceps y agarre a la vez con tu propio peso. Hay tres formas de instalarla —en el marco de la puerta, en la pared o en el techo— y cada una exige comprobar cosas distintas. Esta guía te ayuda a elegir y compara tres modelos de la tienda. Si todavía no llegas a una dominada, mira la [progresión con bandas de asistencia](/blog/primera-dominada-banda-asistencia-progresion).",
      "quickPicks": [
        {
          "productSlug": "aurenza-barra-de-dominadas-para-puerta-62-100-cm-full-black",
          "text": "Barra de puerta ajustable de 62 a 100 cm, con carga máxima de 100 kg según el manual."
        },
        {
          "productSlug": "maniboom-barra-de-dominadas-de-pared-150kg-barra-dominadas-pared-atorn",
          "text": "Barra de pared atornillada, de acero, con carga de 150 kg y 3 argollas."
        },
        {
          "productSlug": "homcom-barra-de-dominadas-en-techo-carga-max-150-kg-105-5x28x49-cm-neg",
          "text": "Barra de techo con varias posiciones de agarre y carga máxima de 150 kg."
        }
      ],
      "sections": [
        {
          "heading": "Barra de puerta: la más fácil de instalar",
          "body": "La de AURENZA se ajusta de 62 a 100 cm para marcos de puerta compatibles y admite una carga máxima de 100 kg según su manual; no requiere agujeros, aunque incluye soportes y tornillos opcionales para quien prefiera una fijación adicional. Las empuñaduras son acolchadas. Antes de usar cualquiera de este tipo, comprueba que el marco es sólido y sigue las instrucciones de montaje y sujeción del manual. Con 100 kg de carga máxima, calcula tu peso y los movimientos bruscos.",
          "productSlug": "aurenza-barra-de-dominadas-para-puerta-62-100-cm-full-black"
        },
        {
          "heading": "Barra de pared: más carga, pero con tornillos",
          "body": "La de ManiBoom es de acero, se atornilla a la pared y declara una carga de 150 kg; añade 3 argollas para TRX y bandas. La pared debe ser capaz de aguantar el peso y los tirones: la ficha avisa de que hay que leer las instrucciones antes de montar. Si vives de alquiler, comprueba si puedes taladrar.",
          "productSlug": "maniboom-barra-de-dominadas-de-pared-150kg-barra-dominadas-pared-atorn"
        },
        {
          "heading": "Barra de techo: para techos sólidos",
          "body": "La de HOMCOM se monta en el techo y, según la ficha, es apta para hormigón, cemento macizo, ladrillo rojo macizo o baldosa maciza, con varias posiciones de agarre acolchadas y 150 kg de carga máxima. Mide 105,5 × 28 × 49 cm. Necesita un techo sólido y una altura suficiente para que no golpees la cabeza al subir.",
          "productSlug": "homcom-barra-de-dominadas-en-techo-carga-max-150-kg-105-5x28x49-cm-neg"
        },
        {
          "heading": "Qué comprobar antes de comprar",
          "body": "Primero, el soporte (marco, pared o techo): si no es sólido, ningún modelo es seguro. Después, la carga máxima frente a tu peso con margen, el tipo de agarre (neutro, ancho) y la altura libre para hacer el recorrido completo. Para empezar sin llegar a la dominada, usa bandas elásticas de asistencia o remos invertidos, y sube la dificultad poco a poco."
        }
      ],
      "comparisonHeading": "Comparativa rápida",
      "comparison": {
        "headers": [
          "Modelo",
          "Instalación",
          "Carga indicada",
          "Detalle"
        ],
        "rows": [
          [
            "AURENZA",
            "Marco de puerta de 62 a 100 cm",
            "100 kg",
            "Sin agujeros; tornillos opcionales"
          ],
          [
            "ManiBoom",
            "Pared, atornillada",
            "150 kg",
            "3 argollas para TRX y bandas"
          ],
          [
            "HOMCOM",
            "Techo sólido",
            "150 kg",
            "Varias posiciones de agarre acolchadas"
          ]
        ]
      },
      "conclusionHeading": "Qué elegir",
      "conclusion": "La de puerta es la más sencilla y no estropea nada si el marco es sólido; la de pared o techo da más carga y estabilidad, pero exige taladrar y un soporte firme. Los tres modelos de esta guía los venden terceros en Amazon.es; revisa las condiciones de envío y devolución, y la carga en cada ficha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Es segura una barra de puerta?",
          "a": "Si el marco es sólido y se instala según el manual, sí. Si tienes dudas, usa una de pared o de techo."
        },
        {
          "q": "¿Qué hago si no puedo hacer ni una dominada?",
          "a": "Empieza con bandas de asistencia o con remos invertidos y progresa de forma gradual."
        },
        {
          "q": "¿Necesito taladrar?",
          "a": "En las de pared y techo sí. Las de puerta suelen no necesitarlo."
        }
      ]
    },
  "accesorios-natacion-pull-buoy-tabla-aletas-que-comprar": {
      "intro": "Pull buoy, tabla y aletas parecen intercambiables en la bolsa de la piscina, pero cada uno aísla una parte distinta del gesto: los brazos, las piernas o la posición del cuerpo. Esta guía ordena para qué sirve cada accesorio y qué fichas de la tienda encajan. Los datos son los que figuran en cada ficha de Amazon; no los hemos probado en el agua.",
      "quickPicks": [
        {
          "productSlug": "arena-freeflow-pullbuoy-ii",
          "text": "Pull buoy de Arena: la ficha lo describe como ayuda para mejorar la posición hidrodinámica."
        },
        {
          "productSlug": "seac-pull-buoy-flotador-multicolor-unica",
          "text": "Pull buoy de Seac pensado, según la ficha, para entrenar la parte superior del cuerpo."
        },
        {
          "productSlug": "arena-kickboard-tabla-de-natacion-accesorio-de-entrenamiento-en-piscin",
          "text": "Tabla de Arena para el trabajo técnico de la brazada o como apoyo a la flotabilidad."
        },
        {
          "productSlug": "cressi-light-short-fins-aletas-cortas-de-entrenamiento-y-natacion-unis",
          "text": "Aletas cortas de Cressi con aleteo progresivo, según la ficha."
        },
        {
          "productSlug": "seac-atom-aletas-de-natacion-cortas-para-entrenamiento-en-piscina-y-ma",
          "text": "Aletas cortas de Seac para días de entrenamiento intenso de piernas."
        }
      ],
      "sections": [
        {
          "heading": "Pull buoy: brazos y posición",
          "body": "Un pull buoy se coloca entre los muslos y sostiene las piernas en la superficie, de modo que el trabajo recae en los brazos. La ficha de Seac lo presenta como ideal para entrenar la parte superior del cuerpo, y la de Arena lo vincula con mejorar la posición hidrodinámica. Es el accesorio habitual para quien quiere concentrarse en la brazada sin patear.",
          "productSlug": "arena-freeflow-pullbuoy-ii"
        },
        {
          "heading": "Tabla: técnica de patada o de brazada",
          "body": "La tabla se usa de dos maneras: sujeta con los brazos para trabajar la patada, o como apoyo a la flotabilidad. La ficha de la Arena Kickboard la describe para el entrenamiento técnico y el fortalecimiento de la brazada o como apoyo a la flotabilidad. Es el accesorio más sencillo para empezar si te cuesta mantener las piernas arriba.",
          "productSlug": "arena-kickboard-tabla-de-natacion-accesorio-de-entrenamiento-en-piscin"
        },
        {
          "heading": "Aletas cortas: piernas y sensación de deslizamiento",
          "body": "Las aletas cortas dan propulsión extra sin cambiar tanto la técnica como las largas. La Cressi Light Short Fins se describe con un aleteo progresivo, y la Seac Atom se presenta para días de entrenamiento intenso de piernas. Conviene probar la talla antes de comprarlas: una aleta que roza acaba aparcada en el armario.",
          "productSlug": "cressi-light-short-fins-aletas-cortas-de-entrenamiento-y-natacion-unis"
        },
        {
          "heading": "Manoplas de dedos: tracción de brazada",
          "body": "Las Arena Finger Paddle Elite se describen como tablas para mejorar la tracción en el agua durante las brazadas, tanto para fitness como para competición. Añaden resistencia al brazo, así que pide más a los hombros; mejor no abusar al principio.",
          "productSlug": "arena-finger-paddle-elite-tabla-de-natacion-accesorio-de-entrenamiento"
        },
        {
          "heading": "Cómo decidir",
          "body": "Si entrenas solo y quieres un único accesorio, la tabla es el punto de partida más versátil. El pull buoy encaja cuando ya mantienes un ritmo de brazada y quieres afinarlo, y las aletas cuando buscas más trabajo de piernas. Añade el gorro cuando nades con regularidad: la ficha del Arena Classic de silicona lo describe como cómodo y duradero para nadadores de fitness."
        }
      ],
      "conclusionHeading": "Qué comprar primero",
      "conclusion": "Una tabla y un pull buoy cubren lo esencial del trabajo con material. Las aletas y las manoplas son un segundo paso. Varios de estos modelos los vende un tercero en Amazon.es; revisa envío y devolución en la ficha antes de comprar.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Qué accesorio de natación conviene comprar primero?",
          "a": "La tabla suele ser el más versátil para empezar. El pull buoy y las aletas llegan cuando ya hay algo de técnica."
        },
        {
          "q": "¿El pull buoy sirve para principiantes?",
          "a": "Sí, siempre que ya te desplaces con soltura; ayuda a aislar la brazada, pero no sustituye a una técnica básica."
        },
        {
          "q": "¿Aletas cortas o largas?",
          "a": "Las fichas de esta guía son de aletas cortas, pensadas para entrenamiento en piscina. Si dudas, mira la descripción de cada ficha."
        }
      ]
    },
  "correr-de-noche-visibilidad-hidratacion-que-llevar": {
      "intro": "En diciembre se corre muchas veces con poca luz. Dos problemas se repiten: que te vean y llevar lo imprescindible sin que bote nada. Esta guía los separa y cita fichas de la tienda de cada tipo. Los datos son los de cada ficha de Amazon; los modelos no los hemos probado.",
      "quickPicks": [
        {
          "productSlug": "salzmann-3m-chaleco-para-correr-de-alta-visibilidad-chaleco-deportivo",
          "text": "Chaleco de alta visibilidad con material 3M, según la ficha, para el tráfico y la noche."
        },
        {
          "productSlug": "samlior-led-chaleco-reflectante-5-colores-y-3-modos-de-luz-led-recarga",
          "text": "Chaleco con luces LED y bandas reflectantes, con varios modos de luz."
        },
        {
          "productSlug": "blukar-linterna-frontal-gen-2-1400mah-superbrillante-10-modos",
          "text": "Linterna frontal con luz de haz puntual o amplio y regulación continua."
        },
        {
          "productSlug": "marloar-cinturon-running-con-soft-flask-250-ml-incluido-2",
          "text": "Cinturón con tres bolsillos y soft flask de 250 ml incluido."
        },
        {
          "productSlug": "aonijie-2-unidades-170-250-ml-botellas-para-running-senderismo-maratho",
          "text": "Dos botellas plegables de 170 a 250 ml que se encogen mientras bebes."
        }
      ],
      "sections": [
        {
          "heading": "Que te vean: chaleco y luz",
          "body": "Para correr con poca luz conviene combinar algo que refleje la luz de los coches con algo que emita la tuya. La ficha del chaleco Salzmann con material 3M lo presenta para la visibilidad en el tráfico y por la noche; el Samlior añade luces LED y varios modos de luz, según su ficha. Una frontal sirve para ver el firme: la Blukar Gen 2 se describe con haz puntual o amplio y regulación continua. Revisa en la ficha cómo se carga y cuánto dura antes de contar con ella.",
          "productSlug": "salzmann-3m-chaleco-para-correr-de-alta-visibilidad-chaleco-deportivo"
        },
        {
          "heading": "Llevar lo imprescindible: cinturón o riñonera",
          "body": "Un cinturón o riñonera sostiene móvil, llaves y un gel sin ocupar las manos. La ficha del Marloar lo presenta con tres bolsillos y un soft flask de 250 ml, y destaca que no rebota; la Salomon Pulse se describe como una riñonera suave y minimalista, y el Compressport Free Belt como ultraligero y sin costuras. Si llevas el móvil, comprueba en la ficha que cabe el tuyo.",
          "productSlug": "marloar-cinturon-running-con-soft-flask-250-ml-incluido-2"
        },
        {
          "heading": "Hidratarte sin mochila",
          "body": "Una botella plegable se encoge a medida que bebes, así que molesta menos al correr. Las Aonijie de 170 a 250 ml pesan 33 g según la ficha. Para salidas de menos de una hora suelen bastar; si sales a más, mira un soft flask de mayor capacidad.",
          "productSlug": "aonijie-2-unidades-170-250-ml-botellas-para-running-senderismo-maratho"
        },
        {
          "heading": "Cómo decidir",
          "body": "Si corres por carretera o zona con tráfico, empieza por la visibilidad: chaleco y luz. Si salidas largas, añade cinturón y botella. Para trayectos cortos por un parque iluminado, un brazalete o un bolsillo bastan."
        }
      ],
      "conclusionHeading": "Qué llevar primero",
      "conclusion": "La visibilidad va antes que el resto: un chaleco reflectante y una luz cubren lo esencial. El cinturón y la botella se añaden cuando las salidas se alargan. Varios de estos modelos los vende un tercero en Amazon.es; revisa envío y devolución en la ficha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Hace falta chaleco reflectante para correr de noche?",
          "a": "Si corres cerca de vías con tráfico, es lo más sencillo para que te vean. La normativa y las recomendaciones pueden variar; consulta la de tu ayuntamiento."
        },
        {
          "q": "¿Frontal o chaleco con luces?",
          "a": "Cumplen funciones distintas: la frontal te deja ver el suelo y el chaleco te hace visible. En zonas oscuras conviene tener ambas."
        },
        {
          "q": "¿Cinturón o riñonera?",
          "a": "Para móvil y llaves bastan ambos; elige el que no te bote y que admita el tamaño de tu móvil, según indica cada ficha."
        }
      ]
    },
  "rodillo-bicicleta-casa-accesorios-ventilador-soporte-sensor": {
      "intro": "Un rodillo convierte tu bicicleta en una máquina de entrenar en casa, pero el rodillo solo es la mitad de la compra: sin ventilación ni algo que mirar, las sesiones se hacen largas. Esta guía repasa qué mirar en el rodillo y qué accesorios encajan. Los datos son los de cada ficha de Amazon; no hemos probado estos modelos.",
      "quickPicks": [
        {
          "productSlug": "relaxdays-rodillo-bicicleta-6-cambios-rueda-26-28-pulgadas-entrenamien",
          "text": "Rodillo de acero con cierre rápido, para ruedas de 26 a 28 pulgadas, según la ficha."
        },
        {
          "productSlug": "m-wave-yoke-n-roll-65-rodillo-de-entrenamiento-de-bicicleta-unisex-adu",
          "text": "Rodillo para 26\"-29\" con longitud ajustable sin herramientas y funcionamiento silencioso, según la ficha."
        },
        {
          "productSlug": "wahoo-fitness-kickr-headwind-ventilatore-bluetooth-unisex-adulto-nero",
          "text": "Ventilador de flujo dirigido con velocidad de aire superior a 48 km/h, según la ficha."
        },
        {
          "productSlug": "cycplus-ventilador-ciclismo-indoor-motor-bldc-5-velocidades-silencioso",
          "text": "Ventilador con 5 velocidades y vientos de hasta 50 km/h, según la ficha."
        },
        {
          "productSlug": "tendak-soporte-tablet-bicicleta-estatica-rotacion-360-soporte-tablets",
          "text": "Soporte de tablet con abrazadera para tubos de 15 a 56 mm."
        }
      ],
      "sections": [
        {
          "heading": "El rodillo: compatibilidad antes que nada",
          "body": "Antes de elegir, comprueba que tu bicicleta cabe. La ficha del Relaxdays indica ruedas de 26 a 28 pulgadas y pide un eje hueco para montarlo; el M-Wave Yoke'n'Roll se presenta para 26\"-29\" y con longitud ajustable a la distancia entre ejes sin herramientas. Si tu bici tiene eje pasante, revisa que el modelo lo admita en la ficha antes de pedir.",
          "productSlug": "relaxdays-rodillo-bicicleta-6-cambios-rueda-26-28-pulgadas-entrenamien"
        },
        {
          "heading": "Ventilador: la diferencia en sesiones largas",
          "body": "En casa no hay viento de cara, y se nota en el calor. Wahoo describe su Kickr Headwind como un ventilador de flujo dirigido, con velocidad de aire superior a 48 km/h. El Cycplus anuncia vientos de hasta 50 km/h y cinco velocidades. Cualquier ventilador doméstico sirve para empezar; estos son los pensados para el ciclismo indoor.",
          "productSlug": "wahoo-fitness-kickr-headwind-ventilatore-bluetooth-unisex-adulto-nero"
        },
        {
          "heading": "Soporte de tablet: algo que mirar",
          "body": "Un soporte de tablet convierte la sesión en una serie o una clase en vídeo. La ficha del Tendak lo describe con abrazadera para tubos de 15 a 56 mm y superficies planas de hasta 50 mm, y la del Cenawin como un soporte giratorio de 360°. Mide el manillar o el tubo donde lo vas a sujetar antes de comprar.",
          "productSlug": "tendak-soporte-tablet-bicicleta-estatica-rotacion-360-soporte-tablets"
        },
        {
          "heading": "Sensor de velocidad y cadencia",
          "body": "Si quieres datos sin comprar un rodillo inteligente, un sensor de cadencia envía la información por Bluetooth o ANT+ a una app. La ficha del Cycplus lo presenta compatible con equipos y aplicaciones que recogen velocidad o cadencia por esos protocolos. Comprueba que tu app o reloj usa el mismo protocolo.",
          "productSlug": "sensor-de-velocidad-y-cadencia-de-ciclismo-cycplus-bluetooth-ant-senso"
        },
        {
          "heading": "Cómo decidir",
          "body": "Primero el rodillo, con la compatibilidad de tu bici confirmada. Después el ventilador, que es el accesorio que más se echa de menos, y el soporte de tablet. El sensor es opcional y solo compensa si vas a usar una app de entrenamiento."
        }
      ],
      "conclusionHeading": "Qué comprar y en qué orden",
      "conclusion": "Rodillo y ventilador forman el núcleo; el soporte y el sensor son comodidad y datos. Varios de estos modelos los vende un tercero en Amazon.es; revisa envío y devolución en cada ficha antes de comprar.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Qué necesito para usar mi bicicleta en un rodillo?",
          "a": "Un rodillo compatible con el tamaño de tu rueda y con tu eje. Cada ficha indica las medidas admitidas."
        },
        {
          "q": "¿Hace falta ventilador?",
          "a": "No es obligatorio, pero sin ventilación en casa se pasa calor enseguida; por eso es el accesorio más habitual."
        },
        {
          "q": "¿Para qué sirve un sensor de cadencia?",
          "a": "Para registrar velocidad o cadencia en una app o reloj compatible; no cambia la dureza del entrenamiento."
        }
      ]
    },
  "pelotas-de-padel-y-tenis-como-elegir": {
      "intro": "Las pelotas de pádel y de tenis se parecen, pero no son la misma. Elegir bien depende del deporte, de la superficie y de si juegas partidos o entrenas. Aquí resumimos lo que dicen las fichas de Amazon de varios modelos de la tienda; no los hemos probado.",
      "quickPicks": [
        {
          "productSlug": "dunlop-pelotas-de-padel-team-padel-3-pelotas",
          "text": "Dunlop Team Padel: construcción específica para un rendimiento controlable en pádel, según la ficha."
        },
        {
          "productSlug": "head-padel-one-balls",
          "text": "Head Padel One: velocidad equilibrada y buen control, según la ficha."
        },
        {
          "productSlug": "wilson-premier-padel-speed-3-ball-can",
          "text": "Wilson Premier Padel Speed: pensada para intercambios rápidos y dinámicos."
        },
        {
          "productSlug": "palbea-pro-padel-pelotas-de-padel-aprobadas-por-la-fip-1-tubo-x-3-pelo",
          "text": "Palbea Pro Padel: aprobadas por la Federación Internacional de Padel, según la ficha."
        },
        {
          "productSlug": "dunlop-pelotas-de-tenis-stage-1-green-3-pelotas",
          "text": "Dunlop Stage 1 Green: pelota de aprendizaje para juniors y principiantes."
        }
      ],
      "sections": [
        {
          "heading": "Pelotas de pádel",
          "body": "La ficha de las Dunlop Team Padel habla de una construcción específica para el pádel; la de Head Padel One, de velocidad equilibrada y control, y la de Wilson Premier Padel Speed, de un juego más rápido. La Palbea Pro indica aprobación de la FIP para torneos internacionales, un dato útil si juegas en competición. Para partidos de club, cualquiera de estas encaja; mira el número de pelotas por tubo.",
          "productSlug": "dunlop-pelotas-de-padel-team-padel-3-pelotas"
        },
        {
          "heading": "Pelotas de tenis",
          "body": "Las Dunlop ATP Championship se presentan como fiables para partidos y entrenamiento de jugadores de club y ocio, y las Wilson Tour Slam como válidas para todo tipo de superficie, en entrenamiento o competición. Para quien empieza, la Dunlop Stage 1 Green es una pelota de aprendizaje para juniors y principiantes desde unos 8 años en pista completa.",
          "productSlug": "dunlop-pelotas-de-tenis-atp-championship-8-pelotas-2-x-4"
        },
        {
          "heading": "Cómo decidir",
          "body": "Compra la pelota del deporte que juegas: las fichas distinguen entre pádel y tenis. Si juegas torneos, comprueba la homologación; para entrenar, un lote grande ahorra viajes a la tienda. Si dudas, elige un tubo pequeño antes de comprar muchos."
        }
      ],
      "conclusionHeading": "Qué comprar",
      "conclusion": "Para empezar, un tubo del deporte que juegas basta. Las pelotas con aprobación de federación solo importan si compites. Revisa en cada ficha cuántas pelotas trae el tubo o pack y quién vende; algunos modelos los vende un tercero en Amazon.es.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Puedo usar pelotas de tenis para jugar al pádel?",
          "a": "Las fichas distinguen pelotas de pádel y de tenis. Para pádel, lo más seguro es comprar las que el fabricante indica para ese deporte."
        },
        {
          "q": "¿Qué significa que una pelota esté aprobada por la FIP?",
          "a": "Que la Federación Internacional de Padel la ha homologado, según indica la ficha de Palbea. Solo importa si juegas torneos."
        },
        {
          "q": "¿Qué pelota de tenis es mejor para principiantes?",
          "a": "Las fichas de aprendizaje, como la Dunlop Stage 1 Green, están pensadas para niños y quienes empiezan."
        }
      ]
    },
  "esterilla-de-yoga-toalla-o-esterilla-de-viaje-que-elegir": {
      "intro": "No todo el mundo necesita la misma esterilla. Para practicar en casa, viajar o evitar resbalar con el sudor, hay opciones distintas. Esta guía resume lo que dicen las fichas de Amazon de varios modelos de la tienda; no los hemos probado.",
      "quickPicks": [
        {
          "productSlug": "yogati-esterilla-yoga-antideslizante-con-correa-esterilla-fitness-idea",
          "text": "Esterilla de 6 mm que, según la ficha, amortigua el contacto con suelos duros y es cómoda para rodillas, manos y codos."
        },
        {
          "productSlug": "funlife-esterilla-de-yoga-xxl-190-x-66-cm-10-mm-extragruesa-y-plegable",
          "text": "Esterilla XXL de 190 x 66 cm y 10 mm, plegable en lugar de enrollable, según la ficha."
        },
        {
          "productSlug": "inufysoul-esterilla-de-yoga-antideslizante-plegable-de-tpe-reciclable",
          "text": "Esterilla plegable de TPE, descrita como no tóxica y sin olor."
        },
        {
          "productSlug": "jooeer-esterilla-de-yoga-de-viaje-1-5mm-espesor-esterilla-plegable-ant",
          "text": "Esterilla de viaje de 183 x 61 cm y 1,5 mm, fina y plegable."
        },
        {
          "productSlug": "nirvanashape-toalla-de-yoga-antideslizante",
          "text": "Toalla antideslizante con nódulos que la mantienen firme sobre la esterilla, según la ficha."
        }
      ],
      "sections": [
        {
          "heading": "Para casa: grosor y comodidad",
          "body": "Si practicas en el suelo de casa, el grosor importa para las rodillas y las manos. La ficha de la Yogati de 6 mm habla de amortiguar el contacto con suelos duros, y la FunLife es más gruesa, de 10 mm y 190 x 66 cm, y se pliega en lugar de enrollarse. Más grosor da más amortiguación, pero menos contacto con el suelo en posturas de equilibrio.",
          "productSlug": "yogati-esterilla-yoga-antideslizante-con-correa-esterilla-fitness-idea"
        },
        {
          "heading": "Material: TPE y plegables",
          "body": "La InufySoul se presenta como esterilla plegable de TPE no tóxica y sin olor. Las plegables se guardan más fácilmente en un armario; las enrolladas, en cambio, quedan más planas al extenderlas. Mira el material en la ficha si te molesta el olor del PVC.",
          "productSlug": "inufysoul-esterilla-de-yoga-antideslizante-plegable-de-tpe-reciclable"
        },
        {
          "heading": "Para viajar: fina y plegable",
          "body": "Una esterilla de viaje se pliega y cabe en la maleta. La Jooeer mide 183 x 61 cm con 1,5 mm de grosor, según la ficha, y la Lotuscrafts Arise Travel también se pliega. Son finas, así que pierden amortiguación: úsalas sobre una superficie blanda o como cubierta de otra esterilla.",
          "productSlug": "jooeer-esterilla-de-yoga-de-viaje-1-5mm-espesor-esterilla-plegable-ant"
        },
        {
          "heading": "Toalla antideslizante: agarre si sudas",
          "body": "La toalla de yoga se coloca sobre la esterilla y absorbe el sudor. La ficha de la NirvanaShape habla de nódulos que la mantienen firme, y la de la Amazon Basics, de una superficie texturizada para un mejor agarre. Es una buena solución si practicas yoga caliente o resbalas.",
          "productSlug": "nirvanashape-toalla-de-yoga-antideslizante"
        },
        {
          "heading": "Cómo decidir",
          "body": "Para casa, una esterilla de 6 mm es un punto de partida razonable; si necesitas más amortiguación, una más gruesa. Para viajar, una de 1,5 mm o una toalla. Si resbalas, la toalla antideslizante sobre la esterilla."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Una esterilla de grosor medio cubre la mayoría de usos en casa. La de viaje y la toalla son complementos. Muchos de estos modelos los vende un tercero en Amazon.es; revisa envío y devolución en cada ficha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Qué grosor de esterilla conviene?",
          "a": "Las fichas de esta guía van de 1,5 mm (viaje) a 10 mm (extragruesa); 6 mm es un punto medio habitual para practicar en casa."
        },
        {
          "q": "¿Para qué sirve la toalla de yoga?",
          "a": "Para dar agarre y absorber el sudor encima de la esterilla; las fichas hablan de superficies texturizadas o con nódulos."
        },
        {
          "q": "¿Esterilla enrollable o plegable?",
          "a": "La plegable se guarda mejor y se lleva a viajar; la enrollable queda más plana al extenderla."
        }
      ]
    },
  "porteria-de-futbol-plegable-para-ninos-jardin-como-elegir": {
      "intro": "Para jugar o entrenar al fútbol en el jardín, la terraza o el parque, una portería plegable es la compra más práctica. Cambian el tamaño, el número de porterías por set y la forma de montarlas. Estos datos son los de cada ficha de Amazon; los modelos no se han probado.",
      "quickPicks": [
        {
          "productSlug": "happy-jump-porteria-de-futbol-pop-up-plegable",
          "text": "Portería pop-up plegable de 5' x 3'6\", según la ficha más grande que la de 1 metro habitual."
        },
        {
          "productSlug": "umbro-porteria-de-futbol-50-x-44-x-44-cm-plegable-para-ninos-y-adultos",
          "text": "Portería de 50 x 44 x 44 cm, plegable, pensada para niños."
        },
        {
          "productSlug": "hudora-conjunto-de-2-porterias-de-futbol-plegables-i-set-de-porterias",
          "text": "Set de 2 porterías plegables, fáciles de llevar al jardín, parque o playa, según la ficha."
        },
        {
          "productSlug": "naycache-porteria-futbol-ninos-120x90-cm-juego-de-2-porterias-plegable",
          "text": "Juego de 2 porterías de 120 x 90 cm que se pliegan sin herramientas y caben en una bolsa."
        },
        {
          "productSlug": "hudora-porteria-de-futbol-pro-tect-240-gran-porteria-de-futbol-para-ni",
          "text": "Portería de montaje por clic, en 3 tamaños, según la ficha."
        }
      ],
      "sections": [
        {
          "heading": "Pop-up: rápidas de montar",
          "body": "Las porterías pop-up se despliegan solas y se recogen en un círculo plano. La Happy Jump se describe como de 5' x 3'6\", más grande que la portería de 1 metro habitual, y es plegable. Son cómodas para llevar al parque.",
          "productSlug": "happy-jump-porteria-de-futbol-pop-up-plegable"
        },
        {
          "heading": "Sets de dos porterías",
          "body": "Un set de dos permite jugar partidos en vez de solo tirar a puerta. La Hudora de dos porterías plegables se presenta como ideal para jardín, parque, patio o playa, y la Naycache de 120 x 90 cm, como un juego de dos que se pliega en segundos sin herramientas y cabe en su bolsa de transporte.",
          "productSlug": "hudora-conjunto-de-2-porterias-de-futbol-plegables-i-set-de-porterias"
        },
        {
          "heading": "Más grande y con montaje por clic",
          "body": "Para los niños mayores, la Hudora Pro Tect 240 es una portería de montaje por clic que, según la ficha, existe en 3 tamaños. Es más estable que las ligeras, pero también más voluminosa para guardar.",
          "productSlug": "hudora-porteria-de-futbol-pro-tect-240-gran-porteria-de-futbol-para-ni"
        },
        {
          "heading": "Con diana para practicar la puntería",
          "body": "La Kidodo tiene una cara abierta y otra con diana y zonas de tiro, para variar el juego.",
          "productSlug": "kidodo-porteria-de-futbol-para-ninos-plegable-y-portatil-con-diana-par"
        },
        {
          "heading": "Cómo decidir",
          "body": "Mide el espacio disponible, decide si quieres una o dos porterías y piensa dónde vas a guardarlas. Para niños pequeños, las pequeñas bastan; para entrenar con balón del número 5, mira un tamaño mayor. Y si juegas sobre hierba o césped, comprueba que la ficha incluya piquetas o sujeción."
        }
      ],
      "conclusionHeading": "Qué comprar",
      "conclusion": "Para el jardín, un set de dos porterías plegables es lo más versátil; para entrenar la puntería, una con diana. Varios modelos los vende un tercero en Amazon.es; revisa envío y devolución en la ficha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Qué tamaño de portería conviene para niños?",
          "a": "Depende de la edad y del espacio. Las fichas de la tienda van de 50 cm a más de 1,5 m de ancho; mira las medidas concretas antes de comprar."
        },
        {
          "q": "¿Una portería o dos?",
          "a": "Dos permiten jugar partidos; una sola vale para practicar tiros y paradas."
        },
        {
          "q": "¿Se pueden guardar fácilmente?",
          "a": "Las fichas indican que las plegables caben en una bolsa o se recogen a un tamaño compacto."
        }
      ]
    },
  "magnesio-bolsa-y-cepillo-para-escalada-boulder-que-comprar": {
      "intro": "Para empezar a hacer boulder o entrenar en rocódromo no hace falta mucho material: magnesio para el agarre, una bolsa donde llevarlo y un cepillo para limpiar las presas. Esta guía resume lo que dicen las fichas de Amazon de varios modelos de la tienda; no los hemos probado. No incluye cuerdas ni arneses, que conviene comprar con asesoramiento.",
      "quickPicks": [
        {
          "productSlug": "montalmo-bloques-de-magnesio-para-escalada-crossfit-calistenia-haltero",
          "text": "Bloques de carbonato de magnesio para escalada, crossfit, calistenia y halterofilia, según la ficha."
        },
        {
          "productSlug": "yacuna-magnesio-liquido-400ml-2",
          "text": "Magnesio líquido de 400 ml para entrenamientos de alta intensidad."
        },
        {
          "productSlug": "deuter-gravity-chalk-bag-i-bolsa-de-magnesio",
          "text": "Bolsa de magnesio con forro polar interior fino y ligero, según la ficha."
        },
        {
          "productSlug": "alpidex-bolsa-de-magnesio-con-3-x-chalk-ball-35-g-escalada-pink-power",
          "text": "Bolsa de magnesio con 3 bolas de magnesio de 35 g, según la ficha."
        },
        {
          "productSlug": "mammut-cepillo-boulder-de-la-marca",
          "text": "Cepillo de boulder con cerdas más largas al frente para alargar su vida útil."
        }
      ],
      "sections": [
        {
          "heading": "Magnesio: bloque, bolas o líquido",
          "body": "El magnesio seca las manos y mejora el agarre. Un bloque de carbonato de magnesio es lo más tradicional; la ficha de Montalmo lo presenta como puro, útil también para crossfit, calistenia y halterofilia. El magnesio líquido, como el Yacuna de 400 ml, se describe para entrenos de alta intensidad con adherencia extrema. Si entrenas en un rocódromo, pregunta qué tipo de magnesio admiten.",
          "productSlug": "montalmo-bloques-de-magnesio-para-escalada-crossfit-calistenia-haltero"
        },
        {
          "heading": "Bolsa de magnesio",
          "body": "La bolsa lleva el magnesio a la cintura. La Deuter Gravity Chalk Bag se presenta con forro polar interior fino y ligero, y la Alpidex trae la bolsa con 3 bolas de magnesio de 35 g, según su ficha.",
          "productSlug": "deuter-gravity-chalk-bag-i-bolsa-de-magnesio"
        },
        {
          "heading": "Cepillo para presas",
          "body": "Después de varios intentos, las presas se llenan de magnesio y de sudor; un cepillo las limpia. La ficha del cepillo Mammut destaca que las cerdas más largas al frente extienden la vida del cepillo. Un pack de bolsa, cepillo y accesorios, como el Igoera, evita comprar cada pieza por separado.",
          "productSlug": "mammut-cepillo-boulder-de-la-marca"
        },
        {
          "heading": "Cómo decidir",
          "body": "Para empezar, un bloque o bolas de magnesio, una bolsa y un cepillo bastan. Si entrenas en un rocódromo cubierto, mira antes qué tipo de magnesio admiten."
        }
      ],
      "conclusionHeading": "Qué comprar",
      "conclusion": "Magnesio, bolsa y cepillo son el kit básico de boulder. Varios de estos modelos los vende un tercero en Amazon.es; revisa envío y devolución en cada ficha. Para cuerdas, arneses o material de seguridad, consulta con tu rocódromo o un monitor.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Qué magnesio es mejor, bloque o líquido?",
          "a": "Depende del uso: el bloque es lo tradicional, y el líquido se presenta para entrenos intensos. Algunos rocódromos tienen preferencias; pregúntales."
        },
        {
          "q": "¿Para qué sirve el cepillo?",
          "a": "Para limpiar las presas de magnesio y suciedad, según las fichas."
        },
        {
          "q": "¿Hace falta bolsa de magnesio?",
          "a": "Es lo más cómodo para llevar el magnesio durante la escalada; las fichas ofrecen bolsas solas o con bolas."
        }
      ]
    },
  "gorro-de-natacion-de-silicona-como-elegir": {
      "intro": "Muchas piscinas piden gorro, y es lo primero que se compra para nadar con regularidad. La silicona es el material más habitual en las fichas del catálogo. Esta guía repasa cinco modelos según lo que dice su ficha de Amazon; no los hemos probado. Revisa en cada ficha las tallas y la edad recomendada.",
      "quickPicks": [
        {
          "productSlug": "arena-classic-silicone-gorro-de-natacion-unisex-gorro-de-natacion-para",
          "text": "Arena Classic de silicona: material suave y elástico, ajuste universal y borde reforzado, según la ficha."
        },
        {
          "productSlug": "speedo-unisex-plain-moulded-silicone-swimming-cap",
          "text": "Speedo Plain Moulded: diseño 3D ergonómico; la silicona no engancha ni tira del cabello, según la ficha."
        },
        {
          "productSlug": "speedo-unisex-gorro-de-natacion-para-pelo-largo",
          "text": "Speedo para pelo largo: con espacio extra para recoger el pelo, según la ficha."
        },
        {
          "productSlug": "lahtak-gorro-natacion-3d-silicona-con-proteccion-de-oidos-mujer-y-homb",
          "text": "Lahtak 3D con bolsillos para las orejas y sin látex, según la ficha."
        },
        {
          "productSlug": "arena-classic-silicone-junior-gorro-de-natacion-unisex-para-ninos-y-ni",
          "text": "Arena Classic Junior: la versión para jóvenes nadadores, según la ficha."
        }
      ],
      "sections": [
        {
          "heading": "El gorro básico de silicona",
          "body": "El Arena Classic se describe como un gorro de silicona de material suave, duradero y elástico, con ajuste universal y un borde reforzado. El Speedo Plain Moulded tiene un diseño 3D ergonómico y, según su ficha, la silicona no engancha ni tira del cabello y ayuda a proteger el pelo del cloro. Ambos sirven para sesiones habituales de natación.",
          "productSlug": "arena-classic-silicone-gorro-de-natacion-unisex-gorro-de-natacion-para"
        },
        {
          "heading": "Si tienes el pelo largo",
          "body": "La ficha del Speedo para pelo largo explica que tiene espacio extra para meter el pelo sin perder la forma hidrodinámica, que es de silicona ligera y libre de látex, y que es fácil de poner y quitar sin enganchar el pelo.",
          "productSlug": "speedo-unisex-gorro-de-natacion-para-pelo-largo"
        },
        {
          "heading": "Con bolsillos para las orejas",
          "body": "El Lahtak 3D es de una sola pieza, sin costuras. Según su ficha, los bolsillos cubren las orejas y ayudan a que entre menos agua en los oídos. Para colocarlo, la ficha recomienda ponerlo desde la frente, meter cada oreja en su bolsillo y sacar el aire.",
          "productSlug": "lahtak-gorro-natacion-3d-silicona-con-proteccion-de-oidos-mujer-y-homb"
        },
        {
          "heading": "Para niños y jóvenes",
          "body": "El Arena Classic Junior es la versión para jóvenes nadadores del Arena Classic, con la misma silicona suave y ajuste universal, según la ficha. Comprueba la edad recomendada antes de comprar.",
          "productSlug": "arena-classic-silicone-junior-gorro-de-natacion-unisex-para-ninos-y-ni"
        },
        {
          "heading": "Qué mirar antes de comprar",
          "body": "Fíjate en la talla o el ajuste, en si el gorro está libre de látex si hay alergia, en el espacio para el pelo largo y en si la piscina pide algún tipo concreto. Aclara el gorro con agua dulce tras cada uso; la ficha de cada modelo puede dar más pautas de cuidado."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Para empezar basta un gorro de silicona sencillo; si tienes el pelo largo o quieres cubrir las orejas, hay modelos pensados para eso. Algunos de estos productos los vende un tercero en Amazon.es; revisa envío y devolución en cada ficha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Silicona o látex?",
          "a": "Las fichas de estos modelos son de silicona; algunas indican que están libres de látex, útil si hay alergia."
        },
        {
          "q": "¿Hace falta gorro en la piscina?",
          "a": "Muchas piscinas lo exigen. Consulta las normas de la tuya."
        },
        {
          "q": "¿Sirve un gorro de adulto para un niño?",
          "a": "Mejor uno de talla junior; la ficha indica la edad recomendada."
        }
      ]
    },
  "cinturon-de-running-con-botella-que-elegir": {
      "intro": "Para salidas largas hace falta llevar móvil, llaves y agua sin que nada rebote en la cintura. Hay tres soluciones habituales: cinturones con bolsillos, cinturones con botella blanda incluida y botellas blandas sueltas. Esta guía repasa seis productos según sus fichas de Amazon; no los hemos probado. Revisa en cada ficha las tallas y las medidas.",
      "quickPicks": [
        {
          "productSlug": "marloar-cinturon-running-con-soft-flask-250-ml-incluido-2",
          "text": "Cinturón Marloar con 3 bolsillos y soft flask de 250 ml incluida, según la ficha."
        },
        {
          "productSlug": "salomon-pulse-cinturon-unisexo-trail-running-senderismo-mtb-ajuste-2",
          "text": "Salomon Pulse: riñonera minimalista con dos bolsillos elásticos para botellas de 500 ml, según la ficha."
        },
        {
          "productSlug": "hanker-rinonera-running-unisex-con-cinturon-porta-movil-geles-y-llaves",
          "text": "Riñonera Hanker con compartimento trasero para botellas de hasta 500 ml, según la ficha."
        },
        {
          "productSlug": "compressport-free-belt-cinturon-para-correr-ciclismo-y-escalada-m-l",
          "text": "Compressport Free Belt: cinturón ultraligero y sin costuras, según la ficha."
        },
        {
          "productSlug": "shapeheart-soft-flask-running-300-ml-botella-blanda-plegable-sin-bpa",
          "text": "Shapeheart Soft Flask de 300 ml, que pesa 30 g vacía, según la ficha."
        },
        {
          "productSlug": "aonijie-2-unidades-170-250-ml-botellas-para-running-senderismo-maratho",
          "text": "Aonijie: dos botellas plegables de 170 y 250 ml, de 33 g, según la ficha."
        }
      ],
      "sections": [
        {
          "heading": "Cinturón con botella incluida",
          "body": "Si quieres una solución cerrada, el cinturón de Marloar trae, según su ficha, dos bolsillos delanteros para móvil, llaves o tarjetas, un bolsillo trasero amplio y una soft flask de 250 ml. Se presenta como una alternativa a la mochila para running y trail.",
          "productSlug": "marloar-cinturon-running-con-soft-flask-250-ml-incluido-2"
        },
        {
          "heading": "Riñonera para botellas de 500 ml",
          "body": "La Salomon Pulse es, según su ficha, una riñonera minimalista de tejido ligero y elástico en 4 direcciones, con dos bolsillos horizontales para botellas de 500 ml. La Hanker tiene un compartimento trasero para botellas de hasta 500 ml y compartimentos para móvil, llaves y geles.",
          "productSlug": "salomon-pulse-cinturon-unisexo-trail-running-senderismo-mtb-ajuste-2"
        },
        {
          "heading": "Cinturón sin botella",
          "body": "Si solo necesitas llevar el móvil y las llaves, el Compressport Free Belt se describe como ultraligero y sin costuras, con un compartimento alrededor de la cintura y bolsillos estructurados para que no se muevan ni giren.",
          "productSlug": "compressport-free-belt-cinturon-para-correr-ciclismo-y-escalada-m-l"
        },
        {
          "heading": "Botellas blandas sueltas",
          "body": "Una soft flask se encoge al beber y se guarda plegada. La Shapeheart tiene 300 ml, pesa 30 g vacía y, según su ficha, ocupa 7 x 19 cm plegada. El pack de Aonijie son dos botellas de 170 y 250 ml de 33 g, que según su ficha caben en la mayoría de chalecos, cinturones o bolsillos de mochila.",
          "productSlug": "shapeheart-soft-flask-running-300-ml-botella-blanda-plegable-sin-bpa"
        },
        {
          "heading": "Qué mirar antes de comprar",
          "body": "Mide el contorno de cintura y compara con la talla de la ficha. Comprueba la capacidad de los bolsillos para tu móvil, si la botella entra en el bolsillo (por ejemplo, de 500 ml) y si se ofrece cinturón con botella o solo cinturón. Prueba en casa con las llaves y el móvil para ver si rebota."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Para un primer cinturón, uno con botella incluida resuelve de golpe la hidratación; la riñonera con bolsillos para 500 ml da más margen para distancias largas. Algunos de estos productos los vende un tercero en Amazon.es; revisa envío y devolución en cada ficha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Riñonera o cinturón con botella?",
          "a": "La riñonera lleva más cosas; el cinturón con botella es más compacto. Depende de la distancia y de lo que quieras llevar."
        },
        {
          "q": "¿Qué es una soft flask?",
          "a": "Una botella blanda y plegable que se encoge al beber, según las fichas."
        },
        {
          "q": "¿Rebotan estos cinturones?",
          "a": "Las fichas hablan de ajuste firme y poco rebote, pero depende de la talla y de lo que lleves dentro."
        }
      ]
    },
  "zapatillas-kiprun-carretera-que-elegir": {
    "intro": "Kiprun es la marca de running de Decathlon y su gama de carretera se reparte en cuatro familias: Kipride para el día a día, Kipride Max con más amortiguación, Kipstorm para entrenar rápido y Kipcore WP para el asfalto mojado. Esta guía resume quince modelos según su ficha en decathlon.es, leída el 27 y el 28/12/2026; no los hemos probado. Los pesos de la ficha se dan en una talla concreta o sin indicarla, así que no son comparables entre sí si las tallas difieren.",
    "quickPicks": [
      {
        "productSlug": "kiprun-kipride-zapatillas-running-hombre",
        "text": "Kipride hombre: espuma Fastech, drop de 6 mm y 243 g en talla 42, según la ficha."
      },
      {
        "productSlug": "kiprun-kipride-zapatillas-running-mujer",
        "text": "Kipride mujer: la misma familia, con 202 g en talla 38, según la ficha."
      },
      {
        "productSlug": "kiprun-kipride-max-zapatillas-running-mujer",
        "text": "Kipride Max mujer: espuma Softech+ con un 69 % de retorno de energía y 226 g en talla 38, según la ficha."
      },
      {
        "productSlug": "kiprun-kipride-max-zapatillas-running-hombre",
        "text": "Kipride Max hombre: 271 g en talla 42 y la misma espuma Softech+, según la ficha."
      },
      {
        "productSlug": "kiprun-kipstorm-tempo-zapatillas-running-mujer",
        "text": "Kipstorm Tempo mujer: espuma Fastech+, drop de 8 mm y 190 g en talla 38, según la ficha."
      },
      {
        "productSlug": "kiprun-kipstorm-challenger-zapatillas-running-placa-carbono-hombre",
        "text": "Kipstorm Challenger hombre: placa de carbono y 195 g en talla 42, según la ficha."
      },
      {
        "productSlug": "kiprun-kipcore-wp-zapatillas-running-hombre",
        "text": "Kipcore WP hombre: repelente al agua y 295 g en talla 42, según la ficha."
      },
      {
        "productSlug": "kiprun-kipstorm-pro-zapatillas-running-placa-carbono-hombre",
        "text": "Kipstorm Pro hombre: suela de carbono, drop de 5 mm y 169 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipstorm-elite-zapatillas-running-placa-carbono-hombre",
        "text": "Kipstorm Elite hombre: placa de carbono, espuma Fastech+ y 215 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipstorm-interval-zapatillas-running-mujer",
        "text": "Kipstorm Interval mujer: sin carbono y drop de 6 mm, con 124 g en las especificaciones de la ficha."
      },
      {
        "productSlug": "kiprun-kipstorm-challenger-zapatillas-running-placa-carbono-mujer",
        "text": "Kipstorm Challenger mujer: placa de carbono y 182 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipride-max-2-zapatillas-running-mujer",
        "text": "Kipride Max 2 mujer: espuma Softech+ y caña e-mesh, con 226 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipride-gravel-zapatillas-carretera-trail-hombre",
        "text": "Kipride Gravel hombre: para pasar de la carretera a los senderos, con 258 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipride-gravel-zapatillas-carretera-trail-mujer",
        "text": "Kipride Gravel mujer: la misma idea mixta, con 214 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipride-wr-zapatillas-running-repelentes-agua-hombre",
        "text": "Kipride WR hombre: repelente al agua, visibilidad de 360° y 280 g según la ficha."
      }
    ],
    "sections": [
      {
        "heading": "Kipride: para el día a día",
        "body": "La ficha presenta la Kipride como una zapatilla cómoda, amortiguadora y ligera para todas las sesiones diarias. Usa espuma Fastech, tiene un drop de 6 mm, amortiguación máxima, cordones y plantilla extraíble. En hombre pesa 243 g en talla 42 y en mujer 202 g en talla 38; las tallas de mujer van del 36 al 42 el día de la comprobación.",
        "productSlug": "kiprun-kipride-zapatillas-running-hombre"
      },
      {
        "heading": "Kipride Max: más amortiguación",
        "body": "La Max usa espuma Softech+, que según la ficha devuelve un 69 % de la energía, y añade mesh ventilado, lengüeta 3D knit y cuello reforzado. El drop sigue en 6 mm. Pesa 226 g en talla 38 (mujer) y 271 g en talla 42 (hombre).",
        "productSlug": "kiprun-kipride-max-zapatillas-running-mujer"
      },
      {
        "heading": "Kipstorm Tempo: entrenamientos rápidos",
        "body": "La Kipstorm Tempo de mujer lleva espuma Fastech+ y suela CMEVA ultraligera, con drop de 8 mm. La ficha la describe como un diseño minimalista para entrenamientos rápidos y le asigna máximo dinamismo; pesa 190 g en talla 38. La versión de hombre que miramos no tenía botón de compra el día de la comprobación, por eso no está en esta guía.",
        "productSlug": "kiprun-kipstorm-tempo-zapatillas-running-mujer"
      },
      {
        "heading": "Kipstorm Challenger: con placa de carbono",
        "body": "La Challenger es el modelo con placa de carbono de esta lista. La ficha destaca la espuma Fastech+ por el retorno de energía y una amortiguación pensada para distintas distancias en carretera. Pesa 195 g en talla 42 y tiene un drop de 8 mm.",
        "productSlug": "kiprun-kipstorm-challenger-zapatillas-running-placa-carbono-hombre"
      },
      {
        "heading": "Kipcore WP: asfalto mojado",
        "body": "La Kipcore WP es repelente al agua, con espuma Softech y una suela diseñada para agarrar en asfalto mojado. Tiene un drop de 8 mm, dinamismo regular y pesa 295 g en talla 42, el modelo más pesado de la lista. La ficha indica que es repelente, no impermeable.",
        "productSlug": "kiprun-kipcore-wp-zapatillas-running-hombre"
      },
      {
        "heading": "Kipstorm Pro y Elite: competición con carbono",
        "body": "La Kipstorm Pro es, según la ficha, la zapatilla para marcar récord entre los 5 km y la media maratón: suela de carbono, drop de 5 mm y 169 g. La Elite, con placa de carbono y espuma Fastech+, apunta a distancias de media maratón y maratón, con máximo dinamismo, drop de 5 mm y 215 g.",
        "productSlug": "kiprun-kipstorm-pro-zapatillas-running-placa-carbono-hombre"
      },
      {
        "heading": "Kipstorm Interval y Challenger mujer",
        "body": "La Interval de mujer es la opción sin carbono de la familia para series y sesiones fraccionadas, con drop de 6 mm. La ficha da 124 g en las especificaciones y 149 g en talla 42 en la descripción, así que conviene fijarse en qué talla se mide. La Challenger de mujer lleva placa de carbono, drop de 6 mm y 182 g.",
        "productSlug": "kiprun-kipstorm-interval-zapatillas-running-mujer"
      },
      {
        "heading": "Kipride Max 2: la amortiguación más generosa",
        "body": "Según la ficha, la Max 2 de mujer ofrece la amortiguación más generosa de Kiprun, con espuma Softech+ y una caña e-mesh ultrasuave que busca confort y sujeción. Tiene drop de 6 mm, no lleva carbono y pesa 226 g.",
        "productSlug": "kiprun-kipride-max-2-zapatillas-running-mujer"
      },
      {
        "heading": "Kipride Gravel y WR: salir del asfalto y de la lluvia",
        "body": "La Kipride Gravel está pensada para pasar de la carretera a los senderos: 258 g en hombre y 214 g en mujer, con drop de 6 mm. La Kipride WR es repelente al agua y añade visibilidad de 360° para correr con lluvia, viento y poca luz; pesa 280 g y la ficha no la da por impermeable.",
        "productSlug": "kiprun-kipride-gravel-zapatillas-carretera-trail-hombre"
      },
      {
        "heading": "Qué mirar antes de comprar",
        "body": "Compara el drop y la amortiguación que declara cada ficha con lo que ya usas, porque cambiar mucho de uno a otro puede notarse. No compares pesos de tallas distintas. Revisa la guía de tallas de Decathlon y las tallas disponibles, que cambian con el stock. En la ficha, Decathlon indica 2 años de garantía y un plazo de devolución ampliado para sus marcas propias. Si tienes molestias o una pisada particular, consulta a un podólogo."
      }
    ],
    "conclusionHeading": "Qué elegir",
    "conclusion": "Para rodar a diario, la Kipride es el punto de partida de la gama; si buscas más amortiguación, la Kipride Max o la Max 2. Las Kipstorm están pensadas para ir rápido: la Interval y la Tempo sin carbono, la Challenger, la Elite y la Pro con carbono. Para el asfalto mojado, la Kipcore WP o la Kipride WR, y para salir del asfalto, la Kipride Gravel. Todas se compran en Decathlon; revisa talla y stock en la ficha.",
    "faqsHeading": "Preguntas frecuentes",
    "faqs": [
      {
        "q": "¿Qué significa el drop?",
        "a": "Es la diferencia de altura entre el talón y la punta de la zapatilla. Estas fichas indican 6 mm en la Kipride, 5 mm en la Kipstorm Pro y Elite, 6 mm en la Interval y la Challenger de mujer, y 8 mm en la Tempo y la Kipcore."
      },
      {
        "q": "¿Las Kipride y las Kipride Max son lo mismo?",
        "a": "No. Según las fichas, la Max usa espuma Softech+ y la Kipride usa Fastech; ambas tienen drop de 6 mm."
      },
      {
        "q": "¿Alguna es impermeable?",
        "a": "Ninguna. La Kipcore WP y la Kipride WR son repelentes al agua, y el resto figura como no impermeable en la ficha."
      }
    ]
  },
  "zapatillas-kiprun-trail-que-elegir": {
    "intro": "Kiprun, la marca de running de Decathlon, divide su trail en dos familias: Kipsummit, de iniciación, y Kipclimb, con más agarre para terreno técnico. Cada una tiene una versión Max con más amortiguación. Esta guía resume seis modelos según su ficha en decathlon.es, leída el 28/12/2026; no los hemos probado. La ficha da el peso sin indicar la talla, así que las diferencias entre hombre y mujer pueden deberse a la talla de referencia.",
    "quickPicks": [
      {
        "productSlug": "kiprun-kipsummit-zapatillas-trail-running-hombre",
        "text": "Kipsummit hombre: tacos de 4 mm, drop de 6 mm y 298 g, según la ficha."
      },
      {
        "productSlug": "kiprun-kipsummit-zapatillas-trail-running-mujer",
        "text": "Kipsummit mujer: la misma familia, con 245 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipclimb-zapatillas-trail-running-hombre",
        "text": "Kipclimb hombre: espuma Shiftech+ y tacos de 5 mm, con 298 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipclimb-zapatillas-trail-running-mujer",
        "text": "Kipclimb mujer: tacos de 5 mm y 245 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipclimb-max-zapatillas-trail-running-hombre",
        "text": "Kipclimb Max hombre: inserto Fastech, drop de 4 mm y 315 g según la ficha."
      },
      {
        "productSlug": "kiprun-kipsummit-max-zapatillas-trail-running-hombre",
        "text": "Kipsummit Max hombre: suela Vibram y espuma Fastech+, con 268 g según la ficha."
      }
    ],
    "sections": [
      {
        "heading": "Kipsummit: para empezar en trail",
        "body": "La ficha la presenta como una zapatilla de iniciación a perfeccionamiento. Lleva una espuma suave que absorbe impactos, tacos de 4 mm, una suela pensada para agarrar en varios terrenos y un protector integrado contra los golpes del camino. El drop es de 6 mm y no es impermeable. La versión de hombre pesa 298 g y la de mujer 245 g.",
        "productSlug": "kiprun-kipsummit-zapatillas-trail-running-hombre"
      },
      {
        "heading": "Kipclimb: más agarre en terreno técnico",
        "body": "La Kipclimb sube a tacos de 5 mm, que la ficha asocia a un agarre máximo en terrenos técnicos, y usa espuma Shiftech+ con una amortiguación que busca sujetar el pie para moverse con precisión. Añade un protector reforzado contra piedras y rocas. Mantiene el drop de 6 mm y los mismos pesos que la Kipsummit: 298 g en hombre y 245 g en mujer.",
        "productSlug": "kiprun-kipclimb-zapatillas-trail-running-hombre"
      },
      {
        "heading": "Kipclimb Max: drop de 4 mm",
        "body": "La versión Max combina la espuma Shiftech+ con un inserto Fastech para dar dinamismo. Es la única de la lista con drop de 4 mm, por debajo de los 6 mm del resto, y la más pesada, con 315 g. Conserva los tacos de 5 mm y el protector reforzado.",
        "productSlug": "kiprun-kipclimb-max-zapatillas-trail-running-hombre"
      },
      {
        "heading": "Kipsummit Max: suela Vibram",
        "body": "La Kipsummit Max destaca, según la ficha, por la máxima absorción de impactos, el confort del cuello y la lengüeta, la espuma reactiva Fastech+ y una suela Vibram para la estabilidad. Tiene drop de 6 mm y pesa 268 g.",
        "productSlug": "kiprun-kipsummit-max-zapatillas-trail-running-hombre"
      },
      {
        "heading": "Qué mirar antes de comprar",
        "body": "Piensa en el terreno que pisas más: caminos y pistas piden menos taco que sendas técnicas con piedra suelta. Compara el drop con el de las zapatillas que ya usas, porque pasar de 4 a 6 mm o al revés se nota. Ninguna de estas fichas indica que sea impermeable. Revisa la guía de tallas de Decathlon y las tallas disponibles, que cambian con el stock. Si tienes molestias o una pisada particular, consulta a un podólogo."
      }
    ],
    "conclusionHeading": "Qué elegir",
    "conclusion": "Para empezar en trail con caminos y pistas, la Kipsummit es el punto de partida de la gama. Si vas a pisar terreno técnico, la Kipclimb ofrece tacos más largos. Las versiones Max son para quien quiere más amortiguación: la Kipsummit Max con suela Vibram y la Kipclimb Max con drop de 4 mm. Todas se compran en Decathlon; revisa talla y stock en la ficha.",
    "faqsHeading": "Preguntas frecuentes",
    "faqs": [
      {
        "q": "¿Qué diferencia hay entre Kipsummit y Kipclimb?",
        "a": "Según las fichas, la Kipsummit lleva tacos de 4 mm y la Kipclimb de 5 mm, y cada una usa una espuma distinta: una espuma suave en la primera y Shiftech+ en la segunda."
      },
      {
        "q": "¿Son impermeables?",
        "a": "Ninguna. Las seis fichas figuran como no impermeables."
      },
      {
        "q": "¿Alguna lleva placa de carbono?",
        "a": "No. Las seis figuran sin placa de carbono en la ficha."
      }
    ]
  },
  "ropa-running-invierno-pantalones-leggings-kiprun": {
    "intro": "Con frío o lluvia, lo que más cambia al correr es la parte de abajo: un pantalón que corte el viento y el agua, o unos leggings que abriguen sin estorbar. Esta guía repasa seis prendas Kiprun, la marca de running de Decathlon, según su ficha en decathlon.es leída el 28/12/2026; no las hemos probado. La mayoría de fichas no indican el peso, así que no lo usamos para comparar.",
    "quickPicks": [
      {
        "productSlug": "kiprun-run-900-rain-pantalon-running-trail-impermeable-hombre",
        "text": "Run 900 Rain hombre: pantalón impermeable con 10 000 Schmerber y bolsillo cerrado, según la ficha."
      },
      {
        "productSlug": "kiprun-pantalon-trail-running-impermeable-mujer",
        "text": "Pantalón impermeable de trail mujer: también 10 000 Schmerber y bolsillo cerrado, según la ficha."
      },
      {
        "productSlug": "kiprun-run-100-warm-leggings-running-calidos-mujer",
        "text": "Run 100 Warm mujer: tejido cepillado y stretch para el frío, con dos bolsillos ocultos, según la ficha."
      },
      {
        "productSlug": "kiprun-run-500-warm-leggings-running-calidos-mujer",
        "text": "Run 500 Warm mujer: cuatro bolsillos y forro, con calidez y sujeción según la ficha."
      },
      {
        "productSlug": "kiprun-run-flow-leggings-running-mujer",
        "text": "Run Flow mujer: tres bolsillos, uno con cremallera y dos en el muslo, según la ficha."
      },
      {
        "productSlug": "kiprun-run-100-dry-pantalon-running-transpirable-hombre",
        "text": "Run 100 Dry hombre: pantalón largo con tres bolsillos y 270 g, según la ficha."
      }
    ],
    "sections": [
      {
        "heading": "Pantalones para la lluvia",
        "body": "El Run 900 Rain de hombre y el pantalón de trail de mujer comparten planteamiento: tejido de poliéster con membrana de poliuretano, 10 000 Schmerber, un bolsillo cerrado, corte regular y cintura con cordón. La ficha los presenta como impermeables y cortavientos, aunque en las especificaciones figuran como resistentes al agua; conviene tenerlo en cuenta si esperas temporal fuerte.",
        "productSlug": "kiprun-run-900-rain-pantalon-running-trail-impermeable-hombre"
      },
      {
        "heading": "Leggings para el frío",
        "body": "La Run 100 Warm usa un tejido cepillado suave y stretch, con dos bolsillos ocultos para llaves o teléfono; es de poliéster (91 %) y elastano (9 %). La Run 500 Warm sube a cuatro bolsillos, uno con cremallera, y añade forro; la ficha habla de calidez, confort y sujeción con libertad de movimientos.",
        "productSlug": "kiprun-run-100-warm-leggings-running-calidos-mujer"
      },
      {
        "heading": "Run Flow: bolsillos para el teléfono",
        "body": "Los Run Flow destacan por los tres bolsillos: uno con cremallera detrás y dos en el muslo para el teléfono y las llaves. La ficha los sitúa en clima templado y no en frío intenso. El texto habla de talle alto y las especificaciones de cintura baja, así que revisa la guía de tallas y las fotos antes de elegir.",
        "productSlug": "kiprun-run-flow-leggings-running-mujer"
      },
      {
        "heading": "Run 100 Dry: pantalón largo de uso general",
        "body": "La ficha lo describe como un pantalón que da la sensación de llevar uno corto, con libertad de movimientos y algo de abrigo. Tiene tres bolsillos, uno con cremallera, corte recto y cintura normal, y pesa 270 g sin que la ficha indique la talla. No es impermeable ni cortavientos.",
        "productSlug": "kiprun-run-100-dry-pantalon-running-transpirable-hombre"
      },
      {
        "heading": "Qué mirar antes de comprar",
        "body": "Decide primero contra qué te quieres proteger: lluvia y viento piden membrana; frío seco, tejido cepillado o forro. Revisa los bolsillos si corres con el teléfono. Consulta la guía de tallas de Decathlon y las tallas disponibles, que cambian con el stock. Para salir de noche, mira también la guía de visibilidad y material."
      }
    ],
    "conclusionHeading": "Qué elegir",
    "conclusion": "Para correr con lluvia, el Run 900 Rain en hombre o el pantalón de trail en mujer. Para el frío, la Run 100 Warm como opción sencilla y la Run 500 Warm si quieres más bolsillos y forro. Run Flow es para clima templado y llevar el teléfono, y el Run 100 Dry para un pantalón largo de uso general. Todas se compran en Decathlon; revisa talla y stock en la ficha.",
    "faqsHeading": "Preguntas frecuentes",
    "faqs": [
      {
        "q": "¿Qué son los Schmerber?",
        "a": "Es la unidad con la que se indica la columna de agua de un tejido: cuanto mayor es la cifra, más presión de agua aguanta. Los dos pantalones de lluvia de esta guía indican 10 000 Schmerber."
      },
      {
        "q": "¿Los leggings Warm son para temperaturas muy bajas?",
        "a": "La ficha de la Run 100 Warm los orienta a correr con frío y la de la Run 500 Warm habla de calidez. Ninguna ficha da un rango de temperaturas."
      },
      {
        "q": "¿Hay versión de hombre y de mujer?",
        "a": "En estas fichas, los leggings son de mujer, el Run 900 Rain y el Run 100 Dry son de hombre, y el pantalón de trail impermeable es de mujer."
      }
    ]
  },
  "capas-running-frio-viento-lluvia-kiprun": {
    "intro": "Para correr en invierno rara vez hace falta una sola prenda: una capa que corte el viento o la lluvia, otra que abrigue el tronco y algo para las manos. Esta guía repasa seis prendas de Kiprun, la marca de running de Decathlon, según su ficha en decathlon.es leída el 28/12/2026; no las hemos probado. Las fichas no indican el peso, así que no lo usamos para comparar.",
    "quickPicks": [
      {
        "productSlug": "kiprun-run-100-chaqueta-impermeable-running-hombre",
        "text": "Run 100 hombre: chaqueta con capucha y 5000 Schmerber para correr bajo la lluvia, según la ficha."
      },
      {
        "productSlug": "kiprun-run-100-rain-chaqueta-impermeable-running-mujer",
        "text": "Run 100 Rain mujer: 5000 Schmerber y espalda de malla para ventilar, según la ficha."
      },
      {
        "productSlug": "kiprun-run-100-wind-chaqueta-cortavientos-running-mujer",
        "text": "Run 100 Wind mujer: cortavientos ultraligera y repelente al agua, según la ficha."
      },
      {
        "productSlug": "kiprun-run-100-chaqueta-cortavientos-running-trail-hombre",
        "text": "Run 100 cortavientos hombre: capucha, dos bolsillos y zonas reflectantes, según la ficha."
      },
      {
        "productSlug": "kiprun-sm-500-run-warm-chaleco-calido-running-mujer",
        "text": "SM 500 Run Warm mujer: chaleco con guata, cortavientos y tres bolsillos, según la ficha."
      },
      {
        "productSlug": "kiprun-warm-100-v2-guantes-running-tactiles",
        "text": "Warm 100 v2: guantes táctiles para tiempo fresco y frío, según la ficha."
      }
    ],
    "sections": [
      {
        "heading": "Chaquetas para la lluvia",
        "body": "La Run 100 de hombre y la Run 100 Rain de mujer indican 5000 Schmerber y llevan capucha, bolsillo con cremallera, efecto cortavientos y largo hasta la cadera. La de hombre añade un sistema de ventilación y la de mujer una espalda de malla. En las especificaciones de ambas figuran como resistentes al agua, no como impermeables, algo a tener en cuenta si esperas temporal prolongado.",
        "productSlug": "kiprun-run-100-chaqueta-impermeable-running-hombre"
      },
      {
        "heading": "Cortavientos para días de aire",
        "body": "La Run 100 Wind de mujer bloquea el viento frío y evacúa el sudor por las zonas de aireación; la ficha la describe como ultraligera y repelente al agua. La Run 100 de hombre es cortavientos con capucha no desmontable, cremallera completa, dos bolsillos y zonas reflectantes, pero no es impermeable. Ninguna de las dos está pensada como chaqueta de lluvia.",
        "productSlug": "kiprun-run-100-wind-chaqueta-cortavientos-running-mujer"
      },
      {
        "heading": "Chaleco SM 500 Run Warm",
        "body": "Para el frío o el entretiempo, la ficha propone este chaleco de mujer con tejido cortavientos y forro de guata. Es sin mangas, con cuello con cremallera, tres bolsillos con cremallera y zonas reflectantes; no es impermeable ni lleva capucha. Como no tiene mangas, se combina bien con una camiseta térmica debajo.",
        "productSlug": "kiprun-sm-500-run-warm-chaleco-calido-running-mujer"
      },
      {
        "heading": "Guantes Warm 100 v2",
        "body": "La ficha los presenta como guantes de running para hombre y mujer, táctiles para usar el móvil sin quitárselos, de poliéster y elastano y para tiempo fresco y frío. Se ajustan con una doble banda elástica. Revisa la guía de tallas, que va por talla de mano.",
        "productSlug": "kiprun-warm-100-v2-guantes-running-tactiles"
      },
      {
        "heading": "Qué mirar antes de comprar",
        "body": "Define contra qué quieres protegerte: la lluvia pide una chaqueta con columna de agua, el viento un cortavientos y el frío seco una capa con guata o forro. Mira los bolsillos si llevas teléfono y llaves, y las zonas reflectantes si sales de noche. Revisa la guía de tallas de Decathlon y las tallas disponibles, que cambian con el stock. Si buscas pantalones y leggings para el frío, tienes la guía de ropa de invierno."
      }
    ],
    "conclusionHeading": "Qué elegir",
    "conclusion": "Para la lluvia, la Run 100 en hombre o la Run 100 Rain en mujer. Para el viento, la Run 100 Wind de mujer o el cortavientos Run 100 de hombre. Si lo que te pesa es el frío sin lluvia, el chaleco SM 500 Run Warm y unos guantes Warm 100 v2 son una opción económica según sus fichas. Todas se compran en Decathlon; revisa talla y stock en la ficha.",
    "faqsHeading": "Preguntas frecuentes",
    "faqs": [
      {
        "q": "¿Cortavientos e impermeable son lo mismo?",
        "a": "No. Según las fichas, el cortavientos frena el aire y las chaquetas de lluvia añaden una membrana con columna de agua. Las dos chaquetas de lluvia de esta guía indican 5000 Schmerber."
      },
      {
        "q": "¿Alguna chaqueta es totalmente impermeable?",
        "a": "En las especificaciones, las dos chaquetas de lluvia figuran como resistentes al agua, y la Run 100 Wind como repelente al agua. La del hombre cortavientos no es impermeable."
      },
      {
        "q": "¿Los guantes valen para hombre y mujer?",
        "a": "Sí. La ficha de los Warm 100 v2 los indica para adultos, hombres y mujeres; elige la talla con la guía de tallas."
      }
    ]
  },
  "camisetas-pantalones-cortos-running-kiprun-que-elegir": {
    "intro": "La camiseta y el pantalón se eligen sobre todo por la temperatura. Esta guía repasa cinco prendas de Kiprun, la marca de running de Decathlon, según su ficha en decathlon.es leída el 28/12/2026; no las hemos probado. Solo la camiseta Run 500 Dry de mujer indica peso (128 g en talla M), así que no comparamos por peso.",
    "quickPicks": [
      {
        "productSlug": "kiprun-run-500-dry-camiseta-running-mujer",
        "text": "Run 500 Dry mujer: manga corta con espalda microperforada, para tiempo cálido, según la ficha."
      },
      {
        "productSlug": "kiprun-run-500-camiseta-manga-larga-sin-costuras-hombre",
        "text": "Run 500 hombre: manga larga sin costuras laterales para 10 a 20 °C, según la ficha."
      },
      {
        "productSlug": "kiprun-run-flow-camiseta-termica-media-cremallera-mujer",
        "text": "Run Flow mujer: tejido polar con confort térmico de 1 a 10 °C, según la ficha."
      },
      {
        "productSlug": "kiprun-run-500-dry-pantalon-corto-running-trail-mujer",
        "text": "Run 500 Dry mujer: pantalón corto con forro integrado y 4 bolsillos, según la ficha."
      },
      {
        "productSlug": "kiprun-run-essentials-pantalon-corto-running-hombre",
        "text": "Run Essentials hombre: pantalón corto ligero con bolsillo para smartphone y llaves, según la ficha."
      }
    ],
    "sections": [
      {
        "heading": "Camiseta para tiempo cálido",
        "body": "La Run 500 Dry de mujer es de manga corta y cuello redondo, con corte amplio y la espalda algo más larga. Según la ficha, la espalda es microperforada para ventilar y el tejido (84 % poliéster, 16 % elastano) evacúa el sudor y seca rápido. No lleva bolsillo.",
        "productSlug": "kiprun-run-500-dry-camiseta-running-mujer"
      },
      {
        "heading": "Camisetas de manga larga para fresco y frío",
        "body": "Para 10 a 20 °C, la Run 500 de hombre de manga larga no lleva costuras laterales, lo que según la ficha reduce las irritaciones (77 % poliéster, 23 % poliamida). Más abajo en el termómetro, la Run Flow de mujer es de tejido polar con media cremallera, aberturas para los pulgares y ventana para el reloj, con confort térmico probado de 1 a 10 °C según la ficha. Ninguna es impermeable; para lluvia o viento mira la guía de capas.",
        "productSlug": "kiprun-run-flow-camiseta-termica-media-cremallera-mujer"
      },
      {
        "heading": "Pantalones cortos",
        "body": "La Run 500 Dry de mujer lleva forro integrado, 4 bolsillos (con uno de nutrición y otros para llaves y teléfono) y cintura ajustable con cordón; la ficha la da para tiempo cálido, running y trail. La Run Essentials de hombre es de poliéster, llega a medio muslo, tiene cintura elástica con cordón y dos bolsillos, uno de ellos con cremallera, para smartphone y llaves.",
        "productSlug": "kiprun-run-essentials-pantalon-corto-running-hombre"
      },
      {
        "heading": "Qué mirar antes de comprar",
        "body": "Ajusta la capa a la temperatura de tus salidas y no a la del termómetro al salir de casa, porque en carrera se pasa calor. Si llevas el móvil, comprueba que el pantalón tiene bolsillo cerrado. Revisa la guía de tallas de Decathlon y las tallas disponibles, que cambian con el stock. Para pantalones largos y mallas, tienes la guía de ropa de invierno."
      }
    ],
    "conclusionHeading": "Qué elegir",
    "conclusion": "Para el calor, la Run 500 Dry de mujer o el pantalón corto que mejor encaje con los bolsillos que necesites. Para el fresco, la Run 500 de manga larga en hombre; para el frío, la Run Flow en mujer. Todas se compran en Decathlon; revisa talla y stock en la ficha.",
    "faqsHeading": "Preguntas frecuentes",
    "faqs": [
      {
        "q": "¿Qué camiseta Kiprun de esta guía abriga más?",
        "a": "Según las fichas, la Run Flow de mujer: tejido polar con confort térmico probado de 1 a 10 °C. La Run 500 de manga larga de hombre está pensada para 10 a 20 °C."
      },
      {
        "q": "¿Alguna de estas prendas es impermeable?",
        "a": "No. Las fichas de las camisetas indican que no son impermeables y la del pantalón Run Essentials también. Para lluvia está la guía de capas."
      },
      {
        "q": "¿Qué pantalón corto lleva bolsillo para el móvil?",
        "a": "Los dos. La ficha del Run Essentials menciona bolsillo para smartphone y llaves, y el Run 500 Dry de mujer indica bolsillos para llaves y teléfono."
      }
    ]
  },
  "calcetines-running-chaleco-trail-kiprun-que-elegir": {
    "intro": "Los calcetines y el chaleco de hidratación son de lo poco que se lleva siempre pegado al cuerpo. Esta guía recoge cinco productos de Kiprun, la marca de running de Decathlon, según su ficha en decathlon.es leída el 28/12/2026; no los hemos probado. Solo el chaleco Proteam indica peso, 150 g en talla M.",
    "quickPicks": [
      {
        "productSlug": "kiprun-run-900-calcetines-running-5-dedos",
        "text": "Run 900 de 5 dedos: cada dedo va separado para limitar rozaduras, según la ficha."
      },
      {
        "productSlug": "kiprun-900-calcetines-compresion-running",
        "text": "Compresión 900: hasta la rodilla, sin costuras y con marca de pie izquierdo y derecho."
      },
      {
        "productSlug": "kiprun-500-calcetines-compresion-running",
        "text": "Compresión 500: la misma idea, con 8 % de elastano frente al 16 % del 900."
      },
      {
        "productSlug": "kiprun-core-lote-2-calcetines-running-gruesos",
        "text": "Core gruesos: lote de 2 pares de grosor medio hasta mitad de la pantorrilla."
      },
      {
        "productSlug": "kiprun-proteam-5l-mochila-chaleco-trail-running",
        "text": "Proteam 5 L: chaleco de competición de 12 bolsillos, 150 g en talla M."
      }
    ],
    "sections": [
      {
        "heading": "Calcetines de 5 dedos",
        "body": "La ficha del Run 900 los describe como calcetines que se adaptan al pie para evitar rozaduras entre los dedos. Son de poliamida (96 %) y elastano (4 %), sin costuras, de caña media y con una tira elástica a media altura. Se venden por unidad, y como cualquier calcetín de 5 dedos conviene probarlos con tiempo antes de una carrera larga.",
        "productSlug": "kiprun-run-900-calcetines-running-5-dedos"
      },
      {
        "heading": "Calcetines de compresión",
        "body": "El 900 y el 500 comparten ficha casi palabra por palabra: hasta la rodilla, sin costuras, hilo específico para limitar rozaduras y evacuación del sudor. El 900 lleva 16 % de elastano y el 500, 8 %. Decathlon dice que comprimir la pantorrilla mejora el flujo sanguíneo y el rendimiento; es una afirmación del fabricante que no hemos comprobado. Elige la talla con la guía de Decathlon, porque la compresión depende del ajuste.",
        "productSlug": "kiprun-900-calcetines-compresion-running"
      },
      {
        "heading": "Calcetines gruesos para el día a día",
        "body": "El lote Core trae dos pares de grosor medio con rizo fino en las zonas que lo necesitan, ventilación en el empeine y refuerzo en talón y dedos. La ficha los indica para iniciación y todos los niveles; llegan a mitad de la pantorrilla.",
        "productSlug": "kiprun-core-lote-2-calcetines-running-gruesos"
      },
      {
        "heading": "Chaleco de trail Proteam 5 L",
        "body": "Según la ficha es un chaleco de competición de 5 litros con 12 bolsillos, silbato, dos correas pectorales y dos bolsillos para botellas blandas de 500 ml. Pesa 150 g en talla M y no es impermeable. Los bidones y la bolsa de agua no se incluyen. La ficha da dos cifras de agua: 1 l en las especificaciones y 1,5 l (2 o 3 bidones) en las características, así que confirma la capacidad al elegir. Si buscas zapatillas para usarlo, tienes la guía de trail.",
        "productSlug": "kiprun-proteam-5l-mochila-chaleco-trail-running"
      },
      {
        "heading": "Qué mirar antes de comprar",
        "body": "Decide primero si necesitas calcetines para rodar a diario o para competir, y no compres compresión solo por la etiqueta. En el chaleco, prueba la talla con lo que vayas a llevar encima, porque la ficha lo da como un corte ajustado. Revisa siempre las tallas disponibles, que cambian con el stock."
      }
    ],
    "conclusionHeading": "Qué elegir",
    "conclusion": "Para el día a día, el lote Core. Si te rozan los dedos, los Run 900 de 5 dedos. La compresión es opcional y la ficha no demuestra sus efectos. Para trail de competición, el Proteam 5 L es el único chaleco de esta guía; revisa talla y stock en Decathlon.",
    "faqsHeading": "Preguntas frecuentes",
    "faqs": [
      {
        "q": "¿Qué diferencia hay entre los calcetines de compresión 900 y 500?",
        "a": "Según las fichas, el 900 lleva 84 % de poliamida y 16 % de elastano, y el 500 un 92 % y 8 %. El 500 indica además que tiene elástico. Las dos fichas dan el mismo texto sobre la compresión."
      },
      {
        "q": "¿El chaleco Proteam incluye bidones?",
        "a": "No. La ficha indica que ni las botellas blandas ni la bolsa de agua están incluidas."
      },
      {
        "q": "¿Cuánto pesa el chaleco Proteam 5 L?",
        "a": "150 g en talla M según la ficha de Decathlon."
      }
    ]
  },
  "guantes-cinturon-halterofilia-domyos-que-elegir": {
    "intro": "Para levantar peso con comodidad hay dos accesorios habituales: guantes que protejan la palma y un cinturón que dé apoyo a la zona lumbar. Esta guía recoge cuatro productos de Domyos, la marca de fitness de Decathlon: un cinturón de halterofilia y tres guantes de musculación de medio dedo, según su ficha en decathlon.es leída el 28/12/2026. No los hemos probado y las fichas no indican peso.",
    "quickPicks": [
      {
        "productSlug": "domyos-cinturon-halterofilia-hebilla-seguridad",
        "text": "Cinturón de halterofilia: protección lumbar, tira autoadherente y hebilla de seguridad de liberación rápida."
      },
      {
        "productSlug": "domyos-guantes-musculacion-negros-resistentes",
        "text": "Guantes resistentes: medio dedo, palma reforzada con espuma y resistencia a la abrasión según Decathlon."
      },
      {
        "productSlug": "domyos-guantes-musculacion-transpirables-mesh",
        "text": "Guantes transpirables: dorso de malla calada para ventilar, con palma reforzada."
      },
      {
        "productSlug": "domyos-guantes-musculacion-sujecion-muneca",
        "text": "Guantes con muñequera: banda ajustable en la muñeca además de la palma reforzada."
      }
    ],
    "sections": [
      {
        "heading": "Cinturón de halterofilia con hebilla de seguridad",
        "body": "La ficha lo describe como un cinturón con faja abdominal y lumbar que da estabilidad al tronco, con ajuste rápido mediante tira autoadherente y una hebilla de seguridad que sujeta con carga y se libera con rapidez. Lleva espuma de EVA, velcro de poliamida y tejido de poliéster, y la ficha lo indica para todos los niveles. Decathlon vende el modelo en otros colores. La ficha no da peso ni anchura, y un cinturón no sustituye a una buena técnica de levantamiento.",
        "productSlug": "domyos-cinturon-halterofilia-hebilla-seguridad"
      },
      {
        "heading": "Guantes resistentes de medio dedo",
        "body": "Son guantes de medio dedo con la palma reforzada con espuma, antideslizantes y transpirables, con cierre de tira autoadherente. La resistencia a la abrasión la respalda Decathlon con una prueba de 20 evaluadores durante 4 a 6 semanas; es un dato del fabricante que no hemos comprobado. La ficha habla de palma de tacto de ante, pero la composición indica poliéster, así que conviene tomar el texto con cautela.",
        "productSlug": "domyos-guantes-musculacion-negros-resistentes"
      },
      {
        "heading": "Guantes con dorso de malla",
        "body": "Comparten la palma reforzada con espuma y el cierre autoadherente, y añaden un dorso de malla calada pensado para ventilar. La ficha los plantea para evitar ampollas y sudor al levantar peso. La nota de 4/5 que menciona viene de una prueba de Decathlon; no la hemos verificado. Dorso de 83 % poliéster y 17 % elastano.",
        "productSlug": "domyos-guantes-musculacion-transpirables-mesh"
      },
      {
        "heading": "Guantes con sujeción de muñeca",
        "body": "Añaden una banda ajustable en la muñeca, pensada para protegerla, hecha de 65 % algodón y 35 % poliéster. La palma es de poliéster con refuerzo de espuma, y Decathlon cita seis semanas de pruebas con 20 atletas para la resistencia a la abrasión. Igual que en el otro modelo, el texto menciona palma de ante y la composición indica poliéster. La banda no sustituye a una buena técnica.",
        "productSlug": "domyos-guantes-musculacion-sujecion-muneca"
      },
      {
        "heading": "Qué mirar antes de comprar",
        "body": "Los tres guantes son de medio dedo, así que no protegen los dedos. Elige la talla con la guía de Decathlon, tanto en guantes como en cinturón, y revisa las tallas disponibles, que cambian con el stock. Si dudas entre modelos, decide primero si te importa más la ventilación o la sujeción de la muñeca."
      }
    ],
    "conclusionHeading": "Qué elegir",
    "conclusion": "Si solo quieres proteger la palma, los guantes resistentes son la opción base de esta guía. Si entrenas con mucho sudor, los de dorso de malla; si notas la muñeca cargada, los de banda. El cinturón es un accesorio aparte: tiene sentido con cargas altas y no sustituye a la técnica. Revisa talla y stock en Decathlon.",
    "faqsHeading": "Preguntas frecuentes",
    "faqs": [
      {
        "q": "¿Qué diferencia hay entre los tres guantes Domyos?",
        "a": "Según las fichas, los tres son de medio dedo con palma reforzada con espuma y cierre autoadherente. Uno tiene dorso de malla calada, otro lleva banda de sujeción de muñeca y el tercero es el modelo base resistente."
      },
      {
        "q": "¿Los guantes protegen los dedos?",
        "a": "No. Son de medio dedo, de modo que los dedos quedan al descubierto."
      },
      {
        "q": "¿Cuánto pesa el cinturón de halterofilia?",
        "a": "La ficha de Decathlon no indica el peso ni la anchura."
      }
    ]
  },
  "ropa-fitness-domyos-leggings-sudadera-camiseta-que-elegir": {
    "intro": "La ropa de entrenamiento básica se decide por tejido, corte y bolsillos más que por la marca. Esta guía repasa diecisiete prendas de Domyos, la marca de fitness de Decathlon, según su ficha en decathlon.es leída el 28/12/2026 (las cinco últimas, el 29/12/2026): prendas de mujer (leggings, pirata, mallas, short, jogger, pantalón de yoga y dos crop-tops), un sujetador para pole dance y prendas de hombre (camiseta, manga larga, sudadera, short y cuatro pantalones). No las hemos probado; tres fichas indican el peso del tejido: la camiseta (110 g/m²), el pantalón Fitness Collection (157 g/m²) y el de chándal Essentials (305 g/m²).",
    "quickPicks": [
      {
        "productSlug": "domyos-leggings-algodon-mujer-corte-recto-bajos-ajustables",
        "text": "Leggings de algodón: 92 % algodón y 8 % elastano, cintura con cordón y tobillos ajustables."
      },
      {
        "productSlug": "domyos-leggings-pirata-algodon-mujer-2-bolsillos",
        "text": "Pirata 3/4: corte con pinzas en el vientre y 2 bolsillos laterales."
      },
      {
        "productSlug": "domyos-short-fitness-2-en-1-mujer-negro",
        "text": "Short 2 en 1: mallas integradas contra transparencias y rozaduras, sin bolsillos."
      },
      {
        "productSlug": "domyos-sujetador-deportivo-pole-dance-espalda-abierta-mujer",
        "text": "Sujetador de sujeción alta: pensado para pole dance, con espalda abierta y relleno extraíble."
      },
      {
        "productSlug": "domyos-camiseta-fitness-manga-corta-poliester-hombre-negra",
        "text": "Camiseta de poliéster: tejido ligero de 110 g/m² que evacua el sudor."
      },
      {
        "productSlug": "domyos-sudadera-capucha-calida-hombre-negra",
        "text": "Sudadera con capucha: calidez moderada, bolsillo y sin cremallera."
      },
      {
        "productSlug": "domyos-pantalon-jogger-calido-hombre-negro",
        "text": "Jogger cálido: punto extensible, 2 bolsillos y cintura con cordón."
      },
      {
        "productSlug": "domyos-mallas-fitness-largas-mujer-bolsillo-lateral",
        "text": "Mallas largas: bolsillo lateral para llaves o móvil, de poliéster y elastano."
      },
      {
        "productSlug": "domyos-pantalon-jogger-algodon-recto-mujer-negro",
        "text": "Jogger de mujer: 88 % algodón, 2 bolsillos y cintura elástica."
      },
      {
        "productSlug": "domyos-short-fitness-520-chandal-hombre-negro",
        "text": "Short 520 de hombre: algodón, cintura con cordón y 2 bolsillos, uno con cremallera."
      },
      {
        "productSlug": "domyos-camiseta-fitness-manga-larga-algodon-hombre-negra",
        "text": "Camiseta de manga larga: 100 % algodón, calidez ligera para el calentamiento."
      },
      {
        "productSlug": "domyos-pantalon-yoga-algodon-suave-mujer-negro",
        "text": "Pantalón de yoga: 92 % algodón, cintura con vuelta y sin bolsillos."
      },
      {
        "productSlug": "domyos-crop-top-musculacion-sin-costuras-mujer-azul-petroleo",
        "text": "Crop-top de manga corta: 57 % poliamida, corte slim y cuello redondo."
      },
      {
        "productSlug": "domyos-crop-top-musculacion-manga-larga-mujer-rojo-rosa",
        "text": "Crop-top de manga larga: 58 % poliamida, elástico y transpirable según la ficha."
      },
      {
        "productSlug": "domyos-pantalon-jogger-slim-fitness-hombre-azul-oscuro",
        "text": "Jogger de polialgodón: 3 bolsillos, uno con cremallera, y cintura con cordón."
      },
      {
        "productSlug": "domyos-pantalon-fitness-collection-hombre-negro-transpirable",
        "text": "Fitness Collection: tejido ligero de 157 g/m², 91 % poliéster y 2 bolsillos."
      },
      {
        "productSlug": "domyos-pantalon-chandal-essentials-algodon-hombre-negro",
        "text": "Chándal Essentials: French Terry de 305 g/m², 3 bolsillos y cintura con cordón."
      }
    ],
    "sections": [
      {
        "heading": "Leggings de algodón para entrenar",
        "body": "Los leggings rectos son de 92 % algodón y 8 % elastano, con cintura de cordón y bajos ajustables al tobillo; la ficha habla de una tela que evacua el sudor. La ficha contradice su propio apartado de bolsillos (sin bolsillos en el número, bolsillo para llaves en el detalle), así que mira las fotos. El pirata es 3/4, con corte de pinzas y 2 bolsillos laterales; sus características hablan de 70 % de algodón y la composición del tejido principal dice 52,8 %, por lo que conviene fiarse de la composición.",
        "productSlug": "domyos-leggings-algodon-mujer-corte-recto-bajos-ajustables"
      },
      {
        "heading": "Short 2 en 1 y sujetador",
        "body": "El short lleva mallas integradas, cintura baja elástica y tejido de poliéster y elastano de secado rápido. No tiene bolsillos y la ficha avisa de que no es apto durante el embarazo. El sujetador es un top de sujeción alta con espalda abierta, relleno extraíble y mesh en la parte delantera, y la ficha lo plantea para pole dance; sus tirantes no son ajustables. Si buscas un sujetador para otro deporte, esta ficha no lo recomienda para ello.",
        "productSlug": "domyos-short-fitness-2-en-1-mujer-negro"
      },
      {
        "heading": "Camiseta, sudadera y jogger de hombre",
        "body": "La camiseta es de 100 % poliéster y 110 g/m², sin protección anti-UV. La sudadera, con capucha y bolsillo y sin cremallera, mezcla 41 % algodón y 59 % poliéster y da una calidez moderada. El jogger, de punto, comparte esa composición, lleva 2 bolsillos (uno con cremallera) y no es impermeable ni cortavientos. En la sudadera y el jogger, el apartado de material dice poliéster pero la composición incluye algodón.",
        "productSlug": "domyos-camiseta-fitness-manga-corta-poliester-hombre-negra"
      },
      {
        "heading": "Más prendas: mallas, jogger, short, manga larga y yoga",
        "body": "Las mallas largas llevan un bolsillo lateral y son de 89 % poliéster; su texto habla de cintura de tiro alto pero las especificaciones dicen cintura baja. El jogger de mujer es de 88 % algodón con 2 bolsillos y cintura elástica. El short 520 de hombre, de 76 % algodón, tiene cintura con cordón y 2 bolsillos, uno con cremallera. La camiseta de manga larga es de 100 % algodón y la ficha la plantea para calentamientos y uso ocasional. El pantalón de yoga es de 92 % algodón de agricultura ecológica, con cintura con vuelta y sin bolsillos, y también mezcla «cintura alta» en el texto con «cintura baja» en la ficha técnica.",
        "productSlug": "domyos-mallas-fitness-largas-mujer-bolsillo-lateral"
      },
      {
        "heading": "Crop-tops y pantalones de hombre",
        "body": "Los dos crop-tops son de poliamida, poliéster y elastano (57 % y 58 % de poliamida), con corte slim, cuello redondo y sin bolsillo; uno es de manga corta y el otro de manga larga, y ambos se plantean para nivel perfeccionamiento y experto. En el de manga corta, el apartado de material dice poliéster aunque la poliamida es la fibra mayoritaria. Entre los pantalones de hombre, el jogger de polialgodón (41 % algodón) tiene 3 bolsillos, uno con cremallera, y su nombre habla de corte slim aunque las especificaciones indican regular. El Fitness Collection es de 91 % poliéster, con tejido de 157 g/m² y 2 bolsillos. El de chándal Essentials usa French Terry de 305 g/m² con 50 % de algodón, 3 bolsillos y ventilación baja según la ficha; su nombre habla de corte recto y las especificaciones indican slim y regular.",
        "productSlug": "domyos-crop-top-musculacion-sin-costuras-mujer-azul-petroleo"
      },
      {
        "heading": "Qué mirar antes de comprar",
        "body": "Compara siempre la composición con el texto de la ficha y decide qué tejido prefieres según el uso. Elige la talla con la guía de Decathlon y revisa las tallas disponibles, que cambian con el stock."
      }
    ],
    "conclusionHeading": "Qué elegir",
    "conclusion": "Para entrenar con mucho sudor, la camiseta de poliéster y el short 2 en 1. Para el día a día o antes y después de la sesión, los leggings de algodón, la sudadera y el jogger. El sujetador es una prenda específica de pole dance. Para entretiempo, el pantalón de French Terry de 305 g/m²; para algo ligero, el Fitness Collection de 157 g/m². Revisa talla y stock en Decathlon.",
    "faqsHeading": "Preguntas frecuentes",
    "faqs": [
      {
        "q": "¿Los leggings rectos tienen bolsillos?",
        "a": "La ficha se contradice: el número de bolsillos dice sin bolsillos y el detalle menciona un bolsillo para llaves. Conviene mirar las fotos del producto."
      },
      {
        "q": "¿De qué están hechos la sudadera y el jogger?",
        "a": "Según las fichas, el tejido principal es 41 % algodón y 59 % poliéster en ambos."
      },
      {
        "q": "¿Cuánto pesa el tejido de los pantalones de hombre?",
        "a": "Solo dos fichas lo indican: el Fitness Collection, 157 g/m², y el pantalón de chándal Essentials, de French Terry, 305 g/m². El jogger de polialgodón no da el peso."
      },
      {
        "q": "¿El sujetador sirve para otros deportes?",
        "a": "La ficha lo describe como diseñado especialmente para pole dance y no lo plantea para otros usos."
      }
    ]
  },
  "red-de-rebote-y-conos-para-entrenar-futbol-solo": {
      "intro": "Entrenar pase, control y conducción sin compañeros es posible con poco material: una red de rebote que devuelve el balón, unos conos para marcar recorridos y, si hay espacio, una escalera de agilidad. Esta guía repasa siete productos del catálogo según sus fichas de Amazon; no los hemos probado. Revisa las medidas en cada ficha y el espacio disponible.",
      "quickPicks": [
        {
          "productSlug": "homcom-red-de-rebote-futbol-plegable-5-angulos-ajustables-96x80x96-cm",
          "text": "HOMCOM: red de rebote plegable de 5 ángulos, de hierro con red de PE y 4 estacas, según la ficha."
        },
        {
          "productSlug": "quickplay-red-de-reboteador-de-futbol-1-5-x-1-m-multideporte-con-aplic",
          "text": "Quickplay Spot de 1,5 x 1 m, con tecnología Flexi-Post que absorbe el impacto, según la ficha."
        },
        {
          "productSlug": "wayout-sports-red-de-rebote-ajustable-para-futbol",
          "text": "Wayout Sports: red de 100 x 100 x 72 cm con ángulo ajustable, según la ficha."
        },
        {
          "productSlug": "racetex-reboteador-de-futbol-con-diseno-robusto",
          "text": "Racetex: reboteador totalmente ajustable para pase, control y remate, según la ficha."
        },
        {
          "productSlug": "jonami-20uds-conos-entrenamiento-futbol-marcadores-slalom-accesorios-d",
          "text": "Jonami: 20 conos de PE apilables para interior y exterior, según la ficha."
        },
        {
          "productSlug": "vfandv-juego-de-conos-de-futbol-50-piezas-conos-entrenamiento-conos-de",
          "text": "VFANDV: 50 conos planos de 19 cm de diámetro con bolsa de malla, según la ficha."
        },
        {
          "productSlug": "surpop-juego-de-entrenamiento-de-escalera-de-agilidad-de-6-m-con-conos",
          "text": "Surpop: escalera de coordinación de 6 m con 12 peldaños y 12 platos marcadores, según la ficha."
        }
      ],
      "sections": [
        {
          "heading": "Red de rebote",
          "body": "Una red de rebote devuelve el balón y permite practicar pases y controles solo. La HOMCOM se describe con marco de hierro, red de PE resistente a la intemperie y 4 estacas, con 5 ángulos ajustables. La Wayout Sports mide 100 x 100 x 72 cm y permite configurar el ángulo del rebote, según su ficha. La Quickplay Spot, de 1,5 x 1 m, lleva Flexi-Post para absorber el impacto, y la Racetex es un reboteador ajustable para pase, control y remate.",
          "productSlug": "homcom-red-de-rebote-futbol-plegable-5-angulos-ajustables-96x80x96-cm"
        },
        {
          "heading": "Conos para marcar recorridos",
          "body": "Los conos sirven para slalom, conducciones y zonas de juego. El set Jonami trae 20 conos de PE apilables y de colores. El de VFANDV incluye 50 conos planos de 19 cm de diámetro y 5 cm de altura, con bolsa de malla y soporte, según su ficha.",
          "productSlug": "jonami-20uds-conos-entrenamiento-futbol-marcadores-slalom-accesorios-d"
        },
        {
          "heading": "Escalera de agilidad",
          "body": "Si hay espacio, la escalera de coordinación de Surpop mide 6 m, tiene 12 peldaños fijos de 42 cm de ancho e incluye 12 platos marcadores, según la ficha; sirve para fútbol y otros deportes.",
          "productSlug": "surpop-juego-de-entrenamiento-de-escalera-de-agilidad-de-6-m-con-conos"
        },
        {
          "heading": "Qué mirar antes de comprar",
          "body": "Mide el espacio donde vas a montarla, comprueba si la red se ancla al suelo (hay modelos con estacas) y si se pliega para guardarla. Para los conos, elige el número que vayas a usar y un material apto para exterior. Si entrenan niños, revisa la edad indicada en la ficha."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Para empezar, una red de rebote y unos 20 conos dan para trabajar pase, control y conducción. La escalera de agilidad es un extra si tienes espacio. Algunos de estos productos los vende un tercero en Amazon.es; revisa envío y devolución en cada ficha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Para qué sirve una red de rebote?",
          "a": "Para devolver el balón y practicar pase, control y remate sin compañero, según las fichas."
        },
        {
          "q": "¿Cuántos conos hacen falta?",
          "a": "Con unos 20 se monta un slalom; los sets de 50 sirven para circuitos más largos."
        },
        {
          "q": "¿Se pueden usar en interior?",
          "a": "Los conos de Jonami se describen como aptos para interior y exterior; para las redes, comprueba cada ficha."
        }
      ]
    },
  "bolsa-para-esterilla-de-yoga-que-elegir": {
      "intro": "Una bolsa para la esterilla evita llevarla enrollada bajo el brazo y, según el modelo, deja sitio para la toalla, la botella o el móvil. Esta guía describe cinco bolsas del catálogo según sus fichas de Amazon; no las hemos probado. Antes de comprar, mide tu esterilla enrollada y compárala con las medidas de la ficha.",
      "quickPicks": [
        {
          "productSlug": "alomejor-bolsa-yoga-ligera-red-malla-nailon-30x70cm-esterilla-transpor",
          "text": "Alomejor: bolsa ligera de malla de nailon de 30 x 70 cm con cierre de cordón y correa ajustable, según la ficha."
        },
        {
          "productSlug": "thermikoa-bolsa-para-esterilla-de-yoga",
          "text": "Thermikoa: bolsa de 70 x 30 cm con bolsillo exterior para móvil, llaves o cartera, según la ficha."
        },
        {
          "productSlug": "sportsnew-bolsa-esterilla-yoga-con-compartimento-humedo-funda-esterill",
          "text": "Sportsnew: bolsa con cierre de cremallera completa, compartimento húmedo inferior y bolsillos laterales, según la ficha."
        },
        {
          "productSlug": "doja-barcelona-bolsa-esterilla-yoga-grande-xxl-mochila-yoga-de-diseno",
          "text": "DOJA Barcelona: bolsa XXL de poliéster con asas y correa de hombro ajustable, según la ficha."
        },
        {
          "productSlug": "gonex-bolsa-esterilla-yoga-para-mujer-funda-esterilla-gimnasio-pilates",
          "text": "Gonex: bolsa de lona de algodón con frontal desplegable y varios bolsillos, según la ficha."
        }
      ],
      "sections": [
        {
          "heading": "Bolsa de malla, la opción ligera",
          "body": "La bolsa de Alomejor es de malla de nailon, mide 30 x 70 cm, se cierra con cordón y lleva una correa ajustable, según su ficha. La malla deja respirar la esterilla. Solo está pensada para llevarla, sin bolsillos para más cosas.",
          "productSlug": "alomejor-bolsa-yoga-ligera-red-malla-nailon-30x70cm-esterilla-transpor"
        },
        {
          "heading": "Bolsa con bolsillo para lo pequeño",
          "body": "La Thermikoa mide 70 x 30 cm y lleva un compartimento exterior para el móvil, las llaves o la cartera, según su ficha. La propia ficha avisa de que si la esterilla es muy gruesa conviene comprobar antes el diámetro enrollado.",
          "productSlug": "thermikoa-bolsa-para-esterilla-de-yoga"
        },
        {
          "heading": "Mochila con compartimento húmedo",
          "body": "La bolsa de Sportsnew se cierra con cremallera completa y, según su ficha, tiene un compartimento húmedo separado en la parte inferior para toallas o ropa mojada, además de bolsillo para la botella y bolsillo lateral con cremallera.",
          "productSlug": "sportsnew-bolsa-esterilla-yoga-con-compartimento-humedo-funda-esterill"
        },
        {
          "heading": "Bolsas grandes de tela",
          "body": "La DOJA Barcelona es de poliéster, con asas y correa de hombro ajustable, y se presenta con espacio para la esterilla y accesorios. La Gonex es de lona de algodón y su frontal se puede desplegar para meter la esterilla con más facilidad, según su ficha.",
          "productSlug": "doja-barcelona-bolsa-esterilla-yoga-grande-xxl-mochila-yoga-de-diseno"
        },
        {
          "heading": "Qué mirar antes de comprar",
          "body": "Enrolla la esterilla y mide su largo y su diámetro: las esterillas gruesas no siempre caben en bolsas estrechas. Decide si quieres solo una funda o una bolsa con bolsillos y compartimento húmedo, y si prefieres asas, correa de hombro o mochila. Las cinco bolsas las venden terceros en Amazon.es, así que conviene revisar envío y devoluciones."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Para ir ligero basta una funda de malla. Si llevas toalla o ropa para después de la clase, sirve más una bolsa con compartimentos. Con una esterilla gruesa, la medida del diámetro es lo que decide.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Cómo sé si mi esterilla cabe en la bolsa?",
          "a": "Enrolla la esterilla, mide su largo y su diámetro y compáralos con las medidas de la ficha."
        },
        {
          "q": "¿Qué bolsa lleva compartimento para la ropa mojada?",
          "a": "La de Sportsnew, según su ficha."
        },
        {
          "q": "¿Sirven para esterillas de pilates?",
          "a": "Algunas fichas las mencionan para yoga y pilates; comprueba la medida de tu esterilla."
        }
      ]
    },
  "botella-blanda-soft-flask-para-correr-que-elegir": {
      "intro": "Una botella blanda se comprime a medida que bebes, ocupa poco cuando está vacía y bota menos que una botella rígida en el cinturón. Esta guía describe cuatro modelos del catálogo según sus fichas de Amazon; no los hemos probado. Antes de comprar, mira la capacidad, si se puede llevar en tu cinturón o chaleco y cómo se bebe.",
      "quickPicks": [
        {
          "productSlug": "aonijie-2-unidades-170-250-ml-botellas-para-running-senderismo-maratho",
          "text": "Aonijie: pack de 2 botellas plegables de 170/250 ml, de unos 33 g, de cuello ancho y compatibles con chalecos, según la ficha."
        },
        {
          "productSlug": "triwonder-botella-de-agua-deportiva-plegable-soft-flask-250ml-2-piezas",
          "text": "Triwonder: soft flask de 250 ml en pack de 2, de TPU libre de BPA y PVC, según la ficha."
        },
        {
          "productSlug": "shapeheart-soft-flask-running-300-ml-botella-blanda-plegable-sin-bpa",
          "text": "Shapeheart: 300 ml y unos 30 g vacía, con válvula que se cierra sola y cinta de mano, según la ficha."
        },
        {
          "productSlug": "ph-pro-heat-botella-plegable-de-agua",
          "text": "Ph Pro Heat: pack de 2 botellas plegables de 500 ml libres de BPA, según la ficha."
        }
      ],
      "sections": [
        {
          "heading": "Para carreras cortas: 170 a 300 ml",
          "body": "El pack de Aonijie incluye dos botellas plegables de 170/250 ml que pesan unos 33 g, con cuello ancho para llenarlas con facilidad y compatibles con la mayoría de chalecos de hidratación, cinturones o bolsillos de mochila, según su ficha. La Shapeheart tiene 300 ml, pesa unos 30 g vacía y se bebe apretando la válvula con los dientes, que luego se cierra sola; la ficha menciona una cinta de mano para sujetarla.",
          "productSlug": "aonijie-2-unidades-170-250-ml-botellas-para-running-senderismo-maratho"
        },
        {
          "heading": "Botellas en pack de dos",
          "body": "La Triwonder viene en pack de 2 de 250 ml, de TPU libre de BPA y PVC, según su ficha, que indica que se puede beber con pajita directamente. Llevar dos botellas permite repartir el peso en el cinturón o el chaleco.",
          "productSlug": "triwonder-botella-de-agua-deportiva-plegable-soft-flask-250ml-2-piezas"
        },
        {
          "heading": "Para salidas largas: 500 ml",
          "body": "El pack de Ph Pro Heat incluye dos botellas plegables de 500 ml libres de BPA, según su ficha, que las presenta pensadas para entrenamientos y competiciones. Con más capacidad, pesan más cuando van llenas.",
          "productSlug": "ph-pro-heat-botella-plegable-de-agua"
        },
        {
          "heading": "Qué mirar antes de comprar",
          "body": "Mira cuánta agua necesitas para tu salida y si la botella cabe en tu cinturón o chaleco: mide el hueco antes de comprar. Comprueba la boquilla (válvula o pajita), la boca de llenado y si es fácil de limpiar. Las cuatro las venden terceros en Amazon.es, así que conviene revisar envío y devoluciones. Para salidas largas o con calor, las recomendaciones de hidratación deben ser las de tu médico o tu entrenador."
        }
      ],
      "conclusionHeading": "Qué elegir",
      "conclusion": "Para salidas cortas basta una botella de 170 a 300 ml. Si sales más tiempo, mira las de 500 ml o lleva dos. Lo que decide es que quepa en tu cinturón o chaleco y que sea fácil de beber en marcha.",
      "faqsHeading": "Preguntas frecuentes",
      "faqs": [
        {
          "q": "¿Qué ventaja tiene una botella blanda frente a una rígida?",
          "a": "Según las fichas, se comprime al beber y se pliega cuando está vacía, así que bota menos y ocupa menos."
        },
        {
          "q": "¿Qué capacidad elijo?",
          "a": "Depende de la duración de tu salida; las fichas van de 170 a 500 ml."
        },
        {
          "q": "¿Cómo se limpian?",
          "a": "Mira las indicaciones de cada ficha; el cuello ancho facilita llenarla y limpiarla."
        }
      ]
    },
};

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const content = articleContent[slug];
  const relatedProducts = post.relatedProducts?.map((s) => getProductBySlug(s)).filter((p) => p && !p.unavailable) ?? [];
  const relatedPosts = post.relatedPosts?.map((s) => getPostBySlug(s)).filter(Boolean) ?? [];
  const toc = [
    ...(content?.quickPicks ? [{ id: "recomendaciones", label: "Recomendaciones rápidas" }] : []),
    ...(content?.sections.map((sec) => ({ id: anchorId(sec.heading), label: sec.heading })) ?? []),
    ...(content?.comparison ? [{ id: "comparativa", label: content.comparisonHeading || "Comparativa" }] : []),
    ...(content?.plan ? [{ id: "plan", label: "Plan de entrenamiento" }] : []),
    ...(content ? [{ id: "conclusion", label: content.conclusionHeading || "Conclusión" }] : []),
    ...(relatedProducts.length > 0 ? [{ id: "productos", label: "Productos mencionados" }] : []),
    ...(content?.faqs && content.faqs.length > 0 ? [{ id: "faqs", label: content.faqsHeading || "Preguntas frecuentes" }] : []),
  ];
  const promo = pickPromo(slug);
  const promoHref = promoUrl(promo, "fitnessfacil.es", slug);
  const sidebarProducts = relatedProducts.map((p) => p && ({ slug: p.slug, name: p.name, href: `/tienda/${p.categorySlug}/${p.slug}`, image: productImage(p) })).filter(Boolean) as { slug: string; name: string; href: string; image?: string }[];
  const relatedSlugs = new Set([post.slug, ...relatedPosts.map((p) => p!.slug)]);
  // Ventana circular desde la posición del artículo: así todos los artículos de la categoría reciben enlaces entrantes (antes todos enlazaban a los mismos 6).
  const postIdx = posts.findIndex((p) => p.slug === post.slug);
  const circular = [...posts.slice(postIdx + 1), ...posts.slice(0, Math.max(postIdx, 0))].filter((p) => !relatedSlugs.has(p.slug));
  const sameCategoryPosts = [
    ...circular.filter((p) => p.category === post.category),
    ...circular.filter((p) => p.category !== post.category),
  ].slice(0, 6);

const AUTHOR = {
  "@type": "Person",
  name: "José Marcos Galindo Sánchez",
  jobTitle: "Editor responsable",
  worksFor: { "@type": "Organization", name: "Mkt Web 360 SLU", url: "https://www.mktweb360.com" },
  url: "https://www.fitnessfacil.es/sobre-nosotros",
  description: "Editor responsable de FitnessFácil.es (Mkt Web 360 SLU). Compara especificaciones técnicas y fuentes citadas antes de recomendar equipamiento fitness, con apoyo de IA en investigación y redacción bajo revisión editorial.",
  knowsAbout: ["entrenamiento en casa", "equipamiento fitness", "cintas de correr", "nutrición deportiva", "pérdida de peso", "suplementación deportiva"],
};

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: AUTHOR,
    publisher: {
      "@type": "Organization",
      name: "FitnessFácil.es",
      logo: { "@type": "ImageObject", url: "https://www.fitnessfacil.es/logo.png", width: 200, height: 200 },
    },
    image: { "@type": "ImageObject", url: `https://www.fitnessfacil.es/blog/${post.slug}/opengraph-image`, width: 1200, height: 630 },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["#respuesta-directa", "h1"],
    },
    keywords: post.category,
    about: { "@type": "Thing", name: post.category },
  };

  // NOTA: desde 2023 Google restringe los rich results de FAQPage a webs
  // gubernamentales y del ámbito sanitario, así que en un sitio afiliado como
  // este no generará resultado enriquecido en Google. Se mantiene porque sigue
  // siendo schema válido y lo aprovechan otros buscadores y los motores de IA.
  const faqSchema = content?.faqs.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  } : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: "https://www.fitnessfacil.es" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.fitnessfacil.es/blog" },
      { "@type": "ListItem", position: 3, name: post.title, item: `https://www.fitnessfacil.es/blog/${post.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="bg-gradient-to-br from-green-700 to-green-900 text-white py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <nav className="text-green-300 text-sm mb-4">
            <Link href="/" className="hover:text-white">Inicio</Link>
            <span className="mx-2">›</span>
            <Link href="/blog" className="hover:text-white">Blog</Link>
            <span className="mx-2">›</span>
            <span className="text-green-200">{post.category}</span>
          </nav>
          <span className="inline-block text-xs font-semibold bg-orange-500 px-2 py-0.5 rounded-full mb-3">{post.category}</span>
          <h1 className="text-2xl md:text-3xl font-extrabold mb-4 leading-tight">{post.title}</h1>
          <div id="respuesta-directa" className="bg-green-800/60 border-l-4 border-green-400 rounded-r-xl px-5 py-4 mb-4">
            <p className="text-xs font-bold text-green-300 uppercase tracking-wide mb-1.5">Respuesta directa</p>
            <p className="text-green-100 font-medium leading-relaxed">{post.excerpt}</p>
          </div>
          <div className="flex items-center gap-4 text-sm text-green-300">
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}
            </time>
            <span>·</span>
            <span>{post.readTime} de lectura</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <span>✍️</span>
              <Link href="/sobre-nosotros" className="font-medium text-green-300 hover:text-white">José Marcos Galindo Sánchez · Editor responsable</Link>
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="lg:grid lg:grid-cols-[1fr_300px] lg:gap-10 lg:items-start">
      <div>
        {post.image && (
          <div className="mb-8 -mx-4 sm:-mx-6 overflow-hidden rounded-xl">
            <img src={post.image} alt={post.title} className="w-full h-56 sm:h-72 object-cover" loading="eager" />
          </div>
        )}
        <ArticleToc items={toc} variant="mobile" />
        {post.isSupplement && <SupplementDisclaimer />}
        {relatedProducts.length > 0 && <AffiliateDisclosure />}

        {content && (
          <article>
            <p className="text-lg text-gray-700 leading-relaxed mb-8">{richText(content.intro)}</p>

            {content.quickPicks && (() => {
              const picks = content.quickPicks
                .map((qp) => ({ qp, product: getProductBySlug(qp.productSlug) }))
                .filter((x) => x.product && !x.product.unavailable && primaryOffer(x.product));
              if (picks.length === 0) return null;
              return (
                <section id="recomendaciones" className="scroll-mt-24 mb-10 bg-orange-50 border border-orange-200 rounded-xl p-5">
                  <h2 className="text-xl font-extrabold text-gray-900 mb-4">Nuestras {picks.length} recomendaciones rápidas</h2>
                  <ul className="space-y-4">
                    {picks.map(({ qp, product }) => (
                      <li key={qp.productSlug} className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white border border-orange-100 rounded-lg p-4">
                        {product!.image && (
                          <Link href={`/tienda/${product!.categorySlug}/${product!.slug}`} className="shrink-0" tabIndex={-1} aria-hidden="true">
                            <img src={product!.image} alt="" width={80} height={80} loading="lazy" className="h-20 w-20 rounded-lg object-cover bg-gray-50" />
                          </Link>
                        )}
                        <div className="flex-1">
                          <Link href={`/tienda/${product!.categorySlug}/${product!.slug}`} className="font-bold text-gray-900 hover:text-green-700">
                            {product!.name}
                          </Link>
                          <p className="text-sm text-gray-600 mt-1">{qp.text}</p>
                        </div>
                        <a
                          href={offerUrl(primaryOffer(product!)!)}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="shrink-0 text-center bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors"
                        >
                          Ver en {STORE_NAME[primaryOffer(product!)!.store]} →
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })()}

            {content.sections.map((section) => {
              const ctaProducts = availableProducts([section.productSlug, ...(section.productSlugs ?? [])]);
              return (
                <section key={section.heading} id={anchorId(section.heading)} className="scroll-mt-24 mb-8">
                  <h2 className="text-xl font-extrabold text-gray-900 mb-3">{section.heading}</h2>
                  <p className="text-gray-700 leading-relaxed">{richText(section.body)}</p>
                  {ctaProducts.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {ctaProducts.map((ctaProduct) => (
                        <a
                          key={ctaProduct.slug}
                          href={offerUrl(primaryOffer(ctaProduct)!)}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors"
                        >
                          Ver {ctaProduct.name}
                        </a>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}

            {content.comparison && (
              <section id="comparativa" className="scroll-mt-24 mb-8">
                <h2 className="text-xl font-extrabold text-gray-900 mb-4">{content.comparisonHeading || "Comparativa"}</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-green-700 text-white">
                        {content.comparison.headers.map((h) => (
                          <th key={h} className="px-3 py-2 text-left font-semibold text-xs">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {content.comparison.rows.map((row, i) => (
                        <tr key={i} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                          {row.map((cell, j) => (
                            <td key={j} className={`px-3 py-2 border-b border-gray-100 text-xs ${j === 0 ? "font-semibold text-gray-800" : "text-gray-700"}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {content.plan && (
              <section id="plan" className="scroll-mt-24 mb-8">
                <h2 className="text-xl font-extrabold text-gray-900 mb-4">Plan de entrenamiento</h2>
                <div className="space-y-4">
                  {content.plan.map((block) => (
                    <div key={block.week} className="bg-green-50 border border-green-200 rounded-xl p-5">
                      <h3 className="font-bold text-green-900 mb-1">{block.week}</h3>
                      <p className="text-xs text-green-700 mb-3">{block.description}</p>
                      <ul className="space-y-1">
                        {block.sessions.map((s) => (
                          <li key={s} className="text-sm text-green-800 flex items-start gap-1.5">
                            <span className="text-green-500 shrink-0">▸</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section id="conclusion" className="scroll-mt-24 mb-8 bg-gray-50 border border-gray-200 rounded-xl p-5">
              <h2 className="text-lg font-extrabold text-gray-900 mb-3">{content.conclusionHeading || "Conclusión"}</h2>
              <p className="text-gray-700 leading-relaxed">{richText(content.conclusion)}</p>
            </section>
            {content.sources && content.sources.length > 0 && (
              <div className="mt-2 mb-6 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-400 font-medium mb-1">Referencias</p>
                <ul className="space-y-0.5">{content.sources.map((src, i) => (<li key={i}><a href={src.url} target="_blank" rel="noopener" className="text-xs text-gray-400 hover:text-gray-500 underline transition-colors">{src.label}</a></li>))}</ul>
              </div>
            )}
          </article>
        )}

        <AdSenseAd placement="contenido" />
        {post.categoryCta && (
          <div className="my-8 rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center">
            <p className="text-emerald-800 font-semibold text-lg mb-3">
              ¿Buscas el mejor equipo para entrenar en casa?
            </p>
            <Link
              href={post.categoryCta.href}
              className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-lg transition-colors"
            >
              {post.categoryCta.text}
            </Link>
          </div>
        )}

                {relatedProducts.length > 0 && (
          <section id="productos" className="scroll-mt-24 mb-10">
            <h2 className="text-xl font-extrabold text-gray-900 mb-5">Productos mencionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedProducts.map((p) => p && (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
            {relatedProducts[0] && (
              <div className="mt-3 text-center">
                <Link href={`/tienda/${relatedProducts[0].categorySlug}`} className="text-sm text-green-700 hover:text-green-900 font-semibold">
                  Ver más en esta categoría →
                </Link>
              </div>
            )}
          </section>
        )}

        {content?.faqs && content.faqs.length > 0 && (
          <section id="faqs" className="scroll-mt-24 mb-10">
            <h2 className="text-xl font-extrabold text-gray-900 mb-5">{content?.faqsHeading || "Preguntas frecuentes"}</h2>
            <div className="space-y-4">
              {content.faqs.map((faq) => (
                <div key={faq.q} className="bg-white border border-gray-200 rounded-xl p-5">
                  <h3 className="font-bold text-gray-900 mb-2">{faq.q}</h3>
                  <p className="text-gray-700 text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {relatedPosts.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-extrabold text-gray-900 mb-5">Artículos relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedPosts.map((p) => p && (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="block bg-white rounded-2xl border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
                >
                  {p.image && (
                    <div className="h-36 overflow-hidden bg-gray-100">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover" loading="lazy" />
                    </div>
                  )}
                  <div className="p-5">
                    <span className="inline-block text-xs font-semibold text-green-700 mb-1.5">{p.category}</span>
                    <h3 className="font-bold text-gray-900 leading-snug mb-1">{p.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">{p.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {sameCategoryPosts.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-extrabold text-gray-900 mb-4">Más guías de {post.category}</h2>
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {sameCategoryPosts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="text-sm text-green-700 hover:text-green-900 hover:underline">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <aside aria-label="Mkt Web 360" className="lg:hidden mb-8 rounded-xl border border-violet-100 bg-violet-50/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-violet-700 mb-1">Mkt Web 360 · Nuestra agencia</p>
          <p className="text-sm font-bold text-gray-900 mb-1">{promo.title}</p>
          <p className="text-xs text-gray-600 leading-relaxed mb-3">{promo.text}</p>
          <a href={promoHref} target="_blank" rel="noopener" className="text-sm font-semibold text-violet-700">{promo.cta} →</a>
        </aside>

        <div className="border-t border-gray-200 pt-6">
          <Link href="/blog" className="text-green-700 hover:text-green-900 font-semibold text-sm">
            ← Volver al blog
          </Link>
        </div>
      </div>
        <BlogSidebar toc={toc} products={sidebarProducts} promo={promo} promoHref={promoHref} ctaHref="/tienda" ctaText="Ver más productos" />
      </div>
      </div>
    </>
  );
}
