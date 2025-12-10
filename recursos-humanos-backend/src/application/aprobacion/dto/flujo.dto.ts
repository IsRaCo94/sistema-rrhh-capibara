import {
  ParticipacionFlujo,
  EstadoDocumentoBandeja,
} from '../../../common/constants'
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
} from '../../../common/validation'
import { Flujo } from '../entity/flujo.entity'

export class CrearFlujoDto {
  @IsNotEmpty()
  @IsString()
  idSolicitudSalida: string

  @IsNotEmpty()
  @IsString()
  idUsuarioRol: string

  @IsOptional()
  @IsString()
  idRol?: string

  @IsNotEmpty()
  @IsString()
  idUsuario: string

  @IsNotEmpty()
  @IsString()
  tipoParticipacion: ParticipacionFlujo

  @IsNotEmpty()
  @IsString()
  estadoBandeja: EstadoDocumentoBandeja | null

  @IsOptional()
  @IsNumber()
  ordenParticipacion: number

  @IsOptional()
  @IsNumber()
  ciclo: number

  @IsOptional()
  @IsString()
  idAsignacionPuesto?: string

  @IsOptional()
  @IsString()
  idAsignacionPuestoEventual?: string
}

export class ParticipantesFlujoDto {
  @IsNotEmpty()
  @IsString()
  De: propietarioDataType

  @IsOptional()
  @IsString()
  Via: DestinatarioType

  @IsNotEmpty()
  @IsString()
  Para: DestinatarioType
}

interface propietarioDataType {
  idUsuarioRol: string
  tipoParticipacion: ParticipacionFlujo
  ordenParticipacion: number
}
interface DestinatarioType {
  idAsignacionPuesto: string
  tipoParticipacion: ParticipacionFlujo
  ordenParticipacion: number
}
export class DatosFlujoDto {
  @IsOptional()
  @IsString()
  idUsuarioRol: string

  @IsNotEmpty()
  @IsString()
  tipoParticipacion: ParticipacionFlujo

  @IsNotEmpty()
  @IsString()
  ordenParticipacion: number

  @IsOptional()
  @IsString()
  idAsignacionPuesto?: string | null

  @IsOptional()
  @IsString()
  idAsignacionPuestoEventual?: string | null
}

export class DeViaParaDto {
  @IsNotEmpty()
  @IsString()
  idDe: string

  @IsOptional()
  @IsString()
  idVia: string

  @IsNotEmpty()
  @IsString()
  idPara: string
}

export class CrearFlujoDtoGenerico {
  @IsOptional()
  @IsString()
  id?: string

  @IsOptional()
  @IsString()
  idSolicitudSalida?: string

  @IsOptional()
  @IsString()
  idCas?: string

  @IsNotEmpty()
  @IsString()
  idUsuarioRol?: string

  @IsOptional()
  @IsString()
  idRol?: string

  @IsNotEmpty()
  @IsString()
  idUsuario: string

  @IsNotEmpty()
  @IsString()
  tipoParticipacion: ParticipacionFlujo

  @IsNotEmpty()
  @IsString()
  estadoBandeja: EstadoDocumentoBandeja | null

  @IsOptional()
  @IsNumber()
  ordenParticipacion: number

  @IsOptional()
  @IsNumber()
  ciclo?: number

  @IsOptional()
  @IsString()
  idAsignacionPuesto?: string

  @IsOptional()
  @IsString()
  idAsignacionPuestoEventual?: string
}

export interface flujoParticipantes {
  idAsignacionPuesto: string
  tipoParticipacion: ParticipacionFlujo
}

export class GuardarFlujo {
  id: string
  idSolicitudSalida: string | null
  idUsuarioRol: string
  idRol: string | null
  ordenParticipacion: number
  ciclo: number
}
export interface flujoParticipantesVerificados {
  idSolicitudSalida: string
  flujos: Flujo[]
}
