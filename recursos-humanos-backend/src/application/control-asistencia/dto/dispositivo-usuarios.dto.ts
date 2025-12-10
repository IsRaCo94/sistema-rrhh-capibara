import { IsNotEmpty, IsString } from '../../../common/validation'

export class DispositivoUsuarioDto {
  @IsNotEmpty()
  @IsString()
  idDipositivo: string

  @IsNotEmpty()
  @IsString()
  idUsuario: string
}
