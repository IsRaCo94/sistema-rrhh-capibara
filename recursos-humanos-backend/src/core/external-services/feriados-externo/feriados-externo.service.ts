import { Injectable } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { ExternalServiceException } from '../../../common/exceptions/external-service.exception'
import { BaseExternalService } from '../../../common/base/base-external-service'
export interface feriadosNacionalesType {
  motivo: string[]
  _id: string
  fecha: string
  idDepartamento?: number
}
@Injectable()
export class FeriadosExternoService extends BaseExternalService {
  constructor(private readonly httpService: HttpService) {
    super(httpService)
  }

  async obtenerFeriadosNacionales(anio: string) {
    try {
      const respuesta = await this.httpService.get(`?anio=${anio}`).toPromise()
      const feriados: feriadosNacionalesType[] = respuesta?.data.datos
      return feriados
    } catch (error) {
      throw new ExternalServiceException(
        `[Servicio externo de feriados]: ${error.message || error}`
      )
    }
  }
}
