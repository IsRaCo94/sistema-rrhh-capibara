-- eliminamos la base actual (si existe)
DROP DATABASE IF EXISTS estructura_db;

-- creamos la nueva base
CREATE DATABASE estructura_db ENCODING 'UTF-8';

-- configuramos la zona horaria (solo es necesario si utilizamos docker)
ALTER ROLE postgres SET TIMEZONE TO 'America/La_Paz';

-- nos conectamos a la nueva base
\c estructura_db;

-- creamos los esquemas correspondientes
CREATE SCHEMA proyecto;
CREATE SCHEMA usuarios;
CREATE SCHEMA parametricas;
CREATE SCHEMA administracion;
