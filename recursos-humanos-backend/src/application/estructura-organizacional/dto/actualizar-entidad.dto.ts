import { IsNotEmpty, IsString } from '../../../common/validation'

export class ActualizarEntidadDto {
  @IsNotEmpty()
  @IsString()
  nombre: string

  @IsNotEmpty()
  @IsString()
  codigoEntidad: string

  @IsNotEmpty()
  @IsString()
  nit: string

  @IsNotEmpty()
  @IsString()
  direccion: string

  @IsNotEmpty()
  @IsString()
  telefono: string

  @IsNotEmpty()
  @IsString()
  correoElectronico: string

  @IsNotEmpty()
  @IsString()
  fuente: string

  @IsNotEmpty()
  @IsString()
  codigoFuente: string

  @IsNotEmpty()
  @IsString()
  organismo: string

  @IsNotEmpty()
  @IsString()
  codigoOrganismo: string
}
