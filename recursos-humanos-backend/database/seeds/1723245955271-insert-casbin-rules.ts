import { MigrationInterface, QueryRunner } from 'typeorm'
export class insertCasbinRules1723245955271 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','USUARIO','/api/permisos/cantidad-observadas/:tipo','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','USUARIO','/api/cas/observados','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','DIRECTOR','/api/permisos/cantidad-derivada','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','INMEDIATO_SUPERIOR','/api/permisos/cantidad-derivada','GET','backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3) 
      VALUES ('p','SUPERIOR_JERARQUICO','/api/permisos/cantidad-derivada','GET','backend');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
