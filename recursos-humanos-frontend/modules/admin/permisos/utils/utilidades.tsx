import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import {
  abreviacionTurnoDeHorario,
  siglasTiposPermiso,
  turnoDeHorario,
} from '../../../../config'
import { PermisoCRUDType } from '../types/permisosCRUDTypes'

export const obtenerNombreTurnoHorario = (turno?: string) => {
  switch (turno) {
    case abreviacionTurnoDeHorario.TURNO_MANANA:
      return LibreriaCadena.capitalizarTexto(turnoDeHorario.TURNO_MANANA)
    case abreviacionTurnoDeHorario.TURNO_TARDE:
      return LibreriaCadena.capitalizarTexto(turnoDeHorario.TURNO_TARDE)
    case abreviacionTurnoDeHorario.DIA_COMPLETO:
      return LibreriaCadena.capitalizarTexto(turnoDeHorario.DIA_COMPLETO)
    default:
      return '-'
  }
}

export const verificarCamposParaMostrar = (permiso: PermisoCRUDType) => {
  if (permiso?.permiso?.sigla === siglasTiposPermiso.VACACIONES) {
    const arrayHoras = permiso?.arrayHorasDinamicas || []

    if (arrayHoras.length > 0) {
      const algunoConTurno = arrayHoras.some(
        (item) =>
          Object.prototype.hasOwnProperty.call(item, 'turnoPeriodo') &&
          item.turnoPeriodo !== null &&
          item.turnoPeriodo !== undefined
      )
      return algunoConTurno
    }
    const p =
      permiso?.turnoPeriodo !== null && permiso?.turnoPeriodo !== undefined
    return p
  }
  return false
}

export const darFormatoDiasDeHorario = (cantidadDias: number) => {
  return cantidadDias % 1 === 0.5
    ? cantidadDias < 1
      ? 'Medio día'
      : `${Math.floor(cantidadDias)} día${
          Math.floor(cantidadDias) > 1 ? 's' : ''
        } y medio`
    : `${cantidadDias} día${cantidadDias > 1 ? 's' : ''}`
}
