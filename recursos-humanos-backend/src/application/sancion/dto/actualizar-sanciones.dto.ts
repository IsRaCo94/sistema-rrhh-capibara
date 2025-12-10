import { IsString, IsOptional, IsNotEmpty } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class ActualizarSancionDto {
  @ApiProperty({ example: '12' })
  @IsNotEmpty()
  @IsString()
  id: string

  @ApiProperty({ example: '35' })
  @IsNotEmpty()
  @IsString()
  idFaltaSancion: string

  @ApiProperty({ example: '56' })
  @IsNotEmpty()
  @IsString()
  idUsuario: string

  @ApiProperty({
    example:
      'Añadir un comentario del porque se está registrando un (falta-sancion) al usuario.',
  })
  @IsOptional()
  @IsString()
  observacion: string
}
