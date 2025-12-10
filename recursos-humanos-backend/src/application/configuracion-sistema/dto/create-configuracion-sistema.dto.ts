import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty } from '../../../common/validation'

export class CreateConfiguracionSistemaDto {
  @ApiProperty()
  @IsNotEmpty()
  definicion: string
  @ApiProperty()
  @IsNotEmpty()
  config1: string
  @ApiProperty()
  @IsNotEmpty()
  config2: string
  @ApiProperty()
  @IsNotEmpty()
  config3: string
  @ApiProperty()
  @IsNotEmpty()
  config4: string
  @ApiProperty()
  @IsNotEmpty()
  config5: string
  @ApiProperty()
  descripcion: string

  @IsNotEmpty()
  @ApiProperty()
  configuracionDefault: string
}
