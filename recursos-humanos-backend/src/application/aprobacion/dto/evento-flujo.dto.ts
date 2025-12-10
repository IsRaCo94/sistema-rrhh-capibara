import {
  EstadoSolicitudSalida,
  ParticipacionFlujo,
} from '../../../common/constants'
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from '../../../common/validation'

export class CrearEventoFlujoDto {
  @IsNotEmpty()
  @IsString()
  idFlujo: string

  @IsOptional()
  @IsString()
  tipoParticipacion?: ParticipacionFlujo

  @IsNotEmpty()
  @IsNumber()
  ciclo: number

  @IsNotEmpty()
  @IsNumber()
  ordenParticipacion: number

  @IsOptional()
  @IsString()
  observacion?: string | null
}

export class CrearEventoFlujoGenericoDto {
  @IsNotEmpty()
  @IsString()
  id?: string

  @IsNotEmpty()
  @IsString()
  idFlujo: string

  @IsOptional()
  @IsString()
  tipoParticipacion?: ParticipacionFlujo

  @IsNotEmpty()
  @IsNumber()
  ciclo: number

  @IsNotEmpty()
  @IsNumber()
  ordenParticipacion: number

  @IsNotEmpty()
  @IsString()
  observacion: string | null

  @IsNotEmpty()
  @IsString()
  estado: EstadoSolicitudSalida
}
