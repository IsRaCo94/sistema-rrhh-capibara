import { Body, Controller, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { NotificacionService } from '../service/notificacion.service'
import { NotificacionDto } from '../../../common/dto/notificacion.dto'

@ApiTags('Notificaciones')
@Controller('notificaciones')
export class NotificacionController extends BaseController {
  constructor(private notificacionService: NotificacionService) {
    super()
  }

  @Post('encriptar')
  async procesarNotificacionCiudadaniaDigital(@Body() body: NotificacionDto) {
    return await this.notificacionService.encriptarSimetricamente(body)
  }
}
