import { MigrationInterface, QueryRunner } from 'typeorm'
export class UpdateSaldos1727297236092 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos
      SET array_registros_gastos='[]';
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
