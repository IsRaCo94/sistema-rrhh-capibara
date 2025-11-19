import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  MaxLength,
  MinLength,
} from '../../../../common/validation'

export class CrearUnidadOrganizacionalDto {
  @ApiProperty({
    description: 'Nombre del organismo a crear',
    example:
      'Agencia de Gobierno Electrónico y Tecnologías de Información y Comunicación',
    maxLength: 150,
  })
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(150)
  nombre: string

  @ApiProperty({
    description: 'Sigla del organismo a crear',
    example: 'AGECTIC',
    maxLength: 15,
  })
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(15)
  sigla: string

  @ApiProperty({
    description: 'Id del organismo padre',
    example: '1',
  })
  @IsNotEmpty()
  idOrganismoPadre: string

  @ApiProperty({
    description: 'Id de la regional a la que pertenece la unidad',
    example: '1',
  })
  @IsOptional()
  idRegional: string

  @ApiProperty({
    description: 'Id del nivel de la unidad',
    example: '1',
  })
  @IsNotEmpty()
  idNivel: string

  @ApiProperty({
    description: 'Id del organigrama al que pertenece la gestion',
    example: '1',
  })
  @IsNotEmpty()
  idGestion: string

  @ApiProperty({
    description: 'Activar como unidad de recusos humanos',
  })
  @ApiProperty({ description: 'Será una unidad de recursos humanos' })
  @IsBoolean()
  esUnidadRecursosHumanos: boolean
}

export class ValidacionesCrearActualizarOrganismoDto {
  nombre: string
  sigla: string
  idRegional: string
  idGestion?: string
  idOrganismoPadre?: string
  idNivel: string
  esUnidadRecursosHumanos: boolean
}
