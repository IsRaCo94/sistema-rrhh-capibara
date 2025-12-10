import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateCasbinRule1743803241334 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule SET v1 = '/api/biometricos/sincronizar-usuario' WHERE v0 = 'RECURSOS_HUMANOS' AND v1 = '/api/biometricos/sync-x-usuario' AND v2 = 'POST';
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
