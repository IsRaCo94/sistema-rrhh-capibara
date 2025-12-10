import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { IsString, IsOptional, IsArray } from '../../../common/validation'

export class FiltroRespaldosSalidaDto extends PaginacionQueryDto {
  @IsOptional()
  @IsArray()
  idsFuncionarios?: string[]

  @IsOptional()
  @IsString()
  cite?: string

  @IsOptional()
  @IsString()
  fechaInicio?: string

  @IsOptional()
  @IsString()
  fechaFin?: string

  @IsOptional()
  @IsString()
  fechaDocumento?: string
}
