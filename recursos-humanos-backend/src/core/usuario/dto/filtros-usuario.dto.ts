import { Transform } from 'class-transformer'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { IsString } from 'class-validator'

export class FiltrosUsuarioDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  readonly rol?: string

  readonly correo: string

  readonly departamento: string

  @Transform(({ value }) => (value ? value.split(',') : null))
  readonly filtroEstado: string

  readonly nuevo?: string
}

export class FiltrosUsuarioSancionDto extends PaginacionQueryDto {
  @IsString()
  readonly idUnidadOrganizacional?: string
}
