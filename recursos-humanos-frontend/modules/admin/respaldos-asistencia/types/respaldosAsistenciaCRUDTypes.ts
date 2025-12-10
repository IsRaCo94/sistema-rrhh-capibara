import { DocumentoType } from '../../permisos/types/permisosCRUDTypes'

export interface RespaldosAsistenciaReadType {
  id: string
  cite: string
  fechaDocumento: string
  fechaInicio: string
  fechaFin: string
  horaInicio: string
  horaFin: string
  diaCompleto: boolean
  documento: DocumentoType
  check: boolean
  observacion?: string
  idsFuncionarios: string[]
  nombresFuncionarios: string[]
  justificacion: {
    id: string
    nombre: string
  }
  mostrarTodos?: boolean
}

export interface CrearEditarRespaldosAsistenciaCRUDType {
  id?: string
  idFuncionario: string
  cite: string
  fechaDocumento: string
  fechaInicio: string
  fechaFin: string
  horaInicio: string
  horaFin: string
  adjuntos: Array<File>
  diaCompleto: boolean
  checkFin: boolean
  idsFuncionarios: string[]
  observacion: string
  justificacion: string
  esPagoRefrigerio?: boolean
}
