import { AppController } from './app.controller'
import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_FILTER, APP_GUARD } from '@nestjs/core'
import { HttpExceptionFilter } from './common/filters/http-exception.filter'
import { ScheduleModule } from '@nestjs/schedule'
import { CoreModule } from './core/core.module'
import { ApplicationModule } from './application/application.module'
import { LoggerModule } from './core/logger/logger.module'
import { HorarioHoraService } from './common/lib/horario-hora/hora.service'
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { TTL_GLOBAL, LIMITE_GLOBAL } from './common/constants'

@Module({
  imports: [
    LoggerModule,
    ConfigModule.forRoot(),
    ScheduleModule.forRoot(),
    CoreModule,
    ApplicationModule,
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: TTL_GLOBAL,
          limit: LIMITE_GLOBAL,
        },
      ],
      errorMessage: 'Por favor, inténtelo nuevamente en un momento.',
    }),
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    HorarioHoraService,
  ],
})
export class AppModule {}
