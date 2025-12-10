import { Transform } from 'class-transformer'
import {
  IsString,
  IsOptional,
  MaxLength,
  MinLength,
} from '../../../common/validation'

export class ObservarSolicitudSalidaDto {
  @IsOptional()
  @Transform(({ value }) => (value ? value.trim() : undefined))
  @MaxLength(500)
  @MinLength(20)
  @IsString()
  observacion: string
}
