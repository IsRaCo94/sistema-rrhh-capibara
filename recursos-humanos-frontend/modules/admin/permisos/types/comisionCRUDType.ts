import { optionType } from '../../../../common/components/ui/form'
import { DocumentoType } from './permisosCRUDTypes'
import { PersonaCRUDType } from './personaCRUDType'

interface Usuario {
  id: string
  persona: PersonaCRUDType
}

export interface CrearEditarComisionCRUDType {
  id?: string
  cite?: string
  objetivo: string
  idUsuario: string | optionType
  estado: string
  lugar: string
  fechaInicio: string
  fechaFin: string
  usuario: Usuario
}

interface InformeViaje {
  id: string
  actividades: string
  adjuntos: Array<File>
  documentos: Array<DocumentoType>
  estado: string
}

export interface MiComisionCRUDType {
  id: string
  cite: string
  objetivo: string
  idUsuario: string | optionType
  estado: string
  lugar: string
  fechaInicio: string
  fechaFin: string
  informeViaje?: InformeViaje
}

export interface InformeComisionCRUDType {
  id: string
  idComisionOficial: string
  actividades: string
  adjuntos: Array<File>
  documentos: Array<DocumentoType>
  estado: string
  comisionOficial: {
    id: string
    cite: string
    lugar: string
    fechaInicio: string
    fechaFin: string
    usuario: Usuario
    objetivo: string
  }
}

export interface CrearEditarInformeComisionCRUDType {
  id?: string
  actividades: string
  idFuncionarioPara: string
  fechaCreacion: string
  fechaModificacion: string
  adjuntos: Array<File>
  idComisionOficial: string
  documentos: Array<DocumentoType>
  comisionOficial: {
    id: string
  }
}
