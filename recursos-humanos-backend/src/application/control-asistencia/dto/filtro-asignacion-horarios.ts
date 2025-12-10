import { Transform } from 'class-transformer'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class FiltrosHorarioDto extends PaginacionQueryDto {
  funcionario: string
  asignacion: string
  estado: string
  idunidadOrganizacional: string
  @Transform(({ value }) => (value ? value.split(',') : null))
  idhorario: Array<string>
}
