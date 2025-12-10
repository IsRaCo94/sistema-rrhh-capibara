import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from '../../../common/validation'
import { IsBoolean, IsOptional } from 'class-validator'

export class CrearTipoJustificacionDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  id?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  sigla: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  descripcion: string

  esDescontableRefrigerio: boolean
  esEditable: boolean
  @ApiProperty({ description: 'id del estado' })
  estado?: string
}

export class ActualizarJustificacionDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  nombre: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  descripcion: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  sigla: string

  @ApiProperty({ description: 'es Descontable Refrigerio' })
  @IsOptional()
  @IsBoolean()
  esDescontableRefrigerio: boolean

  esEditable: boolean

  @ApiProperty({ description: 'id del estado' })
  estado?: string
}
