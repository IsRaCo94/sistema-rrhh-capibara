import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { firstValueFrom, map } from 'rxjs'
import { BaseExternalService } from '../../../../common/base/base-external-service'
import { ExternalServiceException } from '../../../../common/exceptions/external-service.exception'

@Injectable()
export class NotificacionService extends BaseExternalService {
  constructor(private httpService: HttpService) {
    super(httpService)
  }

  async notificar(datos: any) {
    try {
      const respuesta = this.httpService
        .post('/api/notificacion/natural', datos)
        .pipe(map((response) => response.data))
      return await firstValueFrom(respuesta)
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException(
        '[CIUDADANÍA DIGITAL] Ocurrió un error con la notificación.'
      )
    }
  }
}
