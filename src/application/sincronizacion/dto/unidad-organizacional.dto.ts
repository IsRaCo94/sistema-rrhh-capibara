import { ApiProperty } from '@nestjs/swagger'
import { DependenciaVistaDto, DependenciaDto } from './dependencia.dto'

export class UnidadOrganizacionalVistaDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  sigla: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  idOrganigrama: string

  @ApiProperty()
  estado: string

  @ApiProperty({ type: [DependenciaVistaDto] })
  dependencias: DependenciaVistaDto[]
}

export class PadreDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  sigla: string
}

export class RegionalDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  color: string
}

export class UnidadOrganizacionalTablaDto {
  @ApiProperty()
  estado: string

  @ApiProperty()
  id: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  sigla: string

  @ApiProperty()
  idOrganismoPadre: string

  @ApiProperty()
  idOrganigrama: string

  @ApiProperty({ type: PadreDto })
  padre: PadreDto

  @ApiProperty({ type: RegionalDto })
  regional: RegionalDto
}

export class UnidadOrganizacionalDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  sigla: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  estado: string

  @ApiProperty({ type: [DependenciaDto] })
  dependencias: DependenciaDto[]
}

export class UnidadOrganizacionalPuestosDto {
  @ApiProperty()
  estado: string

  @ApiProperty()
  id: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  sigla: string

  @ApiProperty()
  idOrganismoPadre: string
}
