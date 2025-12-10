import { TipoPermisoCRUDType } from './tipoPermisoCRUDType'

export interface JustificacionGetType {
  id: string
  nombre: string
  descripcion: string
  tipoPermiso: TipoPermisoCRUDType
  estado: string
}

export interface JustificacionCreateType {
  id: string
  nombre: string
  descripcion: string
  idTipoPermiso: string
  estado: string
}

export interface JustificacionType {
  id: string
  nombre: string
  descripcion: string
  esDescontableRefrigerio: boolean
  estado: string
  sigla: string
  esEditable: boolean
}
