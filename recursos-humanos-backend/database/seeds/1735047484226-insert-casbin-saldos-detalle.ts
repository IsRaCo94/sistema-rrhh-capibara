import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertCasbinSaldosDetalle1735047484226
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/permisos/saldos-detalle-permisos/:idPermiso', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/saldo-permisos/crear', 'POST', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/saldo-permisos/:id', 'PATCH', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/permisos/tipos-de-permisos/permisos-saldo', 'GET', 'backend');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
