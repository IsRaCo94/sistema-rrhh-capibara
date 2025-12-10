export const Constantes = {
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
  siteName: process.env.NEXT_PUBLIC_SITE_NAME,
  siglaEntidad: process.env.NEXT_PUBLIC_SIGLA_ENTIDAD,
  urlEntidad: process.env.NEXT_PUBLIC_URL_ENTIDAD,
  sitePath:
    '' === process.env.NEXT_PUBLIC_PATH
      ? ''
      : '/' + process.env.NEXT_PUBLIC_PATH,
  appEnv: process.env.NEXT_PUBLIC_APP_ENV,
  ciudadaniaUrl: process.env.NEXT_PUBLIC_CIUDADANIA_URL,
  ciudadaniaDigitalRecuperarContrasena:
    process.env.NEXT_PUBLIC_CIUDADANIA_RECUPERAR_CONTRASENA,
  configuracionAplicacion: process.env.NEXT_PUBLIC_CONFIGURACION_APLICACION,
  timeOut: Number(process.env.NEXT_PUBLIC_TIMEOUT || 30000),
  uiDelay: Number(process.env.NEXT_PUBLIC_UI_DELAY || 500),
  seleccionTodos: 'SELECCIONAR_TODOS',
  cantidadPeriodos: 'CANTIDAD_PERIODOS_HORARIO',
  atraso: 'ATRASO',
  falto: 'FALTO',
  noMarco: 'NO_MARCO',
  feriado: 'FERIADO',
  permiso: 'PERMISO',
  pasoLaHoraEntrada: 'PASO_HORA_DE_ENTRADA',
  compensacion: 'COMPENSACION',
  abandono: 'ABANDONO',
}

export const ConfiguracionAplicacion = {
  CIUDADANIA: 'CIUDADANIA',
  SEGIP: 'SEGIP',
  BASE: 'BASE',
}

export const Roles = {
  ADMINISTRADOR: '1',
  RRHH: '2',
  USUARIO: '3',
  TECNICO: '4',
  INMEDIATO_SUPERIOR: '5',
  SUPERIOR_JERARQUICO: '6',
  CIUDADANIA_DIGITAL: '7',
  REVISOR: '8',
  DIRECTOR: '9',
  CIUDADANO_DIGITAL: '10',
}

export const Estados = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
  AUSENTE: 'AUSENTE',
}

export const EstadosReportes = {
  APROBADO_CD: 'APROBADO_CD',
  CERRADO: 'CERRADO',
  SOLICITADO: 'SOLICITADO',
  CREADO: 'CREADO',
}

export const GruposParametricas = {
  TIPO_EMPLEADO: 'TIPO_EMPLEADO',
  TIPO_SOLICITANTE: 'SOLICITANTE-PERMISO',
  TIPO_PERMISO_APLICABILIDAD: 'TPA',
  TIPO_PERMISO_PERIODO: 'TPP',
  TIPO_PERMISO_UNIDAD_MEDIDA: 'TPUM',
  TIPO_PERMISO_UNIDAD_MEDIDA_REGULARIZACION: 'TRP',
  TIPO_FALTAS: 'RIP-FALTAS',
  TIPO_SANCIONES: 'RIP-SANCIONES',
  TIPO_UNIDAD_SANCION: 'UNIDAD-MEDIDA-FALTA-SANCION',
  TIPO_BIOMETRICO: 'BIOMETRICO',
  TIPO_CONCEPTO_FALTA_SANCION: 'CONCEPTO-FALTAS-SANCIONES',
  TIPO_JUSTIFICACION_PERMISO: 'JUSTIFICACION-PERMISO',
  TIPO_ARCHIVO: 'ARCHIVOS',
  FILTRO_ASIGNACION_REPORTE_ESTRUCTURA_ORGANIZACIONAL: 'GFREO',
}

export const TipoPeriodo = {
  HORAS: 'TPP-H',
  DIAS: 'TPP-D',
}

export const TipoUnidadRegularizacion = {
  DIAS_HABILES: 'TRP-DH',
  DIAS: 'TRP-D',
  HORAS: 'TRP-H',
}

export const TipoUnidadMedida = {
  MINUTOS: 'TPUM-M',
  HORAS: 'TPUM-H',
}

export const EstadoPermisos = {
  REGISTRADO: 'REGISTRADO',
  ELIMINADO: 'ELIMINADO',
  ENVIADO: 'ENVIADO',
  RECHAZADO: 'RECHAZADO',
  OBSERVADO: 'OBSERVADO',
  ACEPTADO: 'ACEPTADO',
  APROBADO: 'APROBADO',
  ENVIADO_RRHH: 'ENVIADO_RRHH',
  CUMPLE: 'CUMPLE',
  NO_CUMPLE: 'NO_CUMPLE',
  PENDIENTE: 'PENDIENTE',
  PROCESADO: 'PROCESADO',
  MODIFICADO: 'MODIFICADO',
  ANULADO: 'ANULADO',
}

export const ArrayEstadosPermisos = [
  { value: EstadoPermisos.REGISTRADO },
  { value: EstadoPermisos.ELIMINADO },
  { value: EstadoPermisos.ENVIADO },
  { value: EstadoPermisos.OBSERVADO },
  { value: EstadoPermisos.RECHAZADO },
  { value: EstadoPermisos.ACEPTADO },
  { value: EstadoPermisos.APROBADO },
  { value: EstadoPermisos.ENVIADO_RRHH },
  { value: EstadoPermisos.CUMPLE },
  { value: EstadoPermisos.NO_CUMPLE },
  { value: EstadoPermisos.MODIFICADO },
  { value: EstadoPermisos.ANULADO },
]
export const estadosPermitido = [{ value: 'ACTIVO' }, { value: 'INACTIVO' }]

export const TODOS = 'TODOS'

export const TODOS_OPTION_TYPE = {
  key: '-1',
  value: '-1',
  label: TODOS,
}

export enum TiposEstudio {
  BACHILLERATO = 'BACHILLERATO',
  TECNICO_BASICO = 'TECNICO_BASICO',
  TECNICO_MEDIO = 'TECNICO_MEDIO',
  TECNICO_SUPERIOR = 'TECNICO_SUPERIOR',
  LICENCIATURA = 'LICENCIATURA',
  DIPLOMADO = 'DIPLOMADO',
  MAESTRIA = 'MAESTRIA',
  DOCTORADO = 'DOCTORADO',
  OTROS = 'OTROS',
}

export const TipoCorte = {
  ASISTENCIA: 'ASISTENCIA',
  REFRIGERIO: 'REFRIGERIO',
}

export const PARTICIPANTES = {
  DE: 'DE',
  VIA: 'VIA',
  PARA: 'PARA',
  RRHH: 'RECURSOS_HUMANOS',
  REVISOR: 'REVISOR',
}

export enum TiposEntidad {
  PUBLICA = 'PUBLICA',
  PRIVADA = 'PRIVADA',
  CONVENIO = 'CONVENIO',
  ONG = 'ONG',
}

export enum TipoPersonal {
  ITEM = 'ÍTEM',
  CONSULTOR = 'CONSULTOR',
  PASANTE = 'PASANTE',
  RRHH = 'RECURSOS HUMANOS',
}

export enum GrupoParametricasFichaPersonal {
  TIPOFUNCIONARIO = 'ESCALA-SALARIAL',
  TIPO_ENTIDAD = 'TIPO_ENTIDAD',
  NIVEL_ESTUDIO = 'NIVEL_ESTUDIO',
  NIVEL_IDIOMA = 'NIVEL_IDIOMA',
  PAIS = 'PAIS',
  NRO_PROGRAMA = 'NRO_PROGRAMA',
  IDIOMAS = 'IDIOMAS',
}

export enum EstadosCas {
  REGISTRADO = 'REGISTRADO',
  ENVIADO = 'ENVIADO',
  APROBADO = 'APROBADO',
  OBSERVADO = 'OBSERVADO',
  ELIMINADO = 'ELIMINADO',
}

export enum TiposPermisoRRHH {
  RESPALDO_DE_SALIDA = 'RESPALDO DE SALIDAS',
  RESPALDO_SALIDA = 'RESPALDO SALIDA',
}

export enum TiposPermiso {
  VACACIONES = 'VACACIONES',
}

export enum siglasTiposPermiso {
  VACACIONES = 'V',
}

export enum TipoNodo {
  UNIDAD = 'UNIDAD',
  PUESTO = 'PUESTO',
}

export enum TiposAsignacionPuesto {
  CONSULTORIA = 'CONSULTORÍA',
  ITEM = 'ÍTEM',
  PASANTIA = 'PASANTÍA',
}

export enum TiposAdicionalesAsignacionPuesto {
  TITULAR = 'TITULAR',
  INTERINATO = 'INTERINATO',
  COMISION = 'COMISIÓN',
}

export enum TiposSolicitud {
  HABERES = 'HABERES',
  RESPALDO = 'RESPALDO',
  PERMISO = 'PERMISO',
  VACACION = 'VACACION',
  LICENCIA = 'LICENCIA',
  OMISION = 'OMISION',
}

export enum TiposSolicitudAbreviatura {
  VACACION = 'V',
  OMISION = 'OM',
}

export enum TiposObservacion {
  ATRASO = 'ATRASO',
  COMPENSACION = 'COMPENSACION',
  OMISION = 'OMISION',
  AUSENCIA = 'AUSENCIA',
  INASISTENCIA = 'INASISTENCIA',
  VACACIONES = 'VACACIONES',
  FERIADO = 'FERIADO',
  PERMISO = 'PERMISO',
  MARCACION_ALTERADA = 'MARCACION ALTERADA',
}

// En el caso de Permisos se almacena Permiso [sigla_del_permiso]
export const TiposPermisosObservacion = {
  VACACIONES: `${TiposObservacion.PERMISO} V`,
  LICENCIA_ANUAL: `${TiposObservacion.PERMISO} AP`,
  LICENCIA_MENSUAL: `${TiposObservacion.PERMISO} PPCGH`,
}

export enum TiposJustificacionesRespaldoSalida {
  OTRAS_COMISIONES = 'OTRAS COMISIONES',
  COMISION_VIAJE = 'COMISIÓN DE VIAJE',
  BAJA_MEDICA = 'BAJA MÉDICA',
  TOLERANCIA = 'TOLERANCIA',
}

export enum TipoAccionSolicitudSalida {
  MODIFICACION = 'MODIFICACION',
  ANULACION = 'ANULACION',
}

export enum MensajeObservacionesMiAsistencia {
  OMISION = 'OMISIÓN',
  AUSENCIA = 'AUSENCIA',
  INASISTENCIA = 'INASISTENCIA',
  VACACIONES = 'VACACIÓN',
  FERIADO = 'FERIADO',
  REGULARIZADO_OMISION = 'REGULARIZADO OM',
}

//Criterios para generar token de ciudadania digital
export enum CriteriosToken {
  DIAS = 'días',
  MES = 'mes',
  ANIOS = 'anos',
}

export enum NombreRoles {
  USUARIO = 'USUARIO',
  RECURSOS_HUMANOS = 'RECURSOS_HUMANOS',
  INMEDIATO_SUPERIOR = 'INMEDIATO_SUPERIOR',
  SUPERIOR_JERARQUICO = 'SUPERIOR_JERARQUICO',
  DIRECTOR = 'DIRECTOR',
  REVISOR = 'REVISOR',
  CIUDADANO_DIGITAL = 'CIUDADANO_DIGITAL',
}

export const GradoUnidadesOrganizacionales = {
  EJECUTIVO: '1',
  APOYO: '2',
  SUSTANTIVO: '3',
}

export enum subModulos {
  PERSONAL = 'Personal',
  SOLICITUDES = 'Solicitudes',
  FICHA_PERSONAL = 'Ficha Personal',
  APROBADOS = 'Aprobados',
  SOLICITUDES_APROBADOS = 'Solicitudes de Aprobación',
  VERIFICAR_OMISIONES = 'Verificación de Omisiones',
  APROBAR_OMISIONES = 'Aprobación de Omisiones',
  MARCADO_OMISIONES = 'Omisiones de Marcado',
}

// omisiones
export enum PeriodosOmision {
  INGRESO_MANANA = 'INGRESO_MANANA',
  SALIDA_MANANA = 'SALIDA_MANANA',
  INGRESO_TARDE = 'INGRESO_TARDE',
  SALIDA_TARDE = 'SALIDA_TARDE',
}

export const BLACK_LIST_EMAILS = [
  '10minutemail.com',
  'fremont.nodebalancer.linode.com',
  'yopmail.com',
  'cool.fr.nf',
  'jetable.fr.nf',
  'nospam.ze.tc',
  'nomail.xl.cx',
  'mega.zik.dj',
  'speed.1s.fr',
  'courriel.fr.nf',
  'moncourrier.fr.nf',
  'monemail.fr.nf',
  'monmail.fr.nf',
  'mailinator',
  'binkmail.com',
  'bobmail.info',
  'chammy.info',
  'devnullmail.com',
  'letthemeatspam.com',
  'mailinater.com',
  'mailinator.net',
  'mailinator2.com',
  'notmailinator.com',
  'reallymymail.com',
  'reconmail.com',
  'safetymail.info',
  'sendspamhere.com',
  'sogetthis.com',
  'spambooger.com',
  'spamherelots.com',
  'spamhereplease.com',
  'spamthisplease.com',
  'streetwisemail.com',
  'suremail.info',
  'thisisnotmyrealemail.com',
  'tradermail.info',
  'veryrealemail.com',
  'zippymail.info',
  'guerrillamail',
  'maildrop',
  'mailnesia',
]

// Años hacia atras de la fecha actual para la validacion de la fecha de nacimiento
export const minimoDeAniosDeRegistroDeUsuario = 18

export enum AplicabilidadTipoPermiso {
  MENSUAL = 'TPA-M',
  ANUAL = 'TPA-A',
}

export enum RolesRol {
  ADMINISTRADOR = 'ADMINISTRADOR',
  RECURSOS_HUMANOS = 'RECURSOS_HUMANOS',
  USUARIO = 'USUARIO',
  TECNICO = 'TECNICO',
  DIRECTOR = 'DIRECTOR',
  REVISOR = 'REVISOR',
  INMEDIATO_SUPERIOR = 'INMEDIATO_SUPERIOR',
  SUPERIOR_JERARQUICO = 'SUPERIOR_JERARQUICO',
  CIUDADANIA_DIGITAL = 'CIUDADANIA_DIGITAL',
}
export const RolesValidosHacerPeticionAASistenciaDeDependientes = [
  RolesRol.DIRECTOR,
  RolesRol.INMEDIATO_SUPERIOR,
  RolesRol.RECURSOS_HUMANOS,
  RolesRol.SUPERIOR_JERARQUICO,
  RolesRol.ADMINISTRADOR,
]

export enum ArchivosAdjuntos {
  TAMANO_MAX_MB_ADJUNTO = 5,
  CANTIDAD_MAX_ADJUNTOS = 2,
  TAMANO_MAX_MB_IMAGEN = 1,
  CANTIDAD_IMAGENES_DEFECTO = 1,
}

//Tipos movimientos Datos Laborales
export enum TiposMovimientosITEM {
  INCORPORACION = 'INCORPORACION',
  CAMBIO_ITEM = 'CAMBIO DE ITEM',
  COMISION = 'COMISION',
  INTERINATO = 'INTERINATO',
  DESVINCULACION = 'DESVINCULACION',
  CAMBIO_NUMERO_ITEM = 'CAMBIO NUMERO DE ITEM',
  CAMBIO_ESTRUCTURA_CARGOS = 'CAMBIO DE ESTRUCTURA DE CARGOS',
  CAMBIO_DENOMINACION_PUESTOS = 'CAMBIO DENOMINACION DE PUESTOS',
}
export enum TiposMovimientosCONSULTOR {
  REGISTRO_CONTRATO = 'REGISTRO DE CONTRATO',
  ADENDA = 'ADENDA',
  RESCISION_CONTRATO = 'RESCISION CONTRATO',
}

//Tipos Biometricos
export enum TipoBiometrico {
  AGETIC = 'AGETIC',
  ZKTECO = 'ZKTECO',
}

//Modelos de biometricos AGETIC
export enum ModelosBiometricosAgetic {
  RASPBERRY_Pi_3 = 'Raspberry Pi 3',
  RASPBERRY_Pi_4 = 'Raspberry Pi 4',
}

//Modelos de biometricos ZKTECO
export enum ModelosBiometricosZkteco {
  ZKTECO_U580 = 'ZKTECO - U580',
  ZKTECO_iClock260 = 'ZKTECO - iClock260',
  ZKTECO_iFace402_ID = 'ZKTECO - iFace402/ID',
  ZKTECO_MA300 = 'ZKTECO - MA300',
  ZKTECO_iFace800_ID = 'ZKTECO - iFace800/ID',
  ZKTECO_K20 = 'ZKTECO - K20',
  ZKTECO_VF680 = 'ZKTECO - VF680',
  ZKTECO_RSP10k1 = 'ZKTECO - RSP10k1',
  ZKTECO_K14 = 'ZKTECO - K14',
  ZKTECO_iFace702 = 'ZKTECO - iFace702',
  ZKTECO_F18_ID = 'ZKTECO - F18/ID',
  ZKTECO_K40_ID = 'ZKTECO - K40/ID',
}

export const EstadosUsuario = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
  NUEVO_USUARIO: 'NUEVO_USUARIO',
}

export enum TipoPeriodoCierreAsistencia {
  ITEM = 'ÍTEM',
  CONSULTORIA = 'CONSULTORÍA',
}

export enum abreviacionTurnoDeHorario {
  TURNO_MANANA = 'TM',
  TURNO_TARDE = 'TT',
  DIA_COMPLETO = 'TC',
}

export enum turnoDeHorario {
  TURNO_MANANA = 'MAÑANA',
  TURNO_TARDE = 'TARDE',
  DIA_COMPLETO = 'DÍA COMPLETO',
}
