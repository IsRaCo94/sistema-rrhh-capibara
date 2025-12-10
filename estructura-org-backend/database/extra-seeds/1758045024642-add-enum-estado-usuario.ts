// src/migrations/AddNuevoUsuarioEstado.ts
import { MigrationInterface, QueryRunner } from 'typeorm'

export class AddNuevoUsuarioEstado1758045024642 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Verificar si la tabla usuarios existe
    const tableExists = await queryRunner.hasTable(
      `${process.env.DB_SCHEMA_USUARIOS}.usuarios`
    )
    if (!tableExists) {
      throw new Error(
        `La tabla ${process.env.DB_SCHEMA_USUARIOS}.usuarios no existe.`
      )
    }

    // 2. Obtener la restricción de forma más específica
    const constraintQuery = `
      SELECT conname, pg_get_constraintdef(oid) as definition
      FROM pg_constraint 
      WHERE conrelid = '${process.env.DB_SCHEMA_USUARIOS}.usuarios'::regclass 
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%_estado%'
    `

    const constraints = await queryRunner.query(constraintQuery)

    if (constraints.length === 0) {
      throw new Error(
        'No se encontraron restricciones para el atributo _estado.'
      )
    }

    // 3. Usar la primera restricción encontrada
    const constraintName = constraints[0].conname

    // 4. Modificar todos los eliminados para no generar errores con la nueva restriccion.
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_USUARIOS}.usuarios
      SET _estado = 'INACTIVO' WHERE _estado = 'ELIMINADO';
    `)

    // 5. Borrar la restriccion 'chk_usuario_estado' existente.
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_USUARIOS}.usuarios 
      DROP CONSTRAINT "${constraintName}"
    `)

    // 6. Crear la restriccion 'chk_usuario_estado' con los nuevos estados.
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_USUARIOS}.usuarios 
      ADD CONSTRAINT chk_usuario_estado 
      CHECK (
        (_estado)::text = ANY (
          ARRAY[
            ('ACTIVO'::character varying)::text, 
            ('INACTIVO'::character varying)::text, 
            ('CREADO'::character varying)::text, 
            ('PENDIENTE'::character varying)::text,
            ('NUEVO_USUARIO'::character varying)::text
          ]
        )
      )
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
