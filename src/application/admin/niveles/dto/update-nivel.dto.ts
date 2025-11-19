import { ApiProperty, PartialType } from '@nestjs/swagger'
import { CrearNivelDto } from './create-nivel.dto'
import {
  IsNotEmpty,
  MaxLength,
  MinLength,
  IsInt,
  IsNumber,
} from 'src/common/validation'

export class ActualizarNivelDto extends PartialType(CrearNivelDto) {
  @ApiProperty({
    description: 'Nombre del nivel a crear',
    example: 'Nivel Inicial',
    minLength: 3,
    maxLength: 100,
  })
  @IsNotEmpty()
  @MaxLength(100)
  @MinLength(3)
  nombre: string

  @ApiProperty({
    description: 'grado de la gestion',
    example: '1',
  })
  @IsNotEmpty()
  @IsNumber()
  @IsInt()
  grado: number
}
