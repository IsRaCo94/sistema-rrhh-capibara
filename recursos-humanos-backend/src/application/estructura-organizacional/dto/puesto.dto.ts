import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from '../../../common/validation'
import { IsOptional } from 'class-validator'
export class PuestoDto {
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

export class PuestoSincronizadoDto {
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
  @IsNotEmpty()
  @IsString()
  nombre: string

  @IsNotEmpty()
  @IsString()
  idEscalaSalarial: string

  @IsNotEmpty()
  @IsString()
  idUnidadOrganizacional: string

  estado?: string
}
