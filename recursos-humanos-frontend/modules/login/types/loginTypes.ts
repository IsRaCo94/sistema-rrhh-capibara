// Form Login

export interface LoginType {
  usuario: string
  contrasena: string
}

export interface idRolType {
  idRol: string
}
export interface idEntidadType {
  idEntidad: string
}

/// Usuario que iniciar sesión

export interface PropiedadesType {
  icono?: string
  descripcion?: string
  orden: number
}

export interface SubModuloType {
  id: string
  label: string
  url: string
  nombre: string
  propiedades: PropiedadesType
  estado: string
}

export interface ModuloType {
  id: string
  label: string
  url: string
  nombre: string
  propiedades: PropiedadesType
  estado: string
  subModulo: SubModuloType[]
}

export interface RoleType {
  idRol: string
  rol: string
  nombre: string
  modulos: ModuloType[]
}

export interface PersonaType {
  nombres: string
  primerApellido: string
  segundoApellido: string
  tipoDocumento: string
  nroDocumento: string
  fechaNacimiento: string
}

export interface UsuarioType {
  access_token: string
  id: string
  usuario: string
  ciudadania_digital: boolean
  estado: string
  foto?: string
  roles: RoleType[]
  persona: PersonaType
  entidad?: EntidadType
  puesto: string
  tipoAsignacion: string
  nroItem?: number
}

export interface EntidadType {
  id: string
  nombre: string
  fuente: string
  organismo: string
}

export interface PoliticaType {
  sujeto: string
  objeto: string
  accion: string
}
