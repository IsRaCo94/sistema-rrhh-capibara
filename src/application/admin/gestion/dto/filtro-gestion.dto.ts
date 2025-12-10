import { ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'

export class FiltroGestionDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  @ApiPropertyOptional()
  readonly periodo?: string

  @ApiPropertyOptional()
  readonly estado?: string

  @ApiPropertyOptional()
  readonly idGestion?: string
}
