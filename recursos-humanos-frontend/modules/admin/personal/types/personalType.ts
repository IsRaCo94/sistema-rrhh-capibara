export interface PersonalType {
  id: string
  nroDocumento: PuestosType
  nombreCompleto: PersonaType
  tipoAsignacion: PuestosType
  nombreUnidad: UnidadOrganizacionalType
}

export interface UnidadOrganizacionalType {
  id: string
  nombre: string
  nivel: number
  sigla: string
  puestos: PuestosType[]
}

export interface PuestosType {
  id: string
  nroItem: number
  cargo: number
  nivel: number
  nombre: string
  idTipoAsignacion: number
  tipoAsignacion: ParametroType
  asignacionesPuestos: AsignacionesPuestoType[]
  asignacionPuesto: AsignacionPuestoType
}

export interface AsignacionesPuestoType {
  usuario: UsuarioType
  puesto: PuestosType
}
export interface AsignacionPuestoType {
  id: string
  idPuesto: string
  idUsuario: string
}

export interface UsuarioType {
  id: string
  nombreUsuario: string
  contrasena: string
  ciudadaniaDigital: boolean
  correoElectronicoInstitucional: string
  intentos: number
  codigoDesbloqueo: string
  codigoRecuperacion: string
  codigoTransaccion: string
  codigoActivacion: string
  fechaBloqueo: string
  persona: PersonaType
}

export interface PersonaType {
  id: string
  nombres: string
  primerApellido: string
  segundoApellido: string
  tipoDocumento: string
  correoElectronicoPersonal: string
  tipoDocumentoOtro: string
  nroDocumento: string
  fechaNacimiento: string
  telefonoCelular: string
  nroLibretaServicioMilitar: string
  genero: string
  observacion: string
}

export interface ParametroType {
  id: string
  codigo: string
  nombre: string
  grupo: string
  descripcion: string
}
