import {
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

export class FiltrosBiometricosUsuarioDto extends PaginacionQueryDto {
  @IsNumberString()
  @IsNotEmpty()
  @ValidateIf((value) => value !== undefined)
  id: string

  @IsString()
  @IsOptional()
  tipo: string
}
