import { ApiPropertyOptional } from '@nestjs/swagger'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class FiltrosNivelDto extends PaginacionQueryDto {
  @ApiPropertyOptional()
  readonly estado?: string
}
