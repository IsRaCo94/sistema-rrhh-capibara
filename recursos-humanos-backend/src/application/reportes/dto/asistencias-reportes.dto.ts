import { ApiProperty } from '@nestjs/swagger'
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator'
import { SolicitudesSalida } from '../../../application/control-asistencia/dto/asistencia.dto'
import { registroObservacionReporte } from '../../../application/control-asistencia/dto/data.dto'
import { DatosReportePersonal } from './personal.dto'

class OpcionesDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  pageSize: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  orientation: string
}

class CuerpoDatosAsistenciaUsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  reporte: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  base64: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  formato_imagen: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  header: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  footer: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  rango: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  usuario: string

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  rol: string[]

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  fecha: string

  @ApiProperty()
  @IsNotEmpty()
  cantidad_faltas: number

  @ApiProperty()
  @IsNotEmpty()
  total_atrasos: number

  @ApiProperty()
  @IsNotEmpty()
  cantidad_omisiones: number

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  cantidad_permisos: number

  @ApiProperty()
  @IsNotEmpty()
  asistencias: ReporteadorAsistenciaUsuarioDto[]
}

class CuerpoDto<T> {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tituloReporte: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  base64: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  formatoImagen: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  header: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  footer: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  rango: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  usuario: string

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  rol?: string[] | string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  fecha: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  mesCierre: string

  @IsString()
  periodo?: string

  @IsString()
  funcionarios?: string

  @IsString()
  unidadOrganizacional?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tipoFuncionario: string

  @ApiProperty()
  registros: T[]
}

class CuerpoBoletaDto<T> {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tituloReporte: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  base64: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  formatoImagen: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  header: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  footer: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  rango: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  usuario: string

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  rol?: string[] | string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  fecha: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  mesCierre: string

  @IsString()
  periodo: string | undefined

  @IsString()
  funcionarios: string

  @IsString()
  unidadOrganizacional: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tipoFuncionario: string

  @ApiProperty()
  registros: T[]
}

class CuerpoRefrigerioDto<T> {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tituloReporte: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  textoMesCorrespondiente: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  base64: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  formatoImagen: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  header: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  footer: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  rango: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  usuario: string

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  rol: string[]

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  fecha: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  mesCierre: string

  @IsString()
  periodo?: string

  @IsString()
  funcionarios?: string

  @IsString()
  unidadOrganizacional?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tipoFuncionario: string

  @ApiProperty()
  registros: T[]

  @ApiProperty()
  @IsOptional()
  diasMes: Array<DiasMesDto>
}

class AsistenciaReporteDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  fecha: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  horario: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  minutosAtraso: number

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  cantidadAusencia: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  cantidadInasistencia: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  cantidadOmision: string

  @ApiProperty()
  @IsNotEmpty()
  primerPeriodo: marcacionesPeriodoReporteDto

  @ApiProperty()
  @IsNotEmpty()
  segundoPeriodo: marcacionesPeriodoReporteDto

  @ApiProperty()
  @IsNotEmpty()
  RgistrosObservaciones?: registroObservacionReporte[]

  @ApiProperty()
  @IsNotEmpty()
  solicitudesDeSalida: SolicitudesSalida[]
}

export class marcacionesPeriodoReporteDto {
  entrada: string
  salida: string
}

export class PermisoReporteDto {
  @ApiProperty({ description: 'cite de solicitud de salida' })
  @IsNotEmpty()
  @IsString()
  cite: string

  @ApiProperty({
    description: 'rango de hora inicio de la solicitud de salida',
  })
  @IsNotEmpty()
  @IsString()
  horaInicio: string

  @ApiProperty({ description: 'rango de hora fin de la solicitud de salida' })
  @IsNotEmpty()
  @IsString()
  horaFin: string

  @ApiProperty({
    description: 'rango de fecha inicio de la solicitud de salida',
  })
  @IsNotEmpty()
  @IsDate()
  fechaInicio: Date

  @ApiProperty({ description: 'rango de fecha fin de la solicitud de salida' })
  @IsNotEmpty()
  @IsDate()
  fechaFin: Date

  @ApiProperty({ description: 'marcacion inicio de la solicitud de salida' })
  @IsNotEmpty()
  @IsString()
  marcacionInicio: string

  @ApiProperty({ description: 'marcacion fin de la solicitud de salida' })
  @IsNotEmpty()
  @IsString()
  marcacionFin: string

  @ApiProperty({ description: 'tipo de la solicitud de salida' })
  @IsNotEmpty()
  @IsString()
  tipoSolicitudSalida: string

  @ApiProperty({ description: 'permiso tipo omision' })
  @IsOptional()
  @IsBoolean()
  omision: boolean

  @ApiProperty({ description: 'periodo del solicitud salida' })
  @IsNotEmpty()
  @IsBoolean()
  primerPeriodo: boolean

  @ApiProperty({ description: 'periodo del solicitud salida' })
  @IsNotEmpty()
  @IsBoolean()
  segundoPeriodo: boolean

  @ApiProperty({ description: 'fecha del solicitud salida' })
  @IsNotEmpty()
  @IsDate()
  fecha: Date

  @ApiProperty({ description: 'cantidad de atraso de la solicitud salida' })
  @IsNotEmpty()
  @IsNumber()
  minutosDeAtraso: number
}

class TotalesDto {
  @ApiProperty({ description: 'cantidad de total de ausencias' })
  @IsNotEmpty()
  @IsString()
  totalAusencias: string

  @ApiProperty({ description: 'cantidad total en minutos de atraso' })
  @IsNotEmpty()
  @IsString()
  totalAtrasos: string

  @ApiProperty({ description: 'cantidad de omisiones de marcado' })
  @IsNotEmpty()
  @IsString()
  totalOmisiones: string

  @ApiProperty({ description: 'cantidad de inasistencia' })
  @IsNotEmpty()
  @IsString()
  totalInasistencia: string
}

export class CuerpoAsistenciaUsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  plantilla: string

  @ApiProperty()
  datos: CuerpoDatosAsistenciaUsuarioDto

  @ApiProperty()
  opciones: OpcionesDto
}

export class CuerpoReporteDto<T> {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  plantilla: string

  @ApiProperty()
  datos: CuerpoDto<T>

  @ApiProperty()
  opciones: OpcionesDto
}

export class CuerpoReporteBoletaDto<T> {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  plantilla: string

  @ApiProperty()
  datos: CuerpoBoletaDto<T>

  @ApiProperty()
  opciones: OpcionesDto
}

export class CuerpoReporteRefrigerioDto<T> {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  plantilla: string

  @ApiProperty()
  datos: CuerpoRefrigerioDto<T>

  @ApiProperty()
  opciones: OpcionesDto
}

export class RegistroReporteAsistenciaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  nro: number

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  usuario: string

  @ApiProperty()
  @IsOptional()
  asignacionPuesto?: any[]

  @ApiProperty()
  @IsNotEmpty()
  asistenciaReporte: AsistenciaReporteDto[]

  @ApiProperty()
  @IsNotEmpty()
  totales: TotalesDto
}

export class DiasMesDto {
  @IsNotEmpty()
  @IsNumber()
  numeroDia: number

  @IsNotEmpty()
  @IsString()
  dia: string
}

export class RegistroReporteRefrigerioDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  no: number

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  usuario: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  ci: string

  @ApiProperty()
  @IsNotEmpty()
  item: number

  @ApiProperty()
  @IsNotEmpty()
  fechaIngreso: string

  @ApiProperty()
  @IsNotEmpty()
  fechaRetiro: string

  @ApiProperty()
  @IsArray()
  asistencias: Array<string>

  @ApiProperty()
  @IsNotEmpty()
  diasHabiles: number

  @ApiProperty()
  @IsNotEmpty()
  viajesBajas: number

  @ApiProperty()
  @IsNotEmpty()
  totalDiasAPagar: number

  nroPrograma?: number
}

export class RegistroReporteBoletaDto {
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

export class ReporteadorAsistenciaDto {
  @ApiProperty({ description: 'dia de asistencia' })
  @IsNotEmpty()
  dia: string

  @ApiProperty({ description: 'fecha asistencia' })
  @IsNotEmpty()
  fecha_asistencia: string

  @ApiProperty({ description: 'datos usuario' })
  @IsNotEmpty()
  usuario: string

  @ApiProperty({ description: 'unidad organizacional de usuario' })
  @IsNotEmpty()
  unidad_organizacional: string

  @ApiProperty({ description: 'datos de horario de la asistencia' })
  @IsNotEmpty()
  horario: string

  @ApiProperty({ description: 'marcacion entrada primer periodo' })
  @IsNotEmpty()
  entrada_primer_periodo: string

  @ApiProperty({ description: 'marcacion salida primer periodo' })
  @IsNotEmpty()
  salida_primer_periodo: string

  @ApiProperty({ description: 'marcacion entrada segundo periodo' })
  @IsNotEmpty()
  entrada_segundo_periodo: string

  @ApiProperty({ description: 'marcacion salida segundo periodo' })
  @IsNotEmpty()
  salida_segundo_periodo: string

  @ApiProperty({ description: 'observaciones primer periodo' })
  @IsNotEmpty()
  observacion_salida_primer_periodo: string

  @ApiProperty({ description: 'observaciones segundo periodo' })
  @IsNotEmpty()
  observacion_salida_segundo_periodo: string

  @ApiProperty({ description: 'minutos de atraso de la fecha' })
  @IsNotEmpty()
  minutos_de_atraso: number
}

export class ReporteadorAsistenciaUsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  dia: string

  @ApiProperty()
  @IsNotEmpty()
  fecha_asistencia: string

  @ApiProperty()
  @IsNotEmpty()
  horario: string

  @ApiProperty()
  @IsNotEmpty()
  entrada_primer_periodo: string

  @ApiProperty()
  @IsNotEmpty()
  salida_primer_periodo: string

  @ApiProperty()
  @IsNotEmpty()
  entrada_segundo_periodo: string

  @ApiProperty()
  @IsNotEmpty()
  salida_segundo_periodo: string

  @ApiProperty()
  @IsNotEmpty()
  observacion_salida_primer_periodo: string

  @ApiProperty()
  @IsNotEmpty()
  observacion_salida_segundo_periodo: string

  @ApiProperty()
  @IsNotEmpty()
  minutos_de_atraso: number
}

export interface ReporteAsitenciasGeneralConsolidado {
  tituloReporte: string

  logo: string
  rangoFechas: string
  usuarioGenerador: string
  rolGenerador: string[]
  fechaGeneracion: string
  mesCierre: string
  tipoFuncionario: string
  registros: RegistroReporteAsistenciaDto[]
  nombreEntidad: string
}

export interface ReporteMiAsistencia {
  tituloReporte: string
  descripcion: string
  logo: string
  rangoFechas: string
  usuarioGenerador: string
  rolGenerador: string[]
  fechaGeneracion: string
  puestoFuncionario: string
  tipoFuncionario: string
  registros: RegistroReporteAsistenciaDto[]
  unidadOrganizacional: string
  nombreEntidad: string
}

export class ReportePersonalDto {
  tituloReporte: string
  usuarioGenerador: string
  rolUsuarioGenerador: string
  fechaGeneracion: string
  genero: string
  tipoFuncionario: string
  unidadOrganizacional: any
  registros: DatosReportePersonal[]
  logo: string
}

export class CuerpoReportePersonalDto {
  plantilla: string
  datos: ReportePersonalDto
  opciones: OpcionesDto
}
