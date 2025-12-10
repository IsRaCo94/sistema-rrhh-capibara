import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  IsNumberString,
  IsOptional,
  IsString,
} from '../../../common/validation'

export class FiltroPuestoEventual extends PaginacionQueryDto {
  @IsOptional()
  @IsString()
  personal?: string

  @IsOptional()
  @IsString()
  puesto?: string

  @IsOptional()
  @IsString()
  unidadOrganizacional?: string

  @IsOptional()
  @IsString()
  tipo?: string

  @IsOptional()
  @IsNumberString()
  haberMensual?: number
}
