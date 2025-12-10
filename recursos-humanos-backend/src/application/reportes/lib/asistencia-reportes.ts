import { Injectable } from '@nestjs/common'
import {
  AusenciaAsistenciaType,
  ConceptoFaltaAsistenciaType,
} from '../../../common/constants'
import { CadenaService } from '../../../common/lib/cadena.service'
import {
  ReporteadorAsistenciaDto,
  ReporteadorAsistenciaUsuarioDto,
} from '../dto/asistencias-reportes.dto'
import { Asistencia } from '../../../application/control-asistencia/entity/asistencia.entity'
import dayjs from 'dayjs'
@Injectable()
export class reportes {
  static reporteadorAsistencias(
    asistencias: ReporteadorAsistenciaDto[] | ReporteadorAsistenciaUsuarioDto[]
  ) {
    let contadorAtrasos = 0
    let contadorOmisiones = 0
    let contadorFaltas = 0
    let contadorPermiso = 0
    for (const asistencia of asistencias) {
      if (
        asistencia.observacion_salida_primer_periodo ===
        CadenaService.capitalizarNombre(ConceptoFaltaAsistenciaType.ATRASO)
      ) {
        contadorAtrasos++
      }
      if (
        asistencia.observacion_salida_segundo_periodo ===
        CadenaService.capitalizarNombre(ConceptoFaltaAsistenciaType.ATRASO)
      ) {
        contadorAtrasos++
      }
      if (
        asistencia.observacion_salida_primer_periodo ===
        CadenaService.capitalizarNombre(AusenciaAsistenciaType.AUSENCIA)
      ) {
        contadorFaltas++
      }
      if (
        asistencia.observacion_salida_segundo_periodo ===
        CadenaService.capitalizarNombre(AusenciaAsistenciaType.AUSENCIA)
      ) {
        contadorFaltas++
      }
      if (
        asistencia.entrada_primer_periodo ===
        CadenaService.quitarGuionBajo(AusenciaAsistenciaType.NO_MARCO)
      ) {
        contadorOmisiones++
      }
      if (
        asistencia.salida_primer_periodo ===
        CadenaService.quitarGuionBajo(AusenciaAsistenciaType.NO_MARCO)
      ) {
        contadorOmisiones++
      }
      if (
        asistencia.entrada_segundo_periodo ===
        CadenaService.quitarGuionBajo(AusenciaAsistenciaType.NO_MARCO)
      ) {
        contadorOmisiones++
      }
      if (
        asistencia.salida_segundo_periodo ===
        CadenaService.quitarGuionBajo(AusenciaAsistenciaType.NO_MARCO)
      ) {
        contadorOmisiones++
      }
      if (
        asistencia.entrada_primer_periodo ===
        CadenaService.quitarGuionBajo(AusenciaAsistenciaType.PERMISO)
      ) {
        contadorPermiso++
      }
      if (
        asistencia.entrada_segundo_periodo ===
        CadenaService.quitarGuionBajo(AusenciaAsistenciaType.PERMISO)
      ) {
        contadorPermiso++
      }
    }

    return {
      contadorAtrasos: contadorAtrasos,
      contadorOmisiones: contadorOmisiones,
      contadorFaltas: contadorFaltas,
      contadorPermiso: contadorPermiso,
    }
  }
  static contadorGeneral(asistencias: Asistencia[]) {
    let contadorAtrasos = 0
    let contadorOmisiones = 0
    let contadorFaltas = 0
    let contadorPermiso = 0
    for (const asistencia of asistencias) {
      if (
        asistencia.observacionSalidaPrimerPeriodo ===
        ConceptoFaltaAsistenciaType.ATRASO
      ) {
        contadorAtrasos =
          asistencia.minutosDeAtrasoPrimerPeriodo + contadorAtrasos
      }
      if (
        asistencia.observacionSalidaSegundoPeriodo ===
        ConceptoFaltaAsistenciaType.ATRASO
      ) {
        contadorAtrasos =
          asistencia.minutosDeAtrasoSegundoPeriodo + contadorAtrasos
      }
      if (
        asistencia.observacionSalidaPrimerPeriodo ===
        AusenciaAsistenciaType.AUSENCIA
      ) {
        contadorFaltas++
      }
      if (
        asistencia.observacionSalidaSegundoPeriodo ===
        AusenciaAsistenciaType.AUSENCIA
      ) {
        contadorFaltas++
      }
      if (asistencia.entradaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO) {
        contadorOmisiones++
      }
      if (asistencia.salidaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO) {
        contadorOmisiones++
      }
      if (
        asistencia.entradaSegundoPeriodo === AusenciaAsistenciaType.NO_MARCO
      ) {
        contadorOmisiones++
      }
      if (asistencia.salidaSegundoPeriodo === AusenciaAsistenciaType.NO_MARCO) {
        contadorOmisiones++
      }
      if (asistencia.entradaPrimerPeriodo === AusenciaAsistenciaType.PERMISO) {
        contadorPermiso++
      }
      if (asistencia.entradaSegundoPeriodo === AusenciaAsistenciaType.PERMISO) {
        contadorPermiso++
      }
    }
    return {
      cantidadAtrasos: contadorAtrasos,
      cantidadOmisiones: contadorOmisiones,
      cantidadFaltas: contadorFaltas,
      cantidadPermisos: contadorPermiso,
    }
  }

  /**
   * @description Cuenta atrasos, ausencias, inasistencias, permisos y omisiones por dia.
   */
  static contadorDia(asistencia: Asistencia, tiempoSancion?: number) {
    let contadorAtrasos = 0
    let contadorAusencias = 0
    let contadorInasistencias = 0
    let contadorPermiso = 0
    let contadorOmisiones = 0

    const verificarAtraso = (
      observacionSalida: string | null,
      minutosDeAtraso: number
    ) => {
      if (observacionSalida === ConceptoFaltaAsistenciaType.ATRASO) {
        contadorAtrasos += minutosDeAtraso
      }
    }

    const verificarInasistencia = (
      horaIngreso: dayjs.Dayjs,
      horaEntradaMaxima: dayjs.Dayjs
    ) => {
      if (
        horaIngreso.isValid() &&
        horaEntradaMaxima.isValid() &&
        (horaIngreso.isAfter(horaEntradaMaxima) ||
          (tiempoSancion &&
            asistencia.minutosDeAtrasoPrimerPeriodo > tiempoSancion))
      ) {
        contadorInasistencias++
      }
    }

    const verificarAusencia = (
      entrada: string | null,
      salida: string | null,
      observacionEntrada: string | null,
      observacionSalida: string | null
    ) => {
      if (
        (entrada === null || entrada === AusenciaAsistenciaType.NO_MARCO) &&
        (salida === null || salida === AusenciaAsistenciaType.NO_MARCO) &&
        observacionEntrada === AusenciaAsistenciaType.AUSENCIA &&
        observacionSalida === AusenciaAsistenciaType.AUSENCIA
      ) {
        contadorAusencias++
      }
    }

    const verificarOmision = (
      entrada: string | null,
      salida: string | null,
      observacionEntrada: string | null,
      observacionSalida: string | null
    ) => {
      if (
        entrada === AusenciaAsistenciaType.NO_MARCO &&
        (observacionSalida === null ||
          observacionSalida === AusenciaAsistenciaType.AUSENCIA)
      ) {
        contadorOmisiones++
      }

      if (
        salida === AusenciaAsistenciaType.NO_MARCO &&
        (observacionEntrada === null ||
          observacionEntrada === AusenciaAsistenciaType.AUSENCIA)
      ) {
        contadorOmisiones++
      }
    }

    verificarAtraso(
      asistencia.observacionSalidaPrimerPeriodo,
      asistencia.minutosDeAtrasoPrimerPeriodo
    )
    verificarAtraso(
      asistencia.observacionSalidaSegundoPeriodo,
      asistencia.minutosDeAtrasoSegundoPeriodo
    )

    if (asistencia.horario.periodos.length > 1) {
      const horaIngresoPrimerPeriodo = dayjs(
        asistencia.entradaPrimerPeriodo,
        'HH:mm'
      )
      const horaEntradaMaximaPrimerPeriodo = dayjs(
        asistencia.horario.periodos[0].entradaMaxima,
        'HH:mm'
      )
      const horaIngresoSegundoPeriodo = dayjs(
        asistencia.entradaSegundoPeriodo,
        'HH:mm'
      )
      const horaEntradaMaximaSegundoPeriodo = dayjs(
        asistencia.horario.periodos[1].entradaMaxima,
        'HH:mm'
      )

      verificarInasistencia(
        horaIngresoPrimerPeriodo,
        horaEntradaMaximaPrimerPeriodo
      )
      verificarInasistencia(
        horaIngresoSegundoPeriodo,
        horaEntradaMaximaSegundoPeriodo
      )
      verificarAusencia(
        asistencia.entradaPrimerPeriodo,
        asistencia.salidaPrimerPeriodo,
        asistencia.observacionEntradaPrimerPeriodo,
        asistencia.observacionSalidaPrimerPeriodo
      )
      verificarAusencia(
        asistencia.entradaSegundoPeriodo,
        asistencia.salidaSegundoPeriodo,
        asistencia.observacionEntradaSegundoPeriodo,
        asistencia.observacionSalidaSegundoPeriodo
      )

      verificarOmision(
        asistencia.entradaPrimerPeriodo,
        asistencia.salidaPrimerPeriodo,
        asistencia.observacionEntradaPrimerPeriodo,
        asistencia.observacionSalidaPrimerPeriodo
      )
      verificarOmision(
        asistencia.entradaSegundoPeriodo,
        asistencia.salidaSegundoPeriodo,
        asistencia.observacionEntradaSegundoPeriodo,
        asistencia.observacionSalidaSegundoPeriodo
      )
    } else {
      const horaIngresoPrimerPeriodo = dayjs(
        asistencia.entradaPrimerPeriodo,
        'HH:mm'
      )
      const horaEntradaMaximaPrimerPeriodo = dayjs(
        asistencia.horario.periodos[0].entradaMaxima,
        'HH:mm'
      )

      verificarInasistencia(
        horaIngresoPrimerPeriodo,
        horaEntradaMaximaPrimerPeriodo
      )
      verificarAusencia(
        asistencia.entradaPrimerPeriodo,
        asistencia.salidaPrimerPeriodo,
        asistencia.observacionEntradaPrimerPeriodo,
        asistencia.observacionSalidaPrimerPeriodo
      )

      verificarOmision(
        asistencia.entradaPrimerPeriodo,
        asistencia.salidaPrimerPeriodo,
        asistencia.observacionEntradaPrimerPeriodo,
        asistencia.observacionSalidaPrimerPeriodo
      )
    }

    if (asistencia.entradaPrimerPeriodo === AusenciaAsistenciaType.PERMISO) {
      contadorPermiso++
    }
    if (asistencia.entradaSegundoPeriodo === AusenciaAsistenciaType.PERMISO) {
      contadorPermiso++
    }

    return {
      cantidadAtrasos: contadorAtrasos,
      cantidadAusencias: contadorAusencias,
      cantidadInasistencias: contadorInasistencias,
      cantidadPermisos: contadorPermiso,
      cantidadOmisiones: contadorOmisiones,
    }
  }
}
