import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateIndexAsistenciasFechaUsuario1744398264201
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_indexes
          WHERE schemaname = '${process.env.DB_SCHEMA_ASISTENCIAS}'
            AND indexname = 'idx_asistencia_fecha_usuario'
        ) THEN
          CREATE INDEX IF NOT EXISTS idx_asistencia_fecha_usuario
          ON ${process.env.DB_SCHEMA_ASISTENCIAS}.asistencias (fecha, id_usuario);
        END IF;
      END
      $$;
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.idx_asistencia_fecha_usuario;
    `)
  }
}
