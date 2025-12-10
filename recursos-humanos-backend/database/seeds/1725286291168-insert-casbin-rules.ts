import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertCasbinRules1725286291168 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/admin/reportes/personal', 'read|update|create|delete', 'frontend');
		`)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/reporte/personal-pdf', 'GET', 'backend');
		`)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/reporte/personal', 'POST', 'backend');
		`)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/reporte/personal', 'GET', 'backend');
		`)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
      VALUES ('p','RECURSOS_HUMANOS','/admin/reportes/estructura-organizacional','read|update|create|delete','frontend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
      VALUES ('p','RECURSOS_HUMANOS','/api/reporte/estructura-organizacional','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
      VALUES ('p','RECURSOS_HUMANOS','/api/gestiones/listar/gestiones-version','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
      VALUES ('p','RECURSOS_HUMANOS','/api/reporte/estructura-organizacional-pdf','POST','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
      VALUES ('p','RECURSOS_HUMANOS','/api/reporte/consolidado-estructura-organizacional','POST','backend');
    `)
  }
  /* eslint-disable */
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
