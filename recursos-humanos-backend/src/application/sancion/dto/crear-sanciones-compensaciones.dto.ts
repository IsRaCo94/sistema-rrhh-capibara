import { ApiProperty } from '@nestjs/swagger'
import { IsNumberString } from 'class-validator'
import { IsNotEmpty } from '../../../common/validation'

export class CrearSancionCompensacionDto {
  @ApiProperty({ example: '35' })
  @IsNotEmpty()
  @IsNumberString()
  idSancion: string

  @ApiProperty({ example: '56' })
  @IsNotEmpty()
  @IsNumberString()
  idCompensacion: string
}
