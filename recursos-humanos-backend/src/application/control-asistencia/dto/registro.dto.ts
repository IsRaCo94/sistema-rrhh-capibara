import { IsString, IsOptional } from '../../../common/validation'
export class UpdateRegistroDto {
  @IsOptional()
  @IsString()
  asistencia?: string

  @IsOptional()
  @IsString()
  marcacion?: string
}

export class CreateRegistroDto {
  @IsString()
  idAsistencia: string

  @IsString()
  idMarcacion: string
}
