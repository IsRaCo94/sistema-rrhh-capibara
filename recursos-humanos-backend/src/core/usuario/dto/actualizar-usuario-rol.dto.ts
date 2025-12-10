import {
  CorreoLista,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  ValidateIf,
  IsNumberString,
  IsString,
} from '../../../common/validation'
import { CrearUsuarioDto } from './crear-usuario.dto'
export class ActualizarUsuarioRolDto extends CrearUsuarioDto {
  @IsNotEmpty()
  @IsString()
  idDepartamento?: string

  @IsNotEmpty()
  @IsEmail()
  @CorreoLista()
  @ValidateIf((o) => !o.roles)
  correoElectronicoInstitucional: string

  @IsNotEmpty()
  roles: Array<string>

  @IsOptional()
  @IsNumberString()
  idAsignacionPuesto?: string
}
