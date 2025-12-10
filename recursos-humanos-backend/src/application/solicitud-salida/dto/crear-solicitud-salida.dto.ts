import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import {
  IsNumber,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsObject,
  MinLength,
  MaxLength,
  IsNumberString,
} from '../../../common/validation'
import { horasDinamicas } from './horasDinamicas.dto'
import { IsArray, IsBoolean, IsEnum } from 'class-validator'
import { TurnoPeriodoEnum } from 'src/common/constants'

dayjs.extend(utc)
export class ParticipantesFlujoSolicitud {
  @IsOptional()
  @IsNumberString()
  idAsignacionPuestoVia: string

  @IsNotEmpty()
  @IsNumberString()
  idAsignacionPuestoPara: string
}

export class CrearSolicitudSalidaDto {
  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  motivo?: string

  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(200)
  @MinLength(5)
  @IsString()
  lugar?: string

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
  @Transform(({ value }) => value.trim())
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  observacion: string

  @IsNotEmpty()
  @IsString()
  idPermiso: string

  @IsOptional()
  @IsString()
  estado?: string

  @IsOptional()
  @Transform(({ value }) => JSON.parse(value))
  detallesCompensacion?: Array<any>

  metadata: { [key: string]: any }

  @IsOptional()
  @IsNumber()
  horasSolicitadas: number

  @IsOptional()
  @IsString()
  esEnvio: string

  @Transform(({ value }) => JSON.parse(value))
  @IsOptional()
  @IsObject()
  participantesFlujo: ParticipantesFlujoSolicitud

  @IsOptional()
  @IsString()
  idJustificacion?: string | null

  @IsOptional()
  @IsString()
  horasDinamicas?: boolean

  @Transform(({ value }) => JSON.parse(value))
  @IsOptional()
  @IsArray()
  arrayHorasDinamicas?: horasDinamicas[]

  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  justificacionAnulacion?: string

  @IsOptional()
  @IsString()
  idSolicitudReferencia?: string

  @IsOptional()
  @IsString()
  horaMarcadoOmision?: string

  @IsOptional()
  @IsString()
  cite?: string

  tipoAccion?: string

  @IsOptional()
  @IsEnum(TurnoPeriodoEnum, {
    message:
      'El campo turnoPeriodo debe ser un valor válido del enum TurnoPeriodoEnum (TM, TT o TC)',
  })
  turnoPeriodo?: TurnoPeriodoEnum
}

export class CrearEditarAnulacionSolicitudDto {
  @Transform(({ value }) => JSON.parse(value))
  @IsOptional()
  @IsObject()
  participantesFlujo: ParticipantesFlujoSolicitud

  @IsNotEmpty()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  justificacionAnulacion: string

  @IsNotEmpty()
  @IsString()
  idSolicitudReferencia: string

  @Transform(({ value }) => (value === 'true' ? true : false))
  @IsNotEmpty()
  @IsBoolean()
  esEnvio: boolean
}
export interface NotificacionPorRol {
  rol: string
  cantidad: number
}
