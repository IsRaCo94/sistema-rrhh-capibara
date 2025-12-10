import { Module } from '@nestjs/common'
import { DepartamentoController } from './controller/departamento.controller'
import { DepartamentoRepository } from './repository/departamento.repository'
import { DepartamentoService } from './service/departamento.service'

@Module({
  controllers: [DepartamentoController],
  providers: [DepartamentoRepository, DepartamentoService],
})
export class UbicacionesModule {}
