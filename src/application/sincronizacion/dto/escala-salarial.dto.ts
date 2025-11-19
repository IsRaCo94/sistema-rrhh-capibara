import { ApiProperty } from '@nestjs/swagger'

export class EscalaSalarialDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  nivelSalarial: number

  @ApiProperty()
  cargo: string

  @ApiProperty()
  haberMensual: string

  @ApiProperty()
  frecuencia: number

  @ApiProperty()
  idGestion: string
}

export class EscalaSalarialPuestoDto {
  @ApiProperty()
  estado: string

  @ApiProperty()
  id: string

  @ApiProperty()
  nivelSalarial: number

  @ApiProperty()
  cargo: string

  @ApiProperty()
  haberMensual: string

  @ApiProperty()
  frecuencia: number
}
