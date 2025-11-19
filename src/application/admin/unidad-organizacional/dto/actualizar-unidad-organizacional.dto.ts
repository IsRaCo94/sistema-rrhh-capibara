import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  MaxLength,
  IsOptional,
  MinLength,
} from 'src/common/validation'

export class ActualizarUnidadOrganizacionalDto {
  @ApiProperty({
    description: 'ID de la unidad o area',
    example: '1',
    required: true,
  })
  id: string

  @ApiProperty({
    description: 'Nombre de la unidad o area',
    example: 'Unidad de transparencia',
    required: true,
  })
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(150)
  nombre: string

  @ApiProperty({
    description: 'Nombre de la unidad o area',
    example: 'Unidad de transparencia',
    required: true,
  })
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(15)
  sigla: string

  @ApiProperty({
    description: 'ID de la unidad o area de la que depende',
    example: '1',
  })
  @IsOptional()
  idOrganismoPadre?: string

  @ApiProperty({
    description: 'ID de la regional de la que depende',
    example: '1',
  })
  idRegional: string
  //Revisar implementacion de esto pues una unidad no puede cambiar su idGestion
  @ApiProperty({
    description: 'ID de la gestion',
    example: '1',
  })
  @IsNotEmpty()
  idGestion: string

  @ApiProperty({
    description: 'Id del nivel de la unidad',
    example: '1',
  })
  @IsNotEmpty()
  idNivel: string

  estado?: string

  mpath: string

  esUnidadRecursosHumanos: boolean
}
