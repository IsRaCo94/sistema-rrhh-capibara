import { IsOptional } from '../../../common/validation/index'
import { IsNotEmpty } from '../../../common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { IsString, Length } from 'class-validator'

export class EstadoDesigHoraDto {
  marcadoTodo: boolean
  seleccionados: string[]
  excluidos: string[]
  filtro: string
}

export class AsignacionHorarioDto {
  idOrganismosUsuarios: asignacionOrganismoUsuarioDto[]
  idHorario: string
  lunes: boolean
  martes: boolean
  miercole: boolean
  jueves: boolean
  viernes: boolean
  sabado: boolean
  domingo: boolean
  respaldo: string
  prioritario: number
  //obligatorios -los dias almenos 1
}
export class asignacionOrganismoUsuarioDto {
  idOrganismoUsuario: string
  idExcluidos: string[]
}

export class UsuarioSinAsignacion {
  idUsuario: string | undefined
  nombreUsuario: string | undefined
}
export class CreateAsignacionHorarioDto {
  @ApiProperty()
  @IsNotEmpty()
  lunes: boolean

  @ApiProperty()
  @IsNotEmpty()
  martes: boolean

  @ApiProperty()
  @IsNotEmpty()
  miercoles: boolean

  @ApiProperty()
  @IsNotEmpty()
  jueves: boolean

  @ApiProperty()
  @IsNotEmpty()
  viernes: boolean

  @ApiProperty()
  @IsNotEmpty()
  sabado: boolean

  @ApiProperty()
  @IsNotEmpty()
  domingo: boolean

  @IsNotEmpty()
  @ApiProperty()
  prioritario: number

  @ApiProperty()
  @IsNotEmpty()
  horarioid: string

  @ApiProperty()
  usuariosid: string[]

  @ApiProperty()
  usuariosExcluidos: string[]

  @ApiProperty()
  destinatarios: string[]

  @ApiProperty()
  areaid: any

  @IsOptional()
  @IsString()
  estado?: string
}

export class ParamGrupoDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 5)
  grupo: string
}
export class SeleccionMasivaDto {
  marcadoTodo: boolean
  seleccionados: string[]
  excluidos: string[]
  filtro: string
  estado?: string
}

export class UpdateAsignacionHorarioDto {
  @ApiProperty()
  lunes: boolean
  @ApiProperty()
  martes: boolean
  @ApiProperty()
  miercoles: boolean
  @ApiProperty()
  jueves: boolean
  @ApiProperty()
  viernes: boolean
  @ApiProperty()
  sabado: boolean
  @ApiProperty()
  domingo: boolean
  @ApiProperty()
  horarioid: string
  @ApiProperty()
  prioritario: number

  estado?: string
}

export class CrearAsignacionHorarioDto {
  lunes: boolean
  martes: boolean
  miercoles: boolean
  jueves: boolean
  viernes: boolean
  sabado: boolean
  domingo: boolean
  horarioid: string
  prioritario: number
}
