// CRUD de usuarios

import { AsignacionDePuestoEventualCRUDType } from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { DepartamentoType } from '../../feriados/types/feriadosCRUDTypes'
import { CrearEditarCAS } from './ficha-personal/fichaPersonalType'

export interface RolCRUDType {
  id: string
  rol: string
}

export interface UsuarioRolCRUDType {
  fechaCreacion: Date
  usuarioCreacion: string
  fechaActualizacion: Date
  usuarioActualizacion?: any
  id: string
  estado: string
  rol: RolCRUDType
  profesion: string
  nroRegistroProfesional: number
  nroFuncionarioCarrera: number
}

export interface PersonaCRUDType {
  id?: string
  fotografia?: any
  nombres: string
  primerApellido: string
  segundoApellido: string
  tipoDocumento: string
  nroDocumento: string
  complemento: string
  fechaNacimiento: string
  profesion: string
  telefono: string
  nroLibretaServicioMilitar: string
  genero: string
  correoElectronicoPersonal: string
  correoElectronico: string
  fichaPersonal: FichaPersonalType
}

interface FichaPersonalType {
  id: string
  cas: CrearEditarCAS[]
}

interface DispositivoUsuarioType {
  id: string
  idDipositivo: string
}

export interface PersonalCRUDType {
  fechaAsignacionItem?: string
  profesion?: string
  nroFuncionarioCarrera: string
  nroRegistroProfesional?: string
  fechaInicio?: string
  fechaFin?: string
  cite?: string
  personalType?: string
  idAsignacionPuesto?: string
}

export interface UsuarioCRUDType {
  id: string
  idUsuario: string
  nombreUsuario: string
  ciudadaniaDigital: boolean
  correoElectronicoPersonal: string
  correoElectronicoInstitucional: string
  profesion: string
  nroRegistroProfesional: string
  nroItem: string
  fechaAsignacionItem: string
  estado: string
  dispositivoUsuario: DispositivoUsuarioType
  usuarioRol: UsuarioRolCRUDType[]
  persona: PersonaCRUDType
  entidad: EntidadType
  personal: PersonalCRUDType
  idAsignacionPuesto: string
  fechaInicio: string
  fechaFin: string
  cite: string
  asignacionPuesto: AsignacionPuestoType[]
  asignacionPuestoEventual: AsignacionDePuestoEventualCRUDType[]
  departamento: DepartamentoType
  foto?: string
  fotografia?: Fotografia[]
}

export interface UsuarioAsignacionPuestoType {
  id: string
  asignacionPuesto: AsignacionPuestoType
}
interface Fotografia {
  nombre: string
  nombrePublico: string
}

export interface AsignacionPuestoType {
  id: string
  cargo: number
  tipoAsignacion: string
  nroItem: number
  puesto: UnidadOrganizacionalTipoPuesto
  estado: string
}

export interface UnidadOrganizacional {
  id: string
  nombre: string
  sigla: string
}

export interface UnidadOrganizacionalTipoPuesto {
  id: string
  nivel: number
  nombre: string
  tipoAsignacion: tipoAsignacion
  nroItem: number
  unidadOrganizacional: UnidadOrganizacional
}

export interface tipoAsignacion {
  codigo: string
  id: string
  nombre: string
}

export interface CrearPersonaType {
  fotografia: any
  nombres: string
  primerApellido: string
  segundoApellido: string
  nroDocumento: string
  complemento: string
  tipoDocumento: string
  fechaNacimiento: string
  telefono: string
  nroLibretaServicioMilitar?: string
  genero: string
  correoElectronicoPersonal: string
  correoElectronico: string
}

export interface EntidadType {
  id: string
  nombre: string
  fuente: string
  organismo: string
}

export interface CrearEditarUsuarioType {
  id?: string
  nombreUsuario?: string
  persona: CrearPersonaType
  entidad: EntidadType
  personal: PersonalCRUDType
  idDispositivo: string
  ciudadaniaDigital: boolean
  roles: string[]
  estado: string
  tipoDocumento: string
  complemento: string
  nroRegistroProfesional: string
  nroFuncionarioCarrera: string
  telefono: string
  nroLibretaServicioMilitar: string
  genero: string
  correoElectronicoPersonal: string
  correoElectronicoInstitucional: string
  profesion: string
  fechaAsignacionItem: string
  idAsignacionPuesto: string
  fechaInicio: string
  fechaFin: string
  cite: string
  idDepartamento: string
}

export interface UsuariosConPuestoType {
  id: string
  nombres: string
  primerApellido: string
  segundoApellido: string
  tipoAsignacion: string
  unidadOrganizacional: {
    id: string
    nombre: string
  }
}

export interface RolType {
  id: string
  rol: string
  nombre: string
  esEditable?: boolean
}

export interface EntidadType {
  id: string
  nombre: string
  fuente: string
  organismo: string
}

export interface GestionesType {
  id: string
  gestion: string
  sigla: string
}
