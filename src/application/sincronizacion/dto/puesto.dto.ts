import { ApiProperty } from '@nestjs/swagger'
import { UnidadOrganizacionalPuestosDto } from './unidad-organizacional.dto'
import { EscalaSalarialPuestoDto } from './escala-salarial.dto'

export class PuestoDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  idEscalasalarial: string

  @ApiProperty()
  cargo: string

  @ApiProperty()
  nivelSalarial: number
}

export class PuestoVistaDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  nombre: string

  @ApiProperty({ type: () => UnidadOrganizacionalPuestosDto })
  unidadOrganizacional: UnidadOrganizacionalPuestosDto

  @ApiProperty({ type: () => EscalaSalarialPuestoDto })
  escalaSalarial: EscalaSalarialPuestoDto

  @ApiProperty()
  estado: string
}
