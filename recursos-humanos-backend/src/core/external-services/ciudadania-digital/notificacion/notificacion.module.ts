import { HttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { NotificacionService } from './notificacion.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('CD_NOTIFICADOR_ISSUER'),
        headers: {
          Authorization: `Bearer ${configService.get('CD_NOTIFICADOR_TOKEN')}`,
          'Content-Type': 'application/json',
        },
      }),
    }),
  ],
  providers: [NotificacionService, ConfigService],
  exports: [NotificacionService],
})
export class NotificacionModule {}
