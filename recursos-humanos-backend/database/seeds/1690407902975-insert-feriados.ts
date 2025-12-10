import { Feriados } from 'src/application/control-asistencia/entity/feriados.entity'
import { Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { DateService } from 'src/common/lib/date.service'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertFeriados1690407902989 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const anio = DateService.obtenerGestionActual()
    const items = [
      {
        nombre: 'Aniversario de Oruro',
        dia: 10,
        mes: 2,
        diaFeriado: 10,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 4, //oruro
      },
      {
        nombre: 'Aniversario de Tarija',
        dia: 15,
        mes: 4,
        diaFeriado: 15,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 6, //tarija
      },
      {
        nombre: 'Aniversario de Chuquisaca',
        dia: 25,
        mes: 5,
        diaFeriado: 25,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 1, //chuqisaca
      },
      {
        nombre: 'Aniversario de La Paz',
        dia: 16,
        mes: 7,
        diaFeriado: 16,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 2, //la paz
      },
      {
        nombre: 'Aniversario de Cochabamba',
        dia: 14,
        mes: 9,
        diaFeriado: 14,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 3, //cochabamba
      },
      {
        nombre: 'Aniversario de Santa Cruz',
        dia: 24,
        mes: 9,
        diaFeriado: 24,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 7, //santa cruz
      },
      {
        nombre: 'Aniversario de Pando',
        dia: 1,
        mes: 10,
        diaFeriado: 1,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 9, //pando
      },
      {
        nombre: 'Aniversario de Potosi',
        dia: 10,
        mes: 11,
        diaFeriado: 10,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 5, //potosi
      },
      {
        nombre: 'Aniversario de Beni',
        dia: 18,
        mes: 11,
        diaFeriado: 18,
        anio: anio,
        esFeriadoNacional: false,
        idDepartamento: 8, //Beni
      },
    ]
    for (const item of items) {
      const fechaHabil = DateService.obtenerFechaHabilDeUnaFecha(
        `${item.mes}/${item.dia}/${item.anio}`
      )
      const diaMes = fechaHabil.split('/')

      const dia = Number(diaMes[0])
      const mes = Number(Number(diaMes[1]))

      const feriado = new Feriados({
        nombre: item.nombre,
        dia: dia,
        mes: mes,
        diaFeriado: item.diaFeriado,
        anio: item.anio,
        esFeriadoNacional: item.esFeriadoNacional,
        idDepartamento: item.idDepartamento,
        usuarioCreacion: USUARIO_SISTEMA,
        transaccion: Transaccion.SEMILLA,
      })

      await queryRunner.manager.save(feriado)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
