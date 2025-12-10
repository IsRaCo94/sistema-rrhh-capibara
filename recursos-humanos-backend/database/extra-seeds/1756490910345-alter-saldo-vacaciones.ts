import { Order, Status } from 'src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterSaldoVacaciones1756490910345 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // id_usuario 6 - se inactivará saldo duplicado de vacaciones (15 días) para la gestión 2024
    await queryRunner.query(`
      UPDATE
        ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos
      SET
        _estado = '${Status.INACTIVE}',
        _usuario_modificacion = '1',
        _fecha_modificacion = NOW(),
        _transaccion = 'SEMILLA'
      WHERE
        id = (
          SELECT
            id
          FROM
            ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos s
          WHERE
            s.id_usuario = 6
            and id_permiso = 8
            and gestion = 2024
          ORDER BY
            id ${Order.DESC}
          LIMIT 1
        );
    `)

    // id_usuario 22 - se inactivará saldo duplicado de vacaciones (15 días) para la gestión 2024
    await queryRunner.query(`
      UPDATE
        ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos
      SET
        _estado = '${Status.INACTIVE}',
        _usuario_modificacion = '1',
        _fecha_modificacion = NOW(),
        _transaccion = 'SEMILLA'
      WHERE
        id = (
          SELECT
            id
          FROM
            ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos s
          WHERE
            s.id_usuario = 22
            and id_permiso = 8
            and gestion = 2024
          ORDER BY
            id ${Order.DESC}
          LIMIT 1
        );
    `)

    // id_usuario 38 - se inactivará saldo duplicado de vacaciones (15 días) para la gestión 2023
    await queryRunner.query(`
      UPDATE
        ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos
      SET
        _estado = '${Status.INACTIVE}',
        _usuario_modificacion = '1',
        _fecha_modificacion = NOW(),
        _transaccion = 'SEMILLA'
      WHERE
        id = (
          SELECT
            id
          FROM
            ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos s
          WHERE
            s.id_usuario = 38
            and id_permiso = 8
            and gestion = 2023
          ORDER BY
            dias_saldo ${Order.DESC}
          LIMIT 1
        );
    `)

    // id_usuario 38 - se actualizará detalle de vacaciones solicitadas para la gestión correspondiente
    await queryRunner.query(`
      UPDATE
        ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos
      SET
        _usuario_modificacion = '1',
        _fecha_modificacion = NOW(),
        _transaccion = 'SEMILLA',
        array_registros_gastos = '[
          {
            "idSaldo": "316",
            "diasGasto": 1,
            "diaLaboral": "8hrs",
            "horasGasto": 0,
            "minutosGasto": 0,
            "idSolicitudSalida": "1978"
          },
          {
            "idSaldo": "316",
            "diasGasto": 1,
            "diaLaboral": "8hrs",
            "horasGasto": 0,
            "minutosGasto": 0,
            "idSolicitudSalida": "2585"
          },
          {
            "idSaldo": "316",
            "diasGasto": 0,
            "diaLaboral": "8hrs",
            "horasGasto": 4,
            "minutosGasto": 0,
            "idSolicitudSalida": "2632"
          },
          {
            "idSaldo": "316",
            "diasGasto": 0,
            "diaLaboral": "8hrs",
            "horasGasto": 4,
            "minutosGasto": 0,
            "idSolicitudSalida": "2743"
          },
          {
            "idSaldo": "316",
            "diasGasto": 1,
            "diaLaboral": "8hrs",
            "horasGasto": 0,
            "minutosGasto": 0,
            "idSolicitudSalida": "4608"
          },
          {
            "idSaldo": "597",
            "diasGasto": 1,
            "diaLaboral": "8hrs",
            "horasGasto": 0,
            "minutosGasto": 0,
            "idSolicitudSalida": "1352"
          },
          {
            "idSaldo": "597",
            "diasGasto": 3,
            "diaLaboral": "8hrs",
            "horasGasto": 0,
            "minutosGasto": 0,
            "idSolicitudSalida": "1604"
          },
          {
            "idSaldo": "597",
            "diasGasto": 0,
            "diaLaboral": "8hrs",
            "horasGasto": 4,
            "minutosGasto": 0,
            "idSolicitudSalida": "5639"
          },
          {
            "idSaldo": "597",
            "diasGasto": 0,
            "diaLaboral": "8hrs",
            "horasGasto": 4,
            "minutosGasto": 0,
            "idSolicitudSalida": "5640"
          },
          {
            "idSaldo": "597",
            "diasGasto": 1,
            "diaLaboral": "8hrs",
            "horasGasto": 0,
            "minutosGasto": 0,
            "idSolicitudSalida": "5997"
          }
        ]'
      WHERE
        id = (
          SELECT
            id
          FROM
            ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos s
          WHERE
            s.id_usuario = 38
            and id_permiso = 8
            and gestion = 2023
            and _estado = '${Status.ACTIVE}'
          LIMIT 1
        );
    `)

    // id_usuario 58 - se inactivará saldo duplicado de vacaciones (15 días) para la gestión 2024
    await queryRunner.query(`
      UPDATE
        ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos
      SET
        _estado = '${Status.INACTIVE}',
        _usuario_modificacion = '1',
        _fecha_modificacion = NOW(),
        _transaccion = 'SEMILLA'
      WHERE
        id = (
          SELECT
            id
          FROM
            ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos s
          WHERE
            s.id_usuario = 58
            and id_permiso = 8
            and gestion = 2024
          ORDER BY
            id ${Order.DESC}
          LIMIT 1
        );
    `)

    // id_usuario 150 - se inactivará saldo duplicado de vacaciones (30 días) para la gestión 2024
    await queryRunner.query(`
      UPDATE
        ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos
      SET
        _estado = '${Status.INACTIVE}',
        _usuario_modificacion = '1',
        _fecha_modificacion = NOW(),
        _transaccion = 'SEMILLA'
      WHERE
        id = (
          SELECT
            id
          FROM
            ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.saldos s
          WHERE
            s.id_usuario = 150
            and id_permiso = 8
            and gestion = 2024
          ORDER BY
            id ${Order.DESC}
          LIMIT 1
        );
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
