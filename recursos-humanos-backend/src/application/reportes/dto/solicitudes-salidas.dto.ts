import { IsNotEmpty, IsOptional, IsString } from '../../../common/validation'

export class RespaldoSolicitudSalidadDto {
  @IsNotEmpty()
  @IsString()
  cite: string

  @IsOptional()
  @IsString()
  asistencia: string
}

export interface RegistrosReporteBoletasSalida {
  documento: string
  nombreCompleto: string
  tipoSolicitud: string
  fechaInicio: string
  horaInicio: string
  fechaFin: string
  horaFin: string
  justificacion: string
  cite: string
  fechaDocumento: string
  tipoAprobacion: string
  unidadOrganizacional: string
}

export interface ReportesBoletasSalida {
  tituloReporte: string
  descripcion: string
  rangoFechas: string
  usuarioGenerador: string
  rolGenerador: string
  fechaGeneracion: string
  mesCierre: string
  periodo: string | undefined
  funcionarios: string
  unidadOrganizacional: string
  tipoFuncionario: string
  registros: RegistrosReporteBoletasSalida[]
  logo: string
  esCSV: boolean
  nombreEntidad: string
}
