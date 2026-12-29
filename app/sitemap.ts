import type { MetadataRoute } from "next";
import { categories, products } from "@/data/products";
import { posts } from "@/data/posts";
import { isFeaturedProduct } from "@/lib/indexable";
import { DIRECTORIO_ACTIVO, getFichas } from "@/lib/directorio";

const BASE = "https://www.fitnessfacil.es";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/tienda`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/outlet`, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/sobre-nosotros`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/contacto`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/aviso-legal`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/politica-de-privacidad`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/politica-de-cookies`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const catPages: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${BASE}/tienda/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const productPages: MetadataRoute.Sitemap = products.filter((p) => !p.unavailable && isFeaturedProduct(p.slug)).map((p) => ({
    url: `${BASE}/tienda/${p.categorySlug}/${p.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const blogPages: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${BASE}/blog/${p.slug}`,
    lastModified: new Date(p.updated ?? p.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Directorio (apagado por defecto): solo las fichas que MktOS marca como indexables; la portada, con 5 o más fichas.
  const fichas = DIRECTORIO_ACTIVO ? await getFichas() : [];
  const directorioPages: MetadataRoute.Sitemap = [
    ...(fichas.length >= 5 ? [{ url: `${BASE}/directorio`, changeFrequency: "weekly" as const, priority: 0.5 }] : []),
    ...fichas.filter((f) => f.indexable).map((f) => ({ url: `${BASE}/directorio/${f.slug}`, lastModified: new Date(f.updatedAt), changeFrequency: "monthly" as const, priority: 0.4 })),
  ];

  return [...staticPages, ...catPages, ...productPages, ...blogPages, ...directorioPages];
}
