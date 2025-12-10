import { IsNotEmpty, IsString, Length } from '../../../common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsNumber, IsOptional, Min } from 'class-validator'
import { CreatePeriodosDto } from './periodos.dto'
export class ParamGrupoDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 5)
  grupo: string
}

export class CreateHorarioDto {
  @ApiProperty()
  @IsOptional()
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  modalidad: string

  @ApiProperty()
  @IsOptional()
  respaldo?: string

  @ApiProperty()
  @IsNotEmpty()
  cantidadPeriodos: number

  @ApiProperty()
  @IsNotEmpty()
  fechaInicio: string

  @ApiProperty()
  @IsOptional()
  fechaFin?: string | null

  @ApiProperty()
  @IsNotEmpty()
  periodos: CreatePeriodosDto[]

  @IsOptional()
  @IsBoolean()
  esRefrigerio: boolean

  @IsOptional()
  @IsNotEmpty()
  @Min(0)
  horasTrabajo: string

  @IsOptional()
  @IsBoolean()
  esPrincipal: boolean

  @IsOptional()
  @IsString()
  horaCorte: string
}

export class UpdateHorarioDto {
  @ApiProperty()
  @IsNotEmpty()
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  modalidad: string

  @ApiProperty()
  respaldo: string

  @ApiProperty()
  @IsNotEmpty()
  cantidadPeriodos: number

  @ApiProperty()
  fechaInicio: string

  @ApiProperty()
  @IsOptional()
  fechaFin: string | null

  @ApiProperty()
  periodos: CreatePeriodosDto[]

  @IsOptional()
  @IsString()
  estado?: string

  @IsOptional()
  @IsBoolean()
  esRefrigerio: boolean

  @IsOptional()
  @IsNumber()
  @Min(0)
  horasTrabajo: number

  @IsOptional()
  @IsBoolean()
  esPrincipal: boolean

  @IsOptional()
  @IsString()
  horaCorte: string
}

export class HorarioPeriodoDto {
  @ApiProperty()
  @IsNotEmpty()
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  cantidadPeriodos: number

  @ApiProperty()
  periodos: CreatePeriodosDto[]

  @IsOptional()
  @IsString()
  estado?: string
}
