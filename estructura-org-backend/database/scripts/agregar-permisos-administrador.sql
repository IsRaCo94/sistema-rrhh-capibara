-- Script para agregar permisos de Casbin para el rol ADMINISTRADOR
-- Ejecutar este script en la base de datos de estructura-organizacional

-- Permisos para Parámetros
INSERT INTO usuarios.casbin_rule (ptype, v0, v1, v2, v3) VALUES
('p', 'ADMINISTRADOR', '/api/parametros', 'GET', 'backend'),
('p', 'ADMINISTRADOR', '/api/parametros', 'POST', 'backend'),
('p', 'ADMINISTRADOR', '/api/parametros/:id', 'PATCH', 'backend'),
('p', 'ADMINISTRADOR', '/api/parametros/:id/activacion', 'PATCH', 'backend'),
('p', 'ADMINISTRADOR', '/api/parametros/:id/inactivacion', 'PATCH', 'backend'),
('p', 'ADMINISTRADOR', '/api/parametros/:grupo/listado', 'GET', 'backend');

-- Permisos para Módulos
INSERT INTO usuarios.casbin_rule (ptype, v0, v1, v2, v3) VALUES
('p', 'ADMINISTRADOR', '/api/autorizacion/modulos', 'GET', 'backend');

-- Permisos para Políticas
INSERT INTO usuarios.casbin_rule (ptype, v0, v1, v2, v3) VALUES
('p', 'ADMINISTRADOR', '/api/autorizacion/politicas', 'GET', 'backend');

-- Permisos para Roles
INSERT INTO usuarios.casbin_rule (ptype, v0, v1, v2, v3) VALUES
('p', 'ADMINISTRADOR', '/api/autorizacion/roles', 'GET', 'backend'),
('p', 'ADMINISTRADOR', '/api/autorizacion/roles', 'POST', 'backend'),
('p', 'ADMINISTRADOR', '/api/autorizacion/roles/todos', 'GET', 'backend'),
('p', 'ADMINISTRADOR', '/api/autorizacion/roles/:id', 'PATCH', 'backend'),
('p', 'ADMINISTRADOR', '/api/autorizacion/roles/:id/activacion', 'PATCH', 'backend'),
('p', 'ADMINISTRADOR', '/api/autorizacion/roles/:id/inactivacion', 'PATCH', 'backend');

-- Verificar que los permisos se agregaron correctamente
SELECT * FROM usuarios.casbin_rule WHERE v0 = 'ADMINISTRADOR' ORDER BY v1;
