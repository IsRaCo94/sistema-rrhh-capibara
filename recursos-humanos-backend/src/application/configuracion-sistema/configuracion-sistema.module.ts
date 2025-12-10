import { Module } from '@nestjs/common'
import { ConfiguracionSistemaService } from './configuracion-sistema.service'
import { ConfiguracionSistemaController } from './configuracion-sistema.controller'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ConfiguracionSistema } from './configuracion-sistema.entity'
import { ConfiguracionSistemaRepository } from './configuracion-sistema.repository'

@Module({
  controllers: [ConfiguracionSistemaController],
  providers: [ConfiguracionSistemaService, ConfiguracionSistemaRepository],
  imports: [TypeOrmModule.forFeature([ConfiguracionSistema])],
  exports: [ConfiguracionSistemaService],
})
export class ConfiguracionSistemaModule {}
