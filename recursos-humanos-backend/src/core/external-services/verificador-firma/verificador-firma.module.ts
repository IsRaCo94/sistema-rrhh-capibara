import { Module } from '@nestjs/common'
import { VerificadorFirmaService } from './verificador-firma.service'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('URL_VERIFICADOR_FIRMA'),
      }),
    }),
  ],
  providers: [VerificadorFirmaService],
  exports: [VerificadorFirmaService],
})
export class VerificadorFirmaModule {}
