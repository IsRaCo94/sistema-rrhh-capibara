# Sistema RRHH Capibara

Sistema integral de Recursos Humanos que incluye gestión de estructura organizacional, control de asistencias, permisos y generación de reportes.

## 📋 Componentes del Sistema

### Backend
- **estructura-org-backend**: API para gestión de estructura organizacional
- **recursos-humanos-backend**: API para gestión de RRHH, asistencias y permisos
- **reporteador-carbone**: Servicio de generación de reportes con Carbone
- **rrhh-reporteador**: Servicio adicional de reportes

### Frontend
- **estructura-org-frontend**: Interfaz de usuario para estructura organizacional
- **recursos-humanos-frontend**: Interfaz de usuario para gestión de RRHH

### Base de Datos
- **database**: Scripts SQL, migraciones y seeds

## 🚀 Requisitos Previos

- Node.js >= 20.x
- PostgreSQL >= 14
- npm >= 8.x

## 📦 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/sistema-rrhh-capibara.git
cd sistema-rrhh-capibara
```

### 2. Configurar variables de entorno

Copia los archivos `.env.sample` a `.env` en cada proyecto y configura las variables:

```bash
# Backend estructura organizacional
cp estructura-org-backend/.env.sample estructura-org-backend/.env

# Backend recursos humanos
cp recursos-humanos-backend/.env.sample recursos-humanos-backend/.env

# Frontend estructura organizacional
cp estructura-org-frontend/.env.sample estructura-org-frontend/.env

# Frontend recursos humanos
cp recursos-humanos-frontend/.env.sample recursos-humanos-frontend/.env
```

### 3. Instalar dependencias

```bash
# Backend estructura organizacional
cd estructura-org-backend
npm install

# Backend recursos humanos
cd ../recursos-humanos-backend
npm install

# Frontend estructura organizacional
cd ../estructura-org-frontend
npm install

# Frontend recursos humanos
cd ../recursos-humanos-frontend
npm install
```

### 4. Configurar base de datos

```bash
# Crear base de datos
createdb recursos_humanos

# Ejecutar migraciones
cd recursos-humanos-backend
npm run migrations:run

# Ejecutar seeds
npm run seeds:run
```

## 🏃 Ejecución

### Modo Desarrollo

```bash
# Backend estructura organizacional (puerto 3003)
cd estructura-org-backend
npm run start

# Backend recursos humanos (puerto 3004)
cd recursos-humanos-backend
npm run start

# Frontend estructura organizacional (puerto 8081)
cd estructura-org-frontend
npm run dev

# Frontend recursos humanos (puerto 8082)
cd recursos-humanos-frontend
npm run dev
```

### Modo Producción

```bash
# Construir frontends
cd estructura-org-frontend
npm run build
npm start

cd recursos-humanos-frontend
npm run build
npm start
```

## 🔧 Configuración

### Puertos por defecto

- **estructura-org-backend**: 3003
- **recursos-humanos-backend**: 3004
- **estructura-org-frontend**: 8081
- **recursos-humanos-frontend**: 8082

### Variables de entorno importantes

Ver archivos `.env.sample` en cada proyecto para la lista completa de variables.

## 📚 Documentación

- **API Backend**: Disponible en `/api/docs` cuando el servidor está corriendo
- **Estructura de base de datos**: Ver carpeta `database/`

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto es privado y confidencial.

## 👥 Autores

- Equipo de Desarrollo RRHH

## 📞 Soporte

Para soporte, contacta al equipo de desarrollo.
