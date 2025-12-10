export interface EntidadCRUDType {
  id: string
  nombre: string
  sigla: string
  codigoEntidad: string
  nit: string
  direccion: string
  telefono: string
  correoElectronico: string
  fuente: string
  codigoFuente: string
  organismo: string
  codigoOrganismo: string
  logo?: string
  logoBase64?: string
  fechaCreacion?: string
  fechaModificacion?: string
}

export interface CrearEditarEntidadCRUDType {
  id?: string
  nombre: string
  codigoEntidad: string
  nit: string
  direccion: string
  telefono: string
  correoElectronico: string
  fuente: string
  codigoFuente: string
  organismo: string
  codigoOrganismo: string
}
