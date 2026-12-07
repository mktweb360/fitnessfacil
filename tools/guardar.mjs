// guardar.mjs - deja TODO el trabajo pendiente commiteado y subido a GitHub.
// Uso:  node tools/guardar.mjs [--all] ["mensaje opcional"]
// Si hay cambios sin commitear: en main crea la rama wip/<equipo>-<fecha> y commitea ahi;
// en una rama de trabajo commitea en ella. Despues hace push de la rama (tambien si solo
// habia commits sin subir). Los commits WIP no ensucian main: los PR se fusionan con squash.
// Nunca fuerza, nunca borra. Salida 0 = todo en GitHub; 1 = algo no se pudo subir.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { hostname } from "node:os";

const REPOS = ["cuidatumascota", "fitnessfacil", "guiadelpiscina", "juguetestem", "emprendedigital"];
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const argv = process.argv.slice(2);
const todos = argv.includes("--all");
const mensaje = argv.find((a) => !a.startsWith("--"));

const git = (d, ...a) => execFileSync("git", ["-C", d, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const probar = (d, ...a) => { try { return { ok: true, out: git(d, ...a) }; } catch (e) { return { ok: false, out: String(e.stderr || e.message).trim() }; } };

function guardar(nombre, dir) {
  const sucio = git(dir, "status", "--porcelain").split("\n").filter((l) => l && !/tsconfig\.tsbuildinfo\s*$/.test(l));
  let rama = git(dir, "rev-parse", "--abbrev-ref", "HEAD");
  if (sucio.length) {
    if (rama === "main") {
      const t = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
      rama = `wip/${hostname().toLowerCase().replace(/[^a-z0-9]/g, "")}-${t}`;
      git(dir, "switch", "-c", rama);
    }
    git(dir, "add", "-A");
    const c = probar(dir, "commit", "-m", mensaje || `WIP: guardado desde ${hostname()}`);
    if (!c.ok) return `[${nombre}] NO SE PUDO COMMITEAR: ${c.out.split("\n")[0]}`;
    console.log(`[${nombre}] commit en '${rama}' (${sucio.length} archivo(s))`);
  }
  if (rama === "main") {
    const ahead = Number(git(dir, "rev-list", "--count", "origin/main..HEAD"));
    return ahead ? `[${nombre}] main tiene ${ahead} commit(s) sin subir: muevelos a una rama` : null;
  }
  const hayRemota = probar(dir, "rev-parse", "--verify", `origin/${rama}`).ok;
  const pendiente = hayRemota ? Number(git(dir, "rev-list", "--count", `origin/${rama}..HEAD`)) : 1;
  if (!pendiente) { console.log(`[${nombre}] '${rama}' ya esta en GitHub`); return null; }
  const p = probar(dir, "push", "-u", "origin", rama);
  if (!p.ok) return `[${nombre}] PUSH BLOQUEADO en '${rama}': ${p.out.split("\n").slice(0, 4).join(" | ")}`;
  console.log(`[${nombre}] '${rama}' subida a GitHub`);
  return null;
}

let objetivos;
if (todos) objetivos = REPOS.map((r) => [r, join(ROOT, r)]).filter(([, d]) => existsSync(join(d, ".git")));
else { const t = probar(process.cwd(), "rev-parse", "--show-toplevel"); if (!t.ok) { console.error("No estas en un repo git."); process.exit(1); } objetivos = [[t.out.split(/[\\/]/).pop(), t.out]]; }

const fallos = objetivos.map(([n, d]) => guardar(n, d)).filter(Boolean);
fallos.forEach((f) => console.log(f));
console.log(fallos.length ? "\nHay trabajo que NO esta en GitHub. Resuelvelo antes de cambiar de equipo." : "\nTodo el trabajo esta en GitHub.");
process.exit(fallos.length ? 1 : 0);
