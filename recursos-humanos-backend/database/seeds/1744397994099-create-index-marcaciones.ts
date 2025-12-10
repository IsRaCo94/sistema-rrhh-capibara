import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateIndexMarcacionesUsuarioFechaHora1744397994099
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
            AND indexname = 'idx_marcacion_usuario_fecha_hora'
        ) THEN
          CREATE INDEX IF NOT EXISTS idx_marcacion_usuario_fecha_hora
          ON ${process.env.DB_SCHEMA_ASISTENCIAS}.marcaciones (id_usuario_marcacion, fecha, hora);
        END IF;
      END
      $$;
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.idx_marcacion_usuario_fecha_hora;
    `)
  }
}
