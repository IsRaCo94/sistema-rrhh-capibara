import { PersonaFirmante } from '@/common/components/ui/form/FormInputFileVerificacion'
import { optionType } from '../../../../../common/components/ui/form'
import { TiposEntidad } from '../../../../../config'
import {
  AsignacionDePuestoCRUDType,
  AsignacionDePuestoEventualCRUDType,
  Usuario,
} from '../../../asignacion-horarios/types/designacionHorariosCRUDTypes'

export interface EstudiosAcademicosCRUDType {
  id?: string
  tipo: string
  nivel: string
  fechaEmision: string
  institucion: string
  areaEstudio: string
  documento: Array<AdjuntoType>
  otro: string | null
  horasAcademicas: number | null
  estado: string
}

export interface IdiomasCRUDType extends EstudiosAcademicosCRUDType {
  nivel: string
}

export interface AdjuntoType {
  nombre: string
  nombrePublico: string
  firmadores?: PersonaFirmante[]
}

export interface CrearEditarDatoLaboral {
  id?: string
  fechaIngreso: string
  tipoFuncionario: string
  nroItem: number | string
  nroPrograma: number
  nroContrato: string
  fechaDesvinculacion?: string
  estado: string
  cargo: string
  documentos?: Array<AdjuntoType>
  adjuntos?: Array<File>
  adjuntoEliminado?: AdjuntoType
  fechaDocumento: string
  nroDocumento: string
  tipoMovimiento: string
  unidadOrganizacional: string
  esPuestoAnterior: boolean
}

export interface DatoLaboralType {
  id?: string
  fechaIngreso: string
  tipoFuncionario: string
  nroItem: number | string
  nroPrograma: number
  nroContrato: string
  fechaDesvinculacion?: string
  estado: string
  cargo: string
  documentos?: Array<AdjuntoType>
  adjuntos?: Array<File>
  adjuntoEliminado?: AdjuntoType
  fichaPersonal: fichaPersonalType
  fechaDocumento: string
  nroDocumento: string
  tipoMovimiento: string
  unidadOrganizacional: string
  esPuestoAnterior: boolean
}

interface fichaPersonalType {
  id: string
  persona: { id: string; usuarios: usuarioType[] }
}
interface usuarioType {
  id: string
  asignacionPuesto: [{ puesto: PuestoType }]
  asignacionPuestoEventual: [{ puestoEventual: PuestoType }]
}
interface PuestoType {
  nombre: string
  unidadOrganizacional: { nombre: string }
}

export interface DocumentoType {
  nombre: string
  nombrePublico: string
}

export interface CrearEditarCAS {
  id?: string
  numero_cas: string
  anios: number
  meses: number
  dias: number
  estado: string
  fechaEmision: string
  documento?: Array<AdjuntoType>
  adjunto?: FileList
  //campo para edicion de cas, en caso de subir un nuevo archvi
  adjuntoEliminado?: AdjuntoType
  //flujo
  flujo: {
    id: string
    eventoFlujo: eventoFlujo[]
  }[]
}

export interface CrearEditarEstudiosAcademicos {
  id?: string
  tipo: string
  nivel: string
  areaEstudio: string | optionType
  fechaEmision: string
  institucion: string
  otro: string | null
  horasAcademicas: number | null
  documento?: Array<AdjuntoType>
  adjunto?: FileList
  //campo para edicion de estudioAcademico, en caso de subir un nuevo archivo
  adjuntoEliminado?: AdjuntoType
}
export interface CrearEditarExperienciaLaboral {
  id?: string
  entidad: string
  cargo: string
  pais: string | optionType
  fechaInicio: string
  fechaFin: string
  tipoEntidad: TiposEntidad
  documento?: Array<AdjuntoType>
  adjunto?: FileList
  //campo para edicion de experienciaLaboral, en caso de subir un nuevo archivo
  adjuntoEliminado?: AdjuntoType
  estado: string
}

//flujo cas
export interface flujoCas {
  id: string
  fechaCreacion: string
  fechaModificacion: string
  idUsuarioRol: string
  estadoBandeja: string
  ordenParticipacion: number
  tipoParticipacion: string
  usuarioRol: usuarioRolFlujoCas
  cas: { id: string }
  eventoFlujo: eventoFlujo[]
  asignacionPuesto: null | AsignacionDePuestoCRUDType
  asignacionPuestoEventual: null | AsignacionDePuestoEventualCRUDType
}

interface usuarioRolFlujoCas {
  idUsuario: string
  usuario: Usuario
}

export interface eventoFlujo {
  id: string
  estado: string
  observacion: string | null
}
