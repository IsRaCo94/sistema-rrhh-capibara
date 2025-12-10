import { MigrationInterface, QueryRunner } from 'typeorm'

export class inserCasbinRulesAccionesMasivasSS1722528419890
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','SUPERIOR_JERARQUICO','/api/permisos/aprobacion-masiva', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','SUPERIOR_JERARQUICO','/api/permisos/rechazo-masivo', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','SUPERIOR_JERARQUICO','/api/permisos/observacion-masiva', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','INMEDIATO_SUPERIOR','/api/permisos/aprobacion-masiva', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','INMEDIATO_SUPERIOR','/api/permisos/rechazo-masivo', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','INMEDIATO_SUPERIOR','/api/permisos/observacion-masiva', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','DIRECTOR','/api/permisos/aprobacion-masiva', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','DIRECTOR','/api/permisos/rechazo-masivo', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','DIRECTOR','/api/permisos/observacion-masiva', 'POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','RECURSOS_HUMANOS','/api/permisos/cumple-masivo', 'POST','backend');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(): Promise<void> {}
}
