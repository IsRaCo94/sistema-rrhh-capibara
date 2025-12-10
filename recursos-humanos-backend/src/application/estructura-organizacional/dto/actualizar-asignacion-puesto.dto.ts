import { TiposAsignacionPuesto } from '../../../common/constants'
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUppercase,
  Min,
  IsOptional,
  IsDateString,
  IsEmpty,
} from '../../../common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
export class CrearActualizarAsignacionPuestoDto {
  id?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idPuesto: string

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  idUsuario: string

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @IsUppercase()
  @IsEnum(TiposAsignacionPuesto)
  tipoAsignacion: string

  @ApiProperty()
  @IsNotEmpty()
  @Min(1)
  @IsInt()
  nroItem: number

  @ApiProperty()
  @IsString()
  @IsOptional()
  idRol?: string
}

export class ActualizarAsignacionPuestoDto {
  @ApiProperty()
  @IsNotEmpty()
  @Min(1)
  @IsInt()
  nroItem: number

  @ApiProperty()
  @IsString()
  @IsOptional()
  idRol?: string

  @IsEmpty()
  fechaInicio?: Date
  @IsEmpty()
  fechaFin?: Date
}

export class CrearActualizarAsignacionPuestoInterinatoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idPuesto: string

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  idUsuario: string

  @ApiProperty()
  @IsOptional()
  idAsignacionPuesto: string | null

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaFin: Date

  @ApiProperty()
  @IsOptional()
  @IsString()
  idRol?: string
}

export class ActualizarInterinatoComisionDto {
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaFin: Date
}

export class CrearActualizarAsignacionPuestoComisionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idUnidadOrganizacional: string

  @ApiProperty()
  @IsNotEmpty()
  idAsignacionPuesto: string

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaFin: Date
}
