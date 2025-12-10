import { IsNumberString } from 'class-validator'
import { IsNotEmpty } from '../../../common/validation'

export class CrearSancionPermisoDto {
  @IsNotEmpty()
  @IsNumberString()
  idSancion: string

  @IsNotEmpty()
  @IsNumberString()
  idPermiso: string
}
