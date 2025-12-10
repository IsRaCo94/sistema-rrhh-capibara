import { UsuarioCRUDType } from './usuarioCRUDType'
import { TipoPermisoCRUDType } from './tipoPermisoCRUDType'
import { optionType } from '../../../../common/components/ui/form'
import { AsignacionDePuestoEventualCRUDType } from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { TipoAccionSolicitudSalida } from '@/config'
import { Rol } from '../../puestos-wara/puestos/types/PermisosType'
import { UsuarioType } from '../../personal/types/personalType'

export interface JustificacionCRUDType {
  id: string
  nombre: string
}

export interface PermisoCRUDType {
  id: string
  motivo: string
  lugar: string
  fechaInicio: string
  horaInicio: string
  fechaFin: string
  horaFin: string
  compensable: boolean
  estado: string
  tipoAccion: string
  fechaCreacion: string
  fechaAprobacion: string
  usuariosVia: UsuarioCRUDType[]
  usuarioPara: UsuarioCRUDType
  usuario: UsuarioCRUDType
  permiso: TipoPermisoCRUDType
  horaMarcadoOmision: string
  detallesSolicitudSalida: Array<DetallePermiso>
  documentos: Array<DocumentoType>
  metadata: {
    detallesCompensacion?: FechasCompensacionType[]
    [key: string]: any
  }
  cite: string
  observacion: string
  usuarioSolicitudSalida: UsuarioSolicitudSalida[]
  flujo: Array<Flujo>
  cumple: boolean
  justificacion: JustificacionCRUDType
  permisoJustificacion: Array<OpcionesType>
  horasDinamicas: boolean
  arrayHorasDinamicas: fechaHoraInicioHoraFin[] | null
  justificacionAnulacion: string | null
  idSolicitudReferencia?: string | null
  solicitudReferencia: PermisoCRUDType[]
  descripcion: string
  periodoOmision: string
  esJustificada?: boolean
  turnoPeriodo?: string
}

export interface OpcionesType {
  id: string
  codigo: string
  nombre: string
  grupo: string
  descripcion: string
}

export interface DocumentoType {
  nombre: string
  nombrePublico: string
}

export interface Flujo {
  idVia: string
  idPara: string
  id: string
  estado: string
  tipoParticipacion: string
  ordenParticipacion: number
  usuarioRol: usurioRolFlujo
  ciclo: number
  idAsignacionPuesto?: string
}

interface usurioRolFlujo {
  estado: string
  id: string
  idRol: string
  idUsuario: string
}

export interface Required {
  required?: string
}

export interface PermisoCreateType {
  id?: string
  idSolicitudReferencia?: string | null
  motivo: string
  lugar: string
  fechaInicio: string
  horaInicio: string
  fechaFin: string
  horaFin: string
  diaCompleto: boolean
  fechaInicioCompensacion: string
  horaInicioCompensacion: string
  fechaFinCompensacion: string
  horaFinCompensacion: string
  estado: string
  idAsignacionPuestoVia?: string
  idAsignacionPuestoPara?: string
  permiso: optionType
  compensaciones: Array<FechasCompensacionType>
  adjuntos: Array<File>
  esEnvio: boolean
  justificacion: optionType
  justificacionAnulacion?: string | null
  dataHorasDinamicas: fechaHoraInicioHoraFin[]
  horasDinamicas: boolean
  metadata: FechasCompensacionType[]
  tipoAccion: string
}

export interface PermisoAnulacionType {
  id?: string
  motivo: string
  lugar: string
  fechaInicio: string
  horaInicio: string
  fechaFin: string
  horaFin: string
  compensable: boolean
  estado: string
  fechaCreacion: string
  fechaAprobacion: string
  usuariosVia: UsuarioCRUDType[]
  usuarioPara: UsuarioCRUDType
  usuario: UsuarioCRUDType
  permiso: TipoPermisoCRUDType
  horaMarcadoOmision: string
  detallesSolicitudSalida: Array<DetallePermiso>
  documentos: Array<DocumentoType>
  metadata: {
    detallesCompensacion?: FechasCompensacionType[]
    [key: string]: any
  }
  cite: string
  observacion: string
  usuarioSolicitudSalida: UsuarioSolicitudSalida[]
  flujo: Array<Flujo>
  cumple: boolean
  justificacion: JustificacionCRUDType
  permisoJustificacion: Array<OpcionesType>
  horasDinamicas: boolean
  arrayHorasDinamicas: fechaHoraInicioHoraFin[] | null
  adjuntos: Array<File>
  esEnvio: boolean
  justificacionAnulacion?: string | null
}

export interface PermisoAnulacionCreateType {
  id?: string
  idAsignacionPuestoPara: string
  adjuntos: Array<File>
  justificacionAnulacion?: string | null
  idSolicitudReferencia?: string
}

export interface fechaHoraInicioHoraFin {
  fecha: string | Date
  horaInicio: string
  horaFin: string
  turnoPeriodo?: string
}

export interface OmisionCreateType {
  id?: string
  fechaInicio: string
  horaInicio: string
  fechaFin: string
  horaFin: string
  motivo: string
  idPermiso: string
  descripcion: string
  periodoOmision: string
}

export interface OmisionesUpdateType {
  id?: string
  horaMarcadoOmision: string
  lugar: string
  observacion: string
  idUsuario: string
  adjuntos: Array<File>
  estado: string
  enviarRRHH: boolean
  cumple: boolean
}

export interface DetallesPermiso {
  id: string
  estado: string
  tipoAccion: TipoAccionSolicitudSalida
  detallesSolicitudSalida: Array<DetallePermiso>
  detallesCompensacion: Array<DetallesCompensaciones>
  documentos: Array<any>
  metadata: {
    detallesCompensacion?: FechasCompensacionType[]
    [key: string]: any
  }
}

interface UsuarioSolicitudSalida {
  idUsuario: string
  usuario: Usuario
}

interface Usuario {
  id: string
  persona: Persona
  asignacionPuesto: AsignacionPuesto[]
  asignacionPuestoEventual: AsignacionDePuestoEventualCRUDType[]
}

export interface AsignacionPuesto {
  idPuesto: string
  estado: EstadosAsignacionPuesto
  puesto: PuestoType
}

export enum EstadosAsignacionPuesto {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
  AUSENTE = 'AUSENTE',
  INTERINATO = 'INTERINATO',
}
interface Persona {
  nombres: string
  primerApellido: string
  segundoApellido: string
  nroDocumento: string
}
interface DetallePermiso {
  fechaCreacion: string
  fechaSolicitudSalida: string
  horaInicio: string
  horaFin: string
  fechaInicio: string
  fechaFin: string
  turnoPeriodo: string
}

interface DetallesCompensaciones {
  fechaCompensacion: string
  horaInicio: string
  horaFin: string
  horasACompensar: string
}

export interface FechasCompensacionType {
  fechaInicio: string
  fechaFin: string
  horaInicio: string
  horaFin: string
  totalCompensado: number
}

interface PersonaType {
  nombres: string
  primerApellido: string
  segundoApellido: string
}

export interface RolType {
  id: string
  rol: {
    rol: string
  }
}
export interface RolTypeAsignacion {
  id: string
  rol: string
}

export interface UsuarioRolType {
  estado: string
  id: string
  usuarioRol?: Array<RolType>
  persona: PersonaType
}

export interface UnidadOrganizacionalType {
  nombre: string
  nivel: number
  idDependencia: string
}

export interface PuestoType {
  nombre: string
  unidadOrganizacional: UnidadOrganizacionalType
}

export interface UsuarioFlujo {
  estado: string
  usuario: UsuarioRolType
  puesto: PuestoType
  idUsuarioRol: string
}

export interface FlujoAprobacionType {
  de: UsuarioFlujo
  via: Array<AsigancionPuestoFlujo>
  para: Array<AsigancionPuestoFlujo>
}

export interface UsuarioRolFlujo {
  id: string
  rol: Rol
  usuario: UsuarioType
}

export interface AsigancionPuestoFlujo {
  estado: string
  id: string
  puesto: PuestoType
  usuarioRol: UsuarioRolFlujo
}
export interface FlujoAprobacionOmisionesType {
  de: UsuarioFlujoOmision
  via: Array<Usuario>
  para: Array<Usuario>
}

interface UsuarioFlujoOmision {
  usuario: Usuario
  puesto: PuestoType
}

export interface DetallesFlujoParticipantes {
  id: string
  fechaCreacion: string
  fechaModificacion: string
  tipoParticipacion: string
  eventoFlujo: [{ estado: string; observacion: string }]
  usuarioRol: DetalleUsuario
  solicitudSalida: DetalleSolicitud
  estadoBandeja: EstadoDocumentoBandeja
  asignacionPuesto: null | { puesto: PuestoType }
  asignacionPuestoEventual: null | { puestoEventual: PuestoType }
}

export enum EstadoDocumentoBandeja {
  PENDIENTE = 'PENDIENTE',
  PROCESADO = 'PROCESADO',
  RECHAZADO = 'RECHAZADO',
  ENVIADO_RRHH = 'ENVIADO_RRHH',
  ENVIADO_ANULACION = 'ENVIADO_ANULACION',
  ENVIADO_MODIFICACION = 'ENVIADO_MODIFICACION',
}

interface DetalleUsuario {
  idUsuario: string
  usuario: {
    persona: PersonaType
    asignacionPuesto: [{ puesto: PuestoType }]
    asignacionPuestoEventual: [{ puestoEventual: PuestoType }]
  }
}

interface DetalleSolicitud {
  id: string
  permiso: {
    nombre: string
  }
}

export interface PermisoEspecialUsuarioType {
  id: string
  tipoPermisos: Array<String>
  idRolPara: string
  personas: [
    {
      id: number
      nombres: string
      primerApellido: string
      segundoApellido: string
      idUsuario: number
      idUsuarioRol: number
      estadoAsignacion: string
      puesto: string
      idAsignacionPuesto: string
    }
  ]
}
