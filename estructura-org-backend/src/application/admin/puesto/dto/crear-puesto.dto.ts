import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsString,
} from '../../../../common/validation'

export class CrearPuestoDto {
  @ApiProperty({
    description: 'Nombre del puesto',
    example: 'DIRECTOR GENERAL EJECUTIVO',
    minLength: 3,
    maxLength: 150,
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  nombre: string
  @ApiProperty({
    description: 'Escala salarial',
    example: '1',
  })
  @ApiProperty({
    description: 'Escala salarial',
    example: '1',
  })
  @IsNotEmpty()
  @IsString()
  idEscalaSalarial: string
}

export class ActualizarPuestoDto {
  @ApiProperty({
    description: 'Nombre del puesto',
    example: 'DIRECTOR GENERAL EJECUTIVO',
    minLength: 3,
    maxLength: 150,
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  nombre: string
  @ApiProperty({
    description: 'Escala salarial',
    example: '1',
  })
  @IsNotEmpty()
  @IsString()
  idEscalaSalarial: string
}
