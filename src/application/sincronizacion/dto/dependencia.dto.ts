import { ApiProperty } from '@nestjs/swagger'
import { PuestoDto } from './puesto.dto'

export class DependenciaDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  sigla: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  estado: string

  @ApiProperty({ type: [DependenciaDto], required: false })
  dependencias?: DependenciaDto[]

  @ApiProperty({ type: [PuestoDto], required: false })
  puestos?: PuestoDto[]

  @ApiProperty()
  color: string

  @ApiProperty()
  padre: DependenciaDto

  @ApiProperty()
  idRegional: string

  @ApiProperty()
  nombreRegional: string
}

export class DependenciaVistaDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  sigla: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  estado: string

  @ApiProperty()
  idOrganigrama: string

  @ApiProperty({ type: [DependenciaDto] })
  dependencias: DependenciaDto[]

  @ApiProperty({ required: false })
  color?: string

  @ApiProperty({ required: false })
  permisoAgregar?: boolean

  @ApiProperty({ required: false })
  permisoEditar?: boolean

  @ApiProperty({ required: false })
  permisoActualizarEstado?: boolean

  @ApiProperty({ required: false })
  padre?: { id: string; sigla: string; nombre: string }

  @ApiProperty({ required: false })
  idRegional?: string

  @ApiProperty({ required: false })
  nombreRegional?: string
}
