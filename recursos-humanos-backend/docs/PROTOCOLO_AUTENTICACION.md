## Protocolo de Mecanismos de Autenticación del sistema

### 1. Métodos de Autenticación

El sistema soporta dos flujos de autenticación:

#### 1.1. Autenticación Directa (Credenciales Locales)

**Ruta:** POST /api/auth  
**Descripción:**  
Validación de usuarios registrados en la base de datos del sistema.

**Flujo:**

- El usuario envía sus credenciales (usuario + contraseña hasheado).
- El backend verifica en la base de datos PostgreSQL mediante TypeORM.
- Si es exitoso, genera un JWT (firmado con clave secreta).

#### 1.2. Autenticación por Ciudadanía Digital v3

**Ruta:** GET /api/ciudadania-auth  
**Descripción:**  
Integración con el servicio externo de autenticación del gobierno.

**Flujo:**

- Redirección al portal de Ciudadanía Digital.
- El usuario ingresa sus credenciales externas.
- Callback a GET /api/ciudadania-autorizar con código de autorización.
- El backend intercambia el código por un JWT local.

### 2. Componentes Clave

| Tecnología/Componente | Función                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| Passport.js           | Gestiona estrategias de autenticación (local y OAuth2 para Ciudadanía). |
| JWT                   | Tokens firmados con expiración + refresh tokens.                        |
| Casbin                | Autorización basada en roles/políticas.                                 |

### 3. Diagrama de Secuencia

```mermaid
sequenceDiagram
    participant Frontend
    participant Backend
    participant CiudadaniaDigital

    Note over Frontend,Backend: Autenticación Local
    Frontend->>Backend: POST /api/auth {credenciales}
    Backend->>Backend: TypeORM (PostgreSQL)
    Backend->>Frontend: JWT

    Note over Frontend,CiudadaniaDigital: Autenticación Externa
    Frontend->>Backend: GET /api/ciudadania-auth
    Backend->>CiudadaniaDigital: Redirige
    CiudadaniaDigital->>Frontend: Login
    Frontend->>CiudadaniaDigital: Credenciales
    CiudadaniaDigital->>Backend: Callback (/api/ciudadania-autorizar?code=...)
    Backend->>CiudadaniaDigital: Intercambia code por token
    Backend->>Frontend: JWT local
```
