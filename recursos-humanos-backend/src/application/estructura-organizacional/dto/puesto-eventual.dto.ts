import { IsNotEmpty, IsNumber, IsString, Min } from '../../../common/validation'

export class CrearPuestoEventualDto {
  @IsNotEmpty()
  @IsString()
  nombre: string
  @IsNotEmpty()
  @IsString()
  tipoPuesto: string
  @IsNotEmpty()
  @IsString()
  idUnidadOrganizacional: string
  @IsNotEmpty()
  @IsString()
  idEscalaSalarial: string

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  cantidad: number
}
