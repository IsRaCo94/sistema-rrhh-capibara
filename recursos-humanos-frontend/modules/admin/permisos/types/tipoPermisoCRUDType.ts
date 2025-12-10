export interface Propiedades {
  propiedad: string
  valor: boolean
}

export interface PropiedadCampo {
  campo: string
  propiedades: Propiedades[]
}
export interface PropiedadCampoType {
  campo_motivo: boolean
  campo_lugar: boolean
  campo_adjunto: boolean
}

export interface TipoPermisoCRUDType {
  id: string
  cantidad: number | undefined
  conGoceHaberes: boolean
  nombre: string
  sigla: string
  grupo: string
  grupoSolicitante: string
  tiempoMinimo: string
  tiempoMaximo: string
  unidadMedida: string
  periodo: string
  limiteTiempo: boolean
  tiempoTotal: string
  aplicabilidad: string
  compensable: boolean
  porcentajeCompensable: number
  descripcion: string
  motivo: boolean
  lugar: boolean
  adjunto: boolean
  unidoVacacion: boolean
  unidoFeriado: boolean
  estado: string
  esModificable: boolean
  justificaciones?: string[]
  usuarioPara: any
  unidadOrganizacional: any
  esOmision: boolean
  tiempoRegularizacion: number
  unidadMedidaTiempoRegularizacion: string
  observacion: boolean
  propiedades?: PropiedadCampoType
  propiedadesCampos: PropiedadCampo[]
  permisoJustificacion?: Array<OpcionesType>
  esEditable: boolean
  estaDentrofechaCorte: boolean
  esVistaSaldo: boolean
  cantidadDeOmisionesPermitidas: number
  turnoPeriodo?: string
}

export interface PermisoType {
  tipoPermiso: TipoPermisoCRUDType
  justificaciones: string[] | undefined
}
export interface OpcionesType {
  id: string
  codigo: string
  nombre: string
  grupo: string
  descripcion: string
}

export interface FeriadosType {
  id: string
  dia: number
  diaFeriado: number
  mes: number
  anio: number
}

export interface PermisoSimpleType {
  id: string
  nombre: string
  sigla: string
  aplicabilidad: string
}
