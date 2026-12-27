import Link from "next/link";
import type { Metadata } from "next";
import { products, categories, type Product } from "@/data/products";
import { offerUrl, type Offer } from "@/lib/affiliate";
import { productImage } from "@/lib/productImage";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import prices from "@/data/decathlon-prices.json";
import history from "@/data/decathlon-price-history.json";

export const metadata: Metadata = {
  title: "Outlet Decathlon: precios con fecha",
  description:
    "Precios de Decathlon de los productos que analizamos, con la fecha en que los leímos del feed oficial de Decathlon, y las bajadas de precio que hemos observado.",
  alternates: { canonical: "/outlet" },
};

// Esta página es una excepción documentada de la regla «sin precios» (scripts/compliance-allow.json):
// solo Decathlon, precios del feed oficial de producto, siempre con fecha. Nunca precios de Amazon.
type Precio = { min: number; max: number };
const tabla = prices.precios as Record<string, Precio>;
const hist = history as Record<string, Record<string, number>>;

const euro = (n: number) => `${n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const fechaLarga = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });

type Fila = { product: Product; offer: Extract<Offer, { store: "decathlon" }>; precio: Precio };

function filas(): Fila[] {
  const out: Fila[] = [];
  for (const product of products) {
    if (product.unavailable) continue;
    const offer = (product.offers ?? []).find(
      (o): o is Extract<Offer, { store: "decathlon" }> => o.store === "decathlon" && !o.unavailable && !!o.mc && !!tabla[o.mc!]
    );
    if (offer) out.push({ product, offer, precio: tabla[offer.mc!] });
  }
  return out.sort(
    (a, b) => a.product.categoryName.localeCompare(b.product.categoryName, "es") || a.precio.min - b.precio.min
  );
}

/** Bajadas observadas entre las dos últimas fotos de precios (nuestras, no de Decathlon). */
function bajadas(f: Fila[]) {
  const fechas = Object.keys(hist).sort();
  if (fechas.length < 2) return { desde: "", hasta: "", lista: [] as { fila: Fila; antes: number; ahora: number }[] };
  const [desde, hasta] = fechas.slice(-2);
  const lista = f
    .map((fila) => ({ fila, antes: hist[desde][fila.offer.mc!], ahora: hist[hasta][fila.offer.mc!] }))
    .filter((x) => x.antes && x.ahora && x.ahora < x.antes)
    .sort((a, b) => (b.antes - b.ahora) / b.antes - (a.antes - a.ahora) / a.antes);
  return { desde, hasta, lista };
}

function Tarjeta({ fila, extra }: { fila: Fila; extra?: string }) {
  const { product, offer, precio } = fila;
  const img = productImage(product);
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
      <Link href={`/tienda/${product.categorySlug}/${product.slug}`} className="block bg-gray-50">
        {img ? (
          <img src={img} alt={product.name} className="w-full h-44 object-contain p-2" loading="lazy" />
        ) : (
          <div className="flex h-44 w-full items-center justify-center bg-gray-100 text-xs text-gray-400">Foto no disponible</div>
        )}
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 mb-2 leading-snug">{product.name}</h3>
        <p className="text-2xl font-extrabold text-gray-900">
          {precio.min < precio.max ? `Desde ${euro(precio.min)}` : euro(precio.min)}
        </p>
        <p className="text-xs text-gray-500 mb-4">
          {extra ?? `Precio en Decathlon el ${fechaLarga(prices.fecha)}`}
          {precio.min < precio.max ? ". Varía según la talla." : "."}
        </p>
        <div className="mt-auto flex flex-col gap-2">
          <a
            href={offerUrl(offer)}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="block text-center bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-3 rounded-lg transition-colors text-sm"
          >
            Ver en Decathlon →
          </a>
          <Link
            href={`/tienda/${product.categorySlug}/${product.slug}`}
            className="block text-center border border-green-600 text-green-700 hover:bg-green-50 font-semibold py-2.5 px-3 rounded-lg transition-colors text-sm"
          >
            Ver análisis
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OutletPage() {
  const todas = filas();
  const { desde, hasta, lista } = bajadas(todas);
  const porCategoria = categories
    .map((c) => ({ c, items: todas.filter((f) => f.product.categorySlug === c.slug) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <nav className="text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:text-green-700">Inicio</Link> › <span>Outlet Decathlon</span>
      </nav>
      <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">Decathlon: los precios de lo que analizamos</h1>
      <p className="text-gray-600 max-w-3xl mb-2">
        Los precios de esta página son los que Decathlon publica en su feed oficial de producto. Los leímos el{" "}
        <strong>{fechaLarga(prices.fecha)}</strong> y pueden haber cambiado: antes de comprar, confirma el precio en decathlon.es.
        No indicamos descuentos que Decathlon no publica; solo contamos como bajada la que vemos nosotros al comparar dos lecturas.
      </p>
      <AffiliateDisclosure />

      {lista.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Bajadas de precio que hemos observado</h2>
          <p className="text-sm text-gray-500 mb-5">
            Comparamos nuestra lectura del {fechaLarga(desde)} con la del {fechaLarga(hasta)}.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {lista.map(({ fila, antes, ahora }) => (
              <Tarjeta
                key={fila.product.slug}
                fila={fila}
                extra={`Antes ${euro(antes)} (${fechaLarga(desde)}), ahora ${euro(ahora)} (${fechaLarga(hasta)})`}
              />
            ))}
          </div>
        </section>
      )}

      {porCategoria.map(({ c, items }) => (
        <section key={c.slug} className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-5">{c.name}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((f) => (
              <Tarjeta key={f.product.slug} fila={f} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
