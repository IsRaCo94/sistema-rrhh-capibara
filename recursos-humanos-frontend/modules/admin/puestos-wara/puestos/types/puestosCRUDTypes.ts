import { optionType } from '@/common/components/ui/form'
import { EscalaSalarialCRUDType } from '@/modules/admin/escalas-salariales/types'
import { UnidadOrganizacionalCRUDType } from '@/modules/admin/unidades/types/unidadOrganizacionalCRUDType'

export interface PuestoCRUDType {
  id: string
  nombre: string
  escalaSalarial: EscalaSalarialCRUDType
  unidadOrganizacional: UnidadOrganizacionalCRUDType
  idRegional: string
  idOrganismo: string | null
  estado: string
}

export interface CrearEditarPuestoCRUDType {
  id?: string
  nombre: string
  idRegional: optionType
  idUnidadOrganizacional: string
  idEscalaSalarial: optionType
}

export interface UnidadOrganizacionalType {
  id: string
  nombre: string
}

export interface PuestoType {
  id?: string
  cargo: number
  nombre: string
  idTipoAsignacion: string
  idDependencia?: string
  idEscalaSalarial: string
  idUnidadOrganizacional: string
  cantidad: number
  escalaSalarial?: EscalaSalarialCRUDType
  unidadOrganizacional?: UnidadOrganizacionalCRUDType
}
