import { Injectable } from '@nestjs/common'
import { manejoDeObservaciones } from './asistencia-observaciones'
import {
  AusenciaAsistenciaType,
  LicenciasConRefrigerio,
} from '../../../common/constants'
import {
  TipoProcesarMarcacionesDto,
  TipoProcesarMarcacionesRespuestaDto,
} from '../dto/asistencias-marcaciones.dto'
import dayjs from 'dayjs'
import { SolicitudesSalida } from '../dto/asistencia.dto'

@Injectable()
export class ProcesarAsistencia {
  static buscarPermiso(observacion: string | null) {
    let tienePermiso = false
    if (!observacion) return tienePermiso
    if (observacion.indexOf(AusenciaAsistenciaType.PERMISO)) {
      if (
        observacion.indexOf(
          LicenciasConRefrigerio.PERMISO_CON_GOCE_DE_HABERES
        ) > -1 ||
        observacion.indexOf(LicenciasConRefrigerio.PERMISO_OFICIAL) > -1
      ) {
        tienePermiso = false
      } else {
        tienePermiso = true
      }
    }
    return tienePermiso
  }

  static evaluarSolicitudesSalida(
    horaTrabajoEntrada: number,
    horaTrabajoSalida: number,
    horasTrabajoHorario: number,
    observacionSalidaPrimerPeriodo: string | null,
    observacionSalidaSegundoPeriodo: string | null,
    observacionEntradaPrimerPeriodo: string | null,
    observacionEntradaSegundoPeriodo: string | null
  ) {
    let horaTrabajoE = horaTrabajoEntrada
    let horaTrabajoS = horaTrabajoSalida
    const permisoEntradaPrimer = this.buscarPermiso(
      observacionEntradaPrimerPeriodo
    )
    const permisoSalidaPrimer = this.buscarPermiso(
      observacionSalidaPrimerPeriodo
    )
    const permisoEntradaSegundo = this.buscarPermiso(
      observacionEntradaSegundoPeriodo
    )
    const permisoSalidaSegundo = this.buscarPermiso(
      observacionSalidaSegundoPeriodo
    )
    if (
      (permisoEntradaPrimer && !permisoSalidaPrimer) ||
      (!permisoEntradaPrimer && permisoSalidaPrimer)
    )
      horaTrabajoE = Math.floor(horasTrabajoHorario / 2)
    if (
      (!permisoEntradaSegundo && permisoSalidaSegundo) ||
      (permisoEntradaSegundo && permisoSalidaSegundo)
    )
      horaTrabajoS = Math.floor(horasTrabajoHorario / 2)

    return {
      horaTrabajoE,
      horaTrabajoS,
    }
  }

  static evaluarRefrigerio(
    fechaYYYYMMDD: string,
    entradaPrimerPeriodo: string,
    salidaPrimerPeriodo: string,
    entradaSegundoPeriodo: string,
    salidaSegundoPeriodo: string,
    observacionSalidaPrimerPeriodo: string | null,
    observacionSalidaSegundoPeriodo: string | null,
    observacionEntradaPrimerPeriodo: string | null,
    observacionEntradaSegundoPeriodo: string | null,
    permisoConGoceHaberes: boolean,
    horasTrabajoHorario: number
  ) {
    const mereceRefrigerio = false
    let horaTrabajoEntrada = manejoDeObservaciones.calculoDeHorasTrabajo(
      fechaYYYYMMDD,
      entradaPrimerPeriodo,
      salidaPrimerPeriodo
    )
    let horaTrabajoSalida = manejoDeObservaciones.calculoDeHorasTrabajo(
      fechaYYYYMMDD,
      entradaSegundoPeriodo,
      salidaSegundoPeriodo
    )
    const { horaTrabajoE, horaTrabajoS } = this.evaluarSolicitudesSalida(
      horaTrabajoEntrada,
      horaTrabajoSalida,
      horasTrabajoHorario,
      observacionSalidaPrimerPeriodo,
      observacionSalidaSegundoPeriodo,
      observacionEntradaPrimerPeriodo,
      observacionEntradaSegundoPeriodo
    )
    horaTrabajoEntrada = horaTrabajoE
    horaTrabajoSalida = horaTrabajoS

    const horasTrabajo = horaTrabajoEntrada + horaTrabajoSalida
    if (isNaN(horasTrabajo)) {
      return mereceRefrigerio
    } else if (horasTrabajo <= horasTrabajoHorario && !permisoConGoceHaberes) {
      return mereceRefrigerio
    } else if (horasTrabajo <= horasTrabajoHorario && permisoConGoceHaberes) {
      return !mereceRefrigerio
    }
    return !mereceRefrigerio
  }

  static procesarMarcaciones({
    asistencia,
    existeFeriado,
    marcadosObtenidos,
    fechaActual,
    fechaYYYYMMDD,
    horasPeriodos,
    horasPrimerPeriodo,
    horasSegundoPeriodo,
    entradaMinimaPrimerPeriodo,
    salidaMaximaPrimerPeriodo,
    salidaMaximaUltimoPeriodo,
    entradaMaximaPrimerPeriodo,
    entradaMaximaSegundoPeriodo,
    horario,
    solicitudesDeSalida,
  }: TipoProcesarMarcacionesDto): TipoProcesarMarcacionesRespuestaDto {
    let entradaPrimerPeriodo: string | null = null
    let entradaSegundoPeriodo: string | null = null
    let salidaPrimerPeriodo: string | null = null
    let salidaSegundoPeriodo: string | null = null
    let observacionEntradaPrimerPeriodo: string | null = null
    let observacionSalidaPrimerPeriodo: string | null = null
    let observacionEntradaSegundoPeriodo: string | null = null
    let observacionSalidaSegundoPeriodo: string | null = null
    let cantidadMinutosAtrasoPrimerPeriodo = 0
    let cantidadMinutosAtrasoSegundoPeriodo = 0
    let mereceRefrigerio = false
    let permisoConGoceHaberes = false
    let solicitudesSalida: SolicitudesSalida[] = []
    const marcacionEntradaPrimerPeriodo = dayjs(
      `${fechaActual} ${asistencia.entradaPrimerPeriodo}`
    )
    const marcacionSalidaPrimerPeriodo = dayjs(
      `${fechaActual} ${asistencia.salidaPrimerPeriodo}`
    )
    const marcacionEntradaSegundoPeriodo = dayjs(
      `${fechaActual} ${asistencia.entradaSegundoPeriodo}`
    )
    const marcacionSalidaSegundoPeriodo = dayjs(
      `${fechaActual} ${asistencia.salidaSegundoPeriodo}`
    )
    if (marcadosObtenidos.length > 0 && !existeFeriado) {
      const estaEnPrimerPeriodo =
        marcacionSalidaPrimerPeriodo.isAfter(horasPeriodos.horaMinimaDia) &&
        marcacionSalidaPrimerPeriodo.isBefore(
          horasPeriodos.horaSalidaMaximaXPeriodo[0]
        )
      const estaEnSegundoPeriodo =
        marcacionSalidaSegundoPeriodo.isAfter(
          horasPeriodos.horaSalidaMaximaXPeriodo[0]
        ) &&
        marcacionSalidaSegundoPeriodo.isAfter(
          horasPeriodos.horaEntradaMinimaXPeriodo[1]
        ) &&
        marcacionSalidaSegundoPeriodo.isBefore(horasPeriodos.horaMaximaDia)
      const finDia = fechaActual.isAfter(horasPeriodos.horaMaximaDia)
      const marcacionesOrdenados: string[] | null[] = marcadosObtenidos
      entradaPrimerPeriodo = marcacionesOrdenados[0]
        ? manejoDeObservaciones.validacionNoMarcacion(
            horasPrimerPeriodo.entradaMaxima,
            horasPrimerPeriodo.entradaMinima,
            marcacionesOrdenados[0]
          )
        : marcacionEntradaPrimerPeriodo.isBefore(
            horasPeriodos.horaEntradaMaximaXPeriodo[0]
          )
        ? null
        : AusenciaAsistenciaType.NO_MARCO
      salidaPrimerPeriodo = marcacionesOrdenados[1]
        ? manejoDeObservaciones.validacionNoMarcacion(
            horasPrimerPeriodo.salidaMaxima,
            horasPrimerPeriodo.salidaMinima,
            marcacionesOrdenados[1]
          )
        : estaEnPrimerPeriodo
        ? null
        : AusenciaAsistenciaType.NO_MARCO
      entradaSegundoPeriodo = marcacionesOrdenados[2]
        ? manejoDeObservaciones.validacionNoMarcacion(
            horasSegundoPeriodo.entradaMaxima,
            horasSegundoPeriodo.entradaMinima,
            marcacionesOrdenados[2]
          )
        : estaEnPrimerPeriodo
        ? null
        : marcacionEntradaSegundoPeriodo.isBefore(
            horasPeriodos.horaEntradaMaximaXPeriodo[1]
          )
        ? null
        : AusenciaAsistenciaType.NO_MARCO
      salidaSegundoPeriodo = marcacionesOrdenados[3]
        ? manejoDeObservaciones.validacionNoMarcacion(
            horasSegundoPeriodo.salidaMaxima,
            horasSegundoPeriodo.salidaMinima,
            marcacionesOrdenados[3]
          )
        : estaEnPrimerPeriodo
        ? null
        : estaEnSegundoPeriodo
        ? null
        : finDia
        ? AusenciaAsistenciaType.NO_MARCO
        : AusenciaAsistenciaType.NO_MARCO
      if (marcacionesOrdenados[0]) {
        const evalPrimerIngreso = manejoDeObservaciones.evaluarMarcacionIngreso(
          fechaYYYYMMDD,
          marcacionesOrdenados[0],
          horasPrimerPeriodo.horaEntrada,
          horasPrimerPeriodo.entradaMinima,
          horasPrimerPeriodo.entradaMaxima,
          horasPrimerPeriodo.incluirMinutosTolerancia,
          asistencia.entradaPrimerPeriodo ===
            AusenciaAsistenciaType.COMPENSACION
            ? '0'
            : horasPrimerPeriodo.minutosTolerancia
        )
        observacionEntradaPrimerPeriodo = evalPrimerIngreso.observacion
        cantidadMinutosAtrasoPrimerPeriodo =
          cantidadMinutosAtrasoPrimerPeriodo + evalPrimerIngreso.minutosAtraso
      }

      if (marcacionesOrdenados[2]) {
        const evalSegundoIngreso =
          manejoDeObservaciones.evaluarMarcacionIngreso(
            fechaYYYYMMDD,
            marcacionesOrdenados[2],
            horasSegundoPeriodo.horaEntrada,
            horasSegundoPeriodo.entradaMinima,
            horasSegundoPeriodo.entradaMaxima,
            horasSegundoPeriodo.incluirMinutosTolerancia,
            horasPrimerPeriodo.minutosTolerancia
          )
        observacionEntradaSegundoPeriodo = evalSegundoIngreso.observacion
        cantidadMinutosAtrasoSegundoPeriodo =
          cantidadMinutosAtrasoSegundoPeriodo + evalSegundoIngreso.minutosAtraso
      }
      if (
        !(
          fechaActual.isAfter(entradaMinimaPrimerPeriodo) &&
          fechaActual.isBefore(salidaMaximaUltimoPeriodo)
        )
      ) {
        if (!marcadosObtenidos.length) {
          observacionEntradaPrimerPeriodo = AusenciaAsistenciaType.AUSENCIA
          observacionSalidaPrimerPeriodo = AusenciaAsistenciaType.AUSENCIA
          observacionEntradaSegundoPeriodo = AusenciaAsistenciaType.AUSENCIA
          observacionSalidaSegundoPeriodo = AusenciaAsistenciaType.AUSENCIA
        }
      }

      if (entradaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO) {
        observacionEntradaPrimerPeriodo = AusenciaAsistenciaType.AUSENCIA
      }
      if (salidaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO) {
        observacionSalidaPrimerPeriodo = AusenciaAsistenciaType.AUSENCIA
      }
      if (entradaSegundoPeriodo === AusenciaAsistenciaType.NO_MARCO) {
        observacionEntradaSegundoPeriodo = AusenciaAsistenciaType.AUSENCIA
      }
      if (salidaSegundoPeriodo === AusenciaAsistenciaType.NO_MARCO) {
        observacionSalidaSegundoPeriodo = AusenciaAsistenciaType.AUSENCIA
      }

      if (solicitudesDeSalida && horario && true) {
        const considerarAtrasos = manejoDeObservaciones.evaluarInicioDePermiso(
          fechaYYYYMMDD,
          solicitudesDeSalida,
          horario,
          asistencia.fecha
        )
        if (considerarAtrasos.noConsiderarAtrasoPrimerPeriodo) {
          cantidadMinutosAtrasoPrimerPeriodo = 0
        }
        if (considerarAtrasos.noConsiderarAtrasoSegundoPeriodo) {
          cantidadMinutosAtrasoSegundoPeriodo = 0
        }
        const {
          obsEntradaPrimerPeriodo,
          obsSalidaPrimerPeriodo,
          obsEntradaSegundoPeriodo,
          obsSalidaSegundoPeriodo,
          conGoceHaberes,
          solicitudes,
        } = manejoDeObservaciones.evaluarPermisos(
          fechaYYYYMMDD,
          solicitudesDeSalida,
          horario,
          {
            obsEntradaPrimerPeriodo: observacionEntradaPrimerPeriodo,
            obsSalidaPrimerPeriodo: observacionSalidaPrimerPeriodo,
            obsEntradaSegundoPeriodo: observacionEntradaSegundoPeriodo,
            obsSalidaSegundoPeriodo: observacionSalidaSegundoPeriodo,
          }
        )
        observacionSalidaPrimerPeriodo = obsSalidaPrimerPeriodo
        observacionSalidaSegundoPeriodo = obsSalidaSegundoPeriodo
        observacionEntradaPrimerPeriodo = obsEntradaPrimerPeriodo
        observacionEntradaSegundoPeriodo = obsEntradaSegundoPeriodo
        permisoConGoceHaberes = conGoceHaberes ?? false
        solicitudesSalida = structuredClone(solicitudes)
      }
    } else if (existeFeriado) {
      entradaPrimerPeriodo = AusenciaAsistenciaType.FERIADO
      entradaSegundoPeriodo = AusenciaAsistenciaType.FERIADO
      salidaPrimerPeriodo = AusenciaAsistenciaType.FERIADO
      salidaSegundoPeriodo = AusenciaAsistenciaType.FERIADO
      observacionEntradaPrimerPeriodo =
        AusenciaAsistenciaType.FERIADO + ': ' + existeFeriado.nombre
      observacionSalidaPrimerPeriodo =
        AusenciaAsistenciaType.FERIADO + ': ' + existeFeriado.nombre
      observacionEntradaSegundoPeriodo =
        AusenciaAsistenciaType.FERIADO + ': ' + existeFeriado.nombre
      observacionSalidaSegundoPeriodo =
        AusenciaAsistenciaType.FERIADO + ': ' + existeFeriado.nombre
    } else if (!marcadosObtenidos.length) {
      if (horario.cantidadPeriodos && horario.cantidadPeriodos === 1) {
        if (fechaActual.isAfter(entradaMaximaPrimerPeriodo)) {
          entradaPrimerPeriodo = AusenciaAsistenciaType.NO_MARCO
        }
        if (fechaActual.isAfter(salidaMaximaPrimerPeriodo)) {
          salidaPrimerPeriodo = AusenciaAsistenciaType.NO_MARCO
        }

        if (
          entradaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO &&
          salidaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO
        ) {
          observacionEntradaPrimerPeriodo = AusenciaAsistenciaType.AUSENCIA
          observacionSalidaPrimerPeriodo = AusenciaAsistenciaType.AUSENCIA
        }
      }
      if (horario.cantidadPeriodos && horario.cantidadPeriodos > 1) {
        if (fechaActual.isAfter(entradaMaximaPrimerPeriodo)) {
          entradaPrimerPeriodo = AusenciaAsistenciaType.NO_MARCO
        }
        if (fechaActual.isAfter(salidaMaximaPrimerPeriodo)) {
          salidaPrimerPeriodo = AusenciaAsistenciaType.NO_MARCO
        }

        if (fechaActual.isAfter(entradaMaximaSegundoPeriodo)) {
          entradaSegundoPeriodo = AusenciaAsistenciaType.NO_MARCO
        }
        if (fechaActual.isAfter(salidaMaximaUltimoPeriodo)) {
          salidaSegundoPeriodo = AusenciaAsistenciaType.NO_MARCO
        }
        if (
          entradaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO &&
          salidaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO
        ) {
          observacionEntradaPrimerPeriodo = AusenciaAsistenciaType.AUSENCIA
          observacionSalidaPrimerPeriodo = AusenciaAsistenciaType.AUSENCIA
        }
        if (
          entradaSegundoPeriodo === AusenciaAsistenciaType.NO_MARCO &&
          salidaSegundoPeriodo === AusenciaAsistenciaType.NO_MARCO
        ) {
          observacionEntradaSegundoPeriodo = AusenciaAsistenciaType.AUSENCIA
          observacionSalidaSegundoPeriodo = AusenciaAsistenciaType.AUSENCIA
        }
      }
      if (solicitudesDeSalida && horario) {
        const considerarAtrasos = manejoDeObservaciones.evaluarInicioDePermiso(
          fechaYYYYMMDD,
          solicitudesDeSalida,
          horario,
          asistencia.fecha
        )
        if (considerarAtrasos.noConsiderarAtrasoPrimerPeriodo) {
          cantidadMinutosAtrasoPrimerPeriodo = 0
        }
        if (considerarAtrasos.noConsiderarAtrasoSegundoPeriodo) {
          cantidadMinutosAtrasoSegundoPeriodo = 0
        }

        const {
          obsEntradaPrimerPeriodo,
          obsSalidaPrimerPeriodo,
          obsEntradaSegundoPeriodo,
          obsSalidaSegundoPeriodo,
          conGoceHaberes,
          solicitudes,
        } = manejoDeObservaciones.evaluarPermisos(
          fechaYYYYMMDD,
          solicitudesDeSalida,
          horario,
          {
            obsEntradaPrimerPeriodo: observacionEntradaPrimerPeriodo,
            obsSalidaPrimerPeriodo: observacionSalidaPrimerPeriodo,
            obsEntradaSegundoPeriodo: observacionEntradaSegundoPeriodo,
            obsSalidaSegundoPeriodo: observacionSalidaSegundoPeriodo,
          }
        )
        observacionSalidaPrimerPeriodo = obsSalidaPrimerPeriodo
        observacionSalidaSegundoPeriodo = obsSalidaSegundoPeriodo
        observacionEntradaPrimerPeriodo = obsEntradaPrimerPeriodo
        observacionEntradaSegundoPeriodo = obsEntradaSegundoPeriodo
        permisoConGoceHaberes = conGoceHaberes ?? false
        solicitudesSalida = structuredClone(solicitudes)
      }
    }
    if (horario.esRefrigerio) {
      mereceRefrigerio = this.evaluarRefrigerio(
        fechaYYYYMMDD,
        entradaPrimerPeriodo ?? '',
        salidaPrimerPeriodo ?? '',
        entradaSegundoPeriodo ?? '',
        salidaSegundoPeriodo ?? '',
        observacionSalidaPrimerPeriodo,
        observacionSalidaSegundoPeriodo,
        observacionEntradaPrimerPeriodo,
        observacionEntradaSegundoPeriodo,
        permisoConGoceHaberes,
        horario.horasTrabajo
      )
    }
    return {
      entradaPrimerPeriodo,
      salidaPrimerPeriodo,
      entradaSegundoPeriodo,
      salidaSegundoPeriodo,
      observacionEntradaPrimerPeriodo,
      observacionSalidaPrimerPeriodo,
      observacionEntradaSegundoPeriodo,
      observacionSalidaSegundoPeriodo,
      cantidadMinutosAtrasoPrimerPeriodo,
      cantidadMinutosAtrasoSegundoPeriodo,
      mereceRefrigerio,
      solicitudesSalida,
    }
  }
}
