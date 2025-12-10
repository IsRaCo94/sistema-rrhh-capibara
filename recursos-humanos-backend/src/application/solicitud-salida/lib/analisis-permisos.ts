import { Injectable } from '@nestjs/common'
import { Marcacion } from '../../control-asistencia/entity/marcacion.entity'
import { HorarioHoraService } from '../../../common/lib/horario-hora/hora.service'
import { SolicitudSalida } from '../entities/solicitud-salida.entity'
import { AusenciaAsistenciaType } from '../../../common/constants'
import {
  horasHorarioTypeDto,
  horasPermisoTypeDto,
} from '../dto/permisos-horas.dto'

@Injectable()
export class analisisPermisos {
  static permisos(
    fechaFichaAsistencia: string,
    permisos: horasPermisoTypeDto[],
    horarios: horasHorarioTypeDto[] | undefined
  ): horasHorarioTypeDto[] {
    const horasPermisos: horasHorarioTypeDto[] = []

    if (horarios) {
      for (const horario of horarios) {
        const horaEntradaFormateada =
          HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
            fechaFichaAsistencia,
            horario.horaEntrada
          )
        const horaSalidaFormateada =
          HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
            fechaFichaAsistencia,
            horario.horaSalida
          )
        let horasPermisosPeriodo: horasHorarioTypeDto[] = []

        for (const permiso of permisos) {
          const horaInicioPermiso =
            HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
              fechaFichaAsistencia,
              permiso.horaInicio
            )
          const horaFinPermiso =
            HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
              fechaFichaAsistencia,
              permiso.horaFin
            )
          const estaDentroDelPeriodo =
            HorarioHoraService.compararHoraIgualOMenor(
              horaEntradaFormateada,
              horaInicioPermiso
            ) &&
            HorarioHoraService.compararHoraIgualOMenor(
              horaFinPermiso,
              horaSalidaFormateada
            )
          if (estaDentroDelPeriodo) {
            if (
              HorarioHoraService.compararHoraIgual(
                horaEntradaFormateada,
                horaInicioPermiso
              ) &&
              HorarioHoraService.compararHoraIgual(
                horaSalidaFormateada,
                horaFinPermiso
              )
            ) {
              horasPermisosPeriodo = [
                {
                  idPermiso: permiso.permiso,
                  horaEntrada: permiso.horaInicio,
                  horaSalida: permiso.horaFin,
                  primerPeriodo: horario.primerPeriodo,
                  segundoPeriodo: horario.segundoPeriodo,
                  todoPrimerPeriodo: horario.primerPeriodo ? true : false,
                  todoSegundoPeriodo: horario.segundoPeriodo ? true : false,
                },
              ]
              continue
            } else if (
              HorarioHoraService.compararHoraIgual(
                horaEntradaFormateada,
                horaInicioPermiso
              )
            ) {
              if (horasPermisosPeriodo.length > 0) {
                const permisoDato =
                  horasPermisosPeriodo[horasPermisosPeriodo.length - 1]
                horasPermisosPeriodo.pop()
                horasPermisosPeriodo.push(
                  {
                    idPermiso: permisoDato.idPermiso,
                    horaEntrada: permisoDato.horaEntrada,
                    horaSalida: permiso.horaInicio,
                    primerPeriodo: horario.primerPeriodo,
                    segundoPeriodo: horario.segundoPeriodo,
                    todoPrimerPeriodo: false,
                    todoSegundoPeriodo: false,
                  },
                  {
                    idPermiso: permiso.permiso,
                    horaEntrada: permiso.horaFin,
                    horaSalida: horario.horaSalida,
                    primerPeriodo: horario.primerPeriodo,
                    segundoPeriodo: horario.segundoPeriodo,
                    todoPrimerPeriodo: false,
                    todoSegundoPeriodo: false,
                  }
                )
              } else {
                horasPermisosPeriodo.push({
                  idPermiso: permiso.permiso,
                  horaEntrada: permiso.horaFin,
                  horaSalida: horario.horaSalida,
                  primerPeriodo: horario.primerPeriodo,
                  segundoPeriodo: horario.segundoPeriodo,
                  todoPrimerPeriodo: false,
                  todoSegundoPeriodo: false,
                })
                continue
              }
              continue
            } else if (
              HorarioHoraService.compararHoraIgual(
                horaSalidaFormateada,
                horaFinPermiso
              )
            ) {
              horasPermisosPeriodo.push({
                idPermiso: permiso.permiso,
                horaEntrada: horario.horaEntrada,
                horaSalida: permiso.horaInicio,
                primerPeriodo: horario.primerPeriodo,
                segundoPeriodo: horario.segundoPeriodo,
                todoPrimerPeriodo: false,
                todoSegundoPeriodo: false,
              })
              continue
            } else {
              if (horasPermisosPeriodo.length > 0) {
                const permisoDato =
                  horasPermisosPeriodo[horasPermisosPeriodo.length - 1]
                horasPermisosPeriodo.pop()
                horasPermisosPeriodo.push(
                  {
                    idPermiso: permisoDato.idPermiso,
                    horaEntrada: permisoDato.horaEntrada,
                    horaSalida: permiso.horaInicio,
                    primerPeriodo: horario.primerPeriodo,
                    segundoPeriodo: horario.segundoPeriodo,
                    todoPrimerPeriodo: false,
                    todoSegundoPeriodo: false,
                  },
                  {
                    idPermiso: permiso.permiso,
                    horaEntrada: permiso.horaFin,
                    horaSalida: horario.horaSalida,
                    primerPeriodo: horario.primerPeriodo,
                    segundoPeriodo: horario.segundoPeriodo,
                    todoPrimerPeriodo: false,
                    todoSegundoPeriodo: false,
                  }
                )
              } else {
                horasPermisosPeriodo.push(
                  {
                    idPermiso: permiso.permiso,
                    horaEntrada: horario.horaEntrada,
                    horaSalida: permiso.horaInicio,
                    primerPeriodo: horario.primerPeriodo,
                    segundoPeriodo: horario.segundoPeriodo,
                    todoPrimerPeriodo: false,
                    todoSegundoPeriodo: false,
                  },
                  {
                    idPermiso: permiso.permiso,
                    horaEntrada: permiso.horaFin,
                    horaSalida: horario.horaSalida,
                    primerPeriodo: horario.primerPeriodo,
                    segundoPeriodo: horario.segundoPeriodo,
                    todoPrimerPeriodo: false,
                    todoSegundoPeriodo: false,
                  }
                )
              }
              continue
            }
          } else {
            continue
          }
        }
        horasPermisos.push(...horasPermisosPeriodo)
      }
    }
    return horasPermisos
  }

  static generarMinutosAtrasoPorPermisos(marcaciones: Marcacion[]) {
    const obtenerPrimerosValoresPorIntervaloMayora10Min = (
      marcaciones: Marcacion[]
    ) => {
      const resultado: Marcacion[] = []
      resultado.push(marcaciones[0])

      for (let i = 1; i < marcaciones.length; i++) {
        const horaActual = marcaciones[i].hora
        const horaAnterior = marcaciones[i - 1].hora
        const diferenciaMinutos = this.diferenciaEnMinutos(
          horaAnterior,
          horaActual
        )

        if (diferenciaMinutos > 10) {
          resultado.push(marcaciones[i])
        }
      }
      return resultado
    }
    const marcacionesBiometrico =
      obtenerPrimerosValoresPorIntervaloMayora10Min(marcaciones)

    return marcacionesBiometrico
  }

  static diferenciaEnMinutos(hora1: string, hora2: string) {
    const [h1, m1] = hora1.split(':').map(Number)
    const [h2, m2] = hora2.split(':').map(Number)
    return (h2 - h1) * 60 + (m2 - m1)
  }

  static ordenadorDePermisos(
    fechaFichaAsistencia: string,
    permisos: SolicitudSalida[],
    horasHorario: horasHorarioTypeDto[] | undefined
  ): horasHorarioTypeDto[] {
    const arrayOrdenado = permisos.map((fh) => ({
      ...fh,
    }))
    const objetoOrdenado = Object.fromEntries(
      arrayOrdenado.map((item, index) => [index, item])
    )

    const horasPermisos: {
      permiso: string
      horaInicio: string
      horaFin: string
    }[] = []
    for (const key in objetoOrdenado) {
      if (Object.prototype.hasOwnProperty.call(objetoOrdenado, key)) {
        const item = objetoOrdenado[key]
        const horaPermiso = {
          permiso: item.detallesSolicitudSalida[0].id,
          horaInicio: item.detallesSolicitudSalida[0].horaInicio,
          horaFin: item.detallesSolicitudSalida[0].horaFin,
        }
        horasPermisos.push(horaPermiso)
      }
    }
    return this.permisos(fechaFichaAsistencia, horasPermisos, horasHorario)
  }

  static encontrarMarcacionCercana(
    fechaFichaAsistencia: string,
    marcaciones: Marcacion[],
    horaObjetivo
  ) {
    const horaObjetivoHorario =
      HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
        fechaFichaAsistencia,
        horaObjetivo
      )
    let marcacionCercana: Marcacion | null = null
    let menorDiferencia = Infinity

    for (const marcacion of marcaciones) {
      const marcacionDate =
        HorarioHoraService.horaCadenaHHMMSSAFormatoHoraHHMMSS(
          fechaFichaAsistencia,
          marcacion.hora
        )
      const diferencia = Math.abs(
        marcacionDate.diff(horaObjetivoHorario, 'minute')
      )

      if (diferencia < menorDiferencia && diferencia <= 20) {
        menorDiferencia = diferencia
        marcacionCercana = marcacion
      }
    }
    return marcacionCercana
  }

  static encontrarMarcacionesCercanas(
    fechaFichaAsistencia: string,
    marcaciones: Marcacion[],
    horaModificada: horasHorarioTypeDto[]
  ) {
    const registro = horaModificada.map(
      ({
        idPermiso,
        horaEntrada,
        horaSalida,
        primerPeriodo,
        segundoPeriodo,
        todoPrimerPeriodo,
        todoSegundoPeriodo,
      }) => {
        const marcacionEntrada = analisisPermisos.encontrarMarcacionCercana(
          fechaFichaAsistencia,
          marcaciones,
          horaEntrada
        )
        const marcacionSalida = analisisPermisos.encontrarMarcacionCercana(
          fechaFichaAsistencia,
          marcaciones,
          horaSalida
        )
        return {
          idPermiso: idPermiso,
          horaEntrada,
          primerPeriodo,
          segundoPeriodo,
          todoPrimerPeriodo,
          todoSegundoPeriodo,
          horaEntradaMarcada: todoPrimerPeriodo
            ? AusenciaAsistenciaType.NO_MARCO
            : marcacionEntrada
            ? marcacionEntrada.hora
            : AusenciaAsistenciaType.NO_MARCO,
          horaSalida,
          horaSalidaMarcada: todoSegundoPeriodo
            ? AusenciaAsistenciaType.NO_MARCO
            : marcacionSalida
            ? marcacionSalida.hora
            : AusenciaAsistenciaType.NO_MARCO,
          minutosDeAtraso:
            todoPrimerPeriodo || todoSegundoPeriodo
              ? 0
              : marcacionEntrada &&
                HorarioHoraService.horaCadenaHHMMSSAFormatoHoraHHMMSS(
                  fechaFichaAsistencia,
                  marcacionEntrada.hora
                ).isAfter(
                  HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                    fechaFichaAsistencia,
                    horaEntrada
                  ),
                  'minute'
                )
              ? HorarioHoraService.horaCadenaHHMMSSAFormatoHoraHHMMSS(
                  fechaFichaAsistencia,
                  marcacionEntrada.hora
                ).diff(
                  HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                    fechaFichaAsistencia,
                    horaEntrada
                  ),
                  'minute'
                )
              : 0,
        }
      }
    )
    return registro
  }
}
