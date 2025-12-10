import { IsNotEmpty, IsString } from '../../../common/validation/index'

export class FechaCorteDto {
  @IsNotEmpty()
  @IsString()
  fechaInicial: string

  @IsNotEmpty()
  @IsString()
  fechaFinal: string
}
