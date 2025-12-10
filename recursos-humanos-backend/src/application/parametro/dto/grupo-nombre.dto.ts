import { IsNotEmpty, IsString, Length } from '../../../common/validation'

export class ParamGrupoNombreDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 15)
  grupo: string
  @IsString()
  @IsNotEmpty()
  nombre: string
}
