import { TiposAdicionalesAsignacionPuesto } from '../../../common/constants'
import { IsArray, IsNotEmpty } from '../../../common/validation'

export class TiposAsignacionFiltro {
  @IsNotEmpty()
  @IsArray()
  tiposAsignacion: TiposAdicionalesAsignacionPuesto[]
}
