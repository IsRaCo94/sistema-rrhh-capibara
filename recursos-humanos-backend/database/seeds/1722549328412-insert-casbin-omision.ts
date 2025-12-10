import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinOmision1722549328412 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
			INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
			VALUES ('p','RECURSOS_HUMANOS','/api/horarios/obtener-horarios/usuario/:id','GET','backend');
    `)

    await queryRunner.query(`
			INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
			VALUES ('p','REVISOR','/api/horarios/obtener-horarios/usuario/:id','GET','backend');
    `)

    await queryRunner.query(`
			INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
			VALUES ('p','USUARIO','/api/horarios/obtener-horarios/usuario/:id','GET','backend');
		`)

    await queryRunner.query(`
			INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
			VALUES ('p','SUPERIOR_JERARQUICO','/api/horarios/obtener-horarios/usuario/:id','GET','backend');
		`)

    await queryRunner.query(`
			INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
			VALUES ('p','INMEDIATO_SUPERIOR','/api/horarios/obtener-horarios/usuario/:id','GET','backend');
		`)

    await queryRunner.query(`
			INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
			VALUES ('p','DIRECTOR','/api/horarios/obtener-horarios/usuario/:id','GET','backend');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(): Promise<void> {}
}
