import { IsBoolean } from 'class-validator'
import {
  IsString,
  IsNumber,
  IsOptional,
  IsNotEmpty,
  IsNumberString,
} from '../../../common/validation'

export class CrearSancionDto {
  @IsNotEmpty()
  @IsNumberString()
  idFaltaSancion: string

  @IsNotEmpty()
  @IsNumberString()
  idUsuario: string

  @IsOptional()
  @IsNumber()
  tiempoIncumplido: number

  @IsOptional()
  @IsNumber()
  sancionDias?: number

  @IsOptional()
  @IsString()
  observacion: string

  @IsOptional()
  @IsString()
  idAsistencia: string

  @IsOptional()
  @IsString()
  periodoFalta: string

  @IsOptional()
  @IsBoolean()
  diaCompleto: boolean

  @IsOptional()
  @IsString()
  fechaDeFalta: string
}

export class CrearSancionMasivoDto {
  @IsNotEmpty()
  idFaltaSancion: string[]

  @IsNotEmpty()
  idUsuario: string[]

  @IsOptional()
  @IsNumber()
  tiempoIncumplido: number

  @IsOptional()
  @IsNumber()
  sancionDias?: number

  @IsOptional()
  @IsString()
  observacion: string
}
