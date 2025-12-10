import { Transform } from 'class-transformer'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class FiltrosPermisoDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  readonly tipoPermiso: Array<string>

  readonly solicitante: string

  readonly fechaAprobado: string

  readonly fechaSolicitud: string

  readonly unidadOrganizacional: string

  @Transform(({ value }) => (value ? value.split(',') : null))
  readonly estado?: Array<string>

  readonly cite: string

  readonly fechaModificacion: string

  @Transform(({ value }) => (value ? value.split(',') : null))
  readonly filtroEstado: Array<string>

  readonly fechaOmision: string

  readonly tipoLista: number

  @Transform(({ value }) => (value === 'true' ? true : false))
  readonly checkVerTodo: boolean
}
