import { Transform } from 'class-transformer'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  IsArray,
  IsBoolean,
  IsNumberString,
  IsOptional,
  IsString,
} from '../../../common/validation'

export class FiltrosPuestoDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  @ApiPropertyOptional()
  readonly nroItem?: number

  @ApiPropertyOptional()
  readonly nivel?: number

  @ApiPropertyOptional()
  readonly nombre?: string

  @ApiPropertyOptional()
  readonly funcionario?: string

  @ApiPropertyOptional()
  readonly idOrganizacion?: string

  @ApiPropertyOptional()
  readonly idEscalaSalarial?: string

  @ApiPropertyOptional()
  readonly estado?: string

  @ApiPropertyOptional()
  readonly idPuesto?: string
}

export class FiltroPuestoVistaOrganigrama extends PaginacionQueryDto {
  @IsOptional()
  @IsString()
  idFuncionario?: string

  @IsOptional()
  @IsString()
  idUnidadOrganizacional?: string

  @IsOptional()
  @IsString()
  puesto?: string

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  idsEscalasSalariales?: string[]

  @IsOptional()
  @IsNumberString()
  nroItem?: string

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  mostrarAcefalos?: boolean

  @IsOptional()
  @IsArray()
  idsUnidadesOrganizacionalesDependientes: string[]
}
