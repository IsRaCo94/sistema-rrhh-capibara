export interface RegistrosReporteEstructuraOrganizacional {
  no: number
  item: number
  puesto: string
  cargo: string
  sueldo: number
  nombreYApellido: string
  ci: string
  unidadOrganizacional: string
  area: string
  estado: string
}

export interface RegistrosSaldoVacaciones {
  no: number
  item: number
  puesto: string
  cargo: string
  sueldo: number
  nombreYApellido: string
  ci: string
  unidadOrganizacional: string
  area: string
  estado: string
  fechaIngreso?: any | null
}

export interface ReporteSaldoVacaciones {
  gestiones: GestionDto[]
  registro: RegistrosSaldoVacaciones[]
}

export interface ReporteEstructuraOrganizacionalConsolidado {
  tituloReporte: string
  gestion: string
  version: string
  usuarioGenerador: string
  tituloSistema: string
  fechaGeneracion: string
  registros: RegistrosReporteEstructuraOrganizacional[]
  logo: string
}

export interface SaldoDeVacaciones {
  tituloReporte: string
  gestion: string
  version: string
  usuarioGenerador: string
  tituloSistema: string
  fechaGeneracion: string
  registros: RegistrosReporteEstructuraOrganizacional[]
  logo: string
  carnet: string
  gestiones: GestionDto[]
  saldos?: any[]
  fechaIngreso?: string
}

export class GestionDto {
  nombre: string
  no: number
}
