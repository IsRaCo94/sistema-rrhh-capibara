import { ApiProperty } from '@nestjs/swagger'

export class OrganigramaDto {
  @ApiProperty()
  estado: string

  @ApiProperty()
  id: string
}
