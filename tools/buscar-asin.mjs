// Busca o verifica productos en Amazon.es con la Creators API. No escribe en ningun repo.
//   node tools/buscar-asin.mjs "webcam 1080p"          busca por palabra clave (10 resultados)
//   node tools/buscar-asin.mjs --asin=B0AAA,B0BBB      verifica ASIN concretos
// APTO = vendido por Amazon + con stock. Guarda el resultado en <carpeta de repos>/_out/candidatos.json
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT, cargarEnv, pedirToken, buscar, verificar } from "./lib-creators.mjs";

const arg = process.argv[2] ?? "";
if (!arg) { console.log('Uso: node tools/buscar-asin.mjs "palabras" | --asin=A,B'); process.exit(1); }
cargarEnv();
const token = await pedirToken();
const out = arg.startsWith("--asin=") ? await verificar(token, arg.slice(7).split(",")) : await buscar(token, arg);
for (const o of out) console.log(`${o.apto ? "APTO " : "no   "} ${o.asin}  [${o.merchant ?? "sin oferta"} | ${o.availability ?? "-"}]  ${(o.title ?? "").slice(0, 90)}`);
if (!out.length) console.log("Sin resultados.");
const dir = join(ROOT, "_out"); mkdirSync(dir, { recursive: true });
const f = join(dir, "candidatos.json");
const prev = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : [];
writeFileSync(f, JSON.stringify([...prev, { consulta: arg, fecha: new Date().toISOString().slice(0, 10), resultados: out }], null, 1));
console.log(`\n${out.filter((o) => o.apto).length} aptos de ${out.length}. Guardado en ${f}`);
