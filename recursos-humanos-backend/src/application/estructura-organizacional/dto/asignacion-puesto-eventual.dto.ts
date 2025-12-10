import { IsString } from '../../../common/validation'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { PuestoEventual } from '../entity'
import { IsOptional } from 'class-validator'

export class AsignarPuestoEventualDto {
  @IsString()
  idPuestoEventual: string
  @IsString()
  idUsuario: string

  @IsOptional()
  fechaInicio?: Date

  @IsOptional()
  fechaFin?: Date
}

export class AsignacionPuestoEventualDto {
  @IsString()
  tipoAsignacion: string

  usuario: Usuario

  puesto: PuestoEventual

  idUnidadComision?: string | null
  idUsuarioRol?: string | null
}
