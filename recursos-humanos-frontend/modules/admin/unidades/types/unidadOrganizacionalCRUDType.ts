import { puestoConVariasAsignacionesType } from '@/common/components/ui/baseTree/base-tree-types'

export interface UnidadOrganizacionalCRUDType {
  id: string
  nombre: string
  idOrganismoPadre?: string
  sigla: string
  ubicacion?: string
  tipoEntidad?: string
  estado?: string
  padre?: {
    id: string
    nombre: string
    sigla: string
  }
  idRegional?: string
  nombreRegional?: string
  colorRegional?: string
  puestos?: puestoConVariasAsignacionesType[]
  idNivel?: string
}

export interface UnidadType {
  id: string
  nombre?: string
  sigla?: string
}

export enum UnidadOrganizacionalEstado {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}

export enum RegionalEstado {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}

export interface RegionalType {
  id: string
  region: string
  nombre: string
}

export interface AsignacionComision {
  idUnidadOrganizacional: string
  idAsignacionPuesto: string
  fechaInicio?: string
  fechaFin?: string
}
