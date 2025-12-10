import { optionType } from '@/common/components/ui/form'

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
  idNivel?: string
  nombreNivel?: string
  gradoNivel?: number
  esUnidadRecursosHumanos?: boolean
}

export interface UnidadType {
  id: string
  nombre?: string
  sigla?: string
}

export interface CrearEditarUnidadOrganizacionalType {
  id?: string
  nombre: string
  sigla: string
  idOrganismoPadre?: optionType | null
  estado?: string
  padre?: {
    id: string
    nombre: string
    sigla: string
  }
  idRegional?: optionType | null
  nombreRegional?: string
  idNivel?: optionType | null
  esUnidadRecursosHumanos?: boolean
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
