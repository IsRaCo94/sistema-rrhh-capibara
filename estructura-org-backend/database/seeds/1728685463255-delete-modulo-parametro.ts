import { MigrationInterface, QueryRunner } from 'typeorm'

export class DeleteModuloParametros1728685463255 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.modulos where nombre = 'parametros' and url = '/admin/parametros';
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
