import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'src/common/validation'

export class CrearGestionDto {
  @ApiProperty({
    description: 'Version a actualizar',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  version?: number
  @ApiProperty({
    description: 'Gestion a crear',
    example: '2024',
  })
  @IsNotEmpty()
  @IsNumberString()
  @MinLength(4)
  @MaxLength(4)
  periodo: string

  @ApiProperty({
    description: 'TIPO ENTIDAD',
    example: 'NACIONAL',
  })
  @IsNotEmpty()
  @IsString()
  tipo: string
}
