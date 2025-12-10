import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
} from '../../../common/validation'
import { IsBoolean, IsEnum } from 'class-validator'
import { TurnoPeriodoEnum } from 'src/common/constants'

dayjs.extend(utc)

export class CrearRespaldoSalidaDto {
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

  @IsNotEmpty()
  @IsBoolean()
  diaCompleto: boolean

  @IsNotEmpty()
  @IsString()
  cite: string

  @IsOptional()
  @IsString()
  observacion: string

  @IsNotEmpty()
  @IsString()
  idPermiso: string

  @IsNotEmpty()
  @IsString()
  idJustificacion: string

  @IsOptional()
  @IsString()
  estado?: string

  @IsBoolean()
  esPagoRefrigerio?: boolean

  metadata: { [key: string]: any }

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsOptional()
  fechaAprobacion: Date
}

export class ActualizarRespaldoSalidaDto {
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

  @IsNotEmpty()
  @IsBoolean()
  diaCompleto: boolean

  @IsNotEmpty()
  @IsString()
  cite: string

  @IsOptional()
  @IsString()
  observacion: string

  @IsNotEmpty()
  @IsString()
  idPermiso?: string

  @IsOptional()
  @IsString()
  estado?: string

  metadata: { [key: string]: any }

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsOptional()
  fechaAprobacion: Date

  @IsOptional()
  @IsEnum(TurnoPeriodoEnum)
  turnoPeriodo?: TurnoPeriodoEnum
}
