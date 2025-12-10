import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsNotEmpty, IsString } from '../../../common/validation'
import { IsNumber } from 'class-validator'
import { criterioDuracion } from 'src/common/constants/generacion.token.rol'

export class CambioRolDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: '1' })
  idRol: string
}

export class TokenDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: '' })
  token: string
}

export class AuthDto {
  @ApiProperty({
    example: 'RECURSOS_HUMANOS',
    description: 'Usuario',
  })
  usuario: string

  @ApiProperty({
    example: 'MTIz',
    description: 'Contraseña',
  })
  contrasena: string
}

export class GeneraTokenRolDto {
  @IsString()
  @IsNotEmpty()
  criterio: criterioDuracion
  @IsNumber()
  @IsNotEmpty()
  cantidad: number
  @IsNumber()
  @IsNotEmpty()
  idrol: number
}

export class activarInactivarTokenDto {
  @IsNotEmpty()
  @IsBoolean()
  activar: boolean
}

export class ParamhashToken {
  @IsNotEmpty()
  @IsString()
  hash: string
}
