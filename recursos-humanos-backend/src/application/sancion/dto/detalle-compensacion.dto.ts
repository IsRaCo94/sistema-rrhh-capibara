import { ApiProperty } from '@nestjs/swagger'

export class DetalleCompensacionDto {
  @ApiProperty({ example: '35' })
  idCompensacion: string

  @ApiProperty({ example: '2023-02-20' })
  fechaCompensacion: Date

  @ApiProperty({ example: '08:30' })
  horaInicio: string

  @ApiProperty({ example: '08:30' })
  horaInicioMarcado: string

  @ApiProperty({ example: '08:30' })
  horaFin: string

  @ApiProperty({ example: '08:30' })
  horaFinMarcado: string

  @ApiProperty({ example: 'ACTIVO' })
  minutosDeAtraso: number

  @ApiProperty({ example: 'ACTIVO' })
  estado: string
  @ApiProperty({ example: 'MN' })
  marcacionInicio: string
  @ApiProperty({ example: 'MN' })
  marcacionFin: string
}
