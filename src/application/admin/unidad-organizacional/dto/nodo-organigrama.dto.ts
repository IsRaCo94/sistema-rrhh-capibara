import { Regional } from '../../regionales/entity'
import { UnidadOrganizacional } from '../entity'

export interface nodoOrganigramaType {
  id: string
  sigla: string
  nombre: string
  estado: string
  dependencias?: nodoOrganigramaType[]
  color?: string
  permisoAgregar?: boolean
  permisoEditar?: boolean
  permisoActualizarEstado?: boolean
  padre: {
    id: string
    sigla: string
    nombre: string
  }
  idRegional: string
  nombreRegional: string
}

export interface respuestaTreeOrganigramaType {
  id: string
  sigla: string
  nombre: string
  estado: string
  dependencias: respuestaTreeOrganigramaType[]
  regional: Regional
  padre: UnidadOrganizacional
}
