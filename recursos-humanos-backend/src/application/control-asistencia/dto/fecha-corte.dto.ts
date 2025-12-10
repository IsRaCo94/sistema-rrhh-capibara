import { ApiProperty } from '@nestjs/swagger'
import { IsArray, IsOptional, ValidateNested } from 'class-validator'
import {
  IsNotEmpty,
  IsNumberString,
  IsString,
} from '../../../common/validation'
import { Transform, Type } from 'class-transformer'
import { Status, TipoCorte } from '../../../common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class ParamsGestionDto {
  @IsNumberString()
  gestion: string
}
export class ParamsTipoCorteDto extends PaginacionQueryDto {
  @IsString()
  tipo: TipoCorte

  @IsOptional()
  @Transform(({ value }) => value.split(','))
  @IsArray()
  estados?: Status[]

  @IsOptional()
  gestion?: number
}

export class CrearFechaCorteDto {
  @ApiProperty()
  @IsString()
  fechaInicial: string

  @ApiProperty()
  @IsString()
  fechaFinal: string
}

export class ActualizarFechaCorteDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  fechaInicial: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  fechaFinal: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  estado: string
}

export class ActualizarTipoReporte {
  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  tipoReporte: string[]
}

export class CrearPeriodoDto {
  @ApiProperty()
  @IsNotEmpty()
  fechaInicial: string

  @ApiProperty()
  @IsNotEmpty()
  fechaFinal: string

  @ApiProperty()
  @IsNotEmpty()
  gestion: number

  @ApiProperty()
  @IsNotEmpty()
  mes: number

  @ApiProperty()
  @IsString()
  estado: string

  @ApiProperty()
  @IsString()
  tipoAsignacion: string
}

export class CrearPeriodosPorGestionDto {
  @ApiProperty()
  @IsNotEmpty()
  tipo: TipoCorte
  @ApiProperty()
  @IsNotEmpty()
  @Type(() => CrearPeriodoDto)
  @ValidateNested()
  periodos: CrearPeriodoDto[]

  @ApiProperty()
  @IsNotEmpty()
  tipoAsignacion: string
}

export class ActualizarPeriodoDto {
  @ApiProperty()
  @IsNotEmpty()
  id: string

  @ApiProperty()
  @IsNotEmpty()
  fechaInicial: string

  @ApiProperty()
  @IsNotEmpty()
  fechaFinal: string

  @ApiProperty()
  @IsNotEmpty()
  gestion: number

  @ApiProperty()
  @IsNotEmpty()
  mes: number

  @ApiProperty()
  @IsString()
  estado: string

  @ApiProperty()
  @IsNotEmpty()
  tipoAsignacion: string
}

export class ActualizarPeriodosPorGestionDto {
  @ApiProperty()
  @IsNotEmpty()
  tipo: TipoCorte

  @ApiProperty()
  @IsNotEmpty()
  @Type(() => CrearPeriodoDto)
  @ValidateNested()
  periodos: ActualizarPeriodoDto[]

  @ApiProperty()
  @IsNotEmpty()
  tipoAsignacion: string
}
