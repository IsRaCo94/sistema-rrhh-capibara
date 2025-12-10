import { MigrationInterface, QueryRunner } from 'typeorm'

export class updateRutasCasbin1720550924853 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `update ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule set v1 = '/api/asistencias/resumen' where v1 ilike '%/api/asistencias/resumen/:idUsuario%';`
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(): Promise<void> {}
}
