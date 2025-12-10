import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateHuella1742411188074 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_USUARIOS}.huella ALTER COLUMN huella_plantilla TYPE varchar(2048);
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
