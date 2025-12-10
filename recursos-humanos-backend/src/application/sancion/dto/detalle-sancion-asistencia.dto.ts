import { ApiProperty } from '@nestjs/swagger'
import { IsNumberString } from 'class-validator'
import { IsNotEmpty } from '../../../common/validation'
import { DetalleAsistenciaDto } from './detalle-asistencia.dto'
import { DetallePermisoDto } from './detalle-permiso.dto'
import { DetalleCompensacionDto } from './detalle-compensacion.dto'

export class DetalleSancionAsistenciaDto {
  @ApiProperty({ example: '35' })
  idSancion: string

  @ApiProperty({ example: '35' })
  idFaltaSancion: string

  @ApiProperty({ example: '56' })
  @IsNotEmpty()
  @IsNumberString()
  idUsuario: string

  @ApiProperty({ example: '2' })
  idFechaCorte?: string

  @ApiProperty({ example: 'Art.45.I.a' })
  codigoRip: string

  @ApiProperty({ example: false })
  procesoAdministrativo: boolean

  @ApiProperty({ example: 'Leve' })
  codigoFalta?: string

  @ApiProperty({ example: 'Verbal' })
  codigoSancion?: string

  @ApiProperty({ example: 'Automatico/Manual' })
  origenRegistro?: string

  @ApiProperty({ example: '0.5' })
  sancionDias?: number | null

  @ApiProperty({ example: 'dias/minutos,etc' })
  unidadSancion?: string

  @ApiProperty({ example: 'true' })
  memorandum?: boolean

  @ApiProperty({ example: '21' })
  tiempoIncumplido?: number

  @ApiProperty({ example: 'Rango de minutos de atraso, 31-45 min.' })
  resumen?: string

  @ApiProperty({ example: 'Una descripción extensa de la Falta-Sanción.' })
  descripcion?: string

  @ApiProperty({ example: 'true' })
  aplicaReincidencia?: boolean

  @ApiProperty({ example: '5' })
  cantidadReincidencia?: number | null

  @ApiProperty({ example: 'true' })
  aplicaTiempo?: boolean

  @ApiProperty({ example: '30' })
  tiempoDesde?: number

  @ApiProperty({ example: '65' })
  tiempoHasta?: number

  @ApiProperty({ example: '0.5' })
  unidadTiempo?: string

  @ApiProperty({ example: '21' })
  observacion?: string

  @ApiProperty()
  detalleAsistencias?: DetalleAsistenciaDto[]

  @ApiProperty()
  detallePermisos?: DetallePermisoDto[]

  @ApiProperty()
  detalleCompensaciones: DetalleCompensacionDto[]
}
