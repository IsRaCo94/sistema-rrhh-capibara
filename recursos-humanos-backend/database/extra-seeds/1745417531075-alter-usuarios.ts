import { MigrationInterface, QueryRunner } from 'typeorm'

export class alterUsuarios1745417531075 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_USUARIOS}.usuarios DROP COLUMN IF EXISTS huella;
    `)
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
