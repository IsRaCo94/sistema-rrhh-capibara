import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateConfiguraciones1729030066435 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.modulos WHERE url = '/admin/parametros' AND label = 'Parámetros';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.modulos WHERE url = '/admin/modulos' AND label = 'Módulos';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.modulos WHERE url = '/admin/politicas' AND label = 'Políticas';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.modulos WHERE url = '/admin/roles' AND label = 'Roles';
    `)
  }

  // eslint-disable-next-line
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
