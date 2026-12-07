// Recorre tools/nichos.json, busca cada palabra clave en Amazon.es y deja los candidatos APTO
// (vendidos por Amazon, con stock y que aun NO estan en el catalogo del blog) en <carpeta de repos>/_out/candidatos-AAAA-MM-DD.json
//   node tools/buscar-nichos.mjs            todos los blogs
//   node tools/buscar-nichos.mjs emprendedigital   solo uno
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, REPOS, cargarEnv, pedirToken, buscar, asinsDelCatalogo, sleep } from "./lib-creators.mjs";

const nichos = JSON.parse(readFileSync(join(import.meta.dirname, "nichos.json"), "utf8"));
const solo = process.argv[2];
cargarEnv();
const token = await pedirToken();
const hoy = new Date().toISOString().slice(0, 10);
const resultado = { fecha: hoy, repos: {} };
let errores = 0;

for (const repo of REPOS) {
  if (solo && solo !== repo) continue;
  const palabras = nichos[repo] ?? [];
  const enCatalogo = asinsDelCatalogo(repo);
  const vistos = new Set(), lista = [];
  for (const kw of palabras) {
    try {
      for (const it of await buscar(token, kw)) {
        if (it.apto && !enCatalogo.has(it.asin) && !vistos.has(it.asin)) { vistos.add(it.asin); lista.push({ ...it, palabraClave: kw }); }
      }
      console.log(`[${repo}] "${kw}": ${lista.length} candidatos acumulados`);
    } catch (e) { errores++; console.error(`[${repo}] "${kw}" fallo: ${e.message}`); }
    await sleep(1500);
  }
  resultado.repos[repo] = lista;
}

const dir = join(ROOT, "_out"); mkdirSync(dir, { recursive: true });
const f = join(dir, `candidatos-${hoy}.json`);
writeFileSync(f, JSON.stringify(resultado, null, 1));
const total = Object.values(resultado.repos).reduce((n, l) => n + l.length, 0);
console.log(`\n${total} candidatos nuevos APTO. Guardado en ${f}${errores ? ` (${errores} busquedas fallidas)` : ""}`);
process.exit(errores && !total ? 1 : 0);
