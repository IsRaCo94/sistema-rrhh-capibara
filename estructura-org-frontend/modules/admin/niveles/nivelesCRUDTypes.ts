export interface NivelCRUDType {
  id: string
  nombre: string
  grado: number
  estado: string
}

export interface CrearEditarNivelCRUDType {
  id?: string
  nombre: string
  grado: number
  estado?: string
}

export enum NivelEstado {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}
