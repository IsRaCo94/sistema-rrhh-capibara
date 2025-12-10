import { IsNumber } from 'class-validator'
import { IsNotEmpty, IsString, IsOptional } from '../../../common/validation'

export class CrearCitesDto {
  @IsNotEmpty()
  @IsString()
  cite: string

  @IsNotEmpty()
  @IsString()
  tipo: string

  @IsNotEmpty()
  @IsNumber()
  gestion: number
}

export class ActualizarCitesDto {
  @IsOptional()
  @IsString()
  cite: string

  @IsOptional()
  @IsString()
  tipo: string

  @IsOptional()
  @IsNumber()
  gestion: number
}
