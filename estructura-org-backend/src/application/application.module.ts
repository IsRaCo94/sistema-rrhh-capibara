import { Module } from '@nestjs/common'
import { ParametroModule } from './parametro/parametro.module'
import { AdminModule } from './admin/admin.module'
import { SincronizacionModule } from './sincronizacion/sincronizacion.module'

@Module({
  imports: [ParametroModule, AdminModule, SincronizacionModule],
})
export class ApplicationModule {}
