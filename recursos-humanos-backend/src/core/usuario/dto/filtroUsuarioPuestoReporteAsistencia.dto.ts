import { Transform } from 'class-transformer'
import { IsOptional } from 'class-validator'
import dayjs from 'dayjs'
import { IsArray, IsNotEmpty, IsNumberString } from '../../../common/validation'

export class filtroListarUsuarioReporteAsistencia {
  @IsNotEmpty()
  @IsNumberString()
  idParametricaTipoFuncionario: string

  @IsOptional()
  @IsNumberString()
  periodoId?: string

  @IsOptional()
  @Transform(({ value }) => (value ? dayjs(value).toISOString() : undefined))
  fechaInicio?: Date

  @IsOptional()
  @Transform(({ value }) => (value ? dayjs(value).toISOString() : undefined))
  fechaFin?: Date

  @IsOptional()
  @IsArray()
  idsUnidadOrganizacional?: string[]
}
