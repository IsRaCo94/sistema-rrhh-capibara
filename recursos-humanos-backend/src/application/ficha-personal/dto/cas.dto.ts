import { ApiProperty } from '@nestjs/swagger'
import { IsOptional, Length } from '../../../common/validation'
import { EstadosCas } from '../../../common/constants'
import { Transform } from 'class-transformer'
import { IsDateString, IsNotEmpty } from 'class-validator'
import dayjs from 'dayjs'

export class CrearEditarCasDto {
  @ApiProperty({ description: 'numero de cas' })
  @Transform(({ value }) => value?.trim())
  @Length(8, 12)
  numero_cas: string

  @ApiProperty({ description: 'Años de servicio' })
  @IsOptional()
  anios: number

  @ApiProperty({ description: 'Meses de servicio' })
  @IsOptional()
  meses: number

  @ApiProperty({ description: 'Dias de servicio' })
  @IsOptional()
  dias: number

  @ApiProperty({ description: 'fecha de emision del cas' })
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaEmision: Date

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  estado: EstadosCas

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  idFichaPersonal: string

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  adjuntoEliminado?: string
}

export class FlujoCasDto {
  @ApiProperty({ description: 'numero de cas' })
  estado: EstadosCas

  @ApiProperty({ description: 'Si tiene alguna observacion' })
  @IsOptional()
  observacion?: string
}
