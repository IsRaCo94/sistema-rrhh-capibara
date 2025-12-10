-- Permitir valores nulos en id_escala_salarial temporalmente
ALTER TABLE gestiones.puestos ALTER COLUMN id_escala_salarial DROP NOT NULL;
