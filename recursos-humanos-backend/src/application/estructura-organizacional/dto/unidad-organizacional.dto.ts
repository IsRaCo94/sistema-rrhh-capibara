import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsDefined,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUppercase,
} from '../../../common/validation'
import { UnidadOrganizacional } from '../entity/unidad-organizacional.entity'
export class UnidadOrganizacionalDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsDefined()
  @IsUppercase()
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsDefined()
  @IsUppercase()
  sigla: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idOrganismoPadre: string | null

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idRegional: string | null

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idGestion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idNivel: string

  @ApiProperty()
  @IsOptional()
  @Type(() => UnidadOrganizacional)
  dependencia?: UnidadOrganizacional
}

export class UnidadOrganizacionalSincronizadaDto {
  @ApiProperty({
    description: 'Id de la escala salarial',
    example: '1',
  })
  @IsNotEmpty()
  id: string

  @IsString()
  uuid: string

  @IsOptional()
  @IsNotEmpty()
  fechaCreacion: Date

  @IsOptional()
  @IsNotEmpty()
  fechaModificacion: Date

  @IsOptional()
  @IsNotEmpty()
  nombre: string

  @IsOptional()
  @IsNotEmpty()
  sigla: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idOrganismoPadre: string | null

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idRegional: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idGestion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  idNivel: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  mpath: string

  @IsNotEmpty()
  esUnidadRecursosHumanos: boolean

  estado?: string
}

export class UnidadesDto {
  id: string
  nombre: string
  sigla: string
}

export class AreasDto {
  id: string
  nombre: string
  sigla: string
}
