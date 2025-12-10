import { optionType } from '@/common/components/ui/form'
import { EscalaSalarialCRUDType } from '../../escalas-salariales/types'
import { UnidadOrganizacionalCRUDType } from '../../unidades/types/unidadOrganizacionalCRUDType'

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
