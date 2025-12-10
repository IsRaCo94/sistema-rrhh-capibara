import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinFiltroOrganigrama1721772478082
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'RECURSOS_HUMANOS', '/api/gestiones/:id/organigrama/puestos/filtro', 'GET', 'backend', NULL, NULL, NULL);
    `)
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(): Promise<void> {}
}
