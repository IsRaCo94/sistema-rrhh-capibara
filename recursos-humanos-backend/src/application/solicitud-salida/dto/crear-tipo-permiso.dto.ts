import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsNumber, IsString } from '../../../common/validation'
import { IsArray, IsObject, IsOptional } from 'class-validator'

export class CrearTipoPermisoDto {
  @IsOptional()
  @IsNumber()
  cantidad: number | null

  @ApiProperty({ description: 'Sigla del tipo de permiso' })
  @IsNotEmpty()
  @IsString()
  sigla: string

  @ApiProperty({ description: 'Nombre del tipo de permiso' })
  @IsNotEmpty()
  @IsString()
  nombre: string

  @ApiProperty({ description: 'id del estado' })
  estado?: string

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

  compensable: boolean
  motivo: boolean
  lugar: boolean
  adjunto: boolean
  unidoVacacion: boolean
  unidoFeriado: boolean
  observacion: boolean
  esOmision: boolean
  estaDentrofechaCorte: boolean
  esVistaSaldo: boolean
}

export class CrearPermisoDto {
  @IsObject()
  tipoPermiso: CrearTipoPermisoDto

  @ApiProperty({ description: 'Justificaciones del permiso' })
  @IsOptional()
  @IsArray()
  justificaciones: string[]
}
