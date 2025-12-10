import { optionType } from '@/common/components/ui/form'

export interface CrearPuestoEventualCRUDType {
  idUnidadOrganizacional: optionType | null
  idEscalaSalarial: optionType | null
  tipoPuesto: optionType | null
  nombre: string
  cantidad: number
}

export interface CrearAsignacionPuestoEventualCRUDType {
  idUsuario: optionType | null
  idPuestoEventual: string
}

export interface PuestoEventualCRUDTYpe {
  id: string
  nombre: string
  estado: string
  tipoPuesto: string
  unidadOrganizacional: {
    id: string
    sigla: string
    nombre: string
  }
  escalaSalarial: {
    cargo: string
    haberMensual: number
  }
  asignacionPuestoEventual: PuestoEventualAsignacionType | string
}

export interface PuestoEventualAsignacionType {
  idAsignacionPuestoEventual: string
  idUsuario: string
  nombres: string
  primerApellido: string
  segundoApellido: string
}
