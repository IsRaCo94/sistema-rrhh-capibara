import {
  AsignacionDePuestoCRUDType,
  AsignacionDePuestoEventualCRUDType,
  DesignacionHorariosCRUDType,
} from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { HorarioType } from '../../horario/types/HorarioType'
export interface MisAsistenciasCRUDType {
  id: string
  color: string
  fecha: string
  tipoHorario: string
  entradaPrimerPeriodo: string
  salidaPrimerPeriodo: string
  entradaSegundoPeriodo: string
  salidaSegundoPeriodo: string
  observacionEntradaPrimerPeriodo: string
  observacionSalidaPrimerPeriodo: string
  observacionEntradaSegundoPeriodo: string
  observacionSalidaSegundoPeriodo: string
  observacionSanciones: string
  minutosDeAtrasoPrimerPeriodo: number
  minutosDeAtrasoSegundoPeriodo: number
  totalAtrasos: number
  horario: {
    id: string
    nombre: string
  }
  dia: string
  usuario: {
    id: string
    designarHorario: DesignacionHorariosCRUDType[]
    persona: {
      nombres: string
      primerApellido: string
      segundoApellido: string
    }
    asignacionPuesto: AsignacionDePuestoCRUDType[]
    asignacionPuestoEventual: AsignacionDePuestoEventualCRUDType[]
  }
  marcacion: MarcacionCRUDType[]
  compensacion: boolean
}
export interface MinutosDeAtraso {
  cantidadMinutosAtrasoPrimerPeriodo: number
  cantidadMinutosAtrasoSegundoPeriodo: number
}
export interface AsignacionUsuarioPuesto {
  id: string
  asignacionPuesto: {
    id: string
    unidadOrganizacional: {
      nombre: string
      sigla: string
    }
  }
}
export interface MarcacionCRUDType {
  id: string
  hora: string
  idUsuario: string
  biometrico: string
  ubicacion: string
}

export interface Tabla {
  id: string
  hora: string
  dispositivo: string
  ubicacion: string
}
export interface Registro {
  id: string
  fecha: string
  estado: string
  transaccion: string
  usuarioCreacion: string
  fechaCreacion: string
  fechaModificacion: string
}
export interface SolicitudSalidaCRUD {
  id: string
  tipo: string[]
  justificacion: string
  archivo: string
  date_created: string
}
export interface CreateMarcacionDto {
  id: string
  hora: string
  asistencia: string
  usuario: string
  biometrico: string
}

export interface FechaCorteType {
  fechaInicial: string
  fechaFinal: string
  mes: string
  gestion: string
}

export interface TipoTablaObservaciones {
  asistencia: MisAsistenciasType | MisAsistenciasCRUDType | null
}
export interface HorasPermisos {
  idPermiso: string
  horaEntrada: string
  primerPeriodo: boolean
  segundoPeriodo: boolean
  todoPrimerPeriodo: boolean
  todoSegundoPeriodo: boolean
  horaEntradaMarcada: string
  horaSalida: string
  horaSalidaMarcada: string
  minutosDeAtraso: number
}

export interface Compensaciones {
  id: string
  compensaciones: {
    id: string
    detallesCompensaciones: {
      id: string
      fechaCompensacion: string
      horaInicio: string
      horaInicioMarcado: string
      horaFin: string
      horaFinMarcado: string
      minutosDeAtraso: string
    }[]
  }[]
}

export interface MisAsistenciasType {
  id: string
  fecha: string
  entradaPrimerPeriodo: string
  salidaPrimerPeriodo: string
  entradaSegundoPeriodo: string
  salidaSegundoPeriodo: string
  observacionEntradaPrimerPeriodo: string
  observacionSalidaPrimerPeriodo: string
  observacionEntradaSegundoPeriodo: string
  observacionSalidaSegundoPeriodo: string
  minutosDeAtrasoPrimerPeriodo: number
  minutosDeAtrasoSegundoPeriodo: number
  minutosSalidaTempranaPrimerPeriodo: number
  minutosSalidaTempranaSegundoPeriodo: number
  arrayObservacionEntradaPrimerPeriodo: ObservacionesType[]
  arrayObservacionSalidaPrimerPeriodo: ObservacionesType[]
  arrayObservacionEntradaSegundoPeriodo: ObservacionesType[]
  arrayObservacionSalidaSegundoPeriodo: ObservacionesType[]
  solicitudesSalida: SolicitudSalidaType[]
  horario: HorarioType
  usuario: UsuarioAsitenciaType
  observaciones: ObservacionesPeriodosType
  descripcion: DescripcionType[]
  detalles: DetallesAsistenciaType[]

  sonMarcacionesConstantes: boolean
}

export interface SolicitudSalidaType {
  id: string
  cite: string
  horaInicio: string
  horaFin: string
  horaOmision: string | null
  tipoSolicitud: string
}

export interface ObservacionesPeriodosType {
  observacionesPrimerPeriodo: string[] | null
  observacionesSegundoPeriodo: string[] | null
}

export interface ObservacionesType {
  cite: string
  tipo: string
  sigla: string
  horaInicio: string
  horaFin: string
  horaOmision: string
  observacion: string
  justificacion: string | null
}

export interface DescripcionType {
  id: string
  estado: string
  motivo: string | null
  lugar: string | null
  tipoSolicitud: string
  sigla: string
  fechaInicio: string
  fechaFin: string
  horaInicio: string
  horaFin: string
  cite: string | null
}

export interface DetallesAsistenciaType {
  horaEntrada: string
  horaSalida: string
  marcacionInicio: string | null
  marcacionFin: string | null
  atraso: number
  horasSolicitudesSalida: {
    horaInicio: string | null
    horaFin: string | null
    marcacionInicio: string | null
    marcacionFin: string | null
    atraso: number
  }[]
}

export interface UsuarioAsitenciaType {
  id: string
  persona: {
    id: string
    nombres: string
    primerApellido: string
    segundoApellido: string
  }
  asignacionPuesto: AsignacionDePuestoCRUDType[]
  asignacionPuestoEventual: AsignacionDePuestoEventualCRUDType[]
}

export interface MarcacionesType {
  id: string
  hora: string
  esConstante: boolean
  biometrico: {
    tipo: string
    nombre: string
  }
  registro: {
    id: string
    idAsistencia: string
    asistencia: {
      entradaPrimerPeriodo: string | null
      salidaPrimerPeriodo: string | null
      entradaSegundoPeriodo: string | null
      salidaSegundoPeriodo: string | null
    }
  }[]
}
