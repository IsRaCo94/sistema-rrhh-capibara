import dotenv from 'dotenv'
dotenv.config()

export const SWAGGER_API_ROOT = 'api/docs'
export const SWAGGER_API_NAME = 'Sistema de Recursos Humanos'
export const SWAGGER_API_DESCRIPTION = 'Documentación de APIs'
export const SWAGGER_API_CURRENT_VERSION = '1.0'
export const ERROR_QUERY_DB = 'Error en la consulta de base de datos'

export const CANTIDAD_REPORTES_REFRIGERIO = 3
export const ENTRADA_OBSERVACION_MAXIMA = 30
export const TOLERANCIA_SOLICITUD = 0

/**
 * TODO: Revisar el valor de tolerancia para la variable `TOLERANCIA_SALIDA_SOLICITUD`.
 *
 * Actualmente está definida en 10 minutos para casos de salida antes
 * de lo establecido en la solicitud de permiso.
 */
export const TOLERANCIA_SALIDA_SOLICITUD = 10

export enum Roles {
  ADMINISTRADOR = 'ADMINISTRADOR',
  RECURSOS_HUMANOS = 'RECURSOS_HUMANOS',
  USUARIO = 'USUARIO',
  TECNICO = 'TECNICO',
  DIRECTOR = 'DIRECTOR',
  REVISOR = 'REVISOR',
  INMEDIATO_SUPERIOR = 'INMEDIATO_SUPERIOR',
  SUPERIOR_JERARQUICO = 'SUPERIOR_JERARQUICO',
  CIUDADANIA_DIGITAL = 'CIUDADANIA_DIGITAL',
  CIUDADANO_DIGITAL = 'CIUDADANO_DIGITAL',
}

export enum PermisoAsueto {
  SIGLA = 'A',
  NOMBRE = 'ASUETO (P.O.)',
}

export enum ExtensionImagen {
  PNG = '.png',
  JPEG = '.jpeg',
  JPG = '.jpg',
}

export enum ExtensionArchivo {
  PDF = '.pdf',
  CSV = '.csv',
  ODS = '.ods',
}

export enum Status {
  CREATE = 'CREADO',
  ACTIVE = 'ACTIVO',
  INACTIVE = 'INACTIVO',
  PENDING = 'PENDIENTE',
  HISTORY = 'HISTORICO',
  IN_PROGRESS = 'EN_CURSO',
  CLOSED = 'CERRADO',
  FINISHED = 'FINALIZADO',
  AUSENTE = 'AUSENTE',
  NEW_USER = 'NUEVO_USUARIO',
}

export enum EstadosBiometrico {
  ACTIVE = 'ACTIVO',
  INACTIVE = 'INACTIVO',
  ELIMINADO = 'ELIMINADO',
}

export enum AsignacionPuestoEstado {
  ACTIVE = 'ACTIVO',
  INACTIVE = 'INACTIVO',
  PENDIENTE = 'PENDIENTE',
  AUSENTE = 'AUSENTE',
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
}

export enum TiposGenero {
  MASCULINO = 'MASCULINO',
  FEMENINO = 'FEMENINO',
}

export enum Transaccion {
  CREAR = 'CREAR',
  CLONAR = 'CLONAR',
  SEMILLA = 'SEMILLA',
  ACTUALIZAR = 'ACTUALIZAR',
}

export enum EstadosConexionBiometricos {
  ON_LINE = 'ON_LINE',
  OFF_LINE = 'OFF_LINE',
}

export enum IdentificacionAsignacionHorario {
  ORGANZACION = '-O',
  USUARIO = '-U',
  TODOS_USUARIOS = '-T',
}

export enum PersonalType {
  PERSONALITEM = 'PERSONALITEM',
  CONSULTOR = 'CONSULTOR',
  DEFAULT = 'DEFAULT',
}

export enum OrigenRegistroFaltaSancionType {
  MANUAL = 'MANUAL',
  AUTOMATICO = 'AUTOMATICO',
}

export enum AusenciaAsistenciaType {
  AUSENCIA = 'AUSENCIA',
  NO_MARCO = 'No Marcó',
  FERIADO = 'FERIADO',
  PERMISO = 'PERMISO',
  ABANDONO = 'ABANDONO',
  VACACIONES = 'VACACIONES',
  COMPENSACION = 'COMPENSACION',
  OMISION = 'OMISION',
  SANCION = 'SANCION',
  INASISTENCIA = 'INASISTENCIA',

  SOLICITUD = 'SOLICITUD',
  NO_MARCO_ENTRADA = 'NO Marcó Entrada',
  NO_MARCO_SALIDA = 'NO Marcó SALIDA',
  NO = 'No marco salida',
  SI = 'No marco salida',
  LLAMADA_ATENCION = 'LLAMADA DE ATENCION',
  REGULARIZADO_OMISION = 'REGULARIZADO OM',
  ATRASO = 'ATRASO',
}

export const TipoAusencia = [
  'AUSENCIA',
  'NO Marcó Entrada',
  'NO Marcó Salida',
  'No Marcó',
  'No marco entrada',
  'No marco salida',
]

export enum ConceptoFaltaAsistenciaType {
  NINGUNO = 'NINGUNO',
  FUERA_DE_HORARIO = 'FUERA_DE_HORARIO',
  ATRASO = 'ATRASO',
  AUSENCIA = 'AUSENCIA',
  OMISION_MARCADO = 'OMISION_MARCADO',
  REINCIDENCIA = 'REINCIDENCIA',
  AUSENCIA_ATRASO_MAS_DE_N_MINUTOS = 'AUSENCIA_ATRASO_MAS_DE_N_MINUTOS',
}

export enum AplicabilidadTipoPermiso {
  MENSUAL = 'TPA-M',
  ANUAL = 'TPA-A',
}

export enum TipoMarcacion {
  MARCACION_REQUERIDA = 'MR',
  MARCACION_NO_REQUERIDA = 'MN',
  OMISION_MARCADO = 'OM',
}

export const USUARIO_SISTEMA = '1'
export const USUARIO_NORMAL = '0'

export const OBTENER_ASISTENCIA =
  process.env.OBTENER_ASISTENCIA || '*/5 * * * *'

export const OBTENER_ASISTENCIA_ZKTECO =
  process.env.OBTENER_ASISTENCIA_ZKTECO || '*/30 * * * *'

export const ESTA_HABILITADO_RECUPERACION_MARCACIONES_ZKTECO =
  process.env.ESTA_HABILITADO_RECUPERACION_MARCACIONES_ZKTECO === 'true'

export const GENERAR_FICHA_ASISTENCIA =
  process.env.GENERAR_FICHA_ASISTENCIA || '1 0 * * *'

export const ACTUALIZAR_PERIDOS_DE_CORTE =
  process.env.ACTUALIZAR_PERIDOS_DE_CORTE || '1 0 * * *'

export const ACTUALIZAR_FICHA_ASISTENCIA =
  process.env.ACTUALIZAR_FICHA_ASISTENCIA || '55 23 * * *'

export const CONFIGURACION_SISTEMA =
  process.env.CONFIGURACION_SISTEMA || 'CIUDADANIA'

export const CALCULAR_VACACIONES =
  process.env.CALCULAR_VACACIONES || '1 0 * * *'

export enum ArchivosAdjuntos {
  TAMANO_MAX_MB_ADJUNTO = 5,
  CANTIDAD_MAX_ADJUNTOS = 2,
  TAMANO_MAX_MB_IMAGEN = 1,
  CANTIDAD_IMAGENES_DEFECTO = 1,
}

export const TAMANO_MAX_MB_ADJUNTO = () => {
  if (!process.env.TAMANO_MAX_MB_ADJUNTO) {
    return ArchivosAdjuntos.TAMANO_MAX_MB_ADJUNTO
  }
  return Number(process.env.TAMANO_MAX_MB_ADJUNTO) >
    ArchivosAdjuntos.TAMANO_MAX_MB_ADJUNTO
    ? ArchivosAdjuntos.TAMANO_MAX_MB_ADJUNTO
    : Number(process.env.TAMANO_MAX_MB_ADJUNTO)
}

export const CANTIDAD_MAX_ADJUNTOS = () => {
  if (!process.env.CANTIDAD_MAX_ADJUNTOS) {
    return ArchivosAdjuntos.CANTIDAD_MAX_ADJUNTOS
  }
  return Number(process.env.CANTIDAD_MAX_ADJUNTOS) >
    ArchivosAdjuntos.CANTIDAD_MAX_ADJUNTOS
    ? ArchivosAdjuntos.CANTIDAD_MAX_ADJUNTOS
    : Number(process.env.CANTIDAD_MAX_ADJUNTOS)
}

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

export const DIMENSION_FOTO_REPORTE_USUARIOS =
  Number(process.env.ANCHO_ALTO_FOTO_REPORTE) || 64

export const DIMENSION_FOTO_USUARIO =
  Number(process.env.ANCHO_ALTO_FOTO_USUARIO) || 151

export const INACTIVAR_INTERINATOS =
  process.env.INACTIVAR_INTERINATOS || '59 23 * * *'

export enum TiposPeriodo {
  DIAS = 'TPP-D',
  HORAS = 'TPP-H',
}

export enum TiposUnidadMedidaPermisos {
  MINUTOS = 'TPUM-M',
  HORAS = 'TPUM-H',
}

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
  REPORTE_VACACIONES = 'REPORTE_VACACIONES',
  ASISTENCIA = 'ASISTENCIA',
}

export enum EstadoSolicitudSalida {
  REGISTRADO = 'REGISTRADO',
  ELIMINADO = 'ELIMINADO',
  ENVIADO = 'ENVIADO',
  OBSERVADO = 'OBSERVADO',
  ACEPTADO = 'ACEPTADO',
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO',
  ENVIADO_RRHH = 'ENVIADO_RRHH',
  CUMPLE = 'CUMPLE',
  NO_CUMPLE = 'NO_CUMPLE',

  MODIFICADO = 'MODIFICADO',
  ANULADO = 'ANULADO',
}

export enum AccionesSolicitudSalida {
  APROBAR = 'APROBAR',
  OBSERVAR = 'OBSERVAR',
  RECHAZAR = 'RECHAZAR',
}

export enum TipoAccionSolicitudSalida {
  MODIFICACION = 'MODIFICACION',
  ANULACION = 'ANULACION',
}

export enum TipoListaSolicitudSalida {
  SOLICITUD = '0',
  ANULACION_MODIFICACION = '1',
}

export enum RutaImagenes {
  RUTA_LOGOTIPO = 'docs/imagenes/logoAgetic.png',
}

export enum validacioncas {
  anios = 99,
  meses = 12,
  dias = 31,
}

export enum TipoDocumentoCD {
  JSON = 'JSON',
  PDF = 'PDF',
}

export enum ValidacionBisiesto {
  mes = 2,
  dia = 28,
}

export enum EstadoReportes {
  APROBADO = 'APROBADO',
  CERRADO = 'CERRADO',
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

export enum GruposParametricas {
  TIPO_FUNCIONARIO = 'ESCALA-SALARIAL',
}

export enum CodigoParametricas {
  PASANTIA = 'PASANTIA',
  CONSULTORIA = 'CONSULTORIA',
  ITEM = 'ITEM',
  TODOS = 'TODOS',
}

export enum CodigoParametricasTiempoRegularizacion {
  DIAS_HABILES = 'TRP-DH',
  DIAS = 'TRP-D',
  HORAS = 'TRP-H',
}

export enum ParticipacionFlujo {
  DE = 'DE',
  VIA = 'VIA',
  PARA = 'PARA',
  PARA_DIRECTOR = 'PARA_DIRECTOR',
  PROPIETARIO = 'PROPIETARIO',
  RECURSOS_HUMANOS = 'RECURSOS_HUMANOS',
  REVISOR = 'REVISOR',
}

export enum EstadoDocumentoBandeja {
  PENDIENTE = 'PENDIENTE',
  PROCESADO = 'PROCESADO',
  RECHAZADO = 'RECHAZADO',
  ENVIADO_RRHH = 'ENVIADO_RRHH',

  ENVIADO_ANULACION = 'ENVIADO_ANULACION',
  ENVIADO_MODIFICACION = 'ENVIADO_MODIFICACION',
}

export enum TipoCorte {
  ASISTENCIA = 'ASISTENCIA',
  REFRIGERIO = 'REFRIGERIO',
}

export enum LicenciasConRefrigerio {
  PERMISO_OFICIAL = 'PO',
  PERMISO_CON_GOCE_DE_HABERES = 'PPCGH',
}

export enum Periodos {
  PRIMER_PERIODO = 'PRIMER PERIODO',
  SEGUNDO_PERIODO = 'SEGUNDO PERIODO',
}

export const DiasDeSancion = {
  '1': '0.5',
  '2': '1',
}

export enum EstadosCas {
  REGISTRADO = 'REGISTRADO',
  ENVIADO = 'ENVIADO',
  APROBADO = 'APROBADO',
  OBSERVADO = 'OBSERVADO',
  ELIMINADO = 'ELIMINADO',
}

export enum TipoEstudioAcademico {
  IDIOMA = 'IDIOMA',
  ACADEMICO = 'ACADEMICO',
}

export enum TiposFuncionario {
  ITEM = 'ITEM',
  CONSULTOR = 'CONSULTOR',
  PASANTE = 'PASANTE',
}

export enum DiasRefrigerio {
  SIN_TIPO_PERMISO = 'STP',
  SIN_ASISTENCIA = '',
  CORRESPONDE_REFRIGERIO = '1',
  SIN_MARCADO = '',
  INGRESO = 'IN',
  FERIADO = 'FE',
  RETIRO = 'RE',
}

export enum GrupoParametricasFichaPersonal {
  TIPOFUNCIONARIO = 'TIPOFUNCIONARIO',
  TIPO_ENTIDAD = 'TIPO_ENTIDAD',
  NIVEL_ESTUDIO = 'NIVEL_ESTUDIO',
  NIVEL_IDIOMA = 'NIVEL_IDIOMA',
  PAIS = 'PAIS',
  NRO_PROGRAMA = 'NRO_PROGRAMA',
}

export const GrupoFiltroReporteEstructuraOrganizacional = 'GFREO'

export enum TiposReporte {
  CONSULTORIA = 'CONSULTORÍA',
  ITEM = 'ÍTEM',
  TODOS = 'TODOS',
}

export enum TiposAsignacionPuesto {
  CONSULTORIA = 'CONSULTORÍA',
  ITEM = 'ÍTEM',
}

export enum TurnoPeriodoEnum {
  TURNO_MANANAN = 'TM',
  TURNO_TARDE = 'TT',
  TURNO_COMPLETO = 'TC',
}

export enum TipoPuestoRecorte {
  CONSULTORIA = 'CONSULTORIA',
  ITEM = 'ITEM',
}

export enum TiposAsignacion {
  CONSULTORIA = 'CONSULTORÍA',
  ITEM = 'ÍTEM',
  TODOS = 'TODOS',
}

export enum TiposAdicionalesAsignacionPuesto {
  TITULAR = 'TITULAR',
  INTERINATO = 'INTERINATO',
  COMISION = 'COMISIÓN',
}

export const HorarioPorDefecto = {
  lunes: true,
  martes: true,
  miercoles: true,
  jueves: true,
  viernes: true,
  sabado: false,
  domingo: false,
}

export enum TiposSolicitudesSalida {
  SOLICITUD_SALIDA = 'SS',
  SOLICITUD_SALIDA_MODIFICADA = 'SSM',
  OMISION_MARCADO = 'OM',
}

export const CITE = {
  longitud: 4,
}

export enum TipoAsignacionPuesto {
  ACEFALO = 'ACÉFALO',
  ASIGNADO = 'ASIGNADO',
}

export enum NivelesOperativos {
  EJECUTIVO = 1,
  APOYO = 2,
  SUSTANTIVO = 3,
}

export enum SecuenciasCites {
  SS = Number(process.env.SECUENCIA_CITE_SS || 1),
  SSM = Number(process.env.SECUENCIA_CITE_SSM || 1),
  OM = Number(process.env.SECUENCIA_CITE_OM || 1),
}

export enum AbreviacionReporteRefrigerio {
  VACACIONES = 'V',
  NO_CORRESPONDE = 'NC',
  FERIADO = 'FE',
  FALTA = 'F',
  OMISION = 'OM',
  CORRESPONDE_REFRIGERIO = '1',
  LIMITE_HORAS = 4,
  VACIO = '',
  LICENCIA = 'Li',
}

export enum TipoPermisos {
  OMISION = 'OM',
  VACACIONES = 'V',
  PERMISO_OFICIAL = 'PO',
  PERMISO_LICENCIA_ANUAL = 'AP',
  PERMISO_CON_GOCE_DE_HABERES = 'PPCGH',
  PERMISO_PERSONAL = '15',
}

export const TiposPermisosObservacion = {
  VACACIONES: `${AusenciaAsistenciaType.PERMISO} V`,
  LICENCIA_ANUAL: `${AusenciaAsistenciaType.PERMISO} AP`,
}

export enum TipoPermisosNombreCompleto {
  OMISION = 'OMISION',
  VACACIONES = 'VACACIONES',
  PERMISO_OFICIAL = 'PERMISO OFICIAL',
  PERMISO_CON_GOCE_DE_HABERES = 'CON GOCE DE HABER',
  OTROS = 'OTROS',
  RESPALDO_SALIDA = 'RESPALDO DE SALIDAS',
  LICENCIA_SIN_GOCE_DE_HABER = 'LICENCIA SIN GOCE DE HABER',
  LICENCIA_ANUAL = 'LICENCIA ANUAL',
  LICENCIA_ANUAL_ASUNTOS_PERSONALES = 'LICENCIA ANUAL - ASUNTOS PERSONALES',
  LICENCIA_COMPENSACIÓN = 'LICENCIA CON COMPENSACIÓN',
}

export enum TiposJustificacionesRespaldoSalida {
  OTRAS_COMISIONES = 'OTRAS COMISIONES',
  COMISION_VIAJE = 'COMISIÓN DE VIAJE',
  BAJA_MEDICA = 'BAJA MÉDICA',
  TOLERANCIA = 'TOLERANCIA',
}

export enum TituloReporte {
  OMISION = 'RESPALDO DE OMISIÓN DE MARCADOS',
  SOLICITUD = 'RESPALDO SOLICITUD DE SALIDA',
}

export const siglasRefrigerio = {
  '1': 'A',
  '4': 'T',
  '6': 'SGH',
  '7': 'SGH',
  '8': 'SGH',
  '9': 'SGH',
  '10': 'BM',
  '11': 'BM',
  '12': 'LI',
  '13': 'LI',
  '14': 'BM',
  '15': 'PP',
  '16': 'LI',
  '19': 'VC',
}

export const formatoValidoImagen = ['jpg', 'jpeg', 'png']

export enum PeriodosOmision {
  INGRESO_MANANA = 'INGRESO_MANANA',
  SALIDA_MANANA = 'SALIDA_MANANA',
  INGRESO_TARDE = 'INGRESO_TARDE',
  SALIDA_TARDE = 'SALIDA_TARDE',
}

export const estadosValidosPorAprobar = ['ENVIADO', 'ACEPTADO']

export enum TiposConfiguracionSistema {
  SEGIP = 'SEGIP',
  SIMPLE = 'SIMPLE',
  CIUDADANIA = 'CIUDADANIA',
}

export enum asignacionFiltroReporteEstructuraOrganizcional {
  ASIGNADO = 'ASIGNADO',
  ACEFALO = 'ACEFALO',
}

export const ConfiguracionesConstanes = {
  SCORE_PASSWORD: 2,
  SALT_ROUNDS: 10,
  WRONG_LOGIN_LIMIT: 3,
  MINUTES_LOGIN_LOCK: 15,

  BLACK_LIST_EMAILS: [],
}

export enum estadosSaldos {
  ACTIVE = 'ACTIVO',
  INACTIVE = 'INACTIVO',
}

export enum TipoSincronizacion {
  MARCACIONES = 'MARCACIONES',
}

export enum EstadosSincronizacion {
  FINALIZADO = 'FINALIZADO',
  EJECUCION = 'EJECUCION',
}

export const GestionesAsiaAtrasVacaciones = 5

export const diaLaboralHoras = 8

export const TTL_GLOBAL = process.env.TTL_GENERAL
  ? Number(process.env.TTL_GENERAL)
  : 60000

export const LIMITE_GLOBAL = process.env.LIMITE_GLOBAL
  ? Number(process.env.LIMITE_GLOBAL)
  : 300

export const TTL_ASISTENCIA = process.env.TTL_ASISTENCIA
  ? Number(process.env.TTL_ASISTENCIA)
  : 60000

export const LIMITE_ASISTENCIA = process.env.LIMITE_ASISTENCIA
  ? Number(process.env.LIMITE_ASISTENCIA)
  : 300

export const SIGLA_ENTIDAD = process.env.SIGLA_ENTIDAD

export enum TiposArchivos {
  PNG = 'PNG',
  JPEG = 'JPEG',
  GIF = 'GIF',
  PDF = 'PDF',
  ZIP = 'ZIP',
  RAR = 'RAR',
  BMP = 'BMP',
  TIFF = 'TIFF',
  MP3 = 'MP3',
  WAV = 'WAV',
  WEBP = 'WEBP',
  MOV = 'MOV',
  AVI = 'AVI',
  APK = 'APK',
  ISO = 'ISO',
  SVG = 'SVG',
  HTML = 'HTML',
}

export const FECHA_INICIO_COMPARACION_HASH_MARCACION = '2025-01-03'

export enum TiposMovimientosItem {
  INCORPORACION = 'INCORPORACION',
  CAMBIO_ITEM = 'CAMBIO_ITEM',
  COMISION = 'COMISION',
  INTERINATO = 'INTERINATO',
  DESVINCULACION = 'DESVINCULACION',
  CAMBIO_NUMERO_ITEM = 'CAMBIO_NUMERO_ITEM',
  CAMBIO_ESTRUCTURA_CARGOS = 'CAMBIO_ESTRUCTURA_CARGOS',
  CAMBIO_DENOMINACION_PUESTOS = 'CAMBIO_DENOMINACION_PUESTOS',
}

export enum TiposMovimientosConsultor {
  REGISTRO_CONTRATO = 'REGISTRO_CONTRATO',
  ADENDA = 'ADENDA',
  RESCISION_CONTRATO = 'RESCISION_CONTRATO',
}

export enum TiposBiometricos {
  AGETIC = 'AGETIC',
  ZKTECO = 'ZKTECO',
}

// Limite de gestiones permitidas para saldos de vacaciones con respecto a la gestion actual
export const GESTIONES_ANTERIORES_PERMITIDAS = 2

export enum ConfiguracionPeriodoHorarioLaboral {
  CANTIDAD_PERIODOS_HORARIO = 'CANTIDAD_PERIODOS_HORARIO',
}
