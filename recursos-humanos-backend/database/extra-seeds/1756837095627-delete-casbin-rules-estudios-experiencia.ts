import { MigrationInterface, QueryRunner } from 'typeorm'

export class DeleteCasbinRulesEstudiosExperiencia1756837095627
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      WHERE v0 = 'USUARIO'
        AND v1 = '/api/estudios-academicos/eliminar/:id'
        AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      WHERE v0 = 'USUARIO'
        AND v1 = '/api/experiencia-labroral/eliminar/:id'
        AND v3 = 'backend';
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
