import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class ZKTecoDto {
  @IsString()
  @IsNotEmpty()
  ip: string

  @IsNumber()
  @IsNotEmpty()
  puerto: number

  @IsNumber()
  @IsNotEmpty()
  password: number
}

export class ZKTecoHuellaDto {
  @IsString()
  @IsNotEmpty()
  ip: string

  @IsNumber()
  @IsNotEmpty()
  puerto: number

  @IsNumber()
  @IsNotEmpty()
  password: number

  @IsNumber()
  @IsNotEmpty()
  idUsuario: number
}

export class AsistenciaDto {
  @IsString()
  @IsNotEmpty()
  ip: string

  @IsNumber()
  @IsNotEmpty()
  puerto: number

  @IsNumber()
  @IsNotEmpty()
  password: number

  @IsNotEmpty()
  idUsuarios: string[]

  @IsNumber()
  @IsOptional()
  fecha?: string
}

export class UsuarioDto {
  @IsNumber()
  @IsNotEmpty()
  id: number

  @IsString()
  @IsNotEmpty()
  nombre: string
}
