# tools/ — herramientas comunes de los 5 blogs

Viven aquí (repo fitnessfacil) porque se actualizan con cada `git pull` y no afectan a la web: `tsconfig` solo incluye `.ts/.tsx/.mts` y `verify-build` revisa solo el HTML generado. Se asume que los 5 repos están en la misma carpeta (`Root`), hermanos de `fitnessfacil`.

## Qué viaja con git y qué no

| Se comparte entre equipos (git) | NO se comparte (hay que hacerlo en cada equipo) |
|---|---|
| Código y catálogo de los blogs, `CLAUDE.md`, estas herramientas | `.env.local` con las claves de la Creators API (secreto) |
| Historiales y documentos del proyecto de Claude | La tarea de Windows `SyncBlogs` / `BuscarNichos` |
| La nota con las credenciales en OneDrive | Los resultados de búsqueda `_out/` (locales a cada equipo) |
| | La API: solo responde desde el equipo con red libre (el entorno cloud de Claude no llega) |

## Equipo nuevo (una vez)
1. Instala Git, Node 24 y pnpm; inicia sesión en GitHub (para clonar).
2. Clona este repo: `git clone https://github.com/mktweb360/fitnessfacil.git <Root>\fitnessfacil`
3. Ten a mano el archivo de credenciales (nota de OneDrive `2026/Proyectos/Dropshipping - Amazon/amazon-creators-api-credenciales.txt`).
4. `powershell -ExecutionPolicy Bypass -File <Root>\fitnessfacil\tools\setup-device.ps1 -Credenciales "<ruta al txt>"`
   - clona los repos que falten, escribe los `.env.local` (ignorados por git), borra variables `CREATORS_*` de usuario que pisarían al `.env.local`, y prueba el token (debe decir `OK`).
5. (Opcional, PowerShell como administrador) los dos `schtasks` que imprime el script.

## Al empezar a trabajar (cualquier equipo, cualquier sesion)
- `node tools/preflight.mjs` en el repo (o `node ../fitnessfacil/tools/preflight.mjs` desde otro blog; `--all` para los 5). Hace fetch y, si `main` esta limpio y por detras, `pull --ff-only`. Si algo requiere decision (cambios sin commitear, rama desactualizada, commits en `main`) lo dice y no toca nada. Lista tambien ramas de origin sin fusionar: el trabajo que otro equipo dejo a medias.
- Al terminar cualquier unidad de trabajo, y siempre antes de cambiar de equipo: `node tools/guardar.mjs` (o `--all`). Commitea todo lo pendiente (si estas en `main` crea `wip/<equipo>-<fecha>`) y lo sube. Los commits WIP no ensucian `main`: los PR se fusionan con squash. Lo que no esta en GitHub no existe para los demas equipos.

## Guardas automaticas (git hooks, `tools/hooks/`)
- `pre-commit`: bloquea commits directos en `main`.
- `pre-push`: bloquea subir una rama que no incluya el ultimo `origin/main` (otro equipo ya fusiono algo). Sin red, avisa y deja subir.
- Se activan con `core.hooksPath` apuntando a esta carpeta; `setup-device.ps1` y `sync-blogs.ps1` lo configuran en los 5 repos (se autorrepara en cada sync). No viajan en el `.git`, por eso la config es por equipo.

## Uso diario
- `tools\sync-blogs.ps1` — pone los 5 repos en `main` al día sin forzar nada; si hay algo sin commitear o commits propios, avisa y no toca ese repo.
- `node tools/buscar-nichos.mjs [repo]` — recorre `nichos.json`, filtra APTO (vendido por Amazon + stock) y que no esté ya en el catálogo; escribe `<Root>/_out/candidatos-AAAA-MM-DD.json`.
- `node tools/buscar-asin.mjs "palabras"` o `--asin=A,B` — búsqueda o verificación puntual.
- `node tools/test-token.mjs` — diagnóstico del token (no imprime claves).

## Reglas que no cambian
Solo productos vendidos por Amazon con stock (la API es la verificación); sin precios, valoraciones ni reseñas; flujo del `CLAUDE.md` de cada repo (rama, PR, build, vista previa, fusión, verificación en vivo). `nichos.json` es editable: son solo palabras de búsqueda, no afirmaciones.

## Si algo falla
- Token 401 `invalid_client`: casi siempre variables de usuario `CREATORS_*` antiguas (ejecuta `setup-device.ps1` de nuevo) o secreto mal copiado.
- `AssociateNotEligible`: Amazon exige 10 ventas cualificadas en 30 días; solo se ve en el panel de Afiliados.
