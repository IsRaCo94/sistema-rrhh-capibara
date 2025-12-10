import { EstadosAsignacionPuesto } from '../../permisos/types/permisosCRUDTypes'
import { PuestoEventualCRUDTYpe } from '../../puestos-wara/personal-eventual/types'
import { PuestoType } from '../../puestos-wara/puestos/types/puestosCRUDTypes'

/// CRUD de parametros
export interface DesignacionHorariosCRUDType {
  id: string
  lunes: boolean
  martes: boolean
  miercoles: boolean
  jueves: boolean
  viernes: boolean
  sabado: boolean
  domingo: boolean
  prioritario: number
  estado: string
  usuario: Usuario
  horario: Horarios
}
export interface DesignacionCreacionHorariosCRUDType {
  id: string
  lunes: boolean
  martes: boolean
  miercoles: boolean
  jueves: boolean
  viernes: boolean
  sabado: boolean
  domingo: boolean
  prioritario: number
  destinatarios: string[]
  usuariosExcluidos: string[]
  horarioid: string
}
export interface CrearEditarDesignacionHorariosCRUDType {
  id?: string
  lunes: boolean
  martes: boolean
  miercoles: boolean
  jueves: boolean
  viernes: boolean
  sabado: boolean
  domingo: boolean
  prioritario: number
  estado: string
  usuario: Usuarios
  horario: Horarios
  horarioid: string
}
export interface Usuarios {
  id: string[]
  nombre: string[]
}
export interface HoraCRUDType {
  id: number
  horaEntrada: string
  entradaMaxima: string
  entradaMinima: string
  horaSalida: string
  salidaMaxima: string
  salidaMinima: string
  incluirMinTolerancia: boolean
  minutosTolerancia: string
}

export interface Horarios {
  id: string
  nombre: string
  cantidadPeriodos: number
  fechaInicio: string
  fechaFin: string
  periodos: HoraCRUDType[]
}

export interface Usuario {
  id: string
  asignacionPuesto: AsignacionDePuestoCRUDType[]
  asignacionPuestoEventual: AsignacionDePuestoEventualCRUDType[]
  persona: Persona
}

export interface Persona {
  nombres: string
  primerApellido: string
  segundoApellido: string
}
export interface PersonaB {
  nombres: string
  primerApellido: string
  segundoApellido: string
}
export interface Area {
  id: string
  nombre: string
  nivel: number
  sigla: string
  puestos: Puestos[]
}

export interface UsuarioSeleccionado {
  id: string
  nombres: string
}

export interface Puestos {
  id: string
  asignacionesPuestos: AsignacionDePuestoCRUDTypeB[]
}
export interface UsuarioA {
  id: string
  persona: Persona
}
export interface UsuarioB {
  id: string
  persona: PersonaB
}
export interface Puestos {
  id: string
  asignacionPuesto: AsignacionDePuestoCRUDType
}
export interface AsignacionDePuestoCRUDTypeB {
  id: string
  usuario: UsuarioB
}
export interface AsignacionUsuarioPuesto {
  id: string
  usuario: UsuarioB
}
export interface AsignacionDePuestoCRUDType {
  id: string
  tipoAsignacion: string
  nroItem: number
  estado: string
  puesto: PuestoType
}

export interface AsignacionDePuestoEventualCRUDType {
  id: string
  estado: EstadosAsignacionPuesto
  puestoEventual: PuestoEventualCRUDTYpe
}
export interface UnidadOrganizacionalType {
  id: string
  nombre: string
  sigla: string
}
export interface Areas {
  id: string
  nombre: string
  sigla: string
}

export interface estadoMasivo {
  marcadoTodo: boolean
  seleccionados: string[]
  excluidos: string[]
  filtro: string
}

export interface todosUsuarioAreas {
  tabla1: usuarioTabla1
  tabla2: areaTabla1
}
export interface general {
  id: string
  nombres: string
  nroDocumento?: string
  sigla?: string
}
export interface options {
  id: string
  nombre: string
}
export interface usuarioTabla1 {
  usuarios: general[]
  total: number
}
export interface areaTabla1 {
  areas: general[]
  total: number
}
export interface usuariosNoAsignados {
  usuariosFaltantes: usuariosFaltantes[]
  cantidadUsuariosFaltantes: number
}
export interface usuariosFaltantes {
  idUsuario: string
  nombreUsuario: string
}

export interface EditarHorarioAsistenciaUsuarioType {
  idHorario: string
  idAsistencia: string
}
