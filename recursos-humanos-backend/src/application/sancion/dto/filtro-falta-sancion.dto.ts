import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class filtroFaltaSancion extends PaginacionQueryDto {
  readonly filtroCodigoRip: string
  readonly filtroFalta: string
  readonly filtroSancion: string
  readonly filtroAutoRegistrado: string
  readonly filtroDescripcion: string
  readonly filtroConcepto: string
  readonly filtroAplicabilidad: string
}
