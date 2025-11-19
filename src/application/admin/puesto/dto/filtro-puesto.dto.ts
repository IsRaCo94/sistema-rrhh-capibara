import { Transform } from 'class-transformer'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'

export class FiltrosPuestoDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  @ApiPropertyOptional()
  readonly nroItem?: number

  @ApiPropertyOptional()
  readonly nivel?: number

  @ApiPropertyOptional()
  readonly nombre?: string

  @ApiPropertyOptional()
  readonly idOrganizacion?: string

  @ApiPropertyOptional()
  readonly idEscalaSalarial?: string

  @ApiPropertyOptional()
  readonly estado?: string
}
