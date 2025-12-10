<div align="center">
  <div>
    <img src="docs/imagenes/capibara-logo.png" />
  </div>
  <div style="margin-top: 8px">
    <a href="./">
      <img
        src="https://img.shields.io/badge/version-1.41.0_rc-blue"
        alt="Versión"
      />
    </a>
    <a href="./">
      <img
        src="https://img.shields.io/badge/type-TypeScript-green"
        alt="Versión"
      />
    </a>
    <a href="./LICENSE">
      <img
        src="https://img.shields.io/static/v1?label=license&message=LPG%20-%20Bolivia&color=green"
        alt="Licencia: LPG - Bolivia"
      />
    </a>
  </div>
</div>

# Sistema de Recursos Humanos - Capibara

## Funcionalidades

| Módulo        | Submódulo                  | Funcionalidad                                                                       |
| ------------- | -------------------------- | ----------------------------------------------------------------------------------- |
| Principal     | Inicio                     | Vista general del sistema con accesos rápidos y resúmenes operativos.               |
|               | Perfil                     | Visualización y edición de información personal y credenciales del usuario actual.  |
| Configuración | Entidad                    | Visualización de los datos institucionales básicos (nombre, sigla, logo, etc.).     |
|               | Gestiones                  | Gestión de los ciclos administrativos o periodos de gestión anuales.                |
|               | Feriados                   | Registro de días feriados no laborables a nivel institucional o nacional.           |
|               | Permisos                   | Definición de tipos de permisos que pueden solicitar los funcionarios.              |
|               | Justificaciones            | Tipos de justificaciones válidas para faltas o marcados irregulares.                |
|               | Periodos Cierre Asistencia | Configuración de fechas límite para validación o modificación de asistencias.       |
|               | Periodos Cierre Refrigerio | Configuración de fechas límite para la gestión de refrigerios.                      |
| Personal      | Personal                   | Registro, edición y consulta de datos del personal de la institución.               |
| Permisos      | Aprobados                  | Consulta de permisos previamente aprobados por el responsable correspondiente.      |
|               | Aprobación de Omisiones    | Revisión y autorización de solicitudes por omisiones de marcados.                   |
| Horarios      | Horarios                   | Definición de horarios laborales según tipo de personal o unidad.                   |
|               | Asignaciones               | Asignación de horarios a funcionarios o grupos específicos.                         |
| Asistencias   | Asistencias                | Visualización de registros de entradas y salidas del personal.                      |
|               | Respaldos de Salida        | Registro y validación de documentos o razones para salidas justificadas.            |
| Reportes      | Consolidado de Asistencias | Generación de informes globales sobre asistencia del personal.                      |
|               | Boletas de Salidas y Otros | Generación de reportes de permisos, salidas y otras ausencias justificadas.         |
|               | Refrigerios                | Generación de reportes y control sobre la asignación de refrigerios.                |
|               | Estructura Organizacional  | Generación de reportesjerárquica de unidades y dependencias institucionales.        |
|               | Personal de la Institución | Generación reporte detallado del personal activo por unidad organizacional o cargo. |

## Tecnologías

| Tecnología | Descripción                                                                                                           |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| NestJS     | Es una framework para crear aplicaciones web en Node.js de manera eficiente y escalable.                              |
| Jest       | Framework para pruebas de Javascript enfocado en la simplicidad.                                                      |
| Passport   | Autenticiacion sencilla y discreta para Node.js.                                                                      |
| OpenApi    | Estandar para describir APIs HTTP.                                                                                    |
| TypeORM    | Framework para el mapeo objeto relacional.                                                                            |
| PinoJs     | Framework para la generacion de logs.                                                                                 |
| Casbin     | Librería para el control de acceso a través de la autorización.                                                       |
| Postgresql | Sistema de administración de base de datos.                                                                           |
| Docker     | Plataforma diseñada para ayudar a los desarrolladores a construír, compartir y ejecutar aplicaciones en contenedores. |

## Recursos, herramientas y servicios externos

| Componente                               | Descripción                                                                                                    |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Ciudadania Digital v3                    | Servicio para la autenticación de un usuario en el sistema a través de la plataforma de Ciudadanía Digital.    |
| Reporteador Carbone                      | Servicio para la creación de reportes en formato pdf y formato csv.                                            |
| Reporteador Wkhtmltopdf                  | Servicio para la creación de reportes en formato pdf.                                                          |
| Verificar documento firmado digitalmente | Servicio para la verificación de firma digital en archivos con extensión pdf.                                  |
| Sincronización de organigrama            | Servicio para la sincronización de organigramas en el Sistema Capibara a través del Sistema Wara.              |
| Lectores Biométricos Agetic              | Servicio para el registro de huellas y recuperación de marcaciones de asistencia desde dispositivos AGETIC.    |
| Componente de Comunicación Zkteco        | Servicio para la captura de huellas dactilares y lectura de marcaciones desde dispositivos biométricos ZKTeco. |
| Mensajería                               | Servicio para el envío de correos electronicos.                                                                |
| Servicio externo para Feriados           | Servicio para la obtención de los feriados nacionales y mundiales.                                             |

## Documentación

1. [Manual de instalación](INSTALL.md)
1. [Manual de actualización](UPDATE.md)
1. [Arquitectura](docs/ARQUITECTURA.md)
1. [Estructura de directorios](docs/ESTRUCTURA_DIRECTORIOS.md)
1. [Documentacion de APIS](docs/openapi.yaml)
1. [Protocolo mecamismo de autenticación](docs/PROTOCOLO_AUTENTICACION.md)
1. [Roles y permisos](docs/PERMISOS.md)
1. [Rutas](docs/RUTAS.md)
1. [Diagrama de Secuencias](docs/diagrama-secuencia/README.md)
1. [Diagrama C4](docs/diagramas-C4/README.md)

## Colaboradores

- wflores@agetic.gob.bo
- jorge.mendoza@agetic.gob.bo
- alexander.bautista@agetic.gob.bo
- veronica.tancara@agetic.gob.bo
- carlos.montano@agetic.gob.bo
- brayan.aguilar@agetic.gob.bo
- wilson.vargas@agetic.gob.bo
- jhesid.lazo@agetic.gob.bo
- carlos.sullaez@agetic.gob.bo
- eber.quenta@agetic.gob.bo
- german.limachi@agetic.gob.bo

## Licencia

[LGP-Bolivia](LICENSE).

## Información de contacto

- contacto@agetic.gob.bo
