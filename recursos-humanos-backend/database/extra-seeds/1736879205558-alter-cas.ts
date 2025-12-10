import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterCas1736879205558 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.cas ADD COLUMN IF NOT EXISTS fecha_aprobado DATE
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
