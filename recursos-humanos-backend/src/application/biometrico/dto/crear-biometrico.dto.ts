import {
  IsString,
  IsNotEmpty,
  IsValidURL,
  IsOptional,
  IsNumber,
} from './../../../common/validation/index'

export class CrearBiometricoDto {
  @IsNotEmpty()
  @IsString()
  nombre: string

  @IsNotEmpty()
  @IsValidURL()
  url: string

  @IsNotEmpty()
  @IsNumber()
  puerto: number

  @IsNotEmpty()
  @IsString()
  tipo: string

  @IsNotEmpty()
  @IsString()
  modelo: string

  @IsOptional()
  @IsString()
  usuario: string

  @IsNotEmpty()
  @IsString()
  contrasenia: string

  @IsNotEmpty()
  @IsString()
  ubicacion: string
}
