import { IsNotEmpty, IsString } from 'class-validator'

export class ParametrosUnidadesDto {
  @IsNotEmpty()
  @IsString()
  id: string
}
