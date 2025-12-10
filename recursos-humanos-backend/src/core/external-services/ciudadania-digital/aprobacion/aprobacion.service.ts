import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { firstValueFrom, map } from 'rxjs'
import { ExternalServiceException } from '../../../../common/exceptions/external-service.exception'
import { IAprobacionRequestDto } from './types'
import { BaseExternalService } from '../../../../common/base/base-external-service'

@Injectable()
export class CiudadaniaDigitalService extends BaseExternalService {
  constructor(
    private httpService: HttpService,
    private readonly configService: ConfigService
  ) {
    super(httpService)
  }

  async solicitarAprobacionDocumento(datos: IAprobacionRequestDto) {
    try {
      const respuesta = this.httpService
        .post('/v1/aprobaciones', datos)
        .pipe(map((response) => response.data))
      return await firstValueFrom(respuesta)
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException(
        '[CIUDADANÍA DIGITAL] Ocurrió un error con la aprobación del documento.'
      )
    }
  }

  async verificarDocumentoAprobado(data: any) {
    const respuesta = await this.httpService
      .axiosRef({
        baseURL: this.configService.get('APROBACIONES_URL'),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        data,
      })
      .catch((error) => {
        this.logger.error(error)
        throw new ExternalServiceException(
          '[CIUDADANÍA DIGITAL] Ocurrió un error con la verificación del documento.'
        )
      })
    return respuesta.data
  }
}
