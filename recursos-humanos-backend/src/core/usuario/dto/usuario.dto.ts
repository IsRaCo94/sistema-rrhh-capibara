import { OmitType } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsString } from '../../../common/validation'
import { PersonaDto } from './persona.dto'
export class UsuarioDto {
  @IsNotEmpty()
  usuario: string

  @IsNotEmpty()
  contrasena: string

  estado?: string

  persona: PersonaDto

  usuarioCreacion?: string
}

export class ParametrosBusquedaPersonaDto {
  @IsNotEmpty()
  @IsString()
  nroDocumento: string

  @IsOptional()
  @IsString()
  complemento?: string

  @IsNotEmpty()
  @IsString()
  fechaNacimiento: string
}

export class VerificarUsuarioSegipDto extends OmitType(PersonaDto, [
  'telefono',
  'genero',
  'correoElectronicoPersonal',
]) {}

export class VerificarUsuarioCiudadaniaDto extends OmitType(PersonaDto, [
  'telefono',
  'genero',
  'correoElectronicoPersonal',
  'nombres',
  'genero',
  'primerApellido',
  'segundoApellido',
]) {}
