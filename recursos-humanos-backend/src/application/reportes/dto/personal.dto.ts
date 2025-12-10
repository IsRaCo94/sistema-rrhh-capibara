import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { IsArray, IsNotEmpty, IsString } from '../../../common/validation'

export class FiltroListaReportePersona extends PaginacionQueryDto {}

export class FiltroReportePersonalDto {
  @IsNotEmpty()
  @IsString()
  genero: string

  @IsNotEmpty()
  @IsString()
  tipoFuncionario: string

  @IsNotEmpty()
  @IsArray()
  idsUnidadesOrganizacionales: string[]

  @IsNotEmpty()
  @IsString()
  tipoArchivo: 'pdf' | 'xlsx' | 'docx' | 'odt' | 'csv' | 'ods'
}

export interface DatosReportePersonal {
  nro: number
  foto: string
  formatoImagen: string
  nombreCompleto: string
  documento: string
  fechaNacimiento: string
  genero: string
  telefono: string
  correoPersonal: string
  correoInstitucional: string
  unidad: string
  tipoPersonal: string
}

export interface ReportePersonal {
  tituloReporte: string
  usuarioGenerador: string
  rolUsuarioGenerador: string
  fechaGeneracion: string
  genero: string
  tipoFuncionario: string
  registros: DatosReportePersonal[]
  logo: string
}
