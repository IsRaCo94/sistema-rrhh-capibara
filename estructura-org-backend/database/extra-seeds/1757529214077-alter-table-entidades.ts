import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterTableEntidades1757529214077 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ADMINISTRACION}.entidades ALTER COLUMN telefono TYPE VARCHAR(50);
    `)
  }

  // eslint-disable-next-line
  public async down(_queryRunner: QueryRunner): Promise<void> {}
}
