import {
  IsEmail,
  IsNotEmpty,
  CorreoLista,
  ValidateNested,
  NombreUsuario,
  IsString,
} from '../../../common/validation'
import { PersonaDto } from './persona.dto'
import { Exclude, Transform, Type } from 'class-transformer'
import { ApiExtraModels } from '@nestjs/swagger'
import { Consultor } from './consultor.dto'
import { PersonalItem } from './personal-item.dto'

@ApiExtraModels(Consultor, PersonalItem)
export class CrearUsuarioDto {
  @IsNotEmpty()
  @Transform(({ value }) => value.toLowerCase())
  @NombreUsuario()
  nombreUsuario: string

  estado?: string

  @Exclude()
  contrasena?: string

  @IsNotEmpty()
  @IsEmail()
  @CorreoLista()
  correoElectronicoInstitucional: string

  @IsNotEmpty()
  @IsString()
  idDepartamento?: string

  @ValidateNested()
  @Transform(({ value }) => JSON.parse(value))
  @Type(() => PersonaDto)
  persona: PersonaDto

  ciudadaniaDigital?: boolean = false

  @IsNotEmpty()
  @Transform(({ value }) => JSON.parse(value))
  roles: Array<string>

  usuarioCreacion?: string
}
