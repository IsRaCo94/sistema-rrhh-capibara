<div align="center">
  <div>
    <img src="docs/imagenes/wara-logo.png" />
  </div>
  <div>
    <a href="./">
      <img
        src="https://img.shields.io/badge/version-1.4.7_rc-blue"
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

# Sistema de Organigramas - Wara

## Funcionalidades

- Administración de usurios y roles
- Administración de datos de entidad
- Administración de escalas salariales
- Administración de niveles
- Administración de organigramas
- Administración de unidades organizacionales
- Administración de puestos
- Generación de token para servicios de sincronización
- Autorización (Roles, Módulos, Usuarios, Permisos)
- Paramétricas
- Proveedores de:
  - Logger
  - Reportes
  - Manejo de errores

## Tecnologías

| Nombre      | Descripción                                                       | Sitio Web                  |
| ----------- | ----------------------------------------------------------------- | -------------------------- |
| NestJS      | Framework de Node.js con TypeScript para aplicaciones escalables. | https://nestjs.com         |
| Jest        | Framework de prueba de JavaScript de fácil uso.                   | https://jestjs.io          |
| Passport.js | Middleware de autenticación para Node.js.                         | http://www.passportjs.org  |
| OpenAPI     | Estándar de descripción de API para documentación.                | https://www.openapis.org   |
| TypeORM     | ORM para TypeScript y JavaScript para bases de datos.             | https://typeorm.io         |
| PinoJs      | Registro eficiente para aplicaciones Node.js.                     | https://getpino.io         |
| Casbin      | Biblioteca de control de acceso flexible.                         | https://casbin.org         |
| PostgreSQL  | Sistema de gestión de bases de datos relacional.                  | https://www.postgresql.org |
| Docker      | Plataforma de contenedorización para empaquetar aplicaciones.     | https://www.docker.com     |

## Recursos, herramientas y servicios externos

| Componente            | Descripción                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Ciudadania Digital v3 | Servicio para el registro de usuarios e inicio de sesión en el sistema a través de la plataforma de Ciudadanía Digital |

## Documentación

Documentación relacionada con el proyecto:

1. [Instalación y Configuración](INSTALL.md)
2. [Arquitectura](/docs/arquitectura.md)
3. [Documentación de APIS](/docs/openapi.yaml)
4. [Documentación de Permisos](/docs/permisos.md)

## Comandos útiles

1. Crea la base de datos desde cero (con docker)

   ```bash
   $ npm run db:create
   ```

2. Generación del diagrama ERD (deshabilitado hasta tener soporte para TypeOrm 0.3)


   ```bash
   $ npm run db:diagram
   ```

3. Generación de documentación

   ```bash
   $ npm run compodoc
   ```

## Changelog

1. Generar tag y archivo CHANGELOG. `patch (0.0.x) | minor (0.x.0) | major (x.0.0)`

   ```bash
   $ npm run release -- --release-as patch
   ```

2. Guardar los tags generados

   ```bash
   $ git push --follow-tags origin master
   ```

## Colaboradores

- wflores@agetic.gob.bo
- jorge.mendoza@agetic.gob.bo
- alexander.bautista@agetic.gob.bo
- veronica.tancara@agetic.gob.bo
- carlos.montano@agetic.gob.bo
- wilson.vargas@agetic.gob.bo
- brayan.aguilar@agetic.gob.bo

## Licencia

[LGP-Bolivia](LICENSE).

## Información de contacto

- contacto@agetic.gob.bo
