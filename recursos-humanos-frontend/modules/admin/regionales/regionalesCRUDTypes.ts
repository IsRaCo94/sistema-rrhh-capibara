export interface RegionalCRUDType {
  id: string
  nombre: string
  sigla: string
  color: string
  colorTema: colorType
  estado: string
  idGestion: string
}

export interface colorType {
  id: string
  nombre: string
}
