## Permisos y roles del sistema

El proyecto base actualmente cuenta con roles y permisos de ejemplo

#### Roles

- ADMINISTRADOR
- TECNICO
- USUARIO
- RECURSOS HUMANOS
- INMEDIATO SUPERIOR
- SUPERIOR JERARQUICO
- REVISOR
- DIRECTOR
- CIUDADANIO DIGITAL

---

#### RUTAS sin autenticación

| verbo | ruta                        | descripción                                 |
| ----- | --------------------------- | ------------------------------------------- |
| GET   | /estado                     | Verificar el estado de la aplicación        |
| POST  | /auth                       | Autenticación usuario y contraseña          |
| GET   | /ciudadania-auth            | Autenticación con ciudadanía digital        |
| GET   | /ciudadania-callback        | Ruta para redirección de ciudadanía digital |
| GET   | /usuarios/cuenta/desbloqueo | Ruta para desbloqueo de cuenta              |

---

#### RUTAS con autenticación (acciones sobre la misma cuenta)

| VERBO | ruta                        | descripción                                     |
| ----- | --------------------------- | ----------------------------------------------- |
| GET   | /usuarios/cuenta/perfil     | Obtener información del perfil autenticado      |
| PATCH | /usuarios/cuenta/contrasena | Actualizar la contraseña del perfil autenticado |

---

#### RUTAS con autenticación (configuraciones y paramétricas)

| verbo  | ruta                                        | descripción                               |
| ------ | ------------------------------------------- | ----------------------------------------- |
| GET    | /parametros/:grupo/listado                  | Obtener paramétricas por grupo            |
| GET    | /unidades-organizacionales/:id/dependientes | Obtener unidades dependientes de esta     |
| GET    | /autorizacion/permisos                      | Lista políticas de permisos para frontend |
| POST   | /autenticacion/token\*                      | Obtener un nuevo access token             |
| GET    | /autenticacion/logout\*                     | Cierre de sesión                          |
| DELETE | /autenticacion/:id/refresh-token\*          | Eliminar un refresh token                 |

---

#### RUTAS con autenticación (específicas por rol)

| verbo  | ruta                                                | ADMINISTRADOR | TECNICO | USUARIO | RECURSOS_HUMANOS | INMEDIATO_SUPERIOR | SUPERIOR_JERARQUICO | REVISOR | DIRECTOR | CIUDADANIA_DIGITAL |
| ------ | --------------------------------------------------- | ------------- | ------- | ------- | ---------------- | ------------------ | ------------------- | ------- | -------- | ------------------ |
| GET    | /api/autorizacion/politicas                         | x             |         |         |                  |                    |                     |         |          |                    |
| POST   | /api/autorizacion/politicas                         | x             |         |         |                  |                    |                     |         |          |                    |
| PATCH  | /api/autorizacion/politicas/:id                     | x             |         |         |                  |                    |                     |         |          |                    |
| DELETE | /api/autorizacion/politicas/:id                     | x             |         |         |                  |                    |                     |         |          |                    |
| GET    | /api/autorizacion/roles                             | x             | x       |         |                  |                    |                     |         |          |                    |
| GET    | /api/autorizacion/modulos                           | x             | x       |         |                  |                    |                     |         |          |                    |
| GET    | /api/usuarios                                       | x             | x       |         |                  |                    |                     |         |          |                    |
| POST   | /api/usuarios                                       | x             |         |         |                  |                    |                     |         |          |                    |
| PATCH  | /api/usuarios/:id                                   | x             |         |         |                  |                    |                     |         |          |                    |
| POST   | /api/usuarios/cuenta/ciudadania                     | x             |         |         |                  |                    |                     |         |          |                    |
| PATCH  | /api/usuarios/:id/inactivacion                      | x             |         |         |                  |                    |                     |         |          |                    |
| PATCH  | /api/usuarios/:id/activacion                        | x             |         |         |                  |                    |                     |         |          |                    |
| PATCH  | /api/usuarios/:id/contrasena                        | x             |         |         |                  |                    |                     |         |          |                    |
| GET    | /api/parametros                                     | x             | x       |         |                  |                    |                     |         |          |                    |
| POST   | /api/parametros                                     | x             | x       |         |                  |                    |                     |         |          |                    |
| GET    | /api/unidades-organizacionales                      | x             | x       |         |                  |                    |                     |         |          |                    |
| POST   | /api/unidades-organizacionales                      | x             | x       |         |                  |                    |                     |         |          |                    |
| GET    | /api/asignacion-de-puestos                          | x             | x       |         |                  |                    |                     |         |          |                    |
| POST   | /api/asignacion-de-puestos                          | x             | x       |         |                  |                    |                     |         |          |                    |
| PATCH  | /api/horarios/:id/activacion                        | x             |         |         | x                |                    |                     |         |          |                    |
| PATCH  | /api/horarios/:id/inactivacion                      | x             |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/horarios/:grupo/listado                        | x             | x       | x       | x                | x                  | x                   | x       | x        | x                  |
| GET    | /api/asistencias                                    | x             |         |         | x                | x                  | x                   |         |          |                    |
| GET    | /api/asistencias/:id                                | x             | x       | x       | x                | x                  | x                   | x       | x        | x                  |
| PATCH  | /api/asistencias/:id                                | x             | x       | x       | x                | x                  | x                   | x       | x        | x                  |
| GET    | /api/asistencias/generar                            |               |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/periodos                                       | x             | x       | x       | x                | x                  | x                   | x       | x        | x                  |
| POST   | /api/periodos                                       | x             | x       |         | x                |                    |                     |         |          |                    |
| PATCH  | /api/periodos/:id                                   | x             |         |         | x                |                    |                     |         |          |                    |
| PATCH  | /api/periodos/:id/activacion                        | x             |         |         | x                |                    |                     |         |          |                    |
| PATCH  | /api/periodos/:id/inactivacion                      | x             |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/periodos/:grupo/listado                        | x             | x       | x       | x                | x                  | x                   | x       | x        | x                  |
| GET    | /api/registros                                      |               |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/registros/todos                                |               |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/registros/:id                                  |               |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/registros/:grupo/listado                       |               |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/tablas                                         | x             | x       | x       | x                |                    |                     |         |          |                    |
| POST   | /api/tablas                                         | x             | x       | x       | x                |                    |                     |         |          |                    |
| PATCH  | /api/tablas/:id                                     | x             |         | x       | x                |                    |                     |         |          |                    |
| PATCH  | /api/tablas/:id/activacion                          | x             |         |         |                  |                    |                     |         |          |                    |
| PATCH  | /api/tablas/:id/inactivacion                        | x             |         |         |                  |                    |                     |         |          |                    |
| GET    | /api/tablas/:grupo/listado                          |               |         | x       |                  |                    |                     |         |          |                    |
| GET    | /api/configuracion-sistema/cantidad-maxima-periodos |               |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/area                                           | x             | x       |         | x                |                    |                     |         |          |                    |
| POST   | /api/area                                           | x             | x       |         | x                |                    |                     |         |          |                    |
| PATCH  | /api/asignacion-horarios/:id/activacion             |               |         |         | x                |                    |                     |         |          |                    |
| PATCH  | /api/asignacion-horarios/:id/inactivacion           |               |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/asignacion-horarios/no-asignados               |               |         |         | x                |                    |                     |         |          |                    |
| GET    | /api/marcaciones                                    | x             |         | x       | x                |                    |                     |         |          |                    |
| GET    | /api/marcaciones/:id                                | x             | x       | x       | x                | x                  | x                   | x       | x        | x                  |

---

#### Permisos - Formato casbin

```
ADMINISTRADOR, /admin/area, read|update|create|delete
ADMINISTRADOR, /admin/asistencias, read|update|create|delete
ADMINISTRADOR, /admin/home, read
ADMINISTRADOR, /admin/marcaciones, read|update|create|delete
ADMINISTRADOR, /admin/modulos, read|update|create
ADMINISTRADOR, /admin/parametros, read|update|create
ADMINISTRADOR, /admin/perfil, read|update
ADMINISTRADOR, /admin/politicas, create|read|update|delete
ADMINISTRADOR, /admin/registros, read|update|create|delete
ADMINISTRADOR, /admin/roles, read|create|update|delete
ADMINISTRADOR, /admin/token, create|read|update|delete
ADMINISTRADOR, /admin/usuarios, read|update|create|delete
DIRECTOR, /admin/asistencia/mi-asistencia, read
DIRECTOR, /admin/asistencias, read
DIRECTOR, /admin/home, read
DIRECTOR, /admin/perfil, read
DIRECTOR, /admin/solicitudes-aprobacion, read|update|create|delete
INMEDIATO SUPERIOR, /admin/asistencias, read
INMEDIATO SUPERIOR, /admin/gestion-asistencias/asistencias, read
INMEDIATO SUPERIOR, /admin/home, read
INMEDIATO SUPERIOR, /admin/perfil, read
INMEDIATO SUPERIOR, /admin/permisos/ordenados, read
INMEDIATO SUPERIOR, /admin/permisos/todos, read
INMEDIATO SUPERIOR, /admin/personal, read
INMEDIATO SUPERIOR, /admin/solicitudes-aprobacion, read|update|create|delete
INMEDIATO SUPERIOR, /admin/unidad-organizacional, read
RECURSOS HUMANOS, /admin/aprobados, read|update|create|delete
RECURSOS HUMANOS, /admin/area, read|update|create|delete
RECURSOS HUMANOS, /admin/asistencia/respaldos-salida, read|update|create|delete
RECURSOS HUMANOS, /admin/asistencias, read|update|create|delete
RECURSOS HUMANOS, /admin/biometricos/usuarios, read|update
RECURSOS HUMANOS, /admin/entidades, read|update
RECURSOS HUMANOS, /admin/fecha-corte-refrigerio, read|update|create|delete
RECURSOS HUMANOS, /admin/fecha-corte, read|update|create|delete
RECURSOS HUMANOS, /admin/feriados, read|create|update|delete
RECURSOS HUMANOS, /admin/gestion-asistencias/asistencias, read|update|create|delete
RECURSOS HUMANOS, /admin/gestion-horarios, read|update|create|delete
RECURSOS HUMANOS, /admin/gestion-horarios/asignacion-horarios, read|update|create|delete
RECURSOS HUMANOS, /admin/gestion-horarios/horarios, read|update|create|delete
RECURSOS HUMANOS, /admin/gestiones, read
RECURSOS HUMANOS, /admin/gestiones/:id/escalas-salariales, read
RECURSOS HUMANOS, /admin/gestiones/:id/organigramas, read|create|update
RECURSOS HUMANOS, /admin/gestiones/:id/personal-eventual, read|create|update|delete
RECURSOS HUMANOS, /admin/gestiones/:id/regionales, read
RECURSOS HUMANOS, /admin/gestiones/:id/unidades-organizacionales, read
RECURSOS HUMANOS, /admin/home, read
RECURSOS HUMANOS, /admin/horario, read|update|create|delete
RECURSOS HUMANOS, /admin/justificacion/tipos-de-justificacion, read|create|update|delete
RECURSOS HUMANOS, /admin/marcaciones, read|update|create|delete
RECURSOS HUMANOS, /admin/perfil, read
RECURSOS HUMANOS, /admin/periodos, read|update|create|delete
RECURSOS HUMANOS, /admin/permisos/aprobacion-omisiones, read|update
RECURSOS HUMANOS, /admin/permisos/comisiones, read|create|update|delete
RECURSOS HUMANOS, /admin/permisos/detalle/:idPermiso, read|update
RECURSOS HUMANOS, /admin/permisos/justificaciones, read|create|update|delete
RECURSOS HUMANOS, /admin/permisos/ordenados, read|update
RECURSOS HUMANOS, /admin/permisos/tipos-de-permisos, read|create|update|delete
RECURSOS HUMANOS, /admin/permisos/todos, read|update
RECURSOS HUMANOS, /admin/personal/ficha-personal, read|update|create|delete
RECURSOS HUMANOS, /admin/personal/personal, read|update|create|delete
RECURSOS HUMANOS, /admin/registros, read|update|create|delete
RECURSOS HUMANOS, /admin/reportes/boleta-de-salida, read|update|create|delete
RECURSOS HUMANOS, /admin/reportes/consolidado-asistencias, read|update|create|delete
RECURSOS HUMANOS, /admin/reportes/estructura-organizacional, read|update|create|delete
RECURSOS HUMANOS, /admin/reportes/personal, read|update|create|delete
RECURSOS HUMANOS, /admin/reportes/refrigerio, read|update|create|delete
RECURSOS HUMANOS, /admin/tablas, read|update|create|delete
RECURSOS HUMANOS, /estructura-organizacional/entidades, read|create|update|delete
REVISOR, /admin/home, read
REVISOR, /admin/perfil, read
REVISOR, /admin/permisos/verificacion-omisiones, read|update
SUPERIOR JERARQUICO, /admin/asistencias, read
SUPERIOR JERARQUICO, /admin/gestion-asistencias/asistencias, read
SUPERIOR JERARQUICO, /admin/home, read
SUPERIOR JERARQUICO, /admin/perfil, read
SUPERIOR JERARQUICO, /admin/permisos/ordenados, read
SUPERIOR JERARQUICO, /admin/permisos/todos, read
SUPERIOR JERARQUICO, /admin/personal, read
SUPERIOR JERARQUICO, /admin/solicitudes-aprobacion, read|update|create|delete
SUPERIOR JERARQUICO, /admin/unidad-organizacional, read
TECNICO, /admin/area, read
TECNICO, /admin/asistencias, read|update|create|delete
TECNICO, /admin/biometricos/dispositivos, read|create|update|delete
TECNICO, /admin/marcaciones, read
TECNICO, /admin/registros, read
USUARIO, /admin/asistencia/mi-asistencia, read|update|create|delete
USUARIO, /admin/asistencias, read|update|create|delete
USUARIO, /admin/ficha-personal-user, create|read|update|delete
USUARIO, /admin/home, read
USUARIO, /admin/perfil, read|update
USUARIO, /admin/permisos, read|create|update|delete
USUARIO, /admin/permisos/comisiones-informe, read|create|update|delete
USUARIO, /admin/permisos/detalle/:idPermiso, read|create|update|delete
USUARIO, /admin/permisos/omisiones-marcado, read|update|create|delete
USUARIO, /admin/permisos/ordenados, read|create|update|delete
USUARIO, /admin/personal, read
USUARIO, /admin/unidad-organizacional, read
```
