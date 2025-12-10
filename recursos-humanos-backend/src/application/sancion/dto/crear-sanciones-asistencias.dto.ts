import { IsNumberString } from 'class-validator'
import { IsNotEmpty } from '../../../common/validation'

export class CrearSancionAsistenciaDto {
  @IsNotEmpty()
  @IsNumberString()
  idSancion: string

  @IsNotEmpty()
  @IsNumberString()
  idAsistencia: string
}
