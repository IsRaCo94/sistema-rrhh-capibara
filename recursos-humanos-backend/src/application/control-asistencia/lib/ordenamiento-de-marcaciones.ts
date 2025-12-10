import { Injectable } from '@nestjs/common'
import dayjs from 'dayjs'
import { Horario } from '../entity/horario.entity'
import { HorarioHoraService } from '../../../common/lib/horario-hora/hora.service'
import {
  MarcacionDto,
  MarcacionesDto,
  PeriodoDto,
  PseudoHorarioDto,
  PseudoPeriodoDto,
  TipoObtenerDatosHorarioDto,
} from '../dto/asistencias-marcaciones.dto'
import { DetalleCompensacion } from '../../../application/solicitud-salida/entities/detalle-compensacion.entity'
import { DetalleSolicitudSalida } from '../../../application/solicitud-salida/entities/detalle-solicitud-salida.entity'
@Injectable()
export class ordenamientoDeMarcaciones {
  static obtenerDatosHorario(
    fechaActualYYYYMMDD: string,
    horariosData: Horario
  ): TipoObtenerDatosHorarioDto {
    const periodos = horariosData.periodos
    const totalPeriodos = periodos.length

    const horaMinimaDia = HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
      fechaActualYYYYMMDD,
      periodos[0].entradaMinima
    )
    const horaMaximaDia =
      totalPeriodos > 0
        ? HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
            fechaActualYYYYMMDD,
            periodos[totalPeriodos - 1].salidaMaxima
          )
        : ''

    const horaSalidaMaximaXPeriodo: dayjs.Dayjs[] = []
    const horaSalidaMinimaXPeriodo: dayjs.Dayjs[] = []
    const horaEntradaMaximaXPeriodo: dayjs.Dayjs[] = []
    const horaEntradaMinimaXPeriodo: dayjs.Dayjs[] = []
    for (const periodo of periodos) {
      horaSalidaMaximaXPeriodo.push(
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          periodo.salidaMaxima
        )
      )
      horaEntradaMaximaXPeriodo.push(
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          periodo.entradaMaxima
        )
      )
      horaEntradaMinimaXPeriodo.push(
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          periodo.entradaMinima
        )
      )
      horaSalidaMinimaXPeriodo.push(
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          periodo.salidaMinima
        )
      )
    }
    return {
      horaMinimaDia,
      horaSalidaMaximaXPeriodo,
      horaSalidaMinimaXPeriodo,
      horaEntradaMaximaXPeriodo,
      horaEntradaMinimaXPeriodo,
      horaMaximaDia,
    }
  }

  static estructuraPseudohorarioSolicitudesSalida(
    fechaActualYYYYMMDD: string,
    pseudoHorarioDto: PseudoHorarioDto[],
    detallesSolicitudSalida: DetalleSolicitudSalida[]
  ) {
    let pseudoHorarioConPermisos = pseudoHorarioDto
    for (const [indice, periodo] of Object.entries(pseudoHorarioConPermisos)) {
      const indicePeriodo = Number(indice)
      const horaEntradaPeriodo =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          periodo[indicePeriodo].entrada.hora
        )
      const horaSalidaPeriodo =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          periodo[indicePeriodo].salida.hora
        )
      for (const solicitud of Object.values(detallesSolicitudSalida)) {
        const horaInicioSolicitud =
          HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
            fechaActualYYYYMMDD,
            solicitud.horaInicio
          )
        const horaFinSolicitud =
          HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
            fechaActualYYYYMMDD,
            solicitud.horaFin
          )
        if (
          HorarioHoraService.compararHoraEntreHoras(
            horaInicioSolicitud,
            horaEntradaPeriodo,
            horaSalidaPeriodo
          ) &&
          HorarioHoraService.compararHoraEntreHoras(
            horaFinSolicitud,
            horaEntradaPeriodo,
            horaSalidaPeriodo
          )
        ) {
          if (
            HorarioHoraService.compararHoraIgual(
              horaInicioSolicitud,
              horaEntradaPeriodo
            ) &&
            HorarioHoraService.compararHoraIgual(
              horaFinSolicitud,
              horaSalidaPeriodo
            )
          ) {
            if (pseudoHorarioConPermisos[indicePeriodo + 1]) {
              pseudoHorarioConPermisos[indicePeriodo + 1][
                indicePeriodo + 1
              ].entrada = {
                ...pseudoHorarioConPermisos[indicePeriodo + 1][
                  indicePeriodo + 1
                ].entrada,
                minimo:
                  pseudoHorarioConPermisos[indicePeriodo][indicePeriodo].entrada
                    .minimo,
              }
              pseudoHorarioConPermisos.splice(indicePeriodo, 1)
              pseudoHorarioConPermisos = this.reorganizarClavesArray(
                pseudoHorarioConPermisos
              )
            } else if (pseudoHorarioConPermisos[indicePeriodo - 1]) {
              pseudoHorarioConPermisos[indicePeriodo - 1][
                indicePeriodo - 1
              ].salida = {
                ...pseudoHorarioConPermisos[indicePeriodo - 1][
                  indicePeriodo - 1
                ].salida,
                maximo:
                  pseudoHorarioConPermisos[indicePeriodo][indicePeriodo].salida
                    .maximo,
              }
              pseudoHorarioConPermisos.splice(indicePeriodo, 1)
              pseudoHorarioConPermisos = this.reorganizarClavesArray(
                pseudoHorarioConPermisos
              )
            } else {
              pseudoHorarioConPermisos.splice(indicePeriodo, 1)
              pseudoHorarioConPermisos = this.reorganizarClavesArray(
                pseudoHorarioConPermisos
              )
            }
          }
          if (
            HorarioHoraService.compararHoraIgual(
              horaInicioSolicitud,
              horaEntradaPeriodo
            ) &&
            !HorarioHoraService.compararHoraIgual(
              horaFinSolicitud,
              horaSalidaPeriodo
            )
          ) {
            pseudoHorarioConPermisos[indicePeriodo][indicePeriodo].entrada = {
              ...pseudoHorarioConPermisos[indicePeriodo][indicePeriodo].entrada,
              hora: solicitud.horaFin,
            }
            pseudoHorarioConPermisos = this.reorganizarClavesArray(
              pseudoHorarioConPermisos
            )
          }
          if (
            !HorarioHoraService.compararHoraIgual(
              horaInicioSolicitud,
              horaEntradaPeriodo
            ) &&
            HorarioHoraService.compararHoraIgual(
              horaFinSolicitud,
              horaSalidaPeriodo
            )
          ) {
            pseudoHorarioConPermisos[indicePeriodo][indicePeriodo].salida = {
              ...pseudoHorarioConPermisos[indicePeriodo][indicePeriodo].salida,
              hora: solicitud.horaInicio,
              minimo: HorarioHoraService.restarTiempo(
                horaInicioSolicitud,
                1,
                'm'
              ),
            }
            pseudoHorarioConPermisos = this.reorganizarClavesArray(
              pseudoHorarioConPermisos
            )
          }
          if (
            !HorarioHoraService.compararHoraIgual(
              horaInicioSolicitud,
              horaEntradaPeriodo
            ) &&
            !HorarioHoraService.compararHoraIgual(
              horaFinSolicitud,
              horaSalidaPeriodo
            )
          ) {
            const pibote =
              pseudoHorarioConPermisos[indicePeriodo][indicePeriodo]
            pseudoHorarioConPermisos[indicePeriodo][indicePeriodo].entrada = {
              ...pibote.entrada,
              maximo: HorarioHoraService.restarTiempo(
                horaInicioSolicitud,
                1,
                'm'
              ),
            }
            pseudoHorarioConPermisos[indicePeriodo][indicePeriodo].salida = {
              ...pibote.salida,
              hora: solicitud.horaInicio,
              minimo: solicitud.horaInicio,
              // + 15 min de la hora inicio de la solicitud
              maximo: HorarioHoraService.sumarTiempo(
                horaInicioSolicitud,
                15,
                'm'
              ),
            }
            const pseudoHorario: PseudoHorarioDto = {
              [indicePeriodo + 10000]: {
                entrada: {
                  hora: solicitud.horaFin,
                  minimo: HorarioHoraService.sumarTiempo(
                    HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                      fechaActualYYYYMMDD,
                      pseudoHorarioConPermisos[indicePeriodo][indicePeriodo]
                        .salida.maximo
                    ),
                    1,
                    'm'
                  ),
                  maximo: HorarioHoraService.restarTiempo(
                    HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                      fechaActualYYYYMMDD,
                      pibote.salida.hora
                    ),
                    1,
                    'm'
                  ),
                },
                salida: {
                  hora: pibote.salida.hora,
                  minimo: pibote.salida.hora,
                  maximo: pibote.salida.maximo,
                },
              },
            }
            pseudoHorarioConPermisos.splice(indicePeriodo + 1, 0, pseudoHorario)
            pseudoHorarioConPermisos = this.reorganizarClavesArray(
              pseudoHorarioConPermisos
            )
          }
        }
      }
    }
    return pseudoHorarioConPermisos
  }

  static estructuraPseudohorarioCompensaciones(
    fechaActualYYYYMMDD: string,
    pseudoHorarioDto: PseudoHorarioDto[],
    detalleCompensacion: DetalleCompensacion[]
  ) {
    const longitudPseudoHorario = Object.keys(pseudoHorarioDto).length
    const rangosEntradaPrimerPeriodo =
      Object.values(pseudoHorarioDto)[0][0].entrada
    const rangosSalidaultimoPeriodo =
      Object.values(pseudoHorarioDto)[longitudPseudoHorario - 1][
        longitudPseudoHorario - 1
      ].salida
    const pseudoHorarioCompensable = pseudoHorarioDto

    for (const compensacion of detalleCompensacion) {
      const horaInicioCompensacion =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          compensacion.horaInicio
        )
      const horaFinCompensacion =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          compensacion.horaFin
        )
      const horaEntradaPrimerPeriodo =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          rangosEntradaPrimerPeriodo.hora
        )
      const horaSalidaUltimoPeriodo =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          rangosSalidaultimoPeriodo.hora
        )

      if (
        HorarioHoraService.compararHoraIgualOMenor(
          horaInicioCompensacion,
          horaEntradaPrimerPeriodo
        ) &&
        HorarioHoraService.compararHoraIgualOMenor(
          horaFinCompensacion,
          horaEntradaPrimerPeriodo
        )
      ) {
        Object.values(pseudoHorarioCompensable)[0][0].entrada = {
          ...Object.values(pseudoHorarioCompensable)[0][0].entrada,
          hora: compensacion.horaInicio,
        }
      }
      if (
        HorarioHoraService.compararHoraIgualOMayor(
          horaInicioCompensacion,
          horaSalidaUltimoPeriodo
        ) &&
        HorarioHoraService.compararHoraIgualOMayor(
          horaFinCompensacion,
          horaSalidaUltimoPeriodo
        )
      ) {
        Object.values(pseudoHorarioCompensable)[longitudPseudoHorario - 1][
          longitudPseudoHorario - 1
        ].salida = {
          ...Object.values(pseudoHorarioCompensable)[longitudPseudoHorario - 1][
            longitudPseudoHorario - 1
          ].salida,
          hora: compensacion.horaFin,
        }
      }
    }
    return pseudoHorarioCompensable
  }

  static ordenarMarcaciones(
    fechaActualYYYYMMDD: string,
    marcaciones: string[],
    pseudoHorarioDto: PseudoHorarioDto[]
  ) {
    const marcacionesEntrada: MarcacionesDto[] = []
    const marcacionesSalida: MarcacionesDto[] = []
    for (const periodo of Object.values(pseudoHorarioDto)) {
      const indice = Object.values(pseudoHorarioDto).indexOf(periodo)
      const entradas = this.ordenarPorEntrada(
        fechaActualYYYYMMDD,
        marcaciones,
        periodo,
        indice
      )
      marcacionesEntrada.push(entradas)
    }
    for (const periodo of Object.values(pseudoHorarioDto)) {
      const indice = Object.values(pseudoHorarioDto).indexOf(periodo)
      const salidas = this.ordenarPorSalida(
        fechaActualYYYYMMDD,
        marcaciones,
        periodo,
        indice
      )
      marcacionesSalida.push(salidas)
    }
    return {
      marcacionesEntrada: marcacionesEntrada,
      marcacionesSalida: marcacionesSalida,
    }
  }

  /**
   * Metodo que ordena las marcaciones de salida
   * @param marcaciones string[]
   * @param periodos PseudoHorarioDto
   * @param indice number
   * @returns {[x: number]: string[]} Objeto de marcaciones del periodo
   */
  static ordenarPorEntrada(
    fechaActualYYYYMMDD: string,
    marcaciones: string[],
    periodos: PseudoHorarioDto,
    indice: number
  ) {
    const marcacionesEntrada = {
      [indice]: this.validarMarcacion(
        fechaActualYYYYMMDD,
        periodos[indice].entrada,
        marcaciones
      ),
    }
    return marcacionesEntrada
  }

  /**
   * Metodo que ordena las marcaciones de salida
   * @param marcaciones string[]
   * @param periodos PseudoHorarioDto
   * @param indice number
   * @returns {[x: number]: string[]} Objeto de marcaciones del periodo
   * @example
   *   marcaciones: string[] = [
        '08:01', '08:02', '08:03',
        '08:04', '08:10', '12:20',
        '12:30', '12:31', '13:00',
        '13:01', '14:05', '14:20',
        '18:20', '18:30', '18:33'
      ],
   *   periodos: PseudoHorarioDto = {
        '0': {
          entrada: { minimo: '06:00', maximo: '09:30', hora: '08:30' },
          salida: { minimo: '12:00', maximo: '13:30', hora: '12:30' }
        }
      },
   *   indice = 0
   * const marcaciones = ordenamientoDeMarcaciones.ordenarPorSalida(marcaciones, periodos,indice)
   * console.log(marcaciones) // { '0': [ '12:20', '12:30', '12:31', '13:00', '13:01' ] }
   * // 0: es el primer periodo
   * // 1: es el segundo periodo ... consecutivamente
   */
  static ordenarPorSalida(
    fechaActualYYYYMMDD: string,
    marcaciones: string[],
    periodos: PseudoHorarioDto,
    indice: number
  ) {
    const marcacionesSalida = {
      [indice]: this.validarMarcacion(
        fechaActualYYYYMMDD,
        periodos[indice].salida,
        marcaciones
      ),
    }
    return marcacionesSalida
  }

  /**
   * Metodo que valida marcaciones de salida o de entrada entes en rango de minimo y maximo
   * @param periodo PeriodoDto
   * @param marcaciones string[]
   * @returns {string[]} Array de marcaciones
   */
  static validarMarcacion(
    fechaActualYYYYMMDD: string,
    periodo: PeriodoDto,
    marcaciones: string[]
  ) {
    const marcacionesSalida: string[] = []
    for (const marcacion of marcaciones) {
      const _marcacion = HorarioHoraService.horaCadenaHHMMSSAFormatoHoraHHMMSS(
        fechaActualYYYYMMDD,
        marcacion
      )
      const periodoMinimo = HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
        fechaActualYYYYMMDD,
        periodo.minimo
      )
      const periodoMaximo = HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
        fechaActualYYYYMMDD,
        periodo.maximo
      )
      if (
        HorarioHoraService.compararHoraEntreHoras(
          _marcacion,
          periodoMinimo,
          periodoMaximo
        )
      ) {
        marcacionesSalida.push(marcacion)
      }
    }
    return marcacionesSalida
  }

  /**
   * Metodo que obtiene las primeras marcaciones 
   * @param marcacionesPeriodosEntrada MarcacionesDto[]
   * @returns {MarcacionDto[]} Objeto de primeras
   * @example
   *   marcacionesPeriodosEntrada: MarcacionesDto[] = [
  { '0': [ '08:01', '08:02', '08:03', '08:04', '08:10' ] },
  { '1': [ '14:05', '14:20' ] }
]
   * const primerasMarcaciones = ordenamientoDeMarcaciones.obtenerLaPrimeraMarcacion(marcacionesPeriodosEntrada)
   * console.log(primerasMarcaciones) // [ { '0': '08:01' }, { '1': '14:05' } ]
   * // 0: es el primer periodo
   * // 1: es el segundo periodo ... consecutivamente
   */
  static obtenerLaPrimeraMarcacion(
    marcacionesPeriodosEntrada: MarcacionesDto[]
  ) {
    const primerasMarcaciones: MarcacionDto[] = []
    for (const marcacionesEntradaPeriodo of Object.values(
      marcacionesPeriodosEntrada
    )) {
      const indice = Object.values(marcacionesPeriodosEntrada).indexOf(
        marcacionesEntradaPeriodo
      )
      const marcacion = {
        [indice]: Object.values(marcacionesEntradaPeriodo)[0][0],
      }
      primerasMarcaciones.push(marcacion)
    }
    return primerasMarcaciones
  }

  static obtenerLaUltimaMarcacion(marcacionesPeriodosSalida: MarcacionesDto[]) {
    const ultimasMarcaciones: MarcacionDto[] = []
    for (const marcacionesSalidaPeriodo of Object.values(
      marcacionesPeriodosSalida
    )) {
      const indice = Object.values(marcacionesPeriodosSalida).indexOf(
        marcacionesSalidaPeriodo
      )
      const marcacion = {
        [indice]: Object.values(marcacionesSalidaPeriodo)[0].pop(),
      }
      ultimasMarcaciones.push(marcacion)
    }
    return ultimasMarcaciones
  }

  static agruparMarcaciones(
    primerasMarcaciones: MarcacionDto[],
    ultimasMarcaciones: MarcacionDto[]
  ) {
    const marcacionesAgrupados: string[] = primerasMarcaciones.flatMap(
      (primer, index) => [
        Object.values(primer)[0],
        Object.values(ultimasMarcaciones[index])[0],
      ]
    )
    return marcacionesAgrupados
  }

  static reorganizarClavesArray(arrayDeObjetos: PseudoHorarioDto[]) {
    const nuevoArray: PseudoHorarioDto[] = arrayDeObjetos.map(
      (objeto, index) => {
        const nuevaClave = Number(index)
        const periodo = Object.values(objeto).reduce((acumulador, objeto) => {
          return { ...acumulador, ...objeto }
        }, {})
        const nuevoObjeto = {
          [nuevaClave]: periodo as PseudoPeriodoDto,
        }
        return nuevoObjeto
      }
    )
    return nuevoArray
  }
}
