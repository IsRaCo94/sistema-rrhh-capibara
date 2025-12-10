import { IsNumber } from 'class-validator'
import { IsNotEmpty, IsString, IsOptional } from '../../../common/validation'

export class CrearSaldoPermisoDto {
  @IsOptional()
  @IsNumber()
  totalDias: number

  @IsOptional()
  @IsNumber()
  totalHoras: number

  @IsOptional()
  @IsNumber()
  totalMinutos: number

  @IsOptional()
  @IsNumber()
  diasSaldo: number

  @IsOptional()
  @IsNumber()
  horasSaldo: number

  @IsOptional()
  @IsNumber()
  minutosSaldo: number

  @IsOptional()
  @IsNumber()
  gestion: number

  @IsNotEmpty()
  @IsString()
  idUsuario: string

  @IsNotEmpty()
  @IsString()
  idPermiso: string
}

export class ActualizarSaldoPermisoDto {
  @IsOptional()
  @IsNumber()
  totalDias: number

  @IsOptional()
  @IsNumber()
  totalHoras: number

  @IsOptional()
  @IsNumber()
  totalMinutos: number

  @IsOptional()
  @IsNumber()
  diasSaldo: number

  @IsOptional()
  @IsNumber()
  horasSaldo: number

  @IsOptional()
  @IsNumber()
  minutosSaldo: number

  @IsOptional()
  @IsNumber()
  gestion: number
}

export class CalculoSistemaDto {
  @IsNotEmpty()
  @IsString()
  idSaldo: string

  @IsNotEmpty()
  @IsString()
  fechaRespaldo: string
  @IsNotEmpty()
  @IsNumber()
  diasGestion: number

  @IsNotEmpty()
  @IsString()
  observacion: string

  @IsNotEmpty()
  @IsString()
  idUsuario: string

  @IsNotEmpty()
  @IsString()
  idPermiso: string
}
