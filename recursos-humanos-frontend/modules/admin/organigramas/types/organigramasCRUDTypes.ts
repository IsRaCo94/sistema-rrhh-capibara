export interface OrganigramaCRUDType {
  id: string
  gestion: GestionType
  estado: string
}

export interface CrearEditarOrganigramaCRUDType {
  id?: string
  gestion: GestionType
  estado: string
}

export interface OrganigramaType {
  id?: string
  version: string
  gestion: number
}

export interface ClonarOrganigramaType {
  id: number
  gestion: number
}
export interface GestionType {
  id?: string
  version: number
  gestion: number
}

export enum EstadosOrganigramas {
  NUEVO = 'NUEVO',
  ELABORACION = 'ELABORACION',
  REVISION = 'REVISION',
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO',
}
