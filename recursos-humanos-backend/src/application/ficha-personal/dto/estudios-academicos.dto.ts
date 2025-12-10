import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  Length,
} from '../../../common/validation'
import { TipoEstudioAcademico } from '../../../common/constants'

export class CrearEditarEstudioAcademicoDto {
  @ApiProperty({ description: 'Tipo ya sea IDIOMA o ACADEMICO' })
  @Transform(({ value }) => value?.trim())
  tipo: TipoEstudioAcademico

  @ApiProperty({ description: 'Opcional dependiendo del usuario' })
  @Transform(({ value }) => value?.trim())
  @IsOptional()
  otro?: string

  @ApiProperty({ description: 'Área en la que realizó el estudio' })
  @Length(3, 250)
  areaEstudio: string

  @ApiProperty({ description: 'Fecha de emisión del estudio' })
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaEmision: Date

  @ApiProperty({ description: 'Institución en la que se realizó el estudio' })
  @Transform(({ value }) => value?.trim())
  @Length(3, 150)
  institucion: string

  @ApiProperty({ description: 'Nivel de estudio' })
  @Transform(({ value }) => value?.trim())
  nivel: string

  @ApiProperty({ description: 'Horas académicas de estudio' })
  @IsOptional()
  horasAcademicas?: string

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  idFichaPersonal: string

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  adjuntoEliminado?: string
}
