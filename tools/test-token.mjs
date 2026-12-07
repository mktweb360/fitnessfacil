// Diagnostico: pide un token y muestra el estado. No imprime claves.
import { cargarEnv, pedirToken } from "./lib-creators.mjs";
const f = cargarEnv();
console.log(f ? `Leido ${f}` : "Sin .env.local");
const id = process.env.CREATORS_CLIENT_ID ?? "", sec = process.env.CREATORS_CLIENT_SECRET ?? "";
console.log(`ID: ${id.length} caracteres (esperado 61), empieza por ${id.slice(0, 28)} | secreto: ${sec.length} caracteres (esperado 80), empieza por ${sec.slice(0, 14)}`);
try { await pedirToken(); console.log("OK: token recibido"); } catch (e) { console.log("FALLO:", e.message); process.exit(1); }
