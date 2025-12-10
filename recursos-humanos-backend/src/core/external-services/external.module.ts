import { Module } from '@nestjs/common'
import { MensajeriaModule } from './mensajeria/mensajeria.module'
import { CiudadaniaDigitalModule } from './ciudadania-digital/ciudadania-digital.module'
import { ReporteadorModule } from './reportes/reporteador.module'
import { FeriadosExternoModule } from './feriados-externo/feriados-externo.module'
import { VerificadorFirmaModule } from './verificador-firma/verificador-firma.module'
import { WaraModule } from './wara/wara.module'
import { CarboneModule } from './carbone/carbone.module'

@Module({
  imports: [
    MensajeriaModule,
    ReporteadorModule,
    CiudadaniaDigitalModule,
    FeriadosExternoModule,
    VerificadorFirmaModule,
    WaraModule,
    CarboneModule,
  ],
  providers: [],
  exports: [
    MensajeriaModule,
    CiudadaniaDigitalModule,
    ReporteadorModule,
    FeriadosExternoModule,
    VerificadorFirmaModule,
    WaraModule,
    CarboneModule,
  ],
})
export class ExternalServicesModule {}
