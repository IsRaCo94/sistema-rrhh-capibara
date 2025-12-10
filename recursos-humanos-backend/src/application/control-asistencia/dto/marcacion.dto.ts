import { Transform } from 'class-transformer'
import {
  IsDateYYYYMMDD,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from '../../../common/validation'

export class MarcacionRangoFechasDto {
  @IsNotEmpty()
  @IsDateYYYYMMDD()
  fecha: string

  @IsOptional()
  @Transform(({ value }) => (value ? value : undefined))
  filtroIdsUsusarios?: string[]
}
export class MarcacionDto {
  @IsNotEmpty()
  @IsString()
  idUsuarioMarcacion: string

  @IsNotEmpty()
  @IsString()
  fecha: string

  @IsNotEmpty()
  @IsString()
  hora: string
}
export class CrearMarcacionDto {
  @IsNotEmpty()
  @IsString()
  idUsuarioMarcacion: string

  @IsNotEmpty()
  @IsString()
  idBiometrico: string

  @IsNotEmpty()
  @IsString()
  hora: string

  @IsNotEmpty()
  @IsString()
  fecha: string

  @IsNotEmpty()
  @IsString()
  estado: string

  @IsNotEmpty()
  @IsString()
  transaccion: string

  @IsNotEmpty()
  @IsString()
  usuarioCreacion: string

  @IsNotEmpty()
  @IsString()
  hash: string
}

export class MarcacionBiometricoAgeticDto {
  @IsNotEmpty()
  @IsString()
  hora: string

  @IsNotEmpty()
  @IsNumber()
  tipo: number

  @IsNotEmpty()
  @IsString()
  usuario: number

  @IsNotEmpty()
  @IsNumber()
  fecha: string

  @IsNotEmpty()
  @IsNumber()
  reg_id: number

  @IsNotEmpty()
  @IsNumber()
  personal_id: number

  @IsNotEmpty()
  @IsString()
  dispositivo: string
}

export class RespuestaMarcacionBiometricoAgeticDto {
  @IsNotEmpty()
  @IsString()
  finalizado: boolean

  @IsNotEmpty()
  @IsString()
  mensaje: string | null

  datos: MarcacionBiometricoAgeticDto[]
}
