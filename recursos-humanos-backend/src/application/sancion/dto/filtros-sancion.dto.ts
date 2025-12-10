import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class FiltrosSancionDto extends PaginacionQueryDto {
  idFechaCorte: string
  idUsuario: string
  gestion: string

  idsFechaCorte: string[]
}
