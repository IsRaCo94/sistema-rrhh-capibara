import {
  NroRegistroProfesional,
  IsNotEmpty,
  IsDateString,
  IsNumberString,
} from '../../../common/validation'
import { PersonalDto } from './personal.dto'
import { IsOptional } from 'class-validator'

export class PersonalItem extends PersonalDto {
  @NroRegistroProfesional()
  @IsNotEmpty()
  nroRegistroProfesional: string

  @IsDateString()
  @IsNotEmpty()
  fechaAsignacionItem: Date

  @IsNumberString()
  @IsOptional()
  idAsignacionPuesto: string
}
