import { IsNotEmpty, IsString } from 'class-validator'

export class UsuarioDto {
  id_usuario_al_marcar: string
  usuario: string
}

export class UsuarioDtov2 {
  id_usuario_al_marcar: number
  usuario: string
}

export class UsuarioBiometricoDto {
  nombre: string
  uidDispositivo: number
  idUsuario: number
}

export class UsuarioDatoBiometricoDto {
  @IsString()
  @IsNotEmpty()
  url: string

  @IsString()
  @IsNotEmpty()
  puerto: string

  login: login
}

export class login {
  username: string
  password: string
}

export class UsuarioHuellaDto {
  @IsString()
  @IsNotEmpty()
  id_usuario_al_marcar: string

  @IsString()
  @IsNotEmpty()
  usuario: string

  @IsString()
  @IsNotEmpty()
  huella_imagen: string

  @IsString()
  @IsNotEmpty()
  huella_plantilla: string
}
