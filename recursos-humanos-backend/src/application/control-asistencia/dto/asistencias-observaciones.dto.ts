import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator'
import { SolicitudesSalida } from './asistencia.dto'

export class TipoObservacionesDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  obsEntradaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  obsSalidaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  obsEntradaSegundoPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  obsSalidaSegundoPeriodo: string | null

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  conGoceHaberes?: boolean
}

export class ObservacionesDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  obsEntradaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  obsSalidaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  obsEntradaSegundoPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  obsSalidaSegundoPeriodo: string | null

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  conGoceHaberes?: boolean

  solicitudes: SolicitudesSalida[]
}

export class PermisoConsiderarAtrasoDto {
  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  noConsiderarAtrasoPrimerPeriodo: boolean | null

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  noConsiderarAtrasoSegundoPeriodo: boolean | null
}

export class TipoPeriodoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  id: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  horaEntrada: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entradaMaxima: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entradaMinima: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  horaSalida: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  salidaMaxima: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  salidaMinima: string
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  minutosTolerancia: string

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  incluirMinutosTolerancia: boolean
}
