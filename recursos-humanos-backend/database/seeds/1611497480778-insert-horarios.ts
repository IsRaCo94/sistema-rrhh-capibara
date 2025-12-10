import { MigrationInterface, QueryRunner } from 'typeorm'
import {
  Status,
  Transaccion,
  USUARIO_SISTEMA,
} from '../../src/common/constants'
import { Horario } from '../../src/application/control-asistencia/entity/horario.entity'
import { Periodo } from '../../src/application/control-asistencia/entity/periodo.entity'
import { DateService } from '../../src/common/lib/date.service'

export class horarios1611497480778 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        descripcion: 'Horario Discontinuo',
        nombre: 'Horario Discontinuo',
        modalidad: 'Presencial',
        respaldo: 'Horario por defecto',
        fechaInicio: DateService.obtenerFechaActualYYYYMMDD(),
        fechaFin: null,
        cantidadPeriodos: 2,
        horas: [
          {
            horaEntrada: '08:30',
            entradaMaxima: '09:30',
            entradaMinima: '06:00',
            horaSalida: '12:30',
            salidaMaxima: '13:30',
            salidaMinima: '12:30',
            incluirMinutosTolerancia: true,
            minutosTolerancia: '5',
          },
          {
            horaEntrada: '14:30',
            entradaMaxima: '15:00',
            entradaMinima: '13:31',
            horaSalida: '18:30',
            salidaMaxima: '23:59',
            salidaMinima: '18:00',
            incluirMinutosTolerancia: true,
            minutosTolerancia: '5',
          },
        ],
      },
    ]

    for (const item of items) {
      const horarios = new Horario({
        descripcion: item.descripcion,
        nombre: item.nombre,
        modalidad: item.modalidad,
        respaldo: item.respaldo,
        fechaInicio: item.fechaInicio,
        fechaFin: item.fechaFin,
        cantidadPeriodos: item.cantidadPeriodos,
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(horarios)
      for (const periodo of item.horas) {
        const horario = new Periodo({
          horaEntrada: periodo.horaEntrada,
          entradaMaxima: periodo.entradaMaxima,
          entradaMinima: periodo.entradaMinima,
          horaSalida: periodo.horaSalida,
          salidaMaxima: periodo.salidaMaxima,
          salidaMinima: periodo.salidaMinima,
          minutosTolerancia: periodo.minutosTolerancia,
          incluirMinutosTolerancia: periodo.incluirMinutosTolerancia,
          estado: Status.ACTIVE,
          transaccion: Transaccion.SEMILLA,
          usuarioCreacion: USUARIO_SISTEMA,
          horario: horarios,
        })
        await queryRunner.manager.save(horario)
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
