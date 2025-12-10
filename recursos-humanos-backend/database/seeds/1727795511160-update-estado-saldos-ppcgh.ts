import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateEstadoSaldosPPCGH1727795511160
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos SET _estado = 'INACTIVO' WHERE id_permiso = (SELECT id FROM ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos WHERE sigla = 'PPCGH');
    `)
  }

  // eslint-disable-next-line
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
