import { IsOptional } from 'class-validator'
import { CorreoLista, IsEmail, IsNotEmpty } from '../../../common/validation'

export class UsuarioDto {
  usuario?: string

  estado?: string

  contrasena?: string

  @IsNotEmpty()
  @IsEmail()
  @CorreoLista()
  correoElectronico: string

  ciudadaniaDigital?: boolean

  usuarioCreacion?: string
}

export class UsuarioActualizarDto {
  @IsOptional()
  usuario?: string

  @IsOptional()
  estado?: string

  @IsOptional()
  contrasena?: string

  @IsOptional()
  correoElectronico?: string

  @IsOptional()
  ciudadaniaDigital?: boolean

  @IsOptional()
  usuarioCreacion?: string
}
