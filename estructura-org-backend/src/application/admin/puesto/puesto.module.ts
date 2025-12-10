import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { EscalaSalarialRepository } from '../escala-salarial/repository'
import { EscalaSalarialService } from '../escala-salarial/service'
import { Puesto } from './entity'
import { PuestoRepository } from './repository'
import { PuestoService } from './service'

@Module({
  controllers: [],
  providers: [
    PuestoService,
    PuestoRepository,
    EscalaSalarialRepository,
    EscalaSalarialService,
  ],
  imports: [TypeOrmModule.forFeature([Puesto])],
  exports: [PuestoService],
})
export class PuestoModule {}
