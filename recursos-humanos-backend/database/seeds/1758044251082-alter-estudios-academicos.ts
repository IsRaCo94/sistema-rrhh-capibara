import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterEstudiosAcademicos1758044251082
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.estudios_academicos ALTER COLUMN horas_academicas TYPE VARCHAR(10);
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
