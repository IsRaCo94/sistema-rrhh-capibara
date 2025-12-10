import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm'

export class AddTurnoPeriodoDetalleSolicitud1761587381544
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
  CREATE TYPE "${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}".turno_periodo_enum AS ENUM ('TM', 'TT', 'TC')
`)

    await queryRunner.addColumn(
      `${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.detalles_solicitud_salida`,
      new TableColumn({
        name: 'turno_periodo',
        type: 'enum',
        enum: ['TM', 'TT', 'TC'],
        enumName: 'turno_periodo_enum',
        isNullable: true,
      })
    )

    await queryRunner.addColumn(
      `${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas`,
      new TableColumn({
        name: 'turno_periodo',
        type: 'enum',
        enum: ['TM', 'TT', 'TC'],
        enumName: 'turno_periodo_enum',
        isNullable: true,
      })
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
