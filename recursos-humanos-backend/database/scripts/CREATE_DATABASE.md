# Crear base de datos

Ejemplo si la base de datos es `database_db`.

## Prerequisitos:

Para entornos de desarrollo con docker

- Crear una instancia de postgres

```bash
docker run --name pg14 -e POSTGRES_PASSWORD=postgres -d -p 5432:5432 postgres:14.2
```

Para entornos de producción se recomienda instalar PostgreSQL sin docker. Ver [PostgreSQL Downloads](https://www.postgresql.org/download/)

## Crear base de datos de forma automática con docker

- `host: localhost`
- `port: 5432`
- `user: postgres`
- `pass: postgres`

Desde la carpeta: `~/recursos-humanos-backend/database/scripts` ejecuta el siguiente comando:

Ejemplo 1: bash create-database.sh <dockerContainer> <dbname>

```bash
bash create-database.sh pg14 database_db
```

Ejemplo 2: bash create-database.sh <dockerContainer> <dbname> <host> <port> <user> <pass>

```bash
bash create-database.sh pg14 database_db localhost 5432 postgres postgres
```

## Crear base de datos manualmente

Conectarse a la consola de postgres

```bash
$ psql -U postgres
```

Eliminar la base actual si existe

```sql
$ DROP DATABASE IF EXISTS database_db;
```

Crear la nueva base

```sql
$ CREATE DATABASE database_db ENCODING 'UTF-8';
```

Conectarse a la nueva base

```sql
$ \c database_db
```

Crear los esquemas correspondientes

```sql
$ CREATE SCHEMA usuarios;
$ CREATE SCHEMA gestiones;
$ CREATE SCHEMA documentos;
$ CREATE SCHEMA asistencias;
$ CREATE SCHEMA aprobaciones;
$ CREATE SCHEMA parametricas;
$ CREATE SCHEMA solicitudes_salidas;
```

Salir del editor psql

```sql
$ \q
```
