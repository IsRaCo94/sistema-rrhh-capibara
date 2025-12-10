-- Script para agregar permisos faltantes de Casbin
-- Ejecutar este script directamente en la base de datos

-- Agregar permisos GET para /api/permisos/tipos-de-permisos
INSERT INTO authorization.casbin_rule (ptype, v0, v1, v2)
VALUES 
  ('p', 'INMEDIATO_SUPERIOR', '/api/permisos/tipos-de-permisos', 'GET'),
  ('p', 'SUPERIOR_JERARQUICO', '/api/permisos/tipos-de-permisos', 'GET'),
  ('p', 'DIRECTOR', '/api/permisos/tipos-de-permisos', 'GET')
ON CONFLICT DO NOTHING;

-- Agregar permisos GET para /api/permisos/cantidad-notificacion-rol
INSERT INTO authorization.casbin_rule (ptype, v0, v1, v2)
VALUES 
  ('p', 'RECURSOS_HUMANOS', '/api/permisos/cantidad-notificacion-rol', 'GET'),
  ('p', 'USUARIO', '/api/permisos/cantidad-notificacion-rol', 'GET'),
  ('p', 'DIRECTOR', '/api/permisos/cantidad-notificacion-rol', 'GET'),
  ('p', 'INMEDIATO_SUPERIOR', '/api/permisos/cantidad-notificacion-rol', 'GET'),
  ('p', 'SUPERIOR_JERARQUICO', '/api/permisos/cantidad-notificacion-rol', 'GET'),
  ('p', 'REVISOR', '/api/permisos/cantidad-notificacion-rol', 'GET')
ON CONFLICT DO NOTHING;

-- Agregar permisos GET para /api/permisos (ya deberían existir pero por si acaso)
INSERT INTO authorization.casbin_rule (ptype, v0, v1, v2)
VALUES 
  ('p', 'INMEDIATO_SUPERIOR', '/api/permisos', 'GET'),
  ('p', 'SUPERIOR_JERARQUICO', '/api/permisos', 'GET'),
  ('p', 'DIRECTOR', '/api/permisos', 'GET')
ON CONFLICT DO NOTHING;

-- Verificar los permisos insertados
SELECT * FROM authorization.casbin_rule 
WHERE v1 IN ('/api/permisos/tipos-de-permisos', '/api/permisos/cantidad-notificacion-rol', '/api/permisos')
  AND v0 IN ('INMEDIATO_SUPERIOR', 'SUPERIOR_JERARQUICO', 'DIRECTOR', 'RECURSOS_HUMANOS', 'USUARIO', 'REVISOR')
ORDER BY v1, v0;
