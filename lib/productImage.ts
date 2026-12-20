import { syncedImage } from "@/lib/amazon-sync";

type Img = { asin?: string; offers?: import("@/lib/affiliate").Offer[]; image?: string; categorySlug: string };

/** Fotos genéricas por categoría (p. ej. /images/products/maquinas-remo.jpg): no son la foto del producto. */
function isCategoryPlaceholder(p: Img): boolean {
  const img = p.image;
  if (!img || !img.startsWith("/images/products/")) return false;
  const base = img.slice("/images/products/".length).replace(/\.(jpe?g|png|webp)$/i, "");
  return base === p.categorySlug;
}

/**
 * Foto del producto. La imagen oficial sincronizada con su ASIN va primero porque es la que
 * Amazon asocia a esa ficha; después la imagen propia de la ficha, salvo que sea la genérica
 * de la categoría. Si no hay ninguna, devuelve `undefined`: nunca se usa la foto de otro producto.
 */
export function productImage(p: Img): string | undefined {
  return syncedImage(p) ?? (isCategoryPlaceholder(p) ? undefined : p.image);
}
