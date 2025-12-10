import { Transform } from 'class-transformer'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class FIltrosEscalaSalarialDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  @ApiPropertyOptional()
  readonly nivelSalarial?: number

  @ApiPropertyOptional()
  readonly cargo?: string

  @ApiPropertyOptional()
  readonly haberMensual?: number

  @ApiPropertyOptional()
  readonly frecuencia?: number

  @ApiPropertyOptional()
  readonly estado?: string

  @ApiPropertyOptional()
  readonly idGestion?: string
}
