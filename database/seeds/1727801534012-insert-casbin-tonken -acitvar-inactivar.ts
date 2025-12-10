import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertCasbinTonkenActivaInactivar1727801534012
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule 
      (ptype,v0,v1,v2,v3) VALUES ('p','ADMINISTRADOR','/api/activar-inactivar/tokens/:hash','PATCH','backend');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
