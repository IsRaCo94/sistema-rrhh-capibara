export interface RegionalCRUDType {
  id: string
  nombre: string
  sigla: string
  color: string
  colorTema: colorType
  estado: string
  idGestion: string
}

export interface CrearEditarRegionalCRUDType {
  id?: string
  nombre: string
  sigla: string
  color: string
  colorTema: colorType
  idGestion?: string
}

export interface colorType {
  id: string
  nombre: string
}
export interface gestionColorType {
  color: string
}
