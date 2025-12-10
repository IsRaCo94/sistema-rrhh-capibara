import { ApiProperty } from '@nestjs/swagger'
import { MaxLength, MinLength } from 'class-validator'
import { IsNotEmpty, IsOptional, IsString } from '../../../common/validation'

export class NivelDto {
  @ApiProperty({
    description: 'Id del nivel',
    example: '1',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  id?: string

  @MinLength(1)
  @MaxLength(50)
  @IsNotEmpty()
  nombre: string

  @ApiProperty({
    description: 'grado',
    example: 1,
  })
  @IsNotEmpty()
  grado: number

  estado?: string

  @ApiProperty({
    description: 'Relacion con gestion',
    example: '1',
  })
  @IsString()
  idGestion?: string
}

export class NivelSincronizadoDto {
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
  nombre: string

  @ApiProperty({
    description: 'grado',
    example: 1,
  })
  @IsOptional()
  @IsNotEmpty()
  grado: number

  estado?: string

  @ApiProperty({
    description: 'Relacion con gestion',
    example: '1',
  })
  @IsString()
  idGestion?: string
}
