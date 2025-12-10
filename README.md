# 🦫 Sistema Capibara de Recursos Humanos

Sistema integral de gestión de recursos humanos desarrollado con arquitectura de microservicios. Incluye módulos de estructura organizacional, gestión de personal, control de asistencia, solicitudes y generación de reportes.

## 📋 Tabla de Contenidos

- [Descripción](#descripción)
- [Arquitectura](#arquitectura)
- [Proyectos](#proyectos)
- [Tecnologías](#tecnologías)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Uso](#uso)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Contribución](#contribución)
- [Licencia](#licencia)

## 🎯 Descripción

Sistema Capibara RRHH es una solución completa para la gestión de recursos humanos que incluye:

- **Estructura Organizacional**: Gestión de unidades, cargos y jerarquías
- **Gestión de Personal**: Administración de empleados, asignaciones y movimientos
- **Control de Asistencia**: Registro y seguimiento de marcaciones biométricas
- **Solicitudes y Permisos**: Gestión de vacaciones, permisos y boletas de salida
- **Reportería**: Generación de documentos y reportes con Carbone

## 🏗️ Arquitectura

El sistema está compuesto por múltiples aplicaciones que trabajan en conjunto:

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND APPS                          │
│  ┌──────────────────┐      ┌──────────────────────┐       │
│  │  Estructura Org  │      │  Recursos Humanos    │       │
│  │    (Next.js)     │      │     (Next.js)        │       │
│  └────────┬─────────┘      └──────────┬───────────┘       │
└───────────┼────────────────────────────┼───────────────────┘
            │                            │
            ▼                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND APIs                           │
│  ┌──────────────────┐      ┌──────────────────────┐       │
│  │  Estructura Org  │      │  Recursos Humanos    │       │
│  │    (NestJS)      │      │     (NestJS)         │       │
│  └────────┬─────────┘      └──────────┬───────────┘       │
│           │                            │                    │
│           └────────────┬───────────────┘                    │
└────────────────────────┼────────────────────────────────────┘
                         │
                         ▼
            ┌────────────────────────┐
            │    PostgreSQL DB       │
            │   (Multi-schema)       │
            └────────────────────────┘
                         │
                         ▼
            ┌────────────────────────┐
            │  Carbone Reporteador   │
            │  (Node.js + Carbone)   │
            └────────────────────────┘
```

## 📦 Proyectos

### 1. **estructura-org-backend** (Backend de Estructura Organizacional)
- **Tecnología**: NestJS + TypeORM
- **Puerto**: 3003
- **Base de datos**: PostgreSQL (schema: gestiones)
- **Funcionalidades**:
  - Gestión de unidades organizacionales
  - Administración de cargos y puestos
  - Control de jerarquías
  - Integración con WARA

### 2. **estructura-org-frontend** (Frontend de Estructura Organizacional)
- **Tecnología**: Next.js + React
- **Puerto**: 8081
- **Características**:
  - UI/UX para gestión de estructura
  - Organigramas interactivos
  - Gestión de versiones

### 3. **recursos-humanos-backend** (Backend de RRHH)
- **Tecnología**: NestJS + TypeORM
- **Puerto**: 3004
- **Base de datos**: PostgreSQL (schemas: usuarios, rrhh, solicitudes_salidas, asistencias)
- **Funcionalidades**:
  - Gestión de personal
  - Control de asistencia biométrica
  - Sistema de permisos y solicitudes
  - Flujos de aprobación
  - Integración con Ciudadanía Digital

### 4. **recursos-humanos-frontend** (Frontend de RRHH)
- **Tecnología**: Next.js + React
- **Puerto**: 8082
- **Características**:
  - Dashboard de empleados
  - Solicitud de permisos
  - Control de asistencia
  - Gestión de vacaciones

### 5. **reporteador-carbone** (Servicio de Reportería)
- **Tecnología**: Node.js + Carbone
- **Puerto**: 3005
- **Funcionalidades**:
  - Generación de documentos PDF
  - Plantillas personalizables
  - Integración con backends

### 6. **rrhh-reporteador** (Plantillas y Reportes)
- **Tecnología**: Plantillas ODT/DOCX
- **Contenido**: Templates para reportes de RRHH

## 🛠️ Tecnologías

### Backend
- **Framework**: NestJS 9.x
- **ORM**: TypeORM 0.3.x
- **Base de Datos**: PostgreSQL 14+
- **Autenticación**: JWT + Casbin
- **Validación**: class-validator
- **Documentación**: Swagger/OpenAPI

### Frontend
- **Framework**: Next.js 13.x
- **UI Library**: React 18.x
- **Estilos**: CSS Modules / Styled Components
- **Estado**: Context API
- **HTTP Client**: Axios

### DevOps
- **Contenedores**: Docker
- **PM2**: Gestión de procesos Node.js
- **Version Control**: Git

## 📋 Requisitos Previos

- **Node.js**: v20.x o superior
- **npm**: v9.x o superior
- **PostgreSQL**: v14 o superior
- **Git**: v2.x o superior
- **Docker** (opcional): Para contenerización

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/IsRaCo94/sistemasrrhhcapibara.git
cd sistemasrrhhcapibara
```

### 2. Instalar dependencias de cada proyecto

```bash
# Estructura Organizacional Backend
cd estructura-org-backend
npm install
cd ..

# Estructura Organizacional Frontend
cd estructura-org-frontend
npm install
cd ..

# Recursos Humanos Backend
cd recursos-humanos-backend
npm install
cd ..

# Recursos Humanos Frontend  
cd recursos-humanos-frontend
npm install
cd ..

# Reporteador Carbone
cd reporteador-carbone
npm install
cd ..
```

## ⚙️ Configuración

### 1. Base de Datos PostgreSQL

Crear la base de datos y schemas:

```sql
CREATE DATABASE rrhh_capibara;

\c rrhh_capibara;

CREATE SCHEMA usuarios;
CREATE SCHEMA gestiones;
CREATE SCHEMA rrhh;
CREATE SCHEMA solicitudes_salidas;
CREATE SCHEMA asistencias;
CREATE SCHEMA parametricas;
CREATE SCHEMA documentos;
CREATE SCHEMA aprobaciones;
```

### 2. Variables de Entorno

Cada proyecto backend requiere un archivo `.env`. Usa los archivos `.env.sample` como referencia:

#### estructura-org-backend/.env
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_password
DB_DATABASE=rrhh_capibara
DB_SCHEMA=gestiones
PORT=3003
```

#### recursos-humanos-backend/.env
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_password
DB_DATABASE=rrhh_capibara
DB_SCHEMA=rrhh
DB_SCHEMA_USUARIOS=usuarios
DB_SCHEMA_GESTIONES=gestiones
DB_SCHEMA_SOLICITUDES_SALIDAS=solicitudes_salidas
DB_SCHEMA_ASISTENCIAS=asistencias
PORT=3004
```

#### Frontend .env.local
```env
NEXT_PUBLIC_API_URL=http://localhost:3004
```

### 3. Migraciones de Base de Datos

```bash
# Estructura Org Backend
cd estructura-org-backend
npm run migrations:run
npm run seeds:run

# Recursos Humanos Backend
cd ../recursos-humanos-backend
npm run migrations:run
npm run seeds:run
```

## 🎮 Uso

### Modo Desarrollo

Ejecutar cada aplicación en terminales separadas:

```bash
# Terminal 1 - Estructura Org Backend
cd estructura-org-backend
npm run start:dev

# Terminal 2 - Estructura Org Frontend
cd estructura-org-frontend
npm run dev

# Terminal 3 - RRHH Backend
cd recursos-humanos-backend
npm run start:dev

# Terminal 4 - RRHH Frontend
cd recursos-humanos-frontend
npm run dev

# Terminal 5 - Reporteador
cd reporteador-carbone
npm start
```

### Acceso a las Aplicaciones

- **Frontend Estructura Org**: http://localhost:8081
- **Frontend RRHH**: http://localhost:8082
- **API Estructura Org**: http://localhost:3003/api
- **API RRHH**: http://localhost:3004/api
- **Reporteador**: http://localhost:3005
- **Swagger Docs**: http://localhost:3004/api/docs

### Modo Producción

```bash
# Build de cada proyecto
cd estructura-org-backend && npm run build && cd ..
cd estructura-org-frontend && npm run build && cd ..
cd recursos-humanos-backend && npm run build && cd ..
cd recursos-humanos-frontend && npm run build && cd ..

# Iniciar con PM2 (opcional)
pm2 start ecosystem.config.js
```

## 📁 Estructura del Proyecto

```
sistemasrrhhcapibara/
├── database/                      # Scripts SQL compartidos
├── estructura-org-backend/        # API Estructura Organizacional
│   ├── src/
│   ├── database/
│   ├── test/
│   └── package.json
├── estructura-org-frontend/       # App Estructura Organizacional
│   ├── pages/
│   ├── modules/
│   ├── common/
│   └── package.json
├── recursos-humanos-backend/      # API Recursos Humanos
│   ├── src/
│   │   ├── application/
│   │   ├── core/
│   │   └── common/
│   ├── database/
│   └── package.json
├── recursos-humanos-frontend/     # App Recursos Humanos
│   ├── pages/
│   ├── modules/
│   ├── common/
│   └── package.json
├── reporteador-carbone/           # Servicio de Reportería
│   ├── index.js
│   ├── templates/
│   └── package.json
├── rrhh-reporteador/              # Plantillas de Reportes
│   └── templates/
├── .gitignore
└── README.md
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Convenciones de Código

- **Backend**: Sigue las guías de estilo de NestJS
- **Frontend**: Sigue las convenciones de Next.js y React
- **Commits**: Usa mensajes descriptivos en español
- **Tests**: Incluye tests para nuevas funcionalidades

## 📄 Licencia

Este proyecto es propiedad de AGETIC - Bolivia.

**Licencia**: LPG-Bolivia

Copyright © 2024 AGETIC

---

## 📞 Soporte

Para soporte o consultas:
- **Email**: agetic@agetic.gob.bo
- **Repositorio**: https://github.com/IsRaCo94/sistemasrrhhcapibara

---

**Desarrollado con ❤️ por el equipo de AGETIC**
