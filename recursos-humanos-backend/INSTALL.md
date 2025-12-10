## Manual de Instalación

## Requerimientos

| Nombre     | Versión | Descripción                            | Instalación                                                             |
| ---------- | ------- | -------------------------------------- | ----------------------------------------------------------------------- |
| PostgreSQL | 13.11   | Gestor de base de datos.               | [Instalar PostgreSQL](https://www.postgresql.org/download/linux/debian) |
| NodeJS     | 18.16   | Entorno de programación de JavaScript. | [Instalar NodeJS](https://github.com/nodesource/distributions)          |
| NPM        | 8.5.5   | Gestor de paquetes de NodeJS.          | npm install -g npm@8.5.5                                                |

## Instalación

- Clonar del proyecto

```console
$ git clone https://gitlab.softwarelibre.gob.bo/agetic/recursos-humanos/recursos-humanos-backend.git
```

- Ingresar al directorio del proyecto

```console
$ cd recursos-humanos-backend
```

- Cambiar a la rama test

```console
$ git checkout test
```

- Instalar dependencias

```console
$ npm ci
```

## Configurar variables de entorno.

- Crear una copia del archivo de variables de entorno .env.sample.

- Importante el configurar los valores de las variables según correspondan.

```console
$ cp .env.sample .env
```

- Crear una copia del índice de parámetros

```console
$ cp src/common/params/index.ts.sample src/common/params/index.ts
```

- Para el modo producción (opcional)

```console
$ cp ecosystem.config.js.sample ecosystem.config.js
```

## Registar el Sistema de Recursos Humanos - Capibara en Ciudadanía Digital

Ver el manual de [registro](./CIUDADANIA_DIGITAL.md)

## Registro de administradores en el sistema

Los datos requeridos deberán ser registrados en el archivo `database/datos/administradores.ts`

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

Posterior al registro de los datos de los administradores, se deberá continuar con el paso 'Crear y configurar la base de datos'.

## Crear y configurar la base de datos

- Ver el manual de [configuración](./database/scripts/CREATE_DATABASE.md)
- Crear registros a través de semillas en la base de datos.

```console
$ npm run setup
```

## Desplegar la aplicación

- Ejecutar en modo desarrollo

```console
$ npm run start
```

- Ejecutar en modo desarrollo (live-reload)

```console
$ npm run start:dev
```

- Ejecutar en modo desarrollo (muestra logs de las consultas SQL)

```console
$ npm run start:dev:sql
```

- Ejecutar en modo PRODUCCIÓN

```console
$ npm run build
$ npm run start:prod
```

- Ejecutar en modo PRODUCCIÓN (con proceso activo en segundo plano)

```console
$ npm run build
$ pm2 start ecosystem.config.js
```

## Ejecutar pruebas unitarias y de integración

- Ejecutar todas las pruebas

```console
$ npm run test
```

- Ejectutar pruebas e2e

```console
$ npm run test:e2e
```

- Ejecutar pruebas de cobertura

```console
$ npm run test:cov
```

## Registro de datos por defecto en la base de datos

- En la instalación del sistema, se insertarán por defecto las semillas del directorio `seeds` ejecutando el comando:

```console
$ npm run setup
```

NOTA: No es necesario ejecutar las semillas adicionales del directorio `extra-seeds`.

## Comandos útiles para el modo desarrollo

- Verificar la sintaxis

```console
$ npm run lint
```

- Crear una nueva migración

```console
$ npm run seeds:create database/seeds/addColumnCategoria
```

- Ejecutar las migraciones

```console
$ npm run seeds:run
```

## Variables de entorno

### Datos de despliegue

| Variable | Valor por defecto | Descripción                                  |
| -------- | ----------------- | -------------------------------------------- |
| NODE_ENV | development       | Ambiente de despliegue.                      |
| PORT     | 3000              | Puerto en el que se levantará la aplicación. |

Por ejemplo, la URL de despliegue será: `http://localhost:3000/api/estado`

### Configuración de la base de datos

| Variable                      | Valor por defecto   | Descripción                                                                                     |
| ----------------------------- | ------------------- | ----------------------------------------------------------------------------------------------- |
| DB_HOST                       | localhost           | Host de la base de datos.                                                                       |
| DB_USERNAME                   | postgres            | Nombre de usuario de la base de datos.                                                          |
| DB_PASSWORD                   | postgres            | Contraseña de la base de datos.                                                                 |
| DB_DATABASE                   | database            | Nombre de la base de datos.                                                                     |
| DB_PORT                       | 5432                | Puerto de despliegue de la base de datos.                                                       |
| DB_USE_SSL                    | false               | Habilita (true) o deshabilita (false) el uso de SSL en la conexión.                             |
| DB_VERIFY_SSL                 | false               | Si está en true, verifica la autenticidad del certificado SSL del servidor.                     |
| DB_SCHEMA                     | rrhh                | Registra y almacena las tablas generales del sistema.                                           |
| DB_SCHEMA_USUARIOS            | usuarios            | Registra y almacena la tabla usuarios, roles y todo lo relacionado con la autenticación.        |
| DB_SCHEMA_GESTIONES           | gestiones           | Registra y almacena las tablas relacionadas a ficha de personas, personal eventual y gestiones. |
| DB_SCHEMA_DOCUMENTOS          | documentos          | Registra y almacena las tablas relacionadas a documentos adjuntos y fecha de personal.          |
| DB_SCHEMA_ASISTENCIAS         | asistencias         | Registra y almacena las tablas relacionadas al control de asistencia.                           |
| DB_SCHEMA_APROBACIONES        | aprobaciones        | Registra y almacena las tablas relacionadas al flujo de aprobación.                             |
| DB_SCHEMA_SOLICITUDES_SALIDAS | solicitudes_salidas | Registra y almacena tablas de las solicitudes de salidas, compensaciones y omisiones.           |
| DB_SCHEMA_PARAMETRICAS        | parametricas        | Registra y almacena tablas de tipo paramétricas.                                                |

### Seleccionar servicios para el sistema

| Variable                 | Valor por defecto | Descripción                                                                            |
| ------------------------ | ----------------- | -------------------------------------------------------------------------------------- |
| CONFIGURACION_APLICACION | CIUDADANIA        | El tipo de registro de usuario se define segun los siguientes tipos: CIUDADANIA o BASE |

### Configurar la aplicación

| Variable       | Valor por defecto | Descripción                                                                  |
| -------------- | ----------------- | ---------------------------------------------------------------------------- |
| PATH_SUBDOMAIN | api               | Prefijo para todas las rutas de los servicios (Se debe mantener este valor). |

### Configurar el módulo de autenticación

| Variable                 | Valor por defecto | Descripción                                                                             |
| ------------------------ | ----------------- | --------------------------------------------------------------------------------------- |
| JWT_SECRET               |                   | Llave para generar los tokens de autorización. Genera una llave fuerte para producción. |
| JWT_EXPIRES_IN           |                   | Tiempo de expiración del token de autorización en milisegundos.                         |
| REFRESH_TOKEN_NAME       | jid               |                                                                                         |
| REFRESH_TOKEN_EXPIRES_IN |                   | Tiempo en milisegundos                                                                  |
| REFRESH_TOKEN_ROTATE_IN  |                   | Tiempo en milisegundos                                                                  |
| REFRESH_TOKEN_SECURE     | false             |                                                                                         |
| REFRESH_TOKEN_DOMAIN     |                   | Dominio de despliegue                                                                   |
| REFRESH_TOKEN_PATH       | /                 |                                                                                         |
| REFRESH_TOKEN_REVISIONS  | 5 \* \* \*        |                                                                                         |

### Configurar crones para tareas programadas

| Variable                    | Valor por defecto | Descripción                                                                                                                     |
| --------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| OBTENER_ASISTENCIA          | _/5 _ \* \* \*    | Recupera las marcaciones de los biometricos, su ejecución por defecto es cada 5 mins.                                           |
| GENERAR_FICHA_ASISTENCIA    | 1 0 \* \* \*      | Genera la ficha de asistencia para los usuarios que tengan asignado un horario, su ejecución diaria por defecto es a las 00:01. |
| ACTUALIZAR_FICHA_ASISTENCIA | 59 23 \* \* \*    | Actualiza el estado de las marcaciones de asistencia de los de usuarios, su ejecución diaria por defecto es a las 23:59.        |
| INACTIVAR_INTERINATOS       | 59 23 \* \* \*    | Inactiva las asignaciones de Interinatos cuya fecha fin ha pasado, su ejecución es a las 23:59.                                 |

### Configurar el servicio de verificador aprobación de documento

- Verifica si un documento está aprobado en Ciudadanía Digital

| Variable                       | Valor por defecto | Descripción                                                                                   |
| ------------------------------ | ----------------- | --------------------------------------------------------------------------------------------- |
| CD_APROBACION_URL              |                   | Servicio para la aprobación de un documento con Ciudadanía Digital.                           |
| CD_APROBACION_TOKEN            |                   | Token para el consumo del servicio para la aprobación de un documento con Ciudadanía Digital. |
| CD_APROBACION_VERIFICACION_URL |                   | Servicio para la verificación de aprobación de un documento con Ciudadanía Digital.           |
| TOKEN_SECRET_KEY               |                   | Asignar un valor alfanumérico de 32 caracteres de longitud                                    |

### Configurar el servicio de verificador de firma

- Verifica si un documento está firmado digitalmente

| Variable               | Valor por defecto | Descripción                                                                                                   |
| ---------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------- |
| URL_VERIFICADOR_FIRMA  |                   | URL de consumo al servicio de validador de firma digital.                                                     |
| VERIFICACION_FIRMA_DOC | false             | Servicio para la verificación de firma de un documento, si se define el valor `true` realizará la validación. |

### Configurar el servicio de Organigrama (WARA)

- Este servicio es importante ya que probee de una estructura organizacional al sistema de RRHH y el funcionamiento es dependiente de dicho servicio.

| Variable                           | Valor por defecto          | Descripción                                                                                                                                                                       |
| ---------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL_SERVICIO_EXTERNO_ORGANIGRAMA   | http://localhost:3001/api/ | Servicio para la sincronización de organigramas.                                                                                                                                  |
| TOKEN_SERVICIO_EXTERNO_ORGANIGRAMA | TOKEN-SISTEMA-WARA         | Token generado desde el Sistema Wara, para obtener el token seguir los pasos del archivo Install.md en la seccion 2.8 del repositorio del Sistema Estructura Organizacional Wara. |

### Servicio externo para la sincronización de feriados nacionales

| Variable                      | Valor por defecto                                    | Descripción                                                                   |
| ----------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------- |
| URL_SERVICIO_EXTERNO_FERIADOS | https://feriados.agetic.gob.bo/api/v1/feriados/fecha | Servicio para la sincronización de ferianos nacionales a través del servicio. |

### Configurar servicios para generacion de reportes

| Variable           | Valor por defecto | Descripción                                                                   |
| ------------------ | ----------------- | ----------------------------------------------------------------------------- |
| URL_REPORTEADOR    |                   | Servicio para la creación de reportes a través de la herramienta Wkhtmltopdf. |
| URL_CARBONE_SERVER |                   | Servicio para la creación de reportes a través de plantillas odt y ods.       |

### Configurar para generación de Cites

| Variable          | Valor por defecto | Descripción                                                                                     |
| ----------------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| SIGLA_ENTIDAD     | AGETIC            | Configurar con el nombre de la entidad en la cual el Sistema de RRHH entrará en funcionamiento. |
| SECUENCIA_CITE_SS | 1                 | valor inicial con la cual los cites de solicitudes de salida iniciarán.                         |
| SECUENCIA_CITE_OM | 1                 | valor inicial con la cual los cites de solicitudes de omision iniciarán.                        |

### Configurar la URL del frontend, según el ambiente de despliegue

| Variable     | Valor por defecto | Descripción                                           |
| ------------ | ----------------- | ----------------------------------------------------- |
| URL_FRONTEND |                   | Dominio en el que se encuentra levantado el frontend. |

### Configurar almacenamiento de archivos

| Variable                  | Valor por defecto | Descripción                                               |
| ------------------------- | ----------------- | --------------------------------------------------------- |
| STORAGE_NFS_ADJUNTOS_PATH |                   | Directorio donde se almacenarán los archivos.             |
| NUM_FILES_PERMISOS        | 2                 | Cantidad de archivos permitidos para enviar.              |
| MAX_MB_EACH_FILE          | 4                 | Tamaño máximo permitido (en megabytes) para cada archivo. |

### Configurar almacenamiento de imagenes

| Variable               | Valor por defecto | Descripción                                              |
| ---------------------- | ----------------- | -------------------------------------------------------- |
| STORAGE_NFS_FOTOS_PATH |                   | Directorio donde se se almacenarán las imagenes.         |
| MAX_MB_FOTO            | 1                 | Tamaño máximo permitido (en megabytes) para cada imagen. |

### Configurar almacenamiento de documentos adjuntos

| Variable                  | Valor por defecto | Descripción                                              |
| ------------------------- | ----------------- | -------------------------------------------------------- |
| STORAGE_NFS_REPORTES_PATH |                   | Directorio donde se almacenarán los documentos adjuntos. |

### Configurar logs según el ambiente

| Variable      | Valor por defecto                      | Descripción                                                                    |
| ------------- | -------------------------------------- | ------------------------------------------------------------------------------ |
| LOG_PATH      |                                        | Ruta absoluta de la carpeta logs. Si esta vacio no se crearán los archvos.     |
| LOG_SQL       | false                                  | Para la consola (solo para el modo desarrollo) muestra las consultas SQL.      |
| LOG_SIZE      | 5M                                     | Para los ficheros de logs es el tamaño máximo que estos pueden llegar a pesar. |
| LOG_INTERVAL  | 1d                                     | Para los ficheros de logs es el intervalo de tiempo para rotar los ficheros.   |
| LOG_COMPRESS  | false                                  | Para indicar si se comprimirá o no los ficheros de logs.                       |
| LOG_HIDE      | errorRequest.headers.authorization ... | Indica los campos que serán ofuscados al momento de guardar los logs.          |
| LOG_URL       |                                        |                                                                                |
| LOG_URL_TOKEN |                                        |                                                                                |

### Nota.-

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
