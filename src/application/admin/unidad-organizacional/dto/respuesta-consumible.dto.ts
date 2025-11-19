import { Nivel } from '../../niveles/entities/nivel.entity'
import { Puesto } from '../../puesto/entity'
import { Regional } from '../../regionales/entity'
import { UnidadOrganizacional } from '../entity'

//INTERFACE PARA LA DEVOLCION DE DATOS A CLIENTE DE UN NODO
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

//INTERFACE PARA LA CAPTURA DE DATOS DE CONSULTA ARBOL
export interface respuestaConsumibleType {
  id: string
  sigla: string
  nombre: string
  estado: string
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
  cargo: string
  haberMensual: string
  avatar: string
}

export interface nodoPuestoType {
  tipo: string
  puestos: respuestaPuestoType[]
}
