import {
  AsignacionPuesto,
  EscalaSalarial,
  Puesto,
  Regional,
  UnidadOrganizacional,
} from '../entity'
import { Nivel } from '../entity/nivel.entity'

export interface nodoConsumibleType {
  tipo: string
  id: string | null
  sigla: string
  nombre: string
  estado: string
  dependencias?: (nodoConsumibleType | nodoPuestoType)[]
  permisoAgregar?: boolean
  permisoEditar?: boolean
  permisoActualizarEstado?: boolean
  color?: string
  padre: {
    id: string
    sigla: string
    nombre: string
  }
  idRegional: string
  nombreRegional: string

  idNivel: string
  nombreNivel: string
  gradoNivel: number
  esUnidadRecursosHumanos: boolean
}

export interface respuestaConsumibleType {
  id: string
  sigla: string
  nombre: string
  estado: string
  permisoEspecial: boolean
  puestos: Puesto[]
  dependencias: respuestaConsumibleType[]
  regional: Regional
  padre: UnidadOrganizacional
  nivel: Nivel
  esUnidadRecursosHumanos: boolean
}

export interface respuestaPuestoType {
  id: string
  nombre: string
  estado: string
  escalaSalarial: EscalaSalarial
  asignacionesPuestos?: AsignacionPuesto[]
}

export interface Funcionario {
  idUsuario: string
  nombres: string
  primerApellido: string | null | undefined
  segundoApellido: string | null | undefined
  nroDocumento: string
  correo: string
  telefono: string | null | undefined
  foto: string | undefined
}

export interface consumiblePuestoType {
  id: string
  nombre: string
  idUnidadPadre: string
  escalaSalarial: {
    cargo: string
    haberMensual: number
  }
  asignacion:
    | {
        id: string
        nroItem: number | string
        tipoAsignacion: string
        funcionario: Funcionario | string
      }[]
    | string
}
export interface nodoPuestoType {
  tipo: string
  puestos: consumiblePuestoType[]
}
