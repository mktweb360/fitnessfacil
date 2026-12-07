# setup-device.ps1 - deja un equipo listo para trabajar con los 5 blogs y la Creators API.
# Uso (una vez por equipo):
#   powershell -ExecutionPolicy Bypass -File <ruta>\fitnessfacil\tools\setup-device.ps1 -Credenciales "<ruta>\amazon-creators-api-credenciales.txt"
# Hace: clona los repos que falten, lee ID y secreto del archivo, borra variables de usuario CREATORS_* que
# pisarian al .env.local, escribe .env.local (ignorado por git) en cada repo y prueba el token.
# NO imprime las claves. Root = carpeta que contiene los 5 repos (por defecto, dos niveles por encima de este script).
param(
  [Parameter(Mandatory = $true)][string]$Credenciales,
  [string]$Root = (Split-Path (Split-Path $PSScriptRoot))
)
$repos = "cuidatumascota","fitnessfacil","guiadelpiscina","juguetestem","emprendedigital"

foreach ($c in "git","node") {
  if (-not (Get-Command $c -ErrorAction SilentlyContinue)) { Write-Host "Falta '$c' en el PATH. Instalalo y repite." -ForegroundColor Red; exit 1 }
}
if (-not (Test-Path $Credenciales)) { Write-Host "No existe el archivo: $Credenciales" -ForegroundColor Red; exit 1 }

$t = Get-Content -Raw $Credenciales
$id  = [regex]::Match($t, 'amzn1\.application-oa2-client\.[0-9a-f]+').Value
$sec = [regex]::Match($t, 'amzn1\.oa2-cs\.v1\.[0-9a-zA-Z]+').Value
Write-Host ("ID encontrado: " + [bool]$id + " | Secreto encontrado: " + [bool]$sec)
if (-not ($id -and $sec)) { Write-Host "No se pudieron leer las dos claves del archivo." -ForegroundColor Red; exit 1 }

# Variables de usuario antiguas: pisan al .env.local (loadEnvFile no sobrescribe variables ya definidas)
foreach ($v in "CREATORS_CLIENT_ID","CREATORS_CLIENT_SECRET") {
  [Environment]::SetEnvironmentVariable($v, $null, "User")
  Remove-Item "Env:$v" -ErrorAction SilentlyContinue
}

foreach ($r in $repos) {
  $p = Join-Path $Root $r
  if (-not (Test-Path (Join-Path $p ".git"))) {
    Write-Host "[$r] no existe: clonando..." -ForegroundColor Yellow
    git clone "https://github.com/mktweb360/$r.git" $p
    if ($LASTEXITCODE -ne 0) { Write-Host "[$r] clone fallo (credenciales de GitHub?)" -ForegroundColor Red; continue }
  }
  $hooks = (Join-Path $Root "fitnessfacil\tools\hooks") -replace '\\','/'
  if (Test-Path $hooks) { git -C $p config core.hooksPath $hooks; Write-Host "[$r] guardas git activadas" -ForegroundColor Green }
  git -C $p check-ignore -q .env.local
  if ($LASTEXITCODE -ne 0) { Write-Host "[$r] .env.local NO esta ignorado por git: no escribo" -ForegroundColor Red; continue }
  $contenido = "CREATORS_CLIENT_ID=$id`nCREATORS_CLIENT_SECRET=$sec`n"
  [IO.File]::WriteAllText((Join-Path $p ".env.local"), $contenido, (New-Object Text.UTF8Encoding($false)))
  Write-Host "[$r] .env.local escrito" -ForegroundColor Green
}

Write-Host "`nProbando el token..."
node (Join-Path $PSScriptRoot "test-token.mjs")

Write-Host @"

Equipo configurado. Pasos opcionales:
  - Sincronizar al iniciar sesion (PowerShell como administrador):
    schtasks /Create /TN "SyncBlogs" /SC ONLOGON /TR "powershell -ExecutionPolicy Bypass -File $PSScriptRoot\sync-blogs.ps1" /F
  - Busqueda de candidatos cada 3 dias (PowerShell como administrador):
    schtasks /Create /TN "BuscarNichos" /SC DAILY /MO 3 /ST 07:30 /TR "node $PSScriptRoot\buscar-nichos.mjs" /F
  - En cada repo, para compilar:  pnpm install
"@
