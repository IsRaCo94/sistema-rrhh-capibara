import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsBoolean,
  MaxLength,
  MinLength,
} from '../../../common/validation'
import {
  EstadoSolicitudSalida,
  PeriodosOmision,
} from '../../../common/constants'
import { ApiProperty } from '@nestjs/swagger'

dayjs.extend(utc)

export class CrearSolicitudOmisionDto {
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @IsNotEmpty()
  @IsString()
  horaInicio: string

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsOptional()
  fechaFin: Date

  @IsNotEmpty()
  @IsString()
  horaFin: string

  @IsOptional()
  @IsString()
  observacion: string

  @IsOptional()
  @IsString()
  estado?: string

  @IsNotEmpty()
  @IsString()
  idPermiso: string

  @IsOptional()
  @IsString()
  idJustificacion?: string | null

  @IsNotEmpty()
  @IsBoolean()
  enviar?: boolean

  @IsOptional()
  @IsString()
  motivo?: string

  @IsNotEmpty()
  @IsString()
  descripcion: string

  @IsNotEmpty()
  @IsString()
  periodoOmision: PeriodosOmision
}

export class ActualizarOmisionUsuarioDto {
  @IsNotEmpty()
  @IsString()
  id: string

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @IsNotEmpty()
  @IsString()
  horaInicio: string

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsOptional()
  fechaFin: Date

  @IsNotEmpty()
  @IsString()
  horaFin: string

  @IsOptional()
  @IsString()
  observacion: string

  @IsOptional()
  @IsString()
  estado?: string

  @IsNotEmpty()
  @IsString()
  idPermiso: string

  @IsOptional()
  @IsString()
  idJustificacion?: string

  @IsNotEmpty()
  @IsBoolean()
  enviar?: boolean

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(20)
  motivo?: string

  @IsNotEmpty()
  @IsString()
  descripcion: string

  @IsNotEmpty()
  @IsString()
  periodoOmision: PeriodosOmision
}

//flujo omision
export class FlujoOmisionDto {
  @ApiProperty({ description: 'numero de cas' })
  estado: EstadoSolicitudSalida

  @ApiProperty({ description: 'Si tiene alguna observacion' })
  @IsOptional()
  observacion?: string
}
