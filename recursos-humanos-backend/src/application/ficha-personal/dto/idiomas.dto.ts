import { ApiProperty } from '@nestjs/swagger'
import { IsOptional } from '../../../common/validation'
import { CrearEditarEstudioAcademicoDto } from './estudios-academicos.dto'
import { Transform } from 'class-transformer'

export class CrearIdiomasDto extends CrearEditarEstudioAcademicoDto {
  @ApiProperty({ description: 'Nivel del estudio' })
  @Transform(({ value }) => value?.trim())
  @IsOptional()
  nivel: string
}
