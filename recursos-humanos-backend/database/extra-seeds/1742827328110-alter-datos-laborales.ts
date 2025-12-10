import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterDatosLaborales1742827328110 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      ALTER COLUMN fecha_ingreso DROP NOT NULL;
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
