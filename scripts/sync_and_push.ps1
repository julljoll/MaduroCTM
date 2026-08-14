# SCRIPT DE SINCRONIZACION Y SUBIDA AUTOMATICA A GITHUB - MADURO CTM v2.0
param (
    [string]$Msg = ""
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot

Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "Maduro CTM - Sincronizacion y Despliegue a GitHub" -ForegroundColor Yellow
Write-Host "================================================================" -ForegroundColor Cyan

Set-Location $RepoRoot

# 1. Validar estado de Git
Write-Host "`n[1/4] Verificando compilacion de Next.js..." -ForegroundColor Blue
cmd.exe /c "npm run build"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error en la compilacion. Abortando subida." -ForegroundColor Red
    exit 1
}
Write-Host "Compilacion exitosa." -ForegroundColor Green

# 2. Preparar mensaje de commit
if ([string]::IsNullOrWhiteSpace($Msg)) {
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm"
    $Msg = "feat(pwa): auto-sync update [$timestamp] - pulse markers, gps fix and canonical docs"
}

# 3. Agregar archivos y crear commit
Write-Host "`n[2/4] Preparando commit Git..." -ForegroundColor Blue
git add -A
git commit -m "$Msg"

# 4. Enviar a GitHub
Write-Host "`n[3/4] Enviando a GitHub (git push origin main)..." -ForegroundColor Blue
git push origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al hacer git push a GitHub." -ForegroundColor Red
    exit 1
}

Write-Host "`n[4/4] Sincronizacion completada con exito." -ForegroundColor Green
Write-Host "Repositorio: https://github.com/julljoll/MaduroCTM" -ForegroundColor Cyan
