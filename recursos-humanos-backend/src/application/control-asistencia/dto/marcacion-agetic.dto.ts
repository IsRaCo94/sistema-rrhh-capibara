import { IsNotEmpty, IsString } from '../../../common/validation'

export class MarcacionAgeticDto {
  @IsNotEmpty()
  @IsString()
  dispositivo: string

  @IsNotEmpty()
  @IsString()
  reg_id: number

  @IsNotEmpty()
  @IsString()
  personal_id: number

  @IsNotEmpty()
  @IsString()
  fecha: string

  @IsNotEmpty()
  @IsString()
  hora: string

  @IsNotEmpty()
  @IsString()
  tipo: number

  @IsNotEmpty()
  @IsString()
  usuario: number
}
