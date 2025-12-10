import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertCasbinRulesObtenerFechasValidas1733936483000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'USUARIO', '/api/feriados/:fechaInicio/:fechaFinal/omitir-feriados', 'GET', 'backend');
    `)
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
