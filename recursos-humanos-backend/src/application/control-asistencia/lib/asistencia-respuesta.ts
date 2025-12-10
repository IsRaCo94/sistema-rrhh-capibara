import { Injectable } from '@nestjs/common'
import {
  AusenciaAsistenciaType,
  ConceptoFaltaAsistenciaType,
} from '../../../common/constants'
import { CadenaService } from '../../../common/lib/cadena.service'
import { Asistencia } from '../entity/asistencia.entity'

@Injectable()
export class asistenciaObservaciones {
  static obtenerColorAsistencia(asistencia: Asistencia) {
    if (
      asistencia.observacionEntradaPrimerPeriodo ===
        AusenciaAsistenciaType.AUSENCIA ||
      asistencia.observacionSalidaPrimerPeriodo ===
        AusenciaAsistenciaType.AUSENCIA ||
      asistencia.observacionEntradaSegundoPeriodo ===
        AusenciaAsistenciaType.AUSENCIA ||
      asistencia.observacionSalidaSegundoPeriodo ===
        AusenciaAsistenciaType.AUSENCIA
    ) {
      return 'error'
    } else if (
      asistencia.observacionEntradaPrimerPeriodo ===
        ConceptoFaltaAsistenciaType.ATRASO ||
      asistencia.observacionSalidaPrimerPeriodo ===
        ConceptoFaltaAsistenciaType.ATRASO ||
      asistencia.observacionEntradaSegundoPeriodo ===
        ConceptoFaltaAsistenciaType.ATRASO ||
      asistencia.observacionSalidaSegundoPeriodo ===
        ConceptoFaltaAsistenciaType.ATRASO
    ) {
      return 'warning'
    } else if (
      asistencia.entradaPrimerPeriodo === AusenciaAsistenciaType.FERIADO ||
      asistencia.salidaPrimerPeriodo === AusenciaAsistenciaType.FERIADO ||
      asistencia.entradaSegundoPeriodo === AusenciaAsistenciaType.FERIADO ||
      asistencia.salidaSegundoPeriodo === AusenciaAsistenciaType.FERIADO
    ) {
      return 'secondary'
    }
    return 'color'
  }

  static obtenerDetalleAsistencia(
    horaAsistencia: string | null,
    observacion: string | null
  ) {
    const esFeriado = observacion
      ? observacion.toUpperCase()?.indexOf(AusenciaAsistenciaType.FERIADO)
      : -1
    const esPermiso = observacion
      ? observacion.toLocaleUpperCase()?.indexOf(AusenciaAsistenciaType.PERMISO)
      : -1
    if (esPermiso > -1) {
      const permiso = observacion?.replace(
        AusenciaAsistenciaType.PERMISO,
        CadenaService.quitarGuionBajo(AusenciaAsistenciaType.PERMISO)
      )
      return permiso ?? AusenciaAsistenciaType.PERMISO
    } else if (esFeriado > -1) {
      const permiso = observacion?.replace(
        AusenciaAsistenciaType.FERIADO,
        CadenaService.quitarGuionBajo(AusenciaAsistenciaType.FERIADO)
      )
      return permiso ?? AusenciaAsistenciaType.PERMISO
    } else if (horaAsistencia === AusenciaAsistenciaType.COMPENSACION) {
      return CadenaService.quitarGuionBajo(AusenciaAsistenciaType.COMPENSACION)
    } else if (horaAsistencia === AusenciaAsistenciaType.NO_MARCO) {
      return CadenaService.quitarGuionBajo(AusenciaAsistenciaType.NO_MARCO)
    }
    return horaAsistencia
  }

  static calcularValoresAsistencia(asistencia: Asistencia) {
    let entradaPrimerPeriodo: string | null = null
    let salidaPrimerPeriodo: string | null = null
    let entradaSegundoPeriodo: string | null = null
    let salidaSegundoPeriodo: string | null = null

    const color = this.obtenerColorAsistencia(asistencia)
    entradaPrimerPeriodo = this.obtenerDetalleAsistencia(
      asistencia.entradaPrimerPeriodo,
      asistencia.observacionEntradaPrimerPeriodo
    )

    salidaPrimerPeriodo = this.obtenerDetalleAsistencia(
      asistencia.salidaPrimerPeriodo,
      asistencia.observacionSalidaPrimerPeriodo
    )

    entradaSegundoPeriodo = this.obtenerDetalleAsistencia(
      asistencia.entradaSegundoPeriodo,
      asistencia.observacionEntradaSegundoPeriodo
    )

    salidaSegundoPeriodo = this.obtenerDetalleAsistencia(
      asistencia.salidaSegundoPeriodo,
      asistencia.observacionSalidaSegundoPeriodo
    )

    return {
      color,
      entradaPrimerPeriodo,
      salidaPrimerPeriodo,
      entradaSegundoPeriodo,
      salidaSegundoPeriodo,
    }
  }
}
