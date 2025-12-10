import { ApiProperty } from '@nestjs/swagger'
import { IsString } from '../../../common/validation'

export class BandejaBiometricosDto {
  @ApiProperty({ example: '51' })
  @IsString()
  id: string

  @ApiProperty({ example: 'COD-1' })
  @IsString()
  nombre: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  url: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  modelo: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  fechaInicial: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  usuario: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  contrasenia: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  latitud: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  longitud: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  descripcion: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  tipoDispositivo: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  tipoDispositivoDescripcion: string
  @ApiProperty({ example: 'COD-1' })
  @IsString()
  estado: string
}
