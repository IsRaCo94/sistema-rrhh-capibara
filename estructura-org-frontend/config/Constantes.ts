export const Constantes = {
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
  siteName: process.env.NEXT_PUBLIC_SITE_NAME,
  sitePath:
    '' === process.env.NEXT_PUBLIC_PATH
      ? ''
      : '/' + process.env.NEXT_PUBLIC_PATH,
  appEnv: process.env.NEXT_PUBLIC_APP_ENV,
  ciudadaniaUrl: process.env.NEXT_PUBLIC_CIUDADANIA_URL,
  firmadorUrl: process.env.NEXT_PUBLIC_FIRMADOR_URL,
  ciudadaniaDigitalRecuperarContrasena:
    process.env.NEXT_PUBLIC_CIUDADANIA_RECUPERAR_CONTRASENA,
  configuracionAplicacion: process.env.NEXT_PUBLIC_CONFIGURACION_APLICACION,
  apiOpenStreetMap: 'https://nominatim.openstreetmap.org',
  urlEntidad: process.env.NEXT_PUBLIC_URL_ENTIDAD,
  siglaEntidad: process.env.NEXT_PUBLIC_SIGLA_ENTIDAD,
}

export const ConfiguracionAplicacion = {
  CIUDADANIA: 'CIUDADANIA',
  SEGIP: 'SEGIP',
  BASE: 'BASE',
}

export enum TipoEntidadEnum {
  NACIONAL = 'NACIONAL',
  REGIONAL = 'REGIONAL',
}

export enum TipoNodo {
  UNIDAD = 'UNIDAD',
  PUESTO = 'PUESTO',
}

export enum LimiteNiveles {
  cantidad = 3,
  grado = 1,
}

export const Estados = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
}

export enum CriteriosToken {
  DIAS = 'dias',
  MES = 'mes',
  AÑOS = 'anos',
}

export const correosPersonalesPermitidos = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'yahoo.com',
  'icloud.com',
]

export const Roles = {
  ADMINISTRADOR: 'ADMINISTRADOR',
  RRHH: 'RRHH',
  SINCRONIZADOR: 'SINCRONIZADOR',
  CIUDADANO_DIGITAL: 'CIUDADANO_DIGITAL',
}

export const EstadosUsuario = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
  NUEVO_USUARIO: 'NUEVO_USUARIO',
}
