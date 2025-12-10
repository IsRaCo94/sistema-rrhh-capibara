import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class FiltrosUnidadesOrganizacionalesDto extends PaginacionQueryDto {
  estado?: string

  ocultarPadre?: string

  idRegional?: string
}
