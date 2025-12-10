import { AsignacionCRUDType } from '@/modules/puestos-wara/asignaciones/types'
import { StringAdapter } from 'casbin'

export interface nodoPadre {
  id: string
  nombre: string
  sigla: string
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
  puestos?: PuestoSeleccionadoType[]
  nombreNivel: string
  gradoNivel: string
  idNivel: string
  esUnidadRecursosHumanos?: boolean
  // permisoEspecial: boolean
}

export interface unidadOrganizacionalType {
  estado: string
  gradoNivel?: number
  id?: string
  idNivel?: string
  idRegional?: string
  nombre: string
  nombreNivel: string
  nombreRegional?: string
  padre?: nodoPadre
  sigla: string
}

export interface puestoType {
  id: string
  nombre: string
  estado: string
  unidadOrganizacional: {
    id: string
    sigla: string
    nombre: string
    nivel: {
      id: string
      grado: string
      nombre: string
    }
  }
  escalaSalarial: {
    cargo: string
    haberMensual: number
  }
  asignacion: AsignacionCRUDType | string
}
export interface puestoConVariasAsignacionesType {
  id: string
  nombre: string
  estado: string
  unidadOrganizacional: {
    id: string
    sigla: string
    nombre: string
    nivel: {
      id: string
      grado: string
      nombre: string
    }
  }
  escalaSalarial: {
    cargo: string
    haberMensual: number
  }
  asignacion: AsignacionCRUDType[] | string
  estadoGestion: string
}

export interface unidadesOrganizacionalesType {
  tipo: string
  id: string
  sigla: string
  nombre: string
  tipoEntidad: string
  estado: string
  idOrganigrama: string
  dependencias?: unidadesOrganizacionalesType[]
  color?: string
  permisoAgregar?: boolean
  permisoEditar?: boolean
  permisoActualizarEstado?: boolean
  padre?: nodoPadre
  idRegional: string
  nombreRegional: string
  puestos?: puestoType[]
  nombreNivel: string
}

export interface PuestoSeleccionadoType {
  id: string
  nombre: string
  estado: string
  asignacion: AsignacionCRUDType[] | string
  escalaSalarial: {
    cargo: string
    haberMensual: number
  }
  idUnidadPadre: StringAdapter
}
