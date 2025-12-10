import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsOptional } from 'class-validator'
import { IsNotEmpty, IsString } from '../../../common/validation'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Type } from 'class-transformer'

export class CrearFeriadoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  dia: number

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  mes: number

  @ApiProperty()
  @IsOptional()
  @IsString()
  anio: number

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  esFeriadoNacional: boolean

  @ApiProperty()
  @IsOptional()
  idDepartamento?: number

  @IsOptional()
  diaferiado: number
}

export class ActualizarFeriadoDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  nombre?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  dia?: number

  @ApiProperty()
  @IsOptional()
  @IsString()
  mes?: number

  @ApiProperty()
  @IsOptional()
  @IsString()
  anio?: number

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  esFeriadoNacional: boolean

  @ApiProperty()
  @IsOptional()
  idDepartamento?: number

  @IsOptional()
  diaferiado?: number
}

export class VerificarFecha {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  dia: number

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  mes: number
}

export class FiltroFeriadosDto extends PaginacionQueryDto {
  readonly idDepartamento: string
  @Type(() => Number)
  @IsOptional()
  readonly anio?: number

  @Type(() => String)
  @IsOptional()
  readonly filtroFechaFeriado?: string

  filtroFechaFeriadoObject?: { anio: number; dia: number; mes: number }

  @IsOptional()
  readonly filtroTipo?: boolean

  @IsOptional()
  readonly filtroNombre?: string
}
