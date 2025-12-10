# Script para subir el proyecto a GitHub
# Sistema RRHH Capibara

# IMPORTANTE: Antes de ejecutar este script:
# 1. Crea el repositorio en GitHub: https://github.com/new
#    - Nombre sugerido: sistema-rrhh-capibara
#    - Descripción: Sistema de Recursos Humanos Capibara
#    - Visibilidad: Private (recomendado) o Public
#    - NO inicialices con README, .gitignore o licencia
#
# 2. Reemplaza TU_USUARIO con tu nombre de usuario de GitHub
# 3. Reemplaza TU_REPOSITORIO con el nombre del repositorio creado

# ============================================
# PASO 1: Verificar archivos .env
# ============================================
Write-Host "⚠️  IMPORTANTE: Verifica que los archivos .env NO se suban al repositorio" -ForegroundColor Yellow
Write-Host "Archivos .env encontrados:" -ForegroundColor Cyan
Get-ChildItem -Path . -Filter ".env" -Recurse -File | Select-Object FullName

Write-Host "`n¿Los archivos .env están en .gitignore? (Presiona Enter para continuar)" -ForegroundColor Yellow
Read-Host

# ============================================
# PASO 2: Agregar archivos al staging
# ============================================
Write-Host "`n📦 Agregando archivos al repositorio..." -ForegroundColor Green
git add .
git add README.md
git add .gitignore
git add database/
git add reporteador-carbone/
git add rrhh-reporteador/

# ============================================
# PASO 3: Commit inicial
# ============================================
Write-Host "`n💾 Creando commit inicial..." -ForegroundColor Green
git commit -m "feat: Configuración inicial del Sistema RRHH Capibara

- Backend estructura organizacional
- Backend recursos humanos  
- Frontend estructura organizacional
- Frontend recursos humanos
- Reporteador Carbone
- RRHH Reporteador
- Scripts de base de datos
- Documentación inicial"

# ============================================
# PASO 4: Configurar repositorio remoto
# ============================================
Write-Host "`n🔗 Configurando repositorio remoto..." -ForegroundColor Green
Write-Host "Ingresa tu nombre de usuario de GitHub:" -ForegroundColor Cyan
$usuario = Read-Host
Write-Host "Ingresa el nombre del repositorio (ejemplo: sistema-rrhh-capibara):" -ForegroundColor Cyan
$repositorio = Read-Host

$urlRemoto = "https://github.com/$usuario/$repositorio.git"

# Verificar si ya existe un remoto llamado 'origin'
$remotoExistente = git remote get-url origin 2>$null
if ($remotoExistente) {
    Write-Host "⚠️  Ya existe un remoto 'origin': $remotoExistente" -ForegroundColor Yellow
    Write-Host "¿Deseas reemplazarlo? (S/N):" -ForegroundColor Yellow
    $respuesta = Read-Host
    if ($respuesta -eq "S" -or $respuesta -eq "s") {
        git remote remove origin
        git remote add origin $urlRemoto
        Write-Host "✅ Remoto actualizado" -ForegroundColor Green
    }
} else {
    git remote add origin $urlRemoto
    Write-Host "✅ Remoto agregado: $urlRemoto" -ForegroundColor Green
}

# ============================================
# PASO 5: Verificar rama principal
# ============================================
Write-Host "`n🌿 Verificando rama principal..." -ForegroundColor Green
$ramaActual = git branch --show-current
Write-Host "Rama actual: $ramaActual" -ForegroundColor Cyan

if ($ramaActual -ne "main") {
    Write-Host "Renombrando rama a 'main'..." -ForegroundColor Yellow
    git branch -M main
}

# ============================================
# PASO 6: Push al repositorio
# ============================================
Write-Host "`n🚀 Subiendo archivos a GitHub..." -ForegroundColor Green
Write-Host "Ejecutando: git push -u origin main" -ForegroundColor Cyan
git push -u origin main

# ============================================
# PASO 7: Verificación final
# ============================================
Write-Host "`n✅ ¡Proceso completado!" -ForegroundColor Green
Write-Host "Tu repositorio está disponible en: https://github.com/$usuario/$repositorio" -ForegroundColor Cyan
Write-Host "`n📋 Próximos pasos:" -ForegroundColor Yellow
Write-Host "1. Verifica que los archivos .env NO estén en el repositorio" -ForegroundColor White
Write-Host "2. Configura los secretos en GitHub si usas CI/CD" -ForegroundColor White
Write-Host "3. Actualiza el README.md con información específica de tu proyecto" -ForegroundColor White
Write-Host "4. Considera crear un archivo .env.sample para cada proyecto" -ForegroundColor White
