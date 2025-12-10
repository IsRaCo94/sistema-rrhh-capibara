import { Injectable } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { NotificadorService } from '../../../common/lib/notificador.service'
import { NotificacionDto } from '../../../common/dto/notificacion.dto'

@Injectable()
export class NotificacionService extends BaseService {
  constructor() {
    super()
  }

  async encriptarSimetricamente(notificacion: NotificacionDto) {
    const { llave, iv } =
      await NotificadorService.obtenerDatosEncriptacionSimetrica()

    return await NotificadorService.encriptarSimetricamente(
      notificacion.titulo,
      llave,
      iv
    )
  }
}
