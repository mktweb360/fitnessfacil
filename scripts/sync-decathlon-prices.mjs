// Precios de Decathlon para la página /outlet, a partir del feed de producto (panel de afiliados, feed 107).
// Uso:  node scripts/sync-decathlon-prices.mjs ruta/al/feed.xml [AAAA-MM-DD]
// El feed se descarga con la URL del panel (lleva un token): ni la URL ni el token se guardan en el repo.
// Solo se leen los productos de data/products.ts que tienen oferta de Decathlon (por código de modelo, `mc`).
// El feed trae un precio por talla y no trae precio anterior, descuento ni stock: no se afirma ninguna rebaja.
// Genera data/decathlon-prices.json (precios vigentes, con fecha) y añade la foto del día a
// data/decathlon-price-history.json (una entrada por fecha), de donde la web calcula las bajadas observadas.
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const feedPath = process.argv[2];
if (!feedPath || !existsSync(feedPath)) {
  console.error("Uso: node scripts/sync-decathlon-prices.mjs ruta/al/feed.xml [AAAA-MM-DD]");
  process.exit(1);
}
const fecha = process.argv[3] || new Date(statSync(feedPath).mtimeMs).toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
  console.error("La fecha debe ser AAAA-MM-DD");
  process.exit(1);
}

// Códigos de modelo del catálogo con oferta de Decathlon.
const catalogo = readFileSync(join(root, "data", "products.ts"), "utf8");
const mcs = new Set([...catalogo.matchAll(/store:\s*"decathlon"[^}]*?mc:\s*"(\d+)"/g)].map((m) => m[1]));
if (mcs.size === 0) {
  console.error("No se encontró ningún código de modelo de Decathlon en data/products.ts");
  process.exit(1);
}

const xml = readFileSync(feedPath, "utf8");
const precios = {};
const reItem = /<item>([\s\S]*?)<\/item>/g;
let m;
while ((m = reItem.exec(xml))) {
  const b = m[1];
  const id = (b.match(/<ModelID>\s*(\d+)\s*<\/ModelID>/) || [])[1];
  if (!id || !mcs.has(id)) continue;
  const p = parseFloat((b.match(/<Price>\s*([\d.]+)\s*<\/Price>/) || [])[1]);
  if (!Number.isFinite(p) || p <= 0) continue;
  const e = precios[id] || { min: p, max: p };
  e.min = Math.min(e.min, p);
  e.max = Math.max(e.max, p);
  precios[id] = e;
}

const sinPrecio = [...mcs].filter((id) => !precios[id]);
writeFileSync(
  join(root, "data", "decathlon-prices.json"),
  JSON.stringify({ fecha, fuente: "Feed de producto de Decathlon (panel de afiliados)", precios }, null, 2) + "\n"
);

const histPath = join(root, "data", "decathlon-price-history.json");
const hist = existsSync(histPath) ? JSON.parse(readFileSync(histPath, "utf8")) : {};
hist[fecha] = Object.fromEntries(Object.entries(precios).map(([id, e]) => [id, e.min]));
const ordenado = Object.fromEntries(Object.entries(hist).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(histPath, JSON.stringify(ordenado, null, 2) + "\n");

console.log(`Fecha ${fecha}: ${Object.keys(precios).length} de ${mcs.size} modelos con precio.`);
if (sinPrecio.length) console.log(`Sin precio en el feed (no se mostrarán en /outlet): ${sinPrecio.join(", ")}`);
