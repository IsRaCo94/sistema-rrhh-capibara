import { IsArray, IsDateYYYYMMDD, IsNotEmpty } from '../../../common/validation'
import { IsString, Length } from '../../../common/validation'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { IsIn, IsOptional } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
import { ActualizarEstadoDocumentoDto } from '../../../application/solicitud-salida/dto/documento.dto'
import { FiltroReporteAsistenciaDto } from '../../../application/reportes/dto/filtro-reportes.dto'
import { TipoCorte, TiposDocumento } from 'src/common/constants'
export class CreateAsistenciaDto {
  @ApiProperty({ description: 'fecha de asistencia' })
  @IsNotEmpty()
  fecha: string

  @ApiProperty({ description: 'id de horario de la asistencia' })
  @IsNotEmpty()
  idHorario: string

  @ApiProperty({ description: 'marcacion entrada primer periodo' })
  @IsOptional()
  entradaPrimerPeriodo: string

  @ApiProperty({ description: 'marcacion salida primer periodo' })
  @IsOptional()
  salidaPrimerPeriodo: string

  @ApiProperty({ description: 'marcacion entrada segundo periodo' })
  @IsOptional()
  entradaSegundoPeriodo: string

  @ApiProperty({ description: 'marcacion salida segundo periodo' })
  @IsOptional()
  salidaSegundoPeriodo: string

  @ApiProperty({ description: 'observaciones primer periodo' })
  @IsOptional()
  observacionSalidaPrimerPeriodo: string

  @ApiProperty({ description: 'observaciones segundo periodo' })
  @IsOptional()
  observacionSalidaSegundoPeriodo: string

  @ApiProperty({ description: 'minutos de atraso primer periodo' })
  @IsOptional()
  minutosDeAtrasoPrimerPeriodo: number

  @ApiProperty({ description: 'minutos de atraso segundo periodo' })
  @IsOptional()
  minutosDeAtrasoSegundoPeriodo: number

  @ApiProperty({ description: 'minutos de abandono primer periodo' })
  @IsOptional()
  minutosSalidaTempranaPrimerPeriodo: number

  @ApiProperty({ description: 'minutos de abandono segundo periodo' })
  @IsOptional()
  minutosSalidaTempranaSegundoPeriodo: number

  @ApiProperty({ description: 'dia de la asitencia' })
  @IsOptional()
  dia: string

  @ApiProperty({ description: 'id de usuario' })
  @IsNotEmpty()
  idUsuario: string

  @ApiProperty({ description: 'id fecha de corte' })
  @IsNotEmpty()
  idFechaCorte: string
}

export class FiltroAsistenciaDto extends PaginacionQueryDto {
  @IsOptional()
  @IsDateYYYYMMDD()
  fechaDesde?: string

  @IsOptional()
  @IsDateYYYYMMDD()
  fechaHasta?: string

  @IsOptional()
  @IsArray()
  observaciones?: string[]

  @IsOptional()
  @IsArray()
  usuarios?: string[]

  @IsOptional()
  @IsString()
  tipoSolicitudSalida?: string

  @IsOptional()
  @IsString()
  idHorario?: string
}

export class ParamGrupoDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 5)
  grupo: string
}

export class UpdateAsistenciaDto {
  @ApiProperty({ description: 'fecha de asistencia' })
  @IsString()
  fecha: string

  @ApiProperty({ description: 'id de horario de la asistencia' })
  @IsString()
  idHorario: string

  @ApiProperty({ description: 'marcacion entrada primer periodo' })
  @IsOptional()
  entradaPrimerPeriodo: string

  @ApiProperty({ description: 'marcacion salida primer periodo' })
  @IsOptional()
  salidaPrimerPeriodo: string

  @ApiProperty({ description: 'marcacion entrada seegundo periodo' })
  @IsOptional()
  entradaSegundoPeriodo: string

  @ApiProperty({ description: 'marcacion salida segundo periodo' })
  @IsOptional()
  salidaSegundoPeriodo: string

  @ApiProperty({ description: 'observaciones primer periodo' })
  @IsOptional()
  observacionSalidaPrimerPeriodo: string

  @ApiProperty({ description: 'observaciones segundo periodo' })
  @IsOptional()
  observacionSalidaSegundoPeriodo: string

  @ApiProperty({ description: 'dia de la asistencia' })
  @IsOptional()
  dia: string

  @ApiProperty({ description: 'minutos de atraso primer periodo' })
  @IsOptional()
  minutosDeAtrasoPrimerPeriodo: number

  @ApiProperty({ description: 'minutos de atraso segundo periodo' })
  @IsOptional()
  minutosDeAtrasoSegundoPeriodo: number

  @ApiProperty({ description: 'minutos de abandono primer periodo' })
  @IsOptional()
  minutosSalidaTempranaPrimerPeriodo: number

  @ApiProperty({ description: 'minutos de abandono segundo periodo' })
  @IsOptional()
  minutosSalidaTempranaSegundoPeriodo: number
  estado?: string
}

export class FiltrosListaReportesAsistencia extends PaginacionQueryDto {}
export class FiltrosListaReportesBoletas extends PaginacionQueryDto {}
export class FiltrosListaReportesRefrigerio extends PaginacionQueryDto {}

export class CrearReporteDto {
  paginacion: PaginacionQueryDto
  filtro: FiltroReporteAsistenciaDto
  idFechaCorte: string
}

export class GuardarConsolidadoReporteDto {
  @IsDateYYYYMMDD()
  fechaDesde: string

  @IsDateYYYYMMDD()
  fechaHasta: string

  @IsString()
  tipoFuncionario: string

  @IsString()
  @IsIn([TiposDocumento.ASISTENCIA, TiposDocumento.REPORTE], {
    message: 'tipoReporte solo puede ser ASISTENCIA o REPORTE',
  })
  tipoReporte: string

  @IsString()
  idFechaCorte: string
}

export class ActualizarReporteDto {
  @ApiProperty({ description: 'Actualizar reporte' })
  @IsNotEmpty()
  idDocumento: string
  idFechaCorte: string
  fechaInicial: string
  fechaFinal: string
  documento: ActualizarEstadoDocumentoDto
  tipoCorte: TipoCorte
}

export class EliminarReporteDto {
  @ApiProperty({ description: 'Actualizar reporte' })
  @IsNotEmpty()
  idDocumento: string
  idFechaCorte: string
  fechaInicial: string
  fechaFinal: string
  documento: ActualizarEstadoDocumentoDto
}

export class FechaAsistenciaDto {
  @IsOptional()
  @IsString()
  fecha: string
}

export class SolicitudesSalida {
  id: string
  tipoSolicitud: string
  cite: string
  horaInicio: string
  horaFin: string
  horaOmision?: string | null
  estado?: string
}

export class ModificarHoarioDeAsistenciaDto {
  @ApiProperty({ description: 'Actualizar horario de asistencia' })
  @IsNotEmpty()
  idHorario: string
}
