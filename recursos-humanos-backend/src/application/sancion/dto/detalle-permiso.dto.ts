import { ApiProperty } from '@nestjs/swagger'

export class DetallePermisoDto {
  @ApiProperty({ example: '35' })
  idPermiso: string

  @ApiProperty({ example: '2023-02-20' })
  fechaPermiso: Date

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
}
