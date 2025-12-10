import { ApiProperty } from '@nestjs/swagger'
import {
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator'
import { DiasMesDto } from './asistencias-reportes.dto'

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

class PeriodoDto {
  @ApiProperty({ description: 'marcacion entrada del periodo' })
  @IsNotEmpty()
  @IsString()
  entrada: string

  @ApiProperty({ description: 'marcacion salida del periodo' })
  @IsNotEmpty()
  @IsString()
  salida: string

  @ApiProperty({ description: 'permiso en el periodo' })
  @IsOptional()
  permiso?: PermisoReporteDto[] | null
}

class AsistenciaReporteDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  dia: string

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
  primerPeriodo: PeriodoDto

  @ApiProperty()
  @IsNotEmpty()
  segundoPeriodo: PeriodoDto
}

export class RegistroReporteAsistenciaDto {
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
  asistenciaReporte: AsistenciaReporteDto[]

  @ApiProperty()
  @IsNotEmpty()
  totales: TotalesDto
}

export interface RegistrosReporteRefrigerios {
  no: number
  usuario: string
  ci: string
  item: number
  fechaIngreso: string
  fechaRetiro: string
  asistencias: Array<{
    asistencia: string
  }>
  diasHabiles: number
  viajesBajas: number
  totalDiasAPagar: number
  nroPrograma: number
}

export interface ReporteRefrigeriosConsolidado {
  tituloReporte: string
  descripcion: string
  rangoFecha: string
  usuarioGenerador: string
  rolUsuarioGenerador: string
  fechaGeneracion: string
  mesCierre: string
  tipoFuncionario: string
  registros: RegistrosReporteRefrigerios[]
  diasMes: DiasMesDto[]
  logo: string
}
