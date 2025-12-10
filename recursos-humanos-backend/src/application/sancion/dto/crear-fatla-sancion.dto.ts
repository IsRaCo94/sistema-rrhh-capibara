import {
  IsArray,
  IsBoolean,
  IsNumberString,
  IsOptional,
  IsString,
  IsNumber,
} from '../../../common/validation/index'

export class CrearFaltaSancionDto {
  @IsString()
  codigoRip: string

  @IsString()
  codigoFalta: string

  @IsString()
  codigoSancion: string

  @IsBoolean()
  registroAutomatico: boolean

  @IsString()
  @IsOptional()
  concepto: string | null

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
  cantidadReincidencia: number | null

  @IsOptional()
  reincidenciaContinua?: boolean

  @IsBoolean()
  aplicaTiempo: boolean

  @IsString()
  @IsOptional()
  tiempoDesde: string

  @IsString()
  @IsOptional()
  tiempoHasta: string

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
}
