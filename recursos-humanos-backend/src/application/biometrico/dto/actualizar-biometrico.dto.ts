import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsValidURL,
  IsNumber,
} from '../../../common/validation'

export class ActualizarBiometricoDto {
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

  @IsNotEmpty()
  @IsString()
  ubicacion: string

  @IsOptional()
  @IsString()
  estado: string

  @IsOptional()
  @IsString()
  usuario: string
}

export class BiometricoDto {
  @IsNotEmpty()
  @IsString()
  id: string

  @IsNotEmpty()
  @IsString()
  nombre: string

  @IsNotEmpty()
  @IsString()
  url: string

  @IsNotEmpty()
  @IsString()
  puerto: number

  @IsNotEmpty()
  @IsString()
  modelo: string

  @IsNotEmpty()
  @IsString()
  ubicacion: string

  @IsOptional()
  @IsString()
  estado: string

  @IsOptional()
  esRegistrado?: boolean
}
