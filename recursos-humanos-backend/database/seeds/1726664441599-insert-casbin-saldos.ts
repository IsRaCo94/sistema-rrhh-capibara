import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertCasbinSaldos1726664441599 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'USUARIO', '/api/permisos/obtener-saldo-vacacion/:idPermiso', 'GET', 'backend');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
