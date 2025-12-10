import { ApiProperty } from '@nestjs/swagger'

export class DetalleAsistenciaDto {
  @ApiProperty({ example: '35' })
  idAsistencia: string

  @ApiProperty({ example: '2023-02-20' })
  fecha: string

  @ApiProperty({ example: '08:36:00' })
  entradaPrimerPeriodo: string | null

  @ApiProperty({ example: '12:36:00' })
  salidaPrimerPeriodo: string | null

  @ApiProperty({ example: '14:37:00' })
  entradaSegundoPeriodo: string | null

  @ApiProperty({ example: '18:40:00' })
  salidaSegundoPeriodo: string | null

  @ApiProperty({ example: 'Pasó la Hora de Entrada' })
  observacionSalidaPrimerPeriodo: string | null

  @ApiProperty({ example: 'Pasó la Hora de Entrada' })
  observacionSalidaSegundoPeriodo: string | null

  @ApiProperty({ example: '3' })
  minutosDeAtrasoPrimerPeriodo: number

  @ApiProperty({ example: '6' })
  minutosDeAtrasoSegundoPeriodo: number

  @ApiProperty({ example: '4' })
  minutosSalidaTempranaPrimerPeriodo: number

  @ApiProperty({ example: '2' })
  minutosSalidaTempranaSegundoPeriodo: number

  @ApiProperty({ example: 'Martes' })
  dia: string | null

  @ApiProperty({ example: 'ACTIVO' })
  estado: string
}
