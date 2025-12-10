export interface colorType {
  id: string
  nombre: tem
}

export interface tem {
  id: string
  oscuro: string
  claro: string
}

export interface nodoPadre {
  id: string
  nombre: string
  sigla: string
}

export interface puestoType {
  id: string
  nombre: string
  idEscalaSalarial: string
  cargo: string
  haberMensual: string
}

export interface nodoPuestoType {
  tipo: string
  puestos: puestoType[]
}

export interface nodoType {
  tipo: string
  id: string
  sigla: string
  nombre: string
  tipoEntidad: string
  estado: string
  idOrganigrama: string
  dependencias?: (nodoType | nodoPuestoType)[]
  color?: string
  permisoAgregar?: boolean
  permisoEditar?: boolean
  permisoActualizarEstado?: boolean
  padre?: nodoPadre
  idRegional: string
  nombreRegional: string
  puestos?: puestoType[]
  idNivel: string
  nombreNivel: string
  gradoNivel: number
  esUnidadRecursosHumanos?: boolean
}
