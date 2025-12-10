import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from 'class-validator'

export class CuerpoReporteFichaPersonalDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  plantilla: string

  @ApiProperty()
  datos: DatosReporteFichaPersonalDto

  @ApiProperty()
  opciones: OpcionesDto
}

export interface DatosReporteFichaPersonalDto {
  tituloReporte: string
  descripcion: string
  base64: string
  formatoImagen: string
  header: string
  footer: string
  usuarioGenerador: usuarioGenerador
  usuarioDelReporte: usuarioDelReport
  datosLaborales: datosLaboralesReporte[] | null
  cas: CasReporte[] | null
  estudiosAcademicos: EstudiosAcademicosReporte[] | null
  idiomas: IdiomasReporte[] | null
  experiencia: ExperienciaLaboralReporte[] | null
}

interface usuarioGenerador {
  usuario: string
  fechaEmision: string
}
interface usuarioDelReport {
  nombreCompleto: string
}
export interface datosLaboralesReporte {
  fechaIngreso: string
  tipoFuncionario: string
  nroItem: number
  nroPrograma: number
  cargo: string
  fechaFin: string
}
export interface CasReporte {
  nroCas: string
  anios: number
  meses: number
  dias: number
  fechaEmision: string
}

export interface EstudiosAcademicosReporte {
  tipoEstudio: string
  area: string
  fechaCertificado: string
  nombreEstablecimiento: string
  horasAcademicas: string
}

export interface IdiomasReporte {
  nombreIdioma: string
  establecimientoEstudio: string
  fechaCertificado: string
  nivelDominio: string
}

export interface ExperienciaLaboralReporte {
  nombreEntidad: string
  tipoEntidad: string
  cargo: string
  fechaInicio: string
  fechaFin: string
}

interface OpcionesDto {
  pageSize: string
  orientation: string
}
