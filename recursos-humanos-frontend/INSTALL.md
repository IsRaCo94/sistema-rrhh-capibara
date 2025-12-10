# Manual de instalación

## Requisitos

Para continuar con la instalación del proyecto se necesita contar con las siguientes instalaciones ya realizadas:

1. [NodeJS](https://github.com/nodesource/distributions/blob/master/README.md): Versión 18
2. [NVM](https://github.com/nvm-sh/nvm) Se recomienda NVM solo para ambientes de DESARROLLO.

## Configuración

La configuración de las variables de entorno se encuentra en el archivo `.env.sample`, el cual se debe renombrar con `.env`

```console
$ cp .env.sample .env
```

El anterior archivo debe contener las siguientes variables cuyos valores van a variar de acuerdo al ambiente. EJEMPLO:

| Variable                             | Valor por defecto                              | Descripción                                                                                                                                                                                                                                                  |
| ------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NEXT_PUBLIC_APP_ENV                  | development                                    | Entorno donde se está ejecutando el proyecto, puede ser `development`, `test`, `production`.                                                                                                                                                                 |
| NEXT_PUBLIC_SITE_NAME                | Sistema de Recursos Humanos                    | Nombre de la aplicación web.                                                                                                                                                                                                                                 |
| NEXT_PUBLIC_BASE_URL                 | https://proyecto-base.test.agtic.gob.bo/ws/api | URL de backend que consumira la aplicación.                                                                                                                                                                                                                  |
| NEXT_PUBLIC_CONFIGURACION_APLICACION | `CIUDADANIA`                                   | Tipo de servicio que utlizará el sistema, y método de inicio de sesión, por defecto se define `CIUDADANIA` para los servicios de vericación de datos de usuario, aprobación y verificación de documentos. Adicionalmente existen los tipos `SEGIP` y `BASE`. |

## Pasos para la instalar el proyecto

Instalar dependencias

```console
$ npm ci
```

### Iniciar en modo desarrollo

```console
$ npm run dev
```

### Iniciar en modo producción

Instalar PM2

```bash
$ sudo npm i -g pm2
```

Cambiar el valores de las siguientes variables de entorno en el archivo `.env`

```
NEXT_PUBLIC_APP_ENV=production # importante
NEXT_PUBLIC_SITE_NAME="Sistema de Recursos Humanos"
NEXT_PUBLIC_BASE_URL="URL de producción del sistema backend"
NEXT_PUBLIC_CONFIGURACION_APLICACION="CIUDADANIA"
```

Construír para el ambiente PRODUCCION

```bash
npm run build
```

Copiar el contenido generado en la carpeta `.next` a la carpeta de despliegue. Ej. apache, nginx, etc.

> Opcional, ejemplo de configuración con reverse proxy en nginx

```
server {
       listen 80 default_server;
           listen [::]:80 default_server;

       root /home/usuario/agetic-next-base-frontend; #Make sure your using the full path

       index index.html index.htm;

       server_name _;


       # Serve any static assets with NGINX
       location /_next/static {
           alias /home/usuario/agetic-next-base-frontend/.next/static;
           add_header Cache-Control "public, max-age=3600, immutable";
       }

       location / {
           try_files $uri.html $uri/index.html # only serve html files from this dir
           @public
           @nextjs;
           #add_header Cache-Control "public, max-age=3600";
       }

       location @public {
           add_header Cache-Control "public, max-age=3600";
       }

       location @nextjs {
           # reverse proxy for next server
           proxy_pass http://127.0.0.1:8080; #Don't forget to update your port number
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }

       location /ws {
                   rewrite ^/ws/(.*) /$1 break;
                   proxy_pass http://127.0.0.1:3000;
       }
}

```

Ejecutar el proyecto con PM2

```bash
$ pm2 start "npm run start -- -p 8080" --name capibara-frontend
```
