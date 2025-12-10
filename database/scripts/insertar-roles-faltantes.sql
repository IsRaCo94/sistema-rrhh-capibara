-- Script para insertar roles manualmente si no existen

-- Primero, verificar qué roles existen
SELECT id, rol, nombre, estado FROM rol ORDER BY id;

-- Si faltan roles, ejecutar los siguientes INSERT
-- (Ajusta los IDs según corresponda)

-- Insertar rol ADMINISTRADOR si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'ADMINISTRADOR', 'Administrador', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'ADMINISTRADOR');

-- Insertar rol RECURSOS_HUMANOS si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'RECURSOS_HUMANOS', 'Recursos Humanos', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'RECURSOS_HUMANOS');

-- Insertar rol USUARIO si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'USUARIO', 'Usuario', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'USUARIO');

-- Insertar rol TECNICO si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'TECNICO', 'Técnico', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'TECNICO');

-- Insertar rol INMEDIATO_SUPERIOR si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'INMEDIATO_SUPERIOR', 'Inmediato Superior', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'INMEDIATO_SUPERIOR');

-- Insertar rol SUPERIOR_JERARQUICO si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'SUPERIOR_JERARQUICO', 'Superior Jerárquico', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'SUPERIOR_JERARQUICO');

-- Insertar rol REVISOR si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'REVISOR', 'Revisor', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'REVISOR');

-- Insertar rol DIRECTOR si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'DIRECTOR', 'Director', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'DIRECTOR');

-- Insertar rol CIUDADANO_DIGITAL si no existe
INSERT INTO rol (rol, nombre, estado, transaccion, usuario_creacion, fecha_creacion)
SELECT 'CIUDADANO_DIGITAL', 'Ciudadano Digital', 'ACTIVO', 'SEMILLA', '1', NOW()
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE rol = 'CIUDADANO_DIGITAL');

-- Verificar que se insertaron correctamente
SELECT id, rol, nombre, estado FROM rol ORDER BY id;
