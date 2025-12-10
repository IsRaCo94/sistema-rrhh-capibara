import { MigrationInterface, QueryRunner } from 'typeorm'

export class deleteAsistenciasDuplicadas1727297236088
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_ASISTENCIAS}.asistencias a WHERE cast("_fecha_creacion" as varchar) ilike '2024-09-25 10:16:05.876%';
    `)
  }
  // eslint-disable-next-line
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
