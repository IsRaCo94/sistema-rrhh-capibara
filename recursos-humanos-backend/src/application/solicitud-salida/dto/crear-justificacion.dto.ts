import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from '../../../common/validation'

export class CrearJustificacionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idPermiso: string

  @ApiProperty({ description: 'id del estado' })
  estado?: string
}
