/// CRUD de parametros

export interface ParametroCRUDType {
  id: string
  codigo: string
  nombre: string
  grupo: string
  descripcion: string
  estado: string
  esModificable: boolean
}

export interface CrearEditarParametroCRUDType {
  id?: string
  codigo: string
  nombre: string
  grupo: string
  descripcion: string
}

export interface ParametroArchivoType {
  MAX_MB_CADA_ADJUNTO: number
  NUM_ADJUNTOS_PERMITIDOS: number
  VERIFICAR_FIRMA: boolean
}
