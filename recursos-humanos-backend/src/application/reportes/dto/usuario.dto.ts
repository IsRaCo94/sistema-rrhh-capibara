import { IsString } from 'class-validator'

export class UsuarioDto {
  @IsString()
  nombreUsuario: string

  @IsString()
  nombreCompleto: string

  @IsString()
  nroDocumento: string

  @IsString()
  nroItem: number

  @IsString()
  nombrePuesto: string

  @IsString()
  unidadOrganizacional: string
}
