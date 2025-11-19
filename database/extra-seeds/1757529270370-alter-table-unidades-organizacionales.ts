import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterTableUnidadesOrganizacionales1757529270370
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ADMINISTRACION}.unidades_organizacionales ALTER COLUMN nombre TYPE VARCHAR(150);
    `)
  }

  // eslint-disable-next-line
  public async down(_queryRunner: QueryRunner): Promise<void> {}
}
