import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from '../../../../common/validation'

export class CrearEscalaSalarialDto {
  @ApiProperty({
    description: 'Nivel Salarial a crear',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  nivelSalarial: number

  @ApiProperty({
    description: 'Cargo a crear',
    example: 'JEFE DE UNIDAD I',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  cargo: string

  @ApiProperty({
    description: 'Haber mensual a crear',
    example: 20.121,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  haberMensual: number

  @ApiProperty({
    description: 'Frecuencia a crear',
    example: 4,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  frecuencia: number

  @ApiProperty({
    description: 'Gestion',
    example: '1',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  idGestion?: string
}

export class ActualizarEscalaSalarialDto {
  @ApiProperty({
    description: 'Nivel salarial a crear',
    example: 1,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  nivelSalarial: number

  @ApiProperty({
    description: 'Cargo a crear',
    example: 'JEFE DE UNIDAD I',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  cargo: string

  @ApiProperty({
    description: 'Haber Mensual a crear',
    example: 20.121,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  haberMensual: number

  @ApiProperty({
    description: 'Haber Mensual a crear',
    example: 4,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  frecuencia: number

  @ApiProperty({
    description: 'Gestion',
    example: '1',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  idGestion?: string
}
