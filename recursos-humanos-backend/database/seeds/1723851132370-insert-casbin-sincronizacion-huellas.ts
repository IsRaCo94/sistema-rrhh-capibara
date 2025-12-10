import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinSincronizacionHuellas1723851132370
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ( "ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/permiso-especial/:id', 'PATCH', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ( "ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/gestiones/:id/unidades-areas', 'PATCH', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ( "ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/gestiones/:id/unidades-areas', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ( "ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/autorizacion/roles/roles-flujo/:nivel', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ( "ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/biometricos-agetic', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ( "ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/biometricos-agetic/online', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ( "ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/biometricos-agetic/biometricos-usuario', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ( "ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/biometricos/sincronizar-usuario', 'POST', 'backend', NULL, NULL, NULL);
    `)
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(): Promise<void> {}
}
