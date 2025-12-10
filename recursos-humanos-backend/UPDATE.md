# Sistema de Recursos Humanos - Capibara

## Manual de actualizaciones

#### [1.2.0] 19/11/2025

Pasos

1. Descargar la última versión v1.2.0

```
$ git fetch -t

```

2. Cambiar a la versión v1.2.0

```
$ git checkout v1.2.0

```

3. Ejecutar semillas

```
$ npm run seeds:run

```

4. Ejecutar semillas adicionales

```
$ npm run extra-seeds:run

```

5. Configurar el Sistema Capibara en el mecanismo de aprobación de Ciudadania Digital Developer de la siguiente manera:

| Url de redirección (Frontend)      | Url de notificación (BackEnd)                   | Token para realizar las notificaciones                                                                   |
| ---------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `https://<IP>:<PUERTO>/aprobacion` | `https://<IP>:<PUERTO>/api/documentos/callback` | Se deberá generar el token en el sistema Capibara con el rol Administrador en la bandeja Generar Tokens. |


6. Copiar las variables de entorno del archivo `.env.sample` a `.env` y asignar los valores correspondientes

```

=

| Variable anterior      | Variable nueva             | Valor                                                                      |
| ---------------------- | -------------------------- | -------------------------------------------------------------------------- |
| IOP_APROBACIONES_URL   | CD_APROBACION_URL          | El valor definido en la variable anterior se mantiene en la nueva variable |
| IOP_APROBACIONES_TOKEN | CD_APROBACION_TOKEN        | El valor definido en la variable anterior se mantiene en la nueva variable |
| APROBACIONES_URL       | CD_APROBACION_VERIFICACION | El valor definido en la variable anterior se mantiene en la nueva variable |
| TOKEN_SECRET_KEY       | <TOKEN_SECRET_KEY>         | Asignar un valor alfanumérico de 32 caracteres de longitud                 |

```

7. Construír y reiniciar el servicio



## 1.1.0

1. Cambiar a la versión v1.1.0

```
$ git checkout 1.1.0
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Ejecutar semillas adicionales

```
$ npm run extra-seeds:run
```

4. Copiar las variables nuevas de entorno del archivo `.env.sample` a `.env`


5. Construír y reiniciar el servicio

