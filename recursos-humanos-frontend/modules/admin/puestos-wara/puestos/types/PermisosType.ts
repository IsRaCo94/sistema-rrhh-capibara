export interface PermisoEspecialParaType {
  id: string
  rol: string
  nombre: string
}

export interface PermisoEspecialParaType_vAnterior {
  id: string
  usuario: Usuario
  rol: Rol
}

export interface Rol {
  id: string
  rol: string
}

export interface Usuario {
  id: string
  nombreUsuario: string
  asignacionPuesto: AsignacionPuesto[]
  persona: Persona
}

export interface AsignacionPuesto {
  id: string
  puesto: Puesto
}

export interface Puesto {
  id: string
  nombre: string
  idUnidadOrganizacional: string
  unidadOrganizacional: UnidadOrganizacional
}

export interface UnidadOrganizacional {
  id: string
  nombre: string
}

export interface Persona {
  id: string
  nombres: string
  primerApellido: string
  segundoApellido: string
}

export interface UsuarioRol {
  id: string
  rol: Rol
}

export interface Rol {
  id: string
  rol: string
}

export interface PermisoEspecialParaType_Vanterior {
  id: string
  idRol: string
  idUsuario: string
  rol: RolClass
  usuario: Usuario
}

export interface RolClass {
  rol: RolEnum
}

export enum RolEnum {
  Director = 'DIRECTOR',
  InmediatoSuperior = 'INMEDIATO_SUPERIOR',
  RecursosHumanos = 'RECURSOS_HUMANOS',
  SuperiorJerarquico = 'SUPERIOR_JERARQUICO',
}

export interface Usuario {
  id: string
  persona: Persona
  asignacionPuesto: AsignacionPuesto[]
}

export interface AsignacionPuesto {
  id: string
  puesto: Puesto
}

export interface Puesto {
  nombre: string
}

export interface Persona {
  nombres: string
  primerApellido: string
  segundoApellido: string
}
