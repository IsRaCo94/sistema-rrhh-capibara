import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'

export class FiltrosUnidadesOrganizacionalesDto extends PaginacionQueryDto {
  estado?: string

  ocultarPadre?: string

  idRegional?: string

  nivel?: string
}
