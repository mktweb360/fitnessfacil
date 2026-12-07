# sync-blogs.ps1 - pone al dia los 5 repos de blogs sin destruir nada.
# Uso:  powershell -ExecutionPolicy Bypass -File <ruta>\fitnessfacil\tools\sync-blogs.ps1
# Reglas: solo fetch + checkout main + pull --ff-only. Si hay cambios sin
# commitear o commits que main no tiene, NO toca ese repo y lo avisa.
# Descarta unicamente tsconfig.tsbuildinfo (archivo generado por TypeScript).
# Root = carpeta que contiene los 5 repos (por defecto, dos niveles por encima de este script).
param([string]$Root = (Split-Path (Split-Path $PSScriptRoot)))

$repos = "cuidatumascota","fitnessfacil","guiadelpiscina","juguetestem","emprendedigital"
$problemas = 0

foreach ($r in $repos) {
  $p = Join-Path $Root $r
  if (-not (Test-Path (Join-Path $p ".git"))) {
    Write-Host "[$r] NO EXISTE en $Root (usa tools\setup-device.ps1)" -ForegroundColor Yellow; $problemas++; continue
  }

  # Guardas comunes (no commit en main, no subir ramas desactualizadas): se autorreparan en cada sync
  $hooks = (Join-Path $Root "fitnessfacil\tools\hooks") -replace '\\','/'
  if (Test-Path $hooks) { git -C $p config core.hooksPath $hooks }

  git -C $p fetch origin --quiet 2>$null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[$r] fetch fallo (red o credenciales): no toco nada" -ForegroundColor Yellow; $problemas++; continue
  }

  $sucio = git -C $p status --porcelain | Where-Object { $_ -notmatch 'tsconfig\.tsbuildinfo\s*$' }
  if ($sucio) {
    Write-Host "[$r] CAMBIOS SIN COMMITEAR: no toco nada" -ForegroundColor Yellow
    $sucio | ForEach-Object { Write-Host "      $_" }
    $problemas++; continue
  }

  $rama = (git -C $p rev-parse --abbrev-ref HEAD).Trim()
  $propios = git -C $p log origin/main..HEAD --oneline
  if ($propios) {
    Write-Host "[$r] rama '$rama' tiene commits que main NO tiene: no toco nada" -ForegroundColor Yellow
    $propios | ForEach-Object { Write-Host "      $_" }
    $problemas++; continue
  }

  git -C $p checkout -- tsconfig.tsbuildinfo 2>$null
  git -C $p checkout main --quiet
  git -C $p pull --ff-only --quiet
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[$r] pull --ff-only fallo (divergencia): no fuerzo nada" -ForegroundColor Yellow; $problemas++; continue
  }

  $estado = (git -C $p status -sb | Select-Object -First 1)
  $ultimo = (git -C $p log --oneline -1)
  Write-Host "[$r] OK  $estado  |  $ultimo" -ForegroundColor Green
}

if ($problemas -gt 0) {
  Write-Host "`n$problemas repo(s) requieren revision manual. No se ha forzado nada." -ForegroundColor Yellow
  exit 1
}
Write-Host "`nLos 5 repos estan en main y al dia con origin." -ForegroundColor Green
exit 0
