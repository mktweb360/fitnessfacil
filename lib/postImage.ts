import { products } from "@/data/products";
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
    if (p?.image && !p.unavailable) return p.image;
  }
  return undefined;
}
