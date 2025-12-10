import { Transform } from 'class-transformer'
import { Genero } from '../../../common/constants'
import {
  IsIn,
  IsEmail,
  CorreoLista,
  IsNotEmpty,
  IsString,
  NombreApellido,
  IsDateString,
  ValidateIf,
  IsUppercase,
  IsOptional,
} from '../../../common/validation'

export class PersonaDto {
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  @IsOptional()
  nroDocumento: string

  @IsOptional()
  @IsString()
  complemento?: string

  tipoDocumento?: string

  @IsNotEmpty()
  @NombreApellido()
  @IsUppercase()
  nombres: string

  @IsString()
  @ValidateIf((o) => !o.segundoApellido)
  @NombreApellido()
  @IsUppercase()
  primerApellido?: string

  @ValidateIf((o) => !o.primerApellido)
  @NombreApellido()
  @IsUppercase()
  segundoApellido?: string

  @IsDateString()
  fechaNacimiento?: Date | null

  telefono?: string

  @IsNotEmpty()
  @IsString()
  @IsIn([...Object.values(Genero)])
  genero?: string

  @IsEmail()
  @CorreoLista()
  @IsNotEmpty()
  correoElectronicoPersonal: string
}

export class PersonaDatosAdicionalesDto {
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  @IsOptional()
  nroDocumento: string

  telefono?: string

  @IsNotEmpty()
  @IsString()
  @IsIn([...Object.values(Genero)])
  genero?: string

  @IsEmail()
  @CorreoLista()
  @IsNotEmpty()
  correoElectronicoPersonal: string
}
