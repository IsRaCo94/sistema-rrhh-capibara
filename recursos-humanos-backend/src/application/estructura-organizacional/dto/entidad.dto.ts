import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, MaxLength, MinLength } from '../../../common/validation'
import { Entidad } from '../entity'

export class EntidadDto {
  @IsNotEmpty()
  id: string
  @ApiProperty({
    description: 'Nombre de la Entidad',
    example:
      'AGENCIA DE GOBIERNO ELECTRONICO Y TECNOLOGIAS DE INFORMACION Y COMUNICACION',
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  nombre: string

  @ApiProperty({
    description: 'sigla de la Entidad',
    example: 'AGETIC',
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(20)
  sigla: string

  @ApiProperty({
    description: 'Nit de la Entidad',
    example: '97123123',
  })
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(20)
  nit: string

  @ApiProperty({
    description: 'correo de la Entidad',
    example: 'agetic@agetic.gob.bo',
  })
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(30)
  correoElectronico: string

  @ApiProperty({
    description: 'telefono de la Entidad',
    example: '71231123',
  })
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(30)
  telefono: string

  @ApiProperty({
    description: 'Direccion de la Entidad',
    example:
      'Sopocachi Calle Pedro Salazar N° 631, esquina Andrés Muñoz. Edificio del Fondo Nacional de Desarrollo Regional (FNDR) Pisos 3, 4 y 5',
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(255)
  direccion: string

  @ApiProperty({
    description: 'codigo de la Entidad',
    example: '781',
  })
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(10)
  codigoEntidad: string

  @ApiProperty({
    description: 'Id del organigrama',
    example: '1',
  })
  idOrganigrama: string

  @ApiProperty({
    description: 'Codigo del organismo',
    example: '111',
  })
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(10)
  codigoOrganismo: string

  @ApiProperty({
    description: 'Nombre del organismo',
    example: 'TESORO GENERAL DE LA NACION',
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  organismo: string

  @ApiProperty({
    description: 'Codigo de la fuente',
    example: '41',
  })
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(10)
  codigoFuente: string

  @ApiProperty({
    description: 'Nombre de la fuente',
    example: 'TRANSFERENCIA T.G.N',
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  fuente: string

  @ApiProperty({
    description: 'Logo de la Entidad',
    example: 'nombre.png',
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(255)
  logo: string

  logoBase64?: string
}

export class EntidadLogoDto extends Entidad {
  logoBase64?: string
}
