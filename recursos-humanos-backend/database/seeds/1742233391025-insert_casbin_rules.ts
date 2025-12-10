import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinRules1742233391025 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
          INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
          VALUES('p', 'RECURSOS_HUMANOS', '/api/permiso-especial/:id', 'DELETE', 'backend');    
        `)
    await queryRunner.query(`
          UPDATE ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule SET v2 = 'read|create|update|delete' WHERE v1 = '/admin/gestiones/:id/organigramas' AND v3 = 'frontend';
        `)
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
