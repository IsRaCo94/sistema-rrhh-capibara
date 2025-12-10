import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from '../../../common/validation'

export class RegionalDto {
  @ApiProperty({
    description: 'Id de la regional',
    example: '1',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  id?: string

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

export class RegionalSincronizadoDto {
  @ApiProperty({
    description: 'Id de la escala salarial',
    example: '1',
  })
  @IsNotEmpty()
  id: string

  @IsNotEmpty()
  uuid: string

  @IsOptional()
  @IsNotEmpty()
  fechaCreacion: Date

  @IsOptional()
  @IsNotEmpty()
  fechaModificacion: Date

  @IsOptional()
  @IsString()
  nombre: string

  @IsOptional()
  @IsString()
  sigla: string

  @IsOptional()
  @IsString()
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
