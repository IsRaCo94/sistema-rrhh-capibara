import { ApiProperty } from '@nestjs/swagger'
import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsUrl,
} from '../../../common/validation'

export class DatosDocumentoAprobacionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsUrl()
  link: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  estadoProceso: string

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  finalizado: boolean
}
