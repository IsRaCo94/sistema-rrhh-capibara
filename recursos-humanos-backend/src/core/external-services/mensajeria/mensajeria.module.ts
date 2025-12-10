import { Module, OnModuleInit } from '@nestjs/common'
import { MensajeriaService } from './mensajeria.service'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule, HttpService } from '@nestjs/axios'
import isUrl from '../../../common/lib/validate-url.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const url = configService.get('MSJ_URL')
        return {
          baseURL: url,
          headers: {
            authorization: `Bearer ${configService.get('MSJ_TOKEN')}`,
          },
          timeout: 1000,
        }
      },
    }),
  ],
  providers: [MensajeriaService],
  exports: [MensajeriaService],
})
export class MensajeriaModule implements OnModuleInit {
  constructor(private readonly httpService: HttpService) {}
  onModuleInit() {
    const axios = this.httpService.axiosRef
    axios.interceptors.request.use(
      (config) => {
        if (!isUrl(config.baseURL)) {
          config.baseURL = 'http://localhost'
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )
  }
}
