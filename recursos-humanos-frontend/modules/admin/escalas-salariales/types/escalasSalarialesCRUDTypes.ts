//CRUD de Escalas Salariales
export interface EscalaSalarialCRUDType {
  id: string
  cargo: string
  haberMensual: string
  nivelSalarial: number
  frecuencia: number
  estado: string
  idGestion: string
}
export interface CrearEditarEscalaSalarialCRUDType {
  id?: string
  cargo: string
  haberMensual: string
  nivelSalarial: number
  frecuencia: number
  idGestion?: string
}
