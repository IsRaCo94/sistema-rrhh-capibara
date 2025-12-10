import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from '../../../common/validation'
import { PersonalDto } from './personal.dto'

export class Consultor extends PersonalDto {
  @IsDateString()
  @IsNotEmpty()
  fechaInicio: Date

  @IsDateString()
  @IsOptional()
  fechaFin: Date

  @IsString()
  @IsOptional()
  cite: string
}
