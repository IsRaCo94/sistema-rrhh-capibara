import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsBoolean,
  IsOptional,
} from '../../../common/validation'
import { IsArray, IsObject } from 'class-validator'

export class ActualizarTipoPermisoDto {
  @ApiProperty({ description: 'Sigla del tipo de permiso' })
  @IsNotEmpty()
  @IsString()
  sigla: string

  @ApiProperty({ description: 'Nombre del tipo de permiso' })
  @IsNotEmpty()
  @IsString()
  nombre: string

  @ApiProperty({ description: 'Cantidad de tipos de permiso' })
  @IsOptional()
  @IsNumber()
  cantidad: number | null

  @ApiProperty({
    description: 'Especifica si el permiso tiene goce de haberes',
  })
  @IsOptional()
  @IsBoolean()
  conGoceHaberes: boolean

  @ApiProperty({
    description: 'Grupo al cual pertenece el solicitud.',
  })
  @IsNotEmpty()
  @IsString()
  grupo: string

  @ApiProperty({ description: 'Tiempo de regularizacion de la solicitud.' })
  @IsNotEmpty()
  @IsNumber()
  tiempoRegularizacion: number

  @ApiProperty({
    description:
      'Unidad de medida del tiempo de regularizacion de tipo de solicitud.',
  })
  @IsNotEmpty()
  @IsString()
  unidadMedidaTiempoRegularizacion: string

  @ApiProperty({ description: 'id del estado' })
  estado?: string

  @ApiProperty({ description: 'La solicitud contiene una compensacion' })
  @IsOptional()
  @IsBoolean()
  compensable: boolean

  @ApiProperty({ description: 'La solicitud contiene una observacion' })
  @IsOptional()
  @IsBoolean()
  observacion: boolean

  @ApiProperty({ description: 'La solicitud es tipo omision' })
  @IsOptional()
  @IsBoolean()
  esOmision: boolean

  @ApiProperty({ description: 'El permiso estará dentro de la fecha de corte' })
  @IsOptional()
  @IsBoolean()
  estaDentrofechaCorte: boolean

  @ApiProperty({ description: 'El saldo del permiso es editable' })
  @IsOptional()
  @IsBoolean()
  esVistaSaldo: boolean
}

export class ActualizarPermisoDto {
  @IsObject()
  tipoPermiso: ActualizarTipoPermisoDto

  @ApiProperty({ description: 'Justificaciones del permiso' })
  @IsOptional()
  @IsArray()
  justificaciones: string[]
}
