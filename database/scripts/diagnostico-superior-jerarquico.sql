-- ============================================================================
-- Script de Diagnóstico y Solución
-- Error: "Su superior jerárquico no tiene asignado el rol o puesto correspondiente"
-- ============================================================================

-- ============================================================================
-- PARTE 1: DIAGNÓSTICO
-- ============================================================================

-- 1. Verificar usuarios con rol SUPERIOR_JERARQUICO o DIRECTOR activos
SELECT 
    u.id as usuario_id,
    CONCAT(p.nombres, ' ', p.primer_apellido, ' ', COALESCE(p.segundo_apellido, '')) as nombre_completo,
    r.rol,
    ur.estado as estado_usuario_rol,
    ap.estado as estado_asignacion,
    pu.nombre as puesto,
    uo.nombre as unidad_organizacional,
    uo.id as id_unidad_organizacional,
    uo.id_organismo_padre
FROM usuario u
INNER JOIN persona p ON u.id_persona = p.id
INNER JOIN usuario_rol ur ON u.id = ur.id_usuario
INNER JOIN rol r ON ur.id_rol = r.id
LEFT JOIN asignacion_puesto ap ON u.id = ap.id_usuario AND ap.estado = 'ACTIVO'
LEFT JOIN puesto pu ON ap.id_puesto = pu.id
LEFT JOIN unidad_organizacional uo ON pu.id_unidad_organizacional = uo.id
WHERE r.rol IN ('SUPERIOR_JERARQUICO', 'DIRECTOR')
  AND u.estado = 'ACTIVO'
ORDER BY uo.nombre, p.nombres;

-- 2. Verificar unidades organizacionales sin superior jerárquico
SELECT 
    uo.id,
    uo.nombre as unidad_organizacional,
    uo.nivel,
    uo.id_organismo_padre,
    uo_padre.nombre as unidad_padre,
    COUNT(DISTINCT ap.id) as total_asignaciones,
    COUNT(DISTINCT CASE 
        WHEN r.rol IN ('SUPERIOR_JERARQUICO', 'DIRECTOR') 
        THEN ap.id 
    END) as asignaciones_con_superior
FROM unidad_organizacional uo
LEFT JOIN unidad_organizacional uo_padre ON uo.id_organismo_padre = uo_padre.id
LEFT JOIN puesto pu ON uo.id = pu.id_unidad_organizacional
LEFT JOIN asignacion_puesto ap ON pu.id = ap.id_puesto AND ap.estado = 'ACTIVO'
LEFT JOIN usuario_rol ur ON ap.id_usuario_rol = ur.id
LEFT JOIN rol r ON ur.id_rol = r.id
WHERE uo.estado = 'ACTIVO'
GROUP BY uo.id, uo.nombre, uo.nivel, uo.id_organismo_padre, uo_padre.nombre
HAVING asignaciones_con_superior = 0
ORDER BY uo.nivel, uo.nombre;

-- 3. Verificar la estructura jerárquica de una unidad específica
-- (Reemplaza 'ID_UNIDAD_AQUI' con el ID de la unidad que quieres verificar)
WITH RECURSIVE jerarquia AS (
    -- Caso base: unidad inicial
    SELECT 
        id,
        nombre,
        nivel,
        id_organismo_padre,
        0 as nivel_jerarquia
    FROM unidad_organizacional
    WHERE id = 'ID_UNIDAD_AQUI'  -- REEMPLAZAR CON EL ID DE LA UNIDAD
    
    UNION ALL
    
    -- Caso recursivo: unidades padre
    SELECT 
        uo.id,
        uo.nombre,
        uo.nivel,
        uo.id_organismo_padre,
        j.nivel_jerarquia + 1
    FROM unidad_organizacional uo
    INNER JOIN jerarquia j ON uo.id = j.id_organismo_padre
)
SELECT 
    j.nivel_jerarquia,
    j.id,
    j.nombre as unidad_organizacional,
    j.nivel,
    COUNT(DISTINCT ap.id) as total_asignaciones,
    COUNT(DISTINCT CASE 
        WHEN r.rol IN ('SUPERIOR_JERARQUICO', 'DIRECTOR') 
        THEN ap.id 
    END) as asignaciones_con_superior,
    GROUP_CONCAT(
        DISTINCT CONCAT(p.nombres, ' ', p.primer_apellido, ' (', r.rol, ')')
        SEPARATOR ', '
    ) as superiores
FROM jerarquia j
LEFT JOIN puesto pu ON j.id = pu.id_unidad_organizacional
LEFT JOIN asignacion_puesto ap ON pu.id = ap.id_puesto AND ap.estado = 'ACTIVO'
LEFT JOIN usuario u ON ap.id_usuario = u.id AND u.estado = 'ACTIVO'
LEFT JOIN persona p ON u.id_persona = p.id
LEFT JOIN usuario_rol ur ON ap.id_usuario_rol = ur.id AND ur.estado = 'ACTIVO'
LEFT JOIN rol r ON ur.id_rol = r.id AND r.rol IN ('SUPERIOR_JERARQUICO', 'DIRECTOR')
GROUP BY j.nivel_jerarquia, j.id, j.nombre, j.nivel
ORDER BY j.nivel_jerarquia;

-- 4. Verificar usuarios sin superior jerárquico
SELECT 
    u.id as usuario_id,
    CONCAT(p.nombres, ' ', p.primer_apellido, ' ', COALESCE(p.segundo_apellido, '')) as nombre_completo,
    pu.nombre as puesto,
    uo.nombre as unidad_organizacional,
    uo.id as id_unidad_organizacional
FROM usuario u
INNER JOIN persona p ON u.id_persona = p.id
INNER JOIN asignacion_puesto ap ON u.id = ap.id_usuario AND ap.estado = 'ACTIVO'
INNER JOIN puesto pu ON ap.id_puesto = pu.id
INNER JOIN unidad_organizacional uo ON pu.id_unidad_organizacional = uo.id
WHERE u.estado = 'ACTIVO'
  AND NOT EXISTS (
      -- Verificar si existe un superior en la misma unidad
      SELECT 1
      FROM asignacion_puesto ap2
      INNER JOIN puesto pu2 ON ap2.id_puesto = pu2.id
      INNER JOIN usuario_rol ur2 ON ap2.id_usuario_rol = ur2.id
      INNER JOIN rol r2 ON ur2.id_rol = r2.id
      WHERE pu2.id_unidad_organizacional = uo.id
        AND r2.rol IN ('SUPERIOR_JERARQUICO', 'DIRECTOR')
        AND ap2.estado = 'ACTIVO'
        AND ur2.estado = 'ACTIVO'
        AND ap2.id_usuario != u.id
  )
ORDER BY uo.nombre, p.nombres;

-- ============================================================================
-- PARTE 2: SOLUCIÓN
-- ============================================================================

-- OPCIÓN 1: Asignar rol SUPERIOR_JERARQUICO a un usuario existente
-- Pasos:
-- 1. Identificar el usuario al que quieres asignar el rol
-- 2. Obtener el ID del rol SUPERIOR_JERARQUICO
-- 3. Crear el usuario_rol
-- 4. Actualizar la asignación del puesto

-- Paso 1: Buscar usuario por número de documento
SELECT 
    u.id as usuario_id,
    CONCAT(p.nombres, ' ', p.primer_apellido, ' ', COALESCE(p.segundo_apellido, '')) as nombre_completo,
    p.numero_documento,
    pu.nombre as puesto,
    uo.nombre as unidad_organizacional,
    ap.id as asignacion_puesto_id
FROM usuario u
INNER JOIN persona p ON u.id_persona = p.id
LEFT JOIN asignacion_puesto ap ON u.id = ap.id_usuario AND ap.estado = 'ACTIVO'
LEFT JOIN puesto pu ON ap.id_puesto = pu.id
LEFT JOIN unidad_organizacional uo ON pu.id_unidad_organizacional = uo.id
WHERE p.numero_documento = 'NUMERO_DOCUMENTO_AQUI'  -- REEMPLAZAR
  AND u.estado = 'ACTIVO';

-- Paso 2: Obtener el ID del rol SUPERIOR_JERARQUICO
SELECT id, rol FROM rol WHERE rol = 'SUPERIOR_JERARQUICO';

-- Paso 3: Crear el usuario_rol (EJECUTAR SOLO SI NO EXISTE)
-- IMPORTANTE: Reemplazar los valores entre comillas simples
/*
INSERT INTO usuario_rol (id_usuario, id_rol, estado, usuario_creacion, fecha_creacion)
VALUES (
    'ID_USUARIO_AQUI',           -- ID del usuario (del Paso 1)
    'ID_ROL_SUPERIOR_JERARQUICO', -- ID del rol (del Paso 2)
    'ACTIVO',
    'ADMIN',
    NOW()
);
*/

-- Paso 4: Obtener el ID del usuario_rol recién creado
SELECT id, id_usuario, id_rol, estado 
FROM usuario_rol 
WHERE id_usuario = 'ID_USUARIO_AQUI'  -- REEMPLAZAR
  AND id_rol = 'ID_ROL_SUPERIOR_JERARQUICO'  -- REEMPLAZAR
ORDER BY fecha_creacion DESC 
LIMIT 1;

-- Paso 5: Actualizar la asignación del puesto con el nuevo usuario_rol
/*
UPDATE asignacion_puesto 
SET id_usuario_rol = 'ID_USUARIO_ROL_RECIEN_CREADO',  -- REEMPLAZAR
    usuario_modificacion = 'ADMIN',
    fecha_modificacion = NOW()
WHERE id = 'ID_ASIGNACION_PUESTO_AQUI'  -- REEMPLAZAR (del Paso 1)
  AND estado = 'ACTIVO';
*/

-- ============================================================================
-- OPCIÓN 2: Asignar rol DIRECTOR a un usuario existente
-- (Similar a la Opción 1, pero usando el rol DIRECTOR)
-- ============================================================================

-- Obtener el ID del rol DIRECTOR
SELECT id, rol FROM rol WHERE rol = 'DIRECTOR';

-- Crear el usuario_rol para DIRECTOR (EJECUTAR SOLO SI NO EXISTE)
/*
INSERT INTO usuario_rol (id_usuario, id_rol, estado, usuario_creacion, fecha_creacion)
VALUES (
    'ID_USUARIO_AQUI',     -- ID del usuario
    'ID_ROL_DIRECTOR',     -- ID del rol DIRECTOR
    'ACTIVO',
    'ADMIN',
    NOW()
);
*/

-- ============================================================================
-- OPCIÓN 3: Verificar y corregir asignaciones inactivas
-- ============================================================================

-- Buscar asignaciones de puestos inactivas de usuarios con rol superior
SELECT 
    ap.id as asignacion_id,
    u.id as usuario_id,
    CONCAT(p.nombres, ' ', p.primer_apellido, ' ', COALESCE(p.segundo_apellido, '')) as nombre_completo,
    r.rol,
    ap.estado as estado_asignacion,
    ap.fecha_fin,
    pu.nombre as puesto,
    uo.nombre as unidad_organizacional
FROM asignacion_puesto ap
INNER JOIN usuario u ON ap.id_usuario = u.id
INNER JOIN persona p ON u.id_persona = p.id
INNER JOIN usuario_rol ur ON ap.id_usuario_rol = ur.id
INNER JOIN rol r ON ur.id_rol = r.id
INNER JOIN puesto pu ON ap.id_puesto = pu.id
INNER JOIN unidad_organizacional uo ON pu.id_unidad_organizacional = uo.id
WHERE r.rol IN ('SUPERIOR_JERARQUICO', 'DIRECTOR')
  AND ap.estado != 'ACTIVO'
  AND u.estado = 'ACTIVO'
ORDER BY ap.fecha_modificacion DESC;

-- Activar una asignación inactiva (SOLO SI ES NECESARIO)
/*
UPDATE asignacion_puesto 
SET estado = 'ACTIVO',
    fecha_fin = NULL,
    usuario_modificacion = 'ADMIN',
    fecha_modificacion = NOW()
WHERE id = 'ID_ASIGNACION_PUESTO_AQUI'  -- REEMPLAZAR
  AND estado != 'ACTIVO';
*/

-- ============================================================================
-- VERIFICACIÓN FINAL
-- ============================================================================

-- Verificar que la solución funcionó
-- Ejecutar nuevamente la consulta 1 para ver los cambios
SELECT 
    u.id as usuario_id,
    CONCAT(p.nombres, ' ', p.primer_apellido, ' ', COALESCE(p.segundo_apellido, '')) as nombre_completo,
    r.rol,
    ur.estado as estado_usuario_rol,
    ap.estado as estado_asignacion,
    pu.nombre as puesto,
    uo.nombre as unidad_organizacional
FROM usuario u
INNER JOIN persona p ON u.id_persona = p.id
INNER JOIN usuario_rol ur ON u.id = ur.id_usuario
INNER JOIN rol r ON ur.id_rol = r.id
LEFT JOIN asignacion_puesto ap ON u.id = ap.id_usuario AND ap.estado = 'ACTIVO'
LEFT JOIN puesto pu ON ap.id_puesto = pu.id
LEFT JOIN unidad_organizacional uo ON pu.id_unidad_organizacional = uo.id
WHERE r.rol IN ('SUPERIOR_JERARQUICO', 'DIRECTOR')
  AND u.estado = 'ACTIVO'
ORDER BY uo.nombre, p.nombres;
