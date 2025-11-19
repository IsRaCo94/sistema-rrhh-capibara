import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateCasbinRules1726081776707 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      SET v0='SINCRONIZADOR'
      WHERE v1='/api/sincronizacion/gestion';`)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      SET v0='SINCRONIZADOR'
      WHERE v1='/api/sincronizacion/version-gestion';`)

    await queryRunner.query(`
    UPDATE ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      SET v0='SINCRONIZADOR'
      WHERE v1='/api/sincronizacion/entidad';`)
  }

  // eslint-disable-next-line prettier/prettier, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
