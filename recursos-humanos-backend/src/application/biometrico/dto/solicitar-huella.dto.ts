import { ApiProperty } from '@nestjs/swagger'
import { IsString, IsNotEmpty } from './../../../common/validation/index'
import { TiposBiometricos } from '../../../common/constants'

export class UsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idUsuarioBiometrico: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idBiometrico: string
}

export class HuellaPorUsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  idUsuarioBiometrico: string

  @ApiProperty()
  @IsNotEmpty()
  idBiometricos: string[]

  @ApiProperty()
  @IsNotEmpty()
  tipoBiometrico: TiposBiometricos
}

export class UsuarioHuellaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idUsuarioHuella: string
}

export class UsuarioBiometricoHuellaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idUsuarioHuella: string

  @ApiProperty()
  @IsNotEmpty()
  idBiometricos: string[]
}
