import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { EntidadRepository } from '../entidades/repository'
import { EscalaSalarialRepository } from '../escala-salarial/repository'
import { PuestoRepository } from '../puesto/repository'
import { UnidadOrganizacionalRepository } from '../unidad-organizacional/repository'
import { GestionController } from './controller'
import { Gestion } from './entity'
import { GestionRepository } from './repository'
import { GestionService } from './service'
import { RegionalRepository } from '../regionales/repository'
import { EscalaSalarialService } from '../escala-salarial/service'
import { PuestoService } from '../puesto/service'
import { RegionalService } from '../regionales/service'
import { ParametroRepository } from 'src/application/parametro/repository'
import { UnidadOrganizacionalService } from '../unidad-organizacional/service'
import { NivelesService } from '../niveles/service/niveles.service'
import { NivelRepository } from '../niveles/repository'

@Module({
  imports: [TypeOrmModule.forFeature([Gestion])],
  controllers: [GestionController],
  providers: [
    GestionService,
    GestionRepository,
    EscalaSalarialService,
    EscalaSalarialRepository,
    UnidadOrganizacionalService,
    UnidadOrganizacionalRepository,
    PuestoService,
    PuestoRepository,
    RegionalService,
    RegionalRepository,
    EntidadRepository,
    ParametroRepository,
    NivelesService,
    NivelRepository,
  ],
  exports: [GestionService],
})
export class GestionModule {}
