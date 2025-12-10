import { Injectable } from '@nestjs/common'
import { Horario } from '../entity/horario.entity'
import { HorarioHoraService } from '../../../common/lib/horario-hora/hora.service'
import {
  AusenciaAsistenciaType,
  ConceptoFaltaAsistenciaType,
} from '../../../common/constants'
import { SolicitudSalida } from '../../solicitud-salida/entities/solicitud-salida.entity'
import { DetalleCompensacion } from '../../solicitud-salida/entities/detalle-compensacion.entity'
import { Periodo } from '../entity/periodo.entity'
import {
  ObservacionesDto,
  PermisoConsiderarAtrasoDto,
  TipoObservacionesDto,
  TipoPeriodoDto,
} from '../dto/asistencias-observaciones.dto'
import { PermisoReporteDto } from '../../reportes/dto/asistencias-reportes.dto'
import { DateService } from '../../../common/lib/date.service'
import { DetalleSolicitudSalida } from '../../../application/solicitud-salida/entities/detalle-solicitud-salida.entity'
import { Dayjs } from 'dayjs'
import { SolicitudesSalida } from '../dto/asistencia.dto'

const textoVacio = null
@Injectable()
export class manejoDeObservaciones {
  static clasificarPeriodoSolicitudSalida(
    solicitudSalida: PermisoReporteDto[] | null,
    horario: Horario,
    fecha: string
  ) {
    if (!solicitudSalida) return solicitudSalida
    const solicitudes: PermisoReporteDto[] = []
    for (const solicitud of solicitudSalida) {
      if (
        DateService.obtenerFecha(solicitud.fecha).isSame(
          DateService.obtenerFecha(fecha)
        )
      ) {
        let segundoPeriodo = false
        for (const periodo of horario.periodos) {
          if (
            HorarioHoraService.compararHoraIgualOMenor(
              HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                fecha,
                periodo.horaEntrada
              ),
              HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                fecha,
                solicitud.horaInicio
              )
            ) &&
            HorarioHoraService.compararHoraIgualOMenor(
              HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                fecha,
                solicitud.horaFin
              ),
              HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                fecha,
                periodo.horaSalida
              )
            )
          ) {
            solicitudes.push({
              ...solicitud,
              primerPeriodo: !segundoPeriodo,
              segundoPeriodo: segundoPeriodo,
            })
          } else if (
            solicitud.omision &&
            HorarioHoraService.compararHoraIgualOMenor(
              HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                fecha,
                periodo.entradaMinima
              ),
              HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                fecha,
                solicitud.horaInicio
              )
            ) &&
            HorarioHoraService.compararHoraIgualOMenor(
              HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                fecha,
                solicitud.horaFin
              ),
              HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
                fecha,
                periodo.salidaMaxima
              )
            )
          ) {
            solicitudes.push({
              ...solicitud,
              primerPeriodo: !segundoPeriodo,
              segundoPeriodo: segundoPeriodo,
            })
          }
          segundoPeriodo = true
        }
      }
    }
    return solicitudes
  }

  static concatenarFechaYHora(fecha: string, hora: string) {
    return HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(fecha, hora)
  }

  static obtenerHorario(fecha: string, horario: Horario) {
    const horaEntradaMinPrimerPeriodo = this.concatenarFechaYHora(
      fecha,
      horario.periodos[0].entradaMinima
    )
    const horaEntradaMaxPrimerPeriodo = this.concatenarFechaYHora(
      fecha,
      horario.periodos[0].entradaMaxima
    )

    const horaSalidaMaxPrimerPeriodo = this.concatenarFechaYHora(
      fecha,
      horario.periodos[0].salidaMaxima
    )
    const horaEntradaMinSegundoPeriodo = this.concatenarFechaYHora(
      fecha,
      horario.periodos[1].entradaMinima
    )
    const horaEntradaMaxSegundoPeriodo = this.concatenarFechaYHora(
      fecha,
      horario.periodos[1].entradaMaxima
    )
    const horaSalidaMaxSegundoPeriodo = this.concatenarFechaYHora(
      fecha,
      horario.periodos[1].salidaMaxima
    )
    return {
      horaEntradaMinPrimerPeriodo,
      horaEntradaMaxPrimerPeriodo,
      horaSalidaMaxPrimerPeriodo,
      horaEntradaMinSegundoPeriodo,
      horaEntradaMaxSegundoPeriodo,
      horaSalidaMaxSegundoPeriodo,
    }
  }

  static obtenerFechayHoraSolicitudSalida(
    solicitudSalida: SolicitudSalida,
    detalleSolicitudSalida: DetalleSolicitudSalida
  ) {
    const tipoSolicitud = solicitudSalida.permiso.sigla
    const mensajeSolicitudSalida = `${AusenciaAsistenciaType.PERMISO} ${tipoSolicitud}: %horas`
    let horasSolicitadas = `${detalleSolicitudSalida.horaInicio}-${detalleSolicitudSalida.horaFin}`
    const horaPermisoOmision = solicitudSalida.horaMarcadoOmision
      ? this.concatenarFechaYHora(
          detalleSolicitudSalida.fechaSolicitudSalida.toString(),
          solicitudSalida.horaMarcadoOmision
        )
      : null
    const horaInicioPermiso = detalleSolicitudSalida.horaInicio.replace(
      /^(\d{2}):(\d{2})(?::\d{2})?$/,
      '$1:$2'
    )
    const horaFinPermiso = detalleSolicitudSalida.horaFin.replace(
      /^(\d{2}):(\d{2})(?::\d{2})?$/,
      '$1:$2'
    )
    let inicioHoraPermiso = this.concatenarFechaYHora(
      detalleSolicitudSalida.fechaSolicitudSalida.toString(),
      horaInicioPermiso
    )

    let finHoraPermiso = this.concatenarFechaYHora(
      detalleSolicitudSalida.fechaSolicitudSalida.toString(),
      horaFinPermiso
    )
    if (horaPermisoOmision && tipoSolicitud === 'OM') {
      inicioHoraPermiso = horaPermisoOmision
      finHoraPermiso = horaPermisoOmision
      horasSolicitadas = `${solicitudSalida.horaMarcadoOmision}`
    }
    return {
      inicioHoraPermiso,
      finHoraPermiso,
      observacion: mensajeSolicitudSalida.replace('%horas', horasSolicitadas),
    }
  }

  static evaluarPermisos(
    fechaYYYYMMDD: string,
    solicitudesSalida: SolicitudSalida[],
    horariosData: Horario,
    observaciones: TipoObservacionesDto
  ): ObservacionesDto {
    const {
      obsEntradaPrimerPeriodo: oepp,
      obsSalidaPrimerPeriodo: ospp,
      obsEntradaSegundoPeriodo: oesp,
      obsSalidaSegundoPeriodo: ossp,
    } = observaciones
    let obsEntradaPrimerPeriodo: string | null = oepp ?? textoVacio
    let obsSalidaPrimerPeriodo: string | null = ospp ?? textoVacio
    let obsEntradaSegundoPeriodo: string | null = oesp ?? textoVacio
    let obsSalidaSegundoPeriodo: string | null = ossp ?? textoVacio
    let conGoceHaberes = false
    const solicitudes: SolicitudesSalida[] = []
    for (const solicitudSalida of solicitudesSalida) {
      for (const detalleSolicitud of solicitudSalida.detallesSolicitudSalida) {
        const {
          horaEntradaMinPrimerPeriodo,
          horaEntradaMaxPrimerPeriodo,
          horaSalidaMaxPrimerPeriodo,
          horaEntradaMinSegundoPeriodo,
          horaEntradaMaxSegundoPeriodo,
          horaSalidaMaxSegundoPeriodo,
        } = this.obtenerHorario(fechaYYYYMMDD, horariosData)

        const { inicioHoraPermiso, finHoraPermiso, observacion } =
          this.obtenerFechayHoraSolicitudSalida(
            solicitudSalida,
            detalleSolicitud
          )
        if (
          HorarioHoraService.compararHoraEntreHoras(
            inicioHoraPermiso,
            horaEntradaMinPrimerPeriodo,
            horaEntradaMaxPrimerPeriodo
          ) ||
          HorarioHoraService.compararHoraEntreHoras(
            finHoraPermiso,
            horaEntradaMinPrimerPeriodo,
            horaEntradaMaxPrimerPeriodo
          )
        ) {
          obsEntradaPrimerPeriodo = observacion
        }

        if (
          (HorarioHoraService.compararHoraMayor(
            inicioHoraPermiso,
            horaEntradaMaxPrimerPeriodo
          ) &&
            HorarioHoraService.compararHoraIgualOMenor(
              inicioHoraPermiso,
              horaSalidaMaxPrimerPeriodo
            )) ||
          (HorarioHoraService.compararHoraMayor(
            finHoraPermiso,
            horaEntradaMaxPrimerPeriodo
          ) &&
            HorarioHoraService.compararHoraIgualOMenor(
              finHoraPermiso,
              horaSalidaMaxPrimerPeriodo
            ))
        ) {
          obsSalidaPrimerPeriodo = observacion
        }

        if (
          HorarioHoraService.compararHoraEntreHoras(
            inicioHoraPermiso,
            horaEntradaMinSegundoPeriodo,
            horaEntradaMaxSegundoPeriodo
          ) ||
          HorarioHoraService.compararHoraEntreHoras(
            finHoraPermiso,
            horaEntradaMinSegundoPeriodo,
            horaEntradaMaxSegundoPeriodo
          )
        ) {
          obsEntradaSegundoPeriodo = observacion
        }

        if (
          (HorarioHoraService.compararHoraMayor(
            inicioHoraPermiso,
            horaEntradaMaxSegundoPeriodo
          ) &&
            HorarioHoraService.compararHoraIgualOMenor(
              inicioHoraPermiso,
              horaSalidaMaxSegundoPeriodo
            )) ||
          (HorarioHoraService.compararHoraMayor(
            finHoraPermiso,
            horaEntradaMaxSegundoPeriodo
          ) &&
            HorarioHoraService.compararHoraIgualOMenor(
              finHoraPermiso,
              horaSalidaMaxSegundoPeriodo
            ))
        ) {
          obsSalidaSegundoPeriodo = observacion
        }

        solicitudes.push({
          id: solicitudSalida.id,
          tipoSolicitud: solicitudSalida.permiso.nombre,
          cite: solicitudSalida.cite,
          horaInicio: solicitudSalida.horaInicio,
          horaFin: solicitudSalida.horaFin,
        })
      }
      if (solicitudSalida.permiso.conGoceHaberes) {
        conGoceHaberes = true
      }
    }
    return {
      obsEntradaPrimerPeriodo,
      obsSalidaPrimerPeriodo,
      obsEntradaSegundoPeriodo,
      obsSalidaSegundoPeriodo,
      conGoceHaberes,
      solicitudes,
    }
  }

  static evaluarInicioDePermiso(
    fechaActualYYYYMMDD: string,
    permisos: SolicitudSalida[],
    horariosData: Horario,
    fechaAsistencia: string
  ): PermisoConsiderarAtrasoDto {
    let considerarAtrasoPrimerPeriodo: boolean | null = false
    let considerarAtrasoSegundoPeriodo: boolean | null = false

    for (const permiso of permisos) {
      const fechaInicioPermiso = DateService.obtenerFecha(
        permiso.detallesSolicitudSalida[0]?.fechaSolicitudSalida
      )
      const fechaFinPermiso = DateService.obtenerFecha(
        permiso.detallesSolicitudSalida[0]?.fechaSolicitudSalida
      )
      const fechaFichaAsistencia = DateService.obtenerFecha(fechaAsistencia)

      const horaInicioPermiso =
        permiso.detallesSolicitudSalida[0]?.horaInicio.replace(
          /^(\d{2}):(\d{2})(?::\d{2})?$/,
          '$1:$2'
        )
      const horaEntradaPrimerPeriodo =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          horariosData.periodos[0].horaEntrada
        )
      const horaEntradaSegundoPeriodo =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          horariosData.periodos[1].horaEntrada
        )
      const inicioHoraPermiso =
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          horaInicioPermiso
        )
      if (
        HorarioHoraService.compararHoraIgualOMenor(
          fechaInicioPermiso,
          fechaFichaAsistencia
        ) &&
        HorarioHoraService.compararHoraIgualOMenor(
          fechaFichaAsistencia,
          fechaFinPermiso
        )
      ) {
        if (
          HorarioHoraService.compararHoraIgual(
            inicioHoraPermiso,
            horaEntradaPrimerPeriodo
          )
        ) {
          considerarAtrasoPrimerPeriodo = true
        } else if (
          HorarioHoraService.compararHoraIgual(
            inicioHoraPermiso,
            horaEntradaSegundoPeriodo
          )
        ) {
          considerarAtrasoSegundoPeriodo = true
        }
      }
    }
    return {
      noConsiderarAtrasoPrimerPeriodo: considerarAtrasoPrimerPeriodo,
      noConsiderarAtrasoSegundoPeriodo: considerarAtrasoSegundoPeriodo,
    }
  }

  static obtenerObservacionLlegada(
    horaMarcada: Dayjs,
    horaEntrada: Dayjs,
    entradaMinima: Dayjs,
    entradaMaxima: Dayjs,
    minutosTolerancia: Dayjs
  ) {
    if (horaMarcada.isAfter(horaEntrada)) {
      if (horaMarcada.isAfter(entradaMaxima)) {
        return ConceptoFaltaAsistenciaType.ATRASO
      } else if (horaMarcada.isAfter(minutosTolerancia)) {
        return ConceptoFaltaAsistenciaType.ATRASO
      } else {
        return textoVacio
      }
    } else {
      if (horaMarcada.isAfter(entradaMinima)) {
        return textoVacio
      }
      return textoVacio
    }
  }

  static calcularDeMinutosDeAtraso(
    horaMarcada: Dayjs,
    dHoraEntrada: Dayjs,
    incluirMinutosTolerancia: boolean,
    minutosTolerancia: string
  ): number {
    let minutosAtraso = 0
    if (incluirMinutosTolerancia) {
      minutosAtraso = horaMarcada.diff(
        dHoraEntrada.add(parseInt(minutosTolerancia), 'minute'),
        'minute'
      )
    } else {
      minutosAtraso = horaMarcada.diff(dHoraEntrada, 'minute')
    }
    if (minutosAtraso < 0) return 0
    return minutosAtraso
  }

  static evaluarMarcacionIngreso(
    fechaActual: string,
    hora: string,
    horaEntrada: string,
    entradaMinima: string,
    entradaMaxima: string,
    incluirMinutosTolerancia: boolean,
    minutosTolerancia: string
  ) {
    const horaMarcada = HorarioHoraService.horaCadenaHHMMSSAFormatoHoraHHMMSS(
      fechaActual,
      hora
    )
    const dHoraEntrada = HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
      fechaActual,
      horaEntrada
    )
    const dEntradaMaxima = HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
      fechaActual,
      entradaMaxima
    )
    const dMinutosTolerancia = dHoraEntrada.add(
      parseInt(minutosTolerancia) + 1,
      'minute'
    )
    const dEntradaMinima = HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
      fechaActual,
      entradaMinima
    )
    const observacion = this.obtenerObservacionLlegada(
      horaMarcada,
      dHoraEntrada,
      dEntradaMinima,
      dEntradaMaxima,
      dMinutosTolerancia
    )
    const minutosAtraso = this.calcularDeMinutosDeAtraso(
      horaMarcada,
      dHoraEntrada,
      incluirMinutosTolerancia,
      minutosTolerancia
    )
    return {
      observacion,
      minutosAtraso,
    }
  }

  static validacionNoMarcacion(
    maxima: string,
    minima: string,
    hora: string | null
  ) {
    const horaMinima = new Date(`2000-01-01T${minima}`)
    const horaMaxima = new Date(`2000-01-01T${maxima}`)
    const horaConvertida = hora ? new Date(`2000-01-01T${hora}`) : null
    if (
      horaConvertida &&
      horaMinima < horaConvertida &&
      horaMaxima > horaConvertida
    ) {
      return hora
    } else if (hora) {
      return hora
    } else {
      return AusenciaAsistenciaType.NO_MARCO
    }
  }

  static calculoDeHorasTrabajo(
    fechaActualYYYYMMDD: string,
    horaEntrada: string,
    horaSalida: string
  ): number {
    const horaIngreso = HorarioHoraService.horaCadenaHHMMSSAFormatoHoraHHMMSS(
      fechaActualYYYYMMDD,
      horaEntrada
    )
    const horaRetiro = HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
      fechaActualYYYYMMDD,
      horaSalida
    )
    return horaRetiro.diff(horaIngreso, 'hour')
  }

  static evaluarCompensacionInicio(
    compensacion: DetalleCompensacion | null,
    horario: Periodo
  ): TipoPeriodoDto {
    if (!compensacion) {
      return horario
    }

    return { ...horario, horaEntrada: compensacion.horaInicio }
  }

  static evaluarCompensacionSalida(
    compensacion: DetalleCompensacion | null,
    horario: Periodo
  ): TipoPeriodoDto {
    if (!compensacion) {
      return horario
    }
    return { ...horario, horaSalida: compensacion.horaFin }
  }

  static evaluarPeriodoCompensacion(
    fechaActualYYYYMMDD: string,
    compensacion: DetalleCompensacion | null,
    periodos: Periodo[]
  ) {
    let primerPeriodo = ''
    let segundoPeriodo = ''
    if (compensacion) {
      if (
        HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
          fechaActualYYYYMMDD,
          compensacion.horaInicio
        ).isBefore(
          HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
            fechaActualYYYYMMDD,
            periodos[0].horaEntrada
          )
        )
      ) {
        primerPeriodo = AusenciaAsistenciaType.COMPENSACION
      } else if (
        HorarioHoraService.compararHoraIgualOMayor(
          HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
            fechaActualYYYYMMDD,
            compensacion.horaInicio
          ),
          HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(
            fechaActualYYYYMMDD,
            periodos[1].horaSalida
          )
        )
      ) {
        segundoPeriodo = AusenciaAsistenciaType.COMPENSACION
      }
    }
    return {
      primerPeriodo: primerPeriodo,
      segundoPeriodo: segundoPeriodo,
    }
  }
}
