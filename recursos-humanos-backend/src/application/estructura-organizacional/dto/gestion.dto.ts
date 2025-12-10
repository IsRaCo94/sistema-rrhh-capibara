import {
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from '../../../common/validation'
import { ApiProperty } from '@nestjs/swagger'

export class GestionDto {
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
    description: 'Version de la gestion',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  version: number

  @ApiProperty({
    description: 'TIPO ENTIDAD',
    example: 'NACIONAL',
  })
  @IsNotEmpty()
  @IsString()
  tipo: string

  @ApiProperty({
    description: 'id gestion',
    example: '1',
  })
  @IsOptional()
  @IsString()
  id: string
}
