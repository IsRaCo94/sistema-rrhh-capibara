import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertCasbinRules1726081776704 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO  ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) VALUES ('p','ADMINISTRADOR','/admin/token','read|update|create|delete','frontend');
    `)

    await queryRunner.query(`
      INSERT INTO  ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) VALUES ('p','ADMINISTRADOR','/api/autorizacion/roles/generacion-token','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO  ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) VALUES ('p','ADMINISTRADOR','/api/generar-token-rol','POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) VALUES ('p','ADMINISTRADOR','/api/sincronizacion/gestion','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) VALUES ('p','ADMINISTRADOR','/api/sincronizacion/version-gestion','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) VALUES ('p','ADMINISTRADOR','/api/sincronizacion/entidad','GET','backend');
    `)
  }

  // eslint-disable-next-line prettier/prettier, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
