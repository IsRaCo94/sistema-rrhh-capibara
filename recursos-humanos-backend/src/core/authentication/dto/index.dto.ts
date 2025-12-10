import { IsBoolean } from 'class-validator'
import { criterioDuracion } from '../../../common/constants/generacion.token.rol'
import { IsNotEmpty, IsNumber, IsString } from '../../../common/validation'

export class CambioRolDto {
  @IsString()
  @IsNotEmpty()
  idRol: string
}

export class TokenDto {
  @IsString()
  @IsNotEmpty()
  token: string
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

export enum StatusTokensProcesados {
  CREATE = 'CREADO',
  ACTIVE = 'ACTIVO',
  INACTIVE = 'INACTIVO',
  PENDING = 'PENDIENTE',
}

export enum AccionesTokensProcesados {
  REFRESH = 'REFRESH',
  GENERARDO = 'GENERADO',
}
