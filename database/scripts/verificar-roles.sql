-- Script para verificar los roles en la base de datos

-- Ver todos los roles
SELECT 
    id,
    rol,
    nombre,
    estado
FROM rol
ORDER BY id;

-- Contar roles por estado
SELECT 
    estado,
    COUNT(*) as cantidad
FROM rol
GROUP BY estado;

-- Ver roles activos
SELECT 
    id,
    rol,
    nombre,
    estado
FROM rol
WHERE estado = 'ACTIVO'
ORDER BY nombre;
