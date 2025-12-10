import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty } from 'class-validator'

export class CrearDispositivoUsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  idUsuario: string

  @ApiProperty()
  @IsNotEmpty()
  uidDispositivo: string

  @ApiProperty()
  @IsNotEmpty()
  estado: string
}
