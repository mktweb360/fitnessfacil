import Link from "next/link";
import { Product } from "@/data/products";
import { productImage } from "@/lib/productImage";

export default function ProductCard({ product }: { product: Product }) {
  const imgSrc = productImage(product);
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow flex flex-col">
      <Link href={`/tienda/${product.categorySlug}/${product.slug}`} className="block overflow-hidden bg-gray-50">
        {imgSrc ? (
          <img src={imgSrc} alt={product.name} className="w-full h-44 object-cover hover:scale-105 transition-transform duration-300" loading="lazy" />
        ) : (
          <div className="flex h-44 w-full items-center justify-center bg-gray-100 text-xs text-gray-400">Foto no disponible</div>
        )}
      </Link>
      <div className="p-5 flex flex-col flex-1">
        {product.badge && (
          <span className="self-start text-xs font-bold text-white bg-orange-500 px-2 py-0.5 rounded-full mb-3">
            {product.badge}
          </span>
        )}
        <h3 className="font-bold text-gray-900 mb-2 leading-snug">{product.name}</h3>
        <p className="text-sm text-gray-600 mb-4 flex-1">{product.shortDescription}</p>
        {product.isSupplement && (
          <p className="text-xs text-blue-700 bg-blue-50 border border-blue-100 rounded px-2 py-1 mb-3">
            ⚕️ Consulta con un médico antes de tomar suplementos
          </p>
        )}
        <Link
          href={`/tienda/${product.categorySlug}/${product.slug}`}
          className="block text-center border border-green-600 text-green-700 hover:bg-green-50 font-semibold py-2.5 px-3 rounded-lg transition-colors text-sm"
        >
          Ver análisis →
        </Link>
      </div>
    </div>
  );
}
