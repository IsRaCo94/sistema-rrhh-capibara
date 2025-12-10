import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsString } from '../../../common/validation'

export class PermisoEspecialDto {
  @ApiProperty({
    description: 'Id permiso',
    example: '1',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  id?: string

  @ApiProperty({
    description: 'Id unidad organizacional',
  })
  @IsNotEmpty()
  idUnidadOrg: string

  @ApiProperty({
    description: 'Tipos de permisos',
    example: '[1,2,3,4]',
  })
  @IsNotEmpty()
  tipoPermisos: string[]

  @IsNotEmpty()
  areas: string[]

  @ApiProperty({
    description: 'Rol para el flujo PARA',
  })
  @IsNotEmpty()
  idRolPara: string

  @ApiProperty({
    description: 'Rol para el flujo Vía',
    example: '1',
  })
  @IsOptional()
  @IsString()
  idRolVia: string

  @IsOptional()
  @IsString()
  estado: string
}
