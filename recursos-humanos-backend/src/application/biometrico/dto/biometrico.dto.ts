import { IsString, IsBoolean } from 'class-validator'

export class BiometricoDto {
  @IsString()
  nombre: string

  @IsString()
  id: string

  @IsString()
  url: string

  puerto: number

  @IsString()
  tipo: string

  @IsString()
  modelo: string

  @IsString()
  usuario: string

  @IsString()
  contrasenia: string

  @IsString()
  ubicacion: string

  @IsString()
  online: string

  @IsBoolean()
  estaRegistradaHuella: boolean

  @IsBoolean()
  estaSincronizadoUsuario: boolean
}
