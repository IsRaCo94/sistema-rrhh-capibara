import { IsString } from '../../../common/validation'

export class FiltrosJustificacionDto {
  @IsString()
  readonly tipoPermiso: string
}
