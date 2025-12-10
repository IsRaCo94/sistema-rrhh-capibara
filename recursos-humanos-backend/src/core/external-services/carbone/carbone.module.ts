import { Module } from '@nestjs/common'
import { CarboneService } from './carbone.service'
import { HttpModule } from '@nestjs/axios'
import { ConfigModule, ConfigService } from '@nestjs/config'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('URL_CARBONE_SERVER'),
      }),
    }),
  ],
  providers: [CarboneService],
  exports: [CarboneService],
})
export class CarboneModule {}
