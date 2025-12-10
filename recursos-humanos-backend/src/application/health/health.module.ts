import { Module } from '@nestjs/common'
import { TerminusModule } from '@nestjs/terminus'
import { ControllerController } from './controller/health.controller'
import { HttpModule } from '@nestjs/axios'
@Module({
  controllers: [ControllerController],
  imports: [TerminusModule, HttpModule],
})
export class HealthModule {}
