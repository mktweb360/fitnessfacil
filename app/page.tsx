import Link from "next/link";
import type { Metadata } from "next";
import { categories, getFeaturedProducts, getProductsByCategory, products } from "@/data/products";
import { getLatestPosts, posts } from "@/data/posts";
import { postImage } from "@/lib/postImage";
import ProductCard from "@/components/ProductCard";
import HeroBackground from "@/components/HeroBackground";
import HeroSlider, { type HeroSlide } from "@/components/HeroSlider";
import EmailCaptureSection from "@/components/EmailCaptureSection";
import ProductCarousel, { type CarouselItem } from "@/components/ProductCarousel";
import { offerUrl, primaryOffer, STORE_NAME } from "@/lib/affiliate";
import { productImage } from "@/lib/productImage";
import { TOP_DEMAND_SLUGS } from "@/lib/demand";
import OffersSlider, { type OfferSlide } from "@/components/OffersSlider";

// Ofertas destacadas del slider — productos reales del catálogo con imagen y badge verificados
const offerSlides: OfferSlide[] = [
  {
    image: "/images/products/walkingpad-r1-pro-cinta-plegable.jpg",
    badge: "Bajo escritorio",
    title: "WalkingPad C2(S1) Cinta de Andar Plegable",
    subtitle: "Cinta plegable para andar bajo el escritorio, hasta 6 km/h",
    href: "/tienda/cintas-correr/walkingpad-r1-pro-cinta-plegable",
  },
  {
    image: "/images/products/powerblock-sport-24-mancuernas-ajustables.jpg",
    badge: "Ajustables",
    title: "PowerBlock Sport 24 Mancuernas Ajustables",
    subtitle: "De 2,3 a 11 kg por unidad: 9 pesos en el espacio de un par",
    href: "/tienda/pesas-mancuernas/powerblock-sport-24-mancuernas-ajustables",
  },
  {
    image: "/images/products/la-mente-es-maravillosa-esterilla-tpe.jpg",
    badge: "Para principiantes",
    title: "Esterilla de Yoga TPE",
    subtitle: "Antideslizante y cómoda para yoga, pilates y estiramientos",
    href: "/tienda/esterillas-yoga/la-mente-es-maravillosa-esterilla-tpe",
  },
];

export const metadata: Metadata = {
  title: { absolute: "FitnessFácil — Entrena en Casa sin Salir al Gimnasio" },
  description:
    "Análisis honestos de equipamiento fitness: cintas de correr, bicicletas estáticas, mancuernas y más. Guías para ponerse en forma en casa.",
  alternates: { canonical: "https://www.fitnessfacil.es" },
};

export default function HomePage() {
  const featured = getFeaturedProducts(4);
  const latestPosts = getLatestPosts(4);
  const guideGroups = Object.entries(
    posts.reduce<Record<string, typeof posts>>((acc, p) => {
      (acc[p.category] ||= []).push(p);
      return acc;
    }, {}),
  ).sort((x, y) => y[1].length - x[1].length);
  const categoriesWithCount = categories.map((cat) => ({
    ...cat,
    count: getProductsByCategory(cat.slug).length,
  }));

  // Carrusel de la portada: primero los productos con más demanda (lib/demand.ts); después se completa
  // con uno por categoría hasta 24. Solo vigentes con foto oficial; el enlace sale siempre de offerUrl().
  const carouselItems: CarouselItem[] = [];
  const seen = new Set<string>();
  const addItem = (p: (typeof products)[number]) => {
    if (carouselItems.length >= 24 || seen.has(p.slug) || p.unavailable) return;
    const offer = primaryOffer(p);
    const image = productImage(p);
    if (!offer || !image) return;
    seen.add(p.slug);
    carouselItems.push({ href: offerUrl(offer), image, name: p.name, store: STORE_NAME[offer.store] });
  };
  for (const slug of TOP_DEMAND_SLUGS) {
    const p = products.find((x) => x.slug === slug);
    if (p) addItem(p);
  }
  const byCategory = categories.map((c) => products.filter((p) => p.categorySlug === c.slug));
  for (let round = 0; round < 6 && carouselItems.length < 24; round++) {
    for (const list of byCategory) {
      const p = list.filter((x) => !seen.has(x.slug) && !x.unavailable && primaryOffer(x) && productImage(x))[0];
      if (p) addItem(p);
    }
  }

  // Cabecera: la primera diapositiva es el mensaje principal; las demás destacan los tres productos
  // con más demanda (lib/demand.ts) con su foto oficial y enlazan a su ficha, nunca a un enlace de afiliado.
  const starSlides: HeroSlide[] = [];
  for (const slug of TOP_DEMAND_SLUGS) {
    if (starSlides.length >= 3) break;
    const p = products.find((x) => x.slug === slug);
    const img = p && !p.unavailable ? productImage(p) : undefined;
    if (!p || !img) continue;
    starSlides.push({
      badge: "Lo más buscado",
      title: p.name,
      text: "Mira su ficha: para quién es, pros y contras, y dónde comprarlo.",
      cta: { label: "Ver la ficha →", href: `/tienda/${p.categorySlug}/${p.slug}` },
      cta2: { label: "Ver la categoría", href: `/tienda/${p.categorySlug}` },
      image: { src: img, alt: p.name },
      star: true,
    });
  }
  const heroSlides: HeroSlide[] = [
    {
      badge: "Fitness en casa 🏠",
      title: (<>Ponte en forma en casa,{" "}<span className="text-orange-400">sin gimnasio</span></>),
      text: "Análisis honestos del mejor equipamiento fitness para entrenar en casa. Cintas de correr, bicicletas, pesas y suplementos. Todo probado y comparado para ayudarte a elegir.",
      cta: { label: "Ver equipamiento →", href: "/tienda" },
      cta2: { label: "Guías y consejos", href: "/blog" },
    },
    ...starSlides,
  ];

  return (
    <>
      {/* HERO: varias diapositivas; la primera lleva el H1 */}
      <HeroSlider
        slides={heroSlides}
        background={<HeroBackground overlay="from-green-900/50 via-green-800/35 to-green-900/45" />}
      />

      {/* Campaña de temporada: enlaza desde la portada la guía de Navidad y Reyes (10/12/2026; Black Friday ya pasó) */}
      <section aria-label="Campaña de temporada" className="bg-emerald-50 border-y border-emerald-100 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-extrabold text-gray-900 mb-1">Navidad y Reyes: guías para comprar con criterio</h2>
          <p className="text-sm text-gray-600 mb-4">Lo que conviene mirar antes de comprar para entrenar en casa. El precio actual lo ves en la ficha de la tienda.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/blog/regalos-fitness-navidad" className="block rounded-xl bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
              <span className="font-bold text-gray-900">Regalos para quien entrena en casa</span>
              <span className="block text-sm text-gray-600">ideas para Navidad y Reyes</span>
            </Link>
          </div>
        </div>
      </section>


      {/* CARRUSEL DE PRODUCTOS */}
      <ProductCarousel items={carouselItems} />

      {/* CATEGORIES + OFERTAS DESTACADAS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Categorías y ofertas destacadas</h2>
        <p className="text-gray-600 mb-8">Encuentra el equipamiento perfecto para tu objetivo o descubre nuestra selección</p>
        <div className="flex flex-col md:flex-row gap-6 items-stretch">
          {/* Menú vertical de categorías — 25% */}
          <aside className="w-full md:w-1/4 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm h-full">
              <div className="bg-green-600 px-4 py-3">
                <span className="text-white font-semibold text-sm uppercase tracking-wide">Categorías</span>
              </div>
              <nav className="divide-y divide-gray-50">
                {categoriesWithCount.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/tienda/${cat.slug}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-green-50 hover:text-green-700 transition-colors group"
                  >
                    <span className="text-xl leading-none">{cat.icon}</span>
                    <span className="flex-1 text-sm font-medium text-gray-700 group-hover:text-green-700 leading-tight">{cat.name}</span>
                    <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-1.5 py-0.5 group-hover:bg-green-100 group-hover:text-green-600 transition-colors">{cat.count}</span>
                  </Link>
                ))}
              </nav>
            </div>
          </aside>

          {/* Slider de ofertas destacadas — 75% */}
          <div className="w-full md:w-3/4">
            <OffersSlider slides={offerSlides} intervalMs={4000} />
            <div id="destacados" className="mt-8 scroll-mt-24">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-gray-900">Productos destacados</h2>
                  <p className="text-gray-600 text-sm mt-1">Una selección de nuestro catálogo</p>
                </div>
                <Link href="/tienda" className="text-green-700 hover:text-green-900 font-semibold text-sm hidden sm:block">
                  Ver todo →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {featured.map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST ARTICLES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900">Últimos artículos</h2>
            <p className="text-gray-600 mt-1">Guías y planes de entrenamiento para ponerte en forma</p>
          </div>
          <Link href="/blog" className="text-green-700 hover:text-green-900 font-semibold text-sm hidden sm:block">
            Ver todo →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {latestPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex gap-4 bg-white border border-gray-200 hover:border-green-300 hover:shadow-md rounded-xl p-4 sm:p-5 transition-all"
            >
              {postImage(post) && (
                <img
                  src={postImage(post)}
                  alt=""
                  width={128}
                  height={128}
                  loading="lazy"
                  className="h-24 w-24 sm:h-32 sm:w-32 shrink-0 rounded-lg object-cover bg-gray-100"
                />
              )}
              <div className="min-w-0">
                <span className="text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                  {post.category}
                </span>
                <h3 className="font-bold text-gray-900 mt-2 mb-1 group-hover:text-green-700 transition-colors leading-snug line-clamp-3">
                  {post.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-2 hidden sm:block">{post.excerpt}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                  <time dateTime={post.date}>
                    {new Date(post.date).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}
                  </time>
                  <span>·</span>
                  <span>{post.readTime} de lectura</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>


      {/* TODAS LAS GUÍAS POR TEMA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Todas las guías por tema</h2>
        <p className="text-gray-600 mb-8">{posts.length} guías sobre entrenar en casa, elegir material y suplementos.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {guideGroups.map(([category, items]) => (
            <div key={category}>
              <h3 className="font-bold text-gray-900 mb-2">{category}</h3>
              <ul className="space-y-1.5 text-sm">
                {items.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`} className="text-green-700 hover:text-green-900 hover:underline">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* LEAD MAGNET — Captura de email */}
      <EmailCaptureSection />
      {/* TRUST SIGNALS */}
      <section className="bg-green-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">¿Por qué confiar en FitnessFácil?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6">
              <div className="text-4xl mb-3">🔬</div>
              <h3 className="font-bold text-lg mb-2">Análisis basados en datos</h3>
              <p className="text-gray-600 text-sm">Comparamos especificaciones, opiniones reales y relación calidad-precio. Sin sesgos.</p>
            </div>
            <div className="p-6">
              <div className="text-4xl mb-3">🇪🇸</div>
              <h3 className="font-bold text-lg mb-2">Para el mercado español</h3>
              <p className="text-gray-600 text-sm">Productos disponibles en Amazon.es y Decathlon.es, y guías pensadas para entrenar en casa en España.</p>
            </div>
            <div className="p-6">
              <div className="text-4xl mb-3">💯</div>
              <h3 className="font-bold text-lg mb-2">Transparencia total</h3>
              <p className="text-gray-600 text-sm">Indicamos siempre qué enlaces son de afiliado. Tu confianza vale más que cualquier comisión.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
