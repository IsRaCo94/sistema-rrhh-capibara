import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterPermisos1735047484227 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos ADD IF NOT EXISTS es_vista_saldo BOOL
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos
      SET es_vista_saldo = CASE
        WHEN sigla IN ('V', 'AP', 'PPCGH') THEN true
        ELSE false
      END;
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
