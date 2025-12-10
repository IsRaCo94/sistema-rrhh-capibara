import { Module } from '@nestjs/common'
import { ReporteadorService } from './reporteador.service'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('URL_REPORTEADOR'),
        timeout: 60000, // 60 segundos para generación de reportes
        maxContentLength: 50 * 1024 * 1024, // 50MB
        maxBodyLength: 50 * 1024 * 1024, // 50MB
      }),
    }),
  ],
  providers: [ReporteadorService],
  exports: [ReporteadorService],
})
export class ReporteadorModule { }
