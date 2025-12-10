## Estructura de directorios del sistema

```
[4.0K]  .
├── [4.0K]  backups
│   ├── [1003]  BACKUP_AND_RESTORE.md
│   ├── [ 640]  create-backup.sh
│   └── [1.4K]  restore-backup.sh
├── [ 32K]  CHANGELOG.md
├── [4.5K]  CIUDADANIA_DIGITAL.md
├── [4.0K]  database
│   ├── [4.0K]  data
│   │   ├── [8.3K]  idiomas.ts
│   │   ├── [ 20K]  paises.ts
│   │   ├── [4.0K]  parametros
│   │   │   └── [ 14K]  parametros.data.ts
│   │   └── [4.0K]  unidades-organizacionales
│   │       └── [ 362]  unidades-organizacionales.data.ts
│   ├── [4.0K]  migrations
│   │   └── [ 87K]  1715630955049-init.ts
│   ├── [4.0K]  scripts
│   │   ├── [1.8K]  CREATE_DATABASE.md
│   │   └── [1.4K]  create-database.sh
│   └── [4.0K]  seeds
│       ├── [1.1K]  1611171041780-create-sequence-dispositivo-usuario.ts
│       ├── [ 510]  1611171041784-plsql-quita-tildes.ts
│       ├── [1.5K]  1611171041785-insert-departamentos.ts
│       ├── [3.0K]  1611171041790-insert-usuarios.ts
│       ├── [1.3K]  1611497480777-insert-configuracion-horarios.ts
│       ├── [3.3K]  1611497480778-insert-horarios.ts
│       ├── [ 16K]  1611497480901-insert-modulo.ts
│       ├── [1.6K]  1611498173795-insert-rol.ts
│       ├── [1.2K]  1611516017924-insert-usuario-rol.ts
│       ├── [ 40K]  1617712857472-insert-casbin-rules.ts
│       ├── [1011]  1617820337609-insert-parametros.ts
│       ├── [1.4K]  1617820337709-insert-biometricos.ts
│       ├── [1.7K]  1617820337847-insert-entidad.ts
│       ├── [ 891]  1683683087741-insert-gestiones.ts
│       ├── [ 658]  1683683087742-insert-organigramas.ts
│       ├── [4.9K]  1683683087743-insert-escalas-salariales.ts
│       ├── [3.1K]  1683683087744-insert-unidades-organizacionales.ts
│       ├── [1.3K]  1683752509183-insert-asignacion-puesto.ts
│       ├── [ 14K]  1690397154795-insert-provincias.ts
│       ├── [ 59K]  1690407902974-insert-municipios.ts
│       ├── [3.1K]  1690407902975-insert-feriados.ts
│       ├── [1004]  1690407902989-insert-parametricas.ts
│       ├── [2.0K]  1711574555188-insert-grupo-aplicable-solicitudes.ts
│       ├── [1.0K]  1711982614084-insert-parametricas-idiomas.ts
│       └── [4.7K]  1713883693994-insert-justificaciones.ts
├── [4.0K]  dist
│   ├── [4.0K]  database
│   │   ├── [4.0K]  data
│   │   │   ├── [  77]  idiomas.d.ts
│   │   │   ├── [ 630]  idiomas.js
│   │   │   ├── [ 719]  idiomas.js.map
│   │   │   ├── [ 100]  paises.d.ts
│   │   │   ├── [ 24K]  paises.js
│   │   │   ├── [ 18K]  paises.js.map
│   │   │   ├── [4.0K]  parametros
│   │   │   │   ├── [ 16K]  parametros.data.d.ts
│   │   │   │   ├── [ 16K]  parametros.data.js
│   │   │   │   └── [9.1K]  parametros.data.js.map
│   │   │   └── [4.0K]  unidades-organizacionales
│   │   │       ├── [ 325]  unidades-organizacionales.data.d.ts
│   │   │       ├── [ 609]  unidades-organizacionales.data.js
│   │   │       └── [ 508]  unidades-organizacionales.data.js.map
│   │   ├── [4.0K]  migrations
│   │   │   ├── [ 250]  1715630955049-init.d.ts
│   │   │   ├── [ 85K]  1715630955049-init.js
│   │   │   └── [ 14K]  1715630955049-init.js.map
│   │   └── [4.0K]  seeds
│   │       ├── [ 261]  1611171041780-create-sequence-dispositivo-usuario.d.ts
│   │       ├── [1.1K]  1611171041780-create-sequence-dispositivo-usuario.js
│   │       ├── [ 638]  1611171041780-create-sequence-dispositivo-usuario.js.map
│   │       ├── [ 244]  1611171041784-plsql-quita-tildes.d.ts
│   │       ├── [ 515]  1611171041784-plsql-quita-tildes.js
│   │       ├── [ 390]  1611171041784-plsql-quita-tildes.js.map
│   │       ├── [ 247]  1611171041785-insert-departamentos.d.ts
│   │       ├── [1.9K]  1611171041785-insert-departamentos.js
│   │       ├── [1.2K]  1611171041785-insert-departamentos.js.map
│   │       ├── [ 235]  1611171041790-insert-usuarios.d.ts
│   │       ├── [3.5K]  1611171041790-insert-usuarios.js
│   │       ├── [2.1K]  1611171041790-insert-usuarios.js.map
│   │       ├── [ 249]  1611497480777-insert-configuracion-horarios.d.ts
│   │       ├── [1.6K]  1611497480777-insert-configuracion-horarios.js
│   │       ├── [ 936]  1611497480777-insert-configuracion-horarios.js.map
│   │       ├── [ 236]  1611497480778-insert-horarios.d.ts
│   │       ├── [4.1K]  1611497480778-insert-horarios.js
│   │       ├── [2.2K]  1611497480778-insert-horarios.js.map
│   │       ├── [ 234]  1611497480901-insert-modulo.d.ts
│   │       ├── [ 20K]  1611497480901-insert-modulo.js
│   │       ├── [8.8K]  1611497480901-insert-modulo.js.map
│   │       ├── [ 231]  1611498173795-insert-rol.d.ts
│   │       ├── [2.0K]  1611498173795-insert-rol.js
│   │       ├── [1.2K]  1611498173795-insert-rol.js.map
│   │       ├── [ 238]  1611516017924-insert-usuario-rol.d.ts
│   │       ├── [1.4K]  1611516017924-insert-usuario-rol.js
│   │       ├── [ 995]  1611516017924-insert-usuario-rol.js.map
│   │       ├── [ 362]  1617712857472-insert-casbin-rules.d.ts
│   │       ├── [ 53K]  1617712857472-insert-casbin-rules.js
│   │       ├── [ 30K]  1617712857472-insert-casbin-rules.js.map
│   │       ├── [ 244]  1617820337609-insert-parametros.d.ts
│   │       ├── [1.1K]  1617820337609-insert-parametros.js
│   │       ├── [ 762]  1617820337609-insert-parametros.js.map
│   │       ├── [ 246]  1617820337709-insert-biometricos.d.ts
│   │       ├── [1.6K]  1617820337709-insert-biometricos.js
│   │       ├── [1021]  1617820337709-insert-biometricos.js.map
│   │       ├── [ 241]  1617820337847-insert-entidad.d.ts
│   │       ├── [ 346]  1617820337847-insert-entidad.js
│   │       ├── [ 289]  1617820337847-insert-entidad.js.map
│   │       ├── [ 243]  1683683087741-insert-gestiones.d.ts
│   │       ├── [ 356]  1683683087741-insert-gestiones.js
│   │       ├── [ 290]  1683683087741-insert-gestiones.js.map
│   │       ├── [ 243]  1683683087742-insert-organigramas.d.ts
│   │       ├── [ 359]  1683683087742-insert-organigramas.js
│   │       ├── [ 296]  1683683087742-insert-organigramas.js.map
│   │       ├── [ 251]  1683683087743-insert-escalas-salariales.d.ts
│   │       ├── [ 397]  1683683087743-insert-escalas-salariales.js
│   │       ├── [ 311]  1683683087743-insert-escalas-salariales.js.map
│   │       ├── [ 258]  1683683087744-insert-unidades-organizacionales.d.ts
│   │       ├── [ 432]  1683683087744-insert-unidades-organizacionales.js
│   │       ├── [ 325]  1683683087744-insert-unidades-organizacionales.js.map
│   │       ├── [ 252]  1683752509183-insert-asignacion-puesto.d.ts
│   │       ├── [ 400]  1683752509183-insert-asignacion-puesto.js
│   │       ├── [ 309]  1683752509183-insert-asignacion-puesto.js.map
│   │       ├── [ 244]  1690397154795-insert-provincias.d.ts
│   │       ├── [ 361]  1690397154795-insert-provincias.js
│   │       ├── [ 298]  1690397154795-insert-provincias.js.map
│   │       ├── [ 244]  1690407902974-insert-municipios.d.ts
│   │       ├── [ 361]  1690407902974-insert-municipios.js
│   │       ├── [ 298]  1690407902974-insert-municipios.js.map
│   │       ├── [ 242]  1690407902975-insert-feriados.d.ts
│   │       ├── [3.8K]  1690407902975-insert-feriados.js
│   │       ├── [2.5K]  1690407902975-insert-feriados.js.map
│   │       ├── [ 240]  1690407902989-insert-parametricas.d.ts
│   │       ├── [1.1K]  1690407902989-insert-parametricas.js
│   │       ├── [ 754]  1690407902989-insert-parametricas.js.map
│   │       ├── [ 259]  1711574555188-insert-grupo-aplicable-solicitudes.d.ts
│   │       ├── [2.5K]  1711574555188-insert-grupo-aplicable-solicitudes.js
│   │       ├── [1.4K]  1711574555188-insert-grupo-aplicable-solicitudes.js.map
│   │       ├── [ 241]  1711982614084-insert-parametricas-idiomas.d.ts
│   │       ├── [1.1K]  1711982614084-insert-parametricas-idiomas.js
│   │       ├── [ 787]  1711982614084-insert-parametricas-idiomas.js.map
│   │       ├── [ 249]  1713883693994-insert-justificaciones.d.ts
│   │       ├── [5.6K]  1713883693994-insert-justificaciones.js
│   │       └── [2.5K]  1713883693994-insert-justificaciones.js.map
│   ├── [ 109]  ormconfig-default.d.ts
│   ├── [ 960]  ormconfig-default.js
│   ├── [ 736]  ormconfig-default.js.map
│   ├── [ 111]  ormconfig-seed.d.ts
│   ├── [ 954]  ormconfig-seed.js
│   ├── [ 730]  ormconfig-seed.js.map
│   ├── [7.3K]  package.json
│   ├── [4.0K]  src
│   │   ├── [ 365]  app.controller.d.ts
│   │   ├── [2.9K]  app.controller.js
│   │   ├── [1.1K]  app.controller.js.map
│   │   ├── [4.0K]  application
│   │   │   ├── [  43]  application.module.d.ts
│   │   │   ├── [2.5K]  application.module.js
│   │   │   ├── [ 598]  application.module.js.map
│   │   │   ├── [4.0K]  aprobacion
│   │   │   │   ├── [  42]  aprobacion.module.d.ts
│   │   │   │   ├── [ 991]  aprobacion.module.js
│   │   │   │   ├── [ 308]  aprobacion.module.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 517]  evento-flujo.dto.d.ts
│   │   │   │   │   ├── [4.1K]  evento-flujo.dto.js
│   │   │   │   │   ├── [ 887]  evento-flujo.dto.js.map
│   │   │   │   │   ├── [ 950]  flujo.dto.d.ts
│   │   │   │   │   ├── [7.1K]  flujo.dto.js
│   │   │   │   │   └── [1.6K]  flujo.dto.js.map
│   │   │   │   ├── [4.0K]  entity
│   │   │   │   │   ├── [ 903]  evento-flujo.entity.d.ts
│   │   │   │   │   ├── [3.5K]  evento-flujo.entity.js
│   │   │   │   │   ├── [1.2K]  evento-flujo.entity.js.map
│   │   │   │   │   ├── [1.5K]  flujo.entity.d.ts
│   │   │   │   │   ├── [7.0K]  flujo.entity.js
│   │   │   │   │   └── [2.7K]  flujo.entity.js.map
│   │   │   │   ├── [4.0K]  lib
│   │   │   │   │   ├── [ 270]  libreria-cite.service.d.ts
│   │   │   │   │   ├── [1.8K]  libreria-cite.service.js
│   │   │   │   │   └── [ 822]  libreria-cite.service.js.map
│   │   │   │   ├── [4.0K]  repository
│   │   │   │   │   ├── [1.1K]  evento-flujo.repository.d.ts
│   │   │   │   │   ├── [4.1K]  evento-flujo.repository.js
│   │   │   │   │   ├── [2.3K]  evento-flujo.repository.js.map
│   │   │   │   │   ├── [1.6K]  flujo.repository.d.ts
│   │   │   │   │   ├── [ 10K]  flujo.repository.js
│   │   │   │   │   └── [5.8K]  flujo.repository.js.map
│   │   │   │   └── [4.0K]  service
│   │   │   │       ├── [1.3K]  evento-flujo.service.d.ts
│   │   │   │       ├── [2.6K]  evento-flujo.service.js
│   │   │   │       ├── [1.2K]  evento-flujo.service.js.map
│   │   │   │       ├── [3.1K]  flujo.service.d.ts
│   │   │   │       ├── [ 22K]  flujo.service.js
│   │   │   │       └── [ 14K]  flujo.service.js.map
│   │   │   ├── [4.0K]  biometrico
│   │   │   │   ├── [  42]  biometrico.module.d.ts
│   │   │   │   ├── [2.9K]  biometrico.module.js
│   │   │   │   ├── [ 693]  biometrico.module.js.map
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [ 985]  biometrico-agetic.controller.d.ts
│   │   │   │   │   ├── [5.0K]  biometrico-agetic.controller.js
│   │   │   │   │   ├── [1.9K]  biometrico-agetic.controller.js.map
│   │   │   │   │   ├── [2.2K]  biometrico.controller.d.ts
│   │   │   │   │   ├── [9.1K]  biometrico.controller.js
│   │   │   │   │   ├── [3.7K]  biometrico.controller.js.map
│   │   │   │   │   ├── [ 515]  biometrico-zk.controller.d.ts
│   │   │   │   │   ├── [2.9K]  biometrico-zk.controller.js
│   │   │   │   │   └── [ 936]  biometrico-zk.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 178]  actualizar-biometrico.dto.d.ts
│   │   │   │   │   ├── [2.7K]  actualizar-biometrico.dto.js
│   │   │   │   │   ├── [ 712]  actualizar-biometrico.dto.js.map
│   │   │   │   │   ├── [ 132]  actualizar-credenciales.dto.d.ts
│   │   │   │   │   ├── [2.0K]  actualizar-credenciales.dto.js
│   │   │   │   │   ├── [ 486]  actualizar-credenciales.dto.js.map
│   │   │   │   │   ├── [ 349]  bandeja-biometricos.dto.d.ts
│   │   │   │   │   ├── [4.3K]  bandeja-biometricos.dto.js
│   │   │   │   │   ├── [1.3K]  bandeja-biometricos.dto.js.map
│   │   │   │   │   ├── [ 199]  crear-biometrico.dto.d.ts
│   │   │   │   │   ├── [2.9K]  crear-biometrico.dto.js
│   │   │   │   │   ├── [ 777]  crear-biometrico.dto.js.map
│   │   │   │   │   ├── [ 123]  crear-dispositivo-usuario.dto.d.ts
│   │   │   │   │   ├── [1.9K]  crear-dispositivo-usuario.dto.js
│   │   │   │   │   ├── [ 428]  crear-dispositivo-usuario.dto.js.map
│   │   │   │   │   ├── [ 100]  crear-usuario-biometrico.dto.d.ts
│   │   │   │   │   ├── [1.7K]  crear-usuario-biometrico.dto.js
│   │   │   │   │   ├── [ 371]  crear-usuario-biometrico.dto.js.map
│   │   │   │   │   ├── [ 185]  obtener-lista-biometricos.dto.d.ts
│   │   │   │   │   ├── [1.6K]  obtener-lista-biometricos.dto.js
│   │   │   │   │   ├── [ 430]  obtener-lista-biometricos.dto.js.map
│   │   │   │   │   ├── [ 104]  solicitar-huella.dto.d.ts
│   │   │   │   │   ├── [1.7K]  solicitar-huella.dto.js
│   │   │   │   │   └── [ 398]  solicitar-huella.dto.js.map
│   │   │   │   ├── [4.0K]  entity
│   │   │   │   │   ├── [ 633]  biometrico.entity.d.ts
│   │   │   │   │   ├── [4.3K]  biometrico.entity.js
│   │   │   │   │   ├── [1.6K]  biometrico.entity.js.map
│   │   │   │   │   ├── [ 389]  dispositivo-usuario.entity.d.ts
│   │   │   │   │   ├── [3.3K]  dispositivo-usuario.entity.js
│   │   │   │   │   └── [1.1K]  dispositivo-usuario.entity.js.map
│   │   │   │   ├── [4.0K]  repository
│   │   │   │   │   ├── [1.7K]  biometrico.repository.d.ts
│   │   │   │   │   ├── [ 11K]  biometrico.repository.js
│   │   │   │   │   ├── [6.9K]  biometrico.repository.js.map
│   │   │   │   │   ├── [1.1K]  dispositivo-usuario.repository.d.ts
│   │   │   │   │   ├── [4.6K]  dispositivo-usuario.repository.js
│   │   │   │   │   └── [2.2K]  dispositivo-usuario.repository.js.map
│   │   │   │   └── [4.0K]  services
│   │   │   │       ├── [ 152]  biometrico-cron.service.d.ts
│   │   │   │       ├── [1.3K]  biometrico-cron.service.js
│   │   │   │       ├── [ 366]  biometrico-cron.service.js.map
│   │   │   │       ├── [3.1K]  biometrico.service.d.ts
│   │   │   │       ├── [ 11K]  biometrico.service.js
│   │   │   │       ├── [6.0K]  biometrico.service.js.map
│   │   │   │       ├── [1.4K]  dispositivo-usuario.service.d.ts
│   │   │   │       ├── [5.3K]  dispositivo-usuario.service.js
│   │   │   │       └── [2.6K]  dispositivo-usuario.service.js.map
│   │   │   ├── [4.0K]  configuracion-sistema
│   │   │   │   ├── [ 465]  configuracion-sistema.controller.d.ts
│   │   │   │   ├── [2.7K]  configuracion-sistema.controller.js
│   │   │   │   ├── [ 795]  configuracion-sistema.controller.js.map
│   │   │   │   ├── [ 462]  configuracion-sistema.entity.d.ts
│   │   │   │   ├── [3.4K]  configuracion-sistema.entity.js
│   │   │   │   ├── [1.2K]  configuracion-sistema.entity.js.map
│   │   │   │   ├── [  52]  configuracion-sistema.module.d.ts
│   │   │   │   ├── [1.8K]  configuracion-sistema.module.js
│   │   │   │   ├── [ 565]  configuracion-sistema.module.js.map
│   │   │   │   ├── [1.1K]  configuracion-sistema.repository.d.ts
│   │   │   │   ├── [5.4K]  configuracion-sistema.repository.js
│   │   │   │   ├── [2.7K]  configuracion-sistema.repository.js.map
│   │   │   │   ├── [1.0K]  configuracion-sistema.service.d.ts
│   │   │   │   ├── [2.8K]  configuracion-sistema.service.js
│   │   │   │   ├── [1.1K]  configuracion-sistema.service.js.map
│   │   │   │   └── [4.0K]  dto
│   │   │   │       ├── [ 243]  create-configuracion-sistema.dto.d.ts
│   │   │   │       ├── [3.1K]  create-configuracion-sistema.dto.js
│   │   │   │       ├── [ 698]  create-configuracion-sistema.dto.js.map
│   │   │   │       ├── [ 314]  update-configuracion-sistema.dto.d.ts
│   │   │   │       ├── [ 643]  update-configuracion-sistema.dto.js
│   │   │   │       └── [ 306]  update-configuracion-sistema.dto.js.map
│   │   │   ├── [4.0K]  control-asistencia
│   │   │   │   ├── [  49]  control-asistencia.module.d.ts
│   │   │   │   ├── [ 11K]  control-asistencia.module.js
│   │   │   │   ├── [2.3K]  control-asistencia.module.js.map
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [2.4K]  asignacion-horarios.controller.d.ts
│   │   │   │   │   ├── [ 12K]  asignacion-horarios.controller.js
│   │   │   │   │   ├── [5.1K]  asignacion-horarios.controller.js.map
│   │   │   │   │   ├── [2.3K]  asistencia.controller.d.ts
│   │   │   │   │   ├── [ 10K]  asistencia.controller.js
│   │   │   │   │   ├── [4.4K]  asistencia.controller.js.map
│   │   │   │   │   ├── [2.3K]  fecha-corte.controller.d.ts
│   │   │   │   │   ├── [ 12K]  fecha-corte.controller.js
│   │   │   │   │   ├── [5.4K]  fecha-corte.controller.js.map
│   │   │   │   │   ├── [1.3K]  feriados.controller.d.ts
│   │   │   │   │   ├── [6.8K]  feriados.controller.js
│   │   │   │   │   ├── [2.9K]  feriados.controller.js.map
│   │   │   │   │   ├── [1.6K]  horario.controller.d.ts
│   │   │   │   │   ├── [7.7K]  horario.controller.js
│   │   │   │   │   ├── [3.4K]  horario.controller.js.map
│   │   │   │   │   ├── [1.2K]  marcacion.controller.d.ts
│   │   │   │   │   ├── [5.9K]  marcacion.controller.js
│   │   │   │   │   ├── [2.3K]  marcacion.controller.js.map
│   │   │   │   │   ├── [1.2K]  periodo.controller.d.ts
│   │   │   │   │   ├── [5.3K]  periodo.controller.js
│   │   │   │   │   ├── [2.1K]  periodo.controller.js.map
│   │   │   │   │   ├── [ 823]  registros.controller.d.ts
│   │   │   │   │   ├── [4.0K]  registros.controller.js
│   │   │   │   │   └── [1.4K]  registros.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [1.8K]  asignaciones-horarios.dto.d.ts
│   │   │   │   │   ├── [9.6K]  asignaciones-horarios.dto.js
│   │   │   │   │   ├── [1.6K]  asignaciones-horarios.dto.js.map
│   │   │   │   │   ├── [2.4K]  asistencia.dto.d.ts
│   │   │   │   │   ├── [ 14K]  asistencia.dto.js
│   │   │   │   │   ├── [3.4K]  asistencia.dto.js.map
│   │   │   │   │   ├── [3.4K]  asistencias-marcaciones.dto.d.ts
│   │   │   │   │   ├── [ 18K]  asistencias-marcaciones.dto.js
│   │   │   │   │   ├── [4.1K]  asistencias-marcaciones.dto.js.map
│   │   │   │   │   ├── [1.0K]  asistencias-observaciones.dto.d.ts
│   │   │   │   │   ├── [7.9K]  asistencias-observaciones.dto.js
│   │   │   │   │   ├── [2.0K]  asistencias-observaciones.dto.js.map
│   │   │   │   │   ├── [1.5K]  data.dto.d.ts
│   │   │   │   │   ├── [ 157]  data.dto.js
│   │   │   │   │   ├── [ 155]  data.dto.js.map
│   │   │   │   │   ├── [  96]  dispositivo-usuarios.dto.d.ts
│   │   │   │   │   ├── [1.6K]  dispositivo-usuarios.dto.js
│   │   │   │   │   ├── [ 358]  dispositivo-usuarios.dto.js.map
│   │   │   │   │   ├── [1006]  fecha-corte.dto.d.ts
│   │   │   │   │   ├── [8.3K]  fecha-corte.dto.js
│   │   │   │   │   ├── [2.0K]  fecha-corte.dto.js.map
│   │   │   │   │   ├── [ 906]  feriados.dto.d.ts
│   │   │   │   │   ├── [6.9K]  feriados.dto.js
│   │   │   │   │   ├── [1.7K]  feriados.dto.js.map
│   │   │   │   │   ├── [ 257]  filtro-asignacion-horarios.d.ts
│   │   │   │   │   ├── [ 376]  filtro-asignacion-horarios.js
│   │   │   │   │   ├── [ 252]  filtro-asignacion-horarios.js.map
│   │   │   │   │   ├── [ 942]  horario.dto.d.ts
│   │   │   │   │   ├── [8.0K]  horario.dto.js
│   │   │   │   │   ├── [1.8K]  horario.dto.js.map
│   │   │   │   │   ├── [ 861]  marcacion.dto.d.ts
│   │   │   │   │   ├── [7.4K]  marcacion.dto.js
│   │   │   │   │   ├── [1.6K]  marcacion.dto.js.map
│   │   │   │   │   ├── [ 640]  periodos.dto.d.ts
│   │   │   │   │   ├── [6.0K]  periodos.dto.js
│   │   │   │   │   ├── [1.5K]  periodos.dto.js.map
│   │   │   │   │   ├── [ 186]  registro.dto.d.ts
│   │   │   │   │   ├── [2.1K]  registro.dto.js
│   │   │   │   │   └── [ 439]  registro.dto.js.map
│   │   │   │   ├── [4.0K]  entity
│   │   │   │   │   ├── [ 766]  asignacion-horario.entity.d.ts
│   │   │   │   │   ├── [5.7K]  asignacion-horario.entity.js
│   │   │   │   │   ├── [2.0K]  asignacion-horario.entity.js.map
│   │   │   │   │   ├── [2.1K]  asistencia.entity.d.ts
│   │   │   │   │   ├── [ 13K]  asistencia.entity.js
│   │   │   │   │   ├── [4.6K]  asistencia.entity.js.map
│   │   │   │   │   ├── [ 843]  fecha-corte.entity.d.ts
│   │   │   │   │   ├── [4.7K]  fecha-corte.entity.js
│   │   │   │   │   ├── [1.7K]  fecha-corte.entity.js.map
│   │   │   │   │   ├── [ 643]  feriados.entity.d.ts
│   │   │   │   │   ├── [4.4K]  feriados.entity.js
│   │   │   │   │   ├── [1.7K]  feriados.entity.js.map
│   │   │   │   │   ├── [ 867]  horario.entity.d.ts
│   │   │   │   │   ├── [6.1K]  horario.entity.js
│   │   │   │   │   ├── [2.3K]  horario.entity.js.map
│   │   │   │   │   ├── [ 569]  marcacion.entity.d.ts
│   │   │   │   │   ├── [3.8K]  marcacion.entity.js
│   │   │   │   │   ├── [1.4K]  marcacion.entity.js.map
│   │   │   │   │   ├── [ 713]  periodo.entity.d.ts
│   │   │   │   │   ├── [5.1K]  periodo.entity.js
│   │   │   │   │   ├── [2.0K]  periodo.entity.js.map
│   │   │   │   │   ├── [ 575]  registro.entity.d.ts
│   │   │   │   │   ├── [3.9K]  registro.entity.js
│   │   │   │   │   └── [1.4K]  registro.entity.js.map
│   │   │   │   ├── [4.0K]  lib
│   │   │   │   │   ├── [3.6K]  asistencia-observaciones.d.ts
│   │   │   │   │   ├── [ 18K]  asistencia-observaciones.js
│   │   │   │   │   ├── [ 11K]  asistencia-observaciones.js.map
│   │   │   │   │   ├── [1.4K]  asistencia-procesar.d.ts
│   │   │   │   │   ├── [ 19K]  asistencia-procesar.js
│   │   │   │   │   ├── [ 10K]  asistencia-procesar.js.map
│   │   │   │   │   ├── [ 596]  asistencia-respuesta.d.ts
│   │   │   │   │   ├── [5.0K]  asistencia-respuesta.js
│   │   │   │   │   ├── [2.6K]  asistencia-respuesta.js.map
│   │   │   │   │   ├── [2.2K]  ordenamiento-de-marcaciones.d.ts
│   │   │   │   │   ├── [ 17K]  ordenamiento-de-marcaciones.js
│   │   │   │   │   └── [ 11K]  ordenamiento-de-marcaciones.js.map
│   │   │   │   ├── [4.0K]  repository
│   │   │   │   │   ├── [2.6K]  asignacion-horarios.repository.d.ts
│   │   │   │   │   ├── [ 21K]  asignacion-horarios.repository.js
│   │   │   │   │   ├── [ 13K]  asignacion-horarios.repository.js.map
│   │   │   │   │   ├── [2.4K]  asistencia.repository.d.ts
│   │   │   │   │   ├── [ 24K]  asistencia.repository.js
│   │   │   │   │   ├── [ 13K]  asistencia.repository.js.map
│   │   │   │   │   ├── [2.7K]  fecha-corte.repository.d.ts
│   │   │   │   │   ├── [ 16K]  fecha-corte.repository.js
│   │   │   │   │   ├── [ 11K]  fecha-corte.repository.js.map
│   │   │   │   │   ├── [1.2K]  feriados.repository.d.ts
│   │   │   │   │   ├── [6.9K]  feriados.repository.js
│   │   │   │   │   ├── [4.4K]  feriados.repository.js.map
│   │   │   │   │   ├── [1.3K]  horario.repository.d.ts
│   │   │   │   │   ├── [ 20K]  horario.repository.js
│   │   │   │   │   ├── [ 12K]  horario.repository.js.map
│   │   │   │   │   ├── [1.6K]  marcacion.repository.d.ts
│   │   │   │   │   ├── [ 11K]  marcacion.repository.js
│   │   │   │   │   ├── [6.3K]  marcacion.repository.js.map
│   │   │   │   │   ├── [ 983]  periodo.repository.d.ts
│   │   │   │   │   ├── [4.4K]  periodo.repository.js
│   │   │   │   │   ├── [2.7K]  periodo.repository.js.map
│   │   │   │   │   ├── [1.1K]  registros.repository.d.ts
│   │   │   │   │   ├── [6.1K]  registros.repository.js
│   │   │   │   │   └── [3.7K]  registros.repository.js.map
│   │   │   │   └── [4.0K]  service
│   │   │   │       ├── [4.0K]  asignacion-horarios.service.d.ts
│   │   │   │       ├── [ 20K]  asignacion-horarios.service.js
│   │   │   │       ├── [ 13K]  asignacion-horarios.service.js.map
│   │   │   │       ├── [6.7K]  asistencia.service.d.ts
│   │   │   │       ├── [ 53K]  asistencia.service.js
│   │   │   │       ├── [ 36K]  asistencia.service.js.map
│   │   │   │       ├── [3.2K]  fecha-corte.service.d.ts
│   │   │   │       ├── [ 21K]  fecha-corte.service.js
│   │   │   │       ├── [ 14K]  fecha-corte.service.js.map
│   │   │   │       ├── [2.2K]  feriados.service.d.ts
│   │   │   │       ├── [ 10K]  feriados.service.js
│   │   │   │       ├── [6.7K]  feriados.service.js.map
│   │   │   │       ├── [1.5K]  horario.service.d.ts
│   │   │   │       ├── [4.4K]  horario.service.js
│   │   │   │       ├── [2.7K]  horario.service.js.map
│   │   │   │       ├── [2.8K]  marcacion.service.d.ts
│   │   │   │       ├── [ 13K]  marcacion.service.js
│   │   │   │       ├── [7.7K]  marcacion.service.js.map
│   │   │   │       ├── [1.0K]  periodo.service.d.ts
│   │   │   │       ├── [2.6K]  periodo.service.js
│   │   │   │       ├── [1.2K]  periodo.service.js.map
│   │   │   │       ├── [1.0K]  registros.service.d.ts
│   │   │   │       ├── [2.5K]  registros.service.js
│   │   │   │       └── [1.2K]  registros.service.js.map
│   │   │   ├── [4.0K]  estructura-organizacional
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [ 865]  asignacion-puesto.controller.d.ts
│   │   │   │   │   ├── [4.7K]  asignacion-puesto.controller.js
│   │   │   │   │   ├── [1.8K]  asignacion-puesto.controller.js.map
│   │   │   │   │   ├── [ 764]  asignacion-puesto-eventual.controller.d.ts
│   │   │   │   │   ├── [3.8K]  asignacion-puesto-eventual.controller.js
│   │   │   │   │   ├── [1.3K]  asignacion-puesto-eventual.controller.js.map
│   │   │   │   │   ├── [ 653]  entidad.controller.d.ts
│   │   │   │   │   ├── [3.0K]  entidad.controller.js
│   │   │   │   │   ├── [1005]  entidad.controller.js.map
│   │   │   │   │   ├── [ 327]  escala-salarial.controller.d.ts
│   │   │   │   │   ├── [2.0K]  escala-salarial.controller.js
│   │   │   │   │   ├── [ 593]  escala-salarial.controller.js.map
│   │   │   │   │   ├── [3.0K]  gestion.controller.d.ts
│   │   │   │   │   ├── [ 14K]  gestion.controller.js
│   │   │   │   │   ├── [6.3K]  gestion.controller.js.map
│   │   │   │   │   ├── [ 270]  puesto.controller.d.ts
│   │   │   │   │   ├── [1.8K]  puesto.controller.js
│   │   │   │   │   ├── [ 562]  puesto.controller.js.map
│   │   │   │   │   ├── [ 491]  unidad-organizacional.controller.d.ts
│   │   │   │   │   ├── [3.2K]  unidad-organizacional.controller.js
│   │   │   │   │   └── [1011]  unidad-organizacional.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 171]  actualizar-asignacion-puesto.dto.d.ts
│   │   │   │   │   ├── [2.6K]  actualizar-asignacion-puesto.dto.js
│   │   │   │   │   ├── [ 690]  actualizar-asignacion-puesto.dto.js.map
│   │   │   │   │   ├── [ 284]  actualizar-entidad.dto.d.ts
│   │   │   │   │   ├── [3.4K]  actualizar-entidad.dto.js
│   │   │   │   │   ├── [ 802]  actualizar-entidad.dto.js.map
│   │   │   │   │   ├── [ 103]  asignacion-puesto-eventual.dto.d.ts
│   │   │   │   │   ├── [1.6K]  asignacion-puesto-eventual.dto.js
│   │   │   │   │   ├── [ 335]  asignacion-puesto-eventual.dto.js.map
│   │   │   │   │   ├── [ 125]  crear-entidad.dto.d.ts
│   │   │   │   │   ├── [2.0K]  crear-entidad.dto.js
│   │   │   │   │   ├── [ 478]  crear-entidad.dto.js.map
│   │   │   │   │   ├── [ 363]  entidad.dto.d.ts
│   │   │   │   │   ├── [6.4K]  entidad.dto.js
│   │   │   │   │   ├── [2.3K]  entidad.dto.js.map
│   │   │   │   │   ├── [ 180]  escala-salarial.dto.d.ts
│   │   │   │   │   ├── [3.3K]  escala-salarial.dto.js
│   │   │   │   │   ├── [1.1K]  escala-salarial.dto.js.map
│   │   │   │   │   ├── [ 350]  filtro-escala-salarial.dto.d.ts
│   │   │   │   │   ├── [2.6K]  filtro-escala-salarial.dto.js
│   │   │   │   │   ├── [ 651]  filtro-escala-salarial.dto.js.map
│   │   │   │   │   ├── [ 204]  filtro-gestion.dto.d.ts
│   │   │   │   │   ├── [1.8K]  filtro-gestion.dto.js
│   │   │   │   │   ├── [ 493]  filtro-gestion.dto.js.map
│   │   │   │   │   ├── [ 234]  filtro-listar-unidades-organizacionales.dto.d.ts
│   │   │   │   │   ├── [ 728]  filtro-listar-unidades-organizacionales.dto.js
│   │   │   │   │   ├── [ 297]  filtro-listar-unidades-organizacionales.dto.js.map
│   │   │   │   │   ├── [ 172]  filtro-nivel.dto.d.ts
│   │   │   │   │   ├── [1.4K]  filtro-nivel.dto.js
│   │   │   │   │   ├── [ 298]  filtro-nivel.dto.js.map
│   │   │   │   │   ├── [ 341]  filtro-puesto.dto.d.ts
│   │   │   │   │   ├── [2.5K]  filtro-puesto.dto.js
│   │   │   │   │   ├── [ 633]  filtro-puesto.dto.js.map
│   │   │   │   │   ├── [ 349]  filtro-regional.dto.d.ts
│   │   │   │   │   ├── [2.5K]  filtro-regional.dto.js
│   │   │   │   │   ├── [ 754]  filtro-regional.dto.js.map
│   │   │   │   │   ├── [ 272]  flitro-puesto-eventual.dto.d.ts
│   │   │   │   │   ├── [2.4K]  flitro-puesto-eventual.dto.js
│   │   │   │   │   ├── [ 562]  flitro-puesto-eventual.dto.js.map
│   │   │   │   │   ├── [  97]  gestion.dto.d.ts
│   │   │   │   │   ├── [2.2K]  gestion.dto.js
│   │   │   │   │   ├── [ 693]  gestion.dto.js.map
│   │   │   │   │   ├── [ 135]  nivel.dto.d.ts
│   │   │   │   │   ├── [2.4K]  nivel.dto.js
│   │   │   │   │   ├── [ 708]  nivel.dto.js.map
│   │   │   │   │   ├── [  85]  puesto.dto.d.ts
│   │   │   │   │   ├── [2.0K]  puesto.dto.js
│   │   │   │   │   ├── [ 656]  puesto.dto.js.map
│   │   │   │   │   ├── [ 180]  puesto-eventual.dto.d.ts
│   │   │   │   │   ├── [2.3K]  puesto-eventual.dto.js
│   │   │   │   │   ├── [ 554]  puesto-eventual.dto.js.map
│   │   │   │   │   ├── [ 156]  regional.dto.d.ts
│   │   │   │   │   ├── [3.1K]  regional.dto.js
│   │   │   │   │   ├── [1.1K]  regional.dto.js.map
│   │   │   │   │   ├── [1.8K]  respuesta-consumible.dto.d.ts
│   │   │   │   │   ├── [ 173]  respuesta-consumible.dto.js
│   │   │   │   │   ├── [ 194]  respuesta-consumible.dto.js.map
│   │   │   │   │   ├── [ 382]  respuesta-unidad-organizacional.dto.d.ts
│   │   │   │   │   ├── [2.9K]  respuesta-unidad-organizacional.dto.js
│   │   │   │   │   ├── [ 541]  respuesta-unidad-organizacional.dto.js.map
│   │   │   │   │   ├── [ 319]  unidad-organizacional.dto.d.ts
│   │   │   │   │   ├── [3.5K]  unidad-organizacional.dto.js
│   │   │   │   │   └── [ 954]  unidad-organizacional.dto.js.map
│   │   │   │   ├── [4.0K]  entity
│   │   │   │   │   ├── [ 683]  asignacion-puesto.entity.d.ts
│   │   │   │   │   ├── [4.7K]  asignacion-puesto.entity.js
│   │   │   │   │   ├── [1.7K]  asignacion-puesto.entity.js.map
│   │   │   │   │   ├── [ 630]  asignacion-puesto-eventual.entity.d.ts
│   │   │   │   │   ├── [4.2K]  asignacion-puesto-eventual.entity.js
│   │   │   │   │   ├── [1.5K]  asignacion-puesto-eventual.entity.js.map
│   │   │   │   │   ├── [ 635]  entidad.entity.d.ts
│   │   │   │   │   ├── [5.9K]  entidad.entity.js
│   │   │   │   │   ├── [2.3K]  entidad.entity.js.map
│   │   │   │   │   ├── [ 734]  escala-salarial.entity.d.ts
│   │   │   │   │   ├── [5.5K]  escala-salarial.entity.js
│   │   │   │   │   ├── [2.1K]  escala-salarial.entity.js.map
│   │   │   │   │   ├── [ 762]  gestion.entity.d.ts
│   │   │   │   │   ├── [4.8K]  gestion.entity.js
│   │   │   │   │   ├── [1.7K]  gestion.entity.js.map
│   │   │   │   │   ├── [ 365]  index.d.ts
│   │   │   │   │   ├── [1.3K]  index.js
│   │   │   │   │   ├── [ 290]  index.js.map
│   │   │   │   │   ├── [ 586]  nivel.entity.d.ts
│   │   │   │   │   ├── [4.2K]  nivel.entity.js
│   │   │   │   │   ├── [1.5K]  nivel.entity.js.map
│   │   │   │   │   ├── [ 759]  puesto.entity.d.ts
│   │   │   │   │   ├── [4.9K]  puesto.entity.js
│   │   │   │   │   ├── [1.7K]  puesto.entity.js.map
│   │   │   │   │   ├── [ 826]  puesto-eventual.entity.d.ts
│   │   │   │   │   ├── [5.1K]  puesto-eventual.entity.js
│   │   │   │   │   ├── [1.8K]  puesto-eventual.entity.js.map
│   │   │   │   │   ├── [ 614]  regional.entity.d.ts
│   │   │   │   │   ├── [4.5K]  regional.entity.js
│   │   │   │   │   ├── [1.6K]  regional.entity.js.map
│   │   │   │   │   ├── [1017]  unidad-organizacional.entity.d.ts
│   │   │   │   │   ├── [7.7K]  unidad-organizacional.entity.js
│   │   │   │   │   └── [2.8K]  unidad-organizacional.entity.js.map
│   │   │   │   ├── [  56]  estructura-organizacional.module.d.ts
│   │   │   │   ├── [6.2K]  estructura-organizacional.module.js
│   │   │   │   ├── [1.4K]  estructura-organizacional.module.js.map
│   │   │   │   ├── [4.0K]  repository
│   │   │   │   │   ├── [ 889]  asignacion-puesto-eventual.repository.d.ts
│   │   │   │   │   ├── [4.5K]  asignacion-puesto-eventual.repository.js
│   │   │   │   │   ├── [2.3K]  asignacion-puesto-eventual.repository.js.map
│   │   │   │   │   ├── [1.6K]  asignacion-puesto.repository.d.ts
│   │   │   │   │   ├── [ 12K]  asignacion-puesto.repository.js
│   │   │   │   │   ├── [6.5K]  asignacion-puesto.repository.js.map
│   │   │   │   │   ├── [ 725]  entidad.repository.d.ts
│   │   │   │   │   ├── [3.1K]  entidad.repository.js
│   │   │   │   │   ├── [1.8K]  entidad.repository.js.map
│   │   │   │   │   ├── [ 879]  escala-salarial.repository.d.ts
│   │   │   │   │   ├── [4.9K]  escala-salarial.repository.js
│   │   │   │   │   ├── [3.0K]  escala-salarial.repository.js.map
│   │   │   │   │   ├── [1.1K]  gestion.repository.d.ts
│   │   │   │   │   ├── [4.6K]  gestion.repository.js
│   │   │   │   │   ├── [3.2K]  gestion.repository.js.map
│   │   │   │   │   ├── [ 717]  nivel.repository.d.ts
│   │   │   │   │   ├── [4.0K]  nivel.repository.js
│   │   │   │   │   ├── [2.7K]  nivel.repository.js.map
│   │   │   │   │   ├── [ 716]  puesto-eventual.repository.d.ts
│   │   │   │   │   ├── [4.6K]  puesto-eventual.repository.js
│   │   │   │   │   ├── [2.5K]  puesto-eventual.repository.js.map
│   │   │   │   │   ├── [ 598]  puesto.repository.d.ts
│   │   │   │   │   ├── [4.5K]  puesto.repository.js
│   │   │   │   │   ├── [2.3K]  puesto.repository.js.map
│   │   │   │   │   ├── [ 653]  regional.repository.d.ts
│   │   │   │   │   ├── [4.2K]  regional.repository.js
│   │   │   │   │   ├── [2.8K]  regional.repository.js.map
│   │   │   │   │   ├── [2.5K]  unidad-organizacional.repository.d.ts
│   │   │   │   │   ├── [ 22K]  unidad-organizacional.repository.js
│   │   │   │   │   └── [ 12K]  unidad-organizacional.repository.js.map
│   │   │   │   └── [4.0K]  service
│   │   │   │       ├── [1.6K]  asignacion-puesto-eventual.service.d.ts
│   │   │   │       ├── [4.9K]  asignacion-puesto-eventual.service.js
│   │   │   │       ├── [2.4K]  asignacion-puesto-eventual.service.js.map
│   │   │   │       ├── [2.2K]  asignacion-puesto.service.d.ts
│   │   │   │       ├── [ 12K]  asignacion-puesto.service.js
│   │   │   │       ├── [6.9K]  asignacion-puesto.service.js.map
│   │   │   │       ├── [ 958]  entidad.service.d.ts
│   │   │   │       ├── [4.5K]  entidad.service.js
│   │   │   │       ├── [2.2K]  entidad.service.js.map
│   │   │   │       ├── [ 378]  escala-salarial.service.d.ts
│   │   │   │       ├── [1.8K]  escala-salarial.service.js
│   │   │   │       ├── [ 496]  escala-salarial.service.js.map
│   │   │   │       ├── [2.0K]  gestion.service.d.ts
│   │   │   │       ├── [7.5K]  gestion.service.js
│   │   │   │       ├── [4.4K]  gestion.service.js.map
│   │   │   │       ├── [ 456]  niveles.service.d.ts
│   │   │   │       ├── [1.8K]  niveles.service.js
│   │   │   │       ├── [ 630]  niveles.service.js.map
│   │   │   │       ├── [1.4K]  puesto-eventual.service.d.ts
│   │   │   │       ├── [4.3K]  puesto-eventual.service.js
│   │   │   │       ├── [2.1K]  puesto-eventual.service.js.map
│   │   │   │       ├── [1.2K]  puesto.service.d.ts
│   │   │   │       ├── [4.6K]  puesto.service.js
│   │   │   │       ├── [2.3K]  puesto.service.js.map
│   │   │   │       ├── [ 471]  regional.service.d.ts
│   │   │   │       ├── [1.9K]  regional.service.js
│   │   │   │       ├── [ 635]  regional.service.js.map
│   │   │   │       ├── [3.5K]  unidad-organizacional.service.d.ts
│   │   │   │       ├── [ 16K]  unidad-organizacional.service.js
│   │   │   │       └── [9.9K]  unidad-organizacional.service.js.map
│   │   │   ├── [4.0K]  ficha-personal
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [1.2K]  cas.controller.d.ts
│   │   │   │   │   ├── [8.2K]  cas.controller.js
│   │   │   │   │   ├── [4.1K]  cas.controller.js.map
│   │   │   │   │   ├── [ 998]  datos-laborales.controller.d.ts
│   │   │   │   │   ├── [5.5K]  datos-laborales.controller.js
│   │   │   │   │   ├── [2.4K]  datos-laborales.controller.js.map
│   │   │   │   │   ├── [1.4K]  estudios-academicos.controller.d.ts
│   │   │   │   │   ├── [7.4K]  estudios-academicos.controller.js
│   │   │   │   │   ├── [3.0K]  estudios-academicos.controller.js.map
│   │   │   │   │   ├── [1.2K]  experiencia-laboral.controller.d.ts
│   │   │   │   │   ├── [6.4K]  experiencia-laboral.controller.js
│   │   │   │   │   ├── [2.6K]  experiencia-laboral.controller.js.map
│   │   │   │   │   ├── [ 562]  ficha-personal.controller.d.ts
│   │   │   │   │   ├── [3.2K]  ficha-personal.controller.js
│   │   │   │   │   └── [1.1K]  ficha-personal.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 369]  cas.dto.d.ts
│   │   │   │   │   ├── [4.4K]  cas.dto.js
│   │   │   │   │   ├── [1.3K]  cas.dto.js.map
│   │   │   │   │   ├── [ 545]  dato-laboral.dto.d.ts
│   │   │   │   │   ├── [5.0K]  dato-laboral.dto.js
│   │   │   │   │   ├── [1.4K]  dato-laboral.dto.js.map
│   │   │   │   │   ├── [ 345]  estudios-academicos.dto.d.ts
│   │   │   │   │   ├── [4.0K]  estudios-academicos.dto.js
│   │   │   │   │   ├── [1.1K]  estudios-academicos.dto.js.map
│   │   │   │   │   ├── [ 238]  experiencia-laboral.dto.d.ts
│   │   │   │   │   ├── [3.8K]  experiencia-laboral.dto.js
│   │   │   │   │   ├── [1.2K]  experiencia-laboral.dto.js.map
│   │   │   │   │   ├── [ 192]  idiomas.dto.d.ts
│   │   │   │   │   ├── [1.8K]  idiomas.dto.js
│   │   │   │   │   └── [ 430]  idiomas.dto.js.map
│   │   │   │   ├── [4.0K]  entities
│   │   │   │   │   ├── [ 904]  cas.entity.d.ts
│   │   │   │   │   ├── [5.5K]  cas.entity.js
│   │   │   │   │   ├── [2.1K]  cas.entity.js.map
│   │   │   │   │   ├── [ 775]  datosLaborales.entity.d.ts
│   │   │   │   │   ├── [6.0K]  datosLaborales.entity.js
│   │   │   │   │   ├── [2.4K]  datosLaborales.entity.js.map
│   │   │   │   │   ├── [ 767]  estudios-academicos.entity.d.ts
│   │   │   │   │   ├── [6.3K]  estudios-academicos.entity.js
│   │   │   │   │   ├── [2.4K]  estudios-academicos.entity.js.map
│   │   │   │   │   ├── [ 735]  experiencia-laboral.entity.d.ts
│   │   │   │   │   ├── [5.9K]  experiencia-laboral.entity.js
│   │   │   │   │   ├── [2.3K]  experiencia-laboral.entity.js.map
│   │   │   │   │   ├── [ 833]  ficha-personal.entity.d.ts
│   │   │   │   │   ├── [4.7K]  ficha-personal.entity.js
│   │   │   │   │   └── [1.6K]  ficha-personal.entity.js.map
│   │   │   │   ├── [  45]  ficha-personal.module.d.ts
│   │   │   │   ├── [5.9K]  ficha-personal.module.js
│   │   │   │   ├── [1.3K]  ficha-personal.module.js.map
│   │   │   │   ├── [4.0K]  repositories
│   │   │   │   │   ├── [1002]  cas.repository.d.ts
│   │   │   │   │   ├── [5.5K]  cas.repository.js
│   │   │   │   │   ├── [3.3K]  cas.repository.js.map
│   │   │   │   │   ├── [ 981]  datos-laborales.repository.d.ts
│   │   │   │   │   ├── [4.6K]  datos-laborales.repository.js
│   │   │   │   │   ├── [2.4K]  datos-laborales.repository.js.map
│   │   │   │   │   ├── [1.4K]  estudios-academicos.repository.d.ts
│   │   │   │   │   ├── [6.0K]  estudios-academicos.repository.js
│   │   │   │   │   ├── [3.0K]  estudios-academicos.repository.js.map
│   │   │   │   │   ├── [1.3K]  experiencia-laboral.repository.d.ts
│   │   │   │   │   ├── [5.6K]  experiencia-laboral.repository.js
│   │   │   │   │   ├── [2.9K]  experiencia-laboral.repository.js.map
│   │   │   │   │   ├── [ 597]  ficha-personal.repository.d.ts
│   │   │   │   │   ├── [2.6K]  ficha-personal.repository.js
│   │   │   │   │   └── [1.3K]  ficha-personal.repository.js.map
│   │   │   │   └── [4.0K]  services
│   │   │   │       ├── [2.0K]  cas.service.d.ts
│   │   │   │       ├── [ 11K]  cas.service.js
│   │   │   │       ├── [7.3K]  cas.service.js.map
│   │   │   │       ├── [1.4K]  datos-laborales.service.d.ts
│   │   │   │       ├── [7.7K]  datos-laborales.service.js
│   │   │   │       ├── [4.0K]  datos-laborales.service.js.map
│   │   │   │       ├── [1.7K]  estudios-academicos.service.d.ts
│   │   │   │       ├── [7.9K]  estudios-academicos.service.js
│   │   │   │       ├── [4.3K]  estudios-academicos.service.js.map
│   │   │   │       ├── [1.6K]  experiencia-laboral.service.d.ts
│   │   │   │       ├── [8.4K]  experiencia-laboral.service.js
│   │   │   │       ├── [4.5K]  experiencia-laboral.service.js.map
│   │   │   │       ├── [ 748]  ficha-personal.service.d.ts
│   │   │   │       ├── [2.3K]  ficha-personal.service.js
│   │   │   │       └── [ 951]  ficha-personal.service.js.map
│   │   │   ├── [4.0K]  parametro
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 153]  actualizar-parametro.dto.d.ts
│   │   │   │   │   ├── [1.8K]  actualizar-parametro.dto.js
│   │   │   │   │   ├── [ 339]  actualizar-parametro.dto.js.map
│   │   │   │   │   ├── [ 148]  crear-parametro.dto.d.ts
│   │   │   │   │   ├── [2.1K]  crear-parametro.dto.js
│   │   │   │   │   ├── [ 459]  crear-parametro.dto.js.map
│   │   │   │   │   ├── [  58]  grupo.dto.d.ts
│   │   │   │   │   ├── [1.4K]  grupo.dto.js
│   │   │   │   │   ├── [ 303]  grupo.dto.js.map
│   │   │   │   │   ├── [  84]  grupo-estado.dto.d.ts
│   │   │   │   │   ├── [1.7K]  grupo-estado.dto.js
│   │   │   │   │   ├── [ 414]  grupo-estado.dto.js.map
│   │   │   │   │   ├── [  84]  grupo-nombre.dto.d.ts
│   │   │   │   │   ├── [1.6K]  grupo-nombre.dto.js
│   │   │   │   │   └── [ 373]  grupo-nombre.dto.js.map
│   │   │   │   ├── [ 18K]  map.parametro.service.d.ts
│   │   │   │   ├── [ 670]  map.parametro.service.js
│   │   │   │   ├── [ 618]  map.parametro.service.js.map
│   │   │   │   ├── [2.0K]  parametro.controller.d.ts
│   │   │   │   ├── [9.1K]  parametro.controller.js
│   │   │   │   ├── [3.9K]  parametro.controller.js.map
│   │   │   │   ├── [1.1K]  parametro.entity.d.ts
│   │   │   │   ├── [6.4K]  parametro.entity.js
│   │   │   │   ├── [2.0K]  parametro.entity.js.map
│   │   │   │   ├── [  41]  parametro.module.d.ts
│   │   │   │   ├── [1.7K]  parametro.module.js
│   │   │   │   ├── [ 547]  parametro.module.js.map
│   │   │   │   ├── [1.0K]  parametro.repository.d.ts
│   │   │   │   ├── [5.0K]  parametro.repository.js
│   │   │   │   ├── [2.9K]  parametro.repository.js.map
│   │   │   │   ├── [1.7K]  parametro.service.d.ts
│   │   │   │   ├── [5.8K]  parametro.service.js
│   │   │   │   └── [3.6K]  parametro.service.js.map
│   │   │   ├── [4.0K]  reportes
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [2.7K]  reporte.controller.d.ts
│   │   │   │   │   ├── [ 14K]  reporte.controller.js
│   │   │   │   │   └── [6.3K]  reporte.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [5.7K]  asistencias-reportes.dto.d.ts
│   │   │   │   │   ├── [ 48K]  asistencias-reportes.dto.js
│   │   │   │   │   ├── [ 13K]  asistencias-reportes.dto.js.map
│   │   │   │   │   ├── [1.7K]  fichaPesonal-reportes.dto.d.ts
│   │   │   │   │   ├── [1.9K]  fichaPesonal-reportes.dto.js
│   │   │   │   │   ├── [ 398]  fichaPesonal-reportes.dto.js.map
│   │   │   │   │   ├── [1.0K]  refrigerios-reportes.dto.d.ts
│   │   │   │   │   ├── [ 11K]  refrigerios-reportes.dto.js
│   │   │   │   │   └── [3.4K]  refrigerios-reportes.dto.js.map
│   │   │   │   ├── [4.0K]  lib
│   │   │   │   │   ├── [ 941]  asistencia-reportes.d.ts
│   │   │   │   │   ├── [ 11K]  asistencia-reportes.js
│   │   │   │   │   └── [6.0K]  asistencia-reportes.js.map
│   │   │   │   ├── [  39]  reportes.module.d.ts
│   │   │   │   ├── [5.2K]  reportes.module.js
│   │   │   │   ├── [1.0K]  reportes.module.js.map
│   │   │   │   └── [4.0K]  services
│   │   │   │       ├── [2.2K]  reporte-ficha-personal.service.d.ts
│   │   │   │       ├── [10.0K]  reporte-ficha-personal.service.js
│   │   │   │       ├── [5.7K]  reporte-ficha-personal.service.js.map
│   │   │   │       ├── [3.1K]  reporte-refrigerio.service.d.ts
│   │   │   │       ├── [ 22K]  reporte-refrigerio.service.js
│   │   │   │       ├── [ 14K]  reporte-refrigerio.service.js.map
│   │   │   │       ├── [4.5K]  reporte.service.d.ts
│   │   │   │       ├── [ 37K]  reporte.service.js
│   │   │   │       └── [ 23K]  reporte.service.js.map

│   │   │   ├── [4.0K]  sancion
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [1.5K]  falta-sancion.controller.d.ts
│   │   │   │   │   ├── [7.6K]  falta-sancion.controller.js
│   │   │   │   │   ├── [3.3K]  falta-sancion.controller.js.map
│   │   │   │   │   ├── [ 557]  falta-sancion-tipo-funcionario.controller.d.ts
│   │   │   │   │   ├── [3.0K]  falta-sancion-tipo-funcionario.controller.js
│   │   │   │   │   ├── [ 955]  falta-sancion-tipo-funcionario.controller.js.map
│   │   │   │   │   ├── [ 557]  sancion-asistencia.controller.d.ts
│   │   │   │   │   ├── [3.0K]  sancion-asistencia.controller.js
│   │   │   │   │   ├── [ 987]  sancion-asistencia.controller.js.map
│   │   │   │   │   ├── [1.4K]  sancion.controller.d.ts
│   │   │   │   │   ├── [6.4K]  sancion.controller.js
│   │   │   │   │   └── [2.5K]  sancion.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 740]  actualizar-falta-sancion.dto.d.ts
│   │   │   │   │   ├── [6.2K]  actualizar-falta-sancion.dto.js
│   │   │   │   │   ├── [1.2K]  actualizar-falta-sancion.dto.js.map
│   │   │   │   │   ├── [ 138]  actualizar-sanciones.dto.d.ts
│   │   │   │   │   ├── [2.4K]  actualizar-sanciones.dto.js
│   │   │   │   │   ├── [ 683]  actualizar-sanciones.dto.js.map
│   │   │   │   │   ├── [ 399]  contravenciones.dto.d.ts
│   │   │   │   │   ├── [1.4K]  contravenciones.dto.js
│   │   │   │   │   ├── [ 413]  contravenciones.dto.js.map
│   │   │   │   │   ├── [ 729]  crear-fatla-sancion.dto.d.ts
│   │   │   │   │   ├── [5.8K]  crear-fatla-sancion.dto.js
│   │   │   │   │   ├── [1.1K]  crear-fatla-sancion.dto.js.map
│   │   │   │   │   ├── [ 100]  crear-sanciones-asistencias.dto.d.ts
│   │   │   │   │   ├── [1.7K]  crear-sanciones-asistencias.dto.js
│   │   │   │   │   ├── [ 374]  crear-sanciones-asistencias.dto.js.map
│   │   │   │   │   ├── [ 104]  crear-sanciones-compensaciones.dto.d.ts
│   │   │   │   │   ├── [1.9K]  crear-sanciones-compensaciones.dto.js
│   │   │   │   │   ├── [ 497]  crear-sanciones-compensaciones.dto.js.map
│   │   │   │   │   ├── [ 460]  crear-sanciones.dto.d.ts
│   │   │   │   │   ├── [4.5K]  crear-sanciones.dto.js
│   │   │   │   │   ├── [1011]  crear-sanciones.dto.js.map
│   │   │   │   │   ├── [  94]  crear-sanciones-permisos.dto.d.ts
│   │   │   │   │   ├── [1.7K]  crear-sanciones-permisos.dto.js
│   │   │   │   │   ├── [ 368]  crear-sanciones-permisos.dto.js.map
│   │   │   │   │   ├── [ 100]  crear-sanciones-sanciones.dto.d.ts
│   │   │   │   │   ├── [1.8K]  crear-sanciones-sanciones.dto.js
│   │   │   │   │   ├── [ 487]  crear-sanciones-sanciones.dto.js.map
│   │   │   │   │   ├── [  97]  crear-tipo-empleado.dto.d.ts
│   │   │   │   │   ├── [ 477]  crear-tipo-empleado.dto.js
│   │   │   │   │   ├── [ 214]  crear-tipo-empleado.dto.js.map
│   │   │   │   │   ├── [ 584]  detalle-asistencia.dto.d.ts
│   │   │   │   │   ├── [4.5K]  detalle-asistencia.dto.js
│   │   │   │   │   ├── [1.1K]  detalle-asistencia.dto.js.map
│   │   │   │   │   ├── [ 313]  detalle-compensacion.dto.d.ts
│   │   │   │   │   ├── [3.3K]  detalle-compensacion.dto.js
│   │   │   │   │   ├── [ 893]  detalle-compensacion.dto.js.map
│   │   │   │   │   ├── [ 243]  detalle-permiso.dto.d.ts
│   │   │   │   │   ├── [2.8K]  detalle-permiso.dto.js
│   │   │   │   │   ├── [ 756]  detalle-permiso.dto.js.map
│   │   │   │   │   ├── [1009]  detalle-sancion-asistencia.dto.d.ts
│   │   │   │   │   ├── [7.1K]  detalle-sancion-asistencia.dto.js
│   │   │   │   │   ├── [1.8K]  detalle-sancion-asistencia.dto.js.map
│   │   │   │   │   ├── [  89]  fecha-corte.dto.d.ts
│   │   │   │   │   ├── [1.5K]  fecha-corte.dto.js
│   │   │   │   │   ├── [ 327]  fecha-corte.dto.js.map
│   │   │   │   │   ├── [ 415]  filtro-falta-sancion.dto.d.ts
│   │   │   │   │   ├── [ 891]  filtro-falta-sancion.dto.js
│   │   │   │   │   ├── [ 241]  filtro-falta-sancion.dto.js.map
│   │   │   │   │   ├── [ 248]  filtros-sancion.dto.d.ts
│   │   │   │   │   ├── [ 690]  filtros-sancion.dto.js
│   │   │   │   │   ├── [ 231]  filtros-sancion.dto.js.map
│   │   │   │   │   ├── [ 761]  mostrar-faltas-sanciones.dto.d.ts
│   │   │   │   │   ├── [1.7K]  mostrar-faltas-sanciones.dto.js
│   │   │   │   │   ├── [ 227]  mostrar-faltas-sanciones.dto.js.map
│   │   │   │   │   ├── [ 591]  mostrar-sanciones.dto.d.ts
│   │   │   │   │   ├── [1.4K]  mostrar-sanciones.dto.js
│   │   │   │   │   └── [ 213]  mostrar-sanciones.dto.js.map
│   │   │   │   ├── [4.0K]  entity
│   │   │   │   │   ├── [1.3K]  falta-sancion.entity.d.ts
│   │   │   │   │   ├── [9.8K]  falta-sancion.entity.js
│   │   │   │   │   ├── [3.7K]  falta-sancion.entity.js.map
│   │   │   │   │   ├── [ 641]  falta-sancion-funcionario.entity.d.ts
│   │   │   │   │   ├── [4.1K]  falta-sancion-funcionario.entity.js
│   │   │   │   │   ├── [1.5K]  falta-sancion-funcionario.entity.js.map
│   │   │   │   │   ├── [ 611]  sancion-asistencia.entity.d.ts
│   │   │   │   │   ├── [3.9K]  sancion-asistencia.entity.js
│   │   │   │   │   ├── [1.4K]  sancion-asistencia.entity.js.map
│   │   │   │   │   ├── [ 622]  sancion-compensacion.entity.d.ts
│   │   │   │   │   ├── [4.0K]  sancion-compensacion.entity.js
│   │   │   │   │   ├── [1.5K]  sancion-compensacion.entity.js.map
│   │   │   │   │   ├── [1.4K]  sancion.entity.d.ts
│   │   │   │   │   ├── [8.6K]  sancion.entity.js
│   │   │   │   │   ├── [3.2K]  sancion.entity.js.map
│   │   │   │   │   ├── [ 605]  sanciones-sanciones.entity.d.ts
│   │   │   │   │   ├── [3.9K]  sanciones-sanciones.entity.js
│   │   │   │   │   ├── [1.4K]  sanciones-sanciones.entity.js.map
│   │   │   │   │   ├── [ 619]  sancion-permiso.entity.d.ts
│   │   │   │   │   ├── [3.9K]  sancion-permiso.entity.js
│   │   │   │   │   └── [1.4K]  sancion-permiso.entity.js.map
│   │   │   │   ├── [4.0K]  lib
│   │   │   │   │   ├── [1.0K]  libreria-falta-sancion.service.d.ts
│   │   │   │   │   ├── [8.0K]  libreria-falta-sancion.service.js
│   │   │   │   │   └── [4.6K]  libreria-falta-sancion.service.js.map
│   │   │   │   ├── [4.0K]  repository
│   │   │   │   │   ├── [4.9K]  falta-sancion.repository.d.ts
│   │   │   │   │   ├── [ 49K]  falta-sancion.repository.js
│   │   │   │   │   ├── [ 22K]  falta-sancion.repository.js.map
│   │   │   │   │   ├── [ 793]  faltas-sanciones-tipo-funcionario.repository.d.ts
│   │   │   │   │   ├── [3.7K]  faltas-sanciones-tipo-funcionario.repository.js
│   │   │   │   │   ├── [1.6K]  faltas-sanciones-tipo-funcionario.repository.js.map
│   │   │   │   │   ├── [1.1K]  sancion-asistencia.repository.d.ts
│   │   │   │   │   ├── [6.1K]  sancion-asistencia.repository.js
│   │   │   │   │   ├── [2.9K]  sancion-asistencia.repository.js.map
│   │   │   │   │   ├── [ 783]  sanciones-compensaciones.repository.d.ts
│   │   │   │   │   ├── [4.0K]  sanciones-compensaciones.repository.js
│   │   │   │   │   ├── [1.8K]  sanciones-compensaciones.repository.js.map
│   │   │   │   │   ├── [ 720]  sanciones-permisos.repository.d.ts
│   │   │   │   │   ├── [3.7K]  sanciones-permisos.repository.js
│   │   │   │   │   ├── [1.7K]  sanciones-permisos.repository.js.map
│   │   │   │   │   ├── [ 588]  sanciones-sanciones.repository.d.ts
│   │   │   │   │   ├── [2.6K]  sanciones-sanciones.repository.js
│   │   │   │   │   ├── [1.1K]  sanciones-sanciones.repository.js.map
│   │   │   │   │   ├── [1.4K]  sancion.repository.d.ts
│   │   │   │   │   ├── [ 12K]  sancion.repository.js
│   │   │   │   │   └── [6.9K]  sancion.repository.js.map
│   │   │   │   ├── [  39]  sancion.module.d.ts
│   │   │   │   ├── [5.3K]  sancion.module.js
│   │   │   │   ├── [1.1K]  sancion.module.js.map
│   │   │   │   └── [4.0K]  service
│   │   │   │       ├── [2.4K]  falta-sancion-por-atrasos.service.d.ts
│   │   │   │       ├── [ 16K]  falta-sancion-por-atrasos.service.js
│   │   │   │       ├── [8.6K]  falta-sancion-por-atrasos.service.js.map
│   │   │   │       ├── [2.9K]  falta-sancion-por-ausencias.service.d.ts
│   │   │   │       ├── [ 23K]  falta-sancion-por-ausencias.service.js
│   │   │   │       ├── [ 13K]  falta-sancion-por-ausencias.service.js.map
│   │   │   │       ├── [2.2K]  falta-sancion-por-omisiones.service.d.ts
│   │   │   │       ├── [ 16K]  falta-sancion-por-omisiones.service.js
│   │   │   │       ├── [8.8K]  falta-sancion-por-omisiones.service.js.map
│   │   │   │       ├── [1.8K]  falta-sancion-por-reincidencia.service.d.ts
│   │   │   │       ├── [9.7K]  falta-sancion-por-reincidencia.service.js
│   │   │   │       ├── [5.1K]  falta-sancion-por-reincidencia.service.js.map
│   │   │   │       ├── [2.6K]  falta-sancion.service.d.ts
│   │   │   │       ├── [6.6K]  falta-sancion.service.js
│   │   │   │       ├── [3.4K]  falta-sancion.service.js.map
│   │   │   │       ├── [ 815]  faltas-sanciones-tipo-funcionario.service.d.ts
│   │   │   │       ├── [2.4K]  faltas-sanciones-tipo-funcionario.service.js
│   │   │   │       ├── [ 874]  faltas-sanciones-tipo-funcionario.service.js.map
│   │   │   │       ├── [ 442]  sancion-asistencia.service.d.ts
│   │   │   │       ├── [9.2K]  sancion-asistencia.service.js
│   │   │   │       ├── [4.6K]  sancion-asistencia.service.js.map
│   │   │   │       ├── [4.6K]  sancion.service.d.ts
│   │   │   │       ├── [ 15K]  sancion.service.js
│   │   │   │       ├── [ 10K]  sancion.service.js.map
│   │   │   │       ├── [1.0K]  validaciones-sanciones.service.d.ts
│   │   │   │       ├── [3.7K]  validaciones-sanciones.service.js
│   │   │   │       └── [1.9K]  validaciones-sanciones.service.js.map
│   │   │   ├── [4.0K]  sincronizacion
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [ 716]  sincronizacion.controller.d.ts
│   │   │   │   │   ├── [4.0K]  sincronizacion.controller.js
│   │   │   │   │   └── [1.2K]  sincronizacion.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 573]  unidad-organizacional-externo.dto.d.ts
│   │   │   │   │   ├── [ 182]  unidad-organizacional-externo.dto.js
│   │   │   │   │   ├── [ 201]  unidad-organizacional-externo.dto.js.map
│   │   │   │   │   ├── [1.2K]  usuario-externo.dto.d.ts
│   │   │   │   │   ├── [2.7K]  usuario-externo.dto.js
│   │   │   │   │   └── [ 293]  usuario-externo.dto.js.map
│   │   │   │   ├── [4.0K]  service
│   │   │   │   │   ├── [1.3K]  sincronizacion.service.d.ts
│   │   │   │   │   ├── [2.8K]  sincronizacion.service.js
│   │   │   │   │   └── [1.0K]  sincronizacion.service.js.map
│   │   │   │   ├── [  46]  sincronizacion.module.d.ts
│   │   │   │   ├── [2.0K]  sincronizacion.module.js
│   │   │   │   └── [ 546]  sincronizacion.module.js.map
│   │   │   ├── [4.0K]  solicitud-salida
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [1.0K]  documento.controller.d.ts
│   │   │   │   │   ├── [6.8K]  documento.controller.js
│   │   │   │   │   ├── [2.9K]  documento.controller.js.map
│   │   │   │   │   ├── [1.2K]  justificacion.controller.d.ts
│   │   │   │   │   ├── [6.3K]  justificacion.controller.js
│   │   │   │   │   ├── [2.7K]  justificacion.controller.js.map
│   │   │   │   │   ├── [1.4K]  permiso.controller.d.ts
│   │   │   │   │   ├── [7.7K]  permiso.controller.js
│   │   │   │   │   ├── [3.5K]  permiso.controller.js.map
│   │   │   │   │   ├── [5.4K]  solicitud-salida.controller.d.ts
│   │   │   │   │   ├── [ 28K]  solicitud-salida.controller.js
│   │   │   │   │   └── [ 14K]  solicitud-salida.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [1.2K]  actualizar-solictud-salida.dto.d.ts
│   │   │   │   │   ├── [ 10K]  actualizar-solictud-salida.dto.js
│   │   │   │   │   ├── [3.0K]  actualizar-solictud-salida.dto.js.map
│   │   │   │   │   ├── [ 463]  actualizar-tipo-permiso.dto.d.ts
│   │   │   │   │   ├── [5.5K]  actualizar-tipo-permiso.dto.js
│   │   │   │   │   ├── [1.6K]  actualizar-tipo-permiso.dto.js.map
│   │   │   │   │   ├── [ 519]  compensacion.dto.d.ts
│   │   │   │   │   ├── [1.4K]  compensacion.dto.js
│   │   │   │   │   ├── [ 244]  compensacion.dto.js.map
│   │   │   │   │   ├── [ 136]  crear-justificacion.dto.d.ts
│   │   │   │   │   ├── [2.2K]  crear-justificacion.dto.js
│   │   │   │   │   ├── [ 552]  crear-justificacion.dto.js.map
│   │   │   │   │   ├── [ 356]  crear-respaldo-salida.dto.d.ts
│   │   │   │   │   ├── [4.6K]  crear-respaldo-salida.dto.js
│   │   │   │   │   ├── [1.5K]  crear-respaldo-salida.dto.js.map
│   │   │   │   │   ├── [ 692]  crear-solicitud-salida.dto.d.ts
│   │   │   │   │   ├── [6.3K]  crear-solicitud-salida.dto.js
│   │   │   │   │   ├── [1.8K]  crear-solicitud-salida.dto.js.map
│   │   │   │   │   ├── [ 366]  crear-tipo-justificacion.dto.d.ts
│   │   │   │   │   ├── [4.2K]  crear-tipo-justificacion.dto.js
│   │   │   │   │   ├── [1.1K]  crear-tipo-justificacion.dto.js.map
│   │   │   │   │   ├── [ 537]  crear-tipo-permiso.dto.d.ts
│   │   │   │   │   ├── [4.5K]  crear-tipo-permiso.dto.js
│   │   │   │   │   ├── [1.1K]  crear-tipo-permiso.dto.js.map
│   │   │   │   │   ├── [ 534]  detalle-permiso.dto.d.ts
│   │   │   │   │   ├── [1.4K]  detalle-permiso.dto.js
│   │   │   │   │   ├── [ 252]  detalle-permiso.dto.js.map
│   │   │   │   │   ├── [1.0K]  documento.dto.d.ts
│   │   │   │   │   ├── [5.0K]  documento.dto.js
│   │   │   │   │   ├── [ 879]  documento.dto.js.map
│   │   │   │   │   ├── [ 464]  filtro-permisos.dto.d.ts
│   │   │   │   │   ├── [2.1K]  filtro-permisos.dto.js
│   │   │   │   │   ├── [ 585]  filtro-permisos.dto.js.map
│   │   │   │   │   ├── [ 100]  horasDinamicas.dto.d.ts
│   │   │   │   │   ├── [ 167]  horasDinamicas.dto.js
│   │   │   │   │   ├── [ 173]  horasDinamicas.dto.js.map
│   │   │   │   │   ├── [  77]  observar-solicitud-salida.dto.d.ts
│   │   │   │   │   ├── [1.4K]  observar-solicitud-salida.dto.js
│   │   │   │   │   ├── [ 311]  observar-solicitud-salida.dto.js.map
│   │   │   │   │   ├── [ 441]  permisos-horas.dto.d.ts
│   │   │   │   │   ├── [4.1K]  permisos-horas.dto.js
│   │   │   │   │   ├── [ 927]  permisos-horas.dto.js.map
│   │   │   │   │   ├── [ 634]  respaldo-salida.dto.d.ts
│   │   │   │   │   ├── [6.4K]  respaldo-salida.dto.js
│   │   │   │   │   ├── [1.8K]  respaldo-salida.dto.js.map
│   │   │   │   │   ├── [ 708]  solicitud-omision.dto..d.ts
│   │   │   │   │   ├── [5.8K]  solicitud-omision.dto..js
│   │   │   │   │   └── [2.0K]  solicitud-omision.dto..js.map
│   │   │   │   ├── [4.0K]  entities
│   │   │   │   │   ├── [ 830]  compensacion.entity.d.ts
│   │   │   │   │   ├── [5.5K]  compensacion.entity.js
│   │   │   │   │   ├── [2.0K]  compensacion.entity.js.map
│   │   │   │   │   ├── [ 891]  detalle-compensacion.entity.d.ts
│   │   │   │   │   ├── [8.0K]  detalle-compensacion.entity.js
│   │   │   │   │   ├── [3.2K]  detalle-compensacion.entity.js.map
│   │   │   │   │   ├── [ 970]  detalle-solicitud-salida.entity.d.ts
│   │   │   │   │   ├── [8.4K]  detalle-solicitud-salida.entity.js
│   │   │   │   │   ├── [3.3K]  detalle-solicitud-salida.entity.js.map
│   │   │   │   │   ├── [2.0K]  documento.entity.d.ts
│   │   │   │   │   ├── [ 13K]  documento.entity.js
│   │   │   │   │   ├── [4.4K]  documento.entity.js.map
│   │   │   │   │   ├── [ 699]  justificacion.entity.d.ts
│   │   │   │   │   ├── [5.0K]  justificacion.entity.js
│   │   │   │   │   ├── [1.8K]  justificacion.entity.js.map
│   │   │   │   │   ├── [1.3K]  permiso.entity.d.ts
│   │   │   │   │   ├── [ 13K]  permiso.entity.js
│   │   │   │   │   ├── [5.1K]  permiso.entity.js.map
│   │   │   │   │   ├── [ 591]  permiso-justificacion.entity.d.ts
│   │   │   │   │   ├── [4.4K]  permiso-justificacion.entity.js
│   │   │   │   │   ├── [1.6K]  permiso-justificacion.entity.js.map
│   │   │   │   │   ├── [2.0K]  solicitud-salida.entity.d.ts
│   │   │   │   │   ├── [ 12K]  solicitud-salida.entity.js
│   │   │   │   │   ├── [4.7K]  solicitud-salida.entity.js.map
│   │   │   │   │   ├── [ 646]  usuario-solicitud-salida.entity.d.ts
│   │   │   │   │   ├── [4.1K]  usuario-solicitud-salida.entity.js
│   │   │   │   │   └── [1.5K]  usuario-solicitud-salida.entity.js.map
│   │   │   │   ├── [4.0K]  lib
│   │   │   │   │   ├── [1.3K]  analisis-permisos.d.ts
│   │   │   │   │   ├── [ 14K]  analisis-permisos.js
│   │   │   │   │   └── [7.6K]  analisis-permisos.js.map
│   │   │   │   ├── [4.0K]  repository
│   │   │   │   │   ├── [ 567]  compensacion.repository.d.ts
│   │   │   │   │   ├── [2.8K]  compensacion.repository.js
│   │   │   │   │   ├── [1.3K]  compensacion.repository.js.map
│   │   │   │   │   ├── [1.0K]  detalle-compensacion.repository.d.ts
│   │   │   │   │   ├── [5.2K]  detalle-compensacion.repository.js
│   │   │   │   │   ├── [2.5K]  detalle-compensacion.repository.js.map
│   │   │   │   │   ├── [ 849]  detalle-solicitud-salida.repository.d.ts
│   │   │   │   │   ├── [4.2K]  detalle-solicitud-salida.repository.js
│   │   │   │   │   ├── [1.9K]  detalle-solicitud-salida.repository.js.map
│   │   │   │   │   ├── [1.6K]  documento.repository.d.ts
│   │   │   │   │   ├── [6.8K]  documento.repository.js
│   │   │   │   │   ├── [4.2K]  documento.repository.js.map
│   │   │   │   │   ├── [ 886]  justificacion.repository.d.ts
│   │   │   │   │   ├── [4.0K]  justificacion.repository.js
│   │   │   │   │   ├── [2.0K]  justificacion.repository.js.map
│   │   │   │   │   ├── [1.6K]  permiso.repository.d.ts
│   │   │   │   │   ├── [8.4K]  permiso.repository.js
│   │   │   │   │   ├── [4.6K]  permiso.repository.js.map
│   │   │   │   │   ├── [4.5K]  solicitud-salida.repository.d.ts
│   │   │   │   │   ├── [ 38K]  solicitud-salida.repository.js
│   │   │   │   │   ├── [ 22K]  solicitud-salida.repository.js.map
│   │   │   │   │   ├── [ 964]  usuario-solicitud-salida.repository.d.ts
│   │   │   │   │   ├── [7.5K]  usuario-solicitud-salida.repository.js
│   │   │   │   │   └── [3.6K]  usuario-solicitud-salida.repository.js.map
│   │   │   │   ├── [4.0K]  service
│   │   │   │   │   ├── [ 763]  compensacion.service.d.ts
│   │   │   │   │   ├── [3.6K]  compensacion.service.js
│   │   │   │   │   ├── [1.8K]  compensacion.service.js.map
│   │   │   │   │   ├── [1.2K]  detalle-compensacion.service.d.ts
│   │   │   │   │   ├── [2.8K]  detalle-compensacion.service.js
│   │   │   │   │   ├── [1.2K]  detalle-compensacion.service.js.map
│   │   │   │   │   ├── [1.3K]  detalle-solicitud-salida.service.d.ts
│   │   │   │   │   ├── [5.0K]  detalle-solicitud-salida.service.js
│   │   │   │   │   ├── [2.5K]  detalle-solicitud-salida.service.js.map
│   │   │   │   │   ├── [3.1K]  documento.service.d.ts
│   │   │   │   │   ├── [ 14K]  documento.service.js
│   │   │   │   │   ├── [8.1K]  documento.service.js.map
│   │   │   │   │   ├── [1.3K]  justificacion.service.d.ts
│   │   │   │   │   ├── [4.7K]  justificacion.service.js
│   │   │   │   │   ├── [2.6K]  justificacion.service.js.map
│   │   │   │   │   ├── [4.3K]  permiso.service.d.ts
│   │   │   │   │   ├── [9.1K]  permiso.service.js
│   │   │   │   │   ├── [5.8K]  permiso.service.js.map
│   │   │   │   │   ├── [ 12K]  solicitud-salida.service.d.ts
│   │   │   │   │   ├── [ 82K]  solicitud-salida.service.js
│   │   │   │   │   ├── [ 54K]  solicitud-salida.service.js.map
│   │   │   │   │   ├── [1.5K]  usuario-solicitud-salida.service.d.ts
│   │   │   │   │   ├── [3.7K]  usuario-solicitud-salida.service.js
│   │   │   │   │   └── [1.7K]  usuario-solicitud-salida.service.js.map
│   │   │   │   ├── [  47]  solicitud-salida.module.d.ts
│   │   │   │   ├── [8.1K]  solicitud-salida.module.js
│   │   │   │   └── [1.7K]  solicitud-salida.module.js.map
│   │   │   └── [4.0K]  ubicaciones
│   │   │       ├── [4.0K]  controller
│   │   │       │   ├── [ 527]  departamento.controller.d.ts
│   │   │       │   ├── [2.8K]  departamento.controller.js
│   │   │       │   └── [ 835]  departamento.controller.js.map
│   │   │       ├── [4.0K]  entity
│   │   │       │   ├── [ 639]  departamento.entity.d.ts
│   │   │       │   ├── [3.6K]  departamento.entity.js
│   │   │       │   ├── [1.2K]  departamento.entity.js.map
│   │   │       │   ├── [ 507]  municipio.entity.d.ts
│   │   │       │   ├── [3.6K]  municipio.entity.js
│   │   │       │   ├── [1.4K]  municipio.entity.js.map
│   │   │       │   ├── [ 542]  provincia.entity.d.ts
│   │   │       │   ├── [3.6K]  provincia.entity.js
│   │   │       │   └── [1.3K]  provincia.entity.js.map
│   │   │       ├── [4.0K]  repository
│   │   │       │   ├── [ 428]  departamento.repository.d.ts
│   │   │       │   ├── [2.3K]  departamento.repository.js
│   │   │       │   └── [1.0K]  departamento.repository.js.map
│   │   │       ├── [4.0K]  service
│   │   │       │   ├── [ 521]  departamento.service.d.ts
│   │   │       │   ├── [1.8K]  departamento.service.js
│   │   │       │   └── [ 744]  departamento.service.js.map
│   │   │       ├── [  43]  ubicaciones.module.d.ts
│   │   │       ├── [1.4K]  ubicaciones.module.js
│   │   │       └── [ 407]  ubicaciones.module.js.map
│   │   ├── [  35]  app.module.d.ts
│   │   ├── [1.9K]  app.module.js
│   │   ├── [ 584]  app.module.js.map
│   │   ├── [4.0K]  common
│   │   │   ├── [4.0K]  base
│   │   │   │   ├── [ 258]  base-controller.d.ts
│   │   │   │   ├── [ 530]  base-controller.js
│   │   │   │   ├── [ 302]  base-controller.js.map
│   │   │   │   ├── [ 317]  base-exception-filter.d.ts
│   │   │   │   ├── [ 536]  base-exception-filter.js
│   │   │   │   ├── [ 377]  base-exception-filter.js.map
│   │   │   │   ├── [ 660]  base-external-service.d.ts
│   │   │   │   ├── [3.7K]  base-external-service.js
│   │   │   │   ├── [2.7K]  base-external-service.js.map
│   │   │   │   ├── [1.3K]  base-repository.d.ts
│   │   │   │   ├── [1.8K]  base-repository.js
│   │   │   │   ├── [1.7K]  base-repository.js.map
│   │   │   │   ├── [ 159]  base-service.d.ts
│   │   │   │   ├── [ 368]  base-service.js
│   │   │   │   └── [ 251]  base-service.js.map
│   │   │   ├── [4.0K]  constants
│   │   │   │   ├── [ 309]  escalas.salariales.messages.d.ts
│   │   │   │   ├── [ 697]  escalas.salariales.messages.js
│   │   │   │   ├── [ 304]  escalas.salariales.messages.js.map
│   │   │   │   ├── [  97]  generacion.token.rol.d.ts
│   │   │   │   ├── [ 406]  generacion.token.rol.js
│   │   │   │   ├── [ 284]  generacion.token.rol.js.map
│   │   │   │   ├── [8.7K]  index.d.ts
│   │   │   │   ├── [ 20K]  index.js
│   │   │   │   ├── [8.4K]  index.js.map
│   │   │   │   ├── [ 912]  permisos.messages.d.ts
│   │   │   │   ├── [1.3K]  permisos.messages.js
│   │   │   │   ├── [ 410]  permisos.messages.js.map
│   │   │   │   ├── [4.0K]  postgres-error-codes
│   │   │   │   │   ├── [  52]  index.d.ts
│   │   │   │   │   ├── [ 187]  index.js
│   │   │   │   │   └── [ 186]  index.js.map
│   │   │   │   ├── [5.2K]  response-messages.d.ts
│   │   │   │   ├── [6.2K]  response-messages.js
│   │   │   │   ├── [1.4K]  response-messages.js.map
│   │   │   │   ├── [2.3K]  unidad.organizacional.messages.d.ts
│   │   │   │   ├── [3.4K]  unidad.organizacional.messages.js
│   │   │   │   ├── [ 728]  unidad.organizacional.messages.js.map
│   │   │   │   ├── [ 697]  unique.messages.d.ts
│   │   │   │   ├── [1.4K]  unique.messages.js
│   │   │   │   └── [ 646]  unique.messages.js.map
│   │   │   ├── [4.0K]  decorators
│   │   │   │   ├── [ 189]  tyeorm-repository.decorator.d.ts
│   │   │   │   ├── [ 476]  tyeorm-repository.decorator.js
│   │   │   │   └── [ 327]  tyeorm-repository.decorator.js.map
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [ 808]  abstract-controller.dto.d.ts
│   │   │   │   ├── [2.0K]  abstract-controller.dto.js
│   │   │   │   ├── [1.5K]  abstract-controller.dto.js.map
│   │   │   │   ├── [ 215]  paginacion-query.dto.d.ts
│   │   │   │   ├── [3.4K]  paginacion-query.dto.js
│   │   │   │   ├── [1.4K]  paginacion-query.dto.js.map
│   │   │   │   ├── [ 108]  params-id.dto.d.ts
│   │   │   │   ├── [1.6K]  params-id.dto.js
│   │   │   │   ├── [ 299]  params-id.dto.js.map
│   │   │   │   ├── [  54]  params-uuid.dto.d.ts
│   │   │   │   ├── [1.3K]  params-uuid.dto.js
│   │   │   │   ├── [ 235]  params-uuid.dto.js.map
│   │   │   │   ├── [ 106]  success-response.dto.d.ts
│   │   │   │   ├── [1.7K]  success-response.dto.js
│   │   │   │   ├── [ 314]  success-response.dto.js.map
│   │   │   │   ├── [  83]  total-rows-response.dto.d.ts
│   │   │   │   ├── [ 457]  total-rows-response.dto.js
│   │   │   │   └── [ 198]  total-rows-response.dto.js.map
│   │   │   ├── [4.0K]  entity
│   │   │   │   ├── [ 412]  auditoria.entity.d.ts
│   │   │   │   ├── [3.7K]  auditoria.entity.js
│   │   │   │   └── [1.3K]  auditoria.entity.js.map
│   │   │   ├── [4.0K]  exceptions
│   │   │   │   ├── [ 216]  entity-forbidden.exception.d.ts
│   │   │   │   ├── [ 555]  entity-forbidden.exception.js
│   │   │   │   ├── [ 345]  entity-forbidden.exception.js.map
│   │   │   │   ├── [ 215]  entity-not-found.exception.d.ts
│   │   │   │   ├── [ 551]  entity-not-found.exception.js
│   │   │   │   ├── [ 345]  entity-not-found.exception.js.map
│   │   │   │   ├── [ 219]  entity-unauthorized.exception.d.ts
│   │   │   │   ├── [ 576]  entity-unauthorized.exception.js
│   │   │   │   ├── [ 351]  entity-unauthorized.exception.js.map
│   │   │   │   ├── [ 224]  external-service.exception.d.ts
│   │   │   │   ├── [ 770]  external-service.exception.js
│   │   │   │   └── [ 784]  external-service.exception.js.map
│   │   │   ├── [4.0K]  filters
│   │   │   │   ├── [ 455]  exception.error.d.ts
│   │   │   │   ├── [4.7K]  exception.error.js
│   │   │   │   ├── [3.4K]  exception.error.js.map
│   │   │   │   ├── [ 289]  http-exception.filter.d.ts
│   │   │   │   ├── [4.2K]  http-exception.filter.js
│   │   │   │   └── [2.9K]  http-exception.filter.js.map
│   │   │   ├── [4.0K]  interceptors
│   │   │   │   ├── [ 372]  query.errors.interceptor.d.ts
│   │   │   │   ├── [2.7K]  query.errors.interceptor.js
│   │   │   │   └── [1.3K]  query.errors.interceptor.js.map
│   │   │   ├── [4.0K]  interfaces
│   │   │   │   ├── [  81]  frontend.config.d.ts
│   │   │   │   ├── [ 120]  frontend.config.js
│   │   │   │   └── [ 149]  frontend.config.js.map
│   │   │   ├── [4.0K]  lib
│   │   │   │   ├── [ 504]  archivo.service.d.ts
│   │   │   │   ├── [4.5K]  archivo.service.js
│   │   │   │   ├── [1.9K]  archivo.service.js.map
│   │   │   │   ├── [ 717]  cadena.service.d.ts
│   │   │   │   ├── [2.7K]  cadena.service.js
│   │   │   │   ├── [2.5K]  cadena.service.js.map
│   │   │   │   ├── [ 214]  cookie.service.d.ts
│   │   │   │   ├── [ 615]  cookie.service.js
│   │   │   │   ├── [ 542]  cookie.service.js.map
│   │   │   │   ├── [3.0K]  date.service.d.ts
│   │   │   │   ├── [9.5K]  date.service.js
│   │   │   │   ├── [8.0K]  date.service.js.map
│   │   │   │   ├── [ 279]  hash-sum.module.d.ts
│   │   │   │   ├── [2.3K]  hash-sum.module.js
│   │   │   │   ├── [1.5K]  hash-sum.module.js.map
│   │   │   │   ├── [4.0K]  horario-hora
│   │   │   │   │   ├── [2.8K]  hora.service.d.ts
│   │   │   │   │   ├── [8.9K]  hora.service.js
│   │   │   │   │   └── [8.2K]  hora.service.js.map
│   │   │   │   ├── [ 191]  number.service.d.ts
│   │   │   │   ├── [ 711]  number.service.js
│   │   │   │   ├── [ 704]  number.service.js.map
│   │   │   │   ├── [ 766]  pdf.service.d.ts
│   │   │   │   ├── [3.5K]  pdf.service.js
│   │   │   │   ├── [2.3K]  pdf.service.js.map
│   │   │   │   ├── [ 801]  text.service.d.ts
│   │   │   │   ├── [3.1K]  text.service.js
│   │   │   │   ├── [2.0K]  text.service.js.map
│   │   │   │   ├── [ 269]  util.service.d.ts
│   │   │   │   ├── [2.0K]  util.service.js
│   │   │   │   ├── [1.2K]  util.service.js.map
│   │   │   │   ├── [  53]  validate-url.service.d.ts
│   │   │   │   ├── [ 461]  validate-url.service.js
│   │   │   │   └── [ 504]  validate-url.service.js.map
│   │   │   ├── [4.0K]  middlewares
│   │   │   │   ├── [ 431]  authorization.middleware.d.ts
│   │   │   │   ├── [1.7K]  authorization.middleware.js
│   │   │   │   └── [ 816]  authorization.middleware.js.map
│   │   │   ├── [4.0K]  params
│   │   │   │   ├── [ 191]  index.d.ts
│   │   │   │   ├── [1.3K]  index.js
│   │   │   │   └── [ 737]  index.js.map
│   │   │   ├── [4.0K]  repository
│   │   │   │   ├── [ 352]  custom-repository.util.d.ts
│   │   │   │   ├── [ 680]  custom-repository.util.js
│   │   │   │   ├── [ 532]  custom-repository.util.js.map
│   │   │   │   ├── [ 179]  typeorm-custom.module.d.ts
│   │   │   │   ├── [1.2K]  typeorm-custom.module.js
│   │   │   │   └── [ 819]  typeorm-custom.module.js.map
│   │   │   ├── [4.0K]  templates
│   │   │   │   ├── [ 344]  templates-email.service.d.ts
│   │   │   │   ├── [2.9K]  templates-email.service.js
│   │   │   │   └── [ 673]  templates-email.service.js.map
│   │   │   ├── [4.0K]  utils
│   │   │   │   ├── [ 650]  file-upload.utils.d.ts
│   │   │   │   ├── [3.0K]  file-upload.utils.js
│   │   │   │   └── [2.7K]  file-upload.utils.js.map
│   │   │   └── [4.0K]  validation
│   │   │       ├── [ 214]  campo-unico.d.ts
│   │   │       ├── [1.3K]  campo-unico.js
│   │   │       ├── [ 968]  campo-unico.js.map
│   │   │       ├── [ 272]  correo-lista.validator.d.ts
│   │   │       ├── [1.1K]  correo-lista.validator.js
│   │   │       ├── [ 928]  correo-lista.validator.js.map
│   │   │       ├── [ 302]  fecha-formato.d.ts
│   │   │       ├── [1.1K]  fecha-formato.js
│   │   │       ├── [ 747]  fecha-formato.js.map
│   │   │       ├── [4.0K]  i18n
│   │   │       │   ├── [5.6K]  es.enum.d.ts
│   │   │       │   ├── [7.8K]  es.enum.js
│   │   │       │   └── [1.6K]  es.enum.js.map
│   │   │       ├── [9.3K]  index.d.ts
│   │   │       ├── [ 12K]  index.js
│   │   │       ├── [6.8K]  index.js.map
│   │   │       ├── [ 284]  nombre-apellido.validator.d.ts
│   │   │       ├── [1007]  nombre-apellido.validator.js
│   │   │       ├── [ 734]  nombre-apellido.validator.js.map
│   │   │       ├── [ 271]  nombre-usuario.d.ts
│   │   │       ├── [ 994]  nombre-usuario.js
│   │   │       ├── [ 743]  nombre-usuario.js.map
│   │   │       ├── [ 371]  nro-documento.validator.d.ts
│   │   │       ├── [1.2K]  nro-documento.validator.js
│   │   │       ├── [1.0K]  nro-documento.validator.js.map
│   │   │       ├── [ 310]  nro-funcionario-carrera.d.ts
│   │   │       ├── [1.1K]  nro-funcionario-carrera.js
│   │   │       ├── [ 773]  nro-funcionario-carrera.js.map
│   │   │       ├── [ 325]  nro-libreta-servicio-militar.validator.d.ts
│   │   │       ├── [1.2K]  nro-libreta-servicio-militar.validator.js
│   │   │       ├── [ 799]  nro-libreta-servicio-militar.validator.js.map
│   │   │       ├── [ 314]  nro-registro-profecional.d.ts
│   │   │       ├── [1.1K]  nro-registro-profecional.js
│   │   │       ├── [ 775]  nro-registro-profecional.js.map
│   │   │       ├── [ 645]  parametro-codigo.validator.d.ts
│   │   │       ├── [2.6K]  parametro-codigo.validator.js
│   │   │       └── [1.0K]  parametro-codigo.validator.js.map
│   │   ├── [4.0K]  core
│   │   │   ├── [4.0K]  authentication
│   │   │   │   ├── [  46]  authentication.module.d.ts
│   │   │   │   ├── [4.8K]  authentication.module.js
│   │   │   │   ├── [1.6K]  authentication.module.js.map
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [1.2K]  authentication.controller.d.ts
│   │   │   │   │   ├── [8.6K]  authentication.controller.js
│   │   │   │   │   ├── [4.9K]  authentication.controller.js.map
│   │   │   │   │   ├── [ 667]  refreshTokens.controller.d.ts
│   │   │   │   │   ├── [3.8K]  refreshTokens.controller.js
│   │   │   │   │   └── [1.6K]  refreshTokens.controller.js.map
│   │   │   │   ├── [4.0K]  decorator
│   │   │   │   │   ├── [  89]  oidc-access-token.decorator.d.ts
│   │   │   │   │   ├── [1.2K]  oidc-access-token.decorator.js
│   │   │   │   │   └── [1.0K]  oidc-access-token.decorator.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 304]  index.dto.d.ts
│   │   │   │   │   ├── [2.6K]  index.dto.js
│   │   │   │   │   └── [ 563]  index.dto.js.map
│   │   │   │   ├── [4.0K]  entity
│   │   │   │   │   ├── [ 155]  refreshTokens.entity.d.ts
│   │   │   │   │   ├── [2.6K]  refreshTokens.entity.js
│   │   │   │   │   ├── [ 811]  refreshTokens.entity.js.map
│   │   │   │   │   ├── [ 178]  session.entity.d.ts
│   │   │   │   │   ├── [2.3K]  session.entity.js
│   │   │   │   │   └── [ 678]  session.entity.js.map
│   │   │   │   ├── [4.0K]  guards
│   │   │   │   │   ├── [ 391]  jwt-auth.guard.d.ts
│   │   │   │   │   ├── [2.3K]  jwt-auth.guard.js
│   │   │   │   │   ├── [1.5K]  jwt-auth.guard.js.map
│   │   │   │   │   ├── [ 397]  local-auth.guard.d.ts
│   │   │   │   │   ├── [2.0K]  local-auth.guard.js
│   │   │   │   │   ├── [1.1K]  local-auth.guard.js.map
│   │   │   │   │   ├── [ 394]  oidc-auth.guard.d.ts
│   │   │   │   │   ├── [2.1K]  oidc-auth.guard.js
│   │   │   │   │   └── [1.2K]  oidc-auth.guard.js.map
│   │   │   │   ├── [ 110]  oidc.client.d.ts
│   │   │   │   ├── [ 884]  oidc.client.js
│   │   │   │   ├── [ 698]  oidc.client.js.map
│   │   │   │   ├── [4.0K]  repository
│   │   │   │   │   ├── [ 508]  refreshTokens.repository.d.ts
│   │   │   │   │   ├── [2.3K]  refreshTokens.repository.js
│   │   │   │   │   └── [1.1K]  refreshTokens.repository.js.map
│   │   │   │   ├── [4.0K]  service
│   │   │   │   │   ├── [4.6K]  authentication.service.d.ts
│   │   │   │   │   ├── [ 11K]  authentication.service.js
│   │   │   │   │   ├── [7.5K]  authentication.service.js.map
│   │   │   │   │   ├── [3.9K]  refreshTokens.service.d.ts
│   │   │   │   │   ├── [6.1K]  refreshTokens.service.js
│   │   │   │   │   └── [3.6K]  refreshTokens.service.js.map
│   │   │   │   ├── [ 298]  session.serializer.d.ts
│   │   │   │   ├── [1.2K]  session.serializer.js
│   │   │   │   ├── [ 469]  session.serializer.js.map
│   │   │   │   └── [4.0K]  strategies
│   │   │   │       ├── [ 405]  jwt.strategy.d.ts
│   │   │   │       ├── [2.0K]  jwt.strategy.js
│   │   │   │       ├── [ 858]  jwt.strategy.js.map
│   │   │   │       ├── [ 539]  local.strategy.d.ts
│   │   │   │       ├── [2.0K]  local.strategy.js
│   │   │   │       ├── [ 837]  local.strategy.js.map
│   │   │   │       ├── [1.2K]  oidc.strategy.d.ts
│   │   │   │       ├── [3.6K]  oidc.strategy.js
│   │   │   │       └── [2.5K]  oidc.strategy.js.map
│   │   │   ├── [4.0K]  authorization
│   │   │   │   ├── [  45]  authorization.module.d.ts
│   │   │   │   ├── [2.8K]  authorization.module.js
│   │   │   │   ├── [ 827]  authorization.module.js.map
│   │   │   │   ├── [4.0K]  controller
│   │   │   │   │   ├── [ 971]  authorization.controller.d.ts
│   │   │   │   │   ├── [5.0K]  authorization.controller.js
│   │   │   │   │   ├── [1.8K]  authorization.controller.js.map
│   │   │   │   │   ├── [1.6K]  authorization.service.d.ts
│   │   │   │   │   ├── [4.5K]  authorization.service.js
│   │   │   │   │   ├── [3.3K]  authorization.service.js.map
│   │   │   │   │   ├── [1.2K]  modulo.controller.d.ts
│   │   │   │   │   ├── [6.3K]  modulo.controller.js
│   │   │   │   │   ├── [2.8K]  modulo.controller.js.map
│   │   │   │   │   ├── [1.3K]  rol.controller.d.ts
│   │   │   │   │   ├── [6.5K]  rol.controller.js
│   │   │   │   │   └── [2.8K]  rol.controller.js.map
│   │   │   │   ├── [4.0K]  dto
│   │   │   │   │   ├── [ 231]  actualizar-modulo.dto.d.ts
│   │   │   │   │   ├── [2.7K]  actualizar-modulo.dto.js
│   │   │   │   │   ├── [ 638]  actualizar-modulo.dto.js.map
│   │   │   │   │   ├── [ 100]  actualizar-rol.dto.d.ts
│   │   │   │   │   ├── [1.6K]  actualizar-rol.dto.js
│   │   │   │   │   ├── [ 346]  actualizar-rol.dto.js.map
│   │   │   │   │   ├── [ 473]  crear-modulo.dto.d.ts
│   │   │   │   │   ├── [3.7K]  crear-modulo.dto.js
│   │   │   │   │   ├── [ 829]  crear-modulo.dto.js.map
│   │   │   │   │   ├── [  95]  crear-rol.dto.d.ts
│   │   │   │   │   ├── [1.6K]  crear-rol.dto.js
│   │   │   │   │   ├── [ 334]  crear-rol.dto.js.map
│   │   │   │   │   ├── [ 185]  filtros-politicas.dto.d.ts
│   │   │   │   │   ├── [ 542]  filtros-politicas.dto.js
│   │   │   │   │   └── [ 234]  filtros-politicas.dto.js.map
│   │   │   │   ├── [4.0K]  entity
│   │   │   │   │   ├── [ 341]  casbin.entity.d.ts
│   │   │   │   │   ├── [3.6K]  casbin.entity.js
│   │   │   │   │   ├── [1.2K]  casbin.entity.js.map
│   │   │   │   │   ├── [ 607]  modulo.entity.d.ts
│   │   │   │   │   ├── [4.2K]  modulo.entity.js
│   │   │   │   │   ├── [1.6K]  modulo.entity.js.map
│   │   │   │   │   ├── [ 556]  rol.entity.d.ts
│   │   │   │   │   ├── [3.5K]  rol.entity.js
│   │   │   │   │   ├── [1.3K]  rol.entity.js.map
│   │   │   │   │   ├── [ 634]  usuario-rol.entity.d.ts
│   │   │   │   │   ├── [4.3K]  usuario-rol.entity.js
│   │   │   │   │   └── [1.7K]  usuario-rol.entity.js.map
│   │   │   │   ├── [4.0K]  guards
│   │   │   │   │   ├── [ 338]  casbin.guard.d.ts
│   │   │   │   │   ├── [2.4K]  casbin.guard.js
│   │   │   │   │   ├── [1.2K]  casbin.guard.js.map
│   │   │   │   │   ├── [ 280]  rol.guard.d.ts
│   │   │   │   │   ├── [1.7K]  rol.guard.js
│   │   │   │   │   └── [ 749]  rol.guard.js.map
│   │   │   │   ├── [4.0K]  repository
│   │   │   │   │   ├── [ 795]  modulo.repository.d.ts
│   │   │   │   │   ├── [4.7K]  modulo.repository.js
│   │   │   │   │   ├── [2.9K]  modulo.repository.js.map
│   │   │   │   │   ├── [ 845]  rol.repository.d.ts
│   │   │   │   │   ├── [4.1K]  rol.repository.js
│   │   │   │   │   ├── [2.7K]  rol.repository.js.map
│   │   │   │   │   ├── [1.1K]  usuario-rol.repository.d.ts
│   │   │   │   │   ├── [5.3K]  usuario-rol.repository.js
│   │   │   │   │   └── [3.2K]  usuario-rol.repository.js.map
│   │   │   │   ├── [ 183]  rol.decorator.d.ts
│   │   │   │   ├── [ 339]  rol.decorator.js
│   │   │   │   ├── [ 307]  rol.decorator.js.map
│   │   │   │   ├── [ 373]  rol.enum.d.ts
│   │   │   │   ├── [ 675]  rol.enum.js
│   │   │   │   ├── [ 384]  rol.enum.js.map
│   │   │   │   └── [4.0K]  service
│   │   │   │       ├── [1.1K]  modulo.service.d.ts
│   │   │   │       ├── [3.5K]  modulo.service.js
│   │   │   │       ├── [1.9K]  modulo.service.js.map
│   │   │   │       ├── [1.0K]  rol.service.d.ts
│   │   │   │       ├── [4.1K]  rol.service.js
│   │   │   │       └── [2.6K]  rol.service.js.map
│   │   │   ├── [4.0K]  config
│   │   │   │   ├── [4.0K]  authorization
│   │   │   │   │   ├── [  51]  authorization.module.d.ts
│   │   │   │   │   ├── [3.0K]  authorization.module.js
│   │   │   │   │   ├── [1.4K]  authorization.module.js.map
│   │   │   │   │   ├── [ 231]  model.conf
│   │   │   │   │   └── [1.1K]  policy.csv
│   │   │   │   ├── [  42]  config.module.d.ts
│   │   │   │   ├── [1.2K]  config.module.js
│   │   │   │   ├── [ 338]  config.module.js.map
│   │   │   │   └── [4.0K]  database
│   │   │   │       ├── [  40]  database.module.d.ts
│   │   │   │       ├── [1.9K]  database.module.js
│   │   │   │       └── [ 879]  database.module.js.map
│   │   │   ├── [  36]  core.module.d.ts
│   │   │   ├── [1.5K]  core.module.js
│   │   │   ├── [ 402]  core.module.js.map
│   │   │   ├── [4.0K]  external-services
│   │   │   │   ├── [4.0K]  biometrico-agetic
│   │   │   │   │   ├── [  57]  biometrico-agetic.module.d.ts
│   │   │   │   │   ├── [1.8K]  biometrico-agetic.module.js
│   │   │   │   │   ├── [ 739]  biometrico-agetic.module.js.map
│   │   │   │   │   ├── [1.5K]  biometrico-agetic.service.d.ts
│   │   │   │   │   ├── [7.3K]  biometrico-agetic.service.js
│   │   │   │   │   ├── [4.7K]  biometrico-agetic.service.js.map
│   │   │   │   │   ├── [4.0K]  constants
│   │   │   │   │   │   ├── [  82]  index.d.ts
│   │   │   │   │   │   ├── [ 217]  index.js
│   │   │   │   │   │   └── [ 243]  index.js.map
│   │   │   │   │   └── [4.0K]  dto
│   │   │   │   │       ├── [ 208]  usuario.dto.d.ts
│   │   │   │   │       ├── [ 756]  usuario.dto.js
│   │   │   │   │       └── [ 249]  usuario.dto.js.map
│   │   │   │   ├── [4.0K]  biometrico-zk
│   │   │   │   │   ├── [  51]  biometrico-zk.module.d.ts
│   │   │   │   │   ├── [1.6K]  biometrico-zk.module.js
│   │   │   │   │   ├── [ 644]  biometrico-zk.module.js.map
│   │   │   │   │   ├── [ 556]  biometrico-zk.service.d.ts
│   │   │   │   │   ├── [3.8K]  biometrico-zk.service.js
│   │   │   │   │   └── [2.0K]  biometrico-zk.service.js.map
│   │   │   │   ├── [  48]  external.module.d.ts
│   │   │   │   ├── [2.1K]  external.module.js
│   │   │   │   ├── [ 571]  external.module.js.map
│   │   │   │   ├── [4.0K]  feriadosExterno
│   │   │   │   │   ├── [  47]  feriadosExterno.module.d.ts
│   │   │   │   │   ├── [1.6K]  feriadosExterno.module.js
│   │   │   │   │   ├── [ 654]  feriadosExterno.module.js.map
│   │   │   │   │   ├── [ 484]  feriadosExterno.service.d.ts
│   │   │   │   │   ├── [2.0K]  feriadosExterno.service.js
│   │   │   │   │   └── [ 772]  feriadosExterno.service.js.map
│   │   │   │   ├── [4.0K]  iop
│   │   │   │   │   ├── [4.0K]  ciudadania-digital
│   │   │   │   │   │   ├── [  49]  ciudadania-digital.module.d.ts
│   │   │   │   │   │   ├── [1.9K]  ciudadania-digital.module.js
│   │   │   │   │   │   ├── [ 787]  ciudadania-digital.module.js.map
│   │   │   │   │   │   ├── [ 775]  ciudadania-digital.service.d.ts
│   │   │   │   │   │   ├── [4.4K]  ciudadania-digital.service.js
│   │   │   │   │   │   ├── [2.5K]  ciudadania-digital.service.js.map
│   │   │   │   │   │   └── [4.0K]  types
│   │   │   │   │   │       ├── [ 302]  index.d.ts
│   │   │   │   │   │       ├── [1.9K]  index.js
│   │   │   │   │   │       └── [ 437]  index.js.map
│   │   │   │   │   ├── [  35]  iop.module.d.ts
│   │   │   │   │   ├── [1.3K]  iop.module.js
│   │   │   │   │   ├── [ 439]  iop.module.js.map
│   │   │   │   │   ├── [4.0K]  segip
│   │   │   │   │   │   ├── [  37]  segip.module.d.ts
│   │   │   │   │   │   ├── [1.6K]  segip.module.js
│   │   │   │   │   │   ├── [ 699]  segip.module.js.map
│   │   │   │   │   │   ├── [ 965]  segip.service.d.ts
│   │   │   │   │   │   ├── [6.0K]  segip.service.js
│   │   │   │   │   │   └── [3.5K]  segip.service.js.map
│   │   │   │   │   └── [4.0K]  sin
│   │   │   │   │       ├── [ 106]  credenciales.dto.d.ts
│   │   │   │   │       ├── [1.8K]  credenciales.dto.js
│   │   │   │   │       ├── [ 386]  credenciales.dto.js.map
│   │   │   │   │       ├── [  35]  sin.module.d.ts
│   │   │   │   │       ├── [1.6K]  sin.module.js
│   │   │   │   │       ├── [ 690]  sin.module.js.map
│   │   │   │   │       ├── [ 450]  sin.service.d.ts
│   │   │   │   │       ├── [3.7K]  sin.service.js
│   │   │   │   │       └── [2.0K]  sin.service.js.map
│   │   │   │   ├── [4.0K]  mensajeria
│   │   │   │   │   ├── [ 261]  mensajeria.module.d.ts
│   │   │   │   │   ├── [2.7K]  mensajeria.module.js
│   │   │   │   │   ├── [1.2K]  mensajeria.module.js.map
│   │   │   │   │   ├── [ 387]  mensajeria.service.d.ts
│   │   │   │   │   ├── [3.4K]  mensajeria.service.js
│   │   │   │   │   └── [2.0K]  mensajeria.service.js.map
│   │   │   │   ├── [4.0K]  reportes
│   │   │   │   │   ├── [  43]  reporteador.module.d.ts
│   │   │   │   │   ├── [1.5K]  reporteador.module.js
│   │   │   │   │   ├── [ 637]  reporteador.module.js.map
│   │   │   │   │   ├── [ 682]  reporteador.service.d.ts
│   │   │   │   │   ├── [1.8K]  reporteador.service.js
│   │   │   │   │   └── [ 693]  reporteador.service.js.map
│   │   │   │   ├── [4.0K]  verificador-firma
│   │   │   │   │   ├── [4.0K]  types
│   │   │   │   │   │   ├── [  55]  index.d.ts
│   │   │   │   │   │   ├── [1.1K]  index.js
│   │   │   │   │   │   └── [ 253]  index.js.map
│   │   │   │   │   ├── [  48]  verificador-firma.module.d.ts
│   │   │   │   │   ├── [1.6K]  verificador-firma.module.js
│   │   │   │   │   ├── [ 658]  verificador-firma.module.js.map
│   │   │   │   │   ├── [ 250]  verificador-firma.service.d.ts
│   │   │   │   │   ├── [1.8K]  verificador-firma.service.js
│   │   │   │   │   └── [ 710]  verificador-firma.service.js.map
│   │   │   │   └── [4.0K]  wara
│   │   │   │       ├── [  36]  wara.module.d.ts
│   │   │   │       ├── [1.5K]  wara.module.js
│   │   │   │       ├── [ 608]  wara.module.js.map
│   │   │   │       ├── [1017]  wara.service.d.ts
│   │   │   │       ├── [2.3K]  wara.service.js
│   │   │   │       └── [ 984]  wara.service.js.map
│   │   │   ├── [4.0K]  logger
│   │   │   │   ├── [4.0K]  constants
│   │   │   │   │   ├── [ 748]  index.d.ts
│   │   │   │   │   ├── [1.3K]  index.js
│   │   │   │   │   └── [ 932]  index.js.map
│   │   │   │   ├── [ 910]  logger.config.d.ts
│   │   │   │   ├── [5.6K]  logger.config.js
│   │   │   │   ├── [3.6K]  logger.config.js.map
│   │   │   │   ├── [  38]  logger.module.d.ts
│   │   │   │   ├── [1.5K]  logger.module.js
│   │   │   │   ├── [ 541]  logger.module.js.map
│   │   │   │   ├── [ 888]  logger.service.d.ts
│   │   │   │   ├── [7.3K]  logger.service.js
│   │   │   │   ├── [5.5K]  logger.service.js.map
│   │   │   │   └── [4.0K]  tools
│   │   │   │       ├── [ 170]  index.d.ts
│   │   │   │       ├── [ 860]  index.js
│   │   │   │       ├── [ 273]  index.js.map
│   │   │   │       ├── [ 124]  print-info.d.ts
│   │   │   │       ├── [1.7K]  print-info.js
│   │   │   │       ├── [1.1K]  print-info.js.map
│   │   │   │       ├── [  53]  print-logo.d.ts
│   │   │   │       ├── [1.6K]  print-logo.js
│   │   │   │       ├── [ 564]  print-logo.js.map
│   │   │   │       ├── [ 126]  print-routes.d.ts
│   │   │   │       ├── [1.7K]  print-routes.js
│   │   │   │       ├── [1.4K]  print-routes.js.map
│   │   │   │       ├── [ 411]  print-sql.d.ts
│   │   │   │       ├── [4.2K]  print-sql.js
│   │   │   │       ├── [3.4K]  print-sql.js.map
│   │   │   │       ├── [  58]  util.d.ts
│   │   │   │       ├── [ 239]  util.js
│   │   │   │       └── [ 231]  util.js.map
│   │   │   └── [4.0K]  usuario
│   │   │       ├── [4.0K]  controller
│   │   │       │   ├── [4.3K]  usuario.controller.d.ts
│   │   │       │   ├── [ 22K]  usuario.controller.js
│   │   │       │   └── [ 10K]  usuario.controller.js.map
│   │   │       ├── [4.0K]  dto
│   │   │       │   ├── [ 108]  actualizar-contrasena.dto.d.ts
│   │   │       │   ├── [1.6K]  actualizar-contrasena.dto.js
│   │   │       │   ├── [ 342]  actualizar-contrasena.dto.js.map
│   │   │       │   ├── [ 369]  actualizar-usuario.dto.d.ts
│   │   │       │   ├── [3.1K]  actualizar-usuario.dto.js
│   │   │       │   ├── [ 541]  actualizar-usuario.dto.js.map
│   │   │       │   ├── [ 260]  actualizar-usuario-rol.dto.d.ts
│   │   │       │   ├── [2.3K]  actualizar-usuario-rol.dto.js
│   │   │       │   ├── [ 562]  actualizar-usuario-rol.dto.js.map
│   │   │       │   ├── [ 162]  consultor.dto.d.ts
│   │   │       │   ├── [1.8K]  consultor.dto.js
│   │   │       │   ├── [ 414]  consultor.dto.js.map
│   │   │       │   ├── [ 182]  crear-usuario-ciudadania.dto.d.ts
│   │   │       │   ├── [2.1K]  crear-usuario-ciudadania.dto.js
│   │   │       │   ├── [ 540]  crear-usuario-ciudadania.dto.js.map
│   │   │       │   ├── [ 128]  crear-usuario-cuenta.dto.d.ts
│   │   │       │   ├── [2.0K]  crear-usuario-cuenta.dto.js
│   │   │       │   ├── [ 449]  crear-usuario-cuenta.dto.js.map
│   │   │       │   ├── [ 345]  crear-usuario.dto.d.ts
│   │   │       │   ├── [3.4K]  crear-usuario.dto.js
│   │   │       │   ├── [1.0K]  crear-usuario.dto.js.map
│   │   │       │   ├── [ 299]  filtros-usuario.dto.d.ts
│   │   │       │   ├── [2.0K]  filtros-usuario.dto.js
│   │   │       │   ├── [ 497]  filtros-usuario.dto.js.map
│   │   │       │   ├── [ 314]  persona.dto.d.ts
│   │   │       │   ├── [3.5K]  persona.dto.js
│   │   │       │   ├── [1.0K]  persona.dto.js.map
│   │   │       │   ├── [ 155]  personal.dto.d.ts
│   │   │       │   ├── [1.9K]  personal.dto.js
│   │   │       │   ├── [ 517]  personal.dto.js.map
│   │   │       │   ├── [ 203]  personal-item.dto.d.ts
│   │   │       │   ├── [2.0K]  personal-item.dto.js
│   │   │       │   ├── [ 430]  personal-item.dto.js.map
│   │   │       │   ├── [ 301]  recuperar-cuenta.dto.d.ts
│   │   │       │   ├── [2.8K]  recuperar-cuenta.dto.js
│   │   │       │   ├── [ 628]  recuperar-cuenta.dto.js.map
│   │   │       │   ├── [ 883]  usuario.dto.d.ts
│   │   │       │   ├── [3.4K]  usuario.dto.js
│   │   │       │   └── [ 773]  usuario.dto.js.map
│   │   │       ├── [4.0K]  entity
│   │   │       │   ├── [ 907]  persona.entity.d.ts
│   │   │       │   ├── [6.6K]  persona.entity.js
│   │   │       │   ├── [2.5K]  persona.entity.js.map
│   │   │       │   ├── [2.2K]  usuario.entity.d.ts
│   │   │       │   ├── [ 11K]  usuario.entity.js
│   │   │       │   └── [4.0K]  usuario.entity.js.map
│   │   │       ├── [4.0K]  repository
│   │   │       │   ├── [ 677]  persona.repository.d.ts
│   │   │       │   ├── [3.4K]  persona.repository.js
│   │   │       │   ├── [1.8K]  persona.repository.js.map
│   │   │       │   ├── [4.1K]  usuario.repository.d.ts
│   │   │       │   ├── [ 42K]  usuario.repository.js
│   │   │       │   └── [ 25K]  usuario.repository.js.map
│   │   │       ├── [4.0K]  service
│   │   │       │   ├── [ 437]  persona.service.d.ts
│   │   │       │   ├── [1.8K]  persona.service.js
│   │   │       │   ├── [ 556]  persona.service.js.map
│   │   │       │   ├── [ 11K]  usuario.service.d.ts
│   │   │       │   ├── [ 36K]  usuario.service.js
│   │   │       │   └── [ 25K]  usuario.service.js.map
│   │   │       ├── [  39]  usuario.module.d.ts
│   │   │       ├── [6.2K]  usuario.module.js
│   │   │       └── [1.3K]  usuario.module.js.map
│   │   ├── [  93]  main.d.ts
│   │   ├── [4.6K]  main.js
│   │   └── [3.4K]  main.js.map
│   └── [345K]  tsconfig.build.tsbuildinfo
├── [1.0K]  dockerfile
├── [ 866]  dockerfile.k8s
├── [4.0K]  docs
│   ├── [4.0K]  analisis
│   │   ├── [4.0K]  arquitectura
│   │   │   ├── [4.0K]  c4_imagenes
│   │   │   │   ├── [196K]  DiagramaComponentesAplicationModule.png
│   │   │   │   ├── [ 72K]  DiagramaComponentesCoreModule.png
│   │   │   │   ├── [ 51K]  DiagramaContenedores_1.png
│   │   │   │   ├── [ 42K]  DiagramaContenedores_2.png
│   │   │   │   └── [ 40K]  DiagramaContexto.png
│   │   │   ├── [4.7K]  c4.md
│   │   │   └── [ 10K]  c4_rrhh.md
│   │   └── [  75]  README.md
│   ├── [ 12K]  arquitectura-base-c4.html
│   ├── [3.4K]  arquitectura.md
│   ├── [193K]  arquitectura-rrhh-c4.html
│   ├── [4.0K]  diagrama-secuencia
│   │   ├── [4.0K]  control-asistencia
│   │   │   ├── [ 11K]  asignacion-horario-ds.md
│   │   │   ├── [6.0K]  asistencia-ds.md
│   │   │   └── [9.6K]  horario-ds.md
│   │   └── [4.0K]  estructura-organizacional
│   │       └── [2.0K]  clonar-organigrama.md
│   ├── [ 15K]  diccionario-datos.md
│   ├── [155K]  estructura_documentos.md
│   ├── [4.0K]  imagenes
│   │   ├── [ 11K]  capibara-logo-light.svg
│   │   ├── [4.0K]  entidad-relacion
│   │   │   ├── [1.4M]  Consolidado-DB.png
│   │   │   ├── [ 26K]  schema-aprobaciones.png
│   │   │   ├── [329K]  schema-asistencias.png
│   │   │   ├── [ 27K]  schema-comisiones-oficiales.png
│   │   │   ├── [161K]  schema-documentos.png
│   │   │   ├── [197K]  schema-gestiones.png
│   │   │   ├── [ 80K]  schema-parametricas.png
│   │   │   ├── [7.2K]  schema-public.png
│   │   │   ├── [190K]  schema-solicitudes-salida.png
│   │   │   └── [108K]  schema-usuarios.png
│   │   ├── [201K]  estructura_organizacional.png
│   │   ├── [ 15K]  logoAgetic.png
│   │   ├── [ 29K]  modulo-autenticacion.png
│   │   ├── [ 16K]  modulo-autorizacion.png
│   │   ├── [ 10K]  modulo-external.png
│   │   ├── [ 15K]  modulo-nucleo.png
│   │   └── [ 15K]  modulo-usuario.png
│   ├── [ 39K]  openapi.yaml
│   ├── [4.7K]  permisos.md
├── [ 201]  ecosystem.config.js.sample
├── [3.3K]  INSTALL.container.md
├── [ 14K]  INSTALL.md
├── [ 37K]  LICENSE
├── [ 387]  nest-cli.json
├── [ 616]  ormconfig-default.ts
├── [ 613]  ormconfig-seed.ts
├── [6.6K]  package.json
├── [617K]  package-lock.json
├── [4.1K]  README.md
├── [4.0K]  scripts
│   ├── [4.0K]  k8s
│   │   ├── [4.3K]  deployment.yaml
│   │   └── [ 356]  service.yaml
│   └── [ 633]  sample.sh
├── [ 375]  sonar-project.properties.sample
├── [4.0K]  src
│   ├── [1.0K]  app.controller.spec.ts
│   ├── [1.0K]  app.controller.ts
│   ├── [4.0K]  application
│   │   ├── [1.2K]  application.module.ts
│   │   ├── [4.0K]  aprobacion
│   │   │   ├── [ 105]  aprobacion.module.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [ 910]  evento-flujo.dto.ts
│   │   │   │   └── [1.7K]  flujo.dto.ts
│   │   │   ├── [4.0K]  entity
│   │   │   │   ├── [1.2K]  evento-flujo.entity.ts
│   │   │   │   └── [3.0K]  flujo.entity.ts
│   │   │   ├── [4.0K]  lib
│   │   │   │   └── [ 926]  libreria-cite.service.ts
│   │   │   ├── [4.0K]  repository
│   │   │   │   ├── [3.0K]  evento-flujo.repository.ts
│   │   │   │   └── [8.5K]  flujo.repository.ts
│   │   │   └── [4.0K]  service
│   │   │       ├── [1.8K]  evento-flujo.service.ts
│   │   │       └── [ 21K]  flujo.service.ts
│   │   ├── [4.0K]  biometrico
│   │   │   ├── [1.5K]  biometrico.module.ts
│   │   │   ├── [4.0K]  controller
│   │   │   │   ├── [1.9K]  biometrico-agetic.controller.ts
│   │   │   │   ├── [4.3K]  biometrico.controller.ts
│   │   │   │   └── [1.0K]  biometrico-zk.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [ 564]  actualizar-biometrico.dto.ts
│   │   │   │   ├── [ 371]  actualizar-credenciales.dto.ts
│   │   │   │   ├── [1.0K]  bandeja-biometricos.dto.ts
│   │   │   │   ├── [ 626]  crear-biometrico.dto.ts
│   │   │   │   ├── [ 299]  crear-dispositivo-usuario.dto.ts
│   │   │   │   ├── [ 244]  crear-usuario-biometrico.dto.ts
│   │   │   │   ├── [ 282]  obtener-lista-biometricos.dto.ts
│   │   │   │   └── [ 306]  solicitar-huella.dto.ts
│   │   │   ├── [4.0K]  entity
│   │   │   │   ├── [1.5K]  biometrico.entity.ts
│   │   │   │   └── [1.2K]  dispositivo-usuario.entity.ts
│   │   │   ├── [4.0K]  repository
│   │   │   │   ├── [8.6K]  biometrico.repository.ts
│   │   │   │   └── [3.2K]  dispositivo-usuario.repository.ts
│   │   │   └── [4.0K]  services
│   │   │       ├── [ 217]  biometrico-cron.service.ts
│   │   │       ├── [9.0K]  biometrico.service.ts
│   │   │       └── [4.0K]  dispositivo-usuario.service.ts
│   │   ├── [4.0K]  configuracion-sistema
│   │   │   ├── [ 960]  configuracion-sistema.controller.ts
│   │   │   ├── [1.1K]  configuracion-sistema.entity.ts
│   │   │   ├── [ 691]  configuracion-sistema.module.ts
│   │   │   ├── [4.0K]  configuracion-sistema.repository.ts
│   │   │   ├── [1.5K]  configuracion-sistema.service.ts
│   │   │   └── [4.0K]  dto
│   │   │       ├── [ 563]  create-configuracion-sistema.dto.ts
│   │   │       └── [ 231]  update-configuracion-sistema.dto.ts
│   │   ├── [4.0K]  control-asistencia
│   │   │   ├── [7.4K]  control-asistencia.module.ts
│   │   │   ├── [4.0K]  controller
│   │   │   │   ├── [5.2K]  asignacion-horarios.controller.ts
│   │   │   │   ├── [4.2K]  asistencia.controller.ts
│   │   │   │   ├── [5.5K]  fecha-corte.controller.ts
│   │   │   │   ├── [2.6K]  feriados.controller.ts
│   │   │   │   ├── [3.1K]  horario.controller.ts
│   │   │   │   ├── [2.4K]  marcacion.controller.ts
│   │   │   │   ├── [2.0K]  periodo.controller.ts
│   │   │   │   └── [1.4K]  registros.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [2.4K]  asignaciones-horarios.dto.ts
│   │   │   │   ├── [4.9K]  asistencia.dto.ts
│   │   │   │   ├── [5.4K]  asistencias-marcaciones.dto.ts
│   │   │   │   ├── [2.0K]  asistencias-observaciones.dto.ts
│   │   │   │   ├── [1.5K]  data.dto.ts
│   │   │   │   ├── [ 210]  dispositivo-usuarios.dto.ts
│   │   │   │   ├── [2.1K]  fecha-corte.dto.ts
│   │   │   │   ├── [1.8K]  feriados.dto.ts
│   │   │   │   ├── [ 237]  filtro-asignacion-horarios.ts
│   │   │   │   ├── [1.8K]  horario.dto.ts
│   │   │   │   ├── [1.5K]  marcacion.dto.ts
│   │   │   │   ├── [1.4K]  periodos.dto.ts
│   │   │   │   └── [ 315]  registro.dto.ts
│   │   │   ├── [4.0K]  entity
│   │   │   │   ├── [1.9K]  asignacion-horario.entity.ts
│   │   │   │   ├── [5.7K]  asistencia.entity.ts
│   │   │   │   ├── [1.7K]  fecha-corte.entity.ts
│   │   │   │   ├── [1.6K]  feriados.entity.ts
│   │   │   │   ├── [2.3K]  horario.entity.ts
│   │   │   │   ├── [1.3K]  marcacion.entity.ts
│   │   │   │   ├── [1.9K]  periodo.entity.ts
│   │   │   │   └── [1.4K]  registro.entity.ts
│   │   │   ├── [4.0K]  lib
│   │   │   │   ├── [ 24K]  asistencia-observaciones.ts
│   │   │   │   ├── [ 17K]  asistencia-procesar.ts
│   │   │   │   ├── [3.8K]  asistencia-respuesta.ts
│   │   │   │   └── [ 31K]  ordenamiento-de-marcaciones.ts
│   │   │   ├── [4.0K]  repository
│   │   │   │   ├── [ 18K]  asignacion-horarios.repository.ts
│   │   │   │   ├── [ 21K]  asistencia.repository.ts
│   │   │   │   ├── [ 14K]  fecha-corte.repository.ts
│   │   │   │   ├── [5.6K]  feriados.repository.ts
│   │   │   │   ├── [ 16K]  horario.repository.ts
│   │   │   │   ├── [ 11K]  marcacion.repository.ts
│   │   │   │   ├── [3.3K]  periodo.repository.ts
│   │   │   │   └── [4.6K]  registros.repository.ts
│   │   │   └── [4.0K]  service
│   │   │       ├── [ 19K]  asignacion-horarios.service.ts
│   │   │       ├── [ 56K]  asistencia.service.ts
│   │   │       ├── [ 21K]  fecha-corte.service.ts
│   │   │       ├── [9.1K]  feriados.service.ts
│   │   │       ├── [4.2K]  horario.service.ts
│   │   │       ├── [ 12K]  marcacion.service.ts
│   │   │       ├── [1.5K]  periodo.service.ts
│   │   │       └── [1.5K]  registros.service.ts
│   │   ├── [4.0K]  estructura-organizacional
│   │   │   ├── [4.0K]  controller
│   │   │   │   ├── [1.9K]  asignacion-puesto.controller.ts
│   │   │   │   ├── [1.4K]  asignacion-puesto-eventual.controller.ts
│   │   │   │   ├── [ 965]  entidad.controller.ts
│   │   │   │   ├── [ 666]  escala-salarial.controller.ts
│   │   │   │   ├── [6.9K]  gestion.controller.ts
│   │   │   │   ├── [ 595]  puesto.controller.ts
│   │   │   │   ├── [ 594]  unidad-organizacional.controller.spec.ts
│   │   │   │   └── [1.2K]  unidad-organizacional.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [ 616]  actualizar-asignacion-puesto.dto.ts
│   │   │   │   ├── [ 622]  actualizar-entidad.dto.ts
│   │   │   │   ├── [ 167]  asignacion-puesto-eventual.dto.ts
│   │   │   │   ├── [ 359]  crear-entidad.dto.ts
│   │   │   │   ├── [2.4K]  entidad.dto.ts
│   │   │   │   ├── [1.0K]  escala-salarial.dto.ts
│   │   │   │   ├── [ 642]  filtro-escala-salarial.dto.ts
│   │   │   │   ├── [ 404]  filtro-gestion.dto.ts
│   │   │   │   ├── [ 219]  filtro-listar-unidades-organizacionales.dto.ts
│   │   │   │   ├── [ 240]  filtro-nivel.dto.ts
│   │   │   │   ├── [ 633]  filtro-puesto.dto.ts
│   │   │   │   ├── [ 648]  filtro-regional.dto.ts
│   │   │   │   ├── [ 486]  flitro-puesto-eventual.dto.ts
│   │   │   │   ├── [ 637]  gestion.dto.ts
│   │   │   │   ├── [ 634]  nivel.dto.ts
│   │   │   │   ├── [ 587]  puesto.dto.ts
│   │   │   │   ├── [ 395]  puesto-eventual.dto.ts
│   │   │   │   ├── [1.0K]  regional.dto.ts
│   │   │   │   ├── [1.6K]  respuesta-consumible.dto.ts
│   │   │   │   ├── [ 633]  respuesta-unidad-organizacional.dto.ts
│   │   │   │   └── [ 910]  unidad-organizacional.dto.ts
│   │   │   ├── [4.0K]  entity
│   │   │   │   ├── [1.8K]  asignacion-puesto.entity.ts
│   │   │   │   ├── [1.6K]  asignacion-puesto-eventual.entity.ts
│   │   │   │   ├── [2.3K]  entidad.entity.ts
│   │   │   │   ├── [2.3K]  escala-salarial.entity.ts
│   │   │   │   ├── [1.8K]  gestion.entity.ts
│   │   │   │   ├── [ 356]  index.ts
│   │   │   │   ├── [1.6K]  nivel.entity.ts
│   │   │   │   ├── [2.0K]  puesto.entity.ts
│   │   │   │   ├── [2.1K]  puesto-eventual.entity.ts
│   │   │   │   ├── [1.7K]  regional.entity.ts
│   │   │   │   └── [3.3K]  unidad-organizacional.entity.ts
│   │   │   ├── [3.8K]  estructura-organizacional.module.ts
│   │   │   ├── [4.0K]  repository
│   │   │   │   ├── [3.2K]  asignacion-puesto-eventual.repository.ts
│   │   │   │   ├── [9.7K]  asignacion-puesto.repository.ts
│   │   │   │   ├── [1.9K]  entidad.repository.ts
│   │   │   │   ├── [3.7K]  escala-salarial.repository.ts
│   │   │   │   ├── [3.5K]  gestion.repository.ts
│   │   │   │   ├── [2.7K]  nivel.repository.ts
│   │   │   │   ├── [3.5K]  puesto-eventual.repository.ts
│   │   │   │   ├── [3.3K]  puesto.repository.ts
│   │   │   │   ├── [2.9K]  regional.repository.ts
│   │   │   │   └── [ 19K]  unidad-organizacional.repository.ts
│   │   │   └── [4.0K]  service
│   │   │       ├── [3.3K]  asignacion-puesto-eventual.service.ts
│   │   │       ├── [ 12K]  asignacion-puesto.service.ts
│   │   │       ├── [3.0K]  entidad.service.ts
│   │   │       ├── [ 470]  escala-salarial.service.ts
│   │   │       ├── [6.7K]  gestion.service.ts
│   │   │       ├── [ 612]  niveles.service.ts
│   │   │       ├── [2.9K]  puesto-eventual.service.ts
│   │   │       ├── [3.1K]  puesto.service.ts
│   │   │       ├── [ 640]  regional.service.ts
│   │   │       ├── [ 562]  unidad-organizacional.service.spec.ts
│   │   │       └── [ 14K]  unidad-organizacional.service.ts
│   │   ├── [4.0K]  ficha-personal
│   │   │   ├── [4.0K]  controller
│   │   │   │   ├── [4.4K]  cas.controller.ts
│   │   │   │   ├── [2.7K]  datos-laborales.controller.ts
│   │   │   │   ├── [3.7K]  estudios-academicos.controller.ts
│   │   │   │   ├── [3.1K]  experiencia-laboral.controller.ts
│   │   │   │   └── [1.1K]  ficha-personal.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [1.3K]  cas.dto.ts
│   │   │   │   ├── [1.6K]  dato-laboral.dto.ts
│   │   │   │   ├── [1.2K]  estudios-academicos.dto.ts
│   │   │   │   ├── [1.1K]  experiencia-laboral.dto.ts
│   │   │   │   └── [ 428]  idiomas.dto.ts
│   │   │   ├── [4.0K]  entities
│   │   │   │   ├── [2.3K]  cas.entity.ts
│   │   │   │   ├── [2.6K]  datosLaborales.entity.ts
│   │   │   │   ├── [2.6K]  estudios-academicos.entity.ts
│   │   │   │   ├── [2.4K]  experiencia-laboral.entity.ts
│   │   │   │   └── [1.9K]  ficha-personal.entity.ts
│   │   │   ├── [3.6K]  ficha-personal.module.ts
│   │   │   ├── [4.0K]  repositories
│   │   │   │   ├── [4.5K]  cas.repository.ts
│   │   │   │   ├── [3.3K]  datos-laborales.repository.ts
│   │   │   │   ├── [4.5K]  estudios-academicos.repository.ts
│   │   │   │   ├── [4.2K]  experiencia-laboral.repository.ts
│   │   │   │   └── [1.3K]  ficha-personal.repository.ts
│   │   │   └── [4.0K]  services
│   │   │       ├── [ 10K]  cas.service.ts
│   │   │       ├── [6.6K]  datos-laborales.service.ts
│   │   │       ├── [7.1K]  estudios-academicos.service.ts
│   │   │       ├── [7.6K]  experiencia-laboral.service.ts
│   │   │       └── [1.0K]  ficha-personal.service.ts
│   │   ├── [4.0K]  parametro
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [ 235]  actualizar-parametro.dto.ts
│   │   │   │   ├── [ 360]  crear-parametro.dto.ts
│   │   │   │   ├── [ 169]  grupo.dto.ts
│   │   │   │   ├── [ 239]  grupo-estado.dto.ts
│   │   │   │   └── [ 222]  grupo-nombre.dto.ts
│   │   │   ├── [ 656]  map.parametro.service.ts
│   │   │   ├── [3.0K]  parametro.controller.spec.ts
│   │   │   ├── [3.8K]  parametro.controller.ts
│   │   │   ├── [2.5K]  parametro.entity.ts
│   │   │   ├── [ 681]  parametro.module.ts
│   │   │   ├── [3.7K]  parametro.repository.ts
│   │   │   ├── [2.0K]  parametro.service.spec.ts
│   │   │   └── [4.3K]  parametro.service.ts
│   │   ├── [4.0K]  reportes
│   │   │   ├── [4.0K]  controller
│   │   │   │   └── [6.9K]  reporte.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [ 14K]  asistencias-reportes.dto.ts
│   │   │   │   ├── [1.7K]  fichaPesonal-reportes.dto.ts
│   │   │   │   └── [3.6K]  refrigerios-reportes.dto.ts
│   │   │   ├── [4.0K]  lib
│   │   │   │   └── [9.5K]  asistencia-reportes.ts
│   │   │   ├── [3.4K]  reportes.module.ts
│   │   │   └── [4.0K]  services
│   │   │       ├── [8.8K]  reporte-ficha-personal.service.ts
│   │   │       ├── [ 19K]  reporte-refrigerio.service.ts
│   │   │       └── [ 36K]  reporte.service.ts

│   │   ├── [4.0K]  sancion
│   │   │   ├── [4.0K]  controller
│   │   │   │   ├── [3.7K]  falta-sancion.controller.ts
│   │   │   │   ├── [1.5K]  falta-sancion-tipo-funcionario.controller.ts
│   │   │   │   ├── [1.1K]  sancion-asistencia.controller.ts
│   │   │   │   └── [2.7K]  sancion.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [1.2K]  actualizar-falta-sancion.dto.ts
│   │   │   │   ├── [ 586]  actualizar-sanciones.dto.ts
│   │   │   │   ├── [ 463]  contravenciones.dto.ts
│   │   │   │   ├── [1.2K]  crear-fatla-sancion.dto.ts
│   │   │   │   ├── [ 260]  crear-sanciones-asistencias.dto.ts
│   │   │   │   ├── [ 378]  crear-sanciones-compensaciones.dto.ts
│   │   │   │   ├── [ 980]  crear-sanciones.dto.ts
│   │   │   │   ├── [ 254]  crear-sanciones-permisos.dto.ts
│   │   │   │   ├── [ 374]  crear-sanciones-sanciones.dto.ts
│   │   │   │   ├── [  83]  crear-tipo-empleado.dto.ts
│   │   │   │   ├── [1.1K]  detalle-asistencia.dto.ts
│   │   │   │   ├── [ 697]  detalle-compensacion.dto.ts
│   │   │   │   ├── [ 564]  detalle-permiso.dto.ts
│   │   │   │   ├── [2.0K]  detalle-sancion-asistencia.dto.ts
│   │   │   │   ├── [ 209]  fecha-corte.dto.ts
│   │   │   │   ├── [ 386]  filtro-falta-sancion.dto.ts
│   │   │   │   ├── [ 229]  filtros-sancion.dto.ts
│   │   │   │   ├── [ 678]  mostrar-faltas-sanciones.dto.ts
│   │   │   │   └── [ 571]  mostrar-sanciones.dto.ts
│   │   │   ├── [4.0K]  entity
│   │   │   │   ├── [4.1K]  falta-sancion.entity.ts
│   │   │   │   ├── [1.6K]  falta-sancion-funcionario.entity.ts
│   │   │   │   ├── [1.5K]  sancion-asistencia.entity.ts
│   │   │   │   ├── [1.6K]  sancion-compensacion.entity.ts
│   │   │   │   ├── [3.7K]  sancion.entity.ts
│   │   │   │   ├── [1.5K]  sanciones-sanciones.entity.ts
│   │   │   │   └── [1.5K]  sancion-permiso.entity.ts
│   │   │   ├── [4.0K]  lib
│   │   │   │   └── [6.2K]  libreria-falta-sancion.service.ts
│   │   │   ├── [4.0K]  repository
│   │   │   │   ├── [ 45K]  falta-sancion.repository.ts
│   │   │   │   ├── [2.2K]  faltas-sanciones-tipo-funcionario.repository.ts
│   │   │   │   ├── [4.3K]  sancion-asistencia.repository.ts
│   │   │   │   ├── [2.5K]  sanciones-compensaciones.repository.ts
│   │   │   │   ├── [2.3K]  sanciones-permisos.repository.ts
│   │   │   │   ├── [1.3K]  sanciones-sanciones.repository.ts
│   │   │   │   └── [9.6K]  sancion.repository.ts
│   │   │   ├── [3.3K]  sancion.module.ts
│   │   │   └── [4.0K]  service
│   │   │       ├── [ 14K]  falta-sancion-por-atrasos.service.ts
│   │   │       ├── [ 21K]  falta-sancion-por-ausencias.service.ts
│   │   │       ├── [ 15K]  falta-sancion-por-omisiones.service.ts
│   │   │       ├── [8.5K]  falta-sancion-por-reincidencia.service.ts
│   │   │       ├── [6.7K]  falta-sancion.service.ts
│   │   │       ├── [1.2K]  faltas-sanciones-tipo-funcionario.service.ts
│   │   │       ├── [7.3K]  sancion-asistencia.service.ts
│   │   │       ├── [ 15K]  sancion.service.ts
│   │   │       └── [2.3K]  validaciones-sanciones.service.ts

│   │   ├── [4.0K]  sincronizacion
│   │   │   ├── [4.0K]  controller
│   │   │   │   └── [1.2K]  sincronizacion.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [ 487]  unidad-organizacional-externo.dto.ts
│   │   │   │   └── [1.0K]  usuario-externo.dto.ts
│   │   │   ├── [4.0K]  service
│   │   │   │   └── [4.8K]  sincronizacion.service.ts
│   │   │   └── [ 886]  sincronizacion.module.ts
│   │   ├── [4.0K]  solicitud-salida
│   │   │   ├── [4.0K]  controller
│   │   │   │   ├── [3.5K]  documento.controller.ts
│   │   │   │   ├── [2.7K]  justificacion.controller.ts
│   │   │   │   ├── [ 585]  permiso.controller.spec.ts
│   │   │   │   ├── [3.4K]  permiso.controller.ts
│   │   │   │   └── [ 14K]  solicitud-salida.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [3.5K]  actualizar-solictud-salida.dto.ts
│   │   │   │   ├── [1.8K]  actualizar-tipo-permiso.dto.ts
│   │   │   │   ├── [ 422]  crear-justificacion.dto.ts
│   │   │   │   ├── [1.3K]  crear-respaldo-salida.dto.ts
│   │   │   │   ├── [1.7K]  crear-solicitud-salida.dto.ts
│   │   │   │   ├── [1.0K]  crear-tipo-justificacion.dto.ts
│   │   │   │   ├── [1.4K]  crear-tipo-permiso.dto.ts
│   │   │   │   ├── [ 322]  detalle-compensacion.dto.ts
│   │   │   │   ├── [ 470]  detalle-permiso.dto.ts
│   │   │   │   ├── [1.3K]  documento.dto.ts
│   │   │   │   ├── [ 609]  filtro-permisos.dto.ts
│   │   │   │   ├── [  91]  horasDinamicas.dto.ts
│   │   │   │   ├── [ 163]  observar-solicitud-salida.dto.ts
│   │   │   │   ├── [ 836]  permisos-horas.dto.ts
│   │   │   │   ├── [1.6K]  respaldo-salida.dto.ts
│   │   │   │   └── [1.8K]  solicitud-omision.dto..ts
│   │   │   ├── [4.0K]  entities
│   │   │   │   ├── [4.1K]  detalle-compensacion.entity.ts
│   │   │   │   ├── [3.7K]  detalle-solicitud-salida.entity.ts
│   │   │   │   ├── [5.6K]  documento.entity.ts
│   │   │   │   ├── [2.1K]  justificacion.entity.ts
│   │   │   │   ├── [6.0K]  permiso.entity.ts
│   │   │   │   ├── [1.8K]  permiso-justificacion.entity.ts
│   │   │   │   ├── [5.8K]  solicitud-salida.entity.ts
│   │   │   │   └── [1.6K]  usuario-solicitud-salida.entity.ts
│   │   │   ├── [4.0K]  lib
│   │   │   │   └── [ 12K]  analisis-permisos.ts
│   │   │   ├── [4.0K]  repository
│   │   │   │   ├── [5.2K]  detalle-compensacion.repository.ts
│   │   │   │   ├── [3.1K]  detalle-solicitud-salida.repository.ts
│   │   │   │   ├── [6.0K]  documento.repository.ts
│   │   │   │   ├── [2.8K]  justificacion.repository.ts
│   │   │   │   ├── [6.8K]  permiso.repository.ts
│   │   │   │   ├── [ 36K]  solicitud-salida.repository.ts
│   │   │   │   └── [5.9K]  usuario-solicitud-salida.repository.ts
│   │   │   ├── [4.0K]  service
│   │   │   │   ├── [2.1K]  detalle-compensacion.service.ts
│   │   │   │   ├── [3.6K]  detalle-solicitud-salida.service.ts
│   │   │   │   ├── [ 12K]  documento.service.ts
│   │   │   │   ├── [3.4K]  justificacion.service.ts
│   │   │   │   ├── [ 458]  permiso.service.spec.ts
│   │   │   │   ├── [7.7K]  permiso.service.ts
│   │   │   │   ├── [ 88K]  solicitud-salida.service.ts
│   │   │   │   └── [2.9K]  usuario-solicitud-salida.service.ts
│   │   │   └── [5.1K]  solicitud-salida.module.ts
│   │   └── [4.0K]  ubicaciones
│   │       ├── [4.0K]  controller
│   │       │   └── [ 924]  departamento.controller.ts
│   │       ├── [4.0K]  entity
│   │       │   ├── [1.3K]  departamento.entity.ts
│   │       │   ├── [1.2K]  municipio.entity.ts
│   │       │   └── [1.3K]  provincia.entity.ts
│   │       ├── [4.0K]  repository
│   │       │   └── [1.0K]  departamento.repository.ts
│   │       ├── [4.0K]  service
│   │       │   └── [ 679]  departamento.service.ts
│   │       └── [ 415]  ubicaciones.module.ts
│   ├── [ 973]  app.module.ts
│   ├── [4.0K]  common
│   │   ├── [4.0K]  base
│   │   │   ├── [ 308]  base-controller.ts
│   │   │   ├── [ 452]  base-exception-filter.ts
│   │   │   ├── [3.6K]  base-external-service.ts
│   │   │   ├── [2.4K]  base-repository.ts
│   │   │   └── [ 198]  base-service.ts
│   │   ├── [4.0K]  constants
│   │   │   ├── [ 320]  escalas.salariales.messages.ts
│   │   │   ├── [ 219]  generacion.token.rol.ts
│   │   │   ├── [8.3K]  index.ts
│   │   │   ├── [ 895]  permisos.messages.ts
│   │   │   ├── [4.0K]  postgres-error-codes
│   │   │   │   └── [  43]  index.ts
│   │   │   ├── [5.0K]  response-messages.ts
│   │   │   ├── [2.2K]  unidad.organizacional.messages.ts
│   │   │   └── [ 933]  unique.messages.ts
│   │   ├── [4.0K]  decorators
│   │   │   └── [ 245]  tyeorm-repository.decorator.ts
│   │   ├── [4.0K]  dto
│   │   │   ├── [1.7K]  abstract-controller.dto.ts
│   │   │   ├── [1.3K]  paginacion-query.dto.ts
│   │   │   ├── [ 175]  params-id.dto.ts
│   │   │   ├── [  95]  params-uuid.dto.ts
│   │   │   ├── [ 183]  success-response.dto.ts
│   │   │   └── [  69]  total-rows-response.dto.ts
│   │   ├── [4.0K]  entity
│   │   │   └── [1.3K]  auditoria.entity.ts
│   │   ├── [4.0K]  exceptions
│   │   │   ├── [ 283]  entity-forbidden.exception.ts
│   │   │   ├── [ 282]  entity-not-found.exception.ts
│   │   │   ├── [ 292]  entity-unauthorized.exception.ts
│   │   │   └── [ 599]  external-service.exception.ts
│   │   ├── [4.0K]  filters
│   │   │   ├── [4.1K]  exception.error.ts
│   │   │   └── [2.6K]  http-exception.filter.ts
│   │   ├── [4.0K]  interceptors
│   │   │   └── [1.5K]  query.errors.interceptor.ts
│   │   ├── [4.0K]  interfaces
│   │   │   └── [  75]  frontend.config.ts
│   │   ├── [4.0K]  lib
│   │   │   ├── [2.3K]  archivo.service.ts
│   │   │   ├── [2.5K]  cadena.service.ts
│   │   │   ├── [ 521]  cookie.service.ts
│   │   │   ├── [8.2K]  date.service.ts
│   │   │   ├── [ 990]  hash-sum.module.ts
│   │   │   ├── [4.0K]  horario-hora
│   │   │   │   └── [8.0K]  hora.service.ts
│   │   │   ├── [ 472]  number.service.ts
│   │   │   ├── [1.0K]  pdf.service.spec.ts
│   │   │   ├── [2.6K]  pdf.service.ts
│   │   │   ├── [1.2K]  text.service.spec.ts
│   │   │   ├── [2.4K]  text.service.ts
│   │   │   ├── [2.5K]  util.service.ts
│   │   │   └── [ 282]  validate-url.service.ts
│   │   ├── [4.0K]  middlewares
│   │   │   └── [ 725]  authorization.middleware.ts
│   │   ├── [4.0K]  params
│   │   │   ├── [1.3K]  index.ts
│   │   │   └── [1.3K]  index.ts.sample
│   │   ├── [4.0K]  repository
│   │   │   ├── [ 745]  custom-repository.util.ts
│   │   │   └── [1.1K]  typeorm-custom.module.ts
│   │   ├── [4.0K]  templates
│   │   │   └── [2.8K]  templates-email.service.ts
│   │   ├── [4.0K]  utils
│   │   │   └── [2.1K]  file-upload.utils.ts
│   │   └── [4.0K]  validation
│   │       ├── [1.3K]  campo-unico.ts
│   │       ├── [ 966]  correo-lista.validator.spec.ts
│   │       ├── [ 971]  correo-lista.validator.ts
│   │       ├── [1008]  fecha-formato.ts
│   │       ├── [4.0K]  i18n
│   │       │   └── [5.2K]  es.enum.ts
│   │       ├── [9.3K]  index.ts
│   │       ├── [ 966]  nombre-apellido.validator.spec.ts
│   │       ├── [ 801]  nombre-apellido.validator.ts
│   │       ├── [ 971]  nombre-usuario.ts
│   │       ├── [1.5K]  nro-documento.validator.spec.ts
│   │       ├── [1.4K]  nro-documento.validator.ts
│   │       ├── [1.0K]  nro-funcionario-carrera.ts
│   │       ├── [1.0K]  nro-libreta-servicio-militar.validator.ts
│   │       ├── [1.0K]  nro-registro-profecional.ts
│   │       └── [1.2K]  parametro-codigo.validator.ts
│   ├── [4.0K]  core
│   │   ├── [4.0K]  authentication
│   │   │   ├── [3.1K]  authentication.module.ts
│   │   │   ├── [4.0K]  controller
│   │   │   │   ├── [1.2K]  authentication.controller.spec.ts
│   │   │   │   ├── [5.0K]  authentication.controller.ts
│   │   │   │   └── [1.7K]  refreshTokens.controller.ts
│   │   │   ├── [4.0K]  decorator
│   │   │   │   └── [1.1K]  oidc-access-token.decorator.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   └── [ 493]  index.dto.ts
│   │   │   ├── [4.0K]  entity
│   │   │   │   ├── [ 540]  refreshTokens.entity.ts
│   │   │   │   └── [ 440]  session.entity.ts
│   │   │   ├── [4.0K]  guards
│   │   │   │   ├── [1.4K]  jwt-auth.guard.ts
│   │   │   │   ├── [1.0K]  local-auth.guard.ts
│   │   │   │   └── [1.1K]  oidc-auth.guard.ts
│   │   │   ├── [ 649]  oidc.client.ts
│   │   │   ├── [4.0K]  repository
│   │   │   │   └── [ 997]  refreshTokens.repository.ts
│   │   │   ├── [4.0K]  service
│   │   │   │   ├── [7.2K]  authentication.service.spec.ts
│   │   │   │   ├── [8.9K]  authentication.service.ts
│   │   │   │   └── [3.9K]  refreshTokens.service.ts
│   │   │   ├── [ 411]  session.serializer.ts
│   │   │   └── [4.0K]  strategies
│   │   │       ├── [ 838]  jwt.strategy.ts
│   │   │       ├── [ 900]  local.strategy.ts
│   │   │       └── [3.8K]  oidc.strategy.ts
│   │   ├── [4.0K]  authorization
│   │   │   ├── [1.4K]  authorization.module.ts
│   │   │   ├── [4.0K]  controller
│   │   │   │   ├── [2.9K]  authorization.controller.spec.ts
│   │   │   │   ├── [1.7K]  authorization.controller.ts
│   │   │   │   ├── [2.9K]  authorization.service.ts
│   │   │   │   ├── [2.5K]  modulo.controller.ts
│   │   │   │   └── [2.5K]  rol.controller.ts
│   │   │   ├── [4.0K]  dto
│   │   │   │   ├── [ 609]  actualizar-modulo.dto.ts
│   │   │   │   ├── [ 243]  actualizar-rol.dto.ts
│   │   │   │   ├── [ 892]  crear-modulo.dto.ts
│   │   │   │   ├── [ 238]  crear-rol.dto.ts
│   │   │   │   └── [ 240]  filtros-politicas.dto.ts
│   │   │   ├── [4.0K]  entity
│   │   │   │   ├── [1.0K]  casbin.entity.ts
│   │   │   │   ├── [1.5K]  modulo.entity.ts
│   │   │   │   ├── [1.2K]  rol.entity.ts
│   │   │   │   └── [1.6K]  usuario-rol.entity.ts
│   │   │   ├── [4.0K]  guards
│   │   │   │   ├── [1.3K]  casbin.guard.ts
│   │   │   │   └── [ 639]  rol.guard.ts
│   │   │   ├── [4.0K]  repository
│   │   │   │   ├── [3.5K]  modulo.repository.ts
│   │   │   │   ├── [2.8K]  rol.repository.ts
│   │   │   │   └── [3.7K]  usuario-rol.repository.ts
│   │   │   ├── [ 192]  rol.decorator.ts
│   │   │   ├── [ 346]  rol.enum.ts
│   │   │   └── [4.0K]  service
│   │   │       ├── [2.2K]  modulo.service.ts
│   │   │       ├── [ 865]  rol.service.spec.ts
│   │   │       └── [2.8K]  rol.service.ts
│   │   ├── [4.0K]  config
│   │   │   ├── [4.0K]  authorization
│   │   │   │   ├── [1.5K]  authorization.module.ts
│   │   │   │   ├── [ 231]  model.conf
│   │   │   │   └── [1.1K]  policy.csv
│   │   │   ├── [ 284]  config.module.ts
│   │   │   └── [4.0K]  database
│   │   │       └── [ 859]  database.module.ts
│   │   ├── [ 524]  core.module.ts
│   │   ├── [4.0K]  external-services
│   │   │   ├── [4.0K]  biometrico-agetic
│   │   │   │   ├── [ 691]  biometrico-agetic.module.ts
│   │   │   │   ├── [6.2K]  biometrico-agetic.service.ts
│   │   │   │   ├── [4.0K]  constants
│   │   │   │   │   └── [  78]  index.ts
│   │   │   │   └── [4.0K]  dto
│   │   │   │       └── [ 178]  usuario.dto.ts
│   │   │   ├── [4.0K]  biometrico-zk
│   │   │   │   ├── [ 584]  biometrico-zk.module.ts
│   │   │   │   └── [2.2K]  biometrico-zk.service.ts
│   │   │   ├── [ 800]  external.module.ts
│   │   │   ├── [4.0K]  feriadosExterno
│   │   │   │   ├── [ 706]  feriadosExterno.module.ts
│   │   │   │   └── [ 895]  feriadosExterno.service.ts
│   │   │   ├── [4.0K]  iop
│   │   │   │   ├── [4.0K]  ciudadania-digital
│   │   │   │   │   ├── [ 791]  ciudadania-digital.module.ts
│   │   │   │   │   ├── [3.1K]  ciudadania-digital.service.ts
│   │   │   │   │   └── [4.0K]  types
│   │   │   │   │       └── [ 401]  index.ts
│   │   │   │   ├── [ 406]  iop.module.ts
│   │   │   │   ├── [4.0K]  segip
│   │   │   │   │   ├── [ 631]  segip.module.ts
│   │   │   │   │   ├── [4.5K]  segip.service.spec.ts
│   │   │   │   │   └── [4.8K]  segip.service.ts
│   │   │   │   └── [4.0K]  sin
│   │   │   │       ├── [ 278]  credenciales.dto.ts
│   │   │   │       ├── [ 617]  sin.module.ts
│   │   │   │       ├── [ 568]  sin.service.spec.ts
│   │   │   │       ├── [2.5K]  sin.service.ts
│   │   │   │       └── [4.0K]  types
│   │   │   │           └── [ 186]  index.d.ts
│   │   │   ├── [4.0K]  mensajeria
│   │   │   │   ├── [1.2K]  mensajeria.module.ts
│   │   │   │   ├── [2.1K]  mensajeria.service.spec.ts
│   │   │   │   └── [2.2K]  mensajeria.service.ts
│   │   │   ├── [4.0K]  reportes
│   │   │   │   ├── [ 558]  reporteador.module.ts
│   │   │   │   └── [1.1K]  reporteador.service.ts
│   │   │   ├── [4.0K]  verificador-firma
│   │   │   │   ├── [4.0K]  types
│   │   │   │   │   └── [ 102]  index.ts
│   │   │   │   ├── [ 590]  verificador-firma.module.ts
│   │   │   │   └── [ 626]  verificador-firma.service.ts
│   │   │   └── [4.0K]  wara
│   │   │       ├── [ 540]  wara.module.ts
│   │   │       └── [1.7K]  wara.service.ts
│   │   ├── [4.0K]  logger
│   │   │   ├── [4.0K]  constants
│   │   │   │   └── [ 751]  index.ts
│   │   │   ├── [3.9K]  logger.config.ts
│   │   │   ├── [ 544]  logger.module.ts
│   │   │   ├── [1.3K]  logger.service.spec.ts
│   │   │   ├── [5.5K]  logger.service.ts
│   │   │   └── [4.0K]  tools
│   │   │       ├── [ 166]  index.ts
│   │   │       ├── [1.1K]  print-info.ts
│   │   │       ├── [1.5K]  print-logo.ts
│   │   │       ├── [1.1K]  print-routes.ts
│   │   │       ├── [3.5K]  print-sql.ts
│   │   │       └── [ 195]  util.ts
│   │   └── [4.0K]  usuario
│   │       ├── [4.0K]  controller
│   │       │   ├── [5.0K]  usuario.controller.spec.ts
│   │       │   └── [9.9K]  usuario.controller.ts
│   │       ├── [4.0K]  dto
│   │       │   ├── [ 222]  actualizar-contrasena.dto.ts
│   │       │   ├── [ 524]  actualizar-usuario.dto.ts
│   │       │   ├── [ 544]  actualizar-usuario-rol.dto.ts
│   │       │   ├── [ 346]  consultor.dto.ts
│   │       │   ├── [ 405]  crear-usuario-ciudadania.dto.ts
│   │       │   ├── [ 410]  crear-usuario-cuenta.dto.ts
│   │       │   ├── [1.0K]  crear-usuario.dto.ts
│   │       │   ├── [ 444]  filtros-usuario.dto.ts
│   │       │   ├── [1.2K]  persona.dto.ts
│   │       │   ├── [ 411]  personal.dto.ts
│   │       │   ├── [ 461]  personal-item.dto.ts
│   │       │   ├── [ 522]  recuperar-cuenta.dto.ts
│   │       │   └── [1.0K]  usuario.dto.ts
│   │       ├── [4.0K]  entity
│   │       │   ├── [2.6K]  persona.entity.ts
│   │       │   └── [5.1K]  usuario.entity.ts
│   │       ├── [4.0K]  repository
│   │       │   ├── [2.1K]  persona.repository.ts
│   │       │   └── [ 41K]  usuario.repository.ts
│   │       ├── [4.0K]  service
│   │       │   ├── [ 542]  persona.service.ts
│   │       │   ├── [ 16K]  usuario.service.spec.ts
│   │       │   └── [ 36K]  usuario.service.ts
│   │       └── [4.1K]  usuario.module.ts
│   ├── [3.8K]  main.ts
│   ├── [4.0K]  templates
│   │   └── [ 154]  default.html
│   └── [4.0K]  types
│       └── [ 954]  index.d.ts
├── [4.0K]  test
│   ├── [ 704]  app.e2e-spec.ts
│   └── [ 183]  jest-e2e.json
├── [  97]  tsconfig.build.json
├── [ 525]  tsconfig.json
└── [1.1K]  UPDATE.md
```
