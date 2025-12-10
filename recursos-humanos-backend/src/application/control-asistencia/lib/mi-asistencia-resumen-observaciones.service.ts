import {
  AusenciaAsistenciaType,
  EstadoSolicitudSalida,
  TipoPermisosNombreCompleto,
} from '../../../common/constants'
import { ObservacionAsistencia } from '../dto/data.dto'
import { Asistencia } from '../entity/asistencia.entity'
import { Injectable } from '@nestjs/common'
import { SolicitudesSalida } from '../dto/asistencia.dto'
import { Periodo } from '../entity/periodo.entity'
import dayjs from 'dayjs'
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'
import { DateService } from 'src/common/lib/date.service'
import { FeriadosService } from '../service/feriados.service'

dayjs.extend(isSameOrAfter)

export interface ObservacionOmisionAusenciaType {
  entrada: string | null
  salida: string | null
  arrayObservacionEntrada: Array<ObservacionAsistencia>
  arrayObservacionSalida: Array<ObservacionAsistencia>
  horaEntrada: string
  horaSalida: string
  solicitudesSalida: Array<SolicitudesSalida>
  periodos: Array<Periodo>
  evualuarOmisionEntrada?: boolean
}

export interface ObservacionPeriodoType {
  horaMarcado: string | null
  entrada: string | null
  salida: string | null
  arrayObservacionEntrada: ObservacionAsistencia[]
  arrayObservacionSalida: ObservacionAsistencia[]
  horaEntrada: string
  horaSalida: string
  solicitudesSalida: Array<SolicitudesSalida>
  periodos: Array<Periodo>
  entradaMaxima?: string
  esEntrada?: boolean
}

@Injectable()
export class MiAsistenciaResumenObservacionesService {
  constructor(private readonly feriadosService: FeriadosService) {}

  async obtenerTotalObservaciones(asistencias: Array<Asistencia>): Promise<{
    cantidadOmisionesMarcado: number
    cantidadAusencias: number
    cantidadInasistencias: number
    cantidadVacaciones: number
    cantidadLicencias: number
    cantidadLicenciasCGH: number
  }> {
    const {
      omisiones,
      ausencias,
      inasistencias,
      vacaciones,
      licencias,
      licenciasCGH,
    } = await this.obtenerObservacionesPeriodo(asistencias)

    return {
      cantidadOmisionesMarcado: omisiones,
      cantidadAusencias: ausencias,
      cantidadInasistencias: inasistencias,
      cantidadVacaciones: vacaciones,
      cantidadLicencias: licencias,
      cantidadLicenciasCGH: licenciasCGH,
    }
  }

  obtenerCantidadPermisos(solicitudesSalida, tipo: string): number {
    const resultado = solicitudesSalida.filter((solicitud) => {
      return (
        solicitud.tipoSolicitud.toUpperCase().indexOf(tipo) > -1 &&
        solicitud.estado === EstadoSolicitudSalida.CUMPLE
      )
    })
    return resultado.length
  }

  async obtenerCantidadObservaciones(
    observaciones: ObservacionAsistencia[],
    tipoObservacion: string
  ): Promise<number> {
    const tipo = tipoObservacion.toUpperCase()
    const resultado = observaciones.filter((observacion) => {
      return observacion.observacion.toUpperCase().indexOf(tipo) > -1
    })
    return resultado.length
  }

  async obtenerObservacionesPeriodo(asistencias: Array<Asistencia>) {
    let omisiones = 0
    let ausencias = 0
    let inasistencias = 0
    let vacaciones = 0
    let licencias = 0
    let licenciasCGH = 0
    let observaciones: ObservacionAsistencia[] = []
    for (const asistencia of asistencias) {
      const verificarFeriado =
        await this.feriadosService.verificarFeriadoPorFecha(asistencia.fecha)
      if (verificarFeriado) {
        continue
      }
      observaciones = asistencia.arrayObservacionEntradaPrimerPeriodo?.concat(
        asistencia.arrayObservacionSalidaPrimerPeriodo,
        asistencia.arrayObservacionEntradaSegundoPeriodo,
        asistencia.arrayObservacionSalidaSegundoPeriodo
      )
      const observacionesAusencia =
        asistencia.arrayObservacionEntradaPrimerPeriodo?.concat(
          asistencia.arrayObservacionEntradaSegundoPeriodo
        )
      omisiones =
        (await this.obtenerCantidadObservaciones(
          observaciones,
          AusenciaAsistenciaType.OMISION
        )) + omisiones
      ausencias =
        (await this.obtenerCantidadObservaciones(
          observacionesAusencia,
          AusenciaAsistenciaType.AUSENCIA
        )) + ausencias
      inasistencias =
        (await this.obtenerCantidadObservaciones(
          observaciones,
          AusenciaAsistenciaType.INASISTENCIA
        )) + inasistencias
      vacaciones =
        (await this.obtenerCantidadPermisos(
          asistencia.solicitudesSalida,
          AusenciaAsistenciaType.VACACIONES
        )) + vacaciones
      licencias =
        (await this.obtenerCantidadPermisos(
          asistencia.solicitudesSalida,
          TipoPermisosNombreCompleto.PERMISO_OFICIAL
        )) + licencias
      licenciasCGH =
        (await this.obtenerCantidadPermisos(
          asistencia.solicitudesSalida,
          TipoPermisosNombreCompleto.PERMISO_CON_GOCE_DE_HABERES
        )) + licenciasCGH
    }
    return {
      omisiones,
      ausencias,
      inasistencias,
      vacaciones,
      licencias,
      licenciasCGH,
    }
  }

  cantidadAusenciasPorDia(asistencia: Asistencia): number {
    const {
      entradaPrimerPeriodo,
      salidaPrimerPeriodo,
      arrayObservacionEntradaPrimerPeriodo,
      arrayObservacionSalidaPrimerPeriodo,
      entradaSegundoPeriodo,
      salidaSegundoPeriodo,
      arrayObservacionEntradaSegundoPeriodo,
      arrayObservacionSalidaSegundoPeriodo,
      horario,
      fecha,
    } = asistencia
    let cantidadAusencias = 0
    const { periodos } = horario
    const periodosOrdenados = this.ordenarPeriodos(periodos)

    const fechaActual = dayjs().format('YYYY-MM-DD')
    const horaActual = dayjs().format('HH:mm')
    const esHoy = fecha === fechaActual
    const esHoraActualMayorSalidaMaximaPrimerPeriodo = dayjs(
      horaActual,
      'HH:mm'
    ).isAfter(dayjs(periodosOrdenados[0].salidaMaxima, 'HH:mm'))

    if (esHoy) {
      if (periodos.length > 1) {
        const esHoraActualMayorSalidaMaximaSegundoPeriodo = dayjs(
          horaActual,
          'HH:mm'
        ).isAfter(dayjs(periodosOrdenados[1].salidaMaxima, 'HH:mm'))

        if (esHoraActualMayorSalidaMaximaPrimerPeriodo) {
          if (
            this.esAusencia(
              entradaPrimerPeriodo,
              salidaPrimerPeriodo,
              arrayObservacionEntradaPrimerPeriodo,
              arrayObservacionSalidaPrimerPeriodo,
              periodosOrdenados[0].horaEntrada,
              periodosOrdenados[0].horaSalida
            )
          ) {
            cantidadAusencias++
          }
        }
        if (esHoraActualMayorSalidaMaximaSegundoPeriodo) {
          if (
            this.esAusencia(
              entradaSegundoPeriodo,
              salidaSegundoPeriodo,
              arrayObservacionEntradaSegundoPeriodo,
              arrayObservacionSalidaSegundoPeriodo,
              periodosOrdenados[1].horaEntrada,
              periodosOrdenados[1].horaSalida
            )
          ) {
            cantidadAusencias++
          }
        }
      } else {
        if (esHoraActualMayorSalidaMaximaPrimerPeriodo) {
          if (
            this.esAusencia(
              entradaPrimerPeriodo,
              salidaPrimerPeriodo,
              arrayObservacionEntradaPrimerPeriodo,
              arrayObservacionSalidaPrimerPeriodo,
              periodos[0].horaEntrada,
              periodos[0].horaSalida
            )
          ) {
            cantidadAusencias++
          }
        }
      }
    } else {
      if (periodos.length > 1) {
        if (
          this.esAusencia(
            entradaPrimerPeriodo,
            salidaPrimerPeriodo,
            arrayObservacionEntradaPrimerPeriodo,
            arrayObservacionSalidaPrimerPeriodo,
            periodosOrdenados[0].horaEntrada,
            periodosOrdenados[0].horaSalida
          )
        ) {
          cantidadAusencias++
        }
        if (
          this.esAusencia(
            entradaSegundoPeriodo,
            salidaSegundoPeriodo,
            arrayObservacionEntradaSegundoPeriodo,
            arrayObservacionSalidaSegundoPeriodo,
            periodosOrdenados[1].horaEntrada,
            periodosOrdenados[1].horaSalida
          )
        ) {
          cantidadAusencias++
        }
      } else {
        if (
          this.esAusencia(
            entradaPrimerPeriodo,
            salidaPrimerPeriodo,
            arrayObservacionEntradaPrimerPeriodo,
            arrayObservacionSalidaPrimerPeriodo,
            periodos[0].horaEntrada,
            periodos[0].horaSalida
          )
        ) {
          cantidadAusencias++
        }
      }
    }

    return cantidadAusencias
  }

  cantidadOmisionesMarcadoPorDia(asistencia: Asistencia): number {
    const {
      entradaPrimerPeriodo,
      salidaPrimerPeriodo,
      arrayObservacionEntradaPrimerPeriodo,
      arrayObservacionSalidaPrimerPeriodo,
      entradaSegundoPeriodo,
      salidaSegundoPeriodo,
      arrayObservacionEntradaSegundoPeriodo,
      arrayObservacionSalidaSegundoPeriodo,
      horario,
      solicitudesSalida,
    } = asistencia

    const { periodos } = horario
    const periodosOrdenados = this.ordenarPeriodos(periodos)

    const fechaActual = dayjs().format('YYYY-MM-DD')
    const horaActual = dayjs().format('HH:mm')

    const esHoy = asistencia.fecha === fechaActual

    const esHoraActualMayorSalidaMaximaPrimerPeriodo = dayjs(
      horaActual,
      'HH:mm'
    ).isAfter(dayjs(periodosOrdenados[0].salidaMaxima, 'HH:mm'))
    const esHoraActualMayorEntradaMaximaPrimerPeriodo = dayjs(
      horaActual,
      'HH:mm'
    ).isAfter(dayjs(periodosOrdenados[0].entradaMaxima, 'HH:mm'))

    let cantidadOmisiones = 0

    if (esHoy) {
      if (periodos.length > 1) {
        const esHoraActualMayorSalidaMaximaSegundoPeriodo = dayjs(
          horaActual,
          'HH:mm'
        ).isAfter(dayjs(periodosOrdenados[1].salidaMaxima, 'HH:mm'))

        const esHoraActualMayorEntradaMaximaSegundoPeriodo = dayjs(
          horaActual,
          'HH:mm'
        ).isAfter(dayjs(periodosOrdenados[1].entradaMaxima, 'HH:mm'))
        if (esHoraActualMayorEntradaMaximaPrimerPeriodo) {
          if (
            this.esOmisionMarcado({
              entrada: entradaPrimerPeriodo,
              salida: salidaPrimerPeriodo,
              arrayObservacionEntrada: arrayObservacionEntradaPrimerPeriodo,
              arrayObservacionSalida: arrayObservacionSalidaPrimerPeriodo,
              horaEntrada: periodosOrdenados[0].horaEntrada,
              horaSalida: periodosOrdenados[0].horaSalida,
              solicitudesSalida,
              periodos: periodosOrdenados,
              evualuarOmisionEntrada: true,
            })
          ) {
            cantidadOmisiones++
          }
        }
        if (esHoraActualMayorSalidaMaximaPrimerPeriodo) {
          if (
            this.esOmisionMarcado({
              entrada: entradaPrimerPeriodo,
              salida: salidaPrimerPeriodo,
              arrayObservacionEntrada: arrayObservacionEntradaPrimerPeriodo,
              arrayObservacionSalida: arrayObservacionSalidaPrimerPeriodo,
              horaEntrada: periodosOrdenados[0].horaEntrada,
              horaSalida: periodosOrdenados[0].horaSalida,
              solicitudesSalida,
              periodos: periodosOrdenados,
              evualuarOmisionEntrada: false,
            })
          ) {
            cantidadOmisiones++
          }
        }
        if (esHoraActualMayorEntradaMaximaSegundoPeriodo) {
          if (
            this.esOmisionMarcado({
              entrada: entradaSegundoPeriodo,
              salida: salidaSegundoPeriodo,
              arrayObservacionEntrada: arrayObservacionEntradaSegundoPeriodo,
              arrayObservacionSalida: arrayObservacionSalidaSegundoPeriodo,
              horaEntrada: periodosOrdenados[1].horaEntrada,
              horaSalida: periodosOrdenados[1].horaSalida,
              solicitudesSalida,
              periodos: periodosOrdenados,
              evualuarOmisionEntrada: true,
            })
          ) {
            cantidadOmisiones++
          }
        }
        if (esHoraActualMayorSalidaMaximaSegundoPeriodo) {
          if (
            this.esOmisionMarcado({
              entrada: entradaSegundoPeriodo,
              salida: salidaSegundoPeriodo,
              arrayObservacionEntrada: arrayObservacionEntradaSegundoPeriodo,
              arrayObservacionSalida: arrayObservacionSalidaSegundoPeriodo,
              horaEntrada: periodosOrdenados[1].horaEntrada,
              horaSalida: periodosOrdenados[1].horaSalida,
              solicitudesSalida,
              periodos: periodosOrdenados,
              evualuarOmisionEntrada: false,
            })
          ) {
            cantidadOmisiones++
          }
        }
      } else {
        if (esHoraActualMayorEntradaMaximaPrimerPeriodo) {
          if (
            this.esOmisionMarcado({
              entrada: entradaPrimerPeriodo,
              salida: salidaPrimerPeriodo,
              arrayObservacionEntrada: arrayObservacionEntradaPrimerPeriodo,
              arrayObservacionSalida: arrayObservacionSalidaPrimerPeriodo,
              horaEntrada: periodos[0].horaEntrada,
              horaSalida: periodos[0].horaSalida,
              solicitudesSalida,
              periodos: periodosOrdenados,
              evualuarOmisionEntrada: true,
            })
          ) {
            cantidadOmisiones++
          }
        }
        if (esHoraActualMayorSalidaMaximaPrimerPeriodo) {
          if (
            this.esOmisionMarcado({
              entrada: entradaPrimerPeriodo,
              salida: salidaPrimerPeriodo,
              arrayObservacionEntrada: arrayObservacionEntradaPrimerPeriodo,
              arrayObservacionSalida: arrayObservacionSalidaPrimerPeriodo,
              horaEntrada: periodos[0].horaEntrada,
              horaSalida: periodos[0].horaSalida,
              solicitudesSalida,
              periodos: periodosOrdenados,
              evualuarOmisionEntrada: false,
            })
          ) {
            cantidadOmisiones++
          }
        }
      }
    } else {
      if (periodos.length > 1) {
        if (
          this.esOmisionMarcado({
            entrada: entradaPrimerPeriodo,
            salida: salidaPrimerPeriodo,
            arrayObservacionEntrada: arrayObservacionEntradaPrimerPeriodo,
            arrayObservacionSalida: arrayObservacionSalidaPrimerPeriodo,
            horaEntrada: periodosOrdenados[0].horaEntrada,
            horaSalida: periodosOrdenados[0].horaSalida,
            solicitudesSalida,
            periodos: periodosOrdenados,
            evualuarOmisionEntrada: true,
          })
        ) {
          cantidadOmisiones++
        }
        if (
          this.esOmisionMarcado({
            entrada: entradaPrimerPeriodo,
            salida: salidaPrimerPeriodo,
            arrayObservacionEntrada: arrayObservacionEntradaPrimerPeriodo,
            arrayObservacionSalida: arrayObservacionSalidaPrimerPeriodo,
            horaEntrada: periodosOrdenados[0].horaEntrada,
            horaSalida: periodosOrdenados[0].horaSalida,
            solicitudesSalida,
            periodos: periodosOrdenados,
            evualuarOmisionEntrada: false,
          })
        ) {
          cantidadOmisiones++
        }

        if (
          this.esOmisionMarcado({
            entrada: entradaSegundoPeriodo,
            salida: salidaSegundoPeriodo,
            arrayObservacionEntrada: arrayObservacionEntradaSegundoPeriodo,
            arrayObservacionSalida: arrayObservacionSalidaSegundoPeriodo,
            horaEntrada: periodosOrdenados[1].horaEntrada,
            horaSalida: periodosOrdenados[1].horaSalida,
            solicitudesSalida,
            periodos: periodosOrdenados,
            evualuarOmisionEntrada: true,
          })
        ) {
          cantidadOmisiones++
        }
        if (
          this.esOmisionMarcado({
            entrada: entradaSegundoPeriodo,
            salida: salidaSegundoPeriodo,
            arrayObservacionEntrada: arrayObservacionEntradaSegundoPeriodo,
            arrayObservacionSalida: arrayObservacionSalidaSegundoPeriodo,
            horaEntrada: periodosOrdenados[1].horaEntrada,
            horaSalida: periodosOrdenados[1].horaSalida,
            solicitudesSalida,
            periodos: periodosOrdenados,
            evualuarOmisionEntrada: false,
          })
        ) {
          cantidadOmisiones++
        }
      } else {
        if (
          this.esOmisionMarcado({
            entrada: entradaPrimerPeriodo,
            salida: salidaPrimerPeriodo,
            arrayObservacionEntrada: arrayObservacionEntradaPrimerPeriodo,
            arrayObservacionSalida: arrayObservacionSalidaPrimerPeriodo,
            horaEntrada: periodos[0].horaEntrada,
            horaSalida: periodos[0].horaSalida,
            solicitudesSalida,
            periodos: periodosOrdenados,
            evualuarOmisionEntrada: true,
          })
        ) {
          cantidadOmisiones++
        }
        if (
          this.esOmisionMarcado({
            entrada: entradaPrimerPeriodo,
            salida: salidaPrimerPeriodo,
            arrayObservacionEntrada: arrayObservacionEntradaPrimerPeriodo,
            arrayObservacionSalida: arrayObservacionSalidaPrimerPeriodo,
            horaEntrada: periodos[0].horaEntrada,
            horaSalida: periodos[0].horaSalida,
            solicitudesSalida,
            periodos: periodosOrdenados,
            evualuarOmisionEntrada: false,
          })
        ) {
          cantidadOmisiones++
        }
      }
    }

    return cantidadOmisiones
  }

  cantidadInasistenciasPorDia(asistencia: Asistencia): number {
    const {
      entradaPrimerPeriodo,
      entradaSegundoPeriodo,
      horario,
      arrayObservacionEntradaPrimerPeriodo,
      arrayObservacionEntradaSegundoPeriodo,
    } = asistencia
    const { periodos } = horario
    const periodosOrdenados = this.ordenarPeriodos(periodos)

    let cantidadInasistencias = 0

    if (periodos.length > 1) {
      if (
        this.esInasistencia(
          entradaPrimerPeriodo,
          periodosOrdenados[0].entradaMaxima,
          arrayObservacionEntradaPrimerPeriodo
        )
      ) {
        cantidadInasistencias++
      }
      if (
        this.esInasistencia(
          entradaSegundoPeriodo,
          periodosOrdenados[1].entradaMaxima,
          arrayObservacionEntradaSegundoPeriodo
        )
      ) {
        cantidadInasistencias++
      }
    } else {
      if (
        this.esInasistencia(
          entradaPrimerPeriodo,
          periodos[0].entradaMaxima,
          arrayObservacionEntradaPrimerPeriodo
        )
      ) {
        cantidadInasistencias++
      }
    }

    return cantidadInasistencias
  }

  esOmisionMarcado({
    entrada,
    salida,
    arrayObservacionEntrada,
    arrayObservacionSalida,
    horaEntrada,
    horaSalida,
    solicitudesSalida,
    periodos,
    evualuarOmisionEntrada,
  }: ObservacionOmisionAusenciaType): boolean {
    const tieneOmision = arrayObservacionSalida.some(
      (item) => item.observacion === AusenciaAsistenciaType.OMISION
    )
    const tieneAusencia = arrayObservacionSalida.some(
      (item) => item.observacion === AusenciaAsistenciaType.AUSENCIA
    )
    const esEntradaOmision =
      entrada === null || entrada === AusenciaAsistenciaType.NO_MARCO
    const esSalidaOmision =
      salida === null || salida === AusenciaAsistenciaType.NO_MARCO
    const esEntradaConSolicitudSalida =
      arrayObservacionEntrada &&
      arrayObservacionEntrada.length > 0 &&
      arrayObservacionEntrada.some(
        (observacion) => observacion.horaInicio === horaEntrada
      )
    const esSalidaConSolicitudSalida =
      arrayObservacionSalida &&
      arrayObservacionSalida.length > 0 &&
      arrayObservacionSalida.some(
        (observacion) =>
          (observacion.horaFin === horaSalida ||
            observacion.horaInicio === horaSalida) &&
          !observacion.observacion.includes(AusenciaAsistenciaType.COMPENSACION)
      )
    if (esEntradaOmision && esSalidaOmision) {
      if (this.tieneSolicitudSalidaTodoElDia(solicitudesSalida, periodos)) {
        return false
      }
      if (
        this.tieneSolicitudSalidaTodoElPeriodo(
          solicitudesSalida,
          horaEntrada,
          horaSalida
        )
      ) {
        return false
      }
    }

    if (
      !esEntradaOmision &&
      esSalidaOmision &&
      evualuarOmisionEntrada &&
      solicitudesSalida.length > 0 &&
      tieneOmision
    ) {
      return true
    }

    if (!esEntradaOmision && !esSalidaOmision) {
      return false
    }

    if (evualuarOmisionEntrada) {
      if (esEntradaOmision && !esSalidaOmision) {
        if (arrayObservacionEntrada && arrayObservacionSalida) {
          if (
            arrayObservacionEntrada.some(
              (observacion) =>
                observacion.tipo === AusenciaAsistenciaType.OMISION
            )
          ) {
            return false
          } else {
            return !arrayObservacionEntrada.some(
              (observacion) =>
                observacion.horaInicio === horaEntrada ||
                observacion.horaFin >= horaSalida
            )
          }
        }
      }
      if (!esEntradaOmision && esSalidaOmision) {
        return false
      }
      if (esEntradaConSolicitudSalida && !esSalidaConSolicitudSalida) {
        return false
      }
      if (!esEntradaConSolicitudSalida && esSalidaConSolicitudSalida) {
        if (
          arrayObservacionEntrada.some(
            (observacion) => observacion.tipo === AusenciaAsistenciaType.OMISION
          ) ||
          arrayObservacionSalida.some(
            (observacion) => observacion.tipo === AusenciaAsistenciaType.OMISION
          )
        ) {
          return false
        }
        return true
      }
      if (!esEntradaConSolicitudSalida && !esSalidaConSolicitudSalida) {
        return false
      }
    } else {
      if (!esEntradaOmision && esSalidaOmision) {
        if (arrayObservacionEntrada && arrayObservacionSalida) {
          if (
            arrayObservacionSalida.some(
              (observacion) =>
                observacion.tipo === AusenciaAsistenciaType.OMISION
            )
          ) {
            return false
          } else if (
            arrayObservacionSalida.some((observacion) =>
              observacion.observacion.includes(
                AusenciaAsistenciaType.COMPENSACION
              )
            )
          ) {
            return arrayObservacionSalida.some(
              (observacion) =>
                observacion.observacion.includes(
                  AusenciaAsistenciaType.COMPENSACION
                ) && observacion.horaFin >= horaSalida
            )
          } else {
            const validarOmision = !arrayObservacionSalida.some(
              (observacion) =>
                observacion.horaInicio === horaEntrada ||
                observacion.horaFin >= horaSalida
            )

            if (validarOmision && !tieneAusencia) return true
          }
        }
      }
      if (esEntradaOmision && !esSalidaOmision) {
        return false
      }
      if (esEntradaConSolicitudSalida && !esSalidaConSolicitudSalida) {
        if (
          arrayObservacionSalida.some(
            (observacion) => observacion.tipo === AusenciaAsistenciaType.OMISION
          ) ||
          arrayObservacionEntrada.some(
            (observacion) => observacion.tipo === AusenciaAsistenciaType.OMISION
          )
        ) {
          return false
        }
        if (!tieneAusencia) {
          return true
        }
      }
      if (!esEntradaConSolicitudSalida && esSalidaConSolicitudSalida) {
        return false
      }
      if (!esEntradaConSolicitudSalida && !esSalidaConSolicitudSalida) {
        return false
      }
    }

    return false
  }

  esInasistencia(
    entrada: string | null,
    entradaMaxima: string | null,
    arrayObservacionEntrada: Array<ObservacionAsistencia>
  ): boolean {
    const horaEntrada = dayjs(entrada, 'HH:mm')
    const horaEntradaMaxima = dayjs(entradaMaxima, 'HH:mm')

    if (horaEntrada.isValid() && horaEntradaMaxima.isValid()) {
      if (dayjs(horaEntrada).isSameOrAfter(horaEntradaMaxima)) {
        return !arrayObservacionEntrada?.some(
          (observacion) =>
            observacion.horaFin >= horaEntradaMaxima.format('HH:mm')
        )
      }
    }
    return false
  }

  esAusencia(
    entrada: string | null,
    salida: string | null,
    arrayObservacionEntrada: Array<ObservacionAsistencia>,
    arrayObservacionSalida: Array<ObservacionAsistencia>,
    horaEntrada: string,
    horaSalida: string
  ): boolean {
    const esEntradaAusencia =
      entrada === null || entrada === AusenciaAsistenciaType.NO_MARCO
    const esSalidaAusencia =
      salida === null || salida === AusenciaAsistenciaType.NO_MARCO
    const marcacionesSalida =
      salida !== null && salida !== AusenciaAsistenciaType.NO_MARCO
        ? salida.split(',')
        : []

    const estaEnRango = (hora: string | null, horaAComparar: string) => {
      const horaEntrada = dayjs(hora, 'HH:mm')
      const horaComparar = dayjs(horaAComparar, 'HH:mm')
      const diezMinutosAntes = horaComparar.subtract(10, 'minute')
      if (horaEntrada.isValid() && horaComparar.isValid()) {
        return horaEntrada > diezMinutosAntes && horaEntrada >= horaComparar
      }
      return false
    }

    if (esEntradaAusencia && esSalidaAusencia) {
      if (arrayObservacionEntrada && arrayObservacionEntrada) {
        if (
          arrayObservacionEntrada.some(
            (observacion) =>
              observacion.tipo === TipoPermisosNombreCompleto.RESPALDO_SALIDA
          )
        ) {
          return false
        }
        if (
          arrayObservacionSalida.some(
            (observacion) =>
              observacion.tipo === TipoPermisosNombreCompleto.RESPALDO_SALIDA
          )
        ) {
          return false
        }

        if (
          arrayObservacionSalida.some(
            (observacion) =>
              observacion.tipo === AusenciaAsistenciaType.AUSENCIA
          )
        ) {
          return true
        }
      }
      const observacionesEntrada = arrayObservacionEntrada
        ? arrayObservacionEntrada.filter(
            (observacion) =>
              observacion.tipo !== AusenciaAsistenciaType.OMISION &&
              (observacion.horaInicio === horaEntrada ||
                observacion.horaFin === horaSalida)
          )
        : []

      const observacionesSalida = arrayObservacionSalida
        ? arrayObservacionSalida.filter(
            (observacion) =>
              observacion.tipo !== AusenciaAsistenciaType.OMISION &&
              !observacion.observacion.includes(
                AusenciaAsistenciaType.COMPENSACION
              ) &&
              (observacion.horaInicio === horaEntrada ||
                observacion.horaFin >= horaSalida ||
                observacion.horaInicio === horaSalida)
          )
        : []

      if (
        observacionesEntrada.length === 0 &&
        observacionesSalida.length === 0
      ) {
        return true
      }
    } else {
      if (marcacionesSalida.length > 1) {
        const arrayObservacionSalidaFiltrada = arrayObservacionSalida
          .filter(
            (observacion) =>
              observacion.horaInicio !== '' &&
              observacion.horaFin !== '' &&
              observacion.tipo !== AusenciaAsistenciaType.OMISION
          )
          .sort((a, b) =>
            dayjs(a.horaInicio, 'HH:mm').diff(dayjs(b.horaInicio, 'HH:mm'))
          )

        if (arrayObservacionSalidaFiltrada.length > 0) {
          const cantidadMarcacionesSalida = marcacionesSalida.length
          if (cantidadMarcacionesSalida >= 3) {
            const maracacionesOrdenadas = marcacionesSalida.sort((a, b) =>
              dayjs(a, 'HH:mm').diff(dayjs(b, 'HH:mm'))
            )
            const primeraMarcacion = maracacionesOrdenadas[0]
            const segundaMarcacion = maracacionesOrdenadas[1]
            const terceraMarcacion = maracacionesOrdenadas[2]

            if (arrayObservacionSalidaFiltrada.length === 2) {
              const horaInicio = arrayObservacionSalidaFiltrada[0].horaInicio
              const horaFin = arrayObservacionSalidaFiltrada[0].horaFin
              const horaInicioSegundo =
                arrayObservacionSalidaFiltrada[1].horaInicio
              const horaFinSegundo = arrayObservacionSalidaFiltrada[1].horaFin
              if (
                !estaEnRango(primeraMarcacion, horaInicio) ||
                !estaEnRango(segundaMarcacion, horaFin)
              ) {
                return true
              }
              if (horaFinSegundo === horaSalida) {
                return !estaEnRango(terceraMarcacion, horaInicioSegundo)
              }
              if (
                !estaEnRango(segundaMarcacion, horaInicioSegundo) ||
                !estaEnRango(terceraMarcacion, horaFinSegundo)
              ) {
                return true
              }
              return false
            }

            const horaInicio = arrayObservacionSalidaFiltrada[0].horaInicio
            const horaFin = arrayObservacionSalidaFiltrada[0].horaFin
            return (
              !estaEnRango(primeraMarcacion, horaInicio) ||
              !estaEnRango(segundaMarcacion, horaFin)
            )
          } else {
            const primeraMarcacion = marcacionesSalida[0]
            const segundaMarcacion = marcacionesSalida[1]
            const horaInicio = arrayObservacionSalidaFiltrada[0].horaInicio

            return (
              estaEnRango(primeraMarcacion, horaInicio) &&
              segundaMarcacion < horaSalida
            )
          }
        }
      } else {
        if (marcacionesSalida.length === 1) {
          if (marcacionesSalida[0] < horaSalida) {
            return !arrayObservacionSalida?.some(
              (observacion) => observacion.horaFin === horaSalida
            )
          }
        }
      }
    }

    const esAusencia = arrayObservacionSalida.some(
      (observacion) =>
        observacion.horaFin === '' &&
        observacion.observacion === AusenciaAsistenciaType.AUSENCIA
    )

    if (esAusencia && esSalidaAusencia) {
      return true
    }

    return false
  }

  ordenarPeriodos(periodos: Array<Periodo>): Array<Periodo> {
    return periodos.sort((a, b) =>
      dayjs(a.horaEntrada, 'HH:mm').diff(dayjs(b.horaEntrada, 'HH:mm')) > 0
        ? 1
        : -1
    )
  }

  private tieneSolicitudSalidaTodoElDia(
    solicitudSalida: Array<SolicitudesSalida>,
    periodos: Array<Periodo>
  ): boolean {
    if (periodos.length > 1) {
      return solicitudSalida.some(
        (solicitud) =>
          solicitud.horaInicio === periodos[0].horaEntrada &&
          solicitud.horaFin >= periodos[1].horaSalida
      )
    }
    return solicitudSalida.some(
      (solicitud) =>
        solicitud.horaInicio === periodos[0].horaEntrada &&
        solicitud.horaFin >= periodos[0].horaSalida
    )
  }

  private tieneSolicitudSalidaTodoElPeriodo(
    solicitudSalida: Array<SolicitudesSalida>,
    horaEntrada: string,
    horaSalida: string
  ): boolean {
    return solicitudSalida.some(
      (solicitud) =>
        solicitud.horaInicio === horaEntrada && solicitud.horaFin >= horaSalida
    )
  }

  formatearMarcacion(marcacion: string | null) {
    if (marcacion && marcacion?.includes(':') && !marcacion?.includes('OM')) {
      return DateService.formatearHoraHHmm(marcacion)
    }
    return marcacion
  }

  obtenerMarcacion(asistencia: Asistencia, index: number) {
    let marcacionEntrada: string | null = null
    let marcacionSalida: string | null = null
    if (!index) {
      if (asistencia.entradaPrimerPeriodo?.includes('OM')) {
        marcacionEntrada = asistencia.entradaPrimerPeriodo
      }
      if (asistencia.salidaPrimerPeriodo?.includes('OM')) {
        marcacionSalida = asistencia.salidaPrimerPeriodo
      }
      if (
        asistencia.entradaPrimerPeriodo?.includes(':') &&
        !asistencia.entradaPrimerPeriodo?.includes('OM')
      ) {
        marcacionEntrada = DateService.formatearHoraHHmm(
          asistencia.entradaPrimerPeriodo
        )
      }
      if (
        asistencia.salidaPrimerPeriodo?.includes(':') &&
        !asistencia.salidaPrimerPeriodo?.includes('OM')
      ) {
        marcacionSalida = DateService.formatearHoraHHmm(
          asistencia.salidaPrimerPeriodo
        )
      }
      return {
        marcacionEntrada,
        marcacionSalida,
      }
    }
    if (asistencia.entradaSegundoPeriodo?.includes('OM')) {
      marcacionEntrada = asistencia.entradaSegundoPeriodo
    }
    if (asistencia.salidaSegundoPeriodo?.includes('OM')) {
      marcacionSalida = asistencia.salidaSegundoPeriodo
    }
    if (
      asistencia.entradaSegundoPeriodo?.includes(':') &&
      !asistencia.entradaSegundoPeriodo?.includes('OM')
    ) {
      marcacionEntrada = DateService.formatearHoraHHmm(
        asistencia.entradaSegundoPeriodo
      )
    }
    if (
      asistencia.salidaSegundoPeriodo?.includes(':') &&
      !asistencia.salidaSegundoPeriodo?.includes('OM')
    ) {
      marcacionSalida = DateService.formatearHoraHHmm(
        asistencia.salidaSegundoPeriodo
      )
    }
    return {
      marcacionEntrada,
      marcacionSalida,
    }
  }
}
