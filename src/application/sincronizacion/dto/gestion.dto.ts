import { ApiProperty } from '@nestjs/swagger'

export class GestionDto {
  @ApiProperty()
  estado: string

  @ApiProperty()
  id: string

  @ApiProperty()
  version: number

  @ApiProperty()
  periodo: string
}
