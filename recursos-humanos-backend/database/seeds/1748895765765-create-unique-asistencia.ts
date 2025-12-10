import { MigrationInterface, QueryRunner } from 'typeorm'

export class AddUniqueConstraintAsistenciasFechaUsuario1748895765765
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_constraint
          WHERE conname = 'uq_asistencias_fecha_usuario'
        ) THEN
          ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.asistencias
          ADD CONSTRAINT uq_asistencias_fecha_usuario
          UNIQUE (id_usuario, fecha);
        END IF;
      END
      $$;
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.asistencias
      DROP CONSTRAINT IF EXISTS uq_asistencias_fecha_usuario;
    `)
  }
}
