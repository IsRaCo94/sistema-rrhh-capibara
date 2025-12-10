import { ApiProperty } from '@nestjs/swagger'
import {
  IsBoolean,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  MaxLength,
  MinLength,
} from 'src/common/validation'

export class ClonarGestionDto {
  @ApiProperty({
    description: 'Gestion a clonar',
    example: '2024',
  })
  @IsNotEmpty()
  @IsNumberString()
  @MinLength(4)
  @MaxLength(4)
  periodo: string

  @ApiProperty({
    description: 'Opción a clonar todo',
    example: true,
  })
  @IsNotEmpty()
  @IsBoolean()
  clonarTodo: boolean

  @ApiProperty({
    description: 'Opción a clonar organigrama',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  clonarOrganigrama?: boolean

  @ApiProperty({
    description: 'Opción a clonar escala salarial',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  clonarEscalaSalarial?: boolean

  @ApiProperty({
    description: 'Opción a clonar puestos',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  clonarPuestos?: boolean
}
