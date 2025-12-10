import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterSaldos1735047484228 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos ADD COLUMN IF NOT EXISTS mes INTEGER
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
