import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinNotificacionAprobados1723474170461
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ("ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/permisos/cantidad-anulados-modificados', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ("ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/escalas-salariales/listar-por-gestion/:idGestion', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ("ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/permisos/cantidad-anulados-modificados', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ("ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'USUARIO', '/api/permisos/cantidad-observadas/:tipo', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ("ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'USUARIO', '/api/cas/observados', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ("ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'DIRECTOR', '/api/permisos/cantidad-derivada', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ("ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'INMEDIATO_SUPERIOR', '/api/permisos/cantidad-derivada', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}."casbin_rule" ("ptype", "v0", "v1", "v2", "v3", "v4", "v5", "v6") 
      VALUES ('p', 'SUPERIOR_JERARQUICO', '/api/permisos/cantidad-derivada', 'GET', 'backend', NULL, NULL, NULL);
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(): Promise<void> {}
}
