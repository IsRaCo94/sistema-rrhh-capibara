import { Status, TipoCorte, TipoPuestoRecorte } from 'src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertPeriodosConsultoria1760030241699
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const fechaActual = new Date()
    const gestionActual = fechaActual.getFullYear()
    const tipo = TipoCorte.ASISTENCIA
    const tipoAsignacion = TipoPuestoRecorte.CONSULTORIA

    const mesActual = fechaActual.getMonth() + 1

    for (let mes = 1; mes <= 12; mes++) {
      let estado: Status.FINISHED | Status.IN_PROGRESS | Status.PENDING
      if (mes < mesActual) estado = Status.FINISHED
      else if (mes === mesActual) estado = Status.IN_PROGRESS
      else estado = Status.PENDING

      const fechaInicial = new Date(gestionActual, mes - 1, 1)
      const fechaFinal = new Date(gestionActual, mes, 0)

      await queryRunner.query(
        `
      INSERT INTO ${process.env.DB_SCHEMA_PARAMETRICAS}.fechas_cortes
      (_estado, _transaccion, _usuario_creacion, _fecha_creacion,
       _usuario_modificacion, _fecha_modificacion,
       fecha_inicial, fecha_final, mes, gestion, tipo, tipo_asignacion)
      VALUES ($1, 'CREAR', 3, NOW(), NULL, NOW(),
              $2, $3, $4, $5, $6::${process.env.DB_SCHEMA_PARAMETRICAS}."fechas_cortes_tipo_enum",
              $7::${process.env.DB_SCHEMA_PARAMETRICAS}."tipo_asignacion_enum")
      `,
        [
          estado,
          fechaInicial.toISOString().slice(0, 10),
          fechaFinal.toISOString().slice(0, 10),
          mes,
          gestionActual,
          tipo,
          tipoAsignacion,
        ]
      )
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
