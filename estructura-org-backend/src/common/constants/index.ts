import { RolEnum } from 'src/core/authorization/rol.enum'

// swagger config
export const SWAGGER_API_ROOT = 'api/docs'
export const SWAGGER_API_NAME = 'Sistema de Organigramas - Wara'
export const SWAGGER_API_DESCRIPTION = 'Documentación de APIs'
export const SWAGGER_API_CURRENT_VERSION = '1.0'

export enum Status {
  CREATE = 'CREADO',
  ACTIVE = 'ACTIVO',
  INACTIVE = 'INACTIVO',
  PENDING = 'PENDIENTE',
  NEW_USER = 'NUEVO_USUARIO',
}

export enum OrigenRegistro {
  SEMILLA = 'SEMILLA',
}

export enum Order {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum TipoDocumento {
  CI = 'CI',
  PASAPORTE = 'PASAPORTE',
  OTRO = 'OTRO',
}

export enum Genero {
  MASCULINO = 'M',
  FEMENINO = 'F',
  OTRO = 'OTRO',
}

export enum Transaccion {
  CREAR = 'CREAR',
  ACTUALIZAR = 'ACTUALIZAR',
  SEMILLA = 'SEMILLA',
}

export const USUARIO_SISTEMA = '1'
export const USUARIO_NORMAL = '0'

export const MAX_MB_CADA_ADJUNTO = 1024 * 1024 * 2
export const NUM_ADJUNTOS_PERMITIDOS = 1

export enum TipoEntidad {
  NACIONAL = 'NACIONAL',
  REGIONAL = 'REGIONAL',
}

export const ESCALA_SALARIAL_POR_DEFECTO = {
  nivelSalarial: 1,
  cargo: 'DIRECTOR GENERAL EJECUTIVO',
  haberMensual: 0.0,
  frecuencia: 1,
}

export enum TipoNivel {
  NIVEL_EJECUTIVO = 1,
}

const MAX_CANTIDAD_TOKEN_GENERADOS = 50

export const CantidadAccessTokenGenerados = () => {
  if (!process.env.LIMIT_REFRESH_TOKEN) {
    return MAX_CANTIDAD_TOKEN_GENERADOS
  }
  return Number(process.env.LIMIT_REFRESH_TOKEN)
}

export const estaHabilitadaValidacionDominioCorreos = () => {
  if (process.env.NODE_ENV === 'production') {
    return true
  } else {
    return false
  }
}

export enum StatusTokensProcesados {
  CREATE = 'CREADO',
  ACTIVE = 'ACTIVO',
  INACTIVE = 'INACTIVO',
  PENDING = 'PENDIENTE',
}

export enum AccionesTokensProcesados {
  REFRESH = 'REFRESH',
  GENERARDO = 'GENERADO',
}
export enum EstadoDocumentos {
  APROBADO_CD = 'APROBADO_CD',
  CERRADO = 'CERRADO',
  SOLICITADO = 'SOLICITADO',
  CREADO = 'CREADO',
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
  GUARDADO = 'GUARDADO',
}

export const DIMENSION_FOTO_USUARIO =
  Number(process.env.ANCHO_ALTO_FOTO_USUARIO) || 151

export const DIMENSION_FOTO_REPORTE_USUARIOS =
  Number(process.env.ANCHO_ALTO_FOTO_REPORTE) || 64

export enum TiposDocumento {
  FOTOGRAFIA = 'FOTOGRAFIA',
  ADJUNTO = 'ADJUNTO',
  FICHA_PERSONAL = 'FICHA_PERSONAL',
  REPORTE_ASISTENCIA = 'REPORTE_ASISTENCIA',
  REPORTE_REFRIGERIO = 'REPORTE_REFRIGERIO',
  REPORTE_BOLETAS_SALIDA = 'REPORTE_BOLETAS_SALIDA',
  REPORTE = 'REPORTE',
  REPORTE_PERSONAL = 'REPORTE_PERSONAL',
  LOGO_ENTIDAD = 'LOGO_ENTIDAD',
}

export enum ArchivosAdjuntos {
  TAMANO_MAX_MB_ADJUNTO = 5,
  CANTIDAD_MAX_ADJUNTOS = 2,
  TAMANO_MAX_MB_IMAGEN = 1.5,
  CANTIDAD_IMAGENES_DEFECTO = 1,
}

export const formatoValidoImagen = ['jpg', 'jpeg', 'png']

export const TAMANO_MAX_MB_IMAGEN = () => {
  return {
    MAX_MB_CADA_IMAGEN: !process.env.MAX_MB_FOTO
      ? ArchivosAdjuntos.TAMANO_MAX_MB_IMAGEN
      : Number(process.env.MAX_MB_FOTO) > ArchivosAdjuntos.TAMANO_MAX_MB_IMAGEN
        ? ArchivosAdjuntos.TAMANO_MAX_MB_IMAGEN
        : Number(process.env.MAX_MB_FOTO),
    NUM_IMAGENES_PERMITIDOS: ArchivosAdjuntos.CANTIDAD_IMAGENES_DEFECTO,
  }
}

export const RolesSinUsuario = [RolEnum.SINCRONIZADOR]

export const RolesParaGenerarToken = [RolEnum.SINCRONIZADOR]

export const RolesParaActualizarDatosUsuario = [
  RolEnum.ADMINISTRADOR,
  RolEnum.RECURSOS_HUMANOS,
  RolEnum.USUARIO,
  RolEnum.TECNICO,
  RolEnum.INMEDIATO_SUPERIOR,
  RolEnum.SUPERIOR_JERARQUICO,
  RolEnum.REVISOR,
  RolEnum.DIRECTOR,
]
