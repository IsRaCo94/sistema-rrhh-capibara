import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsBoolean,
} from '../../../common/validation'

dayjs.extend(utc)

export class CrearEditarRespaldoSalidaDto {
  @IsNotEmpty()
  @IsString()
  idJustificacion: string

  @IsNotEmpty()
  @Transform(({ value }) => JSON.parse(value))
  idFuncionarios: Array<string>

  @IsNotEmpty()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @IsString()
  cite: string

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsString()
  fechaDocumento: Date

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @IsNotEmpty()
  @IsString()
  horaInicio: string

  @IsNotEmpty()
  @IsString()
  diaCompleto: string

  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  fechaFin: Date

  @IsNotEmpty()
  @IsString()
  horaFin: string

  @IsOptional()
  @IsString()
  estado?: string

  @IsOptional()
  @IsString()
  observacion: string

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  seleccionTodos: boolean

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  esPagoRefrigerio?: boolean

  get getDiaCompleto(): boolean {
    return this.diaCompleto === 'true' ? true : false
  }
}
