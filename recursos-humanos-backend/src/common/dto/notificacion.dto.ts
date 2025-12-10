import { IsNotEmpty, IsString } from '../validation'

export class NotificacionDto {
  @IsNotEmpty()
  datosAdicionalesEntidad: DatoAdicionalEntidadDto[]

  @IsNotEmpty()
  @IsString()
  titulo: string

  @IsNotEmpty()
  @IsString()
  descripcion: string

  @IsNotEmpty()
  @IsString()
  notificador: string

  @IsNotEmpty()
  @IsString()
  autoridad: string

  @IsNotEmpty()
  notificados: string[]

  @IsNotEmpty()
  enlaces: EnlaceDto[]
}

class DatoAdicionalEntidadDto {
  @IsNotEmpty()
  @IsString()
  clave: string

  @IsNotEmpty()
  @IsString()
  valor: string
}

class EnlaceDto {
  @IsNotEmpty()
  @IsString()
  etiqueta: string

  @IsNotEmpty()
  @IsString()
  url: string

  @IsNotEmpty()
  @IsString()
  tipo: string

  @IsNotEmpty()
  @IsString()
  hash: string
}
