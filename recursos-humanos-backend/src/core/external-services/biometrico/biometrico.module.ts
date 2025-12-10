import { Module } from '@nestjs/common'
import { BiometricoAgeticService } from './biometrico.service'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('MSU_URL_AGETIC'),
        headers: {
          authorization: `Bearer ${configService.get('MSJ_TOKEN')}`,
        },
      }),
    }),
  ],
  providers: [BiometricoAgeticService],
  exports: [BiometricoAgeticService],
})
export class BiometricoAgeticModule {}
