import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterTableEscalasSalariales1757529353453
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ADMINISTRACION}.escalas_salariales ALTER COLUMN cargo TYPE VARCHAR(150);
    `)
  }

  // eslint-disable-next-line
  public async down(_queryRunner: QueryRunner): Promise<void> {}
}
