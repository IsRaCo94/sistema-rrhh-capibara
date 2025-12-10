import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Transform } from 'class-transformer'
import { IsOptional, IsString } from '../../../common/validation'
export class ObtenerListaBiometricoFiltro extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  readonly estado?: string

  @IsString()
  @IsOptional()
  tipo?: string
}
