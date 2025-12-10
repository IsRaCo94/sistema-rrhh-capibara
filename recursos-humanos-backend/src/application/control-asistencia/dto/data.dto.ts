import { DetalleSolicitudSalida } from '../../../application/solicitud-salida/entities/detalle-solicitud-salida.entity'

export interface ObservacionCompensacion {
  esCompensacion: boolean
  observacionCompensacion: ObservacionAsistencia | null
}
export interface PeriodoEntradaSalida {
  entradaMarcacion: string | null
  salidaMarcacion: string | null
  entradaObservacion: ObservacionAsistencia[]
  salidaObservacion: ObservacionAsistencia[]
  minutosDeAtrazo: number
}
export interface AsistenciaProcesada {
  periodoEntradaSalida: PeriodoEntradaSalida[]
  solicitudesSalida: DetalleSolicitudesDeSalidaSigla[]
}
export interface DetalleSolicitudesDeSalidaSigla {
  idSolicitud: string
  detalleSolicitudSalida: DetalleSolicitudSalida | null
  sigla: string
  cite: string
  tipoSolicitud: string
  horaOmison: string | null
  justificacion: justificacion | null
  metadata?: any | null
  estado?: string
  motivo?: string
  fechaInicio?: string
  fechaFin?: string
  horaInicio?: string
  horaFin?: string
}

export interface justificacion {
  idJustificacion: string
  nombre: string
  esDescontableRefrigerio: boolean
  sigla: string
}
export interface ObservacionAsistencia {
  cite: string
  horaInicio: string
  horaFin: string
  horaOmision: string
  observacion: string
  tipo: string
  sigla: string
  justificacion: justificacion | null
  idCompensacion?: string
  solicitudEnMedioDeEntradaYSalida?: boolean
  minutosTolerancia?: string
  marcacionInicio?: string
  marcacionFin?: string
  atraso?: number
  horaInicioMaxima?: string
}

export interface registroObservacionReporte {
  idSolicitud?: string
  justificacion?: justificacion | null
  horaInicio?: string | null
  horaFin?: string | null
  cite: string | null
  sigla?: string
  tipo?: string
  observacionPeriodo1: string
  observacionPeriodo2: string
  observacionPeriodo3: string
  observacionPeriodo4: string
  obsarray1?: string | null
  obsarray2?: string | null
  obsarray3?: string | null
  obsarray4?: string | null
}

export interface DetalleSolicitud {
  horaInicio: string | null
  horaFin: string | null
  marcacionFin: string | null
  marcacionInicio: string | null
  atraso: number
}

export interface DetalleRespuesta {
  horaEntrada: string
  horaSalida: string
  marcacionFin: string | null
  marcacionInicio: string | null
  horasSolicitudesSalida: DetalleSolicitud[]
  atraso: number
}
