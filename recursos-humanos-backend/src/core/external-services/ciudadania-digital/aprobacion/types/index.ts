export interface IAprobacionResponse {
  finalizado: boolean
  estadoProceso: string
  link: string
}

import { IsString } from 'class-validator'

export class IAprobacionRequestDto {
  @IsString()
  tipoDocumento: string

  @IsString()
  documento: string

  @IsString()
  hashDocumento: string

  @IsString()
  idTramite: string

  @IsString()
  descripcion: string

  @IsString()
  token: string
}
