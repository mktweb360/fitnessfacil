import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { categories, products, getProductsByCategory, getProductBySlug } from "@/data/products";
import { getPostBySlug } from "@/data/posts";
import { offersOf, offerUrl, STORE_NAME } from "@/lib/affiliate";
import SupplementDisclaimer from "@/components/SupplementDisclaimer";
import ProductCard from "@/components/ProductCard";
import { productImage } from "@/lib/productImage";
import { categoryContent } from "@/data/category-content";
import { productTitle, productTitleUnique, relatedInCategory, publicDescription } from "@/lib/seo";
import { isFeaturedProduct } from "@/lib/indexable";

export async function generateStaticParams() {
  return products.map((p) => ({ categoria: p.categorySlug, producto: p.slug }));
}

type Props = { params: Promise<{ categoria: string; producto: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria, producto } = await params;
  const product = getProductBySlug(producto);
  if (!product) return {};
  return {
    title: { absolute: productTitleUnique(product, products, "guía de compra") },
    robots: isFeaturedProduct(product.slug) ? { index: true, follow: true } : { index: false, follow: true },
    description: `${product.shortDescription} Pros, contras, especificaciones y enlace para consultar el precio actual.`,
    alternates: { canonical: `https://www.fitnessfacil.es/tienda/${categoria}/${producto}` },
    openGraph: {
      title: `${product.name} — Ficha y opciones de compra`,
      description: product.shortDescription,
      images: [{ url: (() => { const im = productImage(product); return im ? (im.startsWith("http") ? im : `https://www.fitnessfacil.es${im}`) : `https://www.fitnessfacil.es/images/products/${product.categorySlug}.jpg`; })() }],
    },
  };
}

const categoryFaqs: Record<string, Array<{ q: string; a: string }>> = {
  "cintas-correr": [
    { q: "¿Cuánto espacio necesito para una cinta de correr en casa?", a: "Para la cinta en uso necesitas la superficie de la banda más 1m por detrás (seguridad) y 0.5m por los lados. Una cinta estándar de 40x110cm necesita una zona de 150x200cm mínimo. Las plegables como la WalkingPad pueden guardarse en la mitad del espacio cuando no se usan." },
    { q: "¿Cuántos CV de motor necesito para correr?", a: "Para caminata y trote suave hasta 8-10 km/h, 1.5 CV es suficiente. Para correr regularmente a 10-14 km/h, necesitas 1.75-2.0 CV. Para corredores habituales o personas de más de 90kg, 2.0+ CV garantiza mayor durabilidad del motor." },
    { q: "¿Es muy ruidosa una cinta de correr?", a: "Depende del modelo y la velocidad. Las cintas domésticas modernas producen 60-75 dB a velocidades medias, similar a una conversación normal. El mayor ruido suele ser el impacto de las pisadas, no el motor. Las cintas con buena amortiguación reducen significativamente el impacto de las pisadas, algo especialmente importante si vives en un piso." },
    { q: "¿Cuánto tiempo al día debo usar la cinta de correr?", a: "La OMS recomienda 150-300 minutos de actividad aeróbica moderada a la semana. Para empezar, 20-30 minutos al día 3-4 veces por semana es un objetivo realista. Aumenta gradualmente la duración e intensidad para evitar lesiones." },
  ],
  "bicicletas-estaticas": [
    { q: "¿Qué diferencia hay entre bicicleta estática y de spinning?", a: "La bicicleta estática clásica tiene volante de inercia más ligero (6-12kg), posición más vertical y suele tener pantalla con programas. La de spinning tiene volante pesado (16-25kg), posición más agresiva similar a ciclismo real y se enfoca en entrenamientos de alta intensidad sin pantalla digital." },
    { q: "¿Cuántas calorías quema una bicicleta estática?", a: "Depende de la intensidad y el peso. A intensidad moderada, una persona de 75kg quema aproximadamente 400-600 kcal por hora en bicicleta estática. A alta intensidad (HIIT en spinning), puede llegar a 600-800 kcal/hora. La bicicleta elíptica quema similar pero con menor impacto articular." },
    { q: "¿Es más efectiva la bicicleta estática que correr para perder peso?", a: "Ambas son efectivas; la diferencia es mínima a la misma intensidad. La ventaja de la bicicleta es menor impacto en rodillas y tobillos, por lo que es más sostenible para personas con sobrepeso o lesiones articulares. Lo más importante es la consistencia: el mejor ejercicio es el que harás regularmente." },
    { q: "¿Qué resistencia debo elegir en una bicicleta estática?", a: "Para uso doméstico general, 8 niveles de resistencia son suficientes. Si buscas entrenamientos de alta intensidad o eres ciclista experimentado, opta por 16+ niveles o resistencia magnética con ajuste fino. Las bicicletas con resistencia por fricción son más económicas pero requieren más mantenimiento." },
  ],
  elipticas: [
    { q: "¿Qué zancada necesito en una elíptica?", a: "Como referencia, unos 40 cm bastan para estaturas medias y bajas, y a partir de 1,75-1,80 m conviene buscar 45 cm o más. Con una zancada corta el paso se queda encogido y la sesión resulta incómoda. Comprueba siempre la longitud de zancada en la ficha antes de comprar." },
    { q: "¿Es mejor un volante de inercia pesado?", a: "En general sí: un volante de 15-20 kg mantiene el movimiento continuo y sin tirones incluso a ritmo lento, mientras que uno de 6-8 kg es suficiente para sesiones moderadas. A cambio, la máquina pesa más y cuesta más moverla." },
    { q: "¿Hace ruido una elíptica magnética?", a: "La resistencia magnética no tiene piezas en contacto, por lo que el freno apenas suena. Lo que se oye es sobre todo el roce de las articulaciones y rodamientos y la vibración que se transmite al suelo: una alfombrilla debajo y revisar los tornillos de vez en cuando lo reducen mucho." },
    { q: "¿Cuánto espacio necesito para una elíptica en casa?", a: "Suma a las medidas de la ficha un margen para subir y bajar con seguridad y para mover los brazos: como orientación, unos 50 cm por detrás y unos 30 cm a cada lado. Mide también la altura del techo, porque sobre los pedales estás bastante más alto que de pie en el suelo." },
  ],
  "maquinas-remo": [
    { q: "¿Qué tipo de máquina de remo es mejor para casa?", a: "Depende de lo que priorices. La magnética es la más silenciosa y casi no necesita mantenimiento; la de agua da la sensación más parecida a un bote; la de aire es la de los gimnasios, con una remada muy fluida pero más ruidosa, y la hidráulica es la más compacta y ligera." },
    { q: "¿Qué longitud de raíl necesito?", a: "La suficiente para estirar del todo las piernas al final de la remada sin que el asiento llegue al tope. Compara tu altura y tu entrepierna con lo que declara el fabricante en la ficha y, si la van a usar varias personas, elige según la más alta." },
    { q: "¿Se puede guardar una máquina de remo en poco espacio?", a: "Sí, si es plegable o se guarda en vertical. Algunos modelos se pliegan por la mitad, otros se apoyan de pie sobre el extremo y los de dos piezas se separan. Comprueba que tenga ruedas y cuánto pesa, porque la moverás cada vez que entrenes." },
    { q: "¿La máquina de remo hace mucho ruido?", a: "La magnética es la más silenciosa, la de agua suena a chapoteo y la de aire es la que más se oye por el ventilador, sobre todo a ritmo alto. En un piso, una alfombrilla de goma debajo reduce la vibración que llega al vecino de abajo." },
  ],
  "pesas-mancuernas": [
    { q: "¿Con qué peso de mancuernas debo empezar?", a: "Para mujeres principiantes: 4-8kg para ejercicios de tren superior, 8-12kg para tren inferior. Para hombres principiantes: 8-12kg para tren superior, 12-16kg para tren inferior. La regla es que las últimas 2-3 repeticiones del ejercicio deben ser difíciles pero ejecutables con buena forma." },
    { q: "¿Son mejores las mancuernas ajustables o las fijas?", a: "Ajustables si tienes espacio limitado y necesitas múltiples pesos para distintos ejercicios. Fijas si siempre entrenas con el mismo peso o prefieres cambios rápidos entre ejercicios. Para home gym completo, las ajustables suelen ser más prácticas y económicas a largo plazo." },
    { q: "¿Para qué sirve una kettlebell y en qué se diferencia de una mancuerna?", a: "La kettlebell permite movimientos balísticos y de oscilación (swings, cleans, snatches) que no son posibles con mancuernas. Estos ejercicios trabajan el cuerpo completo de forma más dinámica y mejoran la coordinación y potencia. Para fuerza pura y control de movimiento, las mancuernas son superiores." },
    { q: "¿Cuántas series y repeticiones debo hacer con mancuernas?", a: "Para hipertrofia (ganar músculo): 3-4 series de 8-12 repeticiones. Para fuerza máxima: 4-5 series de 3-6 repeticiones. Para resistencia muscular: 2-3 series de 15-20 repeticiones. Descansa 60-90 segundos entre series para hipertrofia, 2-3 minutos para fuerza." },
  ],
  "esterillas-yoga": [
    { q: "¿Qué grosor de esterilla necesito para yoga?", a: "Para yoga con muchas posturas de suelo y principiantes: 6-10mm. Para yoga más dinámico y con equilibrios: 3-5mm (mayor estabilidad). Para meditación y ejercicios suaves: 10mm+ para máximo confort. Los profesores de yoga suelen preferir 4-6mm como equilibrio entre confort y estabilidad." },
    { q: "¿Cuánto dura una esterilla de yoga?", a: "Depende de la frecuencia de uso y el material. Las de TPE de calidad (como la TOPLUS profesional) duran 5-8 años con uso regular. Las de NBR económicas suelen durar 2-3 años. Una buena esterilla que se limpia regularmente puede durar muchos años." },
    { q: "¿Puedo usar una esterilla de yoga para pilates y ejercicios de suelo?", a: "Sí, una esterilla de yoga sirve perfectamente para pilates, estiramientos y ejercicios de suelo. Para pilates intenso con mucho trabajo de rodillas, una esterilla más gruesa (6-10mm) es más cómoda. La diferencia principal es el grosor y la superficie antideslizante." },
    { q: "¿Cómo limpio y mantengo mi esterilla de yoga?", a: "Limpia con un paño húmedo y jabón suave después de cada uso. Para limpieza profunda, usa una mezcla de agua y vinagre blanco al 50%. Deja secar al aire (nunca en secadora). Enrolla con la superficie de práctica hacia fuera para mantener la forma y evitar que los bordes se levanten." },
  ],
  "suplementos-proteinas": [
    { q: "¿Necesito proteína en polvo si entreno en casa?", a: "No es imprescindible. Si alcanzas tu objetivo proteico (1.6-2.2g/kg/día) con alimentos normales, no necesitas suplementos. La proteína en polvo es conveniente y económica como fuente adicional de proteína, especialmente post-entrenamiento, pero no tiene propiedades mágicas que no pueda conseguir con comida real." },
    { q: "¿Cuándo es mejor tomar la proteína whey?", a: "El timing importa menos de lo que se creía. Lo más importante es la ingesta proteica total diaria. Dicho esto, tomar proteína en las 2 horas post-entrenamiento puede ayudar a la recuperación muscular. Puedes tomarla en cualquier momento del día que te resulte conveniente." },
    { q: "¿La creatina está permitida y es segura?", a: "Sí, la creatina monohidrato es legal, no dopante y está clasificada como el suplemento más seguro y eficaz por la mayoría de instituciones científicas deportivas. Está estudiada desde los años 90 con más de 500 estudios que avalan su seguridad y eficacia. Consulta con tu médico si tienes problemas renales." },
    { q: "¿Cuánta proteína debo tomar al día para ganar músculo?", a: "La recomendación científica actual es 1.6-2.2g de proteína por kg de peso corporal al día para maximizar la síntesis proteica muscular. Más de 2.2g/kg no aporta beneficios adicionales demostrados. Distribuye la ingesta en 3-4 comidas de 30-40g para optimizar la absorción." },
  ],
};

export default async function ProductPage({ params }: Props) {
  const { categoria, producto } = await params;
  const product = getProductBySlug(producto);
  if (!product || product.categorySlug !== categoria) notFound();
  const [mainOffer, ...otherOffers] = offersOf(product);
  if (product.unavailable || !mainOffer) redirect(`/tienda/${product.categorySlug}`);

  const cat = categories.find((c) => c.slug === categoria);
  const related = relatedInCategory(getProductsByCategory(categoria), producto, 3);
  const relatedGuides = (product.relatedPosts ?? []).map((s) => getPostBySlug(s)).filter(Boolean);
  const contenidoCategoria = categoryContent[categoria];
  // Las fichas de carga masiva guardan el texto de Amazon: no se muestra tal cual, se sustituye por contenido propio.
  const descripcionCopiada = /^Según la ficha de Amazon/i.test(product.fullDescription ?? "");
  const analisis = descripcionCopiada ? "" : publicDescription(product.fullDescription);
  const especificaciones = Object.entries(product.specs).map(([k, v]) => `${k}: ${v}`).join("; ");
  const clavesComparativa = Object.keys(product.specs).slice(0, 3);
  // Preguntas propias de la ficha (datos reales del producto) antes de las de la categoría.
  const faqsProducto = [
    { q: `¿Qué características tiene ${product.name}?`, a: especificaciones ? `Según los datos del fabricante: ${especificaciones}.` : "Consulta la ficha del fabricante." },
    { q: `¿Qué inconvenientes tiene ${product.name}?`, a: product.cons.length ? `${product.cons.join(". ")}.` : "Consulta la ficha del fabricante." },
    { q: "¿Con qué otros productos se puede comparar?", a: related.length ? `En la categoría ${cat?.name ?? ""} tienes también ${related.map((r) => r.name).join(", ")}; más abajo los comparamos.` : "Consulta el resto de la categoría." },
  ];
  // De las FAQ de la categoría se muestran dos, distintas según el producto, para que las fichas hermanas no repitan el mismo bloque.
  const faqsCategoria = categoryFaqs[categoria] ?? [];
  const hash = [...product.slug].reduce((a, c) => a + c.charCodeAt(0), 0);
  const n = faqsCategoria.length;
  const faqsCategoriaElegidas = n > 2
    ? [faqsCategoria[hash % n], faqsCategoria[((hash % n) + 1 + (Math.floor(hash / n) % (n - 1))) % n]]
    : faqsCategoria;
  const faqs = [...faqsProducto, ...faqsCategoriaElegidas];
  const link = offerUrl(mainOffer);
  const storeName = STORE_NAME[mainOffer.store];
  const topSpecs = Object.entries(product.specs).slice(0, 4);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: "https://www.fitnessfacil.es" },
      { "@type": "ListItem", position: 2, name: "Tienda", item: "https://www.fitnessfacil.es/tienda" },
      { "@type": "ListItem", position: 3, name: cat?.name, item: `https://www.fitnessfacil.es/tienda/${categoria}` },
      { "@type": "ListItem", position: 4, name: product.name, item: `https://www.fitnessfacil.es/tienda/${categoria}/${producto}` },
    ],
  };

  const faqSchema = faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  } : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">

        {/* ── Breadcrumb ── */}
        <nav className="text-gray-400 text-sm mb-5 flex flex-wrap items-center gap-1">
          <Link href="/" className="hover:text-green-700">Inicio</Link>
          <span>›</span>
          <Link href="/tienda" className="hover:text-green-700">Tienda</Link>
          <span>›</span>
          <Link href={`/tienda/${categoria}`} className="hover:text-green-700">{cat?.name}</Link>
          <span>›</span>
          <span className="text-gray-600 truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* ── Supplement disclaimer ── */}
        {product.isSupplement && <SupplementDisclaimer />}

        {/* ══════════════════════════════════════════
            HERO: imagen + ficha de producto (2 cols)
        ══════════════════════════════════════════ */}
        <div className="grid lg:grid-cols-2 gap-8 mb-10">

          {/* Imagen */}
          <div className="relative">
            <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-green-50 to-gray-50 border border-gray-100 aspect-square flex items-center justify-center">
              {productImage(product) ? (
                <img
                  src={productImage(product)}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              ) : (
                <span className="text-sm text-gray-400">Foto no disponible</span>
              )}
            </div>
            {/* Badge overlay producto */}
            {product.badge && (
              <div className="absolute top-4 left-4">
                <span className="bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                  {product.badge}
                </span>
              </div>
            )}
          </div>

          {/* Ficha del producto */}
          <div className="flex flex-col">

            {/* Categoría */}
            <div className="flex items-center gap-2 mb-3">
              <Link href={`/tienda/${categoria}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-50 px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors">
                {cat && "icon" in cat && <span>{(cat as { icon?: string }).icon}</span>}
                <span>{cat?.name}</span>
              </Link>
            </div>

            {/* H1 */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight mb-3">
              {product.name}
            </h1>

            {/* Descripción */}
            <p className="text-gray-600 leading-relaxed mb-5">{product.shortDescription}</p>

            {/* Key specs pills — top 4 */}
            {topSpecs.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {topSpecs.map(([k, v]) => (
                  <span key={k} className="text-xs bg-gray-100 text-gray-700 font-medium px-3 py-1.5 rounded-lg">
                    <span className="text-gray-400 capitalize">{k}:</span> {v}
                  </span>
                ))}
              </div>
            )}

            {/* Precio / CTA block */}
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mb-4">
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">Precio actual</p>
              <p className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                Ver precio actualizado
                <span className="text-xs font-normal text-gray-400">(puede variar)</span>
              </p>

              {/* Botón de compra */}
              <a
                href={link}
                target="_blank"
                rel="nofollow noopener noreferrer sponsored"
                className="flex items-center justify-center gap-2 w-full bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-base py-4 px-6 rounded-xl transition-colors shadow-sm shadow-orange-200 mb-3"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0">
                  <path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-7.8-3.9L5.7 7H3c-.6 0-1-.4-1-1s.4-1 1-1h4c.5 0 .9.3 1 .8l.3 1.2h11c.7 0 1.2.7 1 1.4l-2 6c-.1.4-.5.6-.9.6H9.2c-.5 0-.9-.3-1-.9z"/>
                </svg>
                Comprar en {storeName} →
              </a>

              {/* Otros comercios, debajo del principal */}
              {otherOffers.map((o) => (
                <a
                  key={o.store}
                  href={offerUrl(o)}
                  target="_blank"
                  rel="nofollow noopener noreferrer sponsored"
                  className="flex items-center justify-center w-full border border-orange-300 hover:bg-orange-50 text-orange-700 font-semibold text-sm py-3 px-6 rounded-xl transition-colors bg-white mb-3"
                >
                  También disponible en {STORE_NAME[o.store]} →
                </a>
              ))}

              {/* Botón secundario */}
              <Link
                href={`/tienda/${categoria}`}
                className="flex items-center justify-center gap-1.5 w-full border border-gray-200 hover:border-green-300 text-gray-600 hover:text-green-700 font-semibold text-sm py-3 px-6 rounded-xl transition-colors bg-white"
              >
                Ver más productos de {cat?.name}
              </Link>
            </div>

            {/* Aviso afiliado */}
            <p className="text-xs text-gray-400 mt-4 pl-3 border-l-2 border-gray-200">
              Enlace de afiliado. Si compras a través de nuestro enlace recibimos una pequeña comisión sin coste adicional para ti.
            </p>
          </div>
        </div>

        {analisis && (
          <section className="mb-8">
            <h2 className="text-xl font-extrabold text-gray-900 mb-3">Qué ofrece este producto</h2>
            <p className="text-gray-700 text-sm leading-relaxed">{analisis}</p>
            <p className="text-xs text-gray-400 mt-2">Resumen basado en la información del fabricante. No hemos probado personalmente el producto.</p>
          </section>
        )}

        {contenidoCategoria && (
          <section className="mb-8">
            <h2 className="text-xl font-extrabold text-gray-900 mb-3">Para quién encaja y qué revisar antes de comprar</h2>
            <p className="text-gray-700 text-sm leading-relaxed mb-3">{contenidoCategoria.fit}</p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
              {contenidoCategoria.check.map((c) => (<li key={c}>{c}</li>))}
            </ul>
            <p className="text-sm text-gray-600 mt-3">
              Más contexto en la <Link href={`/tienda/${categoria}`} className="text-green-700 underline">guía de compra de {cat?.name.toLowerCase()}</Link>.
            </p>
          </section>
        )}

        {/* ══════════════════════════════════════════
            SECCIÓN: Pros & Cons
        ══════════════════════════════════════════ */}
        <div className={`grid ${product.pros.length > 0 ? "md:grid-cols-2" : ""} gap-4 mb-8`}>
          {product.pros.length > 0 && (
          <div className="bg-green-50 border border-green-100 rounded-2xl p-6">
            <h2 className="font-extrabold text-green-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-green-600 text-white text-sm flex items-center justify-center font-bold">✓</span>
              Puntos positivos
            </h2>
            <ul className="space-y-2.5">
              {product.pros.map((pro, i) => (
                <li key={i} className="flex gap-2.5 text-sm text-green-800">
                  <span className="text-green-500 shrink-0 mt-0.5 font-bold">✓</span>
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
          </div>
          )}
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
            <h2 className="font-extrabold text-red-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-red-400 text-white text-sm flex items-center justify-center font-bold">!</span>
              A tener en cuenta
            </h2>
            <ul className="space-y-2.5">
              {product.cons.map((con, i) => (
                <li key={i} className="flex gap-2.5 text-sm text-red-800">
                  <span className="text-red-400 shrink-0 mt-0.5">•</span>
                  <span>{con}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ══════════════════════════════════════════
            SECCIÓN: Especificaciones técnicas
        ══════════════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-8">
          <div className="bg-gray-50 border-b border-gray-100 px-6 py-4">
            <h2 className="font-extrabold text-gray-900">Especificaciones técnicas</h2>
          </div>
          <table className="w-full">
            <tbody>
              {Object.entries(product.specs).map(([key, val], i) => (
                <tr key={key} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                  <td className="px-6 py-3 text-sm font-semibold text-gray-500 capitalize w-2/5 border-b border-gray-50">{key}</td>
                  <td className="px-6 py-3 text-sm font-bold text-gray-800 border-b border-gray-50">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ══════════════════════════════════════════
            SECCIÓN: Preguntas frecuentes
        ══════════════════════════════════════════ */}
        {faqs.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-8">
            <h2 className="font-extrabold text-gray-900 mb-5">Preguntas frecuentes</h2>
            <div className="space-y-0 divide-y divide-gray-100">
              {faqs.map(({ q, a }) => (
                <details key={q} className="group py-4 cursor-pointer">
                  <summary className="flex items-start justify-between gap-3 font-bold text-gray-800 text-sm list-none">
                    <span>{q}</span>
                    <span className="text-green-600 shrink-0 text-lg leading-none group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="text-gray-600 text-sm mt-3 leading-relaxed">{a}</p>
                </details>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════
            SECCIÓN: Guías relacionadas
        ══════════════════════════════════════════ */}
        {related.length > 0 && clavesComparativa.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-extrabold text-gray-900 mb-3">Comparado con otras opciones de la categoría</h2>
            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Producto</th>
                    {clavesComparativa.map((k) => (<th key={k} className="px-4 py-3 capitalize">{k}</th>))}
                  </tr>
                </thead>
                <tbody>
                  {[product, ...related].map((p) => (
                    <tr key={p.slug} className={p.slug === product.slug ? "bg-green-50 font-semibold" : "border-t border-gray-100"}>
                      <td className="px-4 py-3">
                        {p.slug === product.slug ? p.name : <Link href={`/tienda/${p.categorySlug}/${p.slug}`} className="text-green-700 hover:underline">{p.name}</Link>}
                      </td>
                      {clavesComparativa.map((k) => (<td key={k} className="px-4 py-3 text-gray-600">{p.specs[k] ?? "—"}</td>))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400 mt-2">Datos del fabricante. «—» indica que ese dato no figura en la ficha del otro producto.</p>
          </section>
        )}

        {relatedGuides.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-extrabold text-gray-900 mb-4">Guías relacionadas</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {relatedGuides.map((p) => p && (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-2xl p-4 hover:bg-green-100 transition-colors group"
                >
                  <span className="text-2xl shrink-0">📖</span>
                  <div>
                    <span className="text-xs font-bold text-green-700 uppercase tracking-wide">{p.category}</span>
                    <h3 className="font-bold text-gray-900 text-sm mt-0.5 leading-tight group-hover:text-green-700 transition-colors">{p.title}</h3>
                    <span className="text-green-700 font-semibold text-xs mt-1.5 inline-block">Leer guía →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════
            SECCIÓN: Productos relacionados (hasta 3)
        ══════════════════════════════════════════ */}
        {related.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-extrabold text-gray-900 mb-4">
              Otros {cat?.name.toLowerCase()} que te pueden interesar
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* ── CTA final con gradiente verde ── */}
        <div className="bg-gradient-to-r from-green-700 to-green-800 rounded-2xl p-6 text-white text-center">
          <p className="font-extrabold text-lg mb-1">¿Listo para comprar {product.name}?</p>
          <p className="text-green-100 text-sm mb-4">Ver el precio actualizado y comprarlo directamente</p>
          <a
            href={link}
            target="_blank"
            rel="nofollow noopener noreferrer sponsored"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-8 rounded-xl transition-colors shadow-md"
          >
            🛒 Ir a {storeName} →
          </a>
          <p className="text-green-200 text-xs mt-3">Enlace de afiliado · Sin coste adicional para ti</p>
        </div>

      </div>
    </>
  );
}
