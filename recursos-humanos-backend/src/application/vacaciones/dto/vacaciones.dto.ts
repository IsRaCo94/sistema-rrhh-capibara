import { IsString } from 'class-validator'
import { IsDateYYYYMMDD, IsNotEmpty } from '../../../common/validation'

export class CalculoManualVacacionesDto {
  @IsNotEmpty()
  @IsDateYYYYMMDD()
  fecha: string

  @IsNotEmpty()
  @IsString()
  idUsuario: string
}
