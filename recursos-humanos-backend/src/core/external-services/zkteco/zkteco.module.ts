import { HttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ZKTecoService } from './zkteco.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('URL_RECOLECTOR_MARCACIONES_ZKTECO'),
        // headers: {
        //   Authorization: `Bearer ${configService.get()}`,
        // },
      }),
    }),
  ],
  providers: [ZKTecoService],
  exports: [ZKTecoService],
})
export class ZKTecoModule {}
