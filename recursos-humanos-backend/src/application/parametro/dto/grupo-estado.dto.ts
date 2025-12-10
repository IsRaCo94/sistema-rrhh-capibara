import { IsNotEmpty, IsString, Length } from '../../../common/validation'

export class ParamGrupoEstadoDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 15)
  grupo: string
  @IsString()
  @IsNotEmpty()
  @Length(2, 30)
  estado: string
}
