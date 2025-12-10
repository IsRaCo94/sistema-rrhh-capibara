export interface GestionCRUDType {
  version?: number
  periodo: string
  tipo: string
}

export interface GestionCRUDResponseType {
  periodo: string
  versiones: {
    id: string
    version: number
    estado: string
    tipo: string
  }[]
}
