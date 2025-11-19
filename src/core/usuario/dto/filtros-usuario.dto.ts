import { Expose, Transform } from 'class-transformer'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'

export class FiltrosUsuarioDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  readonly rol?: Array<string>

  @ApiPropertyOptional()
  @Expose({ name: 'nuevo' })
  @IsOptional()
  @IsString()
  readonly nuevo?: string
}
