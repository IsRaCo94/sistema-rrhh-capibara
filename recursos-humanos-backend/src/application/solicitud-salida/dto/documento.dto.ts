import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional } from '../../../common/validation'
import { MetadatosDocumentoDto } from '../entities/documento.entity'

export class DocumentoDto {
  estado?: string
  nombre: string
  nombrePublico: string
  tipo: string
  idSolicitudSalida?: string
  idInformeViaje?: string
  idUsuario?: string
  idEstudioAcademico?: string
  idDatoLaboral?: string
  idExperienciaLaboral?: string
  idCas?: string
  idGestion?: string
  tipoReporte?: string
  idFechaCorte?: string
  idEntidad?: string
  metadatos?: MetadatosDocumentoDto
  requestUuid?: string
}

export class ActualizarEstadoDocumentoDto {
  estado?: string
  nombre?: string
  tipoReporte?: string
}

export class DocumentoFirmadoDto {
  certCarnetSubject: string
  certNombreComunSubject: string
  signDate: string
}

export class NotificacionDto {
  @ApiProperty()
  @IsNotEmpty()
  aceptado: string

  @ApiProperty()
  @IsNotEmpty()
  introducido: string

  @ApiProperty()
  @IsNotEmpty()
  requestUuid: string

  @ApiProperty()
  @IsOptional()
  codigoOperacion: string

  @ApiProperty()
  @IsNotEmpty()
  mensaje: string

  @ApiProperty()
  @IsOptional()
  transaction_id: string

  @ApiProperty()
  @IsNotEmpty()
  fechaHoraSolicitud: string

  @ApiProperty()
  @IsNotEmpty()
  hashDatos: string

  @ApiProperty()
  @IsNotEmpty()
  ci?: string
}

export class RespuestaVerificarFirma {
  firma: boolean
  firmadores: PersonaFirmate[]
}

export class PersonaFirmate {
  ci: string
  nombresApellidos: string
  fecha: string
}
export class DocumentoConFirmaDto extends DocumentoDto {
  firma: boolean
  firmadores: string[]
}
