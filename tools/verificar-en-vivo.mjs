// verificar-en-vivo.mjs - comprueba el sitio publicado, en modo lectura.
// Uso: node tools/verificar-en-vivo.mjs https://www.fitnessfacil.es [--max=N]
// Lee el sitemap y revisa cada URL. FALLA (exit 1) si hay: HTTP distinto de 200, sin canonical absoluto,
// sin la etiqueta GA4 del repo, precio en euros escrito, o enlace de producto/busqueda de amazon.es sin el tag de afiliado.
// Avisa (sin fallar) de: <title> de mas de 70 caracteres y paginas con noindex dentro del sitemap.
// Solo hace GET a su propio dominio (nunca a Amazon ni Decathlon). Pausa corta entre peticiones.
import { readFileSync } from "node:fs";

const base = (process.argv[2] || "").replace(/\/$/, "");
if (!base) { console.error("Falta la URL base."); process.exit(2); }
const max = Number((process.argv.find((a) => a.startsWith("--max=")) || "").split("=")[1]) || Infinity;
const TAG = "cclaserdepi01-21";
// Rutas con excepción documentada de precios (scripts/compliance-allow.json): la misma lista que usa verify-build.
let permitidas = [];
try { permitidas = JSON.parse(readFileSync(new URL("../scripts/compliance-allow.json", import.meta.url), "utf8")).paths || []; } catch {}
const ga = (readFileSync("components/Analytics.tsx", "utf8").match(/GA_ID = "(G-[A-Z0-9]+)"/) || [])[1];
if (!ga) { console.error("No encuentro GA_ID en components/Analytics.tsx"); process.exit(2); }

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { redirect: "manual", headers: { "user-agent": "verificar-en-vivo/1 (mkt web 360)" } }); return { status: r.status, text: await r.text() }; }
    catch (e) { if (i === 2) return { status: 0, text: String(e) }; await dormir(1500); }
  }
}

const sm = await get(`${base}/sitemap.xml`);
if (sm.status !== 200) { console.error(`sitemap.xml devolvio ${sm.status}`); process.exit(1); }
let urls = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
urls = [...new Set(urls)].slice(0, max);
console.log(`Sitemap: ${urls.length} URLs. GA4: ${ga}`);

const fallos = [], avisos = [];
for (const u of urls) {
  const r = await get(u);
  if (r.status !== 200) { fallos.push(`${u}  HTTP ${r.status}`); await dormir(150); continue; }
  const h = r.text;
  const canonical = (h.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/) || h.match(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/) || [])[1];
  if (!canonical || !/^https:\/\//.test(canonical)) fallos.push(`${u}  sin canonical absoluto`);
  if (!h.includes(ga)) fallos.push(`${u}  sin GA4 ${ga}`);
  if (/\d+[,.]\d{2}\s?€/.test(h) && !permitidas.includes(new URL(u).pathname.replace(/\/$/, "") || "/")) fallos.push(`${u}  precio en euros escrito`);
  for (const m of h.matchAll(/href="(https?:\/\/(?:www\.)?amazon\.es[^"]*)"/g)) {
    // Solo enlaces de producto o busqueda (/dp/, /gp/product, /s?): las paginas de ayuda de Amazon no llevan tag
    if (/amazon\.es\/(?:[^"]*\/)?(?:dp|gp\/product)\/|amazon\.es\/s[?\/]/.test(m[1]) && !m[1].includes(`tag=${TAG}`)) { fallos.push(`${u}  enlace a amazon.es sin tag: ${m[1].slice(0, 80)}`); break; }
  }
  const title = ((h.match(/<title>([^<]*)<\/title>/) || [])[1] || "").trim();
  if (title.length > 70) avisos.push(`${u}  title de ${title.length} caracteres`);
  if (/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/.test(h)) avisos.push(`${u}  noindex dentro del sitemap`);
  await dormir(150);
}

avisos.slice(0, 20).forEach((a) => console.log("AVISO  " + a));
if (fallos.length) { fallos.slice(0, 50).forEach((f) => console.log("FALLO  " + f)); console.log(`\n${fallos.length} fallo(s) en ${urls.length} URLs.`); process.exit(1); }
console.log(`\nOK: ${urls.length} URLs sin fallos (${avisos.length} aviso(s)).`);
