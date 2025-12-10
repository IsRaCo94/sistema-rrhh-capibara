import { IsNotEmpty, IsString } from '../../../common/validation'

export class CrearMarcacionZKTecoDto {
  @IsNotEmpty()
  @IsString()
  idUsuarioMarcacion: string

  @IsNotEmpty()
  @IsString()
  hora: string

  @IsNotEmpty()
  @IsString()
  fecha: string

  @IsNotEmpty()
  @IsString()
  estado: string

  @IsNotEmpty()
  @IsString()
  transaccion: string

  @IsNotEmpty()
  @IsString()
  usuarioCreacion: string

  @IsNotEmpty()
  @IsString()
  hash: string
}

export class MarcacionOrigenZKTecoDto {
  @IsNotEmpty()
  @IsString()
  idBiometrico: string

  @IsNotEmpty()
  @IsString()
  idUsuarioMarcacion: string

  @IsNotEmpty()
  @IsString()
  fecha: string

  @IsNotEmpty()
  @IsString()
  hora: string

  @IsNotEmpty()
  @IsString()
  concatenacion: string
}

export class MarcacionZKTecoRegistradaDto {
  @IsNotEmpty()
  @IsString()
  marcacion_id_usuario_marcacion: string

  @IsNotEmpty()
  @IsString()
  marcacion_id_biometrico: string

  @IsNotEmpty()
  @IsString()
  marcacion_fecha: string

  @IsNotEmpty()
  @IsString()
  marcacion_hora: string

  @IsNotEmpty()
  @IsString()
  marcacion_concatenacion: string
}

export class marcacionZKTecoEstructurada {
  @IsNotEmpty()
  @IsString()
  idUsuarioMarcacion: string

  @IsNotEmpty()
  @IsString()
  idBiometrico: string

  @IsNotEmpty()
  @IsString()
  fecha: string

  @IsNotEmpty()
  @IsString()
  hora: string

  @IsNotEmpty()
  @IsString()
  concatenacion: string
}
