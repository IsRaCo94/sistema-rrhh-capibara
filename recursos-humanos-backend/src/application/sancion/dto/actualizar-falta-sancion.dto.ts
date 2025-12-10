import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
} from '../../../common/validation/index'

export class ActualizarFaltaSancionDto {
  @IsString()
  codigoRip: string

  @IsString()
  codigoFalta: string

  @IsString()
  codigoSancion: string

  @IsBoolean()
  registroAutomatico: boolean

  @IsString()
  concepto: string

  @IsString()
  resumen: string

  @IsString()
  descripcion: string

  @IsBoolean()
  procesoAdministrativoInterno: boolean

  @IsBoolean()
  aplicaReincidencia: boolean

  @IsNumber()
  @IsOptional()
  cantidadReincidencia: number

  @IsOptional()
  @IsBoolean()
  reincidenciaContinua: boolean

  @IsBoolean()
  aplicaTiempo: boolean

  @IsString()
  @IsOptional()
  tiempoDesde: string

  @IsString()
  @IsOptional()
  tiempoHasta: string

  @IsString()
  @IsOptional()
  unidadTiempo: string

  @IsNumberString()
  sancionCantidad: string

  @IsString()
  unidadSancion: string

  @IsBoolean()
  incidenciaMes: boolean

  @IsBoolean()
  incidenciaGestion: boolean

  @IsBoolean()
  porCadaDiaInasistencia: boolean

  @IsBoolean()
  sancionPorSeparado: boolean

  @IsBoolean()
  memorandum: boolean

  @IsArray()
  tiposFuncionarios: string[]

  @IsOptional()
  @IsString()
  estado?: string
}
