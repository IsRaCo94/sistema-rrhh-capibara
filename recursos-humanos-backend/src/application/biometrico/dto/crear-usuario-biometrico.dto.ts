import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty } from 'class-validator'

export class CrearUsuarioBiometricoDto {
  @ApiProperty()
  @IsNotEmpty()
  idUsuario: string
  @ApiProperty()
  @IsNotEmpty()
  loginUsuario: string
}
