import { ApiProperty } from '@nestjs/swagger'
import { IsInt } from 'class-validator'
import {
  IsNotEmpty,
  IsNumber,
  MaxLength,
  MinLength,
} from 'src/common/validation'

export class CrearNivelDto {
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
    description: 'Id de la gestion',
    example: '1',
  })
  @ApiProperty({
    description: 'grado de la gestion',
    example: '1',
  })
  @IsNotEmpty()
  @IsNumber()
  @IsInt()
  grado: number
}
