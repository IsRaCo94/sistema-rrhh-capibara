interface RegistroGastoType {
  idSaldo: string
  diasGasto: number
  diaLaboral: string
  horasGasto: number
  minutosGasto: number
  idSolicitudSalida: string
}

export interface CalculoSistemaType {
  diasCas: number
  totalDias: number
  diasGestion: number
  observacion: string
  fechaCalculo: string
  automatico: boolean
  diasGasto: number
}

interface SolicitudType {
  estado: string
  transaccion: string
  id: string
  fechaInicio: string
  fechaFin: string
  horasSolicitadas: number
  horaInicio: string
  horaFin: string
  horasDinamicas: boolean
  arrayHorasDinamicas: unknown[]
  cite: string
  fechaCreacion: string
}

interface UsuarioType {
  nombreUsuario: string
}

export interface saldoVacacionesType {
  id: string
  cas: number | null
  idUsuario: string
  totalDias: number
  totalHoras: number
  totalMinutos: number
  diasSaldo: number
  horasSaldo: number
  minutosSaldo: number
  gestion: number
  mes: number
  arrayRegistrosGastos: RegistroGastoType[]
  arrayCalculoSistema: CalculoSistemaType[]
  solicitudes: SolicitudType[]
  usuarioModificacion?: UsuarioType
  usuarioCreacion?: UsuarioType
  fechaCreacion?: string
  fechaModificacion?: string
}

export interface CrearEditarSaldoVacacionesType {
  id?: string
  totalDias?: number
  totalHoras?: number
  totalMinutos?: number
  diasSaldo?: number
  horasSaldo?: number
  minutosSaldo?: number
  gestion?: number
  mes?: number
  idPermiso?: string
  idUsuario?: string
}

export interface CrearCalculoSistemaType {
  idSaldo: string
  fechaRespaldo: string
  diasGestion: number
  observacion: number
  idPermiso?: string
  idUsuario?: string
}

export enum EstadoRespuesta {
  EXITO = 'exito',
  ERROR = 'error',
  ALERTA = 'alerta',
}
