import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, MaxLength, MinLength } from '../../../../common/validation'
import { IsString, Matches } from 'class-validator'

export class CrearRegionalDto {
  @ApiProperty({
    description: 'Nombre de la Regional a crear',
    example: 'Regional Tarija',
    minLength: 3,
    maxLength: 150,
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  nombre: string
  @ApiProperty({
    description: 'Sigla de la regional a crear',
    example: 'TJA',
    minLength: 1,
    maxLength: 20,
  })
  @MinLength(1)
  @MaxLength(20)
  @IsNotEmpty()
  sigla: string
  @ApiProperty({
    description: 'Color que distingue a la regional a crear',
    example: '#FF0000',
    maxLength: 7,
  })
  @MaxLength(7)
  @IsNotEmpty()
  @Matches(/^#([0-9A-Fa-f]{3}){1,2}$/, {
    message: 'El código del color no es válido',
  })
  color: string

  estado?: string

  @ApiProperty({
    description: 'Relacion con gestion',
    example: '1',
  })
  @IsNotEmpty()
  @IsString()
  idGestion: string
}

export class ActualizarRegionalDto {
  @ApiProperty({
    description: 'Nombre de la regional',
    example: 'Regional Tarija',
    required: true,
  })
  @IsNotEmpty()
  nombre: string
  @ApiProperty({
    description: 'Sigla de la regional a crear',
    example: 'TJA',
    required: true,
  })
  @IsNotEmpty()
  sigla: string
  @ApiProperty({
    description: 'Color que distingue a la regional a crear',
    example: '#FF0000',
    required: true,
  })
  @Matches(/^#([0-9A-Fa-f]{3}){1,2}$/, {
    message: 'El código del color no es válido',
  })
  color: string
}

export class ColorGestionNacionalDto {
  @ApiProperty({
    description: 'Color que distingue a la regional',
    example: '#FF0000',
    required: true,
  })
  @Matches(/^#([0-9A-Fa-f]{3}){1,2}$/, {
    message: 'El código del color no es válido',
  })
  color: string
}
