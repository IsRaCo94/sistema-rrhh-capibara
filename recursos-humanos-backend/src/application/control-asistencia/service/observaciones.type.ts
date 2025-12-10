import { AusenciaAsistenciaType } from 'src/common/constants'

export const AusenciaType = {
  cite: '',
  horaFin: '',
  horaInicio: '',
  horaOmision: '',
  sigla: '',
  tipo: '',
  observacion: AusenciaAsistenciaType.AUSENCIA,
  justificacion: null,
}

export const LlamadaAtencionType = {
  cite: '',
  horaFin: '',
  horaInicio: '',
  horaOmision: '',
  sigla: '',
  tipo: '',
  observacion: AusenciaAsistenciaType.LLAMADA_ATENCION,
  justificacion: null,
}

export const OmisionType = {
  cite: '',
  horaFin: '',
  horaInicio: '',
  horaOmision: '',
  sigla: '',
  tipo: '',
  observacion: AusenciaAsistenciaType.OMISION,
  justificacion: null,
}

export const NoMarcoSalidaType = {
  cite: '',
  horaFin: '',
  horaInicio: '',
  horaOmision: '',
  sigla: '',
  tipo: '',
  observacion: `No marco salida`,
  justificacion: null,
}

export const NoMarcoEntradaPermisoType = {
  cite: '',
  horaFin: '',
  horaInicio: '',
  horaOmision: '',
  sigla: '',
  tipo: '',
  observacion: `No marco Entrada Permiso`,
  justificacion: null,
}

export const NoMarcoSalidaPermisoType = {
  cite: '',
  horaFin: '',
  horaInicio: '',
  horaOmision: '',
  sigla: '',
  tipo: '',
  observacion: `No marco Salida Permiso`,
  justificacion: null,
}

export const InasistenciaType = {
  cite: '',
  horaFin: '',
  horaInicio: '',
  horaOmision: '',
  sigla: '',
  tipo: '',
  observacion: AusenciaAsistenciaType.INASISTENCIA,
  justificacion: null,
}

export const AtrasoMinutosFuncion = (minutos: number) => {
  return {
    cite: '',
    horaFin: '',
    horaInicio: '',
    horaOmision: '',
    sigla: '',
    tipo: '',
    observacion: `${AusenciaAsistenciaType.ATRASO}:${minutos} mins`,
    justificacion: null,
  }
}

export const FeriadoFuncion = (nombreFeriado: string) => {
  return {
    cite: AusenciaAsistenciaType.FERIADO,
    horaInicio: '',
    horaFin: '',
    horaOmision: '',
    observacion: `${AusenciaAsistenciaType.FERIADO}: ${nombreFeriado}`,
    tipo: AusenciaAsistenciaType.FERIADO,
    sigla: '',
    justificacion: null,
  }
}
