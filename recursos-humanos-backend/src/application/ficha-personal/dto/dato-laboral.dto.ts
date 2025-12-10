import { IsOptional } from '../../../common/validation'
import { TiposFuncionario } from '../../../common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class CrearEditarDatoLaboralDto {
  @IsOptional()
  fechaIngreso: Date | undefined

  tipoFuncionario: TiposFuncionario

  @IsOptional()
  nroPrograma?: number

  @IsOptional()
  nroContrato?: string

  @IsOptional()
  nroItem?: number

  @IsOptional()
  fechaDesvinculacion: Date | undefined

  cargo: string

  @IsOptional()
  tipoMovimiento: string

  @IsOptional()
  fechaDocumento: Date

  @IsOptional()
  nroDocumento: string

  @IsOptional()
  unidadOrganizacional: string

  @IsOptional()
  idFichaPersonal: string

  @IsOptional()
  estado?: string

  @IsOptional()
  adjuntoEliminado?: string

  @IsOptional()
  esPuestoAnterior?: string
}

export class filtroDatoLaboralDto extends PaginacionQueryDto {
  @IsOptional()
  Estado?: string
}
