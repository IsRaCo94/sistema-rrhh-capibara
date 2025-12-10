import { Module } from '@nestjs/common'
import { AprobacionModule } from './aprobacion/aprobacion.module'
import { NotificacionModule } from './notificacion/notificacion.module'

@Module({
  imports: [AprobacionModule, NotificacionModule],
  providers: [],
  exports: [AprobacionModule, NotificacionModule],
})
export class CiudadaniaDigitalModule {}
