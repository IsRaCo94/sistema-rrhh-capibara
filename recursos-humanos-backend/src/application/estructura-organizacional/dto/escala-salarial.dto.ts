import { IsOptional, IsString, IsUppercase } from '../../../common/validation'
import { IsNotEmpty, IsNumber } from '../../../common/validation'
import { ApiProperty } from '@nestjs/swagger'
export class EscalaSalarialDto {
  @ApiProperty({
    description: 'Id de la escala salarial',
    example: '1',
  })
  @IsOptional()
  @IsNotEmpty()
  id?: string

  @ApiProperty({
    description: 'Nivel Salarial a crear',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  nivelSalarial: number
  @ApiProperty({
    description: 'Cargo a crear',
    example: 'JEFE DE UNIDAD I',
  })
  @IsNotEmpty()
  @IsString()
  @IsUppercase()
  cargo: string
  @ApiProperty({
    description: 'Haber mensual a crear',
    example: 20.121,
  })
  @IsNotEmpty()
  @IsNumber()
  haberMensual: number
  @ApiProperty({
    description: 'Frecuencia a crear',
    example: 4,
  })
  @IsNotEmpty()
  @IsNumber()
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

export class EscalaSalarialSincroDto {
  @ApiProperty({
    description: 'Id de la escala salarial',
    example: '1',
  })
  @IsOptional()
  @IsNotEmpty()
  id: string

  //@IsOptional()
  @IsNotEmpty()
  uuid: string

  @IsOptional()
  @IsNotEmpty()
  fechaCreacion: Date

  @IsOptional()
  @IsNotEmpty()
  fechaModificacion: Date

  @IsOptional()
  @IsNumber()
  nivelSalarial: number

  @IsOptional()
  @IsString()
  cargo: string

  @IsOptional()
  @IsNumber()
  haberMensual: number

  @IsOptional()
  @IsNumber()
  frecuencia: number

  estado?: string

  @ApiProperty({
    description: 'Relacion con gestion',
    example: '1',
  })
  @IsString()
  idGestion?: string
}
