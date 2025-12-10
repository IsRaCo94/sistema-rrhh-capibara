import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  Length,
} from '../../../common/validation'

export class CrearExperienciaLaboralDto {
  @ApiProperty({ description: 'Entidad donde realizo el cargo' })
  @Transform(({ value }) => value?.trim())
  @Length(3, 150)
  entidad: string

  @ApiProperty({ description: 'Cargo que ocupo en la entidad' })
  @Transform(({ value }) => value?.trim())
  @Length(3, 150)
  cargo: string

  @ApiProperty({ description: 'Fecha de inicio del cargo' })
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @ApiProperty({ description: 'Fecha de fin del cargo' })
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaFin: Date

  @ApiProperty({ description: 'Pais de la empresa' })
  @Transform(({ value }) => value?.trim())
  @IsNotEmpty()
  pais: string

  @ApiProperty({ description: 'Tipo de entidad' })
  @Transform(({ value }) => value?.trim())
  @IsNotEmpty()
  tipoEntidad: string

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  idFichaPersonal: string

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  adjuntoEliminado?: string
}
