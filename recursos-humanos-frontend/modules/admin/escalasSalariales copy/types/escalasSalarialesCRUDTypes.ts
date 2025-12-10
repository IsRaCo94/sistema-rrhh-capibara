export interface EscalaSalarialCRUDType {
  id: string
  nivelSalarial: number
  cargo: string
  haberMensual: number
  frecuencia: number
  idOrganigrama: number
}

export interface CrearEditarEscalaSalarialCRUDType {
  id?: string
  nivelSalarial: number
  cargo: string
  haberMensual: number
  frecuencia: number
  idOrganigrama: number
  idGestion: number
}

export interface EscalaSalarialType {
  id: string
  nivelSalarial: number
  cargo: string
  haberMensual: number
  frecuencia: number
  idOrganigrama: number
}

export interface ParametroType {
  id: string
  codigo: string
  nombre: string
  grupo: string
  descripcion: string
}

export interface ActualizarHaberesMensualesType {
  porcentaje: number
  escalasSalariales: Array<number>
  idGestion?: number
}
