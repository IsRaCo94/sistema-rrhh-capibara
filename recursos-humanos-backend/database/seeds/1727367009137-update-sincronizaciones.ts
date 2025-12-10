import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateSincronizaciones1727367009137 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_ASISTENCIAS}.sincronizaciones SET "_estado" = 'FINALIZADO' where id = 1;
    `)
  }

  // eslint-disable-next-line
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
