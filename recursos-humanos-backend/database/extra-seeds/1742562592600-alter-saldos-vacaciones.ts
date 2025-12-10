import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterSaldosVacaciones1742562592600 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos ADD COLUMN IF NOT EXISTS cas INTEGER
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos 
      ADD COLUMN IF NOT EXISTS array_calculo_sistema JSONB DEFAULT '[]'::JSONB
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
