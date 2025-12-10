import { SancionModule } from './sancion/sancion.module'
import { Module } from '@nestjs/common'
import { ParametroModule } from './parametro/parametro.module'
import { SolicitudSalidaModule } from './solicitud-salida/solicitud-salida.module'
import { EstructuraOrganizacionalModule } from './estructura-organizacional/estructura-organizacional.module'
import { BiometricoModule } from './biometrico/biometrico.module'
import { ConfiguracionSistemaModule } from './configuracion-sistema/configuracion-sistema.module'
import { UbicacionesModule } from './ubicaciones/ubicaciones.module'
import { ControlAsistenciaModule } from './control-asistencia/control-asistencia.module'
import { FichaPersonalModule } from './ficha-personal/ficha-personal.module'
import { ReporteModule } from './reportes/reportes.module'
import { NotificacionModule } from './notificacion/notificacion.module'
import { VacacionesModule } from './vacaciones/vaciones.module'
import { HealthModule } from './health/health.module'

const isProd = process.env.NODE_ENV === 'production'
@Module({
  imports: [
    ParametroModule,
    SolicitudSalidaModule,
    FichaPersonalModule,
    EstructuraOrganizacionalModule,
    SancionModule,
    BiometricoModule,
    ConfiguracionSistemaModule,
    UbicacionesModule,
    ControlAsistenciaModule,
    ReporteModule,
    NotificacionModule,
    VacacionesModule,
    HealthModule,
    ...(isProd ? [] : [HealthModule]),
  ],
  controllers: [],
})
export class ApplicationModule {}
