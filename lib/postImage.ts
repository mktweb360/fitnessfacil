import { products } from "@/data/products";
import { productImage } from "@/lib/productImage";
import type { Post } from "@/data/posts";

const productBySlug = new Map(products.map((p) => [p.slug, p]));

/**
 * Imagen de un artículo: la propia si la tiene; si no, la foto del primer producto
 * citado en el artículo que tenga imagen y siga disponible.
 */
export function postImage(post: Post): string | undefined {
  if (post.image) return post.image;
  for (const slug of post.relatedProducts ?? []) {
    const p = productBySlug.get(slug);
    const img = p && !p.unavailable ? productImage(p) : undefined;
    if (img) return img;
  }
  return undefined;
}
