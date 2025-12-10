# Comandos Git para subir el Sistema RRHH Capibara a GitHub

## ANTES DE EMPEZAR

### 1. Crear el repositorio en GitHub
1. Ve a https://github.com/new
2. Nombre del repositorio: `sistema-rrhh-capibara`
3. Descripción: "Sistema de Recursos Humanos Capibara - Gestión de estructura organizacional, asistencias y reportes"
4. Visibilidad: **Private** (recomendado)
5. **NO** marques ninguna opción de inicialización
6. Haz clic en "Create repository"

### 2. Verificar archivos sensibles
Asegúrate de que los archivos `.env` NO se suban al repositorio. Ya están en `.gitignore`.

---

## COMANDOS PARA EJECUTAR

### Opción A: Usando el script automatizado (Recomendado)

```powershell
# Ejecutar el script
cd "C:\SISTEMAS 2025\capibara"
.\subir-a-github.ps1
```

### Opción B: Comandos manuales

```bash
# 1. Ir al directorio del proyecto
cd "C:\SISTEMAS 2025\capibara"

# 2. Verificar estado de Git
git status

# 3. Agregar todos los archivos
git add .
git add README.md
git add .gitignore
git add database/
git add reporteador-carbone/
git add rrhh-reporteador/

# 4. Crear commit inicial
git commit -m "feat: Configuración inicial del Sistema RRHH Capibara

- Backend estructura organizacional
- Backend recursos humanos  
- Frontend estructura organizacional
- Frontend recursos humanos
- Reporteador Carbone
- RRHH Reporteador
- Scripts de base de datos
- Documentación inicial"

# 5. Configurar repositorio remoto
# Reemplaza TU_USUARIO y TU_REPOSITORIO con tus datos
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git

# O si ya existe el remoto:
git remote set-url origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git

# 6. Verificar rama principal
git branch -M main

# 7. Subir al repositorio
git push -u origin main
```

---

## VERIFICACIONES DE SEGURIDAD

### Archivos que NO deben subirse:
- ❌ `.env` (archivos de configuración con credenciales)
- ❌ `node_modules/` (dependencias)
- ❌ `dist/` y `build/` (archivos compilados)
- ❌ `.next/` (caché de Next.js)
- ❌ Archivos de base de datos locales
- ❌ Certificados y claves privadas

### Verificar antes de hacer push:
```bash
# Ver qué archivos se van a subir
git status

# Ver el contenido del último commit
git show --name-only

# Verificar que .env esté ignorado
git check-ignore .env
git check-ignore **/.env
```

---

## COMANDOS ÚTILES DESPUÉS DEL PUSH

### Ver el historial
```bash
git log --oneline
```

### Crear una nueva rama para desarrollo
```bash
git checkout -b develop
git push -u origin develop
```

### Actualizar el repositorio
```bash
# Agregar cambios
git add .

# Commit
git commit -m "descripción de los cambios"

# Push
git push
```

### Clonar el repositorio en otra máquina
```bash
git clone https://github.com/TU_USUARIO/TU_REPOSITORIO.git
cd TU_REPOSITORIO

# Instalar dependencias en cada proyecto
cd estructura-org-backend && npm install
cd ../recursos-humanos-backend && npm install
cd ../estructura-org-frontend && npm install
cd ../recursos-humanos-frontend && npm install
```

---

## PROBLEMAS COMUNES

### Error: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
```

### Error: "failed to push some refs"
```bash
# Si el repositorio remoto tiene commits que no tienes localmente
git pull origin main --rebase
git push -u origin main
```

### Archivos .env se subieron por error
```bash
# Remover del repositorio pero mantener localmente
git rm --cached .env
git rm --cached **/.env
git commit -m "fix: Remover archivos .env del repositorio"
git push
```

---

## CONFIGURACIÓN ADICIONAL

### Proteger la rama main
1. Ve a Settings → Branches en GitHub
2. Agrega una regla para `main`
3. Marca "Require pull request reviews before merging"

### Configurar GitHub Actions (CI/CD)
Crea el archivo `.github/workflows/ci.yml` para automatizar pruebas y despliegues.

### Agregar colaboradores
1. Ve a Settings → Collaborators en GitHub
2. Invita a los miembros del equipo
