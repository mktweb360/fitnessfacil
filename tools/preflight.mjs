// preflight.mjs - deja el repo al dia ANTES de trabajar, sin forzar nada.
// Uso:  node tools/preflight.mjs            (repo de la carpeta actual)
//       node tools/preflight.mjs --all      (los 5 blogs, hermanos de fitnessfacil)
//       node tools/preflight.mjs --solo-leer (solo fetch y informe, sin pull)
// Hace: git fetch; si esta en main, limpio y por detras -> pull --ff-only.
// No hace nunca: reset, rebase, stash, checkout de ramas ni borrar nada.
// Informa tambien de ramas de origin con trabajo sin fusionar (lo que otro equipo dejo a medias).
// Salida 0 = todo listo; 1 = algo requiere decision humana.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPOS = ["cuidatumascota", "fitnessfacil", "guiadelpiscina", "juguetestem", "emprendedigital"];
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const args = new Set(process.argv.slice(2));
const soloLeer = args.has("--solo-leer");

function git(dir, ...a) {
  return execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}
function intentar(dir, ...a) {
  try { return { ok: true, out: git(dir, ...a) }; } catch (e) { return { ok: false, out: String(e.stderr || e.message).trim() }; }
}

function revisar(nombre, dir) {
  const avisos = [];
  const f = intentar(dir, "fetch", "origin", "--prune", "--quiet");
  if (!f.ok) return { nombre, estado: "REVISAR", detalle: `fetch fallo (sin red o credenciales): ${f.out.split("\n")[0]}`, avisos };

  const rama = git(dir, "rev-parse", "--abbrev-ref", "HEAD");
  const sucio = git(dir, "status", "--porcelain").split("\n").filter((l) => l && !/tsconfig\.tsbuildinfo\s*$/.test(l));
  const detrasMain = Number(git(dir, "rev-list", "--count", "HEAD..origin/main"));
  const delanteMain = Number(git(dir, "rev-list", "--count", "origin/main..HEAD"));

  // Trabajo en curso en otras ramas de origin (otro equipo o sesion que no llego a fusionar)
  const sinFusionar = intentar(dir, "for-each-ref", "--no-merged=origin/main", "--format=%(refname:short)|%(committerdate:short)|%(authorname)", "refs/remotes/origin");
  if (sinFusionar.ok && sinFusionar.out) {
    for (const l of sinFusionar.out.split("\n")) {
      const [ref, fecha, autor] = l.split("|");
      if (ref === "origin/HEAD" || ref === "origin/main") continue;
      avisos.push(`rama sin fusionar en origin: ${ref.replace("origin/", "")} (ultimo commit ${fecha}, ${autor})`);
    }
  }

  if (sucio.length) {
    return { nombre, estado: "REVISAR", detalle: `rama '${rama}' con cambios sin commitear (no toco nada):\n      ${sucio.join("\n      ")}`, avisos };
  }
  if (rama === "main") {
    if (delanteMain > 0) return { nombre, estado: "REVISAR", detalle: `main local tiene ${delanteMain} commit(s) que origin/main no tiene: no se commitea en main; mueve eso a una rama`, avisos };
    if (detrasMain > 0) {
      if (soloLeer) return { nombre, estado: "REVISAR", detalle: `main va ${detrasMain} commit(s) por detras de origin (modo solo lectura)`, avisos };
      const p = intentar(dir, "pull", "--ff-only", "--quiet");
      if (!p.ok) return { nombre, estado: "REVISAR", detalle: `pull --ff-only fallo: ${p.out.split("\n")[0]}`, avisos };
      return { nombre, estado: "ACTUALIZADO", detalle: `main avanzo ${detrasMain} commit(s): ${git(dir, "log", "--oneline", "-1")}`, avisos };
    }
    return { nombre, estado: "OK", detalle: `main al dia: ${git(dir, "log", "--oneline", "-1")}`, avisos };
  }
  // En una rama de trabajo
  if (detrasMain > 0) {
    return { nombre, estado: "REVISAR", detalle: `rama '${rama}' no incluye ${detrasMain} commit(s) nuevos de origin/main. Antes de seguir: git rebase origin/main (o crea la rama de nuevo desde main si aun no tiene trabajo)`, avisos };
  }
  return { nombre, estado: "OK", detalle: `rama '${rama}' basada en el main actual (${delanteMain} commit(s) propios)`, avisos };
}

let objetivos;
if (args.has("--all")) {
  objetivos = REPOS.map((r) => [r, join(ROOT, r)]);
} else {
  const top = intentar(process.cwd(), "rev-parse", "--show-toplevel");
  if (!top.ok) { console.error("No estas dentro de un repo git. Usa --all o entra en la carpeta de un blog."); process.exit(1); }
  objetivos = [[top.out.split(/[\\/]/).pop(), top.out]];
}

let problemas = 0;
for (const [nombre, dir] of objetivos) {
  if (!existsSync(join(dir, ".git"))) { console.log(`[${nombre}] REVISAR  no existe en ${dir} (usa tools/setup-device.ps1)`); problemas++; continue; }
  const r = revisar(nombre, dir);
  console.log(`[${r.nombre}] ${r.estado}  ${r.detalle}`);
  for (const a of r.avisos) console.log(`      aviso: ${a}`);
  if (r.estado === "REVISAR") problemas++;
}
console.log(problemas ? `\n${problemas} repo(s) requieren decision antes de trabajar. No se ha forzado nada.` : "\nListo para trabajar.");
process.exit(problemas ? 1 : 0);
