# Sistema de Oraganigramas - WARA

## Manual de instalación

### Tabla de Contenidos

- [1. Requerimientos](#1-requerimientos)
- [2. Instalación](#2-instalación)
  - [2.1. Clonación del proyecto e instalación de dependencias](#21-clonación-del-proyecto-e-instalación-de-dependencias)
  - [2.2. Archivos de configuración](#22-archivos-de-configuración)
  - [2.3. Registro de la aplicación en Ciudadanía Digital](#23-registro-de-la-aplicación-en-ciudadanía-digital)
  - [2.4. Creación y configuración de la Base de Datos](#24-creación-y-configuración-de-la-base-de-datos)
  - [2.5. Registro de administradores en el sistema][#25-registro-de-administradores-en-el-sistema]
  - [2.6. Despliegue de la aplicación](#26-despliegue-de-la-aplicación)
  - [2.7. Ejecución de pruebas unitarias y de integración](#26-ejecución-de-pruebas-unitarias-y-de-integración)
  - [2.8. Comandos útiles para el modo desarrollo](#28-comandos-útiles-para-el-modo-desarrollo)
    - [Datos de despliegue](#datos-de-despliegue)
    - [Configuración de la base de datos](#configuración-de-la-base-de-datos)
    - [Configuración general de la aplicación](#configuración-general-de-la-aplicación)
    - [Configuración para módulo de autenticación](#configuración-para-módulo-de-autenticación)
    - [Configuración para la integracion de autenticación con Ciudadanía Digital](#configuración-para-la-integracion-de-autenticación-con-ciudadanía-digital)
    - [Configurar la URL del frontend](#configurar-la-url-del-frontend)
    - [Configuración para almacenamiento de logos de las entidades](#configuración-para-almacenamiento-de-logos-de-las-entidades)
    - [Configuración de la Cache](#configuración-de-la-cache)
    - [Configuración de Logs](#configuración-de-logs)
  - [2.9. Variables de entorno](#29-variables-entorno)
  - [2.10. Generación de Token para Sistema Recursos Humanos Capibara](#28-generación-de-token-para-sistema-recursos-humanos-capibara)
- [Nota](#nota)

### 1. Requerimientos

| Nombre       | Versión | Descripción                                            | Instalación                                      |
| ------------ | ------- | ------------------------------------------------------ | ------------------------------------------------ |
| `PostgreSQL` | ^16     | Gestor de base de datos.                               | https://www.postgresql.org/download/linux/debian |
| `NodeJS`     | ^20     | Entorno de programación de JavaScript.                 | `nvm install 20` https://github.com/nvm-sh/nvm   |
| `NPM`        | ^10     | Gestor de paquetes de NodeJS.                          | `npm install -g npm@10`                          |
| `PM2`        | ^5.3    | Gestor avanzado de procesos de producción para NodeJS. | `npm install -g pm2@5.3`                         |

### 2. Instalación

### 2.1. Clonación del proyecto e instalación de dependencias

**Clonación del proyecto**

```bash
git clone https://gitlab.softwarelibre.gob.bo/agetic/recursos-humanos/estructura-organizacional/estructura-org-backend.git
```

**Ingresamos dentro de la carpeta del proyecto**

```bash
cd estructura-org-backend
```

**Cambiamos a la rama test**

```bash
git checkout test
```

**Instalamos dependencias**

```bash
npm ci
```

### 2.2. Archivos de configuración.

- Copiar archivos `.sample` y modificar los valores que sean necesarios (para más detalles revisa la sección **[Variables
  de entorno](#27-variables-de-entorno)**).

**Variables de entorno globales**

```bash
cp .env.sample .env
```

**(Opcional) Para el modo producción**

```bash
cp ecosystem.config.js.sample ecosystem.config.js
```

### 2.3. Registro de la aplicación en Ciudadanía Digital

Para poder realizar la autenticación con Ciudadanía Digital, se debe registrar la aplicación para ello vea el archivo [CIUDADANIA_DIGITAL.md](./CIUDADANIA_DIGITAL.md)

### 2.4. Creación y configuración de la Base de Datos

Ver el archivo [database/scripts/README.md](./database/scripts/README.md), antes de iniciar con la configuracion de la base de datos tomar en cuenta lo descrito en el punto 2.5. Registro de administradores en el sistema.

Una vez se tenga creada la base de datos y sus respectivos esquemas ejecutar el siguiente comando para crear las tablas:

**Configura la base de datos.**

```bash
npm run setup
```

### 2.5. Registro de administradores en el sistema

Los datos requeridos deberan ser registrados en el archivo `database/datos/administradores.ts`

```json
export const administradores = [
  {
    usuario: '',
    correoElectronicoInstitucional: '',
    persona: {
      nombres: '',
      nroDocumento: '',
      tipoDocumento: 'CI',
      primerApellido: '',
      fechaNacimiento: '', // YYYY-MM-DD
      segundoApellido: '',
      correoElectronicoPersonal: '',
      telefono: '',
      genero: 'M', // M o F
    },
  },
]
```

Posterior al registro de los datos de los administradores, se deberan ejecutar las semillas a traves del siguiente comando:

```
npm run setup
```

### 2.6. Despliegue de la aplicación

**Ejecución en modo desarrollo**

```bash
npm run start
```

**Ejecución en modo desarrollo (live-reload)**

```bash
npm run start:dev
```

**Ejecución en modo desarrollo (muestra logs de las consultas SQL)**

```bash
npm run dev
```

**Ejecución en modo PRODUCCIÓN**

```bash
npm run build
```

```bash
npm run start:prod
```

**Ejecución en modo PRODUCCIÓN (con proceso activo en segundo plano)**

```bash
npm run build
```

```bash
pm2 start ecosystem.config.js
```

### 2.7. Ejecución de pruebas unitarias y de integración

**Todas las pruebas**

```bash
npm run test
```

**Pruebas e2e**

```bash
npm run test:e2e
```

**Pruebas de cobertura**

```bash
npm run test:cov
```

### 2.8. Comandos útiles para el modo desarrollo

**Verifica la sintaxis**

```bash
npm run lint
```

**Crea una nueva migración**

```bash
npm run seeds:create database/seeds/addColumnCategoria
```

**Ejecuta las migraciones**

```bash
npm run seeds:run
```

### 2.9. Variables de entorno

Datos de despliegue

| Variable   | Valor por defecto | Descripción                                                    |
| ---------- | ----------------- | -------------------------------------------------------------- |
| `NODE_ENV` | `development`     | Ambiente de despliegue (`development`, `test` o `production`). |
| `PORT`     | `3000`            | Puerto en el que se levantará la aplicación.                   |

\*\*\* La URL de despliegue sería: `http://localhost:3000/api/estado`

Configuración de la base de datos

| Variable                   | Valor por defecto | Descripción                                                                             |
| -------------------------- | ----------------- | --------------------------------------------------------------------------------------- |
| `DB_HOST`                  | `localhost`       | Host de la base de datos.                                                               |
| `DB_USERNAME`              | `postgres`        | Nombre de usuario de la base de datos.                                                  |
| `DB_PASSWORD`              | `postgres`        | Contraseña de la base de datos.                                                         |
| `DB_DATABASE`              | `estructura_db`   | Nombre de la base de datos.                                                             |
| `DB_PORT`                  | `5432`            | Puerto de despliegue de la base de datos.                                               |
| `DB_SCHEMA`                | `proyecto`        | Para almacenar la tabla de migrations y session.                                        |
| `DB_SCHEMA_USUARIOS`       | `usuarios`        | Para almacenar la tabla usuarios, roles y todo lo relacionado con la autenticación.     |
| `DB_SCHEMA_PARAMETRICAS`   | `parametricas`    | Para almacenar tablas de tipo paramétricas.                                             |
| `DB_SCHEMA_ADMINISTRACION` | `administracion`  | Para almacenar las tablas del proyecto, y todo lo relacionado con la lógica de negocio. |

Configuración general de la aplicación

| Variable                     | Valor por defecto | Descripción                                                                  |
| ---------------------------- | ----------------- | ---------------------------------------------------------------------------- |
| `PATH_SUBDOMAIN`             | `api`             | Prefijo para todas las rutas de los servicios (Se debe mantener este valor). |
| `REQUEST_TIMEOUT_IN_SECONDS` | `30`              | Tiempo máximo de espera para devolver el resultado de una petición.          |

Configuración para módulo de autenticación

| Variable                   | Valor por defecto | Descripción                                                                             |
| -------------------------- | ----------------- | --------------------------------------------------------------------------------------- |
| `JWT_SECRET`               |                   | Llave para generar los tokens de autorización. Genera una llave fuerte para producción. |
| `JWT_EXPIRES_IN`           |                   | Tiempo de expiración del token de autorización en milisegundos.                         |
| `REFRESH_TOKEN_NAME`       | `jid`             |                                                                                         |
| `REFRESH_TOKEN_EXPIRES_IN` |                   | Tiempo en milisegundos                                                                  |
| `REFRESH_TOKEN_ROTATE_IN`  |                   | Tiempo en milisegundos                                                                  |
| `REFRESH_TOKEN_SECURE`     | `false`           |                                                                                         |
| `REFRESH_TOKEN_DOMAIN`     |                   | Dominio de despliegue                                                                   |
| `REFRESH_TOKEN_PATH`       | `/`               |                                                                                         |
| `REFRESH_TOKEN_REVISIONS`  | `*/5 * * * *`     |                                                                                         |

Configuración para la integracion de autenticación con Ciudadanía Digital

| Variable                        | Valor por defecto | Descripción |
| ------------------------------- | ----------------- | ----------- |
| `OIDC_ISSUER`                   |                   |             |
| `OIDC_CLIENT_ID`                |                   |             |
| `OIDC_CLIENT_SECRET`            |                   |             |
| `OIDC_SCOPE`                    |                   |             |
| `OIDC_REDIRECT_URI`             |                   |             |
| `OIDC_POST_LOGOUT_REDIRECT_URI` |                   |             |
| `SESSION_SECRET`                |                   |             |

Configurar la URL del frontend

| Variable       | Valor por defecto        | Descripción                                                           |
| -------------- | ------------------------ | --------------------------------------------------------------------- |
| `URL_FRONTEND` | `http://localhost:8080/` | Dominio en el que se encuentra levantado el frontend, si corresponde. |

Configuración para almacenamiento de logos de las entidades

| Variable            | Valor por defecto | Descripción                                 |
| ------------------- | ----------------- | ------------------------------------------- |
| `STORAGE_LOGO_PATH` |                   | Ruta en el que se almacenarán las imagenes. |

Configuración de la Cache

La cache se aplica en las rutas de sincronización de datos que expone el servicio.

| Variable    | Valor por defecto | Descripción                             |
| ----------- | ----------------- | --------------------------------------- |
| `CACHE_TTL` | `60`              | Tiempo de vida de la cache en segundos. |

Configuración de Logs

| Variable                  | Valor por defecto | Descripción                                                                                |
| ------------------------- | ----------------- | ------------------------------------------------------------------------------------------ |
| `LOG_LEVEL`               | `info`            | Nivel de logs (en PRODUCCIÓN utilizar el valor `info`)                                     |
| `LOG_AUDIT`               | `application ...` | Habilita los logs de auditoria.                                                            |
| `LOG_CONSOLE`             | `true`            | Indica si se mostrarán los logs en la terminal (en PRODUCCIÓN utilizar el valor `false`)   |
| `LOG_SQL`                 | `true`            | Habilita los logs SQL (en PRODUCCIÓN utilizar el valor `false`)                            |
| `LOG_PATH`                | `/tmp/logs/`      | Ruta absoluta de la carpeta logs. Si esta vacio no se crearán los archvos.                 |
| `LOG_SIZE`                | `50M`             | Para el rotado de logs por tamaño (`K` = kilobytes, `M` = megabytes, `G` = gigabytes).     |
| `LOG_INTERVAL`            | `YM`              | Para el rotado de logs por tiempo (`Y` = cada año, `YM` = cada mes, `YMD` = cada día, ...) |
| `LOG_LOKI_URL`            |                   | Indica la URL del servicio de loki para el registro de logs.                               |
| `LOG_LOKI_USERNAME`       |                   | Indica el nombre de usuario para autenticarse con el servicio de loki.                     |
| `LOG_LOKI_PASSWORD`       |                   | Indica la contraseña de usuario para autenticarse con el servicio de loki.                 |
| `LOG_LOKI_BATCHING`       | `true`            | Habilitado el envío de logs por lote cuando se utiliza loki.                               |
| `LOG_LOKI_BATCH_INTERVAL` | `5`               | Tiempo en segundos para el envío de logs con loki si `LOG_BATCHING=true`.                  |

### 2.10. Generación de Token para Sistema Recursos Humanos Capibara

Este token será necesario para la sincronización segura de los datos de entidad y gestiones desde el Sistema Wara al Sistema Capibara, los pasos para la generación del token son los siguientes:

- Paso 1: Iniciar sesión con un usuario asignado al rol ADMINISTRADOR.
- Paso 2: Una vez iniciado sesión, ir a la pestaña de Configuraciones y hacer click en Generar Token.
- Paso 3: En la Bandeja de Generación de Token Aparecera un formulario con los siguientes campos:
  - Criterio: Selecciona la duración del token, ya sean días, meses o años.
  - Cantidad: Ingresa el número correspondiente al criterio seleccionado. Por ejemplo, si eliges "años" como criterio y pones "1" en cantidad, el token tendrá una validez de 1 año.
  - Rol: Elige el rol SINCRONIZADOR .
- Paso 4: Click en el boton Generar Token.
- Paso 5: Copia el token generado y pegalo en la varible de entorno del Sistema Capibara.

### Nota

- Para deshabilitar la generación de logs en ficheros `LOG_PATH` debe ser una cadena vacía.

- `LOG_PATH` dentro de esta carpeta automáticamente se creará otra carpeta con el nombre del proyecto (propiedad `name` del archivo `package.json`) y dentro de esta última se crearán los archivos de logs `error.log`, `warn.log` e `info.log`.

- `LOG_SIZE` acepta los siguientes valores:

  - `G`: Tamaño en GigaBytes. Ej.: `1G`
  - `M`: Tamaño en MegaBytes. Ej.: `1M`
  - `K`: Tamaño en KiloBytes. Ej.: `1K`
  - `B`: Tamaño en Bytes. Ej.: `1B`

- `LOG_INTERVAL` acepta los siguientes valores:

  - `M`: Se genera un nuevo fichero de logs cada mes. Ej.: `1M`
  - `d`: Se genera un nuevo fichero de logs cada día. Ej.: `1d`
  - `h`: Se genera un nuevo fichero de logs cada hora. Ej.: `1h`
  - `m`: Se genera un nuevo fichero de logs cada minuto. Ej.: `1m`
  - `s`: Se genera un nuevo fichero de logs cada segundo. Ej.: `1s`

- `LOG_HIDE` utiliza la librería [fast-redact](https://github.com/davidmarkclements/fast-redact#fast-redact) algunos ejemplos:
  - `errorRequest.headers.authorization`
  - `some.list[*].itemProperty.toHide`
