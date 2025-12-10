import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsString } from 'class-validator'
import { IsArray } from '../../../common/validation'

export class horasPermisoTypeDto {
  @ApiProperty()
  @IsString()
  permiso: string

  @ApiProperty()
  @IsString()
  horaInicio: string

  @ApiProperty()
  @IsString()
  horaFin: string
}
export class horasHorarioTypeDto {
  @ApiProperty()
  @IsString()
  idPermiso: string

  @ApiProperty()
  @IsString()
  horaEntrada: string

  @ApiProperty()
  @IsString()
  horaSalida: string

  @ApiProperty()
  @IsBoolean()
  primerPeriodo: boolean

  @ApiProperty()
  @IsBoolean()
  segundoPeriodo: boolean

  @ApiProperty()
  @IsBoolean()
  todoPrimerPeriodo: boolean

  @ApiProperty()
  @IsBoolean()
  todoSegundoPeriodo: boolean
}

export class PropiedadCampo {
  @ApiProperty()
  @IsString()
  campo: string

  @ApiProperty()
  @IsArray()
  propiedades: Array<{
    valor: boolean
    propiedad: string
  }>
}
