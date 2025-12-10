import { HttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { WaraService } from './wara.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('URL_SERVICIO_EXTERNO_ORGANIGRAMA'),
        headers: {
          Authorization: `Bearer ${configService.get(
            'TOKEN_SERVICIO_EXTERNO_ORGANIGRAMA'
          )}`,
        },
      }),
    }),
  ],
  providers: [WaraService],
  exports: [WaraService],
})
export class WaraModule {}
