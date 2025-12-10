import { Module } from '@nestjs/common'
import { NotificacionService } from './service/notificacion.service'
import { NotificacionController } from './controller/notificacion.controller'

@Module({
  imports: [],
  controllers: [NotificacionController],
  providers: [NotificacionService],
  exports: [],
})
export class NotificacionModule {}
