import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsArray, IsBoolean, IsDateString, IsString } from 'class-validator'
import dayjs from 'dayjs'
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  MaxLength,
  MinLength,
} from '../../../common/validation'
import {
  CrearSolicitudSalidaDto,
  ParticipantesFlujoSolicitud,
} from './crear-solicitud-salida.dto'
import { CadenaService } from '../../../common/lib/cadena.service'
import { horasDinamicas } from './horasDinamicas.dto'

export class ActualizarSolicitudSalidaDto extends CrearSolicitudSalidaDto {
  @ApiProperty({ description: 'motivo de la entidad permiso' })
  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  motivo: string

  @ApiProperty({ description: 'lugar de la entidad permiso' })
  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(200)
  @MinLength(5)
  @IsString()
  lugar: string

  @ApiProperty({ description: 'fecha de inicio de la entidad permiso' })
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @ApiProperty({ description: 'hora de inicio de la entidad permiso' })
  horaInicio: string

  @ApiProperty({ description: 'fecha de fin de la entidad permiso' })
  @IsOptional()
  @Transform(({ value }) => dayjs(value).toISOString())
  fechaFin: Date

  @ApiProperty({ description: 'hora de fin de la entidad permiso' })
  horaFin: string

  @ApiProperty({ description: 'es compensable el permiso' })
  compensable: boolean

  @ApiProperty({ description: 'id del usuario solicitante' })
  idUsuario: string

  @ApiProperty({ description: 'observacion de la solicitud de salida' })
  @IsOptional()
  @Transform(({ value }) => value.trim())
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  observacion: string

  @ApiProperty({ description: 'Hora marcacion solicitud salida' })
  @IsOptional()
  @IsString()
  horaMarcadoOmision: string

  @ApiProperty({
    description: 'ID del tipo de permiso de la solicitud de permiso',
  })
  idPermiso: string

  @ApiProperty({ description: 'id del estado' })
  estado?: string

  @ApiProperty({ description: 'Datos de compensaciones' })
  @IsOptional()
  detallesCompensacion?: Array<any>

  metadata: { [key: string]: any }

  horasSolicitadas: number

  @IsOptional()
  @IsObject()
  participantesFlujo: ParticipantesFlujoSolicitud

  @ApiProperty({ description: 'Cite de la aprobacion' })
  cite?: string

  @ApiProperty({ description: 'Fecha de aprobación' })
  @IsOptional()
  fechaAprobacion: Date
  @IsOptional()
  @IsString()
  horasDinamicas?: boolean

  @IsOptional()
  @IsArray()
  arrayHorasDinamicas?: horasDinamicas[]

  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  justificacionAnulacion?: string | undefined

  @IsOptional()
  esJustificada?: boolean
}

export class ActualizarOmisionRevisorDto {
  @ApiProperty({ description: 'motivo de la entidad permiso' })
  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(10)
  @IsString()
  observacion: string

  @ApiProperty({ description: 'Hora marcacion de la omision' })
  @IsOptional()
  @IsString()
  horaMarcadoOmision: string

  @ApiProperty({ description: 'id del estado' })
  @IsOptional()
  @IsString()
  estado?: string

  @ApiProperty({ description: 'bandera para cambio de estado' })
  @IsOptional()
  @Transform(({ value }) => CadenaService.transformarCadenaBoleano(value))
  @IsBoolean()
  enviarRRHH: boolean

  @ApiProperty({ description: 'bandera para cambio de estado' })
  @IsOptional()
  @Transform(({ value }) => CadenaService.transformarCadenaBoleano(value))
  @IsBoolean()
  cumple: boolean
}

export class ActualizarSolicitudCumpleDto {
  @ApiProperty({ description: 'motivo de la entidad permiso' })
  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  observacion: string

  @ApiProperty({ description: 'bandera para cambio de estado' })
  @IsBoolean()
  cumple: boolean
}

export class ActualizarEstadoDto extends CrearSolicitudSalidaDto {
  estado: string
}

export class ActualizarSolicitudSalidaMasiva {
  idsSolicitudSalida: string[]
  @IsOptional()
  @IsString()
  observacion?: string
}

export class CumpleSolicitudSalidaMasivo extends ActualizarSolicitudSalidaMasiva {
  @ApiProperty({ description: 'bandera para cambio de estado' })
  @IsBoolean()
  cumple: boolean
}
