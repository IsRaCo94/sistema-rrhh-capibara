import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'
import { FeriadosExternoService } from './feriados-externo.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('URL_SERVICIO_EXTERNO_FERIADOS'),
        // headers: {
        //   authorization: `Bearer ${configService.get('')}`,
        // },
      }),
    }),
  ],
  providers: [FeriadosExternoService],
  exports: [FeriadosExternoService],
})
export class FeriadosExternoModule {}
