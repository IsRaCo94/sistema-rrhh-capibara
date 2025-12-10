// src/migrations/AddNuevoUsuarioEstado.ts
import { MigrationInterface, QueryRunner } from 'typeorm'

export class AddNuevoUsuarioEstado1749569127079 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.hasTable('usuarios.usuarios')
    if (!tableExists) {
      throw new Error('La tabla usuarios.usuarios no existe')
    }

    // 2. Obtener la restricción de forma más específica
    const constraintQuery = `
      SELECT conname, pg_get_constraintdef(oid) as definition
      FROM pg_constraint 
      WHERE conrelid = 'usuarios.usuarios'::regclass 
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%_estado%'
    `

    const constraints = await queryRunner.query(constraintQuery)

    if (constraints.length === 0) {
      throw new Error('No se encontraron restricciones CHECK para _estado')
    }

    // 3. Usar la primera restricción encontrada (puedes ajustar según necesidad)
    const constraintName = constraints[0].conname

    await queryRunner.query(`
      ALTER TABLE usuarios.usuarios 
      DROP CONSTRAINT "${constraintName}"
    `)

    await queryRunner.query(`
      ALTER TABLE usuarios.usuarios 
      ADD CONSTRAINT chk_usuario_estado 
      CHECK ((_estado)::text = ANY (ARRAY[
        ('ACTIVO'::character varying)::text, 
        ('INACTIVO'::character varying)::text, 
        ('CREADO'::character varying)::text, 
        ('PENDIENTE'::character varying)::text,
        ('NUEVO_USUARIO'::character varying)::text,
        ('ELIMINADO'::character varying)::text
      ]))
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
