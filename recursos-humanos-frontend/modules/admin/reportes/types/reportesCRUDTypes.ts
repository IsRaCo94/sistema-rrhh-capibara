export interface RegistroReporteAsistencia {
  id: string
  estado: string
  nombre: string
  fechaCreacion: string
  fechaModificacion: string
  tipoReporte: string
  fechaCorte: {
    id: string
    gestion: string
    mes: string
    fechaInicial: string
    fechaFinal: string
    estado: string
  }
  existeAdjunto: boolean
  transactionCode: string
  urlVerificacionAprobacion: string | null
}

interface MetadatosDocumentoType {
  periodo?: string
  fechaInicial?: string
  fechaFinal?: string
  usuario?: string
  unidadOrganizacional?: string
  funcionarios?: string
  tipoFuncionario?: string
}

export interface reporteBoletaSalidaReadType {
  id: string
  estado: string
  nombre: string
  nombrePublico: string
  metadatos: MetadatosDocumentoType
  gestion?: number
  mes?: string
  fechaInicial: string
  fechaFinal: string
  archivoExiste: boolean
  fechaCreacion: string
}

export interface DocumentoReporteType {
  id: string
  estado: string
  nombre: string
  fechaCreacion: string
  fechaModificacion: string
  tipoReporte: string
}

export interface FechaCorteType {
  id: string
  gestion: string
  mes: string
  fechaInicial: string
  fechaFinal: string
  estado: string
}

export interface CrearEditarReporteCRUDType {
  id: string
  gestion: string
  mes: string
  fechaInicial: string
  fechaFinal: string
  estado: string
  idsFuncionarios?: string[]
  tipoFuncionario?: string
  idsUnidadOrganizacional: string[]
  adjunto?: FileList
}

export interface FiltrosReportePersonal {
  id: string
  genero: string
  tipoFuncionario: string
  idsUnidadOrganizacional: string[]
}

export interface ReportePersonalRead {
  id: string
  estado: string
  nombre: string
  nombrePublico: string
  metadatos: MetadatosDocumentoType
}

export interface RegistroReportePersonal {
  id: string
  fechaCreacion: string
  estado: string
  nombrePublico: string
  nombre: string
  archivoExiste: boolean
}

export interface PeriodoType {
  estado: string
  id: string
  fechaInicial: string
  fechaFinal: string
  mes: number
  gestion: number
}

export interface reportesEstructuraOrganizacional {
  id: string
  periodo: string
  tipo: string
  version: number
  estado: string
  documento: DocumentoReporteType[]
}

export interface RegistroReporteEstructuraOrganizacional {
  id: string
  estado: string
  nombre: string
  fechaCreacion: string
  fechaModificacion: string
  tipoReporte: string
  gestion: {
    id: string
    periodo: string
    tipo: string
    version: number
    estado: string
  }
  archivoExiste: boolean
}

export interface ReporteSaldovacacionesType {
  id: string
  estado: string
  nombre: string
  fechaCreacion: string
  fechaModificacion: string
  tipoReporte: string
  gestion: {
    id: string
    periodo: string
    tipo: string
    version: number
    estado: string
  }
  archivoExiste: boolean
  metadatos: Metadatos
}

interface UnidadMeta {
  id: string
  sigla: string
  nombre: string
}
interface AreaMeta {
  id: string
  sigla: string
  nombre: string
}

interface Metadatos {
  gestiones: string[]
  unidades: UnidadMeta[]
  areas: AreaMeta[]
}

export interface CrearReporteEstructuraOrganizacionalType {
  gestionId: string
  cargosIds: string[]
  unidadesOrganizacionalesIds: string[]
  tipoAsignacion: string
  tipoArchivo: string
}

export interface gestionesVersionType {
  id: string
  version: number
  periodo: string
}

export interface CrearReporteSaldoDeVacacionesType {
  gestionesIds: string[]
  unidadesOrganizacionalesIds: string[]
  tipoArchivo: string
}
