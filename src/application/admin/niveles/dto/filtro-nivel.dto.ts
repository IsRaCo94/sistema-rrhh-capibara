import { ApiPropertyOptional } from '@nestjs/swagger'
import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'

export class FiltrosNivelDto extends PaginacionQueryDto {
  @ApiPropertyOptional()
  readonly estado?: string
}
