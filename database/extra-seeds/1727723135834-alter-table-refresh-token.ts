import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterTableRefreshToken1727723135834 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_USUARIOS}.refresh_tokens ADD COLUMN IF NOT EXISTS number_of_uses int4 NOT null default 0;
    `)
  }

  // eslint-disable-next-line
  public async down(_queryRunner: QueryRunner): Promise<void> {}
}
