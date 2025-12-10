import { forwardRef, Module } from '@nestjs/common'
import { VacacionesService } from './service/vaciones.service'
import { FichaPersonalModule } from '../ficha-personal/ficha-personal.module'
import { SolicitudSalidaModule } from '../solicitud-salida/solicitud-salida.module'
import { VacacionesController } from './controller/vacaciones.controller'
import { UsuarioModule } from 'src/core/usuario/usuario.module'

@Module({
  controllers: [VacacionesController],
  imports: [
    FichaPersonalModule,
    SolicitudSalidaModule,
    forwardRef(() => UsuarioModule),
  ],
  providers: [VacacionesService],
})
export class VacacionesModule {}
