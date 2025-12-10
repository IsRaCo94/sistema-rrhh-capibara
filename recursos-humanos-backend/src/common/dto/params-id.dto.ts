import { IsString } from 'class-validator'
import { IsNumberString } from '../validation'

export class ParamIdDto {
  @IsNumberString()
  id: string
}

export class QuerySolicitudSalidaDto {
  @IsString()
  esModificacion: string
}

export class nivelUnidad {
  @IsNumberString()
  nivel: string
}
